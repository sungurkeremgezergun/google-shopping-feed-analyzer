const express = require('express');
const cors = require('cors');
const multer = require('multer');
const xml2js = require('xml2js');
const fs = require('fs');
const path = require('path');
const _ = require('lodash');
const { analysisRules } = require('./rules');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
// Allow only a specific origin in production. Set CORS_ORIGIN env var to override.
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: process.env.MAX_UPLOAD_SIZE ? parseInt(process.env.MAX_UPLOAD_SIZE) : 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/xml' || file.mimetype === 'application/xml' || file.originalname.endsWith('.xml')) {
      cb(null, true);
    } else {
      cb(new Error('Only XML files are allowed!'), false);
    }
  }
});

// Helper to check if a product is in an apparel category
function isApparel(category) {
    if (!category) return false;
    const apparelCategories = [
        '166', // Apparel & Accessories
        'Apparel & Accessories'
    ];
    return apparelCategories.some(cat => category.includes(cat));
}


// XML Analysis Function
function analyzeXML(xmlData) {
  const errors = [];
  const warnings = [];
  let totalProducts = 0;
  const usedIds = new Set();
  const itemsByGroupId = {};

  try {
    const parser = new xml2js.Parser({ explicitArray: false, mergeAttrs: true });
    let parsedData;

    parser.parseString(xmlData, (err, result) => {
      if (err) throw new Error('XML parse error: ' + err.message);
      parsedData = result;
    });

    let products = [];
    if (parsedData.rss && parsedData.rss.channel && parsedData.rss.channel.item) {
      products = Array.isArray(parsedData.rss.channel.item) ? parsedData.rss.channel.item : [parsedData.rss.channel.item];
    } else if (parsedData.feed && parsedData.feed.entry) {
      products = Array.isArray(parsedData.feed.entry) ? parsedData.feed.entry : [parsedData.feed.entry];
    } else {
      throw new Error('Unrecognized XML format. RSS or Atom feed format expected.');
    }

    totalProducts = products.length;

    // First pass: gather all product data and group variants
    const allProductData = products.map((product, index) => {
        const productData = {};
        Object.keys(product).forEach(key => {
            const cleanKey = key.replace('g:', '');
            const v = product[key];
            if (Array.isArray(v)) {
                productData[cleanKey] = v.map((x) => (x == null ? x : String(x).trim()));
            } else if (v != null) {
                productData[cleanKey] = String(v).trim();
            } else {
                productData[cleanKey] = v;
            }
        });
        productData.lineNumber = index + 1;

        if (productData.item_group_id) {
            if (!itemsByGroupId[productData.item_group_id]) {
                itemsByGroupId[productData.item_group_id] = [];
            }
            itemsByGroupId[productData.item_group_id].push(productData);
        }
        return productData;
    });

    // Second pass: validate each product
    allProductData.forEach(productData => {
      let productErrors = [];

      Object.keys(analysisRules).forEach(field => {
        const rule = analysisRules[field];
        const rawValue = productData[field];
        const values = Array.isArray(rawValue) ? rawValue : (rawValue !== undefined ? [rawValue] : []);

        // Check if required
        let isRequired = false;
        if (typeof rule.required === 'boolean') {
            isRequired = rule.required;
        } else if (typeof rule.required === 'function') {
            isRequired = rule.required(productData, allProductData);
        }

        if (isRequired && values.length === 0) {
          productErrors.push({
            field,
            line: productData.lineNumber,
            type: 'missing',
            message: rule.errorMessages.missing,
            severity: 'error',
            productId: productData.id || null
          });
        }

        if (values.length > 0) {
          if (rule.maxCount && values.length > rule.maxCount) {
            productErrors.push({
              field,
              line: productData.lineNumber,
              type: 'tooMany',
              message: rule.errorMessages.tooMany,
              severity: 'error',
              productId: productData.id || null
            });
          }

          values.forEach(val => {
            if (val == null || (field === 'additional_image_link' && val.trim() === '')) return;
            const stringValue = String(val);
            const trimmed = stringValue.trim();
            if (rule.maxLength && trimmed.length > rule.maxLength) {
              productErrors.push({ field, line: productData.lineNumber, type: 'tooLong', message: rule.errorMessages.tooLong, severity: 'error', currentValue: trimmed, productId: productData.id || null });
            }
            if (rule.pattern && !rule.pattern.test(trimmed)) {
              productErrors.push({ field, line: productData.lineNumber, type: 'invalidFormat', message: rule.errorMessages.invalidFormat, severity: 'error', currentValue: trimmed, productId: productData.id || null });
            }
            if (rule.allowedValues) {
              const normalized = trimmed.toLowerCase();
              if (!rule.allowedValues.includes(normalized)) {
                productErrors.push({ field, line: productData.lineNumber, type: 'invalidValue', message: rule.errorMessages.invalidValue, severity: 'error', currentValue: trimmed, expectedValues: rule.allowedValues, productId: productData.id || null });
              }
            }

            // Warning: missing space between price value and currency code
            if ((field === 'price' || field === 'sale_price') && trimmed.length > 0) {
              const noSpacePattern = /^\d+([.,]\d{1,2})?[A-Z]{3}$/;
              const withSpacePattern = /^\d+([.,]\d{1,2})?\s[A-Z]{3}$/;

              if (noSpacePattern.test(trimmed) && !withSpacePattern.test(trimmed)) {
                warnings.push({
                  field,
                  line: productData.lineNumber,
                  type: 'missingSpaceInPrice',
                  message: 'Price value and currency code must be separated by a space.',
                  severity: 'warning',
                  currentValue: trimmed,
                  productId: productData.id || null
                });
              }
            }

            // Warning: query string in image URL
            if ((field === 'image_link' || field === 'additional_image_link') && trimmed.includes('?')) {
              warnings.push({
                field,
                line: productData.lineNumber,
                type: 'questionMarkInImageUrl',
                message: "Image URLs should not contain query parameters ('?').",
                severity: 'warning',
                currentValue: trimmed,
                productId: productData.id || null
              });
            }

            // Soft checks -> warnings
            if (field === 'title' && analysisRules.title.noPromotionalText && containsPromotionalText(trimmed)) {
              warnings.push({
                field,
                line: productData.lineNumber,
                type: 'promotionalText',
                message: analysisRules.title.errorMessages.promotionalText,
                severity: 'warning',
                currentValue: trimmed,
                productId: productData.id || null
              });
            }
            if (field === 'title' && isUppercaseHeavy(trimmed)) {
              warnings.push({
                field,
                line: productData.lineNumber,
                type: 'uppercaseUsage',
                message: 'Excessive uppercase detected in title.',
                severity: 'warning',
                currentValue: trimmed,
                productId: productData.id || null
              });
            }
            if (field === 'description' && analysisRules.description.noExternalLinks && hasExternalLink(trimmed)) {
              warnings.push({
                field,
                line: productData.lineNumber,
                type: 'externalLinks',
                message: analysisRules.description.errorMessages.externalLinks,
                severity: 'warning',
                currentValue: trimmed,
                productId: productData.id || null
              });
            }
            if (field === 'description' && analysisRules.description.noPromotionalText && containsPromotionalText(trimmed)) {
              warnings.push({
                field,
                line: productData.lineNumber,
                type: 'promotionalText',
                message: analysisRules.description.errorMessages.promotionalText,
                severity: 'warning',
                currentValue: trimmed,
                productId: productData.id || null
              });
            }

            // GTIN checksum validation
            if (field === 'gtin' && /^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(trimmed) && !isValidGTIN(trimmed)) {
              productErrors.push({ field, line: productData.lineNumber, type: 'invalidChecksum', message: 'Invalid GTIN check digit.', severity: 'error', currentValue: trimmed, productId: productData.id || null });
            }
          });
        }
      });

      // Unique ID check
      if (productData.id) {
        if (usedIds.has(productData.id.toLowerCase())) {
          productErrors.push({ field: 'id', line: productData.lineNumber, type: 'notUnique', message: analysisRules.id.errorMessages.notUnique, severity: 'error', productId: productData.id });
        } else {
          usedIds.add(productData.id.toLowerCase());
        }
      }

      // Cross-field validations
      if (productData.sale_price && productData.price) {
        const { amount: saleAmount, currency: saleCurrency } = parseMoney(productData.sale_price);
        const { amount: priceAmount, currency: priceCurrency } = parseMoney(productData.price);
        if (!Number.isNaN(saleAmount) && !Number.isNaN(priceAmount) && saleAmount >= priceAmount) {
          productErrors.push({ field: 'sale_price', line: productData.lineNumber, type: 'comparison', message: analysisRules.sale_price.errorMessages.higherThanPrice, severity: 'error', productId: productData.id || null });
        }
        if (saleCurrency && priceCurrency && saleCurrency !== priceCurrency) {
          productErrors.push({ field: 'sale_price', line: productData.lineNumber, type: 'currencyMismatch', message: 'Sale price and regular price must use the same currency.', severity: 'error', productId: productData.id || null });
        }
      }

      if (productData.sale_price && !productData.sale_price_effective_date) {
        warnings.push({ field: 'sale_price_effective_date', line: productData.lineNumber, type: 'missing', message: 'It is recommended to add an effective date for sale prices.', severity: 'warning', productId: productData.id || null });
      }

      errors.push(...productErrors);
    });

    const totalErrors = errors.length;
    const invalidProducts = new Set(errors.map(e => (e.productId ? `id:${e.productId}` : `line:${e.line}`))).size;
    const validProducts = totalProducts - invalidProducts;

    const score = totalProducts > 0 ? Math.max(0, Math.round((validProducts / totalProducts) * 100)) : 100;

    const errorsByField = _.chain(errors)
      .groupBy('field')
      .map((value, key) => ({
        field: key,
        fieldName: getFieldDisplayName(key),
        count: value.length,
        errors: value
      }))
      .value();

    const warningsByField = _.chain(warnings)
      .groupBy('field')
      .map((value, key) => ({
        field: key,
        fieldName: getFieldDisplayName(key),
        count: value.length,
        errors: value
      }))
      .value();

    return {
      success: true,
      summary: {
        totalProducts,
        validProducts,
        invalidProducts,
        totalErrors,
        totalWarnings: warnings.length,
        score,
        scoreGrade: getScoreGrade(score)
      },
      errorsByField,
      allErrors: errors,
      warnings,
      warningsByField
      // Note: analysisRules is intentionally omitted from the response.
      // The full rules object is large and not needed by the client on every request.
    };

  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Helper functions
function getFieldDisplayName(field) {
  return analysisRules[field]?.displayName || _.startCase(field);
}

function getScoreGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

// Helpers
function parseMoney(value) {
  if (!value) return { amount: NaN, currency: null };
  const stringVal = Array.isArray(value) ? String(value[0]) : String(value);
  const parts = stringVal.trim().split(/\s+/);
  if (parts.length < 2) return { amount: parseFloat(parts[0]), currency: null };
  const amount = parseFloat(parts[0].replace(',', '.'));
  const currency = parts[1];
  return { amount, currency };
}

function containsPromotionalText(text) {
  if (!text) return false;
  const patterns = [/%\s?\d{1,2}/i, /indirim/i, /kampanya/i, /ücretsiz kargo/i, /bedava/i, /fiyat/i, /TL\b|TRY\b|USD\b|EUR\b/i];
  return patterns.some((re) => re.test(text));
}

function hasExternalLink(text) {
  if (!text) return false;
  return /https?:\/\//i.test(text);
}

function isUppercaseHeavy(text) {
  const letters = (text.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || []);
  if (letters.length < 8) return false;
  const upper = letters.filter((c) => c === c.toUpperCase()).length;
  return upper / letters.length > 0.7;
}

function isValidGTIN(gtin) {
  const digits = (gtin || '').replace(/\D/g, '');
  if (![8, 12, 13, 14].includes(digits.length)) return false;
  // Normalize to GTIN-14 for checksum loop
  const normalized = digits.padStart(14, '0');
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    const n = parseInt(normalized[i], 10);
    sum += (i % 2 === 0) ? n * 3 : n * 1;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === parseInt(normalized[13], 10);
}

// API Routes
app.post('/api/analyze', upload.single('xmlFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'An XML file is required.' });
  }

  let xmlData;
  try {
    xmlData = await fs.promises.readFile(req.file.path, 'utf8');
  } finally {
    // Always clean up the uploaded file, even if reading fails
    await fs.promises.unlink(req.file.path).catch((unlinkErr) => {
      console.error('Failed to delete uploaded file:', req.file.path, unlinkErr);
    });
  }

  try {
    const analysis = analyzeXML(xmlData);
    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Server shutting down...');
  process.exit();
});
