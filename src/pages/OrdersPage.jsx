import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Clock, 
  Package, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Copy, 
  Phone, 
  ArrowRight, 
  MapPin, 
  RefreshCw,
  ExternalLink,
  Info
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { 
  getAllOrders, 
  getCustomerOrders, 
  formatOrderDate, 
  ORDER_STATUS_MAP,
  normalizeOrderStatus,
  maskPhoneNumber,
  maskAddressToInitials,
  resolveOrderItemImage,
  buildCustomerOrderInquiryWhatsAppUrl 
} from '../services/orderService';
import { formatRupiah, STORE_INFO } from '../data/productsData';
import { calculateTotalWeightInGrams, isOverWeightLimit } from '../utils/weightHelper';
import WeightPreparationNotice from '../components/WeightPreparationNotice';
import ProductImage from '../components/ProductImage';
import '../styles/orders.css';

const FILTER_TABS = [
  { id: 'semua', label: 'Semua Pesanan' },
  { id: 'Menunggu Konfirmasi', label: 'Menunggu Konfirmasi' },
  { id: 'Sedang Diproses', label: 'Sedang Diproses' },
  { id: 'Pesanan Dikirim', label: 'Pesanan Dikirim' },
  { id: 'Pesanan Selesai', label: 'Pesanan Selesai' },
  { id: 'Pesanan Dibatalkan', label: 'Pesanan Dibatalkan' }
];

const OrdersPage = () => {
  const { addToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeStatusFilter, setActiveStatusFilter] = useState('semua');
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [copiedOrder, setCopiedOrder] = useState('');

  // Muat data riwayat pesanan pelanggan (async via RPC track_customer_orders)
  const loadOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const data = await getCustomerOrders(searchQuery);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading customer orders:', err);
    } finally {
      setIsLoadingOrders(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Dengarkan event sinkronisasi status pesanan dari Admin secara realtime
  useEffect(() => {
    const handleOrdersUpdated = () => {
      loadOrders();
    };

    window.addEventListener('snakin_orders_updated', handleOrdersUpdated);
    window.addEventListener('storage', handleOrdersUpdated);
    return () => {
      window.removeEventListener('snakin_orders_updated', handleOrdersUpdated);
      window.removeEventListener('storage', handleOrdersUpdated);
    };
  }, [loadOrders]);

  // Salin nomor pesanan ke clipboard
  const handleCopyOrderNumber = (orderNumber) => {
    navigator.clipboard.writeText(orderNumber);
    setCopiedOrder(orderNumber);
    addToast(`Nomor pesanan ${orderNumber} berhasil disalin!`, 'info');
    setTimeout(() => setCopiedOrder(''), 2500);
  };

  // Filter berdasarkan status tab resmi
  const filteredOrders = useMemo(() => {
    if (activeStatusFilter === 'semua') {
      return orders;
    }
    return orders.filter((o) => {
      const norm = normalizeOrderStatus(o.status);
      return norm === activeStatusFilter;
    });
  }, [orders, activeStatusFilter]);

  // Hitung jumlah per status untuk badge filter tab
  const statusCounts = useMemo(() => {
    const counts = { semua: orders.length };
    orders.forEach((o) => {
      const s = normalizeOrderStatus(o.status);
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }, [orders]);

  // Render ikon status sesuai 5 status resmi Snack.in
  const renderStatusIcon = (status) => {
    const norm = normalizeOrderStatus(status);
    switch (norm) {
      case 'Sedang Diproses':
        return <Package size={14} />;
      case 'Pesanan Dikirim':
        return <Truck size={14} />;
      case 'Pesanan Selesai':
        return <CheckCircle2 size={14} />;
      case 'Pesanan Dibatalkan':
        return <XCircle size={14} />;
      case 'Menunggu Konfirmasi':
      default:
        return <Clock size={14} />;
    }
  };

  return (
    <div className="container orders-page-wrap">
      {/* Header Halaman Pesanan */}
      <div className="orders-page-header">
        <div className="orders-page-title-row">
          <div className="orders-page-title">
            <ShoppingBag size={28} color="var(--snak-red)" />
            <span>Riwayat Pesanan Camilan</span>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={loadOrders}
            title="Muat ulang status pesanan terbaru"
          >
            <RefreshCw size={14} /> Segarkan Status
          </button>
        </div>

        <p className="orders-page-subtitle">
          Pantau status pemrosesan pesanan camilan Anda yang dibuat melalui website dan terhubung langsung ke WhatsApp Admin Snack.in.
        </p>
      </div>

      {/* Toolbar Pencarian & Filter Status */}
      <div className="orders-toolbar-card">
        {/* Input Pencarian Pesanan */}
        <div className="orders-search-box">
          <input
            type="text"
            className="orders-search-input"
            placeholder="Masukkan No. Pesanan lengkap (SNK-...) atau No. WhatsApp lengkap..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Cari riwayat pesanan"
          />
          <Search size={18} className="orders-search-icon" />
        </div>

        {/* Tab Filter Status */}
        <div className="orders-filter-tabs">
          {FILTER_TABS.map((tab) => {
            const count = statusCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                className={`orders-filter-tab ${activeStatusFilter === tab.id ? 'active' : ''}`}
                onClick={() => setActiveStatusFilter(tab.id)}
              >
                <span>{tab.label}</span>
                {count > 0 && <span className="orders-filter-badge">{count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Kartu Riwayat Pesanan */}
      {isLoadingOrders && orders.length === 0 ? (
        <div className="orders-empty-card">
          <div className="orders-empty-icon">⏳</div>
          <h3 className="orders-empty-title">Memuat Status Pesanan...</h3>
          <p className="orders-empty-desc">Sedang mengambil status pesanan terbaru Anda.</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="orders-empty-card">
          <div className="orders-empty-icon">📦</div>
          <h3 className="orders-empty-title">
            {searchQuery
              ? 'Pesanan Tidak Ditemukan'
              : 'Belum Ada Pesanan yang Tersimpan'}
          </h3>
          <p className="orders-empty-desc">
            {searchQuery
              ? `Tidak ditemukan pesanan dengan kata kunci "${searchQuery}". Pastikan nomor pesanan atau nomor WhatsApp yang dimasukkan sudah benar.`
              : 'Anda belum memiliki riwayat pesanan camilan di perangkat ini. Lakukan pemesanan camilan renyah kiloan favorit Anda sekarang!'}
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {searchQuery && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSearchQuery('')}
              >
                Hapus Pencarian
              </button>
            )}
            <Link to="/katalog" className="btn btn-primary btn-lg">
              <span>Mulai Belanja Camilan</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="orders-list-grid">
          {filteredOrders.map((order) => {
            const normStatus = normalizeOrderStatus(order.status);
            const statusMeta = ORDER_STATUS_MAP[normStatus] || ORDER_STATUS_MAP['Menunggu Konfirmasi'];
            const totalWeight = calculateTotalWeightInGrams(order.items || []);
            const isOverOneKg = isOverWeightLimit(totalWeight);
            const inquiryWaUrl = buildCustomerOrderInquiryWhatsAppUrl(order);

            return (
              <article key={order.orderNumber} className="order-history-card">
                {/* Header Kartu Pesanan */}
                <div className="order-card-header">
                  <div className="order-card-meta">
                    <span className="order-number-tag">#{order.orderNumber}</span>
                    <button
                      type="button"
                      className="order-copy-btn"
                      onClick={() => handleCopyOrderNumber(order.orderNumber)}
                      title="Salin nomor pesanan"
                    >
                      <Copy size={12} />
                      <span>{copiedOrder === order.orderNumber ? 'Tersalin' : 'Salin ID'}</span>
                    </button>
                    <span style={{ color: '#DDD' }}>•</span>
                    <span className="order-date-text">
                      {order.createdAt ? formatOrderDate(order.createdAt) : '-'}
                    </span>
                  </div>

                  {/* Badge Status Pesanan */}
                  <div>
                    <span
                      className="order-status-pill"
                      style={{
                        background: statusMeta.background,
                        color: statusMeta.color,
                        border: `1px solid ${statusMeta.borderColor}`
                      }}
                    >
                      {renderStatusIcon(normStatus)}
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>
                </div>

                {/* Body Kartu: Kolom Kiri Rincian Item, Kolom Kanan Info Pemesan */}
                <div className="order-card-body">
                  {/* Kolom Kiri: Daftar Produk yang Dipesan */}
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--snak-text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Rincian Produk Camilan ({order.items?.length || 0} Item)
                    </div>

                    <div className="order-items-list">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="order-item-row">
                          <div className="order-item-info">
                            <ProductImage
                              src={item.image || resolveOrderItemImage(item)}
                              alt={item.name}
                              category={item.product?.category}
                              style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--snak-cream-border)' }}
                            />
                            <div>
                              <div className="order-item-name">{item.name}</div>
                              <div className="order-item-variant">
                                Ukuran: <strong>{item.size}</strong>
                                {item.variant && item.variant !== 'Original' && ` • Rasa: ${item.variant}`}
                              </div>
                              <div className="order-item-qty">
                                {item.quantity} bungkus × {formatRupiah(item.price)}
                              </div>
                            </div>
                          </div>

                          <div className="order-item-total">
                            {formatRupiah(item.total || item.price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Informasi Estimasi Waktu Pesanan > 1 Kg jika ada */}
                    {isOverOneKg && (
                      <div style={{ marginTop: '14px' }}>
                        <WeightPreparationNotice totalWeightInGrams={totalWeight} />
                      </div>
                    )}
                  </div>

                  {/* Kolom Kanan: Data Pelanggan & Rincian Pembayaran */}
                  <div className="order-info-sidebar">
                    <div className="order-info-section-title">Data Pemesan</div>

                    <div className="order-info-line">
                      <span>Nama Pelanggan:</span>
                      <strong>{order.customerName}</strong>
                    </div>

                    <div className="order-info-line">
                      <span>No. WhatsApp:</span>
                      <strong>{maskPhoneNumber(order.customerPhone)}</strong>
                    </div>

                    {order.customerAddress && (
                      <div>
                        <div style={{ fontSize: '0.78rem', color: '#666', marginBottom: '4px' }}>Alamat Pengiriman (Inisial):</div>
                        <div className="order-address-box">
                          📍 {maskAddressToInitials(order.customerAddress)}
                        </div>
                      </div>
                    )}

                    {order.notes && (
                      <div style={{ fontSize: '0.78rem', color: '#B78103', background: '#FFF9E6', padding: '6px 10px', borderRadius: '6px', border: '1px solid #FFE082' }}>
                        Catatan: "{order.notes}"
                      </div>
                    )}

                    <div className="order-info-section-title" style={{ marginTop: '6px' }}>Rincian Tagihan</div>

                    <div className="order-info-line">
                      <span>Subtotal Produk:</span>
                      <span>{formatRupiah(order.subtotal)}</span>
                    </div>

                    <div className="order-info-line">
                      <span>Ongkos Kirim:</span>
                      <span style={{ color: (order.shippingCost || 0) === 0 ? 'var(--snak-green-ready, #16A34A)' : 'inherit', fontWeight: (order.shippingCost || 0) === 0 ? 600 : 400 }}>
                        {(order.shippingCost || 0) === 0 ? 'GRATIS (Rp 0)' : formatRupiah(order.shippingCost)}
                      </span>
                    </div>

                    {order.discount > 0 && (
                      <div className="order-info-line" style={{ color: '#2E7D32' }}>
                        <span>Diskon Voucher:</span>
                        <span>-{formatRupiah(order.discount)}</span>
                      </div>
                    )}

                    <div className="order-info-line">
                      <span>Metode Pembayaran:</span>
                      <strong>{order.paymentMethod || 'QRIS'}</strong>
                    </div>

                    <div className="order-total-highlight">
                      <span className="order-total-highlight-label">Total Keseluruhan:</span>
                      <span className="order-total-highlight-val">
                        {formatRupiah(order.grandTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Kartu Pesanan: Keterangan Status & Tombol Tindakan WhatsApp */}
                <div className="order-card-footer">
                  <div className="order-footer-note">
                    <Info size={14} color="var(--snak-orange)" />
                    <span>{statusMeta.description}</span>
                  </div>

                  <div className="order-actions-wrap">
                    {order.status === 'Menunggu Konfirmasi' && (
                      <a
                        href={`https://wa.me/${STORE_INFO.whatsapp.number}?text=${encodeURIComponent(`Halo Admin Snack.in, saya mau kirim Share Location untuk pesanan *${order.orderNumber}*:`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-order-wa"
                        style={{ background: '#2E7D32', borderColor: '#2E7D32' }}
                        title="Kirimkan Share Location untuk titik pengiriman pesanan ini"
                      >
                        <MapPin size={14} />
                        <span>Kirim Shareloc</span>
                      </a>
                    )}
                    <a
                      href={inquiryWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-order-wa"
                      title="Hubungi Admin Snack.in via WhatsApp untuk konfirmasi pesanan ini"
                    >
                      <Phone size={14} />
                      <span>Hubungi Admin via WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;

