// Service Pengelolaan Pesanan & Sinkronisasi Database Snack.in (Supabase RPC + Fallback Lokal)
import {
  STORE_INFO,
  formatRupiah,
  PRODUCTS_DATA,
  getActiveProducts,
  fetchCatalogFromSupabase,
  saveProductToDb
} from '../data/productsData';
import { calculateTotalWeightInGrams, formatWeightDisplay, isOverWeightLimit } from '../utils/weightHelper';
import { DEFAULT_FALLBACK_IMAGE } from '../utils/imageHelper';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const ORDERS_STORAGE_KEY = 'snakin_orders_db';
const MY_ORDERS_KEY = 'snakin_my_order_ids';
const STOCK_LOGS_STORAGE_KEY = 'snakin_stock_history_db';

export const DEFAULT_INITIAL_ORDERS = [];

/**
 * Standar tipe mutasi riwayat stok (sinkron dengan DB CHECK constraint & UI Admin)
 */
export const STOCK_LOG_TYPES = {
  OUT: 'KELUAR',
  RESTORE: 'PENGEMBALIAN',
  ADJUSTMENT: 'PENYESUAIAN'
};

export const STOCK_LOG_TYPE_META = {
  KELUAR: {
    label: 'Stok Keluar',
    color: '#C62828',
    background: '#FFEBEE',
    borderColor: '#FFCDD2'
  },
  PENGEMBALIAN: {
    label: 'Pengembalian Stok',
    color: '#2E7D32',
    background: '#E8F5E9',
    borderColor: '#C8E6C9'
  },
  PENYESUAIAN: {
    label: 'Penyesuaian Admin',
    color: '#1565C0',
    background: '#E3F2FD',
    borderColor: '#90CAF9'
  }
};

export const normalizeStockLogType = (type) => {
  const upper = String(type || '').trim().toUpperCase();
  if (upper === 'KELUAR' || upper === 'DEDUCT') return 'KELUAR';
  if (upper === 'PENGEMBALIAN' || upper === 'RESTORE') return 'PENGEMBALIAN';
  return 'PENYESUAIAN';
};

/**
 * Mengambil seluruh riwayat log perubahan stok Snack.in
 */
export const getStockLogs = async () => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('stock_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) throw error;

      return (data || []).map((row) => ({
        id: row.id,
        orderNumber: row.order_number || '-',
        productId: row.product_id || null,
        productName: row.product_name,
        size: row.size,
        variant: row.variant || 'Original',
        type: normalizeStockLogType(row.type),
        quantity: Number(row.quantity) || 0,
        stockBefore: Number(row.stock_before) || 0,
        stockAfter: Number(row.stock_after) || 0,
        description: row.description || '',
        timestamp: row.created_at
      }));
    } catch (err) {
      console.error('Error loading stock_history from Supabase:', err);
      return [];
    }
  }

  try {
    const raw = localStorage.getItem(STOCK_LOGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/**
 * Menambahkan catatan riwayat stok (digunakan untuk mode pratinjau lokal & penyesuaian manual)
 */
export const addStockLog = async (entry) => {
  const normalizedType = normalizeStockLogType(entry?.type);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('stock_history')
        .insert({
          order_number: entry.orderNumber || null,
          product_id: entry.productId || null,
          product_name: entry.productName || 'Camilan Snack.in',
          size: entry.size || '150 gram',
          variant: entry.variant || 'Original',
          type: normalizedType,
          quantity: Number(entry.quantity) || 0,
          stock_before: Number(entry.stockBefore) || 0,
          stock_after: Number(entry.stockAfter) || 0,
          description: entry.description || ''
        })
        .select()
        .single();

      if (error) throw error;
      return {
        id: data.id,
        orderNumber: data.order_number,
        productId: data.product_id,
        productName: data.product_name,
        size: data.size,
        variant: data.variant,
        type: data.type,
        quantity: data.quantity,
        stockBefore: data.stock_before,
        stockAfter: data.stock_after,
        description: data.description,
        timestamp: data.created_at
      };
    } catch (err) {
      console.error('Error inserting stock log to Supabase:', err);
      return null;
    }
  }

  try {
    const raw = localStorage.getItem(STOCK_LOGS_STORAGE_KEY);
    const current = raw ? JSON.parse(raw) : [];
    const newLog = {
      id: `stk-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      ...entry,
      type: normalizedType
    };
    localStorage.setItem(STOCK_LOGS_STORAGE_KEY, JSON.stringify([newLog, ...current]));
    return newLog;
  } catch (err) {
    console.error('Error logging stock:', err);
    return null;
  }
};

/**
 * Mencari produk dan varian ukuran yang cocok HANYA berdasarkan product_id
 */
export const findProductAndSizeVariant = (item, allProducts = null) => {
  const prods = allProducts || getActiveProducts();
  const itemId = (item.productId || item.product?.id || '').toLowerCase();
  const itemSize = (item.size || '').toLowerCase();

  if (!itemId) {
    return { targetProd: null, targetSizeVariant: null };
  }

  const targetProd = prods.find((p) => p.id?.toLowerCase() === itemId) || null;
  if (!targetProd) {
    return { targetProd: null, targetSizeVariant: null };
  }

  const targetSizeVariant =
    (targetProd.sizeVariants || []).find((sv) => (sv.size || '').toLowerCase() === itemSize) || null;

  return { targetProd, targetSizeVariant };
};

/**
 * Memeriksa ketersediaan stok sebelum pesanan diproses
 */
export const checkOrderStockAvailability = (orderItems, allProducts = null) => {
  const issues = [];
  const prods = allProducts || getActiveProducts();

  (orderItems || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const requiredQty = Number(item.quantity) || 1;

    if (!targetProd) {
      issues.push(`Produk "${item.name || item.productId}" tidak ditemukan di katalog.`);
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

// Mode fallback lokal (hanya berjalan jika VITE_SUPABASE_* belum dikonfigurasi)
const deductOrderStockLocal = (order) => {
  if (!order || order.stockDeducted) {
    return { success: true, alreadyDeducted: true };
  }
  const prods = getActiveProducts();
  const stockCheck = checkOrderStockAvailability(order.items, prods);
  if (!stockCheck.available) {
    return { success: false, reason: 'insufficient_stock', error: stockCheck.issues.join('; ') };
  }

  (order.items || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const requiredQty = Number(item.quantity) || 1;
    if (targetProd && targetSizeVariant) {
      const stockBefore = Number(targetSizeVariant.stock) || 0;
      const stockAfter = Math.max(0, stockBefore - requiredQty);
      targetSizeVariant.stock = stockAfter;
      saveProductToDb(targetProd);
      addStockLog({
        type: STOCK_LOG_TYPES.OUT,
        orderNumber: order.orderNumber,
        productId: targetProd.id,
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
  return { success: true };
};

const restoreOrderStockLocal = (order) => {
  if (!order || !order.stockDeducted || order.stockRestored) {
    return { success: true, restored: false };
  }
  const prods = getActiveProducts();
  (order.items || []).forEach((item) => {
    const { targetProd, targetSizeVariant } = findProductAndSizeVariant(item, prods);
    const returnQty = Number(item.quantity) || 1;
    if (targetProd && targetSizeVariant) {
      const stockBefore = Number(targetSizeVariant.stock) || 0;
      const stockAfter = stockBefore + returnQty;
      targetSizeVariant.stock = stockAfter;
      saveProductToDb(targetProd);
      addStockLog({
        type: STOCK_LOG_TYPES.RESTORE,
        orderNumber: order.orderNumber,
        productId: targetProd.id,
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

export const normalizeOrderStatus = (status) => {
  if (!status || typeof status !== 'string') return 'Menunggu Konfirmasi';
  const clean = status.trim();
  if (clean === 'Sedang Diproses' || clean === 'Diproses' || clean === 'Dikonfirmasi') return 'Sedang Diproses';
  if (clean === 'Pesanan Dikirim' || clean === 'Dikirim') return 'Pesanan Dikirim';
  if (clean === 'Pesanan Selesai' || clean === 'Selesai') return 'Pesanan Selesai';
  if (clean === 'Pesanan Dibatalkan' || clean === 'Dibatalkan') return 'Pesanan Dibatalkan';
  return 'Menunggu Konfirmasi';
};

export const maskPhoneNumber = (phone) => {
  if (!phone || typeof phone !== 'string') return '-';
  const clean = phone.trim();
  if (clean.includes('*')) return clean;
  const digits = clean.replace(/[^0-9]/g, '');
  if (digits.length < 7) return '****';
  const first4 = digits.slice(0, 4);
  const last4 = digits.slice(-4);
  return `${first4}****${last4}`;
};

export const maskAddressToInitials = (address) => {
  if (!address || typeof address !== 'string') return '-';
  if (address.includes('***')) return address;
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

export const resolveOrderItemImage = (item, allProducts = null) => {
  if (!item) return DEFAULT_FALLBACK_IMAGE;
  if (item.image && typeof item.image === 'string' && item.image.trim() !== '' && !item.image.includes('data:image/svg')) {
    return item.image.trim();
  }

  const prods = allProducts || getActiveProducts();
  const itemId = (item.productId || item.product?.id || '').toLowerCase();
  const itemSize = (item.size || '').toLowerCase();

  const targetProd = itemId ? prods.find((p) => p.id?.toLowerCase() === itemId) : null;
  if (targetProd && targetProd.sizeVariants && targetProd.sizeVariants.length > 0) {
    const matchedSize = targetProd.sizeVariants.find((sv) => (sv.size || '').toLowerCase() === itemSize);
    if (matchedSize?.image) return matchedSize.image;
  }
  if (targetProd && (targetProd.mainImage || targetProd.image)) {
    return targetProd.mainImage || targetProd.image;
  }
  return DEFAULT_FALLBACK_IMAGE;
};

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
 * Buat nomor pesanan unik berformat: SNK-YYMMDD-XXXXXX (idempotency key klien)
 */
export const generateOrderNumber = () => {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const date = String(now.getDate()).padStart(2, '0');
  const timeSuffix = Date.now().toString(36).slice(-3).toUpperCase();
  const randSuffix = Math.floor(100 + Math.random() * 900);
  return `SNK-${year}${month}${date}-${timeSuffix}${randSuffix}`;
};

export const formatOrderDate = (date = new Date()) => {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(date));
};

const mapOrderFromDb = (ord) => {
  if (!ord) return null;
  const rawItems = ord.items || ord.order_items || [];
  return {
    id: ord.id,
    orderNumber: ord.orderNumber || ord.order_number,
    customerName: ord.customerName || ord.customer_name,
    customerPhone: ord.customerPhone || ord.customer_phone,
    customerAddress: ord.customerAddress || ord.customer_address,
    courier: ord.courier || null,
    paymentMethod: ord.paymentMethod || ord.payment_method || 'QRIS',
    notes: ord.notes || '',
    voucherCode: ord.voucherCode || ord.voucher_code || '',
    subtotal: Number(ord.subtotal) || 0,
    shippingCost: Number(ord.shippingCost ?? ord.shipping_cost) || 0,
    discount: Number(ord.discount) || 0,
    grandTotal: Number(ord.grandTotal ?? ord.grand_total) || 0,
    status: normalizeOrderStatus(ord.status),
    stockDeducted: Boolean(ord.stockDeducted ?? ord.stock_deducted),
    stockRestored: Boolean(ord.stockRestored ?? ord.stock_restored),
    stockDeductedAt: ord.stockDeductedAt || ord.stock_deducted_at || null,
    stockRestoredAt: ord.stockRestoredAt || ord.stock_restored_at || null,
    createdAt: ord.createdAt || ord.created_at,
    confirmedAt: ord.confirmedAt || ord.confirmed_at || null,
    items: rawItems.map((i) => ({
      id: i.id,
      productId: i.productId || i.product_id || null,
      name: i.name || i.product_name,
      size: i.size,
      variant: i.variant || 'Original',
      quantity: Number(i.quantity) || 1,
      price: Number(i.price) || 0,
      total: Number(i.total) || (Number(i.price) || 0) * (Number(i.quantity) || 1),
      image: i.image || null
    }))
  };
};

const recordDeviceOrderNumber = (orderNumber) => {
  if (!orderNumber || typeof localStorage === 'undefined') return;
  try {
    const existing = JSON.parse(localStorage.getItem(MY_ORDERS_KEY) || '[]');
    if (!existing.includes(orderNumber)) {
      const updated = [orderNumber, ...existing].slice(0, 50);
      localStorage.setItem(MY_ORDERS_KEY, JSON.stringify(updated));
    }
  } catch (e) {
    console.warn('Error saving local order reference:', e);
  }
};

/**
 * Ambil semua pesanan (khusus Admin atau mode lokal tanpa Supabase)
 */
export const getAllOrders = async () => {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(mapOrderFromDb);
    } catch (err) {
      console.error('Error fetching admin orders from Supabase:', err);
      return [];
    }
  }

  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const clearAllOrders = () => {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(MY_ORDERS_KEY, JSON.stringify([]));
    if (!isSupabaseConfigured) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
    }
  }
  window.dispatchEvent(new CustomEvent('snakin_orders_updated', { detail: { action: 'cleared', orders: [] } }));
  return [];
};

export const resetAllOrdersToDefault = clearAllOrders;

/**
 * Ambil riwayat pesanan pelanggan (tamu melacak via RPC exact-match tanpa membuka tabel orders)
 */
export const getCustomerOrders = async (searchQuery = '') => {
  const q = (searchQuery || '').trim();
  let myOrderIds = [];
  try {
    myOrderIds = JSON.parse(localStorage.getItem(MY_ORDERS_KEY) || '[]');
  } catch {
    myOrderIds = [];
  }

  if (isSupabaseConfigured && supabase) {
    if (!q && myOrderIds.length === 0) {
      return [];
    }
    try {
      const { data, error } = await supabase.rpc('track_customer_orders', {
        p_query: q,
        p_order_numbers: q ? null : myOrderIds
      });
      if (error) throw error;
      return Array.isArray(data) ? data.map(mapOrderFromDb) : [];
    } catch (err) {
      console.error('Error tracking customer orders via Supabase RPC:', err);
      return [];
    }
  }

  // Fallback lokal jika Supabase belum dikonfigurasi
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : [];
    if (q) {
      const cleanDigits = q.replace(/[^0-9]/g, '');
      return all.filter((o) => {
        const matchOrder = o.orderNumber?.toUpperCase() === q.toUpperCase();
        const matchPhone =
          cleanDigits.length >= 9 &&
          (o.customerPhone || '').replace(/[^0-9]/g, '') === cleanDigits;
        return matchOrder || matchPhone;
      });
    }
    if (myOrderIds.length === 0) return [];
    return all.filter((o) => myOrderIds.includes(o.orderNumber));
  } catch {
    return [];
  }
};

/**
 * Simpan pesanan baru menggunakan idempotency key (orderNumber unik dari klien).
 * Pada mode Supabase, seluruh perhitungan harga, batas item/kuantitas, dan voucher
 * divalidasi secara atomik di database melalui RPC create_order_atomic().
 */
export const createOrder = async (orderData) => {
  if (!orderData) {
    throw new Error('Data pesanan tidak valid.');
  }

  const orderNumber = orderData.orderNumber || generateOrderNumber();

  const normalizedItems = (orderData.items || []).map((item) => {
    const productId = item.productId || item.product?.id;
    const itemImage = item.image || resolveOrderItemImage({ ...item, productId });
    const itemPrice = Number(item.price) || 6000;
    const itemQty = Number(item.quantity) || 1;
    return {
      productId,
      name: item.product?.name || item.name,
      size: item.size || '150 gram',
      variant: item.variant || 'Original',
      quantity: itemQty,
      price: itemPrice,
      total: Number(item.total) || itemPrice * itemQty,
      image: itemImage
    };
  });

  if (isSupabaseConfigured && supabase) {
    const payload = {
      orderNumber,
      customerName: (orderData.customerName || '').trim(),
      customerPhone: (orderData.customerPhone || '').trim(),
      customerAddress: (orderData.customerAddress || '').trim(),
      courier: orderData.courier || null,
      paymentMethod: orderData.paymentMethod || 'QRIS',
      notes: (orderData.notes || '').trim(),
      voucherCode: (orderData.voucherCode || '').trim(),
      items: normalizedItems
    };

    const { data, error } = await supabase.rpc('create_order_atomic', {
      p_payload: payload
    });

    if (error) {
      throw new Error(error.message || 'Gagal menyimpan pesanan ke database.');
    }

    const mapped = mapOrderFromDb(data);
    recordDeviceOrderNumber(mapped.orderNumber);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('snakin_orders_updated', {
          detail: { action: 'created', order: mapped }
        })
      );
    }

    return mapped;
  }

  // Fallback lokal (hanya bila Supabase belum dikonfigurasi)
  const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
  const existing = raw ? JSON.parse(raw) : [];
  const dup = existing.find((o) => o.orderNumber === orderNumber);
  if (dup) return dup;

  const newOrder = {
    orderNumber,
    createdAt: new Date().toISOString(),
    customerName: orderData.customerName || 'Pelanggan Snack.in',
    customerPhone: orderData.customerPhone || '',
    customerAddress: orderData.customerAddress || '',
    courier: orderData.courier || null,
    items: normalizedItems,
    subtotal: Number(orderData.subtotal) || 0,
    shippingCost: 0,
    discount: Number(orderData.discount) || 0,
    grandTotal: Number(orderData.grandTotal || orderData.total) || 0,
    paymentMethod: orderData.paymentMethod || 'QRIS',
    voucherCode: orderData.voucherCode || '',
    status: 'Menunggu Konfirmasi',
    stockDeducted: false,
    stockRestored: false,
    notes: orderData.notes || ''
  };

  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([newOrder, ...existing]));
  recordDeviceOrderNumber(orderNumber);
  window.dispatchEvent(
    new CustomEvent('snakin_orders_updated', {
      detail: { action: 'created', order: newOrder }
    })
  );
  return newOrder;
};

/**
 * Perbarui status pesanan oleh Admin secara atomik (RPC update_order_status_atomic)
 */
export const updateOrderStatus = async (orderNumber, newStatus, onStockDeducted = null, onStockRestored = null) => {
  const normalizedStatus = normalizeOrderStatus(newStatus);

  if (isSupabaseConfigured && supabase) {
    const action =
      normalizedStatus === 'Sedang Diproses'
        ? 'confirm'
        : normalizedStatus === 'Pesanan Dibatalkan'
        ? 'cancel'
        : 'update_status';

    const { data, error } = await supabase.rpc('update_order_status_atomic', {
      p_order_number: orderNumber,
      p_action: action,
      p_status: normalizedStatus
    });

    if (error) {
      throw new Error(error.message || 'Gagal memperbarui status pesanan.');
    }

    // Sinkronkan ulang stok katalog di seluruh aplikasi
    await fetchCatalogFromSupabase(true);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('snakin_orders_updated', {
          detail: { action: 'updated', orderNumber, status: normalizedStatus }
        })
      );
    }

    return data;
  }

  // Fallback lokal jika Supabase belum dikonfigurasi
  const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
  const orders = raw ? JSON.parse(raw) : [];
  const orderIndex = orders.findIndex((o) => o.orderNumber === orderNumber);
  if (orderIndex === -1) return null;

  const order = orders[orderIndex];
  if (normalizedStatus === 'Sedang Diproses' && !order.stockDeducted) {
    const deductionRes = deductOrderStockLocal(order);
    if (!deductionRes.success) {
      throw new Error(deductionRes.error || 'Stok tidak mencukupi untuk memproses pesanan ini.');
    }
    if (onStockDeducted) onStockDeducted(order.items);
  }

  if (normalizedStatus === 'Pesanan Dibatalkan' && order.stockDeducted && !order.stockRestored) {
    restoreOrderStockLocal(order);
    if (onStockRestored) onStockRestored(order.items);
  }

  const updatedOrder = {
    ...order,
    status: normalizedStatus,
    updatedAt: new Date().toISOString()
  };
  orders[orderIndex] = updatedOrder;
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));

  window.dispatchEvent(
    new CustomEvent('snakin_orders_updated', {
      detail: { action: 'updated', orderNumber, status: normalizedStatus }
    })
  );
  return updatedOrder;
};

export const confirmOrderByAdmin = async (orderNumber, onStockDeducted = null) => {
  return updateOrderStatus(orderNumber, 'Sedang Diproses', onStockDeducted);
};

export const cancelOrderByAdmin = async (orderNumber, onStockRestored = null) => {
  return updateOrderStatus(orderNumber, 'Pesanan Dibatalkan', null, onStockRestored);
};

/**
 * Hapus data pesanan pelanggan oleh Admin secara permanen (cascades order_items)
 */
export const deleteOrderByAdmin = async (orderNumber) => {
  if (!orderNumber) {
    throw new Error('Nomor pesanan wajib diisi.');
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .delete()
      .eq('order_number', orderNumber)
      .select('id');

    if (error) {
      throw new Error(error.message || 'Gagal menghapus pesanan pelanggan.');
    }
    if (!data || data.length === 0) {
      throw new Error(`Pesanan ${orderNumber} tidak ditemukan atau tidak dapat dihapus.`);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('snakin_orders_updated', {
          detail: { action: 'deleted', orderNumber }
        })
      );
    }

    return { deleted: true, orderNumber };
  }

  const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
  const orders = raw ? JSON.parse(raw) : [];
  const filtered = orders.filter((o) => o.orderNumber !== orderNumber);
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(filtered));

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('snakin_orders_updated', {
        detail: { action: 'deleted', orderNumber }
      })
    );
  }
  return { deleted: true, orderNumber };
};

/**
 * Format pesan WhatsApp Business lengkap dengan Nomor Pesanan & Status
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
  if (order.customerAddress) {
    message += `- Alamat Pengiriman: ${order.customerAddress}\n`;
  }
  message += `\n------------------------------\n\n`;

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

export const buildCustomerOrderInquiryWhatsAppUrl = (order) => {
  const text = `Halo Admin Snack.in, saya ingin menanyakan status pesanan saya dengan nomor ${order.orderNumber} atas nama ${order.customerName} (Total: ${formatRupiah(order.grandTotal)}). Mohon informasinya ya, terima kasih!`;
  return `https://wa.me/${STORE_INFO.whatsapp.number}?text=${encodeURIComponent(text)}`;
};

export const buildAdminWhatsAppUrl = (order) => {
  const cleanPhone = (order.customerPhone || '').replace(/[^0-9]/g, '');
  const formattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
  const text = `Halo Kak ${order.customerName}, kami dari Admin Snack.in ingin mengonfirmasi terkait pesanan Kakak nomor ${order.orderNumber} (${formatRupiah(order.grandTotal)}). Status pesanan saat ini: ${order.status}. Ada yang bisa kami bantu?`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
};

export const WHATSAPP_AUTO_REPLY_MESSAGE = `Halo, Kak! Terima kasih sudah memesan camilan di Snack.in!

Pesanan Kakak sudah kami terima dan akan segera kami proses.

Untuk memastikan lokasi pengiriman tidak salah, boleh bantu kirimkan Share Location (Shareloc) melalui WhatsApp ini, ya, Kak?

Setelah lokasi kami terima, Admin akan melakukan konfirmasi pesanan dan informasi selanjutnya.

Terima kasih sudah mempercayai Snack.in. Selamat menunggu camilan favorit Kakak!`;

export const buildAdminAutoReplyWhatsAppUrl = (order) => {
  const cleanPhone = (order?.customerPhone || '').replace(/[^0-9]/g, '');
  const formattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(WHATSAPP_AUTO_REPLY_MESSAGE)}`;
};
