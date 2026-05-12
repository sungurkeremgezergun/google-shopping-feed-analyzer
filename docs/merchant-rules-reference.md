# Merchant Rules Reference

This document summarizes the validation rules applied to each Google Shopping feed field by the analyzer. These rules are derived from the [Google Merchant Center product data specification](https://support.google.com/merchants/answer/7052112).

---

## Required Fields

| Field | Max Length | Format / Allowed Values | Notes |
|---|---|---|---|
| `id` | 50 chars | ASCII letters, digits, `_`, `-`; no spaces; unique per feed | Case-insensitive uniqueness check |
| `title` | 150 chars | Plain text; no promotional content | Warnings issued for excessive uppercase |
| `description` | 5000 chars | Plain text; no external links or promotional content | First 160-500 chars are most important |
| `link` | 2000 chars | `http://` or `https://` URL | Must be a valid product landing page |
| `image_link` | 2000 chars | `http://` or `https://` URL | Query strings in URLs generate a warning |
| `availability` | — | `in_stock`, `out_of_stock`, `preorder`, `backorder` | Exact string match required |
| `price` | — | `{amount} {ISO-4217}` e.g. `29.99 USD` | Space between amount and currency required |
| `condition` | — | `new`, `refurbished`, `used` | Exact string match required |

---

## Conditionally Required Fields

| Field | Required When | Notes |
|---|---|---|
| `availability_date` | `availability` is `preorder` or `backorder` | ISO 8601 datetime format |
| `brand` | Product has a brand | 1–70 characters |

---

## Optional Fields with Validation

| Field | Rule |
|---|---|
| `additional_image_link` | Maximum 10 values; same URL rules as `image_link` |
| `sale_price` | Must be strictly less than `price`; currency must match |
| `sale_price_effective_date` | Recommended when `sale_price` is present; ISO 8601 date range |
| `gtin` | 8, 12, 13, or 14 digits; checksum validated |
| `mpn` | 1–70 characters |
| `google_product_category` | Google-defined taxonomy ID or path string |
| `product_type` | Free-form; up to 750 characters |
| `mobile_link` | Valid `http://` or `https://` URL |
| `virtual_model_link` | `.gltf` or `.glb` file URL |

---

## Cross-Field Rules

- **Sale price vs. price**: `sale_price` must be strictly lower than `price`.
- **Currency consistency**: `sale_price` and `price` must use the same ISO 4217 currency code.
- **ID uniqueness**: Duplicate `id` values within the same feed are flagged as errors.

---

## Warning Triggers

| Warning Type | Condition |
|---|---|
| `promotionalText` | Title or description contains price references, discount language, or currency codes |
| `uppercaseUsage` | More than 70% of letters in a title are uppercase |
| `externalLinks` | Description contains an `http://` or `https://` URL |
| `missingSpaceInPrice` | Price value and currency code are not separated by a space (e.g. `29.99USD`) |
| `questionMarkInImageUrl` | Image URL contains a `?` query string |
| `sale_price_effective_date` missing | `sale_price` is present but no effective date is provided |
