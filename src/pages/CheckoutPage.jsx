import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Phone, 
  QrCode, 
  Banknote, 
  Clock, 
  Copy, 
  ExternalLink,
  AlertCircle,
  ShoppingBag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { STORE_INFO, formatRupiah, isProductActive } from '../data/productsData';
import { createOrder, buildWhatsAppOrderMessage } from '../services/orderService';
import { calculateTotalWeightInGrams, isOverWeightLimit } from '../utils/weightHelper';
import WeightPreparationNotice from '../components/WeightPreparationNotice';
import WhatsAppAutoReplyCard from '../components/WhatsAppAutoReplyCard';
import ProductImage from '../components/ProductImage';
import '../styles/cart.css';

const COURIER_OPTIONS = [
  { id: 'jnt', name: 'J&T Express (Gratis Ongkir)', desc: 'Estimasi 1-2 Hari Kerja', price: 0 },
  { id: 'sicepat', name: 'SiCepat REG (Gratis Ongkir)', desc: 'Estimasi 1-2 Hari Kerja', price: 0 },
  { id: 'jne', name: 'JNE Reguler (Gratis Ongkir)', desc: 'Estimasi 2-3 Hari Kerja', price: 0 },
  { id: 'gosend', name: 'GoSend Instant (Gratis Ongkir)', desc: 'Area Bandung (Maks 3 Jam)', price: 0 }
];

const PAYMENT_OPTIONS = [
  { 
    id: 'qris', 
    name: 'QRIS (Scan Barcode Instan)', 
    desc: 'Scan barcode QRIS via GoPay, OVO, ShopeePay, BCA, Mandiri & Mobile Banking',
    icon: 'QrCode'
  },
  { 
    id: 'cod', 
    name: 'COD (Bayar Tunai di Tempat)', 
    desc: 'Bayar tunai kepada kurir saat pesanan camilan tiba di alamat Anda',
    icon: 'Banknote'
  }
];

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    cartItems,
    selectedSubtotal,
    voucherDiscount,
    appliedVoucher,
    shippingDiscount,
    removeFromCart
  } = useCart();

  const checkoutItems = cartItems.filter((i) => i.selected);
  const hasUnavailableItems = checkoutItems.some((item) => !isProductActive(item.productId || item.product?.id));
  const totalWeightInGrams = calculateTotalWeightInGrams(checkoutItems);
  const isOverOneKg = isOverWeightLimit(totalWeightInGrams);

  // Form states - Nama dan WhatsApp wajib diisi (Ketentuan 1)
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [city, setCity] = useState('Kota Bandung');
  const [postalCode, setPostalCode] = useState('40115');
  const [notes, setNotes] = useState('');

  const [selectedCourier, setSelectedCourier] = useState(COURIER_OPTIONS[0]);
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_OPTIONS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);

  const shippingCost = 0;
  const netShipping = 0;
  const finalTotal = Math.max(0, selectedSubtotal - voucherDiscount);

  // Proses Checkout & Simpan Pesanan (Ketentuan 1, 3, 4, 5, 6, 7)
  const handlePlaceOrder = (e) => {
    e.preventDefault();

    // Validasi ketersediaan produk (cegah produk yang sudah dihapus oleh Admin)
    if (hasUnavailableItems) {
      addToast('Terdapat produk yang sudah tidak tersedia dalam pesanan Anda. Harap kembali ke keranjang untuk menghapusnya.', 'error');
      navigate('/keranjang');
      return;
    }

    // 1. Validasi Nama dan Nomor WhatsApp (Ketentuan 1)
    if (!recipientName.trim()) {
      addToast('Mohon isi Nama Lengkap pemesan terlebih dahulu', 'warning');
      return;
    }

    if (!phone.trim()) {
      addToast('Mohon isi Nomor WhatsApp aktif untuk konfirmasi pemesanan', 'warning');
      return;
    }

    if (!fullAddress.trim() || !city.trim()) {
      addToast('Mohon lengkapi alamat pengiriman camilan Anda', 'warning');
      return;
    }

    if (checkoutItems.length === 0) {
      addToast('Tidak ada camilan yang dipilih untuk checkout', 'error');
      navigate('/keranjang');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      // 3. Sistem menyiapkan proses penyimpanan pesanan melalui backend pada Proses 2
      // Status awal pesanan SELALU "Menunggu Konfirmasi" (Ketentuan 6)
      // Stok TIDAK dikurangi pada tahap ini (Ketentuan 7)
      const orderPayload = {
        customerName: recipientName.trim(),
        customerPhone: phone.trim(),
        customerAddress: `${fullAddress.trim()}, ${city.trim()} ${postalCode ? `(${postalCode})` : ''}`,
        items: checkoutItems.map((item) => ({
          productId: item.product?.id,
          name: item.product.name,
          variant: item.variant,
          size: item.size,
          price: item.price,
          quantity: item.quantity,
          image: item.image || item.product?.mainImage || item.product?.image
        })),
        courier: selectedCourier.name,
        paymentMethod: selectedPayment.name,
        notes: notes.trim(),
        subtotal: selectedSubtotal,
        shippingCost: netShipping,
        discount: voucherDiscount,
        grandTotal: finalTotal
      };

      // 4. Sistem menyimpan ke database & menghasilkan nomor pesanan unik
      const savedOrder = createOrder(orderPayload);

      // Hapus item yang dipesan dari keranjang
      checkoutItems.forEach((item) => {
        removeFromCart(item.cartItemId);
      });

      setIsSubmitting(false);
      setCompletedOrder(savedOrder);

      // 5. Website membuka WhatsApp Business dengan nomor pesanan dan rincian pembelian
      const waUrl = buildWhatsAppOrderMessage(savedOrder);
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      addToast(`Pesanan ${savedOrder.orderNumber} berhasil dibuat dengan status Menunggu Konfirmasi!`, 'success');
    }, 500);
  };

  const handleCopyOrderNumber = () => {
    if (completedOrder?.orderNumber) {
      navigator.clipboard.writeText(completedOrder.orderNumber);
      setCopiedOrderNumber(true);
      addToast('Nomor pesanan berhasil disalin!', 'info');
      setTimeout(() => setCopiedOrderNumber(false), 2000);
    }
  };

  const handleReopenWhatsApp = () => {
    if (completedOrder) {
      const waUrl = buildWhatsAppOrderMessage(completedOrder);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Tampilan Sukses Checkout & Nomor Pesanan (Ketentuan 4, 5, 6, 7)
  if (completedOrder) {
    return (
      <div className="container" style={{ padding: '40px 16px 80px', maxWidth: '780px' }}>
        <div className="snak-card" style={{ padding: '36px 28px', textAlign: 'center' }}>
          <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'var(--snak-cream-soft)', border: '2px solid var(--snak-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={44} color="var(--snak-orange)" />
          </div>

          <h2 style={{ fontSize: '1.7rem', color: 'var(--snak-text-dark)', marginBottom: '8px' }}>
            Pesanan Camilan Berhasil Didaftarkan!
          </h2>
          <p style={{ color: 'var(--snak-text-muted)', marginBottom: '24px' }}>
            Terima kasih, <strong>{completedOrder.customerName}</strong>. Pesanan Anda telah tersimpan dan siap diproses oleh Admin Snack.in.
          </p>

          {/* Kotak Nomor Pesanan & Status Menunggu Konfirmasi */}
          <div style={{ background: '#FFFDF9', border: '2px dashed var(--snak-orange)', borderRadius: '14px', padding: '20px', marginBottom: '24px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid #F0ECE4' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--snak-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Nomor Pesanan Anda:
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                  <strong style={{ fontSize: '1.35rem', color: 'var(--snak-red)', letterSpacing: '0.5px' }}>
                    {completedOrder.orderNumber}
                  </strong>
                  <button
                    type="button"
                    onClick={handleCopyOrderNumber}
                    style={{ background: 'var(--snak-orange-light)', border: 'none', color: 'var(--snak-orange)', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Copy size={13} /> {copiedOrderNumber ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
              </div>

              {/* Status Awal: Menunggu Konfirmasi (Ketentuan 6) */}
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--snak-text-muted)', display: 'block', fontWeight: 600 }}>
                  Status Pesanan Saat Ini:
                </span>
                <span style={{ background: '#FFF3E0', color: '#E65100', border: '1px solid #FFE0B2', fontWeight: 800, fontSize: '0.85rem', padding: '6px 14px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                  <Clock size={15} /> {completedOrder.status}
                </span>
              </div>
            </div>

            {/* Informasi Ketentuan 7 & 8 */}
            <div style={{ background: '#FFF9E6', border: '1px solid #FFE082', borderRadius: '8px', padding: '10px 14px', fontSize: '0.82rem', color: '#B78103', marginBottom: '16px' }}>
              ℹ️ <strong>Catatan Sistem:</strong> Stok camilan <em>belum berkurang</em> pada tahap ini. Stok baru akan berkurang otomatis setelah Admin mengonfirmasi pesanan Anda melalui dashboard.
            </div>

            {/* Informasi Estimasi Waktu Pesanan > 1 Kg */}
            {calculateTotalWeightInGrams(completedOrder.items) > 1000 && (
              <WeightPreparationNotice 
                totalWeightInGrams={calculateTotalWeightInGrams(completedOrder.items)}
                style={{ textAlign: 'left', marginBottom: '16px' }}
              />
            )}

            {/* Rincian Ringkas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Nama Pemesan:</span>
                <strong>{completedOrder.customerName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Nomor WhatsApp:</span>
                <strong>{completedOrder.customerPhone}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Metode Pembayaran:</span>
                <strong>{completedOrder.paymentMethod}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #DDD', paddingTop: '10px', marginTop: '4px' }}>
                <span style={{ fontWeight: 800, fontSize: '1rem' }}>Total Pembayaran:</span>
                <strong style={{ color: 'var(--snak-red)', fontSize: '1.25rem' }}>
                  {formatRupiah(completedOrder.grandTotal)}
                </strong>
              </div>
            </div>
          </div>

          {/* Kartu Pesan Balasan Otomatis WhatsApp Snack.in & Permintaan Share Location */}
          <WhatsAppAutoReplyCard order={completedOrder} />

          {/* Tombol Aksi WhatsApp, Riwayat Pesanan & Beranda */}
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-whatsapp btn-lg"
              onClick={handleReopenWhatsApp}
            >
              <Phone size={19} /> Buka WhatsApp Business dengan Rincian
            </button>
            <Link to="/pesanan" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={18} /> Lihat Riwayat Pesanan
            </Link>
            <Link to="/" className="btn btn-outline btn-lg">
              Kembali Belanja Camilan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 16px', textAlign: 'center' }}>
        <h2>Tidak Ada Camilan yang Dicheckout</h2>
        <p style={{ margin: '12px 0 24px', color: 'var(--snak-text-muted)' }}>
          Silakan pilih camilan di keranjang belanja Anda terlebih dahulu.
        </p>
        <Link to="/keranjang" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke Keranjang
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '70px' }}>
      <div className="cart-page-header">
        <div className="cart-page-title">
          <span>Checkout & Konfirmasi Pesanan WhatsApp</span>
        </div>
        <Link to="/keranjang" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Kembali ke Keranjang
        </Link>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <div className="cart-layout">
          {/* Kolom Kiri: Form Identitas & Rincian Pesanan */}
          <div className="checkout-main-forms">
            {/* 1. Ketentuan 1: Pelanggan mengisi nama dan nomor WhatsApp saat checkout */}
            <div className="snak-card" style={{ padding: '24px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.15rem', color: 'var(--snak-text-dark)', margin: 0 }}>
                  <Phone size={20} color="var(--snak-red)" />
                  Data Pemesan & Nomor WhatsApp
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--snak-red)', fontWeight: 700 }}>* Wajib Diisi</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                    Nama Lengkap Pemesan *
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="Contoh: Budi Santoso"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    required
                  />
                  <span style={{ fontSize: '0.72rem', color: '#777', display: 'block', marginTop: '3px' }}>
                    Nama akan dicantumkan di rincian pesanan
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                    Nomor WhatsApp Aktif *
                  </label>
                  <input
                    type="tel"
                    className="price-input"
                    placeholder="Contoh: 085840043843"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                  <span style={{ fontSize: '0.72rem', color: '#777', display: 'block', marginTop: '3px' }}>
                    Admin akan menghubungi nomor ini untuk konfirmasi pesanan
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                  Alamat Lengkap Pengiriman *
                </label>
                <textarea
                  className="price-input"
                  rows={2}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, patokan lokasi"
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                    Kota / Kabupaten *
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="Contoh: Kota Bandung"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                    Kode Pos
                  </label>
                  <input
                    type="text"
                    className="price-input"
                    placeholder="40115"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 800, marginBottom: '6px', color: 'var(--snak-text-dark)' }}>
                  Catatan Tambahan untuk Admin (Opsional)
                </label>
                <input
                  type="text"
                  className="price-input"
                  placeholder="Contoh: Tolong bungkus daun jeruknya dibanyakin ya min"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* 2. Ketentuan 2: Pelanggan memeriksa produk, ukuran, jumlah, dan total harga */}
            <div className="snak-card" style={{ padding: '24px', marginBottom: '20px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.15rem', marginBottom: '16px', color: 'var(--snak-text-dark)' }}>
                <Truck size={20} color="var(--snak-orange)" />
                Pemeriksaan Rincian Pembelian ({checkoutItems.length} Pilihan Camilan)
              </h3>

              {hasUnavailableItems && (
                <div style={{
                  background: '#FFF1F2',
                  border: '1.5px solid #FCA5A5',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#991B1B',
                  fontSize: '0.84rem'
                }}>
                  <AlertCircle size={18} color="#DC2626" style={{ flexShrink: 0 }} />
                  <span>
                    Terdapat camilan yang <strong>sudah tidak tersedia</strong> (telah dihapus oleh Admin). Harap <Link to="/keranjang" style={{ color: 'var(--snak-red)', fontWeight: 800, textDecoration: 'underline' }}>kembali ke keranjang</Link> untuk menghapus camilan tersebut sebelum menyelesaikan pesanan.
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {checkoutItems.map((item) => {
                  const isAvailable = isProductActive(item.productId || item.product?.id);
                  return (
                    <div
                      key={item.cartItemId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 0',
                        borderBottom: '1px solid #F0ECE4',
                        background: !isAvailable ? '#FFF8F8' : 'transparent'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <ProductImage
                          src={item.image || item.product?.mainImage || item.product?.image}
                          alt={item.product?.name || 'Produk Snack.in'}
                          category={item.product?.category}
                          style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--snak-cream-border)' }}
                        />
                        <div>
                          <div style={{ fontSize: '0.95rem', fontWeight: 800, color: isAvailable ? 'var(--snak-text-dark)' : '#991B1B', textDecoration: isAvailable ? 'none' : 'line-through' }}>
                            {item.product.name}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--snak-orange-dark)', marginTop: '2px' }}>
                            Ukuran: <strong>{item.size}</strong> • {item.variant}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#777', marginTop: '2px' }}>
                            {item.quantity} bungkus × {formatRupiah(item.price)}
                          </div>
                          {!isAvailable && (
                            <div style={{ color: '#DC2626', fontSize: '0.74rem', fontWeight: 800, marginTop: '3px' }}>
                              ⚠️ Produk Sudah Tidak Tersedia
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ fontWeight: 900, color: 'var(--snak-red)', fontSize: '1.05rem', textAlign: 'right' }}>
                        {formatRupiah(item.price * item.quantity)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pemberitahuan Estimasi Waktu Pesanan > 1 Kg pada Rincian Checkout */}
              {isOverOneKg && (
                <WeightPreparationNotice 
                  totalWeightInGrams={totalWeightInGrams}
                  style={{ marginTop: '16px', marginBottom: '0' }}
                />
              )}
            </div>

            {/* 3. Pilihan Kurir Ekspedisi */}
            <div className="snak-card" style={{ padding: '24px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '14px', color: 'var(--snak-text-dark)' }}>
                Pilih Jasa Pengiriman
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {COURIER_OPTIONS.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCourier(c)}
                    style={{
                      border: selectedCourier.id === c.id ? '2px solid var(--snak-orange)' : '1.5px solid #E2DBD2',
                      background: selectedCourier.id === c.id ? 'var(--snak-orange-light)' : '#FFFDF9',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{c.name}</span>
                    <span style={{ fontSize: '0.75rem', color: '#777' }}>{c.desc}</span>
                    <span style={{ fontWeight: 800, color: 'var(--snak-green-ready, #16A34A)', fontSize: '0.88rem' }}>
                      GRATIS (Rp 0)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Pilihan Metode Pembayaran (QRIS / COD) */}
            <div className="snak-card" style={{ padding: '24px', marginBottom: '20px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.15rem', marginBottom: '14px', color: 'var(--snak-text-dark)' }}>
                <CreditCard size={20} color="var(--snak-red)" />
                Pilihan Pembayaran (QRIS / COD)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {PAYMENT_OPTIONS.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPayment(p)}
                    style={{
                      border: selectedPayment.id === p.id ? '2px solid var(--snak-red)' : '1.5px solid #E2DBD2',
                      background: selectedPayment.id === p.id ? 'var(--snak-cream)' : '#FFFDF9',
                      padding: '14px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {p.id === 'qris' ? <QrCode size={18} color="var(--snak-orange)" /> : <Banknote size={18} color="var(--snak-green)" />}
                      <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>{p.name}</span>
                    </div>
                    <span style={{ fontSize: '0.76rem', color: '#666', lineHeight: 1.4 }}>
                      {p.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan Tagihan & Tombol Pemesanan WhatsApp */}
          <aside className="cart-summary-card">
            <h3 className="cart-summary-title">Ringkasan Tagihan</h3>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal Camilan:</span>
                <span>{formatRupiah(selectedSubtotal)}</span>
              </div>

              <div className="summary-row">
                <span>Ongkos Kirim ({selectedCourier.name}):</span>
                <span style={{ color: 'var(--snak-green-ready, #16A34A)', fontWeight: 700 }}>
                  GRATIS (Rp 0)
                </span>
              </div>

              {shippingDiscount > 0 && (
                <div className="summary-row discount">
                  <span>Potongan Ongkir:</span>
                  <span>-{formatRupiah(shippingDiscount)}</span>
                </div>
              )}

              {voucherDiscount > 0 && (
                <div className="summary-row discount">
                  <span>Diskon Voucher:</span>
                  <span>-{formatRupiah(voucherDiscount)}</span>
                </div>
              )}
            </div>

            <div className="summary-total-row">
              <span>Total Keseluruhan:</span>
              <span className="summary-total-price">{formatRupiah(finalTotal)}</span>
            </div>

            {/* Status Info Persiapan Backend */}
            <div style={{ background: '#FFFDF9', border: '1px dashed var(--snak-orange)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.78rem', color: 'var(--snak-text-body)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, color: 'var(--snak-orange-dark)', marginBottom: '2px' }}>
                <Clock size={14} /> Status Awal: Menunggu Konfirmasi
              </div>
              Stok camilan <strong>tidak berkurang sekarang</strong>. Stok baru akan berkurang setelah Admin mengonfirmasi pesanan Anda.
            </div>

            {/* Pemberitahuan Estimasi Waktu Pesanan > 1 Kg pada Ringkasan Tagihan */}
            {isOverOneKg && (
              <WeightPreparationNotice totalWeightInGrams={totalWeightInGrams} />
            )}

            {/* Tombol Utama: Pesan & Buka WhatsApp Business */}
            <button
              type="submit"
              className="btn btn-whatsapp btn-lg"
              style={{ width: '100%', marginBottom: '10px' }}
              disabled={isSubmitting || hasUnavailableItems}
              title={hasUnavailableItems ? 'Terdapat produk yang tidak tersedia dalam pesanan' : 'Pesan Sekarang via WhatsApp'}
            >
              <Phone size={19} />
              <span>{isSubmitting ? 'Menyiapkan Pesanan...' : 'Pesan Sekarang via WhatsApp'}</span>
            </button>

            <div className="cart-secure-badge">
              <ShieldCheck size={18} color="var(--snak-green)" />
              <span>Nomor pesanan resmi akan dibuat dan dikirim ke WhatsApp Admin</span>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
