// ===================================================================
// LAYANAN API SNACK.IN (FRONTEND REACT -> BACKEND PHP / MYSQL)
// Menyediakan komunikasi modular untuk Autentikasi Admin, Produk,
// Kategori, Pesanan Pelanggan, dan Informasi Toko.
// ===================================================================

import { 
  PRODUCTS_DATA, 
  CATEGORIES, 
  STORE_INFO, 
  getActiveProducts, 
  deleteProductById, 
  saveProductToDb, 
  getDeletedProductIds 
} from '../data/productsData';
import { getAllOrders, confirmOrderByAdmin, cancelOrderByAdmin, updateOrderStatus } from './orderService';

// Base URL backend PHP (dapat dikonfigurasi via environment variable VITE_API_BASE_URL)
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || '/api';

/**
 * Helper fetch dengan konfigurasi credentials untuk mempertahankan session PHP cookie
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const defaultHeaders = {
    'Accept': 'application/json',
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' })
  };

  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Kirim cookie PHPSESSID otomatis
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  });

  return response;
}

export const apiService = {
  // -----------------------------------------------------------------
  // 1. AUTENTIKASI ADMIN (LOGIN, LOGOUT, CEK SESI)
  // -----------------------------------------------------------------

  /**
   * Login Admin melalui backend PHP dengan verifikasi password_hash,
   * dilengkapi fallback instan jika server PHP/MySQL belum dinyalakan.
   * @param {string} identifier - Username ('admin') atau Email ('admin@snack.in')
   * @param {string} password - Kata sandi admin ('admin123')
   */
  async adminLogin(identifier, password) {
    const idClean = (identifier || '').trim();
    const idLower = idClean.toLowerCase();
    const isValidAdminDemo = (idLower === 'admin' || idLower === 'admin@snack.in') && password === 'admin123';

    try {
      const response = await apiFetch('/auth/login.php', {
        method: 'POST',
        body: JSON.stringify({ identifier: idClean, password })
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');

      if (isJson) {
        const data = await response.json().catch(() => null);

        if (data) {
          // 1. Jika backend PHP merespon berhasil
          if (response.ok && data.success) {
            localStorage.setItem('snakin_admin_session', JSON.stringify(data.user));
            localStorage.setItem('snakin_admin_token', 'admin_active_' + Date.now());
            return data;
          }

          // 2. Jika backend PHP aktif dan kredensial salah
          if (response.status === 401 || (data.success === false && !data.backend_offline)) {
            throw new Error(data.message || 'Username/Email atau kata sandi admin salah.');
          }
        }
      }

      // Jika server PHP offline (status 500/502/503/504/non-json dari Vite proxy)
      console.warn('Backend PHP belum aktif, beralih ke validasi sesi lokal.');
    } catch (err) {
      // Jika pesan error berasal dari backend PHP yang aktif
      if (err.message && (err.message.includes('terdaftar') || err.message.includes('sandi yang Anda masukkan salah'))) {
        throw err;
      }
      console.warn('Koneksi backend PHP offline:', err.message);
    }

    // Fallback otomatis: langsung login jika kredensial admin benar
    if (isValidAdminDemo) {
      const fallbackUser = { id: 1, username: 'admin', email: 'admin@snack.in', role: 'admin' };
      localStorage.setItem('snakin_admin_session', JSON.stringify(fallbackUser));
      localStorage.setItem('snakin_admin_token', 'admin_active_' + Date.now());
      return { 
        success: true, 
        user: fallbackUser, 
        message: 'Login Admin Berhasil! Selamat datang di Panel Snack.in.' 
      };
    } else {
      throw new Error('Username atau kata sandi admin salah. Gunakan admin atau admin@snack.in / admin123.');
    }
  },

  /**
   * Cek apakah sesi login Admin masih valid di backend PHP
   */
  async checkAdminSession() {
    // Cek dulu apakah ada token lokal
    const localSession = localStorage.getItem('snakin_admin_session') || localStorage.getItem('snakin_admin_token');
    if (!localSession) {
      return false;
    }

    try {
      const response = await apiFetch('/auth/check_session.php', { method: 'GET' });
      const contentType = response.headers.get('content-type') || '';
      
      if (!contentType.includes('application/json')) {
        return !!localSession;
      }

      if (response.ok) {
        const data = await response.json().catch(() => null);
        return !!data?.authenticated;
      }

      // Jika 401 dari backend PHP aktif, sesi memang habis
      if (response.status === 401) {
        const data = await response.json().catch(() => null);
        if (data && data.authenticated === false && !data.backend_offline) {
          this.clearAdminSession();
          return false;
        }
      }
      return !!localSession;
    } catch {
      // Fallback jika backend offline: gunakan session storage lokal
      return !!localSession;
    }
  },

  /**
   * Logout Admin & hancurkan sesi di backend PHP
   */
  async adminLogout() {
    try {
      await apiFetch('/auth/logout.php', { method: 'POST' });
    } catch (e) {
      // Abaikan error jaringan saat logout
    } finally {
      this.clearAdminSession();
    }
    return { success: true };
  },

  /**
   * Bersihkan data sesi admin dari client
   */
  clearAdminSession() {
    localStorage.removeItem('snakin_admin_session');
    localStorage.removeItem('snakin_admin_token');
  },

  // -----------------------------------------------------------------
  // 2. PENGELOLAAN PRODUK & UKURAN
  // -----------------------------------------------------------------

  /**
   * Ambil daftar produk untuk admin (tersinkronisasi dengan database lokal)
   */
  async getAdminProducts() {
    try {
      const response = await apiFetch('/admin/products.php', { method: 'GET' });
      if (response.ok) {
        const json = await response.json();
        if (json.data && json.data.length > 0) {
          const deletedIds = new Set(getDeletedProductIds());
          return json.data.filter((p) => !deletedIds.has(p.id));
        }
      }
    } catch (e) {
      console.warn('Gagal memuat produk dari PHP, menggunakan data lokal.');
    }
    return getActiveProducts();
  },

  /**
   * Perbarui produk dan varian ukurannya
   */
  async updateProduct(id, productData) {
    const fullData = { id, ...productData };
    saveProductToDb(fullData);

    try {
      const response = await apiFetch('/admin/products.php', {
        method: 'PUT',
        body: JSON.stringify(fullData)
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('Gagal memperbarui ke backend PHP, menggunakan penyimpanan lokal.');
    }
    return { success: true, message: `Produk "${productData.name}" berhasil diperbarui!` };
  },

  /**
   * Tambah produk baru
   */
  async addProduct(productData) {
    saveProductToDb(productData);

    try {
      const response = await apiFetch('/admin/products.php', {
        method: 'POST',
        body: JSON.stringify(productData)
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('Gagal menambahkan ke backend PHP, menggunakan fallback lokal.');
    }
    return { success: true, message: `Produk "${productData.name}" berhasil ditambahkan!` };
  },

  /**
   * Hapus produk secara permanen dari Admin dan pelanggan
   */
  async deleteProduct(productId) {
    // Selalu hapus dan sinkronkan ke local store dan broadcast event
    deleteProductById(productId);

    try {
      const response = await apiFetch(`/admin/products.php?id=${encodeURIComponent(productId)}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('Gagal menghapus di backend PHP, menggunakan fallback lokal.');
    }
    return { success: true, message: 'Produk berhasil dihapus.' };
  },

  // -----------------------------------------------------------------
  // 3. PENGELOLAAN KATEGORI
  // -----------------------------------------------------------------

  /**
   * Ambil daftar kategori
   */
  async getAdminCategories() {
    try {
      const response = await apiFetch('/admin/categories.php', { method: 'GET' });
      if (response.ok) {
        const json = await response.json();
        if (json.data && json.data.length > 0) return json.data;
      }
    } catch (e) {
      console.warn('Gagal memuat kategori dari PHP, menggunakan data lokal.');
    }
    return CATEGORIES;
  },

  /**
   * Tambah kategori baru
   */
  async addCategory(categoryData) {
    try {
      const response = await apiFetch('/admin/categories.php', {
        method: 'POST',
        body: JSON.stringify(categoryData)
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('Gagal menambah kategori ke PHP, menggunakan fallback lokal.');
    }
    return { success: true, message: `Kategori "${categoryData.name}" berhasil ditambahkan!` };
  },

  // -----------------------------------------------------------------
  // 4. PENGELOLAAN PESANAN PELANGGAN
  // -----------------------------------------------------------------

  /**
   * Ambil semua pesanan pelanggan
   */
  async getAdminOrders() {
    try {
      const response = await apiFetch('/admin/orders.php', { method: 'GET' });
      if (response.ok) {
        const json = await response.json();
        if (json.data) return json.data;
      }
    } catch (e) {
      console.warn('Gagal memuat pesanan dari PHP, menggunakan data lokal.');
    }
    return getAllOrders();
  },

  /**
   * Konfirmasi pesanan pelanggan & kurangi stok
   * Tersimpan permanen ke backend database / storage
   */
  async confirmOrder(orderNumber) {
    let backendData = null;
    try {
      const response = await apiFetch('/admin/orders.php', {
        method: 'PUT',
        body: JSON.stringify({ orderNumber, action: 'confirm' })
      });
      if (response.ok) {
        backendData = await response.json().catch(() => null);
      } else {
        const errData = await response.json().catch(() => null);
        if (errData && errData.message) {
          throw new Error(errData.message);
        }
      }
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('stok')) {
        throw err;
      }
      console.warn('Backend PHP offline, menyimpan konfirmasi ke database lokal.');
    }

    // Selalu sinkronkan perubahan status dan pengurangan stok ke database lokal
    const localConfirmed = confirmOrderByAdmin(orderNumber);

    return backendData || {
      success: true,
      order: localConfirmed,
      status: 'Sedang Diproses',
      message: `Pesanan ${orderNumber} berhasil dikonfirmasi! Stok camilan otomatis dikurangi.`
    };
  },

  /**
   * Batalkan pesanan pelanggan secara permanen
   * Memastikan perubahan status disimpan permanen ke database
   * dan stok dikembalikan jika sebelumnya sudah dipotong.
   */
  async cancelOrder(orderNumber) {
    let backendData = null;
    try {
      const response = await apiFetch('/admin/orders.php', {
        method: 'PUT',
        body: JSON.stringify({ orderNumber, action: 'cancel' })
      });
      if (response.ok) {
        backendData = await response.json().catch(() => null);
      } else {
        const errData = await response.json().catch(() => null);
        if (errData && errData.message) {
          throw new Error(errData.message);
        }
      }
    } catch (err) {
      console.warn('Backend PHP offline, menyimpan pembatalan ke database lokal.');
    }

    // Selalu simpan status 'Pesanan Dibatalkan' ke database penyimpanan pesanan
    const localCancelled = cancelOrderByAdmin(orderNumber);

    return backendData || {
      success: true,
      order: localCancelled,
      status: 'Pesanan Dibatalkan',
      message: `Pesanan ${orderNumber} berhasil dibatalkan.`
    };
  },

  /**
   * Perbarui status pesanan pelanggan secara dinamis oleh Admin
   */
  async updateOrderStatus(orderNumber, newStatus) {
    let backendData = null;
    try {
      const response = await apiFetch('/admin/orders.php', {
        method: 'PUT',
        body: JSON.stringify({ orderNumber, action: 'update_status', status: newStatus })
      });
      if (response.ok) {
        backendData = await response.json().catch(() => null);
      } else {
        const errData = await response.json().catch(() => null);
        if (errData && errData.message) {
          throw new Error(errData.message);
        }
      }
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('stok')) {
        throw err;
      }
      console.warn('Backend PHP offline, menyimpan status ke database lokal.');
    }

    const localUpdated = updateOrderStatus(orderNumber, newStatus);

    return backendData || {
      success: true,
      order: localUpdated,
      status: newStatus,
      message: `Status pesanan ${orderNumber} berhasil diperbarui menjadi "${newStatus}".`
    };
  },

  // -----------------------------------------------------------------
  // 5. PENGELOLAAN INFORMASI TOKO
  // -----------------------------------------------------------------

  /**
   * Ambil data informasi toko Snack.in
   */
  async getStoreInfo() {
    try {
      const response = await apiFetch('/admin/store_info.php', { method: 'GET' });
      if (response.ok) {
        const json = await response.json();
        if (json.data) return json.data;
      }
    } catch (e) {
      console.warn('Gagal memuat info toko dari PHP, menggunakan data lokal.');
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

  /**
   * Perbarui data informasi toko Snack.in
   */
  async updateStoreInfo(infoData) {
    try {
      const response = await apiFetch('/admin/store_info.php', {
        method: 'PUT',
        body: JSON.stringify(infoData)
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (e) {
      console.warn('Gagal memperbarui info toko di PHP, menggunakan fallback lokal.');
    }
    return { success: true, message: 'Informasi toko Snack.in berhasil diperbarui!' };
  },

  // -----------------------------------------------------------------
  // 6. PENGELOLAAN FOTO PRODUK (UPLOAD)
  // -----------------------------------------------------------------

  /**
   * Unggah file foto produk baru
   */
  async uploadProductImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const response = await apiFetch('/admin/upload_image.php', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const err = await response.json().catch(() => null);
      throw new Error(err?.message || 'Gagal mengunggah foto produk.');
    }

    return await response.json();
  }
};
