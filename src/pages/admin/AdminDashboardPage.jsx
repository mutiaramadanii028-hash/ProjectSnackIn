import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Package, 
  FolderTree, 
  Layers, 
  Edit3, 
  Trash2, 
  Plus, 
  LogOut, 
  ExternalLink, 
  Info, 
  Check, 
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Phone,
  Store,
  Image as ImageIcon,
  Save,
  RefreshCw,
  Truck,
  BarChart3,
  MessageSquare,
  History
} from 'lucide-react';
import {
  formatRupiah,
  getActiveProducts,
  getActiveCategories,
  deleteProductById
} from '../../data/productsData';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { useToast } from '../../context/ToastContext';
import { apiService } from '../../services/api';
import { 
  ORDER_STATUS_MAP, 
  STOCK_LOG_TYPE_META,
  normalizeStockLogType,
  normalizeOrderStatus, 
  maskPhoneNumber, 
  maskAddressToInitials, 
  resolveOrderItemImage, 
  buildAdminWhatsAppUrl, 
  buildAdminAutoReplyWhatsAppUrl,
  checkOrderStockAvailability,
  formatOrderDate
} from '../../services/orderService';
import SalesReportTab from '../../components/admin/SalesReportTab';
import ProductImage from '../../components/ProductImage';
import SnakLogo from '../../components/SnakLogo';
import '../../styles/admin.css';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  // State Keamanan Akses & Autentikasi
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  // State Konten & Data
  const [activeTab, setActiveTab] = useState('pesanan'); // pesanan | laporan | stok | produk | foto | kategori | toko
  const [adminOrderFilter, setAdminOrderFilter] = useState('semua');
  const [revealedAddressOrders, setRevealedAddressOrders] = useState({});
  const [productsList, setProductsList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [deletingOrderNumber, setDeletingOrderNumber] = useState(null);
  const [stockLogs, setStockLogs] = useState([]);
  const [, setStoreData] = useState(null);

  const toggleRevealAddress = (orderNumber) => {
    setRevealedAddressOrders((prev) => ({
      ...prev,
      [orderNumber]: !prev[orderNumber]
    }));
  };

  // Modal State Produk
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState(null);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    category: 'basreng',
    badge: 'Menu Baru',
    description: '',
    mainImage: '/Bspdj.full.png',
    sizeVariants: [
      { size: '75 gram', weight: '75g', price: 5000, stock: 0, image: '/Bspdj.75.png' },
      { size: '150 gram', weight: '150g', price: 9000, bundlePrice: 8000, stock: 2, image: '/Bspdj.150.png' },
      { size: '250 gram', weight: '250g', price: 18000, stock: 0, image: '/Bspdj.250.png' },
      { size: '500 gram', weight: '500g', price: 25000, stock: 0, image: '/Bspdj.500.png' }
    ]
  });

  // Modal State Kategori
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryEmoji, setNewCategoryEmoji] = useState('🍿');

  // Modal State Foto Produk
  const [photoProduct, setPhotoProduct] = useState(null);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [selectedUploadFile, setSelectedUploadFile] = useState(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // State Form Informasi Toko
  const [storeFormData, setStoreFormData] = useState(null);

  // Muat data dari backend Supabase / API
  const loadAllDashboardData = useCallback(async () => {
    try {
      const [prods, cats, ords, logs, sInfo] = await Promise.all([
        apiService.getAdminProducts(),
        apiService.getAdminCategories(),
        apiService.getAdminOrders(),
        apiService.getStockHistory(),
        apiService.getStoreInfo()
      ]);

      setProductsList(prods || getActiveProducts());
      setCategoriesList(cats || getActiveCategories());
      setOrdersList(ords || []);
      setStockLogs(logs || []);
      setStoreData(sInfo);
      setStoreFormData(sInfo);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, []);

  // -----------------------------------------------------------------
  // 1. KEAMANAN AKSES (AUTH GUARD)
  // -----------------------------------------------------------------
  useEffect(() => {
    const verifyAdmin = async () => {
      setIsCheckingAuth(true);
      const isAuth = await apiService.checkAdminSession();

      if (!isAuth) {
        addToast('Sesi Admin tidak aktif. Silakan login terlebih dahulu.', 'warning');
        navigate('/admin/login', { replace: true });
        return;
      }

      setCurrentAdmin(apiService.getCachedAdminUser() || { username: 'admin', email: 'admin@snack.in' });

      setIsCheckingAuth(false);
      loadAllDashboardData();
    };

    verifyAdmin();
  }, [navigate, addToast, loadAllDashboardData]);

  // Sinkronisasi pesanan realtime jika ada pesanan baru atau perubahan status
  useEffect(() => {
    const handleSyncOrders = () => {
      apiService.getAdminOrders().then((ords) => {
        if (ords) setOrdersList(ords);
      });
    };
    window.addEventListener('snakin_orders_updated', handleSyncOrders);
    window.addEventListener('storage', handleSyncOrders);
    return () => {
      window.removeEventListener('snakin_orders_updated', handleSyncOrders);
      window.removeEventListener('storage', handleSyncOrders);
    };
  }, []);

  // Logout Admin: menghancurkan sesi di backend PHP & client
  const handleLogout = async () => {
    await apiService.adminLogout();
    addToast('Anda telah keluar dari Panel Admin Snack.in. Sesi berhasil diakhiri.', 'info');
    navigate('/admin/login', { replace: true });
  };

  // -----------------------------------------------------------------
  // 2. KELOLA PESANAN PELANGGAN (UPDATE STATUS, STOK OTOMATIS & SINKRONISASI)
  // -----------------------------------------------------------------
  const handleUpdateOrderStatus = async (orderNumber, newStatus) => {
    const targetOrder = ordersList.find((o) => o.orderNumber === orderNumber);
    const normalizedNewStatus = normalizeOrderStatus(newStatus);
    const prevStatus = targetOrder ? normalizeOrderStatus(targetOrder.status) : '';
    if (!targetOrder || prevStatus === normalizedNewStatus) return;

    if (normalizedNewStatus === 'Pesanan Dibatalkan') {
      const isConfirmed = window.confirm(`Apakah Anda yakin ingin membatalkan pesanan ${orderNumber}?`);
      if (!isConfirmed) return;
    }

    // Periksa ketersediaan stok sebelum pesanan diproses (Ketentuan 9.A & 9.C)
    if (normalizedNewStatus === 'Sedang Diproses' && !targetOrder.stockDeducted) {
      const stockCheck = checkOrderStockAvailability(targetOrder.items);
      if (!stockCheck.available) {
        addToast(`Gagal memproses pesanan! ${stockCheck.issues.join(' ')}`, 'error');
        return;
      }
    }

    try {
      let res;
      if (normalizedNewStatus === 'Sedang Diproses') {
        res = await apiService.confirmOrder(orderNumber);
      } else if (normalizedNewStatus === 'Pesanan Dibatalkan') {
        res = await apiService.cancelOrder(orderNumber);
      } else {
        res = await apiService.updateOrderStatus(orderNumber, normalizedNewStatus);
      }

      if (res && res.success === false && res.error) {
        addToast(res.error, 'error');
        return;
      }

      // Segarkan daftar pesanan, produk, kategori & riwayat stok terkini
      const [latestOrders, latestProds, latestLogs] = await Promise.all([
        apiService.getAdminOrders(),
        apiService.getAdminProducts(),
        apiService.getStockHistory()
      ]);
      setOrdersList(latestOrders || []);
      setProductsList(latestProds || getActiveProducts());
      setStockLogs(latestLogs || []);

      addToast(
        res?.message || `Status pesanan ${orderNumber} berhasil diperbarui menjadi "${normalizedNewStatus}".`,
        'success'
      );
    } catch (err) {
      addToast(err?.message || 'Gagal mengubah status pesanan.', 'error');
    }
  };

  const handleConfirmOrder = async (orderNumber) => {
    return handleUpdateOrderStatus(orderNumber, 'Sedang Diproses');
  };

  const handleCancelOrder = async (orderNumber) => {
    return handleUpdateOrderStatus(orderNumber, 'Pesanan Dibatalkan');
  };

  const handleDeleteOrder = async (order) => {
    if (!order?.orderNumber) return;
    const customerLabel = order.customerName || 'pelanggan ini';
    const hasActiveDeductedStock =
      Boolean(order.stockDeducted) &&
      !order.stockRestored &&
      order.status !== 'Pesanan Selesai';
    const stockNote = hasActiveDeductedStock
      ? '\n\nCatatan: Stok yang sudah terpotong tidak otomatis dikembalikan jika langsung dihapus. Ubah ke "Pesanan Dibatalkan" dulu jika stok ingin dikembalikan.'
      : '';

    if (
      !window.confirm(
        `Yakin ingin menghapus data pesanan "${customerLabel}" (#${order.orderNumber}) secara permanen?${stockNote}`
      )
    ) {
      return;
    }

    setDeletingOrderNumber(order.orderNumber);
    try {
      const res = await apiService.deleteOrder(order.orderNumber);
      setOrdersList((prev) => prev.filter((o) => o.orderNumber !== order.orderNumber));
      addToast(res?.message || `Pesanan ${order.orderNumber} berhasil dihapus.`, 'info');
    } catch (err) {
      addToast(err?.message || 'Gagal menghapus pesanan pelanggan.', 'error');
    } finally {
      setDeletingOrderNumber(null);
    }
  };

  // -----------------------------------------------------------------
  // 3. KELOLA PRODUK, UKURAN, HARGA & STOK
  // -----------------------------------------------------------------
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setEditFormData({
      id: product.id,
      name: product.name,
      category: product.category,
      categoryName: product.categoryName,
      mainImage: product.mainImage || product.image,
      sizeVariants: product.sizeVariants ? JSON.parse(JSON.stringify(product.sizeVariants)) : []
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editFormData) return;

    try {
      await apiService.updateProduct(editFormData.id, editFormData);
      await loadAllDashboardData();
      addToast(`Perubahan untuk "${editFormData.name}" berhasil disimpan!`, 'success');
      setEditingProduct(null);
      setEditFormData(null);
    } catch (err) {
      addToast(err?.message || 'Gagal menyimpan perubahan produk.', 'error');
    }
  };

  const handleVariantChange = (index, field, value) => {
    setEditFormData((prev) => {
      const updatedVariants = [...prev.sizeVariants];
      updatedVariants[index] = {
        ...updatedVariants[index],
        [field]: field === 'price' || field === 'stock' || field === 'bundlePrice' ? Number(value) : value
      };
      return {
        ...prev,
        sizeVariants: updatedVariants
      };
    });
  };

  const handleDeleteProduct = async (productId) => {
    const targetProduct = productsList.find((p) => p.id === productId);
    const prodName = targetProduct?.name || 'camilan ini';
    if (window.confirm(`Yakin ingin menghapus camilan "${prodName}" dari katalog Snack.in? Produk akan otomatis hilang dari halaman pelanggan secara permanen.`)) {
      try {
        await apiService.deleteProduct(productId);
        await loadAllDashboardData();
        addToast(`Camilan "${prodName}" berhasil dihapus secara permanen.`, 'info');
      } catch (err) {
        addToast(err?.message || 'Gagal menghapus produk.', 'error');
      }
    }
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProductForm.name) return;

    const newProd = {
      ...newProductForm,
      id: 'snak-' + newProductForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-4),
      categoryName: categoriesList.find((c) => c.id === newProductForm.category)?.name || 'Camilan',
      minPrice: Math.min(...newProductForm.sizeVariants.map((s) => s.price)),
      rating: 5.0,
      soldCount: 0
    };

    try {
      await apiService.addProduct(newProd);
      await loadAllDashboardData();
      addToast(`Camilan baru "${newProd.name}" berhasil ditambahkan ke katalog!`, 'success');
      setIsAddProductOpen(false);
    } catch (err) {
      addToast(err?.message || 'Gagal menambahkan produk baru.', 'error');
      return;
    }
    setNewProductForm({
      name: '',
      category: 'basreng',
      badge: 'Menu Baru',
      description: '',
      mainImage: '/Bspdj.full.png',
      sizeVariants: [
        { size: '75 gram', weight: '75g', price: 5000, stock: 0, image: '/Bspdj.75.png' },
        { size: '150 gram', weight: '150g', price: 9000, bundlePrice: 8000, stock: 2, image: '/Bspdj.150.png' },
        { size: '250 gram', weight: '250g', price: 18000, stock: 0, image: '/Bspdj.250.png' },
        { size: '500 gram', weight: '500g', price: 25000, stock: 0, image: '/Bspdj.500.png' }
      ]
    });
  };

  // -----------------------------------------------------------------
  // 4. KELOLA FOTO PRODUK
  // -----------------------------------------------------------------
  const handleOpenPhotoManager = (product) => {
    setPhotoProduct(product);
    setPhotoUrlInput(product.mainImage || product.image || '');
    setSelectedUploadFile(null);
  };

  const handlePhotoFileUpload = (file) => {
    if (!file) return;
    setSelectedUploadFile(file);

    // Kompresi otomatis gambar ke Canvas Base64 (max 800px, JPEG 0.85)
    // Memastikan gambar tampil instan di hosting statis (Vercel/Netlify/GitHub Pages)
    // tanpa tergantung backend PHP lokal
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 800;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > MAX_DIM) {
            h = Math.round((h * MAX_DIM) / w);
            w = MAX_DIM;
          }
        } else {
          if (h > MAX_DIM) {
            w = Math.round((w * MAX_DIM) / h);
            h = MAX_DIM;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.85);
        setPhotoUrlInput(compressedBase64);
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhotoChange = async (e) => {
    e.preventDefault();
    if (!photoProduct) return;

    let finalImageUrl = photoUrlInput;

    // Jika admin mengunggah file foto fisik
    if (selectedUploadFile) {
      setIsUploadingPhoto(true);
      try {
        const uploadRes = await apiService.uploadProductImage(selectedUploadFile);
        if (uploadRes && uploadRes.imageUrl) {
          finalImageUrl = uploadRes.imageUrl;
        }
        addToast('File foto berhasil diunggah ke Supabase Storage!', 'success');
      } catch (uploadErr) {
        if (isSupabaseConfigured) {
          setIsUploadingPhoto(false);
          addToast(uploadErr?.message || 'Gagal mengunggah foto ke Supabase Storage.', 'error');
          return;
        }
        addToast('Mode pratinjau lokal: foto disimpan teroptimasi.', 'info');
      } finally {
        setIsUploadingPhoto(false);
      }
    }

    const updatedProd = {
      ...photoProduct,
      mainImage: finalImageUrl,
      image: finalImageUrl
    };

    try {
      await apiService.updateProduct(photoProduct.id, updatedProd);
      await loadAllDashboardData();
      addToast(`Foto produk untuk "${photoProduct.name}" berhasil diperbarui!`, 'success');
      setPhotoProduct(null);
    } catch (err) {
      addToast(err?.message || 'Gagal menyimpan foto produk.', 'error');
    }
  };

  // -----------------------------------------------------------------
  // 5. KELOLA KATEGORI CAMILAN
  // -----------------------------------------------------------------
  const handleAddCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const newCat = {
      id: newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: newCategoryName.trim(),
      emoji: newCategoryEmoji,
      icon: 'Sparkles'
    };

    try {
      await apiService.addCategory(newCat);
      await loadAllDashboardData();
      addToast(`Kategori "${newCat.name}" dengan emoji ${newCat.emoji} berhasil ditambahkan!`, 'success');
      setIsAddCategoryOpen(false);
      setNewCategoryName('');
    } catch (err) {
      addToast(err?.message || 'Gagal menambahkan kategori baru.', 'error');
    }
  };

  // -----------------------------------------------------------------
  // 6. KELOLA INFORMASI TOKO
  // -----------------------------------------------------------------
  const handleSaveStoreInfo = async (e) => {
    e.preventDefault();
    if (!storeFormData) return;

    try {
      await apiService.updateStoreInfo(storeFormData);
      setStoreData(storeFormData);
      addToast('Informasi toko Snack.in berhasil diperbarui!', 'success');
    } catch (err) {
      addToast(err?.message || 'Gagal memperbarui informasi toko.', 'error');
    }
  };

  // Jika sedang memeriksa autentikasi
  if (isCheckingAuth) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '14px' }}>
        <RefreshCw size={36} className="spin-icon" color="var(--snak-red)" />
        <h2 style={{ fontSize: '1.2rem', color: 'var(--snak-text-dark)' }}>Memverifikasi Sesi Admin Snack.in...</h2>
        <p style={{ color: 'var(--snak-text-muted)', fontSize: '0.88rem' }}>Memeriksa hak akses dan autentikasi sesi backend</p>
      </div>
    );
  }

  // Kalkulasi statistik ringkas
  const totalProducts = productsList.length;
  const totalCategories = categoriesList.filter((c) => c.id !== 'semua').length;
  const totalVariants = productsList.reduce((acc, p) => acc + (p.sizeVariants?.length || 0), 0);
  const pendingOrdersCount = ordersList.filter((o) => normalizeOrderStatus(o.status) === 'Menunggu Konfirmasi').length;

  return (
    <div className="admin-dashboard-wrap">
      <div className="container">
        {/* Top Bar Admin */}
        <div className="admin-top-bar">
          <div className="admin-top-left">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <SnakLogo size="sm" showTagline={false} />
              <div>
                <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--snak-text-dark)', margin: 0 }}>
                  Panel Pengelolaan Snack.in
                </h1>
                <div style={{ fontSize: '0.78rem', color: 'var(--snak-text-muted)', marginTop: '2px' }}>
                  Admin Aktif: <strong>{currentAdmin?.username || 'admin'}</strong> ({currentAdmin?.email || 'admin@snack.in'})
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="admin-status-pill">● Mode Admin Terverifikasi</span>
            <Link to="/" className="btn btn-outline btn-sm" title="Kembali ke halaman toko publik">
              <ExternalLink size={14} /> Lihat Toko Publik
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleLogout}
              title="Keluar dari sesi Admin"
            >
              <LogOut size={14} /> Keluar Admin
            </button>
          </div>
        </div>

        {/* Pemberitahuan Alur Stok & Konfirmasi Pesanan */}
        <div className="demo-data-notice" style={{ marginBottom: '22px' }}>
          <Info size={20} />
          <span>
            <strong>Sistem Terintegrasi Snack.in:</strong> Semua aksi pengelolaan di panel ini dilindungi autentikasi & RLS Supabase PostgreSQL. 
            Stok camilan <strong>berkurang otomatis secara atomik</strong> saat Admin mengklik tombol <strong>"Konfirmasi Pesanan"</strong> di bawah ini.
          </span>
        </div>

        {/* Stats Grid Ringkasan */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div className="stat-icon-wrap" style={{ background: '#FFF3E0', color: '#E65100' }}>
              <Clock size={24} />
            </div>
            <div>
              <div className="stat-label">Menunggu Konfirmasi</div>
              <div className="stat-value" style={{ color: '#E65100' }}>{pendingOrdersCount} Pesanan</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon-wrap" style={{ background: 'var(--snak-orange-light)', color: 'var(--snak-orange)' }}>
              <Package size={24} />
            </div>
            <div>
              <div className="stat-label">Total Menu Camilan</div>
              <div className="stat-value">{totalProducts}</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon-wrap" style={{ background: 'var(--snak-red-light)', color: 'var(--snak-red)' }}>
              <Layers size={24} />
            </div>
            <div>
              <div className="stat-label">Total Varian Ukuran</div>
              <div className="stat-value">{totalVariants}</div>
            </div>
          </div>

          <div className="admin-stat-card">
            <div className="stat-icon-wrap" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
              <FolderTree size={24} />
            </div>
            <div>
              <div className="stat-label">Kategori Camilan</div>
              <div className="stat-value">{totalCategories}</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (5 Modul Utama Sesuai Ketentuan Prompt) */}
        <div className="admin-nav-tabs">
          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'pesanan' ? 'active' : ''}`}
            onClick={() => setActiveTab('pesanan')}
          >
            <ShoppingBag size={17} /> Pesanan Pelanggan ({ordersList.length})
            {pendingOrdersCount > 0 && (
              <span style={{ background: 'var(--snak-red)', color: '#FFF', fontSize: '0.7rem', padding: '1px 6px', borderRadius: '10px' }}>
                {pendingOrdersCount} Baru
              </span>
            )}
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'laporan' ? 'active' : ''}`}
            onClick={() => setActiveTab('laporan')}
          >
            <BarChart3 size={17} /> Laporan Penjualan
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'stok' ? 'active' : ''}`}
            onClick={() => setActiveTab('stok')}
          >
            <History size={17} /> Riwayat Stok ({stockLogs.length})
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'produk' ? 'active' : ''}`}
            onClick={() => setActiveTab('produk')}
          >
            <Package size={17} /> Kelola Produk & Ukuran ({productsList.length})
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'foto' ? 'active' : ''}`}
            onClick={() => setActiveTab('foto')}
          >
            <ImageIcon size={17} /> Kelola Foto Produk
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'kategori' ? 'active' : ''}`}
            onClick={() => setActiveTab('kategori')}
          >
            <FolderTree size={17} /> Kelola Kategori ({totalCategories})
          </button>

          <button
            type="button"
            className={`admin-tab-btn ${activeTab === 'toko' ? 'active' : ''}`}
            onClick={() => setActiveTab('toko')}
          >
            <Store size={17} /> Kelola Informasi Toko
          </button>
        </div>

        {/* =============================================================
            TAB 1: PESANAN PELANGGAN (LIHAT, KONFIRMASI & BATALKAN)
            ============================================================= */}
        {activeTab === 'pesanan' && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <span className="admin-table-title">Daftar Pesanan Pelanggan Snack.in</span>
                <div style={{ fontSize: '0.8rem', color: '#777', marginTop: '2px' }}>
                  Total: <strong>{ordersList.length}</strong> transaksi pemesanan
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={loadAllDashboardData}
                title="Segarkan data pesanan"
              >
                <RefreshCw size={13} /> Segarkan
              </button>
            </div>

            {/* Filter Status Pesanan Admin (Ketentuan 2) */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '12px 16px', background: '#FAF8F5', borderBottom: '1px solid #ECE7E1' }}>
              {[
                { id: 'semua', label: 'Semua Pesanan' },
                { id: 'Menunggu Konfirmasi', label: 'Menunggu Konfirmasi' },
                { id: 'Sedang Diproses', label: 'Sedang Diproses' },
                { id: 'Pesanan Dikirim', label: 'Pesanan Dikirim' },
                { id: 'Pesanan Selesai', label: 'Pesanan Selesai' },
                { id: 'Pesanan Dibatalkan', label: 'Pesanan Dibatalkan' }
              ].map((tab) => {
                const count = tab.id === 'semua'
                  ? ordersList.length
                  : ordersList.filter((o) => normalizeOrderStatus(o.status) === tab.id).length;
                const isActive = adminOrderFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdminOrderFilter(tab.id)}
                    className="btn btn-sm"
                    style={{
                      background: isActive ? 'var(--snak-red)' : '#FFF',
                      color: isActive ? '#FFF' : 'var(--snak-text-dark)',
                      border: isActive ? '1px solid var(--snak-red)' : '1px solid #DDD',
                      fontWeight: 700,
                      borderRadius: '20px',
                      padding: '5px 12px',
                      fontSize: '0.78rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{tab.label}</span>
                    <span
                      style={{
                        background: isActive ? 'rgba(255,255,255,0.25)' : '#EAE6DF',
                        color: isActive ? '#FFF' : '#666',
                        borderRadius: '10px',
                        padding: '1px 6px',
                        fontSize: '0.72rem',
                        fontWeight: 800
                      }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>No. Pesanan & Waktu</th>
                    <th>Nama & WhatsApp</th>
                    <th>Rincian Camilan & Ukuran</th>
                    <th>Total & Metode</th>
                    <th style={{ textAlign: 'center' }}>Status</th>
                    <th style={{ textAlign: 'center' }}>Aksi Admin</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersList.filter((order) => {
                    if (adminOrderFilter === 'semua') return true;
                    return normalizeOrderStatus(order.status) === adminOrderFilter;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#888' }}>
                        {adminOrderFilter !== 'semua'
                          ? `Tidak ada pesanan dengan status "${adminOrderFilter}".`
                          : 'Belum ada pesanan masuk dari pelanggan.'}
                      </td>
                    </tr>
                  ) : (
                    ordersList
                      .filter((order) => {
                        if (adminOrderFilter === 'semua') return true;
                        return normalizeOrderStatus(order.status) === adminOrderFilter;
                      })
                      .map((order) => {
                        const currentStatus = normalizeOrderStatus(order.status);
                        const statusMeta = ORDER_STATUS_MAP[currentStatus] || ORDER_STATUS_MAP['Menunggu Konfirmasi'];
                        const isAddressRevealed = !!revealedAddressOrders[order.orderNumber];

                        return (
                          <tr key={order.orderNumber}>
                            <td>
                              <strong style={{ color: 'var(--snak-red)', fontSize: '0.92rem', display: 'block' }}>
                                {order.orderNumber}
                              </strong>
                              <span style={{ fontSize: '0.75rem', color: 'var(--snak-text-muted)' }}>
                                {order.createdAt ? new Date(order.createdAt).toLocaleString('id-ID') : '-'}
                              </span>
                            </td>
                            <td>
                              <strong style={{ display: 'block', color: 'var(--snak-text-dark)' }}>
                                {order.customerName}
                              </strong>
                              {/* Nomor WhatsApp Disamarkan (Ketentuan 5) */}
                              <a
                                href={`https://wa.me/${(order.customerPhone || '').replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ fontSize: '0.78rem', color: 'var(--snak-wa-dark)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}
                                title="Klik untuk membuka chat WhatsApp langsung ke pelanggan"
                              >
                                <Phone size={12} /> {maskPhoneNumber(order.customerPhone)}
                              </a>
                              {/* Alamat Pengiriman Disamarkan Inisial dengan Tombol Lihat Alamat Lengkap (Ketentuan 6) */}
                              {order.customerAddress && (
                                <div style={{ fontSize: '0.74rem', color: '#555', marginTop: '4px' }}>
                                  <div>
                                    📍 <strong>{isAddressRevealed ? order.customerAddress : maskAddressToInitials(order.customerAddress)}</strong>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleRevealAddress(order.orderNumber)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      color: 'var(--snak-orange)',
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      padding: '2px 0 0',
                                      textDecoration: 'underline',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '3px'
                                    }}
                                  >
                                    {isAddressRevealed ? '🙈 Sembunyikan Alamat' : '👁️ Lihat Alamat Lengkap'}
                                  </button>
                                </div>
                              )}
                            </td>
                            <td>
                              {/* Gambar Produk pada Rincian Pesanan (Ketentuan 4) */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                {order.items?.map((item, idx) => (
                                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
                                    <ProductImage
                                      src={item.image || resolveOrderItemImage(item)}
                                      alt={item.name}
                                      category={item.product?.category}
                                      style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #ECE7E1', flexShrink: 0 }}
                                    />
                                    <div>
                                      <div><strong>{item.name}</strong> ({item.size}) × {item.quantity} bungkus</div>
                                      {item.variant && item.variant !== 'Original' && (
                                        <div style={{ fontSize: '0.72rem', color: '#777' }}>Rasa: {item.variant}</div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {order.notes && (
                                <div style={{ fontSize: '0.72rem', color: '#E65100', marginTop: '4px', fontStyle: 'italic' }}>
                                  Catatan: "{order.notes}"
                                </div>
                              )}
                            </td>
                            <td>
                              <strong style={{ color: 'var(--snak-red)', fontSize: '0.95rem', display: 'block' }}>
                                {formatRupiah(order.grandTotal)}
                              </strong>
                              <span style={{ fontSize: '0.74rem', background: '#FFF3E0', padding: '2px 6px', borderRadius: '4px', color: '#E65100', fontWeight: 700 }}>
                                {order.paymentMethod || 'QRIS'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <span
                                style={{
                                  background: statusMeta.background,
                                  color: statusMeta.color,
                                  border: `1px solid ${statusMeta.borderColor}`,
                                  fontWeight: 800,
                                  fontSize: '0.76rem',
                                  padding: '5px 10px',
                                  borderRadius: '14px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {currentStatus === 'Menunggu Konfirmasi' && <Clock size={12} />}
                                {currentStatus === 'Sedang Diproses' && <CheckCircle2 size={12} />}
                                {currentStatus === 'Pesanan Dikirim' && <Truck size={12} />}
                                {currentStatus === 'Pesanan Selesai' && <Check size={12} />}
                                {currentStatus === 'Pesanan Dibatalkan' && <XCircle size={12} />}
                                {statusMeta.label}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'stretch', minWidth: '165px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', textAlign: 'left' }}>
                                  <label style={{ fontSize: '0.68rem', color: '#666', fontWeight: 700, textTransform: 'uppercase' }}>
                                    Ubah Status (5 Status Resmi):
                                  </label>
                                  {/* 5 Status Resmi Pengelolaan Admin (Ketentuan 2) */}
                                  <select
                                    value={currentStatus}
                                    onChange={(e) => handleUpdateOrderStatus(order.orderNumber, e.target.value)}
                                    style={{
                                      fontSize: '0.78rem',
                                      padding: '5px 8px',
                                      borderRadius: '6px',
                                      border: '1.5px solid #DDD',
                                      background: '#FFF',
                                      cursor: 'pointer',
                                      fontWeight: 700,
                                      color: 'var(--snak-text-dark)',
                                      width: '100%'
                                    }}
                                  >
                                    <option value="Menunggu Konfirmasi">⏳ Menunggu Konfirmasi</option>
                                    <option value="Sedang Diproses">⚙️ Sedang Diproses (Kurangi Stok)</option>
                                    <option value="Pesanan Dikirim">🚚 Pesanan Dikirim</option>
                                    <option value="Pesanan Selesai">✅ Pesanan Selesai</option>
                                    <option value="Pesanan Dibatalkan">❌ Pesanan Dibatalkan</option>
                                  </select>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                  <a
                                    href={buildAdminAutoReplyWhatsAppUrl(order)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-sm"
                                    style={{
                                      background: '#128C7E',
                                      color: '#FFF',
                                      fontSize: '0.72rem',
                                      padding: '5px 8px',
                                      borderRadius: '6px',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '5px',
                                      textDecoration: 'none',
                                      fontWeight: 700
                                    }}
                                    title={`Kirim Pesan Balasan Resmi & Minta Share Location ke ${order.customerName}`}
                                  >
                                    <MessageSquare size={12} /> Balas & Minta Shareloc
                                  </a>

                                <a
                                  href={buildAdminWhatsAppUrl(order)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm"
                                  style={{
                                    background: '#25D366',
                                    color: '#FFF',
                                    fontSize: '0.72rem',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '5px',
                                    textDecoration: 'none',
                                    fontWeight: 700
                                  }}
                                  title={`Hubungi WhatsApp ${order.customerName}`}
                                >
                                  <Phone size={12} /> Chat Pelanggan via WA
                                </a>

                                <button
                                  type="button"
                                  disabled={deletingOrderNumber === order.orderNumber}
                                  onClick={() => handleDeleteOrder(order)}
                                  className="btn btn-sm"
                                  style={{
                                    background: '#FEE2E2',
                                    color: '#B91C1C',
                                    border: '1px solid #FECACA',
                                    fontSize: '0.72rem',
                                    padding: '5px 8px',
                                    borderRadius: '6px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '5px',
                                    fontWeight: 700,
                                    cursor: deletingOrderNumber === order.orderNumber ? 'not-allowed' : 'pointer',
                                    opacity: deletingOrderNumber === order.orderNumber ? 0.65 : 1
                                  }}
                                  title={`Hapus data pesanan pelanggan ${order.customerName} (${order.orderNumber})`}
                                >
                                  <Trash2 size={12} />{' '}
                                  {deletingOrderNumber === order.orderNumber ? 'Menghapus...' : 'Hapus Pelanggan'}
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 2: LAPORAN PENJUALAN ADMIN (KETENTUAN 1)
            ============================================================= */}
        {activeTab === 'laporan' && (
          <SalesReportTab
            ordersList={ordersList}
            stockLogs={stockLogs}
            onRefreshData={loadAllDashboardData}
          />
        )}

        {/* =============================================================
            TAB 2B: RIWAYAT MUTASI STOK (KELUAR, PENGEMBALIAN, PENYESUAIAN)
            ============================================================= */}
        {activeTab === 'stok' && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <span className="admin-table-title">Riwayat Mutasi Stok Otomatis & Penyesuaian Admin</span>
                <div style={{ fontSize: '0.8rem', color: '#777', marginTop: '2px' }}>
                  Mencatat setiap pengurangan stok (KELUAR), pengembalian stok batal (PENGEMBALIAN), dan edit stok manual (PENYESUAIAN).
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={loadAllDashboardData}
              >
                <RefreshCw size={14} /> Muat Ulang
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Tipe</th>
                    <th>Produk & Ukuran</th>
                    <th>No. Pesanan</th>
                    <th>Perubahan Stok</th>
                    <th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {stockLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '36px 16px', color: '#888' }}>
                        Belum ada catatan riwayat perubahan stok.
                      </td>
                    </tr>
                  ) : (
                    stockLogs.map((log) => {
                      const normType = normalizeStockLogType(log.type);
                      const meta = STOCK_LOG_TYPE_META[normType] || STOCK_LOG_TYPE_META.PENYESUAIAN;
                      return (
                        <tr key={log.id}>
                          <td style={{ fontSize: '0.78rem', color: '#666' }}>
                            {log.timestamp ? formatOrderDate(log.timestamp) : '-'}
                          </td>
                          <td>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 9px',
                                borderRadius: '999px',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                color: meta.color,
                                background: meta.background,
                                border: `1px solid ${meta.borderColor}`
                              }}
                            >
                              {normType} ({meta.label})
                            </span>
                          </td>
                          <td>
                            <strong style={{ display: 'block', fontSize: '0.86rem' }}>{log.productName}</strong>
                            <span style={{ fontSize: '0.75rem', color: '#666' }}>
                              {log.size}{log.variant ? ` • ${log.variant}` : ''}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--snak-red)' }}>
                            {log.orderNumber || '-'}
                          </td>
                          <td style={{ fontSize: '0.82rem' }}>
                            <span>{log.stockBefore} → </span>
                            <strong>{log.stockAfter} bks</strong>
                            <span style={{ color: '#777', marginLeft: '4px' }}>
                              ({normType === 'KELUAR' ? `-${log.quantity}` : normType === 'PENGEMBALIAN' ? `+${log.quantity}` : `Δ${log.quantity}`})
                            </span>
                          </td>
                          <td style={{ fontSize: '0.78rem', color: '#555' }}>
                            {log.description || '-'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 3: KELOLA PRODUK, UKURAN, HARGA & STOK
            ============================================================= */}
        {activeTab === 'produk' && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <span className="admin-table-title">Daftar Camilan Kiloan & Varian Ukuran</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setIsAddProductOpen(true)}
              >
                <Plus size={15} /> Tambah Camilan Baru
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '28%' }}>Nama Camilan</th>
                    <th style={{ width: '18%' }}>Kategori</th>
                    <th style={{ width: '30%' }}>Varian Ukuran, Harga & Stok</th>
                    <th style={{ width: '12%' }}>Total Stok</th>
                    <th style={{ width: '12%', textAlign: 'center' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {productsList.map((product) => {
                    const totalStokProduct = product.sizeVariants?.reduce((acc, s) => acc + s.stock, 0) || product.stock || 0;
                    return (
                      <tr key={product.id}>
                        <td>
                          <strong style={{ display: 'block', color: 'var(--snak-text-dark)', fontSize: '0.95rem' }}>
                            {product.name}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--snak-text-muted)' }}>
                            ID: {product.id}
                          </span>
                        </td>
                        <td>
                          <span className="badge badge-cream">
                            {product.categoryName || product.category}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {product.sizeVariants?.map((s) => (
                              <div key={s.size} style={{ fontSize: '0.78rem' }}>
                                • <strong>{s.size}</strong>: {formatRupiah(s.price)}
                                {s.bundlePrice ? ` (Paketan: ${formatRupiah(s.bundlePrice)})` : ''} (Stok: <strong>{s.stock}</strong>)
                              </div>
                            ))}
                          </div>
                        </td>
                        <td>
                          <span style={{ fontWeight: 800, color: totalStokProduct < 20 ? 'var(--snak-red)' : 'var(--snak-green)' }}>
                            {totalStokProduct} bungkus
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                            <button
                              type="button"
                              className="admin-action-btn"
                              onClick={() => handleOpenEdit(product)}
                              title="Edit Ukuran, Harga & Stok"
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              className="admin-action-btn"
                              style={{ color: 'var(--snak-red)' }}
                              onClick={() => handleDeleteProduct(product.id)}
                              title="Hapus Camilan"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 3: KELOLA FOTO PRODUK
            ============================================================= */}
        {activeTab === 'foto' && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <span className="admin-table-title">Galeri & Pengelolaan Foto Produk</span>
                <div style={{ fontSize: '0.8rem', color: '#777', marginTop: '2px' }}>
                  Kelola foto utama dan foto varian ukuran untuk setiap produk
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '18px', padding: '16px' }}>
              {productsList.map((product) => (
                <div
                  key={product.id}
                  style={{
                    background: '#FFF',
                    border: '1px solid var(--snak-cream-border)',
                    borderRadius: '10px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ position: 'relative', width: '100%', height: '170px', borderRadius: '8px', overflow: 'hidden', background: '#F8F5F0' }}>
                    <ProductImage
                      src={product.mainImage || product.image}
                      alt={product.name}
                      category={product.category}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <span style={{ position: 'absolute', bottom: '6px', left: '6px', background: 'rgba(0,0,0,0.6)', color: '#FFF', fontSize: '0.68rem', padding: '2px 6px', borderRadius: '4px' }}>
                      {product.mainImage || product.image || 'Foto Default'}
                    </span>
                  </div>

                  <div>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--snak-text-dark)', display: 'block' }}>
                      {product.name}
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--snak-orange)' }}>
                      Kategori: {product.categoryName || product.category}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.75rem', color: '#777' }}>
                    Foto varian tersedia: <strong>{product.sizeVariants?.filter((s) => s.image).length || 0}</strong> ukuran
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleOpenPhotoManager(product)}
                    style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <ImageIcon size={14} /> Ganti / Unggah Foto
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================
            TAB 4: KELOLA KATEGORI CAMILAN DENGAN EMOJI
            ============================================================= */}
        {activeTab === 'kategori' && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <span className="admin-table-title">Daftar Kategori Camilan Snack.in</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setIsAddCategoryOpen(true)}
              >
                <Plus size={15} /> Tambah Kategori
              </button>
            </div>

            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Emoji</th>
                  <th>Nama Kategori</th>
                  <th>ID Kategori (Slug)</th>
                  <th>Jumlah Menu</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {categoriesList.filter((c) => c.id !== 'semua').map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ fontSize: '1.5rem' }}>{cat.emoji || '🍿'}</td>
                    <td><strong>{cat.name}</strong></td>
                    <td style={{ color: '#777', fontSize: '0.8rem' }}>{cat.id}</td>
                    <td>{cat.count} Camilan</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="badge badge-green">Aktif di Toko</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* =============================================================
            TAB 5: KELOLA INFORMASI TOKO SNACK.IN
            ============================================================= */}
        {activeTab === 'toko' && storeFormData && (
          <div className="admin-table-card">
            <div className="admin-table-header">
              <div>
                <span className="admin-table-title">Kelola Profil & Kontak Toko Snack.in</span>
                <div style={{ fontSize: '0.8rem', color: '#777', marginTop: '2px' }}>
                  Informasi ini ditampilkan pada Navbar, Hero Section, dan Footer Toko
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveStoreInfo} style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Nama Brand Toko:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.name}
                    onChange={(e) => setStoreFormData({ ...storeFormData, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Tagline Resmi:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.tagline}
                    onChange={(e) => setStoreFormData({ ...storeFormData, tagline: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Judul Hero Banner:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.heroTitle}
                    onChange={(e) => setStoreFormData({ ...storeFormData, heroTitle: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Nomor WhatsApp Pemesanan:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.phone}
                    onChange={(e) => setStoreFormData({ ...storeFormData, phone: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Format Tampilan Telepon:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.phoneFormatted}
                    onChange={(e) => setStoreFormData({ ...storeFormData, phoneFormatted: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Email Resmi Toko:
                  </label>
                  <input
                    type="email"
                    className="price-input"
                    value={storeFormData.email}
                    onChange={(e) => setStoreFormData({ ...storeFormData, email: e.target.value })}
                    required
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Alamat Lengkap Toko / Rumah Produksi:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.address}
                    onChange={(e) => setStoreFormData({ ...storeFormData, address: e.target.value })}
                    required
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Jam Operasional / Pelayanan:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={storeFormData.workingHours}
                    onChange={(e) => setStoreFormData({ ...storeFormData, workingHours: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <button type="submit" className="btn btn-primary">
                  <Save size={16} /> Simpan Informasi Toko
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* =============================================================
          MODAL 1: EDIT CAMILAN, UKURAN, HARGA & STOK
          ============================================================= */}
      {editingProduct && editFormData && (
        <div className="admin-modal-backdrop" onClick={() => setEditingProduct(null)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSaveEdit}>
              <div className="admin-modal-header">
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--snak-text-dark)' }}>
                  Edit Camilan & Harga Varian
                </h3>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setEditingProduct(null)}
                >
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Nama Camilan:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Kategori Camilan:
                  </label>
                  <select
                    className="price-input"
                    value={editFormData.category}
                    onChange={(e) => {
                      const selectedCat = categoriesList.find((c) => c.id === e.target.value);
                      setEditFormData({
                        ...editFormData,
                        category: e.target.value,
                        categoryName: selectedCat ? selectedCat.name : editFormData.categoryName
                      });
                    }}
                  >
                    {categoriesList.filter((c) => c.id !== 'semua').map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: '18px 0 10px', color: 'var(--snak-red)' }}>
                  Ubah Harga & Stok untuk Setiap Ukuran:
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {editFormData.sizeVariants?.map((v, idx) => (
                    <div
                      key={v.size}
                      style={{
                        background: 'var(--snak-cream)',
                        border: '1px solid var(--snak-cream-border)',
                        borderRadius: '8px',
                        padding: '12px 14px',
                        display: 'grid',
                        gridTemplateColumns: v.bundlePrice !== undefined ? '100px 1fr 1fr 1fr' : '100px 1fr 1fr',
                        gap: '12px',
                        alignItems: 'center'
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem' }}>{v.size}</strong>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', color: '#666', fontWeight: 700 }}>
                          Harga Satuan (Rp):
                        </label>
                        <input
                          type="number"
                          className="price-input"
                          style={{ padding: '6px 10px', fontSize: '0.88rem' }}
                          value={v.price}
                          onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                          required
                        />
                      </div>

                      {v.bundlePrice !== undefined && (
                        <div>
                          <label style={{ display: 'block', fontSize: '0.7rem', color: '#15803D', fontWeight: 700 }}>
                            Paketan (Rp):
                          </label>
                          <input
                            type="number"
                            className="price-input"
                            style={{ padding: '6px 10px', fontSize: '0.88rem' }}
                            value={v.bundlePrice}
                            onChange={(e) => handleVariantChange(idx, 'bundlePrice', e.target.value)}
                          />
                        </div>
                      )}

                      <div>
                        <label style={{ display: 'block', fontSize: '0.7rem', color: '#666', fontWeight: 700 }}>
                          Stok:
                        </label>
                        <input
                          type="number"
                          className="price-input"
                          style={{ padding: '6px 10px', fontSize: '0.88rem' }}
                          value={v.stock}
                          onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingProduct(null)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  <Check size={16} /> Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================
          MODAL 2: TAMBAH CAMILAN BARU
          ============================================================= */}
      {isAddProductOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsAddProductOpen(false)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleAddProductSubmit}>
              <div className="admin-modal-header">
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--snak-text-dark)' }}>
                  Tambah Camilan Baru ke Katalog Snack.in
                </h3>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setIsAddProductOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Nama Camilan:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="Contoh: Basreng Stik Pedas Level 5"
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Kategori:
                  </label>
                  <select
                    className="price-input"
                    value={newProductForm.category}
                    onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                  >
                    {categoriesList.filter((c) => c.id !== 'semua').map((c) => (
                      <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Path / URL Foto Utama:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="/Bspdj.full.png"
                    value={newProductForm.mainImage}
                    onChange={(e) => setNewProductForm({ ...newProductForm, mainImage: e.target.value })}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Deskripsi Camilan:
                  </label>
                  <textarea
                    className="price-input"
                    style={{ minHeight: '60px' }}
                    placeholder="Deskripsi singkat rasa dan kerenyahan camilan..."
                    value={newProductForm.description}
                    onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsAddProductOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  <Plus size={16} /> Tambah Camilan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================
          MODAL 3: GANTI / UNGGAH FOTO PRODUK
          ============================================================= */}
      {photoProduct && (
        <div className="admin-modal-backdrop" onClick={() => setPhotoProduct(null)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSavePhotoChange}>
              <div className="admin-modal-header">
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--snak-text-dark)' }}>
                  Kelola Foto: {photoProduct.name}
                </h3>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setPhotoProduct(null)}
                >
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                  <div style={{ width: '140px', height: '140px', borderRadius: '10px', overflow: 'hidden', border: '2px solid var(--snak-orange)' }}>
                    <ProductImage
                      src={photoUrlInput}
                      alt={photoProduct.name}
                      category={photoProduct.category}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Path File Gambar atau URL:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    placeholder="/so.full.jpg atau /Bspdj.full.png"
                    required
                  />
                </div>

                <div style={{ marginBottom: '14px', background: 'var(--snak-cream)', padding: '12px', borderRadius: '8px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '6px' }}>
                    Atau Unggah File Foto Baru (JPG, PNG, WEBP):
                  </label>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handlePhotoFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPhotoProduct(null)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={isUploadingPhoto}
                >
                  {isUploadingPhoto ? 'Mengunggah...' : 'Simpan Foto Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =============================================================
          MODAL 4: TAMBAH KATEGORI BARU DENGAN EMOJI
          ============================================================= */}
      {isAddCategoryOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsAddCategoryOpen(false)}>
          <div className="admin-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleAddCategorySubmit}>
              <div className="admin-modal-header">
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--snak-text-dark)' }}>
                  Tambah Kategori Camilan Baru
                </h3>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                  onClick={() => setIsAddCategoryOpen(false)}
                >
                  ✕
                </button>
              </div>

              <div className="admin-modal-body">
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Nama Kategori:
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="Contoh: Keripik Pisang Aneka Rasa"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, marginBottom: '4px' }}>
                    Pilihan Emoji Kategori:
                  </label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    {['🍟', '🥓', '🌭', '🌶️', '🥣', '🎁', '🍿', '🍌', '🧀', '🍡', '🥨'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewCategoryEmoji(em)}
                        style={{
                          fontSize: '1.4rem',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          border: newCategoryEmoji === em ? '2px solid var(--snak-red)' : '1px solid #DDD',
                          background: newCategoryEmoji === em ? 'var(--snak-cream)' : '#FFF',
                          cursor: 'pointer'
                        }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    className="price-input"
                    value={newCategoryEmoji}
                    onChange={(e) => setNewCategoryEmoji(e.target.value)}
                    placeholder="Ketik emoji kustom..."
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsAddCategoryOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  <Plus size={16} /> Tambah Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
