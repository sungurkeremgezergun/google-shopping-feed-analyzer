const analysisRules = {
  // ZORUNLU ALANLAR
  id: {
    displayName: "Ürün ID",
    description: "Her ürün için benzersiz tanımlayıcı. SKU değeri kullanılabilir.",
    rules: [
      "1-50 karakter arası olmalı",
      "Sadece ASCII karakterler, alt çizgi ve tire kullanılabilir",
      "Her ürün için benzersiz olmalı",
      "Boşluk içeremez",
      "Büyük/küçük harf değişikliği benzersizlik sağlamaz"
    ],
    example: "<g:id>tddy123uk</g:id>",
    required: true,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9_-]+$/,
    unique: true,
    errorMessages: {
      missing: "ID alanı zorunludur.",
      tooLong: "ID 50 karakterden uzun olamaz.",
      invalidFormat: "ID sadece harf, rakam, alt çizgi ve tire içerebilir. Boşluk kullanılamaz.",
      notUnique: "ID değeri benzersiz olmalıdır."
    }
  },
  title: {
    displayName: "Başlık",
    description: "Ürünü net bir şekilde açıklayan başlık.",
    rules: [
      "1-150 karakter arası olmalı",
      "Profesyonel ve dil bilgisi açısından doğru olmalı",
      "Vurgu için büyük harf kullanılmamalı",
      "Varyantların ayırt edici özellikleri belirtilmeli",
      "Fazladan boşluk kullanılmamalı",
      "Promosyon metinleri eklenmemeli"
    ],
    example: "<g:title>Google Pamuklu Erkek Tişörtü - Mavi - M</g:title>",
    required: true,
    maxLength: 150,
    noPromotionalText: true,
    errorMessages: {
      missing: "Başlık alanı zorunludur.",
      tooLong: "Başlık 150 karakterden uzun olamaz.",
      promotionalText: "Başlıkta promosyon metni (fiyat, indirim vb.) bulunmamalıdır."
    }
  },
  description: {
    displayName: "Açıklama",
    description: "Ürünün detaylı açıklaması.",
    rules: [
      "1-5000 karakter arası olmalı",
      "Sadece ürün tanıtılmalı",
      "Profesyonel dil kullanılmalı",
      "En önemli ayrıntılar ilk 160-500 karakterde olmalı",
      "Promosyon metinleri eklenmemeli",
      "Dış bağlantılar eklenmemeli",
      "Diğer ürünlerle karşılaştırma yapılmamalı"
    ],
    example: "<g:description>Google Chromecast akıllı şekilde TV'nize bağlanacak biçimde tasarlandı.</g:description>",
    required: true,
    maxLength: 5000,
    noExternalLinks: true,
    noPromotionalText: true,
    errorMessages: {
      missing: "Açıklama alanı zorunludur.",
      tooLong: "Açıklama 5000 karakterden uzun olamaz.",
      externalLinks: "Açıklamada dış bağlantı bulunmamalıdır.",
      promotionalText: "Açıklamada promosyon metni (fiyat, indirim vb.) bulunmamalıdır."
    }
  },
  link: {
    displayName: "Ürün Bağlantısı",
    description: "Ürünün açılış sayfası bağlantısı.",
    rules: [
      "http veya https ile başlamalı",
      "Ürünün doğrudan satış sayfasına yönlendirmeli",
      "RFC 3986 uyumlu olmalı",
      "Maksimum 2000 karakter"
    ],
    example: "<g:link>https://www.example.com/product/123</g:link>",
    required: true,
    pattern: /^https?:\/\/.+/,
    maxLength: 2000,
    errorMessages: {
      missing: "Ürün bağlantısı zorunludur.",
      invalidFormat: "Bağlantı http veya https ile başlamalıdır.",
      tooLong: "Bağlantı 2000 karakterden uzun olamaz."
    }
  },
  image_link: {
    displayName: "Resim Bağlantısı",
    description: "Ürünün ana resim bağlantısı.",
    rules: [
      "http veya https ile başlamalı",
      "Geçerli resim formatında olmalı (jpg, jpeg, png, webp, bmp, tiff)",
      "RFC 3986'ya uyumlu olmalı",
      "Google tarafından erişilebilir olmalı",
      "Maksimum 2000 karakter",
      "Giyim dışı ürünler: en az 100x100 piksel",
      "Giyim ürünleri: en az 250x250 piksel"
    ],
    example: "<g:image_link>https://www.example.com/image1.jpg</g:image_link>",
    required: true,
    pattern: /^https?:\/\/.+\.(jpg|jpeg|png|webp|bmp|tiff?)$/i,
    maxLength: 2000,
    errorMessages: {
      missing: "Resim bağlantısı zorunludur.",
      invalidFormat: "Geçersiz resim URL formatı.",
      tooLong: "Resim bağlantısı 2000 karakterden uzun olamaz."
    }
  },
  availability: {
    displayName: "Stok Durumu",
    description: "Ürünün stok durumu.",
    rules: [
      "in_stock: Stokta mevcut",
      "out_of_stock: Stokta yok",
      "preorder: Ön sipariş",
      "backorder: İleri tarihli sipariş",
      "Açılış sayfasındaki durumla eşleşmeli"
    ],
    example: "<g:availability>in_stock</g:availability>",
    required: true,
    allowedValues: ["in_stock", "out_of_stock", "preorder", "backorder"],
    errorMessages: {
      missing: "Stok durumu zorunludur.",
      invalidValue: "Geçersiz stok durumu değeri."
    }
  },
  price: {
    displayName: "Fiyat",
    description: "Ürünün satış fiyatı.",
    rules: [
      "Sayısal değer ve para birimi içermeli",
      "Format: \"129.99 TRY\" şeklinde olmalı",
      "ISO 4217 para birimi kodu kullanılmalı",
      "En fazla 2 ondalık basamak",
      "Açılış sayfasındaki fiyatla eşleşmeli"
    ],
    example: "<g:price>129.99 TRY</g:price>",
    required: true,
    pattern: /^\d+([.,]\d{1,2})?\s?[A-Z]{3}$/,
    errorMessages: {
      missing: "Fiyat alanı zorunludur.",
      invalidFormat: "Fiyat formatı geçersiz (örn: \"129.99 TRY\")."
    }
  },
  condition: {
    displayName: "Ürün Durumu",
    description: "Ürünün durumu.",
    rules: [
      "new: Yeni ürün",
      "refurbished: Yenilenmiş ürün",
      "used: Kullanılmış ürün"
    ],
    example: "<g:condition>new</g:condition>",
    required: (productData) => ["used", "refurbished"].includes(productData.condition),
    allowedValues: ["new", "refurbished", "used"],
    errorMessages: {
      missing: "İkinci el ve yenilenmiş ürünler için durum belirtmek zorunludur.",
      invalidValue: "Geçersiz durum değeri."
    }
  },
  brand: {
    displayName: "Marka",
    description: "Ürünün marka adı.",
    rules: [
      "Markası olan ürünler için zorunlu",
      "1-70 karakter arası",
      "Kullanıcıların tanıyacağı marka adı",
      "Tek dil/alfabede gönderilmeli"
    ],
    example: "<g:brand>Google</g:brand>",
    required: (productData) => !!productData.gtin || !!productData.mpn,
    maxLength: 70,
    errorMessages: {
      missing: "Markası olan veya GTIN/MPN belirtilen ürünler için marka alanı zorunludur.",
      tooLong: "Marka 70 karakterden uzun olamaz."
    }
  },
  gtin: {
    displayName: "GTIN",
    description: "Global Trade Item Number (UPC, EAN, JAN, ISBN).",
    rules: [
      "8, 12, 13 veya 14 haneli sayı",
      "Üretici tarafından atanmış olmalı",
      "Kısıtlanmış aralıklarda kullanılmamalı",
      "Kupon aralıklarında kullanılmamalı",
      "GS1 kontrol basamağı doğru olmalı"
    ],
    example: "<g:gtin>3234567890126</g:gtin>",
    required: false,
    pattern: /^(\d{8}|\d{12}|\d{13}|\d{14})$/,
    errorMessages: {
      invalidFormat: "GTIN 8, 12, 13 veya 14 haneli sayı olmalıdır.",
      invalidRange: "Kısıtlanmış veya kupon aralıklarında GTIN kullanılamaz."
    }
  },
  mpn: {
    displayName: "MPN",
    description: "Manufacturer Part Number (Üretici Parça Numarası).",
    rules: [
      "GTIN'si olmayan ürünler için zorunlu",
      "1-70 karakter arası",
      "Üretici tarafından atanmış olmalı",
      "Her varyant için farklı olabilir"
    ],
    example: "<g:mpn>GO12345OOGLE</g:mpn>",
    required: (productData) => !productData.gtin,
    maxLength: 70,
    errorMessages: {
      missing: "GTIN bilgisi olmayan ürünler için MPN zorunludur.",
      tooLong: "MPN 70 karakterden uzun olamaz."
    }
  },
  availability_date: {
    displayName: "Satın Alınabilecek Tarih",
    description: "Ön sipariş veya ileri tarihli sipariş için satın alınabilecek tarih.",
    rules: [
      "Preorder veya backorder durumunda zorunlu",
      "ISO 8601 formatında olmalı",
      "Gelecek 1 yıl içinde bir tarih",
      "Maksimum 25 karakter"
    ],
    example: "<g:availability_date>2025-12-25T13:00-0800</g:availability_date>",
    required: (productData) => ["preorder", "backorder"].includes(productData.availability),
    pattern: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}([+-]\d{4}|Z)$/,
    errorMessages: {
      missing: "Stok durumu \"preorder\" veya \"backorder\" ise satın alınabilecek tarih zorunludur.",
      invalidFormat: "Tarih ISO 8601 formatında olmalıdır (YYYY-MM-DDTHH:MMZ)."
    }
  },
  age_group: {
    displayName: "Yaş Grubu",
    required: (productData) => isApparel(productData.google_product_category),
    allowedValues: ["newborn", "infant", "toddler", "kids", "adult"],
    errorMessages: {
      missing: "Giyim ürünleri için yaş grubu zorunludur.",
      invalidValue: "Geçersiz yaş grubu değeri."
    }
  },
  color: {
    displayName: "Renk",
    required: (productData) => isApparel(productData.google_product_category),
    maxLength: 100,
    errorMessages: {
      missing: "Giyim ürünleri için renk zorunludur.",
      tooLong: "Renk 100 karakterden uzun olamaz."
    }
  },
  gender: {
    displayName: "Cinsiyet",
    required: (productData) => isApparel(productData.google_product_category),
    allowedValues: ["male", "female", "unisex"],
    errorMessages: {
      missing: "Giyim ürünleri için cinsiyet zorunludur.",
      invalidValue: "Geçersiz cinsiyet değeri."
    }
  },
  size: {
    displayName: "Beden",
    required: (productData) => isApparel(productData.google_product_category),
    maxLength: 100,
    errorMessages: {
      missing: "Giyim ürünleri için beden zorunludur.",
      tooLong: "Beden 100 karakterden uzun olamaz."
    }
  },
  item_group_id: {
    displayName: "Öğe Grubu Kodu",
    required: (productData) => hasVariants(productData),
    maxLength: 50,
    errorMessages: {
        missing: "Ürün varyantları için öğe grubu kodu zorunludur.",
        tooLong: "Öğe grubu kodu 50 karakterden uzun olamaz."
    }
  },
  sale_price: {
    displayName: "İndirimli Fiyat",
    description: "Ürünün indirimli fiyatı.",
    rules: [
      "Normal fiyattan düşük olmalı",
      "Aynı para birimi kullanılmalı",
      "Format: \"89.99 TRY\" şeklinde olmalı",
      "Geçerlilik tarihi belirtilmesi önerilir"
    ],
    example: "<g:sale_price>89.99 TRY</g:sale_price>",
    required: false,
    pattern: /^\d+([.,]\d{1,2})?\s?[A-Z]{3}$/,
    errorMessages: {
      invalidFormat: "İndirimli fiyat formatı geçersiz.",
      higherThanPrice: "İndirimli fiyat normal fiyattan düşük olmalıdır."
    }
  },
  google_product_category: {
    displayName: "Google Ürün Kategorisi",
    description: "Google'ın önceden tanımlanmış ürün kategorisi.",
    rules: [
      "Sadece Google kategorileri kullanılabilir",
      "Kategori ID'si veya tam yol gönderilebilir",
      "En spesifik kategori tercih edilmeli",
      "Ürünün temel işlevine göre seçilmeli"
    ],
    example: "<g:google_product_category>2271</g:google_product_category>",
    required: false,
    errorMessages: {}
  },
  additional_image_link: {
    displayName: "Ek Resim Bağlantısı",
    description: "Ürünün ek resim bağlantıları (maksimum 10 adet).",
    rules: [
      "Ana resim ile aynı format kuralları",
      "En fazla 10 ek resim eklenebilir",
      "Ürünü farklı açılardan göstermek için kullanılır",
      "Maksimum 2000 karakter"
    ],
    example: "<g:additional_image_link>https://www.example.com/image2.jpg</g:additional_image_link>",
    required: false,
    pattern: /^https?:\/\/.+\.(jpg|jpeg|png|webp|bmp|tiff?)$/i,
    maxLength: 2000,
    maxCount: 10,
    errorMessages: {
      invalidFormat: "Geçersiz ek resim URL formatı.",
      tooLong: "Ek resim bağlantısı 2000 karakterden uzun olamaz.",
      tooMany: "En fazla 10 ek resim bağlantısı eklenebilir."
    }
  },
  virtual_model_link: {
    displayName: "3D Model Bağlantısı",
    description: "3D model bağlantısı (ayakkabı ve giyim ürünleri için önerilir).",
    rules: [
      "http veya https ile başlamalı",
      ".gltf veya .glb formatında olmalı",
      "Önerilen dosya boyutu: 10-15 MB",
      "Maksimum 2000 karakter"
    ],
    example: "<g:virtual_model_link>https://www.example.com/model.glb</g:virtual_model_link>",
    required: false,
    pattern: /^https?:\/\/.+\.(gltf|glb)$/i,
    maxLength: 2000,
    errorMessages: {
      invalidFormat: "3D model URL’si .gltf veya .glb olmalıdır.",
      tooLong: "3D model bağlantısı 2000 karakterden uzun olamaz."
    }
  },
  mobile_link: {
    displayName: "Mobil Bağlantı",
    description: "Mobil cihazlar için optimize edilmiş sayfa bağlantısı.",
    rules: [
      "http veya https ile başlamalı",
      "Mobil cihazlarda düzgün çalışmalı",
      "RFC 3986 uyumlu olmalı",
      "Maksimum 2000 karakter"
    ],
    example: "<g:mobile_link>https://m.example.com/product/123</g:mobile_link>",
    required: false,
    pattern: /^https?:\/\/.+/,
    maxLength: 2000,
    errorMessages: {
      invalidFormat: "Mobil bağlantı http veya https ile başlamalıdır.",
      tooLong: "Mobil bağlantı 2000 karakterden uzun olamaz."
    }
  },
  sale_price_effective_date: {
    displayName: "İndirimli Fiyat Geçerlilik Tarihi",
    description: "İndirimli fiyatın geçerli olduğu tarih aralığı.",
    rules: [
      "ISO 8601 tarih aralığı formatı",
      "Başlangıç/bitiş tarihi ile",
      "Maksimum 51 karakter",
      "Saat ve saat dilimi belirtilmesi önerilir"
    ],
    example: "<g:sale_price_effective_date>2025-01-01T00:00-0800/2025-01-31T23:59-0800</g:sale_price_effective_date>",
    required: false,
    pattern: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})\/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})$/,
    maxLength: 51,
    errorMessages: {
      invalidFormat: "İndirim tarih aralığı ISO 8601 biçiminde olmalıdır.",
      tooLong: "İndirim tarih aralığı 51 karakteri aşamaz."
    }
  },
  product_type: {
    displayName: "Ürün Türü",
    description: "Kendi kategori sisteminize göre ürün türü.",
    rules: [
      "Maksimum 750 karakter",
      "En fazla 5 kez gönderilebilir",
      "Düzeyler > ile ayrılmalı",
      "Detaylı kategoriler kullanılmalı"
    ],
    example: "<g:product_type>Ana Sayfa > Kadın > Elbiseler > Maksi Elbiseler</g:product_type>",
    required: false,
    maxLength: 750,
    errorMessages: {
      tooLong: "Ürün türü 750 karakterden uzun olamaz."
    }
  },
  unit_pricing_measure: {
    displayName: "Birim Fiyatlandırma Ölçüsü",
    description: "Ürünün ölçü birimi (birim fiyat hesabı için).",
    rules: [
      "Sayı + desteklenen birim formatı",
      "Ağırlık, hacim, uzunluk, alan birimleri",
      "Sıfırdan büyük değer",
      "Base measure ile birlikte kullanılmalı"
    ],
    example: "<g:unit_pricing_measure>750ml</g:unit_pricing_measure>",
    required: false,
    pattern: /^(?:\d+(?:\.\d{1,2})?)\s?(oz|lb|mg|g|kg|floz|pt|qt|gal|ml|cl|l|cbm|in|ft|yd|cm|m|sqft|m2|ct|sheet|item)$/i,
    errorMessages: {
      invalidFormat: "Birim fiyatlandırma ölçüsü geçersiz. Örn: 750ml, 1.5 kg"
    }
  },
  unit_pricing_base_measure: {
    displayName: "Birim Fiyatlandırma Baz Ölçüsü",
    description: "Birim fiyat gösterimi için referans ölçü.",
    rules: [
      "Tam sayı + birim formatı",
      "Unit pricing measure ile uyumlu birim",
      "Desteklenen değerler: 1, 2, 4, 8, 10, 100",
      "Karşılaştırma kolaylığı sağlar"
    ],
    example: "<g:unit_pricing_base_measure>100ml</g:unit_pricing_base_measure>",
    required: false,
    pattern: /^(?:\d+)\s?(oz|lb|mg|g|kg|floz|pt|qt|gal|ml|cl|l|cbm|in|ft|yd|cm|m|sqft|m2|ct|sheet|item)$/i,
    errorMessages: {
      invalidFormat: "Birim fiyatlandırma baz ölçüsü geçersiz. Örn: 100 ml"
    }
  },
  cost_of_goods_sold: {
    displayName: "Satılan Malların Maliyeti",
    required: false,
    pattern: /^\d+(?:\.\d{1,2})?\s[A-Z]{3}$/,
    errorMessages: {
      invalidFormat: "SMM (cost_of_goods_sold) formatı geçersiz (örn: \"10.01 TRY\")."
    }
  },
  expiration_date: {
    displayName: "Geçerlilik Bitiş Tarihi",
    required: false,
    pattern: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:?\d{2})$/,
    errorMessages: {
      invalidFormat: "Geçerlilik bitiş tarihi ISO 8601 formatında olmalıdır."
    }
  },
  auto_pricing_min_price: {
    displayName: "Minimum Fiyat",
    required: false,
    pattern: /^\d+(?:\.\d{1,2})?\s[A-Z]{3}$/,
    errorMessages: {
      invalidFormat: "Minimum fiyat formatı geçersiz (örn: \"10.00 TRY\")."
    }
  },
  maximum_retail_price: {
    displayName: "Maks. Perakende Fiyatı",
    required: false,
    pattern: /^\d+(?:\.\d{1,2})?\s[A-Z]{3}$/,
    errorMessages: {
      invalidFormat: "Maksimum perakende fiyatı formatı geçersiz (örn: \"10.00 TRY\")."
    }
  }
};

module.exports = { analysisRules };