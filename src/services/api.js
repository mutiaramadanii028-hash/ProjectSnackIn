// ===================================================================
// LAYANAN API SNACK.IN (SUPABASE POSTGRESQL + AUTH + STORAGE + RPC)
// Menggantikan endpoint PHP & penyimpanan localStorage untuk produksi.
// ===================================================================

import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  STORE_INFO,
  getActiveProducts,
  getActiveCategories,
  getActiveStoreInfo,
  fetchCatalogFromSupabase,
  deleteProductById,
  saveProductToDb
} from '../data/productsData';
import {
  getAllOrders,
  getStockLogs,
  addStockLog,
  STOCK_LOG_TYPES,
  confirmOrderByAdmin,
  cancelOrderByAdmin,
  deleteOrderByAdmin,
  updateOrderStatus as updateOrderStatusService
} from './orderService';

let cachedAdminUser = null;

export const apiService = {
  // -----------------------------------------------------------------
  // 1. AUTENTIKASI ADMIN (SUPABASE AUTH + VERIFIKASI TABEL public.admins)
  // -----------------------------------------------------------------

  async adminLogin(identifier, password) {
    const idClean = (identifier || '').trim();
    const idLower = idClean.toLowerCase();

    const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
    if (anonKey.startsWith('sb_secret_')) {
      throw new Error('VITE_SUPABASE_ANON_KEY memakai secret key (sb_secret_...). Ganti di .env.local dengan Publishable key (sb_publishable_...), lalu restart npm run dev.');
    }

    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Autentikasi Admin belum terhubung ke Supabase. Periksa konfigurasi .env.local / Vercel.');
    }

    if (!idLower.includes('@')) {
      throw new Error('Email atau kata sandi admin salah.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: idLower,
      password
    });

    if (error) {
      const msg = (error.message || '').toLowerCase();
      if (msg.includes('not confirmed')) {
        throw new Error('Email Admin belum dikonfirmasi di Supabase Auth. Aktifkan Auto Confirm di Supabase Dashboard.');
      }
      if (msg.includes('secret') || msg.includes('forbidden') || msg.includes('invalid api key') || msg.includes('apikey')) {
        throw new Error('Kunci API Supabase tidak valid untuk browser. Pastikan VITE_SUPABASE_ANON_KEY di .env.local memakai sb_publishable_..., bukan sb_secret_....');
      }
      if (msg.includes('fetch') || msg.includes('network')) {
        throw new Error('Gagal terhubung ke server Supabase. Periksa VITE_SUPABASE_URL di .env.local dan koneksi internet.');
      }
      throw new Error('Email atau kata sandi admin salah.');
    }

    const { data: adminRow, error: adminErr } = await supabase
      .from('admins')
      .select('id, username, email, role')
      .eq('id', data.user.id)
      .maybeSingle();

    if (adminErr) {
      await supabase.auth.signOut();
      cachedAdminUser = null;
      const errMsg = (adminErr.message || '').toLowerCase();
      if (adminErr.code === '42501' || errMsg.includes('permission denied')) {
        throw new Error('Izin akses tabel public.admins di Supabase belum diberikan (42501). Jalankan query GRANT di SQL Editor Supabase.');
      }
      throw new Error(`Gagal memverifikasi hak akses Admin: ${adminErr.message}`);
    }

    if (!adminRow) {
      await supabase.auth.signOut();
      cachedAdminUser = null;
      throw new Error('Akun ini tidak memiliki hak akses Admin Snack.in.');
    }

    cachedAdminUser = adminRow;
    return {
      success: true,
      user: adminRow,
      message: 'Login Admin Berhasil! Selamat datang di Panel Snack.in.'
    };
  },

  async checkAdminSession() {
    if (!isSupabaseConfigured || !supabase) {
      cachedAdminUser = null;
      return false;
    }
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session?.user) {
        cachedAdminUser = null;
        return false;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from('admins')
        .select('id, username, email, role')
        .eq('id', session.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        cachedAdminUser = null;
        return false;
      }

      cachedAdminUser = adminRow;
      return true;
    } catch {
      cachedAdminUser = null;
      return false;
    }
  },

  getCachedAdminUser() {
    return cachedAdminUser;
  },

  async adminLogout() {
    cachedAdminUser = null;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('snakin_admin_session');
      localStorage.removeItem('snakin_admin_token');
    }
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    return { success: true };
  },

  // -----------------------------------------------------------------
  // 2. PENGELOLAAN PRODUK, UKURAN & HARGA PAKETAN
  // -----------------------------------------------------------------

  async getAdminProducts() {
    if (isSupabaseConfigured && supabase) {
      return await fetchCatalogFromSupabase(true);
    }
    return getActiveProducts();
  },

  async updateProduct(id, productData) {
    if (isSupabaseConfigured && supabase) {
      const sizeVariants = productData.sizeVariants || [];
      const activeSizes = sizeVariants.filter((s) => (Number(s.stock) || 0) > 0);
      const calcSource = activeSizes.length > 0 ? activeSizes : sizeVariants;
      const minPrice = calcSource.length > 0
        ? Math.min(...calcSource.map((s) => Number(s.price) || 0))
        : (Number(productData.minPrice) || 6000);

      // Ambil stok lama untuk mencatat riwayat penyesuaian stok manual admin
      const { data: existingSizes } = await supabase
        .from('product_sizes')
        .select('size, stock')
        .eq('product_id', id);

      const prevStockMap = {};
      (existingSizes || []).forEach((s) => {
        prevStockMap[s.size] = Number(s.stock) || 0;
      });

      const { error: prodErr } = await supabase
        .from('products')
        .update({
          name: productData.name,
          category_id: productData.category,
          min_price: minPrice,
          main_image: productData.mainImage || productData.image || null
        })
        .eq('id', id);

      if (prodErr) throw new Error(prodErr.message);

      if (sizeVariants.length > 0) {
        const rows = sizeVariants.map((v) => ({
          product_id: id,
          size: v.size,
          weight: v.weight || v.size,
          price: Number(v.price) || 0,
          original_price: v.originalPrice != null ? Number(v.originalPrice) : null,
          bundle_price: v.bundlePrice != null && v.bundlePrice !== '' ? Number(v.bundlePrice) : null,
          stock: Math.max(0, Number(v.stock) || 0),
          image: v.image || productData.mainImage || null,
          badge: v.badge || null,
          sku: v.sku || null
        }));

        const { error: sizeErr } = await supabase
          .from('product_sizes')
          .upsert(rows, { onConflict: 'product_id,size' });

        if (sizeErr) throw new Error(sizeErr.message);

        // Catat log PENYESUAIAN jika ada ukuran yang berubah stoknya
        for (const v of sizeVariants) {
          if (prevStockMap[v.size] !== undefined) {
            const before = prevStockMap[v.size];
            const after = Math.max(0, Number(v.stock) || 0);
            if (before !== after) {
              await addStockLog({
                type: STOCK_LOG_TYPES.ADJUSTMENT,
                orderNumber: null,
                productId: id,
                productName: productData.name,
                size: v.size,
                variant: 'Semua Rasa',
                quantity: Math.abs(after - before),
                stockBefore: before,
                stockAfter: after,
                description: `Penyesuaian stok manual oleh Admin (${before} -> ${after} bks)`
              });
            }
          }
        }
      }

      await fetchCatalogFromSupabase(true);
      return { success: true, message: `Produk "${productData.name}" berhasil diperbarui di Supabase!` };
    }

    const fullData = { id, ...productData };
    saveProductToDb(fullData);
    return { success: true, message: `Produk "${productData.name}" berhasil diperbarui!` };
  },

  async addProduct(productData) {
    if (isSupabaseConfigured && supabase) {
      const slug = (productData.slug || productData.name || 'produk')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const id = productData.id || `snak-${slug}-${Date.now().toString(36).slice(-4)}`;
      const sizeVariants = productData.sizeVariants || [];
      const activeSizes = sizeVariants.filter((s) => (Number(s.stock) || 0) > 0);
      const calcSource = activeSizes.length > 0 ? activeSizes : sizeVariants;
      const minPrice = calcSource.length > 0
        ? Math.min(...calcSource.map((s) => Number(s.price) || 0))
        : 6000;

      const { error: prodErr } = await supabase.from('products').insert({
        id,
        name: productData.name,
        slug: `${slug}-${Date.now().toString(36).slice(-3)}`,
        category_id: productData.category,
        badge: productData.badge || 'Menu Baru',
        min_price: minPrice,
        description: productData.description || 'Camilan lezat dan renyah khas Snack.in.',
        main_image: productData.mainImage || '/Bspdj.full.png',
        is_new: true
      });

      if (prodErr) throw new Error(prodErr.message);

      if (sizeVariants.length > 0) {
        const sizeRows = sizeVariants.map((v) => ({
          product_id: id,
          size: v.size,
          weight: v.weight || v.size,
          price: Number(v.price) || 0,
          bundle_price: v.bundlePrice != null && v.bundlePrice !== '' ? Number(v.bundlePrice) : null,
          stock: Math.max(0, Number(v.stock) || 0),
          image: v.image || productData.mainImage || '/Bspdj.full.png'
        }));

        const { error: sizeErr } = await supabase.from('product_sizes').insert(sizeRows);
        if (sizeErr) throw new Error(sizeErr.message);

        for (const v of sizeVariants) {
          const stk = Math.max(0, Number(v.stock) || 0);
          if (stk > 0) {
            await addStockLog({
              type: STOCK_LOG_TYPES.ADJUSTMENT,
              orderNumber: null,
              productId: id,
              productName: productData.name,
              size: v.size,
              variant: 'Semua Rasa',
              quantity: stk,
              stockBefore: 0,
              stockAfter: stk,
              description: `Stok awal produk baru "${productData.name}" (${v.size})`
            });
          }
        }
      }

      await fetchCatalogFromSupabase(true);
      return { success: true, productId: id, message: `Produk "${productData.name}" berhasil ditambahkan ke Supabase!` };
    }

    saveProductToDb(productData);
    return { success: true, message: `Produk "${productData.name}" berhasil ditambahkan!` };
  },

  async deleteProduct(productId) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('products')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', productId);

      if (error) throw new Error(error.message);
      await fetchCatalogFromSupabase(true);
      return { success: true, message: 'Produk berhasil dihapus dari katalog.' };
    }

    deleteProductById(productId);
    return { success: true, message: 'Produk berhasil dihapus.' };
  },

  // -----------------------------------------------------------------
  // 3. PENGELOLAAN KATEGORI (TANPA KOLOM count HARDCODED)
  // -----------------------------------------------------------------

  async getAdminCategories() {
    if (isSupabaseConfigured && supabase) {
      await fetchCatalogFromSupabase();
    }
    return getActiveCategories();
  },

  async addCategory(categoryData) {
    if (isSupabaseConfigured && supabase) {
      const id =
        categoryData.id ||
        categoryData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      const { error } = await supabase.from('categories').insert({
        id,
        name: categoryData.name,
        emoji: categoryData.emoji || '🍿',
        icon: categoryData.icon || 'Sparkles',
        status: 'active'
      });

      if (error) throw new Error(error.message);
      await fetchCatalogFromSupabase(true);
      return { success: true, message: `Kategori "${categoryData.name}" berhasil ditambahkan!` };
    }

    return { success: true, message: `Kategori "${categoryData.name}" berhasil ditambahkan!` };
  },

  // -----------------------------------------------------------------
  // 4. PENGELOLAAN PESANAN & RIWAYAT STOK (RPC ATOMIK)
  // -----------------------------------------------------------------

  async getAdminOrders() {
    return await getAllOrders();
  },

  async getStockHistory() {
    return await getStockLogs();
  },

  async confirmOrder(orderNumber) {
    const res = await confirmOrderByAdmin(orderNumber);
    return {
      success: true,
      ...res,
      status: 'Sedang Diproses',
      message: `Pesanan ${orderNumber} berhasil dikonfirmasi! Stok camilan otomatis dikurangi.`
    };
  },

  async cancelOrder(orderNumber) {
    const res = await cancelOrderByAdmin(orderNumber);
    return {
      success: true,
      ...res,
      status: 'Pesanan Dibatalkan',
      message: `Pesanan ${orderNumber} berhasil dibatalkan.`
    };
  },

  async updateOrderStatus(orderNumber, newStatus) {
    const res = await updateOrderStatusService(orderNumber, newStatus);
    return {
      success: true,
      ...res,
      status: newStatus,
      message: `Status pesanan ${orderNumber} berhasil diperbarui menjadi "${newStatus}".`
    };
  },

  async deleteOrder(orderNumber) {
    const res = await deleteOrderByAdmin(orderNumber);
    return {
      success: true,
      ...res,
      message: `Data pesanan ${orderNumber} berhasil dihapus.`
    };
  },

  // -----------------------------------------------------------------
  // 5. PENGELOLAAN INFORMASI TOKO
  // -----------------------------------------------------------------

  async getStoreInfo() {
    if (isSupabaseConfigured && supabase) {
      await fetchCatalogFromSupabase();
      return getActiveStoreInfo();
    }
    return {
      name: STORE_INFO.name,
      tagline: STORE_INFO.tagline,
      heroTitle: STORE_INFO.heroTitle,
      heroSubtitle: STORE_INFO.heroSubtitle,
      phone: STORE_INFO.whatsapp.number,
      phoneFormatted: STORE_INFO.whatsapp.formatted,
      email: STORE_INFO.email,
      address: STORE_INFO.address,
      workingHours: STORE_INFO.workingHours
    };
  },

  async updateStoreInfo(infoData) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('store_info')
        .upsert({
          id: 1,
          store_name: infoData.name || 'Snack.in',
          tagline: infoData.tagline || 'Camilan Enak, Gak Perlu Banyak.',
          hero_title: infoData.heroTitle || 'Lagi Pengen Ngemil? Snack.in Aja!',
          hero_subtitle: infoData.heroSubtitle || '',
          phone: infoData.phone || '6285840043843',
          phone_formatted: infoData.phoneFormatted || '0858-4004-3843',
          email: infoData.email || 'halo@snack.in',
          address: infoData.address || '',
          working_hours: infoData.workingHours || 'Buka Setiap Hari: 08.00 - 21.00 WIB'
        });

      if (error) throw new Error(error.message);
      await fetchCatalogFromSupabase(true);
      return { success: true, message: 'Informasi toko Snack.in berhasil diperbarui di Supabase!' };
    }

    return { success: true, message: 'Informasi toko Snack.in berhasil diperbarui!' };
  },

  // -----------------------------------------------------------------
  // 6. UNGGAH FOTO PRODUK VIA SUPABASE STORAGE (BUCKET: product-images)
  // -----------------------------------------------------------------

  async uploadProductImage(file) {
    if (!file) throw new Error('File gambar tidak ditemukan.');

    const allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!allowedExts.includes(ext)) {
      throw new Error('Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Ukuran file foto melebihi batas maksimal 5MB.');
    }

    if (isSupabaseConfigured && supabase) {
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'snack';
      const filePath = `products/snack_${Date.now()}_${baseName}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || undefined
        });

      if (uploadErr) {
        throw new Error(uploadErr.message || 'Gagal mengunggah foto ke Supabase Storage.');
      }

      const { data: pubData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath);

      return {
        success: true,
        message: 'Foto produk berhasil diunggah ke Supabase Storage!',
        imageUrl: pubData.publicUrl,
        fileName: filePath
      };
    }

    throw new Error('Unggah foto membutuhkan konfigurasi Supabase Storage (.env.local).');
  }
};
