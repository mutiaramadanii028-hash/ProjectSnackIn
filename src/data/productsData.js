// Data Toko & Produk Snack.in
// Konsep: Camilan Kiloan dikemas dalam berbagai pilihan ukuran dengan harga terjangkau.
// Tagline: "Snack.in — Camilan Enak, Gak Perlu Banyak."

import { resolveProductImage, DEFAULT_FALLBACK_IMAGE, getProductMainImage, getProductSizeImage } from '../utils/imageHelper';

export { resolveProductImage, DEFAULT_FALLBACK_IMAGE, getProductMainImage, getProductSizeImage };

export const STORE_INFO = {
  name: 'Snack.in',
  tagline: 'Camilan Enak, Gak Perlu Banyak.',
  heroTitle: 'Lagi Pengen Ngemil? Snack.in Aja!',
  heroSubtitle: 'Spesialis camilan kiloan renyah, gurih, dan pedas nagih khas nusantara. Dibalut bumbu rempah daun jeruk melimpah, dikemas dalam berbagai pilihan ukuran pas di kantong mulai Rp5.000!',
  whatsapp: {
    number: '6285840043843',
    formatted: '0858-4004-3843',
    name: 'Customer Service Snack.in'
  },
  address: 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat',
  email: 'halo@snack.in',
  workingHours: 'Buka Setiap Hari: 08.00 - 21.00 WIB'
};

export const CATEGORIES = [
  { id: 'semua', name: 'Semua Camilan', icon: 'Sparkles', emoji: '🍿', count: 36 },
  { id: 'basreng', name: 'Basreng', icon: 'Flame', emoji: '🍟', count: 6 },
  { id: 'keripik-kaca', name: 'Keripik Kaca', icon: 'Layers', emoji: '🥓', count: 6 },
  { id: 'sosis-goreng', name: 'Sosis Goreng', icon: 'Utensils', emoji: '🌭', count: 6 },
  { id: 'makaroni-pedas', name: 'Makaroni Pedas', icon: 'Zap', emoji: '🌶️', count: 6 },
  { id: 'camilan-lain', name: 'Camilan Tambahan', icon: 'Smile', emoji: '🥣', count: 4 },
  { id: 'paket-bundling', name: 'Paket Bundling', icon: 'Package', emoji: '🎁', count: 8 }
];

export const PRODUCTS_DATA = [
  {
    "id": "snak-basreng-stik-pedas-daun-jeruk",
    "name": "Basreng Stik Pedas Daun Jeruk",
    "slug": "basreng-stik-pedas-daun-jeruk",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Paling Laris #1",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": true,
    "rating": 4.9,
    "reviewCount": 2506,
    "soldCount": 8950,
    "minPrice": 5000,
    "description": "Basreng stik renyah dari ikan tenggiri segar yang digoreng garing, dibalur cabai rawit merah pedas dan taburan daun jeruk purut harum melimpah.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400001-28",
    "mainImage": "/Bspdj.full.png",
    "image": "/Bspdj.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-stik-pedas-daun-jeruk-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/Bspdj.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-STIK-PEDAS-DAUN-JERUK-75"
      },
      {
        "id": "snak-basreng-stik-pedas-daun-jeruk-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/Bspdj.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-STIK-PEDAS-DAUN-JERUK-150"
      },
      {
        "id": "snak-basreng-stik-pedas-daun-jeruk-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bspdj.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-STIK-PEDAS-DAUN-JERUK-250"
      },
      {
        "id": "snak-basreng-stik-pedas-daun-jeruk-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bspdj.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-STIK-PEDAS-DAUN-JERUK-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-basreng-original",
    "name": "Basreng Original",
    "slug": "basreng-original",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Gurih Gurih Nyoy",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 954,
    "soldCount": 3410,
    "minPrice": 5000,
    "description": "Basreng renyah dengan rasa gurih alami daging ikan pilihan tanpa rasa pedas, cocok dinikmati segala usia.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400002-28",
    "mainImage": "/Bso.full.png",
    "image": "/Bso.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-original-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/Bso.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-ORIGINAL-75"
      },
      {
        "id": "snak-basreng-original-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/Bso.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-ORIGINAL-150"
      },
      {
        "id": "snak-basreng-original-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bso.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-ORIGINAL-250"
      },
      {
        "id": "snak-basreng-original-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bso.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-ORIGINAL-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-basreng-extra-pedas",
    "name": "Basreng Extra Pedas",
    "slug": "basreng-extra-pedas",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Pedas Nampol",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1831,
    "soldCount": 6540,
    "minPrice": 5000,
    "description": "Sensasi basreng ekstra pedas membara dengan racikan cabai setan giling asli, bikin keringatan dan ketagihan.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400003-28",
    "mainImage": "/Bsep.full.png",
    "image": "/Bsep.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-extra-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/Bsep.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-EXTRA-PEDAS-75"
      },
      {
        "id": "snak-basreng-extra-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/Bsep.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-EXTRA-PEDAS-150"
      },
      {
        "id": "snak-basreng-extra-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bsep.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-EXTRA-PEDAS-250"
      },
      {
        "id": "snak-basreng-extra-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bsep.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-EXTRA-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-basreng-daun-jeruk",
    "name": "Basreng Daun Jeruk",
    "slug": "basreng-daun-jeruk",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Aroma Segar",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 1178,
    "soldCount": 4210,
    "minPrice": 5000,
    "description": "Basreng potongan renyah dengan aroma wangi semerbak daun jeruk purut pilihan dan bumbu gurih khas nusantara.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400004-28",
    "mainImage": "/Bsdj.full.png",
    "image": "/Bsdj.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-daun-jeruk-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/Bsdj.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-DAUN-JERUK-75"
      },
      {
        "id": "snak-basreng-daun-jeruk-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/Bsdj.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-DAUN-JERUK-150"
      },
      {
        "id": "snak-basreng-daun-jeruk-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bsdj.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-DAUN-JERUK-250"
      },
      {
        "id": "snak-basreng-daun-jeruk-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bsdj.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-DAUN-JERUK-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-basreng-balado",
    "name": "Basreng Balado",
    "slug": "basreng-balado",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Favorit",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 2189,
    "soldCount": 7820,
    "minPrice": 5000,
    "description": "Basreng dengan balutan bumbu balado khas Padang yang pedas manis gurih, tekstur kriuk mantap di setiap gigitan.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400005-28",
    "mainImage": "/Bsbl.full.png",
    "image": "/Bsbl.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-balado-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/Bsbl.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-BALADO-75"
      },
      {
        "id": "snak-basreng-balado-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/Bsbl.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-BALADO-150"
      },
      {
        "id": "snak-basreng-balado-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bsbl.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-BALADO-250"
      },
      {
        "id": "snak-basreng-balado-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bsbl.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-BALADO-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-basreng-bbq",
    "name": "Basreng BBQ",
    "slug": "basreng-bbq",
    "category": "basreng",
    "categoryName": "Basreng",
    "badge": "Smokey Gurih",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": true,
    "rating": 4.7,
    "reviewCount": 809,
    "soldCount": 2890,
    "minPrice": 5000,
    "description": "Basreng renyah dipadukan dengan bumbu smokey Barbeque khas yang manis gurih dan lezat.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400006-28",
    "mainImage": "/Bsbbq.full.png",
    "image": "/Bsbbq.full.png",
    "sizeVariants": [
      {
        "id": "snak-basreng-bbq-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/Bsbbq.75.png",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-BASRENG-BBQ-75"
      },
      {
        "id": "snak-basreng-bbq-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/Bsbbq.150.png",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-BASRENG-BBQ-150"
      },
      {
        "id": "snak-basreng-bbq-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/Bsbbq.250.png",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-BASRENG-BBQ-250"
      },
      {
        "id": "snak-basreng-bbq-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/Bsbbq.500.png",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-BASRENG-BBQ-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-original",
    "name": "Keripik Kaca Original",
    "slug": "keripik-kaca-original",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Bening Gurih",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 873,
    "soldCount": 3120,
    "minPrice": 5000,
    "description": "Keripik kaca singkong tipis bening seperti beling, gurih asin nikmat tanpa pedas dan renyah di mulut.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400007-28",
    "mainImage": "/kro.full.jpeg",
    "image": "/kro.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-original-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/kro.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-ORIGINAL-75"
      },
      {
        "id": "snak-keripik-kaca-original-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/kro.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-ORIGINAL-150"
      },
      {
        "id": "snak-keripik-kaca-original-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/kro.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-ORIGINAL-250"
      },
      {
        "id": "snak-keripik-kaca-original-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/kro.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-ORIGINAL-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-pedas",
    "name": "Keripik Kaca Pedas",
    "slug": "keripik-kaca-pedas",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Sensasi Renyah",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1929,
    "soldCount": 6890,
    "minPrice": 5000,
    "description": "Keripik kaca ekstra kriuk dengan taburan cabai bubuk merah segar dan bumbu kencur gurih khas Jawa Barat.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400008-28",
    "mainImage": "/krp.full.jpeg",
    "image": "/krp.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/krp.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-PEDAS-75"
      },
      {
        "id": "snak-keripik-kaca-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/krp.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-PEDAS-150"
      },
      {
        "id": "snak-keripik-kaca-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/krp.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-PEDAS-250"
      },
      {
        "id": "snak-keripik-kaca-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/krp.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-daun-jeruk",
    "name": "Keripik Kaca Daun Jeruk",
    "slug": "keripik-kaca-daun-jeruk",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Harum Jeruk",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 1153,
    "soldCount": 4120,
    "minPrice": 5000,
    "description": "Keripik beling renyah berpadu bumbu rempah daun jeruk segar yang wangi semerbak dan pedas mantap.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400009-28",
    "mainImage": "/krdj.full.jpeg",
    "image": "/krdj.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-daun-jeruk-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/krdj.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-DAUN-JERUK-75"
      },
      {
        "id": "snak-keripik-kaca-daun-jeruk-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/krdj.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-DAUN-JERUK-150"
      },
      {
        "id": "snak-keripik-kaca-daun-jeruk-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/krdj.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-DAUN-JERUK-250"
      },
      {
        "id": "snak-keripik-kaca-daun-jeruk-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/krdj.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-DAUN-JERUK-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-balado",
    "name": "Keripik Kaca Balado",
    "slug": "keripik-kaca-balado",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Pedas Manis",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.7,
    "reviewCount": 1075,
    "soldCount": 3840,
    "minPrice": 5000,
    "description": "Keripik kaca dengan paduan rasa balado manis pedas seimbang, tidak keras dan bikin nagih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400010-28",
    "mainImage": "/krbl.full.jpeg",
    "image": "/krbl.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-balado-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/krbl.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-BALADO-75"
      },
      {
        "id": "snak-keripik-kaca-balado-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/krbl.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-BALADO-150"
      },
      {
        "id": "snak-keripik-kaca-balado-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/krbl.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-BALADO-250"
      },
      {
        "id": "snak-keripik-kaca-balado-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/krbl.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-BALADO-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-level-pedas",
    "name": "Keripik Kaca Level Pedas",
    "slug": "keripik-kaca-level-pedas",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Tantangan Pedas",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": true,
    "rating": 4.9,
    "reviewCount": 1458,
    "soldCount": 5210,
    "minPrice": 5000,
    "description": "Varian keripik kaca dengan level kepedasan bertingkat untuk para pecinta kuliner super pedas.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400011-28",
    "mainImage": "/krlp.full.jpeg",
    "image": "/krlp.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-level-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/krlp.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-LEVEL-PEDAS-75"
      },
      {
        "id": "snak-keripik-kaca-level-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/krlp.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-LEVEL-PEDAS-150"
      },
      {
        "id": "snak-keripik-kaca-level-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/krlp.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-LEVEL-PEDAS-250"
      },
      {
        "id": "snak-keripik-kaca-level-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/krlp.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-LEVEL-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-kaca-kemasan-mini",
    "name": "Keripik Kaca Kemasan Mini",
    "slug": "keripik-kaca-kemasan-mini",
    "category": "keripik-kaca",
    "categoryName": "Keripik Kaca",
    "badge": "Praktis Hemat",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.7,
    "reviewCount": 834,
    "soldCount": 2980,
    "minPrice": 5000,
    "description": "Keripik kaca kemasan mini praktis mudah dibawa kemana-mana, pas di saku dan dompet.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400012-28",
    "mainImage": "",
    "image": "",
    "sizeVariants": [
      {
        "id": "snak-keripik-kaca-kemasan-mini-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-KACA-KEMASAN-MINI-75"
      },
      {
        "id": "snak-keripik-kaca-kemasan-mini-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-KACA-KEMASAN-MINI-150"
      },
      {
        "id": "snak-keripik-kaca-kemasan-mini-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-KACA-KEMASAN-MINI-250"
      },
      {
        "id": "snak-keripik-kaca-kemasan-mini-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-KACA-KEMASAN-MINI-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-goreng-original",
    "name": "Sosis Goreng Original",
    "slug": "sosis-goreng-original",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Gurih Daging",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 896,
    "soldCount": 3200,
    "minPrice": 6000,
    "description": "Sosis daging sapi dan ayam diiris mekar dan digoreng garing di luar, lembut di dalam dengan bumbu gurih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400013-28",
    "mainImage": "/so.full.jpg",
    "image": "/so.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-goreng-original-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 50,
        "image": "/so.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-GORENG-ORIGINAL-75"
      },
      {
        "id": "snak-sosis-goreng-original-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 40,
        "image": "/so.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-GORENG-ORIGINAL-150"
      },
      {
        "id": "snak-sosis-goreng-original-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/so.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-GORENG-ORIGINAL-250"
      },
      {
        "id": "snak-sosis-goreng-original-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/so.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-GORENG-ORIGINAL-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-goreng-pedas",
    "name": "Sosis Goreng Pedas",
    "slug": "sosis-goreng-pedas",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Paling Laris",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1587,
    "soldCount": 5670,
    "minPrice": 6000,
    "description": "Sosis goreng mekar ditaburi cabai merah pedas khas Snack.in yang meresap ke dalam lekukan sosis.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400014-28",
    "mainImage": "/sp.full.jpg",
    "image": "/sp.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-goreng-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 50,
        "image": "/sp.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-GORENG-PEDAS-75"
      },
      {
        "id": "snak-sosis-goreng-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 40,
        "image": "/sp.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-GORENG-PEDAS-150"
      },
      {
        "id": "snak-sosis-goreng-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/sp.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-GORENG-PEDAS-250"
      },
      {
        "id": "snak-sosis-goreng-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/sp.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-GORENG-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-goreng-balado",
    "name": "Sosis Goreng Balado",
    "slug": "sosis-goreng-balado",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Rasa Juara",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 1148,
    "soldCount": 4100,
    "minPrice": 6000,
    "description": "Sosis goreng mekar dibalut bumbu balado manis gurih yang nikmat dan renyah gurih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400015-28",
    "mainImage": "/sb.full.jpg",
    "image": "/sb.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-goreng-balado-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 50,
        "image": "/sb.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-GORENG-BALADO-75"
      },
      {
        "id": "snak-sosis-goreng-balado-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 40,
        "image": "/sb.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-GORENG-BALADO-150"
      },
      {
        "id": "snak-sosis-goreng-balado-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/sb.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-GORENG-BALADO-250"
      },
      {
        "id": "snak-sosis-goreng-balado-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/sb.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-GORENG-BALADO-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-goreng-bbq",
    "name": "Sosis Goreng BBQ",
    "slug": "sosis-goreng-bbq",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Smokey Nikmat",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": true,
    "rating": 4.8,
    "reviewCount": 966,
    "soldCount": 3450,
    "minPrice": 6000,
    "description": "Sosis goreng potongan renyah berlumur saus bumbu BBQ asap pedas manis yang lezat.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400016-28",
    "mainImage": "/sbbq.full.jpg",
    "image": "/sbbq.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-goreng-bbq-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 0,
        "image": "/sbbq.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-GORENG-BBQ-75"
      },
      {
        "id": "snak-sosis-goreng-bbq-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 0,
        "image": "/sbbq.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-GORENG-BBQ-150"
      },
      {
        "id": "snak-sosis-goreng-bbq-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/sbbq.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-GORENG-BBQ-250"
      },
      {
        "id": "snak-sosis-goreng-bbq-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/sbbq.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-GORENG-BBQ-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-kering-pedas",
    "name": "Sosis Kering Pedas",
    "slug": "sosis-kering-pedas",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Kriuk Renyah",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1394,
    "soldCount": 4980,
    "minPrice": 6000,
    "description": "Sosis kering digoreng sangat garing bertekstur krispi kriuk dibalut cabai pedas kering nampol.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400017-28",
    "mainImage": "/skp.full.jpg",
    "image": "/skp.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-kering-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 50,
        "image": "/skp.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-KERING-PEDAS-75"
      },
      {
        "id": "snak-sosis-kering-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 40,
        "image": "/skp.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-KERING-PEDAS-150"
      },
      {
        "id": "snak-sosis-kering-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/skp.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-KERING-PEDAS-250"
      },
      {
        "id": "snak-sosis-kering-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/skp.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-KERING-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-sosis-goreng-mini",
    "name": "Sosis Goreng Mini",
    "slug": "sosis-goreng-mini",
    "category": "sosis-goreng",
    "categoryName": "Sosis Goreng",
    "badge": "Bite Size",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.7,
    "reviewCount": 770,
    "soldCount": 2750,
    "minPrice": 6000,
    "description": "Sosis potongan mini sekali lahap yang renyah dan gurih, camilan pas di perjalanan.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400018-28",
    "mainImage": "/sm.full.jpg",
    "image": "/sm.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-sosis-goreng-mini-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 6000,
        "originalPrice": 8000,
        "stock": 0,
        "image": "/sm.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-SOSIS-GORENG-MINI-75"
      },
      {
        "id": "snak-sosis-goreng-mini-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 12000,
        "originalPrice": 15000,
        "stock": 0,
        "image": "/sm.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-SOSIS-GORENG-MINI-150"
      },
      {
        "id": "snak-sosis-goreng-mini-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 21600,
        "originalPrice": 25600,
        "stock": 0,
        "image": "/sm.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-SOSIS-GORENG-MINI-250"
      },
      {
        "id": "snak-sosis-goreng-mini-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 30000,
        "originalPrice": 37000,
        "stock": 0,
        "image": "/sm.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-SOSIS-GORENG-MINI-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-pedas",
    "name": "Makaroni Pedas",
    "slug": "makaroni-pedas",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Super Renyah",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 2744,
    "soldCount": 9800,
    "minPrice": 5000,
    "description": "Makaroni goreng bantet renyah tidak keras, berbalur bubuk cabai merah asli berlimpah yang pedas nagih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400019-28",
    "mainImage": "/mp.full.jpg",
    "image": "/mp.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/mp.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-PEDAS-75"
      },
      {
        "id": "snak-makaroni-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/mp.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-PEDAS-150"
      },
      {
        "id": "snak-makaroni-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mp.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-PEDAS-250"
      },
      {
        "id": "snak-makaroni-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mp.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-original",
    "name": "Makaroni Original",
    "slug": "makaroni-original",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Gurih Asin",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 1027,
    "soldCount": 3670,
    "minPrice": 5000,
    "description": "Makaroni goreng garing asin gurih dengan taburan bawang putih goreng wangi dan garam laut.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400020-28",
    "mainImage": "/mo.full.jpg",
    "image": "/mo.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-original-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/mo.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-ORIGINAL-75"
      },
      {
        "id": "snak-makaroni-original-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/mo.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-ORIGINAL-150"
      },
      {
        "id": "snak-makaroni-original-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mo.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-ORIGINAL-250"
      },
      {
        "id": "snak-makaroni-original-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mo.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-ORIGINAL-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-balado",
    "name": "Makaroni Balado",
    "slug": "makaroni-balado",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Manis Pedas",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": true,
    "rating": 4.8,
    "reviewCount": 1265,
    "soldCount": 4520,
    "minPrice": 5000,
    "description": "Makaroni kriuk bumbu balado pedas manis gurih, tekstur renyah pas di lidah.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400021-28",
    "mainImage": "/mb.full.jpg",
    "image": "/mb.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-balado-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/mb.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-BALADO-75"
      },
      {
        "id": "snak-makaroni-balado-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/mb.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-BALADO-150"
      },
      {
        "id": "snak-makaroni-balado-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mb.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-BALADO-250"
      },
      {
        "id": "snak-makaroni-balado-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mb.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-BALADO-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-daun-jeruk",
    "name": "Makaroni Daun Jeruk",
    "slug": "makaroni-daun-jeruk",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Aroma Khas",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1766,
    "soldCount": 6310,
    "minPrice": 5000,
    "description": "Makaroni renyah bertabur cincangan daun jeruk purut segar yang harum dan cabai pedas nikmat.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400022-28",
    "mainImage": "/mdj.full.jpg",
    "image": "/mdj.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-daun-jeruk-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 50,
        "image": "/mdj.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-DAUN-JERUK-75"
      },
      {
        "id": "snak-makaroni-daun-jeruk-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 40,
        "image": "/mdj.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-DAUN-JERUK-150"
      },
      {
        "id": "snak-makaroni-daun-jeruk-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mdj.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-DAUN-JERUK-250"
      },
      {
        "id": "snak-makaroni-daun-jeruk-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mdj.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-DAUN-JERUK-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-bbq",
    "name": "Makaroni BBQ",
    "slug": "makaroni-bbq",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Rasa Smokey",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.7,
    "reviewCount": 834,
    "soldCount": 2980,
    "minPrice": 5000,
    "description": "Makaroni renyah rasa BBQ panggang dengan bumbu rempah gurih khas daging asap.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400023-28",
    "mainImage": "/mbq.full.jpg",
    "image": "/mbq.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-bbq-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/mbq.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-BBQ-75"
      },
      {
        "id": "snak-makaroni-bbq-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/mbq.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-BBQ-150"
      },
      {
        "id": "snak-makaroni-bbq-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mbq.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-BBQ-250"
      },
      {
        "id": "snak-makaroni-bbq-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mbq.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-BBQ-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-makaroni-extra-pedas",
    "name": "Makaroni Extra Pedas",
    "slug": "makaroni-extra-pedas",
    "category": "makaroni-pedas",
    "categoryName": "Makaroni",
    "badge": "Pedas Gila",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1993,
    "soldCount": 7120,
    "minPrice": 5000,
    "description": "Makaroni goreng bantet berbalur cabai rawit super pedas level maksimal, bikin melek seketika!",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400024-28",
    "mainImage": "/mep.full.jpg",
    "image": "/mep.full.jpg",
    "sizeVariants": [
      {
        "id": "snak-makaroni-extra-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/mep.75.jpg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MAKARONI-EXTRA-PEDAS-75"
      },
      {
        "id": "snak-makaroni-extra-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/mep.150.jpg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MAKARONI-EXTRA-PEDAS-150"
      },
      {
        "id": "snak-makaroni-extra-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/mep.250.jpg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MAKARONI-EXTRA-PEDAS-250"
      },
      {
        "id": "snak-makaroni-extra-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/mep.500.jpg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MAKARONI-EXTRA-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-mie-lidi-pedas",
    "name": "Mie Lidi Pedas",
    "slug": "mie-lidi-pedas",
    "category": "camilan-lain",
    "categoryName": "Camilan Tambahan",
    "badge": "Nostalgia",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1514,
    "soldCount": 5410,
    "minPrice": 5000,
    "description": "Mie lidi renyah panjang berlumur bumbu cabai rawit pedas dan daun jeruk gurih nostalgia jajanan SD.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400025-28",
    "mainImage": "/ml.full.jpeg",
    "image": "/ml.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-mie-lidi-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/ml.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-MIE-LIDI-PEDAS-75"
      },
      {
        "id": "snak-mie-lidi-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/ml.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-MIE-LIDI-PEDAS-150"
      },
      {
        "id": "snak-mie-lidi-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/ml.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-MIE-LIDI-PEDAS-250"
      },
      {
        "id": "snak-mie-lidi-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/ml.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-MIE-LIDI-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-keripik-singkong-balado",
    "name": "Keripik Singkong Balado",
    "slug": "keripik-singkong-balado",
    "category": "camilan-lain",
    "categoryName": "Camilan Tambahan",
    "badge": "Kriuk Mantap",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": true,
    "rating": 4.8,
    "reviewCount": 1089,
    "soldCount": 3890,
    "minPrice": 5000,
    "description": "Keripik singkong renyah diiris tipis dengan bumbu balado manis pedas yang melimpah.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400026-28",
    "mainImage": "/ks.full.jpeg",
    "image": "/ks.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-keripik-singkong-balado-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/ks.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KERIPIK-SINGKONG-BALADO-75"
      },
      {
        "id": "snak-keripik-singkong-balado-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/ks.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KERIPIK-SINGKONG-BALADO-150"
      },
      {
        "id": "snak-keripik-singkong-balado-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/ks.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KERIPIK-SINGKONG-BALADO-250"
      },
      {
        "id": "snak-keripik-singkong-balado-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/ks.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KERIPIK-SINGKONG-BALADO-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-paket-camilan-campur",
    "name": "Paket Camilan Campur",
    "slug": "paket-camilan-campur",
    "category": "camilan-lain",
    "categoryName": "Camilan Tambahan",
    "badge": "Serba Ada",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1293,
    "soldCount": 4620,
    "minPrice": 5000,
    "description": "Kombinasi aneka camilan gurih renyah dalam satu kemasan: basreng, makaroni, dan kerupuk gurih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400027-28",
    "mainImage": "/cc.full.jpeg",
    "image": "/cc.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-paket-camilan-campur-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/cc.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-PAKET-CAMILAN-CAMPUR-75"
      },
      {
        "id": "snak-paket-camilan-campur-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/cc.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-PAKET-CAMILAN-CAMPUR-150"
      },
      {
        "id": "snak-paket-camilan-campur-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/cc.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-PAKET-CAMILAN-CAMPUR-250"
      },
      {
        "id": "snak-paket-camilan-campur-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/cc.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-PAKET-CAMILAN-CAMPUR-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-kacang-telur-pedas",
    "name": "Kacang Telur Pedas",
    "slug": "kacang-telur-pedas",
    "category": "camilan-lain",
    "categoryName": "Camilan Tambahan",
    "badge": "Gurih Padat",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 868,
    "soldCount": 3100,
    "minPrice": 5000,
    "description": "Kacang tanah pilihan dibalut tepung telur renyah dengan sensasi pedas manis yang gurih.",
    "ingredients": "Bahan alami pilihan nusantara, cabai rawit merah asli, daun jeruk segar, minyak kelapa, garam, bumbu rempah tradisional.",
    "shelfLife": "6 Bulan dalam kemasan standing pouch kedap udara",
    "pirt": "P-IRT No. 206320400029-28",
    "mainImage": "/ktp.full.jpeg",
    "image": "/ktp.full.jpeg",
    "sizeVariants": [
      {
        "id": "snak-kacang-telur-pedas-75",
        "size": "75 gram",
        "weight": "75g",
        "price": 5000,
        "originalPrice": 7000,
        "stock": 0,
        "image": "/ktp.75.jpeg",
        "badge": "Ukuran Mini Hemat",
        "sku": "SNAK-KACANG-TELUR-PEDAS-75"
      },
      {
        "id": "snak-kacang-telur-pedas-150",
        "size": "150 gram",
        "weight": "150g",
        "price": 10000,
        "originalPrice": 13000,
        "stock": 0,
        "image": "/ktp.150.jpeg",
        "badge": "Pas Buat Nonton",
        "sku": "SNAK-KACANG-TELUR-PEDAS-150"
      },
      {
        "id": "snak-kacang-telur-pedas-250",
        "size": "250 gram",
        "weight": "250g",
        "price": 18000,
        "originalPrice": 22000,
        "stock": 0,
        "image": "/ktp.250.jpeg",
        "badge": "Favorit Pelanggan",
        "sku": "SNAK-KACANG-TELUR-PEDAS-250"
      },
      {
        "id": "snak-kacang-telur-pedas-500",
        "size": "500 gram",
        "weight": "500g",
        "price": 25000,
        "originalPrice": 32000,
        "stock": 0,
        "image": "/ktp.500.jpeg",
        "badge": "Paling Puas Kiloan",
        "sku": "SNAK-KACANG-TELUR-PEDAS-500"
      }
    ],
    "flavorVariants": [
      {
        "name": "Pedas Daun Jeruk (Sedang)",
        "level": "Level 2"
      },
      {
        "name": "Extra Pedas Nampol",
        "level": "Level 4"
      },
      {
        "name": "Original Gurih",
        "level": "Level 0"
      }
    ]
  },
  {
    "id": "snak-paket-hemat-basreng",
    "name": "Paket Hemat Basreng",
    "slug": "paket-hemat-basreng",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Super Hemat",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1066,
    "soldCount": 3810,
    "minPrice": 19000,
    "description": "Paket bundling aneka varian basreng favorit (Pedas, Balado, Daun Jeruk) dengan harga lebih hemat.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400033-28",
    "mainImage": "/b2p_origibal 150.jpeg",
    "image": "/b2p_origibal 150.jpeg",
    "sizeVariants": [
      {
        "id": "snak-paket-hemat-basreng-pkg-1",
        "size": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "weight": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "price": 19000,
        "originalPrice": 24000,
        "stock": 30,
        "image": "/b2p_origibal 150.jpeg",
        "badge": "Hemat 5rb",
        "sku": "SNAK-PAKET-HEMAT-BASRENG-PKG-1"
      },
      {
        "id": "snak-paket-hemat-basreng-pkg-2",
        "size": "Paket 3 Pouch Mix Rasa Pedas, Balado, dan Daun Jeruk (3x 150g)",
        "weight": "Paket 3 Pouch Mix Rasa Pedas, Balado, dan Daun Jeruk (3x 150g)",
        "price": 27000,
        "originalPrice": 35000,
        "stock": 25,
        "image": "/b3p_pedbaldaun 150.jpeg",
        "badge": "Paling Laris",
        "sku": "SNAK-PAKET-HEMAT-BASRENG-PKG-2"
      },
      {
        "id": "snak-paket-hemat-basreng-pkg-3",
        "size": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "weight": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "price": 34000,
        "originalPrice": 42000,
        "stock": 0,
        "image": "/bpu_origibal 250.png",
        "badge": "Puas Puas",
        "sku": "SNAK-PAKET-HEMAT-BASRENG-PKG-3"
      },
      {
        "id": "snak-paket-hemat-basreng-pkg-4",
        "size": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "weight": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "price": 47000,
        "originalPrice": 60000,
        "stock": 0,
        "image": "/bkl_origibal 500.jpeg",
        "badge": "Jumbo Hemat",
        "sku": "SNAK-PAKET-HEMAT-BASRENG-PKG-4"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-hemat-keripik-kaca",
    "name": "Paket Hemat Keripik Kaca",
    "slug": "paket-hemat-keripik-kaca",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Paling Diminati",
    "isBestSeller": false,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.8,
    "reviewCount": 686,
    "soldCount": 2450,
    "minPrice": 18000,
    "description": "Paket bundling keripik kaca aneka rasa renyah kriuk dalam beberapa pilihan porsi hemat.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400034-28",
    "mainImage": "/k2p_origibal 150.jpeg",
    "image": "/k2p_origibal 150.jpeg",
    "sizeVariants": [
      {
        "id": "snak-paket-hemat-keripik-kaca-pkg-1",
        "size": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "weight": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "price": 18000,
        "originalPrice": 23000,
        "stock": 0,
        "image": "/k2p_origibal 150.jpeg",
        "badge": "Hemat 5rb",
        "sku": "SNAK-PAKET-HEMAT-KERIPIK-KACA-PKG-1"
      },
      {
        "id": "snak-paket-hemat-keripik-kaca-pkg-2",
        "size": "Paket 3 Pouch Mix Rasa Original, Balado, dan Pedas (3x 150g)",
        "weight": "Paket 3 Pouch Mix Rasa Original, Balado, dan Pedas (3x 150g)",
        "price": 26000,
        "originalPrice": 33000,
        "stock": 0,
        "image": "/k3p_origibalped 150.jpeg",
        "badge": "Favorit",
        "sku": "SNAK-PAKET-HEMAT-KERIPIK-KACA-PKG-2"
      },
      {
        "id": "snak-paket-hemat-keripik-kaca-pkg-3",
        "size": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "weight": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "price": 30000,
        "originalPrice": 38000,
        "stock": 0,
        "image": "/kpu_origibal 250.jpeg",
        "badge": "Puas Kaca",
        "sku": "SNAK-PAKET-HEMAT-KERIPIK-KACA-PKG-3"
      },
      {
        "id": "snak-paket-hemat-keripik-kaca-pkg-4",
        "size": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "weight": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "price": 45000,
        "originalPrice": 56000,
        "stock": 0,
        "image": "/kkl_origibal 500.jpeg",
        "badge": "Jumbo",
        "sku": "SNAK-PAKET-HEMAT-KERIPIK-KACA-PKG-4"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-hemat-makaroni",
    "name": "Paket Hemat Makaroni",
    "slug": "paket-hemat-makaroni",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Hemat Banget",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1114,
    "soldCount": 3980,
    "minPrice": 18000,
    "description": "Paket makaroni renyah lengkap dengan pilihan rasa pedas daun jeruk, balado, dan original.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400035-28",
    "mainImage": "/m2p_origibal 150.jpeg",
    "image": "/m2p_origibal 150.jpeg",
    "sizeVariants": [
      {
        "id": "snak-paket-hemat-makaroni-pkg-1",
        "size": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "weight": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "price": 18000,
        "originalPrice": 23000,
        "stock": 35,
        "image": "/m2p_origibal 150.jpeg",
        "badge": "Hemat 5rb",
        "sku": "SNAK-PAKET-HEMAT-MAKARONI-PKG-1"
      },
      {
        "id": "snak-paket-hemat-makaroni-pkg-2",
        "size": "Paket 3 Pouch Mix Rasa Pedas Daun Jeruk, Balado, dan Original (3x 150g)",
        "weight": "Paket 3 Pouch Mix Rasa Pedas Daun Jeruk, Balado, dan Original (3x 150g)",
        "price": 26000,
        "originalPrice": 33000,
        "stock": 25,
        "image": "/m3p_peddaunbalori 150.jpeg",
        "badge": "Best Seller",
        "sku": "SNAK-PAKET-HEMAT-MAKARONI-PKG-2"
      },
      {
        "id": "snak-paket-hemat-makaroni-pkg-3",
        "size": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "weight": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "price": 32000,
        "originalPrice": 40000,
        "stock": 0,
        "image": "/mpu_origibal 250.jpeg",
        "badge": "Porsi Mantap",
        "sku": "SNAK-PAKET-HEMAT-MAKARONI-PKG-3"
      },
      {
        "id": "snak-paket-hemat-makaroni-pkg-4",
        "size": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "weight": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "price": 45000,
        "originalPrice": 58000,
        "stock": 0,
        "image": "/mkl_origibal 500.jpeg",
        "badge": "Kiloan Maknyus",
        "sku": "SNAK-PAKET-HEMAT-MAKARONI-PKG-4"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-hemat-sosis-goreng",
    "name": "Paket Hemat Sosis Goreng",
    "slug": "paket-hemat-sosis-goreng",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Kombinasi Nikmat",
    "isBestSeller": false,
    "isFlashSale": false,
    "isNew": true,
    "rating": 4.8,
    "reviewCount": 646,
    "soldCount": 2310,
    "minPrice": 21000,
    "description": "Paket bundling sosis goreng mekar aneka rasa (Pedas, Balado, BBQ) dengan porsi hemat.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400036-28",
    "mainImage": "/s2p_origibal 150.jpeg",
    "image": "/s2p_origibal 150.jpeg",
    "sizeVariants": [
      {
        "id": "snak-paket-hemat-sosis-goreng-pkg-1",
        "size": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "weight": "Paket 2 Pouch Mix Rasa Original dan Balado (2x 150g)",
        "price": 21000,
        "originalPrice": 26000,
        "stock": 25,
        "image": "/s2p_origibal 150.jpeg",
        "badge": "Hemat",
        "sku": "SNAK-PAKET-HEMAT-SOSIS-GORENG-PKG-1"
      },
      {
        "id": "snak-paket-hemat-sosis-goreng-pkg-2",
        "size": "Paket 3 Pouch Mix Rasa Pedas, Balado, dan BBQ (3x 150g)",
        "weight": "Paket 3 Pouch Mix Rasa Pedas, Balado, dan BBQ (3x 150g)",
        "price": 30000,
        "originalPrice": 39000,
        "stock": 20,
        "image": "/s3p_pedbalbbq 150.jpeg",
        "badge": "Paling Diminati",
        "sku": "SNAK-PAKET-HEMAT-SOSIS-GORENG-PKG-2"
      },
      {
        "id": "snak-paket-hemat-sosis-goreng-pkg-3",
        "size": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "weight": "Paket Puas Mix Rasa Original dan Balado (2x 250g)",
        "price": 36000,
        "originalPrice": 46000,
        "stock": 0,
        "image": "/spu_origibal 250.jpeg",
        "badge": "Puas Sosis",
        "sku": "SNAK-PAKET-HEMAT-SOSIS-GORENG-PKG-3"
      },
      {
        "id": "snak-paket-hemat-sosis-goreng-pkg-4",
        "size": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "weight": "Paket Kiloan Mix Rasa Original dan Balado (2x 500g)",
        "price": 50000,
        "originalPrice": 65000,
        "stock": 0,
        "image": "/skl_origibal 500.jpeg",
        "badge": "Pesta Sosis",
        "sku": "SNAK-PAKET-HEMAT-SOSIS-GORENG-PKG-4"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-camilan-pedas",
    "name": "Paket Camilan Pedas",
    "slug": "paket-camilan-pedas",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Spesial Pedas",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1265,
    "soldCount": 4520,
    "minPrice": 14000,
    "description": "Paket combo khusus pecinta pedas nusantara: Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400037-28",
    "mainImage": "/pc_pedassantai 75.png",
    "image": "/pc_pedassantai 75.png",
    "sizeVariants": [
      {
        "id": "snak-paket-camilan-pedas-pkg-1",
        "size": "Paket Pedas Santai Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 75g)",
        "weight": "Paket Pedas Santai Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 75g)",
        "price": 14000,
        "originalPrice": 18000,
        "stock": 0,
        "image": "/pc_pedassantai 75.png",
        "badge": "Trial Pedas",
        "sku": "SNAK-PAKET-CAMILAN-PEDAS-PKG-1"
      },
      {
        "id": "snak-paket-camilan-pedas-pkg-2",
        "size": "Paket Pedas Mantap Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 150g)",
        "weight": "Paket Pedas Mantap Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 150g)",
        "price": 28000,
        "originalPrice": 36000,
        "stock": 0,
        "image": "/pc_pedasmantap 150.png",
        "badge": "Favorit Pedas",
        "sku": "SNAK-PAKET-CAMILAN-PEDAS-PKG-2"
      },
      {
        "id": "snak-paket-camilan-pedas-pkg-3",
        "size": "Paket Pedas Monster Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 250g)",
        "weight": "Paket Pedas Monster Mix Rasa Basreng Extra Pedas, Keripik Kaca Pedas, dan Makaroni Pedas (3x 250g)",
        "price": 49000,
        "originalPrice": 62000,
        "stock": 0,
        "image": "/pc_pedasmonster 250.png",
        "badge": "Super Puas",
        "sku": "SNAK-PAKET-CAMILAN-PEDAS-PKG-3"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-mix-3-varian",
    "name": "Paket Mix 3 Varian",
    "slug": "paket-mix-3-varian",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Paling Populer",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1738,
    "soldCount": 6210,
    "minPrice": 14000,
    "description": "Mix 3 camilan terlaris Snack.in: Basreng Balado, Keripik Kaca Daun Jeruk, dan Makaroni Pedas.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400038-28",
    "mainImage": "/m3v_baldaunped 75.png",
    "image": "/m3v_baldaunped 75.png",
    "sizeVariants": [
      {
        "id": "snak-paket-mix-3-varian-pkg-1",
        "size": "Paket Mini Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 75g)",
        "weight": "Paket Mini Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 75g)",
        "price": 14000,
        "originalPrice": 18000,
        "stock": 0,
        "image": "/m3v_baldaunped 75.png",
        "badge": "Porsi Saku",
        "sku": "SNAK-PAKET-MIX-3-VARIAN-PKG-1"
      },
      {
        "id": "snak-paket-mix-3-varian-pkg-2",
        "size": "Paket Sedang Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 150g)",
        "weight": "Paket Sedang Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 150g)",
        "price": 27000,
        "originalPrice": 35000,
        "stock": 0,
        "image": "/m3v_baldaunped 150.png",
        "badge": "Terlaris",
        "sku": "SNAK-PAKET-MIX-3-VARIAN-PKG-2"
      },
      {
        "id": "snak-paket-mix-3-varian-pkg-3",
        "size": "Paket Puas Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 250g)",
        "weight": "Paket Puas Mix Rasa Balado, Daun Jeruk, dan Pedas (3x 250g)",
        "price": 48000,
        "originalPrice": 60000,
        "stock": 0,
        "image": "/m3v_baldaunped 250.png",
        "badge": "Puas Banget",
        "sku": "SNAK-PAKET-MIX-3-VARIAN-PKG-3"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-mix-4-varian",
    "name": "Paket Mix 4 Varian",
    "slug": "paket-mix-4-varian",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Lengkap Seru",
    "isBestSeller": true,
    "isFlashSale": false,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 1433,
    "soldCount": 5120,
    "minPrice": 19000,
    "description": "Paket lengkap 4 pilar camilan Snack.in: Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400039-28",
    "mainImage": "/m4v_baskripsosmak 75.png",
    "image": "/m4v_baskripsosmak 75.png",
    "sizeVariants": [
      {
        "id": "snak-paket-mix-4-varian-pkg-1",
        "size": "Paket Mini 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 75g)",
        "weight": "Paket Mini 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 75g)",
        "price": 19000,
        "originalPrice": 25000,
        "stock": 0,
        "image": "/m4v_baskripsosmak 75.png",
        "badge": "Coba Semua",
        "sku": "SNAK-PAKET-MIX-4-VARIAN-PKG-1"
      },
      {
        "id": "snak-paket-mix-4-varian-pkg-2",
        "size": "Paket Sedang 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 150g)",
        "weight": "Paket Sedang 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 150g)",
        "price": 35000,
        "originalPrice": 45000,
        "stock": 0,
        "image": "/m4v_baskripsosmak 150.png",
        "badge": "Lengkap Hemat",
        "sku": "SNAK-PAKET-MIX-4-VARIAN-PKG-2"
      },
      {
        "id": "snak-paket-mix-4-varian-pkg-3",
        "size": "Paket Jumbo 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 250g)",
        "weight": "Paket Jumbo 4 Rasa Mix Basreng, Keripik Kaca, Sosis Goreng, dan Makaroni (4x 250g)",
        "price": 62000,
        "originalPrice": 78000,
        "stock": 0,
        "image": "/m4v_baskripsosmak 250.png",
        "badge": "Pesta Camilan",
        "sku": "SNAK-PAKET-MIX-4-VARIAN-PKG-3"
      }
    ],
    "flavorVariants": []
  },
  {
    "id": "snak-paket-camilan-anak-kos",
    "name": "Paket Camilan Anak Kos",
    "slug": "paket-camilan-anak-kos",
    "category": "paket-bundling",
    "categoryName": "Paket Bundling",
    "badge": "Paling Hemat",
    "isBestSeller": true,
    "isFlashSale": true,
    "isNew": false,
    "rating": 4.9,
    "reviewCount": 2209,
    "soldCount": 7890,
    "minPrice": 22000,
    "description": "Paket andalan anak kos dan mahasiswa: 5 pouch camilan variatif dengan harga super ramah kantong.",
    "ingredients": "Kombinasi bahan pilihan: Ikan tenggiri, singkong super, sosis sapi/ayam, gandum durum, cabai rawit merah asli, daun jeruk purut, garam laut, rempah gurih.",
    "shelfLife": "5-6 Bulan",
    "pirt": "P-IRT No. 206320400040-28",
    "mainImage": "/ak_hematkos 75.png",
    "image": "/ak_hematkos 75.png",
    "sizeVariants": [
      {
        "id": "snak-paket-camilan-anak-kos-pkg-1",
        "size": "Paket Hemat Kos Mix 5 Varian Camilan (5x 75g)",
        "weight": "Paket Hemat Kos Mix 5 Varian Camilan (5x 75g)",
        "price": 22000,
        "originalPrice": 29000,
        "stock": 0,
        "image": "/ak_hematkos 75.png",
        "badge": "Akhir Bulan Aman",
        "sku": "SNAK-PAKET-CAMILAN-ANAK-KOS-PKG-1"
      },
      {
        "id": "snak-paket-camilan-anak-kos-pkg-2",
        "size": "Paket Kenyang Kos Mix 5 Varian Camilan (5x 150g)",
        "weight": "Paket Kenyang Kos Mix 5 Varian Camilan (5x 150g)",
        "price": 42000,
        "originalPrice": 55000,
        "stock": 0,
        "image": "/ak_kenyangkos 150.png",
        "badge": "Stok Seminggu",
        "sku": "SNAK-PAKET-CAMILAN-ANAK-KOS-PKG-2"
      }
    ],
    "flavorVariants": []
  }
];

export const PROMO_SLOGANS = [
  {
    id: 1,
    title: 'Pedasnya Bikin Nagih!',
    subtitle: 'Diracik dari 100% cabai rawit asli pilihan & daun jeruk purut segar yang wangi semerbak.',
    icon: 'Flame',
    tag: 'RASA JUARA',
    color: '#D32F2F',
    bg: 'linear-gradient(135deg, #FFEBEE 0%, #FFF3E0 100%)'
  },
  {
    id: 2,
    title: 'Ngemil Hemat, Tetap Nikmat!',
    subtitle: 'Konsep camilan kiloan dengan harga ramah kantong mulai Rp5.000, pas buat anak muda & mahasiswa.',
    icon: 'Wallet',
    tag: 'HARGA HEMAT',
    color: '#E65100',
    bg: 'linear-gradient(135deg, #FFF8E1 0%, #FFE0B2 100%)'
  },
  {
    id: 3,
    title: 'Pilih Ukuran Sesukamu!',
    subtitle: 'Bebas pilih kemasan: 75g (mini santai), 150g (teman nonton), 250g (puas), hingga 500g (setengah kilo).',
    icon: 'Package',
    tag: 'FLEKSIBEL',
    color: '#F57F17',
    bg: 'linear-gradient(135deg, #FFFDE7 0%, #FFF3E0 100%)'
  }
];

export const VOUCHERS = [
  {
    code: 'SNAKHEMAT',
    discountPercent: 10,
    maxDiscount: 15000,
    minPurchase: 25000,
    description: 'Diskon 10% s.d Rp 15.000 min. belanja Rp 25.000'
  },
  {
    code: 'GRATISONGKIR',
    shippingDiscount: 10000,
    minPurchase: 30000,
    description: 'Potongan Ongkir Rp 10.000 min. belanja Rp 30.000'
  },
  {
    code: 'PEDASJUARA',
    discountPercent: 15,
    maxDiscount: 20000,
    minPurchase: 45000,
    description: 'Diskon 15% s.d Rp 20.000 min. belanja Rp 45.000'
  }
];

// Format mata uang Rupiah
export const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(number);
};

// ===================================================================
// SISTEM SINKRONISASI DATA PRODUK AKTIF (ADMIN & PELANGGAN)
// Menjamin produk yang dihapus oleh Admin langsung tersinkronisasi dan
// hilang secara permanen dari katalog, kategori, pencarian, dan rekomendasi.
// ===================================================================

export const PERMANENTLY_REMOVED_PRODUCT_IDS = [
  'snak-seblak-kering',
  'snak-kerupuk-kulit-pedas',
  'snak-pangsit-goreng-pedas',
  'snak-keripik-usus'
];

const DELETED_PRODUCTS_KEY = 'snakin_deleted_products_ids';
const CUSTOM_PRODUCTS_KEY = 'snakin_products_db';

/**
 * Mengambil daftar ID produk yang telah dihapus
 */
export const getDeletedProductIds = () => {
  if (typeof window === 'undefined') return [...PERMANENTLY_REMOVED_PRODUCT_IDS];
  try {
    const saved = localStorage.getItem(DELETED_PRODUCTS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.from(new Set([...PERMANENTLY_REMOVED_PRODUCT_IDS, ...parsed]));
  } catch {
    return [...PERMANENTLY_REMOVED_PRODUCT_IDS];
  }
};

// Daftar ID Menu yang Mengandung Keripik Kaca (Kripca) — Stok Kosong / Abu-Abu
export const KRIPCA_PRODUCT_IDS = [
  'snak-keripik-kaca-original',
  'snak-keripik-kaca-pedas',
  'snak-keripik-kaca-daun-jeruk',
  'snak-keripik-kaca-balado',
  'snak-keripik-kaca-level-pedas',
  'snak-keripik-kaca-kemasan-mini',
  'snak-paket-hemat-keripik-kaca',
  'snak-paket-camilan-pedas',
  'snak-paket-mix-3-varian',
  'snak-paket-mix-4-varian'
];

// Konfigurasi Resmi Produk Ready Sesuai Pricelist Toko Snack.in:
// 1. Makaroni (pedas daun jeruk, original, balado) -> Ready semua ukuran (75g, 150g, 250g, 500g)
// 2. Basreng (original, pedas, balado) -> Ready semua ukuran (75g, 150g, 250g, 500g)
// 3. Sosreng (pedas daun jeruk, balado, original daun jeruk) -> HANYA ukuran 75g dan 150g ready. 250g & 500g stok 0.
// Semua menu lain di luar daftar ini: Stok 0 (Stok Habis / Abu-abu).
export const READY_MAKARONI_IDS = [
  'snak-makaroni-pedas',
  'snak-makaroni-original',
  'snak-makaroni-balado',
  'snak-makaroni-daun-jeruk',
  'snak-paket-hemat-makaroni'
];

export const READY_BASRENG_IDS = [
  'snak-basreng-stik-pedas-daun-jeruk',
  'snak-basreng-original',
  'snak-basreng-extra-pedas',
  'snak-basreng-daun-jeruk',
  'snak-basreng-balado',
  'snak-paket-hemat-basreng'
];

export const READY_SOSRENG_IDS = [
  'snak-sosis-goreng-original',
  'snak-sosis-kering-pedas',
  'snak-sosis-goreng-pedas',
  'snak-sosis-goreng-balado',
  'snak-paket-hemat-sosis-goreng'
];

const PRODUCTS_VERSION_KEY = 'snakin_products_version';
const CURRENT_PRODUCTS_VERSION = '20261130_only_75_150_v8';

/**
 * Mengambil semua produk camilan aktif (tersinkronisasi dengan perubahan Admin)
 */
export const getActiveProducts = () => {
  const deletedIds = new Set(getDeletedProductIds());
  let baseProducts = PRODUCTS_DATA;

  if (typeof window !== 'undefined') {
    try {
      // Sinkronisasi versi produk agar cache lokal browser terbarui otomatis
      const storedVersion = localStorage.getItem(PRODUCTS_VERSION_KEY);
      if (storedVersion !== CURRENT_PRODUCTS_VERSION) {
        localStorage.removeItem(CUSTOM_PRODUCTS_KEY);
        localStorage.setItem(PRODUCTS_VERSION_KEY, CURRENT_PRODUCTS_VERSION);
      }

      const customData = localStorage.getItem(CUSTOM_PRODUCTS_KEY);
      if (customData) {
        const parsed = JSON.parse(customData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseProducts = parsed.map((item) => {
            const defaultProd = PRODUCTS_DATA.find((d) => d.id === item.id);
            if (defaultProd) {
              return {
                ...defaultProd,
                ...item,
                mainImage: item.mainImage || defaultProd.mainImage || '',
                image: item.image || defaultProd.image || '',
                sizeVariants: (item.sizeVariants || []).map((v, idx) => {
                  const defVariant = defaultProd.sizeVariants?.[idx];
                  return {
                    ...v,
                    image: v.image || defVariant?.image || ''
                  };
                })
              };
            }
            return item;
          });
        }
      }
    } catch (e) {
      console.warn('Error reading snakin_products_db:', e);
    }
  }

  // Filter ketat: hilangkan semua produk yang telah dihapus
  const filtered = baseProducts.filter(
    (p) => !deletedIds.has(p.id) && !deletedIds.has(p.slug)
  );

  // Terapkan aturan ketat stok siap saji (Ready) dan stok habis (Abu-abu)
  return filtered.map((p) => {
    const isKripca = KRIPCA_PRODUCT_IDS.includes(p.id) || p.category === 'keripik-kaca';
    const isMakaroniReady = READY_MAKARONI_IDS.includes(p.id);
    const isBasrengReady = READY_BASRENG_IDS.includes(p.id);
    const isSosrengReady = READY_SOSRENG_IDS.includes(p.id);

    const isReadyProduct = isMakaroniReady || isBasrengReady || isSosrengReady || p.id === 'snak-paket-camilan-anak-kos' || p.category === 'paket-bundling';

    // 1. Menu di luar daftar produk resmi (misal Keripik Kaca, Mie Lidi, camilan dummy lain):
    // Seluruh varian ukuran stok 0 (Stok Habis / Abu-abu).
    if (isKripca || !isReadyProduct) {
      return {
        ...p,
        sizeVariants: (p.sizeVariants || []).map((sv) => ({
          ...sv,
          stock: 0
        }))
      };
    }

    // 2. Untuk SEMUA produk resmi (Makaroni, Basreng, Sosreng, Paket Hemat):
    // HANYA ukuran 75 gram dan 150 gram yang TERSEDIA (READY).
    // Ukuran 250 gram dan 500 gram (serta ukuran > 150g lainnya) STOK 0 (Stok Habis / Abu-abu).
    return {
      ...p,
      sizeVariants: (p.sizeVariants || []).map((sv) => {
        const sizeStr = (sv.size || '').toLowerCase();
        const weightStr = (sv.weight || '').toLowerCase();
        
        // Jika ukuran adalah 250g, 500g, atau kiloan -> Stok 0 (Habis)
        const isLargeSize = sizeStr.includes('250') || sizeStr.includes('500') || sizeStr.includes('kilo') || 
                            weightStr.includes('250') || weightStr.includes('500') || weightStr.includes('1000');
        
        // Ukuran 75g atau 150g -> Ready
        const is75or150 = !isLargeSize && (
          sizeStr.includes('75') || sizeStr.includes('150') ||
          weightStr.includes('75') || weightStr.includes('150')
        );

        let readyStock = Number(sv.stock) || 0;
        if (is75or150) {
          if (readyStock <= 0) {
            readyStock = sizeStr.includes('75') ? 50 : 40;
          }
        } else {
          readyStock = 0;
        }

        return {
          ...sv,
          stock: readyStock
        };
      })
    };
  });
};

/**
 * Mencari produk camilan aktif berdasarkan ID atau Slug
 */
export const getActiveProductById = (idOrSlug) => {
  if (!idOrSlug) return null;
  const products = getActiveProducts();
  return products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
};

/**
 * Memeriksa apakah suatu produk masih berstatus aktif (belum dihapus)
 */
export const isProductActive = (idOrSlug) => {
  if (!idOrSlug) return false;
  const deletedIds = new Set(getDeletedProductIds());
  if (deletedIds.has(idOrSlug)) return false;
  return getActiveProducts().some((p) => p.id === idOrSlug || p.slug === idOrSlug);
};

/**
 * Menghapus produk secara permanen oleh Admin dan menyinkronkan ke seluruh sistem (Pelanggan & Admin)
 * Memastikan produk terhapus total dari katalog, halaman detail, keranjang, dan toko publik
 */
export const deleteProductById = (productId) => {
  if (!productId) return false;
  if (typeof window === 'undefined') return true;

  try {
    const targetProd = PRODUCTS_DATA.find((p) => p.id === productId || p.slug === productId);
    const idsToAdd = [productId];
    if (targetProd?.id && !idsToAdd.includes(targetProd.id)) idsToAdd.push(targetProd.id);
    if (targetProd?.slug && !idsToAdd.includes(targetProd.slug)) idsToAdd.push(targetProd.slug);

    const deleted = getDeletedProductIds();
    let hasChanged = false;
    idsToAdd.forEach((id) => {
      if (!deleted.includes(id)) {
        deleted.push(id);
        hasChanged = true;
      }
    });

    if (hasChanged) {
      localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(deleted));
    }

    // Bersihkan produk dari snakin_products_db (penyimpanan kustom lokal)
    const currentActive = getActiveProducts().filter(
      (p) => !idsToAdd.includes(p.id) && !idsToAdd.includes(p.slug)
    );
    localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(currentActive));

    // Bersihkan produk yang dihapus dari keranjang belanja pelanggan (snakin_cart)
    try {
      const rawCart = localStorage.getItem('snakin_cart');
      if (rawCart) {
        const cart = JSON.parse(rawCart);
        const filteredCart = cart.filter((item) => {
          const itemPid = item.productId || item.product?.id || item.product?.slug;
          return !idsToAdd.includes(itemPid);
        });
        localStorage.setItem('snakin_cart', JSON.stringify(filteredCart));
        window.dispatchEvent(new CustomEvent('snakin_cart_updated'));
      }
    } catch (cartErr) {
      console.warn('Error clearing deleted product from cart:', cartErr);
    }

    // Siarkan pembaruan realtime ke seluruh halaman website pelanggan & admin
    window.dispatchEvent(
      new CustomEvent('snakin_products_updated', {
        detail: { action: 'delete', productId, ids: idsToAdd }
      })
    );
    return true;
  } catch (e) {
    console.error('Error deleting product from storage:', e);
    return false;
  }
};

/**
 * Menyimpan / memperbarui produk camilan di database lokal
 */
export const saveProductToDb = (productData) => {
  if (!productData || !productData.id || typeof window === 'undefined') return;
  try {
    const current = getActiveProducts();
    const existingIndex = current.findIndex((p) => p.id === productData.id);
    let updated;
    if (existingIndex > -1) {
      updated = [...current];
      updated[existingIndex] = { ...updated[existingIndex], ...productData };
    } else {
      updated = [productData, ...current];
    }
    localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(updated));

    // Jika produk sebelumnya terdaftar di deleted IDs, pulihkan
    const deleted = getDeletedProductIds().filter((id) => id !== productData.id);
    localStorage.setItem(DELETED_PRODUCTS_KEY, JSON.stringify(deleted));

    window.dispatchEvent(
      new CustomEvent('snakin_products_updated', {
        detail: { action: 'save', productId: productData.id }
      })
    );
  } catch (e) {
    console.error('Error saving product to db:', e);
  }
};
