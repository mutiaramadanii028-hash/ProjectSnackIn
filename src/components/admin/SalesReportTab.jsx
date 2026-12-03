import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  Printer, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Search, 
  Eye, 
  X, 
  Award,
  Package,
  Layers,
  Phone,
  RefreshCw,
  Info,
  MessageSquare
} from 'lucide-react';
import { formatRupiah, PRODUCTS_DATA } from '../../data/productsData';
import { calculateTotalWeightInGrams, formatWeightDisplay } from '../../utils/weightHelper';
import { 
  ORDER_STATUS_MAP, 
  STOCK_LOG_TYPE_META,
  normalizeStockLogType,
  normalizeOrderStatus, 
  maskPhoneNumber, 
  maskAddressToInitials, 
  resolveOrderItemImage, 
  formatOrderDate, 
  buildAdminAutoReplyWhatsAppUrl 
} from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import ProductImage from '../ProductImage';

// Pilihan Periode Filter Sesuai Ketentuan 3
const PERIOD_OPTIONS = [
  { id: 'hari_ini', label: 'Hari Ini' },
  { id: 'kemarin', label: 'Kemarin' },
  { id: '7_hari', label: '7 Hari Terakhir' },
  { id: '30_hari', label: '30 Hari Terakhir' },
  { id: 'bulan_ini', label: 'Bulan Ini' },
  { id: 'bulan_sebelumnya', label: 'Bulan Sebelumnya' },
  { id: 'kustom', label: 'Pilih Tanggal Sendiri' }
];

const SalesReportTab = ({ ordersList = [], stockLogs = [], onRefreshData }) => {
  const { addToast } = useToast();

  // State Filter Periode
  const [selectedPeriod, setSelectedPeriod] = useState('7_hari');
  const [customStartDate, setCustomStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [customEndDate, setCustomEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // State Tabel Pesanan
  const [tableSearch, setTableSearch] = useState('');
  const [tableStatusFilter, setTableStatusFilter] = useState('semua');
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);
  const [modalAddressRevealed, setModalAddressRevealed] = useState(false);

  // -----------------------------------------------------------------
  // 1. HITUNG RENTANG TANGGAL DARI PERIODE YANG DIPILIH
  // -----------------------------------------------------------------
  const periodRange = useMemo(() => {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);
    let label = '';

    switch (selectedPeriod) {
      case 'hari_ini': {
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        label = `Hari Ini (${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`;
        break;
      }
      case 'kemarin': {
        start.setDate(now.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end.setDate(now.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        label = `Kemarin (${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`;
        break;
      }
      case '7_hari': {
        start.setDate(now.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        label = `7 Hari Terakhir (${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`;
        break;
      }
      case '30_hari': {
        start.setDate(now.getDate() - 29);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        label = `30 Hari Terakhir (${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`;
        break;
      }
      case 'bulan_ini': {
        start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        label = `Bulan Ini (${start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`;
        break;
      }
      case 'bulan_sebelumnya': {
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
        end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
        label = `Bulan Sebelumnya (${start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`;
        break;
      }
      case 'kustom': {
        if (customStartDate) {
          start = new Date(customStartDate + 'T00:00:00');
        } else {
          start.setHours(0, 0, 0, 0);
        }
        if (customEndDate) {
          end = new Date(customEndDate + 'T23:59:59.999');
        } else {
          end.setHours(23, 59, 59, 999);
        }
        label = `Periode Kustom (${start.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })} – ${end.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`;
        break;
      }
      default:
        label = 'Semua Periode';
    }

    return { start, end, label };
  }, [selectedPeriod, customStartDate, customEndDate]);

  // -----------------------------------------------------------------
  // 2. FILTER PESANAN BERDASARKAN PERIODE WAKTU
  // -----------------------------------------------------------------
  const filteredOrdersByPeriod = useMemo(() => {
    return ordersList.filter((order) => {
      if (!order.createdAt) return true;
      const orderDate = new Date(order.createdAt);
      return orderDate >= periodRange.start && orderDate <= periodRange.end;
    });
  }, [ordersList, periodRange]);

  // -----------------------------------------------------------------
  // 3. STATISTIK RINGKASAN LAPORAN (KETENTUAN 7)
  // Total Pendapatan HANYA dihitung dari pesanan yang selesai (Pesanan Selesai)
  // Pesanan Menunggu Konfirmasi, Sedang Diproses, Dikirim, atau Dibatalkan TIDAK dihitung dalam pendapatan
  // -----------------------------------------------------------------
  const stats = useMemo(() => {
    let revenue = 0;
    let pending = 0;
    let processing = 0;
    let shipped = 0;
    let completed = 0;
    let cancelled = 0;
    let totalUnitsSold = 0;

    filteredOrdersByPeriod.forEach((order) => {
      const s = normalizeOrderStatus(order.status);
      const orderTotal = Number(order.grandTotal) || 0;

      if (s === 'Menunggu Konfirmasi') {
        pending += 1;
      } else if (s === 'Sedang Diproses') {
        processing += 1;
      } else if (s === 'Pesanan Dikirim') {
        shipped += 1;
      } else if (s === 'Pesanan Selesai') {
        completed += 1;
        revenue += orderTotal; // HANYA pesanan yang berstatus Pesanan Selesai yang dihitung sebagai Pendapatan (Ketentuan 7)
        (order.items || []).forEach((item) => {
          totalUnitsSold += (Number(item.quantity) || 1);
        });
      } else if (s === 'Pesanan Dibatalkan') {
        cancelled += 1;
      }
    });

    const totalOrders = filteredOrdersByPeriod.length;
    const aov = completed > 0 ? Math.round(revenue / completed) : 0;

    return {
      totalRevenue: revenue,
      totalOrders,
      pending,
      processing,
      shipped,
      completed,
      cancelled,
      totalUnitsSold,
      aov
    };
  }, [filteredOrdersByPeriod]);

  // -----------------------------------------------------------------
  // 4. DATA GRAFIK PENJUALAN HARIAN (KETENTUAN 4 & 7)
  // -----------------------------------------------------------------
  const chartData = useMemo(() => {
    // Bangun daftar tanggal dalam periode
    const daysMap = {};
    const cur = new Date(periodRange.start);
    const stop = new Date(periodRange.end);

    // Batasi maksimum 31 hari agar grafik tetap ramping
    let dayCount = 0;
    while (cur <= stop && dayCount < 35) {
      const key = cur.toISOString().split('T')[0];
      const displayLabel = cur.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      daysMap[key] = {
        dateKey: key,
        displayLabel,
        revenue: 0,
        ordersCount: 0
      };
      cur.setDate(cur.getDate() + 1);
      dayCount += 1;
    }

    // Masukkan data pesanan aktual
    filteredOrdersByPeriod.forEach((order) => {
      if (!order.createdAt) return;
      const dateKey = order.createdAt.split('T')[0];
      if (daysMap[dateKey]) {
        daysMap[dateKey].ordersCount += 1;
        const s = normalizeOrderStatus(order.status);
        if (s === 'Pesanan Selesai') {
          daysMap[dateKey].revenue += (Number(order.grandTotal) || 0);
        }
      }
    });

    const list = Object.values(daysMap);
    const maxRevenue = Math.max(...list.map((d) => d.revenue), 100000);
    const maxOrders = Math.max(...list.map((d) => d.ordersCount), 5);

    // Hari dengan pendapatan tertinggi
    const peakDay = list.reduce((best, curr) => (curr.revenue > (best?.revenue || 0) ? curr : best), null);

    return {
      list,
      maxRevenue,
      maxOrders,
      peakDay: peakDay?.revenue > 0 ? peakDay : null
    };
  }, [periodRange, filteredOrdersByPeriod]);

  // -----------------------------------------------------------------
  // 5. PRODUK TERLARIS (KETENTUAN 7)
  // HANYA hitung produk dari pesanan yang sudah selesai (Pesanan Selesai)
  // -----------------------------------------------------------------
  const topProducts = useMemo(() => {
    const prodMap = {};

    filteredOrdersByPeriod.forEach((order) => {
      // HANYA hitung produk dari pesanan yang sudah selesai (Ketentuan 7)
      if (normalizeOrderStatus(order.status) !== 'Pesanan Selesai') return;

      (order.items || []).forEach((item) => {
        const prodName = item.name || 'Camilan Snack.in';
        if (!prodMap[prodName]) {
          // Cari kategori dari data katalog produk
          const catalogItem = PRODUCTS_DATA.find((p) => p.name === prodName || p.id === item.productId);
          prodMap[prodName] = {
            name: prodName,
            category: catalogItem?.categoryName || catalogItem?.category || 'Camilan',
            image: item.image || resolveOrderItemImage(item),
            qtySold: 0,
            revenue: 0
          };
        }

        const qty = Number(item.quantity) || 1;
        const total = Number(item.total) || (Number(item.price) * qty) || 0;

        prodMap[prodName].qtySold += qty;
        prodMap[prodName].revenue += total;
      });
    });

    return Object.values(prodMap)
      .sort((a, b) => b.qtySold - a.qtySold)
      .map((item, index) => ({
        ...item,
        rank: index + 1,
        contributionPercent: stats.totalRevenue > 0 
          ? Math.min(100, Math.round((item.revenue / stats.totalRevenue) * 100)) 
          : 0
      }));
  }, [filteredOrdersByPeriod, stats.totalRevenue]);

  // -----------------------------------------------------------------
  // 6. TABEL LAPORAN PESANAN DENGAN PENCARIAN & FILTER STATUS (KETENTUAN 5)
  // -----------------------------------------------------------------
  const filteredTableOrders = useMemo(() => {
    return filteredOrdersByPeriod.filter((order) => {
      const normStatus = normalizeOrderStatus(order.status);
      // Filter status
      if (tableStatusFilter !== 'semua') {
        if (normStatus !== tableStatusFilter) {
          return false;
        }
      }

      // Filter pencarian
      if (!tableSearch.trim()) return true;
      const q = tableSearch.toLowerCase().trim();
      const numMatch = (order.orderNumber || '').toLowerCase().includes(q);
      const nameMatch = (order.customerName || '').toLowerCase().includes(q);
      const phoneMatch = (order.customerPhone || '').includes(q.replace(/[^0-9]/g, ''));
      const itemMatch = (order.items || []).some((i) => (i.name || '').toLowerCase().includes(q));

      return numMatch || nameMatch || phoneMatch || itemMatch;
    });
  }, [filteredOrdersByPeriod, tableStatusFilter, tableSearch]);

  // -----------------------------------------------------------------
  // 7. FITUR CETAK, UNDUH PDF & UNDUH EXCEL (KETENTUAN 7)
  // -----------------------------------------------------------------
  const handlePrintReport = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    addToast('Silakan pilih opsi "Simpan sebagai PDF / Save as PDF" pada jendela cetak.', 'info');
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleExportExcel = () => {
    try {
      const nowStr = new Date().toLocaleString('id-ID');
      const filenameDate = new Date().toISOString().split('T')[0];

      // Format CSV dengan pemisah titik koma (;) agar terbaca rapi di Microsoft Excel versi Indonesia
      let csv = '\uFEFF'; // UTF-8 BOM agar aksen dan huruf terbaca dengan baik
      csv += `"LAPORAN PENJUALAN RESMI SNACK.IN"\r\n`;
      csv += `"Periode";"${periodRange.label}"\r\n`;
      csv += `"Tanggal Cetak";"${nowStr} WIB"\r\n`;
      csv += `"Dicetak Oleh";"Admin Snack.in"\r\n`;
      csv += `\r\n`;

      // 1. Ringkasan (4 Metrik Utama Sesuai Ketentuan 7)
      csv += `"RINGKASAN LAPORAN PENJUALAN"\r\n`;
      csv += `"Total Pendapatan (Pesanan Selesai)";"Rp ${stats.totalRevenue.toLocaleString('id-ID')}"\r\n`;
      csv += `"Total Transaksi Masuk";"${stats.totalOrders} Pesanan"\r\n`;
      csv += `"Pesanan Selesai";"${stats.completed} Pesanan"\r\n`;
      csv += `"Total Produk Terjual";"${stats.totalUnitsSold} Bungkus"\r\n`;
      csv += `"Rata-rata Nilai Pesanan Selesai (AOV)";"Rp ${stats.aov.toLocaleString('id-ID')}"\r\n`;
      csv += `\r\n`;

      // 2. Produk Terlaris
      csv += `"LAPORAN PRODUK TERLARIS (PESANAN SELESAI)"\r\n`;
      csv += `"Peringkat";"Nama Produk";"Kategori";"Jumlah Terjual (Bungkus)";"Total Pendapatan (Rp)";"Kontribusi Omset"\r\n`;
      topProducts.forEach((p) => {
        csv += `"${p.rank}";"${p.name.replace(/"/g, '""')}";"${p.category}";"${p.qtySold}";"Rp ${p.revenue.toLocaleString('id-ID')}";"${p.contributionPercent}%"\r\n`;
      });
      csv += `\r\n`;

      // 3. Rincian Seluruh Transaksi dengan Penyamaran Data Pribadi (Ketentuan 5, 6 & 7)
      csv += `"RINCIAN TRANSAKSI PESANAN"\r\n`;
      csv += `"No. Pesanan";"Tanggal & Waktu";"Nama Pelanggan";"No. WhatsApp (Disamarkan)";"Alamat Pengiriman (Inisial)";"Rincian Produk";"Total Jumlah (Bungkus)";"Total Berat (Gram)";"Total Pembayaran (Rp)";"Status Pesanan";"Metode Bayar";"Catatan"\r\n`;

      filteredOrdersByPeriod.forEach((o) => {
        const orderDate = o.createdAt ? new Date(o.createdAt).toLocaleString('id-ID') : '-';
        const itemsSummary = (o.items || [])
          .map((i) => `${i.name} (${i.size}) x${i.quantity}`)
          .join(' | ');
        const totalQty = (o.items || []).reduce((acc, cur) => acc + (Number(cur.quantity) || 1), 0);
        const totalWeight = calculateTotalWeightInGrams(o.items || []);

        csv += `"${o.orderNumber}";"${orderDate}";"${(o.customerName || '').replace(/"/g, '""')}";"${maskPhoneNumber(o.customerPhone)}";"${maskAddressToInitials(o.customerAddress)}";"${itemsSummary.replace(/"/g, '""')}";"${totalQty}";"${totalWeight}g";"Rp ${(o.grandTotal || 0).toLocaleString('id-ID')}";"${normalizeOrderStatus(o.status)}";"${o.paymentMethod || 'QRIS'}";"${(o.notes || '-').replace(/"/g, '""')}"\r\n`;
      });

      // Buat tautan unduhan
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Laporan_Penjualan_Snackin_${selectedPeriod}_${filenameDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      addToast('Laporan Penjualan berhasil diunduh dalam format Excel (.csv)!', 'success');
    } catch (err) {
      console.error('Error export excel:', err);
      addToast('Gagal mengunduh laporan excel.', 'error');
    }
  };

  return (
    <div className="report-tab-container">
      {/* =============================================================
          1. HEADER TOOLBAR & TOMBOL CETAK / EXPORT (KETENTUAN 7)
          ============================================================= */}
      <div className="report-top-header">
        <div>
          <div className="report-main-title">
            <BarChart3 size={24} color="var(--snak-red)" />
            <span>Laporan Penjualan & Performa Bisnis Snack.in</span>
          </div>
          <p className="report-main-sub">
            Pantau pergerakan omset, jumlah pesanan aktual, tren harian, dan produk terlaris secara realtime.
          </p>
        </div>

        {/* Tombol Aksi Cetak & Unduh */}
        <div className="report-action-buttons">
          <button
            type="button"
            className="btn btn-outline btn-sm report-act-btn"
            onClick={onRefreshData}
            title="Segarkan data pesanan terbaru"
          >
            <RefreshCw size={14} /> Segarkan
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm report-act-btn"
            onClick={handlePrintReport}
            title="Cetak Laporan Penjualan"
          >
            <Printer size={14} /> Cetak Laporan
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm report-act-btn"
            onClick={handleDownloadPDF}
            title="Unduh Laporan dalam format PDF"
          >
            <FileText size={14} /> Unduh PDF
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm report-act-btn"
            onClick={handleExportExcel}
            title="Unduh Laporan dalam format Excel Spreadsheet (.csv)"
          >
            <FileSpreadsheet size={14} /> Unduh Excel
          </button>
        </div>
      </div>

      {/* =============================================================
          2. FILTER PERIODE WAKTU (KETENTUAN 3)
          ============================================================= */}
      <div className="report-filter-card">
        <div className="report-filter-label">
          <Calendar size={16} color="var(--snak-orange)" />
          <span>Pilih Periode Laporan:</span>
        </div>

        <div className="report-filter-pills">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`report-period-pill ${selectedPeriod === opt.id ? 'active' : ''}`}
              onClick={() => setSelectedPeriod(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Input Rentang Tanggal Kustom */}
        {selectedPeriod === 'kustom' && (
          <div className="report-custom-date-box">
            <div className="report-date-field">
              <label>Dari Tanggal:</label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
              />
            </div>
            <div className="report-date-field">
              <label>Sampai Tanggal:</label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="report-active-range-badge">
          📌 Menampilkan Laporan: <strong>{periodRange.label}</strong> • Total <strong>{filteredOrdersByPeriod.length}</strong> transaksi
        </div>
      </div>

      {/* =============================================================
          3. 4 KARTU INFORMASI UTAMA LAPORAN PENJUALAN (KETENTUAN 7)
          ============================================================= */}
      <div className="report-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        {/* 1. Total Pendapatan (Hanya Pesanan Selesai) */}
        <div className="report-stat-card primary-gradient">
          <div className="report-stat-icon-wrap" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
            <DollarSign size={22} />
          </div>
          <div>
            <div className="report-stat-label">Total Pendapatan</div>
            <div className="report-stat-val" style={{ color: '#2E7D32' }}>
              {formatRupiah(stats.totalRevenue)}
            </div>
            <div className="report-stat-sub">
              Dari {stats.completed} pesanan selesai
            </div>
          </div>
        </div>

        {/* 2. Total Pesanan */}
        <div className="report-stat-card">
          <div className="report-stat-icon-wrap" style={{ background: '#FFF3E0', color: '#E65100' }}>
            <ShoppingBag size={22} />
          </div>
          <div>
            <div className="report-stat-label">Total Pesanan</div>
            <div className="report-stat-val" style={{ color: '#E65100' }}>
              {stats.totalOrders} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Transaksi</span>
            </div>
            <div className="report-stat-sub">
              Seluruh transaksi pada periode ini
            </div>
          </div>
        </div>

        {/* 3. Pesanan Selesai */}
        <div className="report-stat-card">
          <div className="report-stat-icon-wrap" style={{ background: '#E8F5E9', color: '#388E3C' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="report-stat-label">Pesanan Selesai</div>
            <div className="report-stat-val" style={{ color: '#388E3C' }}>
              {stats.completed} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Pesanan</span>
            </div>
            <div className="report-stat-sub">
              Diterima pembeli dengan sukses
            </div>
          </div>
        </div>

        {/* 4. Produk Terjual (Dari Pesanan Selesai) */}
        <div className="report-stat-card">
          <div className="report-stat-icon-wrap" style={{ background: '#E1F5FE', color: '#0288D1' }}>
            <Package size={22} />
          </div>
          <div>
            <div className="report-stat-label">Produk Terjual</div>
            <div className="report-stat-val" style={{ color: '#0288D1' }}>
              {stats.totalUnitsSold} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Bungkus</span>
            </div>
            <div className="report-stat-sub">
              Total unit dari pesanan selesai
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Status Sederhana (Sinkronisasi 5 Status Terpisah) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px',
        background: '#FAF8F5',
        border: '1px solid #ECE7E1',
        borderRadius: '12px',
        padding: '12px 18px',
        marginBottom: '20px'
      }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#666', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>Ringkasan Status Periode:</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { id: 'Menunggu Konfirmasi', label: 'Menunggu Konfirmasi', count: stats.pending, bg: '#FFF8E1', color: '#B78103', border: '#FFE082', icon: '⏳' },
            { id: 'Sedang Diproses', label: 'Sedang Diproses', count: stats.processing, bg: '#E3F2FD', color: '#1565C0', border: '#90CAF9', icon: '⚙️' },
            { id: 'Pesanan Dikirim', label: 'Pesanan Dikirim', count: stats.shipped, bg: '#EDE7F6', color: '#512DA8', border: '#D1C4E9', icon: '🚚' },
            { id: 'Pesanan Selesai', label: 'Pesanan Selesai', count: stats.completed, bg: '#E8F5E9', color: '#2E7D32', border: '#A5D6A7', icon: '✅' },
            { id: 'Pesanan Dibatalkan', label: 'Pesanan Dibatalkan', count: stats.cancelled, bg: '#FFEBEE', color: '#C62828', border: '#FFCDD2', icon: '❌' }
          ].map((item) => {
            const isFilterActive = tableStatusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTableStatusFilter(isFilterActive ? 'semua' : item.id)}
                title={`Klik untuk memfilter tabel pesanan: ${item.label}`}
                style={{
                  background: isFilterActive ? item.color : item.bg,
                  color: isFilterActive ? '#FFF' : item.color,
                  border: `1px solid ${item.border}`,
                  padding: '5px 12px',
                  borderRadius: '20px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{item.icon} {item.label}:</span>
                <strong style={{
                  background: isFilterActive ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.06)',
                  padding: '1px 6px',
                  borderRadius: '10px'
                }}>
                  {item.count}
                </strong>
              </button>
            );
          })}
        </div>
      </div>

      {/* =============================================================
          4. GRAFIK PENJUALAN HARIAN (KETENTUAN 4)
          ============================================================= */}
      <div className="report-chart-card">
        <div className="report-chart-header">
          <div>
            <span className="report-card-title">Grafik Perkembangan Penjualan Harian</span>
            <div className="report-card-subtitle">
              Pendapatan (Rp) dan frekuensi pesanan per hari dalam periode terpilih.
            </div>
          </div>

          {/* Indikator Legenda */}
          <div className="report-chart-legend">
            <span className="legend-item">
              <span className="legend-color-box" style={{ background: 'var(--snak-red)' }} />
              <span>Pendapatan Harian</span>
            </span>
            <span className="legend-item">
              <span className="legend-color-box" style={{ background: 'var(--snak-orange)' }} />
              <span>Jumlah Pesanan</span>
            </span>
          </div>
        </div>

        {/* Area Grafik Bar SVG */}
        <div className="report-chart-body">
          {chartData.list.length === 0 || stats.totalOrders === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: '#888' }}>
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📊</div>
              <strong>Belum Ada Transaksi Pada Periode Ini</strong>
              <p style={{ fontSize: '0.82rem', color: '#999', margin: '4px 0 0' }}>
                Silakan pilih periode waktu lain atau lakukan pesanan baru untuk melihat grafik.
              </p>
            </div>
          ) : (
            <div className="report-chart-bars-wrap">
              {chartData.list.map((day) => {
                const heightPercent = chartData.maxRevenue > 0 
                  ? Math.max(6, Math.round((day.revenue / chartData.maxRevenue) * 100)) 
                  : 6;

                return (
                  <div key={day.dateKey} className="chart-bar-col" title={`${day.displayLabel}: ${formatRupiah(day.revenue)} (${day.ordersCount} pesanan)`}>
                    {/* Nilai / Badge Atas Bar */}
                    <div className="chart-bar-top-tag">
                      {day.ordersCount > 0 && (
                        <span className="chart-orders-badge">
                          {day.ordersCount} psn
                        </span>
                      )}
                    </div>

                    {/* Tiang Bar */}
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill"
                        style={{
                          height: `${heightPercent}%`,
                          background: day.revenue > 0 
                            ? 'linear-gradient(180deg, var(--snak-red) 0%, var(--snak-orange) 100%)' 
                            : '#E5E0D8'
                        }}
                      >
                        {day.revenue > 0 && (
                          <span className="chart-bar-revenue-tooltip">
                            {formatRupiah(day.revenue)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Label Tanggal Bawah */}
                    <span className="chart-bar-label">{day.displayLabel}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ringkasan Perbandingan & Performa Bisnis */}
        <div className="report-chart-insights">
          <div className="insight-item">
            <span className="insight-label">Rata-rata Nilai Pesanan (AOV)</span>
            <strong className="insight-val">{formatRupiah(stats.aov)}</strong>
          </div>
          <div className="insight-item">
            <span className="insight-label">Rata-rata Pendapatan / Hari Aktif</span>
            <strong className="insight-val">
              {formatRupiah(
                chartData.list.filter((d) => d.revenue > 0).length > 0
                  ? Math.round(stats.totalRevenue / chartData.list.filter((d) => d.revenue > 0).length)
                  : 0
              )}
            </strong>
          </div>
          {chartData.peakDay && (
            <div className="insight-item">
              <span className="insight-label">Penjualan Harian Tertinggi</span>
              <strong className="insight-val" style={{ color: 'var(--snak-red)' }}>
                {chartData.peakDay.displayLabel} ({formatRupiah(chartData.peakDay.revenue)})
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* =============================================================
          5. LAPORAN PRODUK TERLARIS (KETENTUAN 6)
          ============================================================= */}
      <div className="report-table-card" style={{ marginBottom: '24px' }}>
        <div className="report-card-header">
          <div>
            <span className="report-card-title">
              <Award size={20} color="var(--snak-orange)" />
              <span>Peringkat Produk Camilan Terlaris</span>
            </span>
            <div className="report-card-subtitle">
              Urutan produk dengan volume penjualan terbanyak pada periode {periodRange.label}.
            </div>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#666', background: '#F5F2EC', padding: '4px 10px', borderRadius: '12px', fontWeight: 700 }}>
            {topProducts.length} Produk Terjual
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="admin-data-table">
            <thead>
              <tr>
                <th style={{ width: '80px', textAlign: 'center' }}>Peringkat</th>
                <th>Nama Produk Camilan</th>
                <th>Kategori</th>
                <th style={{ textAlign: 'center' }}>Jumlah Terjual</th>
                <th style={{ textAlign: 'right' }}>Total Pendapatan Produk</th>
                <th style={{ width: '160px' }}>Kontribusi Penjualan</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#888' }}>
                    Belum ada produk yang terjual pada periode ini.
                  </td>
                </tr>
              ) : (
                topProducts.map((prod) => {
                  let medal = null;
                  if (prod.rank === 1) medal = '🥇 #1';
                  else if (prod.rank === 2) medal = '🥈 #2';
                  else if (prod.rank === 3) medal = '🥉 #3';
                  else medal = `#${prod.rank}`;

                  return (
                    <tr key={prod.name}>
                      <td style={{ textAlign: 'center' }}>
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: '0.85rem',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            background: prod.rank === 1 ? '#FFF8E1' : prod.rank === 2 ? '#F5F5F5' : prod.rank === 3 ? '#EFEBE9' : '#FAFAFA',
                            color: prod.rank === 1 ? '#F57F17' : prod.rank === 2 ? '#616161' : prod.rank === 3 ? '#8D6E63' : '#777',
                            border: '1px solid #E0E0E0'
                          }}
                        >
                          {medal}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <ProductImage
                            src={prod.image}
                            alt={prod.name}
                            category={prod.category}
                            style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--snak-cream-border)' }}
                          />
                          <div>
                            <strong style={{ color: 'var(--snak-text-dark)', fontSize: '0.92rem', display: 'block' }}>
                              {prod.name}
                            </strong>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.78rem', background: '#F7F4EE', padding: '3px 8px', borderRadius: '4px', color: '#666', fontWeight: 700, textTransform: 'capitalize' }}>
                          {prod.category}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <strong style={{ fontSize: '1rem', color: 'var(--snak-orange)' }}>
                          {prod.qtySold}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: '#888', marginLeft: '4px' }}>bungkus</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <strong style={{ color: 'var(--snak-red)', fontSize: '0.95rem' }}>
                          {formatRupiah(prod.revenue)}
                        </strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ flex: 1, height: '8px', background: '#ECE7E1', borderRadius: '4px', overflow: 'hidden' }}>
                            <div
                              style={{
                                width: `${prod.contributionPercent}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, var(--snak-orange), var(--snak-red))',
                                borderRadius: '4px'
                              }}
                            />
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#555', minWidth: '32px' }}>
                            {prod.contributionPercent}%
                          </span>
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

      {/* =============================================================
          6. TABEL LAPORAN RINCIAN PESANAN (KETENTUAN 5)
          ============================================================= */}
      <div className="report-table-card">
        <div className="report-card-header">
          <div>
            <span className="report-card-title">Tabel Rincian Pesanan Pelanggan</span>
            <div className="report-card-subtitle">
              Daftar seluruh transaksi pemesanan pada periode {periodRange.label}.
            </div>
          </div>

          <div style={{ fontSize: '0.85rem', color: '#666' }}>
            Menampilkan <strong>{filteredTableOrders.length}</strong> dari <strong>{filteredOrdersByPeriod.length}</strong> pesanan
          </div>
        </div>

        {/* Toolbar Pencarian & Filter Status Tabel */}
        <div className="report-table-toolbar">
          <div className="report-search-input-wrap">
            <Search size={16} className="report-search-icon" />
            <input
              type="text"
              placeholder="Cari No. Pesanan, Nama, WhatsApp, atau Camilan..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="report-search-field"
            />
            {tableSearch && (
              <button
                type="button"
                className="report-clear-btn"
                onClick={() => setTableSearch('')}
              >
                ×
              </button>
            )}
          </div>

          <div className="report-filter-select-wrap">
            <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#666' }}>Filter Status:</label>
            <select
              value={tableStatusFilter}
              onChange={(e) => setTableStatusFilter(e.target.value)}
              className="report-status-select"
            >
              <option value="semua">Semua Status Pesanan</option>
              <option value="Menunggu Konfirmasi">⏳ Menunggu Konfirmasi</option>
              <option value="Sedang Diproses">⚙️ Sedang Diproses</option>
              <option value="Pesanan Dikirim">🚚 Pesanan Dikirim</option>
              <option value="Pesanan Selesai">✅ Pesanan Selesai</option>
              <option value="Pesanan Dibatalkan">❌ Pesanan Dibatalkan</option>
            </select>
          </div>
        </div>

        {/* Tabel Data Pesanan */}
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>No. Pesanan & Waktu</th>
                <th>Nama Pelanggan & WA</th>
                <th>Produk yang Dipesan</th>
                <th style={{ textAlign: 'center' }}>Jumlah</th>
                <th style={{ textAlign: 'center' }}>Total Berat</th>
                <th style={{ textAlign: 'right' }}>Total Bayar</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredTableOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#888' }}>
                    {tableSearch || tableStatusFilter !== 'semua'
                      ? 'Tidak ditemukan pesanan yang sesuai dengan kriteria pencarian / filter status.'
                      : 'Belum ada transaksi pesanan pada periode ini.'}
                  </td>
                </tr>
              ) : (
                filteredTableOrders.map((order) => {
                  const normStatus = normalizeOrderStatus(order.status);
                  const statusMeta = ORDER_STATUS_MAP[normStatus] || ORDER_STATUS_MAP['Menunggu Konfirmasi'];
                  const totalQty = (order.items || []).reduce((acc, cur) => acc + (Number(cur.quantity) || 1), 0);
                  const totalWeightGrams = calculateTotalWeightInGrams(order.items || []);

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
                        <a
                          href={`https://wa.me/${(order.customerPhone || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.78rem', color: 'var(--snak-wa-dark)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'underline' }}
                        >
                          <Phone size={12} /> {maskPhoneNumber(order.customerPhone)}
                        </a>
                        {order.customerAddress && (
                          <div style={{ fontSize: '0.72rem', color: '#666', marginTop: '3px' }}>
                            📍 {maskAddressToInitials(order.customerAddress)}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          {order.items?.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '0.8rem' }}>
                              • <strong>{item.name}</strong> ({item.size}) × {item.quantity}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--snak-text-dark)' }}>
                          {totalQty}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#777', display: 'block' }}>bungkus</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#555', background: '#F8F6F2', padding: '3px 8px', borderRadius: '4px' }}>
                          {formatWeightDisplay(totalWeightGrams)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <strong style={{ color: 'var(--snak-red)', fontSize: '0.95rem', display: 'block' }}>
                          {formatRupiah(order.grandTotal)}
                        </strong>
                        <span style={{ fontSize: '0.72rem', color: '#888' }}>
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
                            padding: '4px 10px',
                            borderRadius: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedOrderModal(order)}
                          title="Lihat Rincian Lengkap Pesanan"
                          style={{ fontSize: '0.75rem', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Eye size={13} /> Detail
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ringkasan Mutasi Stok Terbaru (Sinkron dengan Riwayat Stok: KELUAR / PENGEMBALIAN / PENYESUAIAN) */}
      <div className="report-table-card" style={{ marginTop: '20px' }}>
        <div className="report-card-header">
          <div>
            <span className="report-card-title">Mutasi Stok Terbaru ({stockLogs.length})</span>
            <div className="report-card-subtitle">
              Log mutasi stok otomatis dari konfirmasi/pembatalan pesanan dan penyesuaian admin.
            </div>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Tipe</th>
                <th>Produk</th>
                <th>No. Pesanan</th>
                <th>Perubahan</th>
              </tr>
            </thead>
            <tbody>
              {stockLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px 16px', color: '#888' }}>
                    Belum ada catatan mutasi stok.
                  </td>
                </tr>
              ) : (
                stockLogs.slice(0, 10).map((log) => {
                  const normType = normalizeStockLogType(log.type);
                  const meta = STOCK_LOG_TYPE_META[normType] || STOCK_LOG_TYPE_META.PENYESUAIAN;
                  return (
                    <tr key={log.id}>
                      <td style={{ fontSize: '0.78rem', color: '#666' }}>
                        {log.timestamp ? formatOrderDate(log.timestamp) : '-'}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          color: meta.color,
                          background: meta.background,
                          border: `1px solid ${meta.borderColor}`
                        }}>
                          {normType}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.84rem' }}>
                        <strong>{log.productName}</strong> ({log.size})
                      </td>
                      <td style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--snak-red)' }}>
                        {log.orderNumber || '-'}
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>
                        {log.stockBefore} → <strong>{log.stockAfter}</strong> bks
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =============================================================
          7. MODAL DETAIL PESANAN LENGKAP
          ============================================================= */}
      {selectedOrderModal && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedOrderModal(null)}>
          <div className="admin-modal-dialog" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <div>
                <strong style={{ fontSize: '1.1rem', color: 'var(--snak-red)' }}>
                  Rincian Pesanan #{selectedOrderModal.orderNumber}
                </strong>
                <div style={{ fontSize: '0.78rem', color: '#777' }}>
                  Waktu Pemesanan: {selectedOrderModal.createdAt ? formatOrderDate(selectedOrderModal.createdAt) : '-'}
                </div>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedOrderModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="admin-modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Status Pesanan */}
              {(() => {
                const modalNormStatus = normalizeOrderStatus(selectedOrderModal.status);
                const modalStatusMeta = ORDER_STATUS_MAP[modalNormStatus] || ORDER_STATUS_MAP['Menunggu Konfirmasi'];
                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FDFBF7', padding: '10px 14px', borderRadius: '8px', border: '1px solid #ECE7E1' }}>
                    <span style={{ fontSize: '0.85rem', color: '#666', fontWeight: 600 }}>Status Saat Ini:</span>
                    <span
                      style={{
                        background: modalStatusMeta.background,
                        color: modalStatusMeta.color,
                        fontWeight: 800,
                        fontSize: '0.85rem',
                        padding: '4px 12px',
                        borderRadius: '16px',
                        border: `1px solid ${modalStatusMeta.borderColor}`
                      }}
                    >
                      {modalStatusMeta.label}
                    </span>
                  </div>
                );
              })()}

              {/* Data Pemesan */}
              <div style={{ background: '#FFF', padding: '12px 14px', borderRadius: '8px', border: '1px solid #EAE6DF' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--snak-orange)', marginBottom: '8px', textTransform: 'uppercase' }}>
                  Informasi Pelanggan
                </div>
                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div>Nama: <strong>{selectedOrderModal.customerName}</strong></div>
                  <div>
                    WhatsApp:{' '}
                    <strong>{maskPhoneNumber(selectedOrderModal.customerPhone)}</strong>
                    <a
                      href={`https://wa.me/${(selectedOrderModal.customerPhone || '').replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '0.74rem', color: 'var(--snak-wa-dark)', marginLeft: '8px', textDecoration: 'underline' }}
                    >
                      (Buka Chat WA)
                    </a>
                  </div>
                  {selectedOrderModal.customerAddress && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', flexWrap: 'wrap' }}>
                      <span>Alamat:</span>
                      <strong>
                        {modalAddressRevealed 
                          ? selectedOrderModal.customerAddress 
                          : maskAddressToInitials(selectedOrderModal.customerAddress)}
                      </strong>
                      <button
                        type="button"
                        onClick={() => setModalAddressRevealed((v) => !v)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--snak-orange)',
                          fontSize: '0.72rem',
                          cursor: 'pointer',
                          padding: 0,
                          textDecoration: 'underline',
                          fontWeight: 700
                        }}
                      >
                        {modalAddressRevealed ? '🙈 Sembunyikan' : '👁️ Lihat Alamat Lengkap'}
                      </button>
                    </div>
                  )}
                  {selectedOrderModal.notes && (
                    <div style={{ color: '#E65100', fontStyle: 'italic', marginTop: '2px' }}>
                      Catatan: "{selectedOrderModal.notes}"
                    </div>
                  )}
                </div>
              </div>

              {/* Rincian Produk dengan Foto Asli */}
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--snak-text-dark)', marginBottom: '8px', textTransform: 'uppercase' }}>
                  Daftar Produk yang Dipesan ({selectedOrderModal.items?.length || 0} Item)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedOrderModal.items?.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#FAFAF8', borderRadius: '6px', border: '1px solid #EEE' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ProductImage
                          src={item.image || resolveOrderItemImage(item)}
                          alt={item.name}
                          category={item.product?.category}
                          style={{ width: '42px', height: '42px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #ECE7E1' }}
                        />
                        <div>
                          <strong style={{ fontSize: '0.88rem' }}>{item.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#666' }}>
                            Ukuran: {item.size} {item.variant ? `• Rasa: ${item.variant}` : ''}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: '#888' }}>
                            {item.quantity} bungkus × {formatRupiah(item.price)}
                          </div>
                        </div>
                      </div>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--snak-red)' }}>
                        {formatRupiah(item.total || item.price * item.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rincian Pembayaran */}
              <div style={{ borderTop: '1px dashed #DDD', paddingTop: '12px', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal Produk:</span>
                  <span>{formatRupiah(selectedOrderModal.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Ongkos Kirim:</span>
                  <span style={{ color: (selectedOrderModal.shippingCost || 0) === 0 ? 'var(--snak-green-ready, #16A34A)' : 'inherit', fontWeight: (selectedOrderModal.shippingCost || 0) === 0 ? 600 : 400 }}>
                    {(selectedOrderModal.shippingCost || 0) === 0 ? 'GRATIS (Rp 0)' : formatRupiah(selectedOrderModal.shippingCost)}
                  </span>
                </div>
                {selectedOrderModal.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E7D32' }}>
                    <span>Diskon Voucher:</span>
                    <span>-{formatRupiah(selectedOrderModal.discount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Berat:</span>
                  <strong>{formatWeightDisplay(calculateTotalWeightInGrams(selectedOrderModal.items || []))}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #DDD', paddingTop: '8px', marginTop: '4px' }}>
                  <span style={{ fontWeight: 800, fontSize: '1rem' }}>Total Pembayaran:</span>
                  <strong style={{ color: 'var(--snak-red)', fontSize: '1.2rem' }}>
                    {formatRupiah(selectedOrderModal.grandTotal)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="admin-modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <a
                href={buildAdminAutoReplyWhatsAppUrl(selectedOrderModal)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  background: '#128C7E',
                  color: '#FFFFFF',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  padding: '6px 12px',
                  borderRadius: '6px'
                }}
                title="Kirim Pesan Balasan Resmi & Minta Share Location ke WhatsApp Pelanggan"
              >
                <MessageSquare size={14} /> Balas & Minta Shareloc
              </a>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedOrderModal(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =============================================================
          8. STRUKTUR CETAK KHUSUS DOKUMEN CETAK / PDF (KETENTUAN 7)
          Hanya terlihat saat window.print() dijalankan
          ============================================================= */}
      <div id="snakin-printable-report" className="print-report-only">
        <div style={{ textAlign: 'center', borderBottom: '2px solid #222', paddingBottom: '14px', marginBottom: '18px' }}>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#D32F2F', fontWeight: 900, letterSpacing: '1px' }}>
            SNACK.IN
          </h1>
          <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>
            Spesialis Camilan Kiloan Renyah & Gurih • WhatsApp: 085840043843
          </p>
          <h2 style={{ margin: '8px 0 2px', fontSize: '18px', fontWeight: 800, textTransform: 'uppercase' }}>
            LAPORAN PENJUALAN RESMI
          </h2>
          <div style={{ fontSize: '12px', color: '#444' }}>
            Periode: <strong>{periodRange.label}</strong> • Tanggal Cetak: <strong>{new Date().toLocaleString('id-ID')} WIB</strong>
          </div>
        </div>

        {/* Ringkasan Cetak */}
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '14px', margin: '0 0 6px', textTransform: 'uppercase', borderBottom: '1px solid #DDD', paddingBottom: '4px' }}>
            I. Ringkasan Eksekutif
          </h3>
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse', marginBottom: '12px' }}>
            <tbody>
              <tr>
                <td style={{ padding: '6px 8px', border: '1px solid #DDD' }}>Total Pendapatan: <strong>{formatRupiah(stats.totalRevenue)}</strong></td>
                <td style={{ padding: '6px 8px', border: '1px solid #DDD' }}>Total Pesanan: <strong>{stats.totalOrders} Pesanan</strong></td>
                <td style={{ padding: '6px 8px', border: '1px solid #DDD' }}>Pesanan Selesai: <strong>{stats.completed} Pesanan</strong></td>
                <td style={{ padding: '6px 8px', border: '1px solid #DDD' }}>Produk Terjual: <strong>{stats.totalUnitsSold} Bungkus</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Produk Terlaris Cetak */}
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '14px', margin: '0 0 6px', textTransform: 'uppercase', borderBottom: '1px solid #DDD', paddingBottom: '4px' }}>
            II. Produk Camilan Terlaris
          </h3>
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F2F2F2' }}>
                <th style={{ border: '1px solid #CCC', padding: '5px', textAlign: 'center' }}>Rank</th>
                <th style={{ border: '1px solid #CCC', padding: '5px', textAlign: 'left' }}>Nama Produk</th>
                <th style={{ border: '1px solid #CCC', padding: '5px', textAlign: 'left' }}>Kategori</th>
                <th style={{ border: '1px solid #CCC', padding: '5px', textAlign: 'center' }}>Terjual</th>
                <th style={{ border: '1px solid #CCC', padding: '5px', textAlign: 'right' }}>Total Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.slice(0, 10).map((p) => (
                <tr key={p.name}>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'center' }}>#{p.rank}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>{p.name}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>{p.category}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'center' }}>{p.qtySold} bungkus</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'right' }}>{formatRupiah(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tabel Transaksi Cetak */}
        <div>
          <h3 style={{ fontSize: '14px', margin: '0 0 6px', textTransform: 'uppercase', borderBottom: '1px solid #DDD', paddingBottom: '4px' }}>
            III. Rincian Seluruh Transaksi ({filteredOrdersByPeriod.length} Pesanan)
          </h3>
          <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F2F2F2' }}>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'left' }}>No. Pesanan</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'left' }}>Waktu</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'left' }}>Pelanggan</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'left' }}>Item Camilan</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'center' }}>Berat</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'right' }}>Total</th>
                <th style={{ border: '1px solid #CCC', padding: '4px', textAlign: 'center' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrdersByPeriod.map((o) => (
                <tr key={o.orderNumber}>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>{o.orderNumber}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString('id-ID') : '-'}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>
                    {o.customerName} ({maskPhoneNumber(o.customerPhone)})
                    <br />
                    <span style={{ color: '#666', fontSize: '9px' }}>Alamat: {maskAddressToInitials(o.customerAddress)}</span>
                  </td>
                  <td style={{ border: '1px solid #DDD', padding: '4px' }}>
                    {(o.items || []).map((i) => `${i.name} (${i.size}) x${i.quantity}`).join(', ')}
                  </td>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'center' }}>
                    {formatWeightDisplay(calculateTotalWeightInGrams(o.items || []))}
                  </td>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'right' }}>{formatRupiah(o.grandTotal)}</td>
                  <td style={{ border: '1px solid #DDD', padding: '4px', textAlign: 'center' }}>{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '24px', textAlign: 'right', fontSize: '11px', color: '#666' }}>
          Dicetak secara otomatis oleh Panel Admin Snack.in • Dokumen Sah Administrasi Toko
        </div>
      </div>
    </div>
  );
};

export default SalesReportTab;
