// Service Pengelolaan Pesanan & Persiapan Database Proses 2 Snack.in
import { STORE_INFO, formatRupiah, PRODUCTS_DATA, getActiveProducts, saveProductToDb } from '../data/productsData';
import { calculateTotalWeightInGrams, formatWeightDisplay, isOverWeightLimit } from '../utils/weightHelper';
import { DEFAULT_FALLBACK_IMAGE } from '../utils/imageHelper';

const ORDERS_STORAGE_KEY = 'snakin_orders_db';
const MY_ORDERS_KEY = 'snakin_my_order_ids';
const LAST_PHONE_KEY = 'snakin_last_customer_phone';
const STOCK_LOGS_STORAGE_KEY = 'snakin_stock_history_db';
const ORDERS_VERSION_KEY = 'snakin_orders_version';
const CURRENT_ORDERS_VERSION = 'v7_production_clean_no_dummy';

/**
 * Data pesanan awal produksi bersih (tanpa data dummy)
 * Menampung pesanan riil dari pelanggan website
 */
export const DEFAULT_INITIAL_ORDERS = [];

/**
 * Mengambil seluruh riwayat log perubahan stok Snack.in (Ketentuan 9.C)
 */
export const getStockLogs = () => {
  try {
    const raw = localStorage.getItem(STOCK_LOGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Menambahkan catatan riwayat stok ke database
 */
export const addStockLog = (entry) => {
  try {
    const current = getStockLogs();
    const newLog = {
      id: `stk-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      ...entry
    };
    localStorage.setItem(STOCK_LOGS_STORAGE_KEY, JSON.stringify([newLog, ...current]));
    return newLog;
  } catch (err) {
    console.error('Error logging stock:', err);
    return null;
  }
};

/**
 * Mencari produk dan varian ukuran yang cocok dari katalog produk aktif
 */
export const findProductAndSizeVariant = (item, allProducts = null) => {
  const prods = allProducts || (typeof getActiveProducts === 'function' ? getActiveProducts() : PRODUCTS_DATA);
  const itemName = (item.name || item.product?.name || '').toLowerCase();
  const itemId = (item.productId || item.product?.id || '').toLowerCase();
  const itemSize = (item.size || '').toLowerCase();
  const itemVariant = (item.variant || '').toLowerCase();

  // 1. Temukan produk dasar
  let targetProd = prods.find(
    (p) => (itemId && p.id?.toLowerCase() === itemId) || (itemName && p.name?.toLowerCase() === itemName)
  );

  // 2. Jika ada varian rasa dan bukan 'original', periksa produk rasa kategori sama
  if (targetProd && itemVariant && itemVariant !== 'original' && targetProd.category) {
    const categoryProds = prods.filter((p) => p.category === targetProd.category);
    const flavorMatch = categoryProds.find((p) => {
      const pLower = p.name.toLowerCase();
      if (itemVariant.includes('extra pedas') && (pLower.includes('extra pedas') || pLower.includes('level pedas'))) return true;
      if (
        (itemVariant.includes('daun jeruk') || itemVariant.includes('pedas daun')) &&
        (pLower.includes('daun jeruk') || pLower.includes('stik pedas') || pLower.includes('kering pedas'))
      ) return true;
      if (itemVariant.includes('balado') && pLower.includes('balado')) return true;
      if (itemVariant.includes('bbq') && pLower.includes('bbq')) return true;
      if (itemVariant.includes('original') && pLower.includes('original')) return true;
      return false;
    });
    if (flavorMatch) {
      targetProd = flavorMatch;
    }
  }

  if (!targetProd && itemName) {
    targetProd = prods.find((p) => p.name?.toLowerCase().includes(itemName) || itemName.includes(p.name?.toLowerCase()));
  }

  if (!targetProd) {
    return { targetProd: null, targetSizeVariant: null };
  }

  // 3. Temukan sizeVariant di dalam produk
  let targetSizeVariant = null;
  if (targetProd.sizeVariants && targetProd.sizeVariants.length > 0) {
    targetSizeVariant = targetProd.sizeVariants.find((sv) => {
      const sLower = (sv.size || '').toLowerCase();
      const wLower = (sv.weight || '').toLowerCase();
      if (sLower === itemSize || wLower === itemSize) return true;
      const sNum = sLower.replace(/[^0-9]/g, '');
      const itemNum = itemSize.replace(/[^0-9]/g, '');
      if (sNum && itemNum && sNum === itemNum) return true;
      return false;
    });
    if (!targetSizeVariant && targetProd.sizeVariants.length > 0) {
      targetSizeVariant = targetProd.sizeVariants[0];
    }
  }

  return { targetProd, targetSizeVariant };
};

/**
 * Memeriksa ketersediaan stok sebelum pesanan dikonfirmasi (Ketentuan 9.A & 9.C)
 */
export const checkOrderStockAvailability = (orderItems, allProducts = null) => {
  const issues = [];
  const prods = allProducts || (typeof getActiveProducts === 'function' ? getActiveProducts() : PRODUCTS_DATA);

  (orderItems || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const requiredQty = Number(item.quantity) || 1;

    if (!targetProd) {
      issues.push(`Produk "${item.name}" tidak ditemukan di katalog.`);
    } else if (!targetSizeVariant) {
      issues.push(`Ukuran "${item.size}" untuk produk "${targetProd.name}" tidak tersedia.`);
    } else {
      const currentStock = Number(targetSizeVariant.stock) || 0;
      if (currentStock < requiredQty) {
        issues.push(
          `Stok "${targetProd.name} (${targetSizeVariant.size})" tidak mencukupi (Tersedia: ${currentStock} bungkus, Dibutuhkan: ${requiredQty} bungkus).`
        );
      }
    }
  });

  return {
    available: issues.length === 0,
    issues
  };
};

/**
 * Mengurangi stok produk saat pesanan beralih ke "Sedang Diproses" (Ketentuan 9.A)
 * Mencegah pengurangan ganda dengan flag order.stockDeducted
 */
export const deductOrderStock = (order) => {
  if (!order || order.stockDeducted) {
    return { success: true, alreadyDeducted: true };
  }

  const prods = typeof getActiveProducts === 'function' ? getActiveProducts() : PRODUCTS_DATA;
  const stockCheck = checkOrderStockAvailability(order.items, prods);
  if (!stockCheck.available) {
    return {
      success: false,
      reason: 'insufficient_stock',
      error: stockCheck.issues.join('; ')
    };
  }

  // Lakukan pemotongan stok pada produk aktif
  (order.items || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const requiredQty = Number(item.quantity) || 1;

    if (targetProd && targetSizeVariant) {
      const stockBefore = Number(targetSizeVariant.stock) || 0;
      const stockAfter = Math.max(0, stockBefore - requiredQty);
      targetSizeVariant.stock = stockAfter;

      // Simpan perubahan produk ke database
      if (typeof saveProductToDb === 'function') {
        saveProductToDb(targetProd);
      }

      // Catat log stok ke database
      addStockLog({
        type: 'KELUAR',
        orderNumber: order.orderNumber,
        productName: targetProd.name,
        size: targetSizeVariant.size,
        variant: item.variant || 'Original',
        quantity: requiredQty,
        stockBefore,
        stockAfter,
        description: `Pengurangan stok otomatis pesanan #${order.orderNumber} (Sedang Diproses)`
      });
    }
  });

  order.stockDeducted = true;
  order.stockDeductedAt = new Date().toISOString();

  // Siarkan pembaruan stok ke seluruh website pelanggan & admin
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('snakin_products_updated', {
        detail: { action: 'stock_deducted', orderNumber: order.orderNumber }
      })
    );
  }

  return { success: true };
};

/**
 * Mengembalikan stok produk saat pesanan dibatalkan (Ketentuan 9.B)
 * Hanya mengembalikan stok jika sebelumnya sudah dikurangi (order.stockDeducted)
 * dan belum pernah dikembalikan (order.stockRestored)
 */
export const restoreOrderStock = (order) => {
  if (!order) return { success: false };
  if (!order.stockDeducted) {
    return { success: true, restored: false, reason: 'not_previously_deducted' };
  }
  if (order.stockRestored) {
    return { success: true, restored: false, reason: 'already_restored' };
  }

  const prods = typeof getActiveProducts === 'function' ? getActiveProducts() : PRODUCTS_DATA;

  (order.items || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const returnQty = Number(item.quantity) || 1;

    if (targetProd && targetSizeVariant) {
      const stockBefore = Number(targetSizeVariant.stock) || 0;
      const stockAfter = stockBefore + returnQty;
      targetSizeVariant.stock = stockAfter;

      if (typeof saveProductToDb === 'function') {
        saveProductToDb(targetProd);
      }

      // Catat log stok ke database
      addStockLog({
        type: 'PENGEMBALIAN',
        orderNumber: order.orderNumber,
        productName: targetProd.name,
        size: targetSizeVariant.size,
        variant: item.variant || 'Original',
        quantity: returnQty,
        stockBefore,
        stockAfter,
        description: `Pengembalian stok otomatis pesanan #${order.orderNumber} dibatalkan`
      });
    }
  });

  order.stockRestored = true;
  order.stockDeducted = false;
  order.stockRestoredAt = new Date().toISOString();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('snakin_products_updated', {
        detail: { action: 'stock_restored', orderNumber: order.orderNumber }
      })
    );
  }

  return { success: true, restored: true };
};

/**
 * Daftar 5 status pesanan resmi Snack.in
 */
export const ORDER_STATUSES = {
  PENDING: 'Menunggu Konfirmasi',
  PROCESSING: 'Sedang Diproses',
  SHIPPED: 'Pesanan Dikirim',
  COMPLETED: 'Pesanan Selesai',
  CANCELLED: 'Pesanan Dibatalkan'
};

/**
 * Normalisasi status pesanan ke dalam 5 status standar resmi
 */
export const normalizeOrderStatus = (status) => {
  if (!status || typeof status !== 'string') return 'Menunggu Konfirmasi';
  const clean = status.trim();
  if (clean === 'Sedang Diproses' || clean === 'Diproses' || clean === 'Dikonfirmasi') {
    return 'Sedang Diproses';
  }
  if (clean === 'Pesanan Dikirim' || clean === 'Dikirim') {
    return 'Pesanan Dikirim';
  }
  if (clean === 'Pesanan Selesai' || clean === 'Selesai') {
    return 'Pesanan Selesai';
  }
  if (clean === 'Pesanan Dibatalkan' || clean === 'Dibatalkan') {
    return 'Pesanan Dibatalkan';
  }
  return 'Menunggu Konfirmasi';
};

/**
 * Penyamaran Nomor WhatsApp Pelanggan (Ketentuan 5)
 * Contoh: 085669968459 -> 0856******459
 */
export const maskPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') return '-';
  const clean = phone.trim();
  const digits = clean.replace(/[^0-9]/g, '');
  if (digits.length < 8) return clean;
  
  const first4 = digits.slice(0, 4);
  const last3 = digits.slice(-3);
  return `${first4}******${last3}`;
};

/**
 * Penyamaran Alamat Pengiriman Menggunakan Inisial (Ketentuan 6)
 * Contoh:
 * - "Kampus Unsri Bukit" -> "K.U.B."
 * - "Jalan Merdeka No. 25 Palembang" -> "J.M.N.25.P."
 */
export const maskAddressToInitials = (address) => {
  if (!address || typeof address !== 'string') return '-';
  const parts = address.trim().split(/[\s,]+/);
  const initials = parts
    .filter((p) => p.length > 0)
    .map((p) => {
      const clean = p.replace(/[^a-zA-Z0-9]/g, '');
      if (!clean) return '';
      if (/^\d+$/.test(clean)) return clean + '.';
      return clean.charAt(0).toUpperCase() + '.';
    })
    .filter(Boolean);

  return initials.join('') || '-';
};

/**
 * Helper mencocokkan gambar produk asli yang dibeli berdasarkan produk, varian rasa, dan ukuran
 * (Ketentuan 4: Jangan gunakan placeholder/acak jika gambar asli tersedia)
 */
export const resolveOrderItemImage = (item, allProducts = null) => {
  if (!item) return DEFAULT_FALLBACK_IMAGE;

  // Jika item sudah menyimpan path gambar spesifik yang valid
  if (item.image && typeof item.image === 'string' && item.image.trim() !== '' && !item.image.includes('data:image/svg')) {
    return item.image.trim();
  }

  const prods = allProducts || (typeof getActiveProducts === 'function' ? getActiveProducts() : PRODUCTS_DATA);
  const itemName = (item.name || item.product?.name || '').toLowerCase();
  const itemId = (item.productId || item.product?.id || '').toLowerCase();
  const itemSize = (item.size || '').toLowerCase();
  const itemVariant = (item.variant || '').toLowerCase();

  // 1. Temukan produk dasar berdasarkan ID atau Nama
  let targetProd = prods.find(
    (p) => (itemId && p.id?.toLowerCase() === itemId) || (itemName && p.name?.toLowerCase() === itemName)
  );

  // 2. Jika ada varian rasa dan bukan 'original', periksa apakah ada produk saudara di kategori yang sama
  if (targetProd && itemVariant && itemVariant !== 'original' && targetProd.category) {
    const categoryProds = prods.filter((p) => p.category === targetProd.category);
    const flavorMatch = categoryProds.find((p) => {
      const pLower = p.name.toLowerCase();
      if (itemVariant.includes('extra pedas') && (pLower.includes('extra pedas') || pLower.includes('level pedas'))) return true;
      if (
        (itemVariant.includes('daun jeruk') || itemVariant.includes('pedas daun')) &&
        (pLower.includes('daun jeruk') || pLower.includes('stik pedas') || pLower.includes('kering pedas'))
      ) return true;
      if (itemVariant.includes('balado') && pLower.includes('balado')) return true;
      if (itemVariant.includes('bbq') && pLower.includes('bbq')) return true;
      if (itemVariant.includes('original') && pLower.includes('original')) return true;
      return false;
    });
    if (flavorMatch) {
      targetProd = flavorMatch;
    }
  }

  // 3. Fallback pencocokan nama sebagian jika belum ditemukan
  if (!targetProd && itemName) {
    targetProd = prods.find((p) => p.name?.toLowerCase().includes(itemName) || itemName.includes(p.name?.toLowerCase()));
  }

  // 4. Cari gambar ukuran spesifik pada sizeVariants
  if (targetProd && targetProd.sizeVariants && targetProd.sizeVariants.length > 0) {
    const matchedSize = targetProd.sizeVariants.find((sv) => {
      const sLower = (sv.size || '').toLowerCase();
      const wLower = (sv.weight || '').toLowerCase();
      if (sLower === itemSize || wLower === itemSize) return true;
      const sNum = sLower.replace(/[^0-9]/g, '');
      const itemNum = itemSize.replace(/[^0-9]/g, '');
      if (sNum && itemNum && sNum === itemNum) return true;
      return false;
    });

    if (matchedSize && matchedSize.image) {
      return matchedSize.image;
    }
  }

  // 5. Gunakan gambar utama produk jika ukuran tidak spesifik
  if (targetProd && (targetProd.mainImage || targetProd.image)) {
    return targetProd.mainImage || targetProd.image;
  }

  return DEFAULT_FALLBACK_IMAGE;
};

/**
 * Metadata status pesanan untuk warna dan badge tampilan
 */
export const ORDER_STATUS_MAP = {
  'Menunggu Konfirmasi': {
    label: 'Menunggu Konfirmasi',
    badgeClass: 'status-pending',
    color: '#E65100',
    background: '#FFF3E0',
    borderColor: '#FFE0B2',
    description: 'Pesanan baru masuk & menunggu konfirmasi admin.'
  },
  'Sedang Diproses': {
    label: 'Sedang Diproses',
    badgeClass: 'status-processing',
    color: '#0288D1',
    background: '#E1F5FE',
    borderColor: '#B3E5FC',
    description: 'Admin sudah mengonfirmasi pesanan dan mulai menyiapkan produk.'
  },
  'Diproses': {
    label: 'Sedang Diproses',
    badgeClass: 'status-processing',
    color: '#0288D1',
    background: '#E1F5FE',
    borderColor: '#B3E5FC',
    description: 'Admin sudah mengonfirmasi pesanan dan mulai menyiapkan produk.'
  },
  'Dikonfirmasi': {
    label: 'Sedang Diproses',
    badgeClass: 'status-processing',
    color: '#0288D1',
    background: '#E1F5FE',
    borderColor: '#B3E5FC',
    description: 'Admin sudah mengonfirmasi pesanan dan mulai menyiapkan produk.'
  },
  'Pesanan Dikirim': {
    label: 'Pesanan Dikirim',
    badgeClass: 'status-shipped',
    color: '#7B1FA2',
    background: '#F3E5F5',
    borderColor: '#E1BEE7',
    description: 'Pesanan sudah diserahkan kepada kurir atau sedang dalam pengiriman.'
  },
  'Dikirim': {
    label: 'Pesanan Dikirim',
    badgeClass: 'status-shipped',
    color: '#7B1FA2',
    background: '#F3E5F5',
    borderColor: '#E1BEE7',
    description: 'Pesanan sudah diserahkan kepada kurir atau sedang dalam pengiriman.'
  },
  'Pesanan Selesai': {
    label: 'Pesanan Selesai',
    badgeClass: 'status-completed',
    color: '#2E7D32',
    background: '#E8F5E9',
    borderColor: '#C8E6C9',
    description: 'Pesanan sudah diterima pelanggan.'
  },
  'Selesai': {
    label: 'Pesanan Selesai',
    badgeClass: 'status-completed',
    color: '#2E7D32',
    background: '#E8F5E9',
    borderColor: '#C8E6C9',
    description: 'Pesanan sudah diterima pelanggan.'
  },
  'Pesanan Dibatalkan': {
    label: 'Pesanan Dibatalkan',
    badgeClass: 'status-cancelled',
    color: '#C62828',
    background: '#FFEBEE',
    borderColor: '#FFCDD2',
    description: 'Pesanan dibatalkan oleh admin sesuai kondisi pesanan.'
  },
  'Dibatalkan': {
    label: 'Pesanan Dibatalkan',
    badgeClass: 'status-cancelled',
    color: '#C62828',
    background: '#FFEBEE',
    borderColor: '#FFCDD2',
    description: 'Pesanan dibatalkan oleh admin sesuai kondisi pesanan.'
  }
};

/**
 * Buat nomor pesanan unik berformat: SNK-YYMMDD-XXXX
 */
export const generateOrderNumber = () => {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const date = String(now.getDate()).padStart(2, '0');
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SNK-${year}${month}${date}-${randomDigits}`;
};

/**
 * Format tanggal Indonesia ramah pengguna
 */
export const formatOrderDate = (date = new Date()) => {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(date));
};

/**
 * Ambil daftar semua pesanan dari penyimpanan (simulasi database backend)
 * Bersih tanpa dummy: siap menerima pesanan riil pelanggan
 */
export const getAllOrders = () => {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const ver = localStorage.getItem(ORDERS_VERSION_KEY);

    // Otomatis bersihkan data dummy versi sebelumnya untuk persiapan produksi
    if (!raw || ver !== CURRENT_ORDERS_VERSION) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
      localStorage.setItem(MY_ORDERS_KEY, JSON.stringify([]));
      localStorage.removeItem(LAST_PHONE_KEY);
      localStorage.setItem(ORDERS_VERSION_KEY, CURRENT_ORDERS_VERSION);
      return [];
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error fetching orders:', err);
    return [];
  }
};

/**
 * Kosongkan / bersihkan seluruh data pesanan untuk persiapan produksi nyata
 */
export const clearAllOrders = () => {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(MY_ORDERS_KEY, JSON.stringify([]));
    localStorage.removeItem(LAST_PHONE_KEY);
    localStorage.setItem(ORDERS_VERSION_KEY, CURRENT_ORDERS_VERSION);

    window.dispatchEvent(
      new CustomEvent('snakin_orders_updated', {
        detail: { action: 'cleared', orders: [] }
      })
    );
    return [];
  } catch (err) {
    console.error('Error clearing orders:', err);
    return [];
  }
};

export const resetAllOrdersToDefault = clearAllOrders;

/**
 * Ambil riwayat pesanan milik pelanggan pada perangkat ini, atau berdasarkan kata kunci pencarian
 */
export const getCustomerOrders = (searchQuery = '') => {
  const all = getAllOrders();
  if (!all || all.length === 0) return [];

  const q = searchQuery.trim().toLowerCase();

  // Jika pelanggan mengetikkan query pencarian (Nomor Pesanan atau No. WhatsApp)
  if (q) {
    const cleanNum = q.replace(/[^0-9]/g, '');
    return all.filter((order) => {
      const matchOrderNum = order.orderNumber?.toLowerCase().includes(q);
      const matchPhone = cleanNum && order.customerPhone?.replace(/[^0-9]/g, '').includes(cleanNum);
      const matchName = order.customerName?.toLowerCase().includes(q);
      return matchOrderNum || matchPhone || matchName;
    });
  }

  // Jika tidak ada query: ambil pesanan milik perangkat/sesi pelanggan ini
  try {
    const myOrderIds = JSON.parse(localStorage.getItem(MY_ORDERS_KEY) || '[]');
    const lastPhone = (localStorage.getItem(LAST_PHONE_KEY) || '').replace(/[^0-9]/g, '');

    if (myOrderIds.length === 0 && !lastPhone) {
      return all;
    }

    const filtered = all.filter((order) => {
      const isMyId = myOrderIds.includes(order.orderNumber);
      const isMyPhone = lastPhone && order.customerPhone?.replace(/[^0-9]/g, '') === lastPhone;
      return isMyId || isMyPhone;
    });

    return filtered;
  } catch {
    return all;
  }
};

/**
 * Simpan pesanan baru ke database (simulasi backend Proses 2)
 * Status awal pesanan SELALU "Menunggu Konfirmasi" (Ketentuan 1)
 * TIDAK mengurangi stok pada tahap ini (Ketentuan 1 & 2)
 * Mencegah pembuatan pesanan ganda jika tombol WhatsApp ditekan berulang kali
 */
export const createOrder = (orderData) => {
  if (!orderData) return null;

  try {
    const existing = getAllOrders();

    // 1. Cek duplikasi jika nomor pesanan sudah terdaftar
    if (orderData.orderNumber) {
      const found = existing.find((o) => o.orderNumber === orderData.orderNumber);
      if (found) return found;
    }

    // 2. Cek pencegahan pesanan ganda (Deduplication)
    // Jika ada pesanan dengan nomor telepon sama, total sama, dan jumlah item sama dalam 20 detik terakhir
    const nowMs = Date.now();
    const cleanPhone = (orderData.customerPhone || '').replace(/[^0-9]/g, '');
    const candidateTotal = Number(orderData.grandTotal || orderData.total || 0);
    const candidateItemCount = (orderData.items || []).length;

    const recentDuplicate = existing.find((o) => {
      if (!o.createdAt) return false;
      const orderMs = new Date(o.createdAt).getTime();
      if (nowMs - orderMs > 20000) return false; // Batas 20 detik
      const oPhone = (o.customerPhone || '').replace(/[^0-9]/g, '');
      const oTotal = Number(o.grandTotal || o.total || 0);
      const oItemCount = (o.items || []).length;
      return cleanPhone && oPhone === cleanPhone && oTotal === candidateTotal && oItemCount === candidateItemCount;
    });

    if (recentDuplicate) {
      return recentDuplicate;
    }

    const orderNumber = orderData.orderNumber || generateOrderNumber();
    const createdAt = new Date().toISOString();

    const newOrder = {
      orderNumber,
      createdAt,
      customerName: orderData.customerName || 'Pelanggan Snack.in',
      customerPhone: orderData.customerPhone || '',
      customerAddress: orderData.customerAddress || '',
      items: (orderData.items || []).map((item) => {
        const itemImage = item.image || resolveOrderItemImage(item);
        const itemPrice = Number(item.price) || 5000;
        const itemQty = Number(item.quantity) || 1;
        return {
          productId: item.productId || item.product?.id,
          name: item.product?.name || item.name,
          size: item.size || '75 gram',
          variant: item.variant || 'Original',
          quantity: itemQty,
          price: itemPrice,
          total: Number(item.total) || (itemPrice * itemQty),
          image: itemImage
        };
      }),
      subtotal: Number(orderData.subtotal) || 0,
      shippingCost: Number(orderData.shippingCost) || 0,
      discount: Number(orderData.discount) || 0,
      grandTotal: Number(orderData.grandTotal || orderData.total) || 0,
      paymentMethod: orderData.paymentMethod || 'QRIS',
      status: 'Menunggu Konfirmasi', // Status awal resmi (Ketentuan 1)
      stockDeducted: false, // JANGAN kurangi stok saat Menunggu Konfirmasi (Ketentuan 9.A)
      stockRestored: false,
      notes: orderData.notes || ''
    };

    const updated = [newOrder, ...existing];
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));

    // Rekam identitas pesanan pelanggan pada perangkat ini
    const myOrderIds = JSON.parse(localStorage.getItem(MY_ORDERS_KEY) || '[]');
    if (!myOrderIds.includes(orderNumber)) {
      myOrderIds.unshift(orderNumber);
      localStorage.setItem(MY_ORDERS_KEY, JSON.stringify(myOrderIds));
    }
    if (newOrder.customerPhone) {
      localStorage.setItem(LAST_PHONE_KEY, newOrder.customerPhone);
    }
    if (newOrder.customerName) {
      localStorage.setItem('snakin_last_customer_name', newOrder.customerName);
    }

    // Siarkan event pembaruan pesanan secara realtime
    window.dispatchEvent(
      new CustomEvent('snakin_orders_updated', {
        detail: { action: 'created', order: newOrder }
      })
    );

    return newOrder;
  } catch (err) {
    console.error('Error saving order:', err);
    return null;
  }
};

/**
 * Perbarui status pesanan oleh Admin secara dinamis
 * 5 Status Resmi:
 * 1. Menunggu Konfirmasi
 * 2. Sedang Diproses (kurangi stok produk jika dari Menunggu Konfirmasi)
 * 3. Pesanan Dikirim
 * 4. Pesanan Selesai
 * 5. Pesanan Dibatalkan (kembalikan stok jika sebelumnya sudah berkurang)
 */
export const updateOrderStatus = (orderNumber, newStatus, onStockDeducted = null, onStockRestored = null) => {
  try {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex((o) => o.orderNumber === orderNumber);
    if (orderIndex === -1) {
      return null;
    }

    const order = orders[orderIndex];
    const prevStatus = normalizeOrderStatus(order.status);
    const normalizedStatus = normalizeOrderStatus(newStatus);

    // 1. Jika beralih ke 'Sedang Diproses' (dan stok belum pernah dipotong):
    if (normalizedStatus === 'Sedang Diproses' && !order.stockDeducted) {
      const deductionRes = deductOrderStock(order);
      if (!deductionRes.success) {
        throw new Error(deductionRes.error || 'Stok tidak mencukupi untuk memproses pesanan ini.');
      }
      if (onStockDeducted) {
        onStockDeducted(order.items);
      }
    }

    // 2. Jika beralih ke 'Pesanan Dibatalkan' dan stok sudah terlanjur dipotong sebelumnya:
    if (normalizedStatus === 'Pesanan Dibatalkan' && order.stockDeducted && !order.stockRestored) {
      restoreOrderStock(order);
      if (onStockRestored) {
        onStockRestored(order.items);
      }
    }

    const updatedOrder = {
      ...order,
      status: normalizedStatus,
      updatedAt: new Date().toISOString(),
      ...(normalizedStatus === 'Sedang Diproses'
        ? { confirmedAt: order.confirmedAt || new Date().toISOString() }
        : {}),
      ...(normalizedStatus === 'Pesanan Dikirim'
        ? { shippedAt: order.shippedAt || new Date().toISOString() }
        : {}),
      ...(normalizedStatus === 'Pesanan Selesai'
        ? { completedAt: order.completedAt || new Date().toISOString() }
        : {}),
      ...(normalizedStatus === 'Pesanan Dibatalkan'
        ? { cancelledAt: order.cancelledAt || new Date().toISOString() }
        : {})
    };

    orders[orderIndex] = updatedOrder;
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));

    // Siarkan event agar halaman Pesanan Pelanggan & Dashboard Admin langsung ter-update
    window.dispatchEvent(
      new CustomEvent('snakin_orders_updated', {
        detail: { action: 'updated', orderNumber, status: normalizedStatus }
      })
    );

    return updatedOrder;
  } catch (err) {
    console.error('Error updating order status:', err);
    throw err;
  }
};

/**
 * Konfirmasi pesanan oleh Admin pada dashboard (Ketentuan 2)
 * Mengubah status menjadi "Sedang Diproses" dan mengurangi stok.
 */
export const confirmOrderByAdmin = (orderNumber, onStockDeducted = null) => {
  return updateOrderStatus(orderNumber, 'Sedang Diproses', onStockDeducted);
};

/**
 * Batalkan pesanan oleh Admin pada dashboard (Ketentuan 2)
 * Mengubah status pesanan menjadi "Pesanan Dibatalkan".
 */
export const cancelOrderByAdmin = (orderNumber, onStockRestored = null) => {
  return updateOrderStatus(orderNumber, 'Pesanan Dibatalkan', null, onStockRestored);
};

/**
 * Format pesan WhatsApp Business lengkap dengan Nomor Pesanan & Status
 * Bebas dari karakter khusus, emoji, atau simbol yang menyebabkan encoding rusak
 */
export const buildWhatsAppOrderMessage = (order) => {
  const totalWeightInGrams = calculateTotalWeightInGrams(order.items || []);
  const isOverOneKg = isOverWeightLimit(totalWeightInGrams);

  let message = `HALO ADMIN SNACK.IN, SAYA MAU PESAN CAMILAN!\n\n`;
  message += `No. Pesanan: ${order.orderNumber}\n`;
  message += `Status: ${order.status || 'Menunggu Konfirmasi'}\n\n`;
  message += `------------------------------\n\n`;

  message += `DATA PEMESAN:\n`;
  message += `- Nama Pelanggan: ${order.customerName || '-'}\n`;
  message += `- No. WhatsApp: ${order.customerPhone || '-'}\n`;
  message += `- Alamat Kirim: ${order.customerAddress || '-'}\n\n`;
  message += `------------------------------\n\n`;

  message += `RINCIAN PEMBELIAN:\n`;
  (order.items || []).forEach((item, index) => {
    const variantStr = item.variant && item.variant !== 'Original' ? ` (${item.variant})` : '';
    message += `${index + 1}. ${item.name}${variantStr}\n`;
    message += `- Ukuran: ${item.size}\n`;
    message += `- Jumlah: ${item.quantity} bungkus\n`;
    message += `- Harga Satuan: ${formatRupiah(item.price)}\n`;
    message += `- Subtotal: ${formatRupiah(item.total || item.price * item.quantity)}\n\n`;
  });

  message += `------------------------------\n\n`;
  message += `TOTAL PEMBAYARAN:\n`;
  message += `- Subtotal Produk: ${formatRupiah(order.subtotal)}\n`;
  if (order.discount > 0) {
    message += `- Diskon Voucher: -${formatRupiah(order.discount)}\n`;
  }
  message += `- Ongkos Kirim: ${order.shippingCost > 0 ? formatRupiah(order.shippingCost) : 'GRATIS (Rp 0)'}\n`;
  message += `- TOTAL TAGIHAN: ${formatRupiah(order.grandTotal)}\n`;
  if (totalWeightInGrams > 0) {
    message += `- Total Berat: ${formatWeightDisplay(totalWeightInGrams)}\n`;
  }

  if (isOverOneKg) {
    message += `\nInformasi Pesanan: Total pesanan Anda melebihi 1 kg. Pesanan membutuhkan waktu persiapan sekitar 2-3 hari sebelum dikirim. Terima kasih atas pengertiannya.\n`;
  }

  if (order.paymentMethod) {
    message += `\nMetode Pembayaran: ${order.paymentMethod}\n`;
  }
  if (order.notes) {
    message += `Catatan: "${order.notes}"\n`;
  }

  message += `\nMohon konfirmasi pesanan saya agar segera diproses ya Admin. Terima kasih!`;

  const phone = STORE_INFO.whatsapp.number;
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}?text=${encoded}`;
};

/**
 * Tautan WhatsApp untuk Pelanggan menanyakan status pesanannya ke Admin
 */
export const buildCustomerOrderInquiryWhatsAppUrl = (order) => {
  const text = `Halo Admin Snack.in, saya ingin menanyakan status pesanan saya dengan nomor ${order.orderNumber} atas nama ${order.customerName} (Total: ${formatRupiah(order.grandTotal)}). Mohon informasinya ya, terima kasih!`;
  return `https://wa.me/${STORE_INFO.whatsapp.number}?text=${encodeURIComponent(text)}`;
};

/**
 * Tautan WhatsApp untuk Admin menghubungi pelanggan terkait pesanannya
 */
export const buildAdminWhatsAppUrl = (order) => {
  const cleanPhone = (order.customerPhone || '').replace(/[^0-9]/g, '');
  const formattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
  const text = `Halo Kak ${order.customerName}, kami dari Admin Snack.in ingin mengonfirmasi terkait pesanan Kakak nomor ${order.orderNumber} (${formatRupiah(order.grandTotal)}). Status pesanan saat ini: ${order.status}. Ada yang bisa kami bantu?`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
};

/**
 * Format Pesan Balasan Otomatis WhatsApp Resmi Snack.in
 * Digunakan untuk menyapa pelanggan secara ramah, sopan, dan meminta Share Location (Shareloc)
 */
export const WHATSAPP_AUTO_REPLY_MESSAGE = `Halo, Kak! Terima kasih sudah memesan camilan di Snack.in!

Pesanan Kakak sudah kami terima dan akan segera kami proses.

Untuk memastikan lokasi pengiriman tidak salah, boleh bantu kirimkan Share Location (Shareloc) melalui WhatsApp ini, ya, Kak?

Setelah lokasi kami terima, Admin akan melakukan konfirmasi pesanan dan informasi selanjutnya.

Terima kasih sudah mempercayai Snack.in. Selamat menunggu camilan favorit Kakak!`;

/**
 * Tautan WhatsApp bagi Admin untuk mengirimkan pesan balasan resmi dan meminta Share Location secara langsung
 */
export const buildAdminAutoReplyWhatsAppUrl = (order) => {
  const cleanPhone = (order?.customerPhone || '').replace(/[^0-9]/g, '');
  const formattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(WHATSAPP_AUTO_REPLY_MESSAGE)}`;
};
