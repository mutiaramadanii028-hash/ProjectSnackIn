import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Tag,
  ShieldCheck,
  Phone,
  Info,
  QrCode,
  Banknote,
  Clock,
  CheckCircle2,
  Copy,
  AlertCircle,
  ShoppingBag
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatRupiah, STORE_INFO, isProductActive } from '../data/productsData';
import { useToast } from '../context/ToastContext';
import { createOrder, buildWhatsAppOrderMessage, generateOrderNumber } from '../services/orderService';
import { calculateTotalWeightInGrams } from '../utils/weightHelper';
import WeightPreparationNotice from '../components/WeightPreparationNotice';
import WhatsAppAutoReplyCard from '../components/WhatsAppAutoReplyCard';
import ProductImage from '../components/ProductImage';
import '../styles/cart.css';

const CartPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const {
    cartItems,
    totalItemCount,
    selectedItemCount,
    totalSelectedPouches,
    paketanSavings,
    selectedSubtotal,
    selectedTotalWeightInGrams,
    isOverOneKilogram,
    baseShippingCost,
    shippingDiscount,
    finalShippingCost,
    voucherDiscount,
    grandTotal,
    appliedVoucher,
    updateQuantity,
    removeFromCart,
    toggleSelectItem,
    toggleSelectAll,
    clearCart,
    applyVoucher,
    removeVoucher
  } = useCart();

  const [voucherCodeInput, setVoucherCodeInput] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('QRIS');
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderSuccessData, setOrderSuccessData] = useState(null);
  const [isSubmittingWa, setIsSubmittingWa] = useState(false);
  const pendingOrderNumberRef = useRef('');
  const [, setProductVersion] = useState(0);

  const openWhatsAppModal = () => {
    if (!pendingOrderNumberRef.current) {
      pendingOrderNumberRef.current = generateOrderNumber();
    }
    setShowWhatsAppModal(true);
  };

  // Dengarkan perubahan status produk dari Admin secara realtime
  useEffect(() => {
    const handleProductsUpdated = () => {
      setProductVersion((v) => v + 1);
    };
    window.addEventListener('snakin_products_updated', handleProductsUpdated);
    window.addEventListener('storage', handleProductsUpdated);
    return () => {
      window.removeEventListener('snakin_products_updated', handleProductsUpdated);
      window.removeEventListener('storage', handleProductsUpdated);
    };
  }, []);

  // Buka otomatis modal Checkout & Pemesanan WhatsApp jika diarahkan dari halaman produk/WA
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('checkoutWa') === '1' && selectedItemCount > 0) {
      openWhatsAppModal();
      navigate('/keranjang', { replace: true });
    }
  }, [location.search, selectedItemCount, navigate]);

  const isAllSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    if (!voucherCodeInput.trim()) {
      addToast('Masukkan kode voucher terlebih dahulu', 'warning');
      return;
    }
    const success = applyVoucher(voucherCodeInput);
    if (success) {
      setVoucherCodeInput('');
    }
  };

  // Checkout melalui WhatsApp (Idempotency Key + Validasi Lengkap + RPC Atomik)
  const handleCheckoutViaWhatsApp = async () => {
    if (isSubmittingWa) return;
    const selectedItems = cartItems.filter((item) => item.selected);

    if (selectedItems.length === 0) {
      addToast('Pilih minimal 1 camilan untuk memesan via WhatsApp', 'warning');
      return;
    }

    const hasUnavailable = selectedItems.some((item) => !isProductActive(item.productId || item.product?.id));
    if (hasUnavailable) {
      addToast('Terdapat produk yang sudah tidak tersedia dalam pilihan Anda. Hapus produk tersebut dari keranjang untuk melanjutkan.', 'error');
      return;
    }

    if (!customerName.trim()) {
      addToast('Mohon isi Nama Lengkap pemesan terlebih dahulu', 'warning');
      return;
    }

    if (!customerPhone.trim()) {
      addToast('Mohon isi Nomor WhatsApp aktif pemesan', 'warning');
      return;
    }

    if (!customerAddress.trim()) {
      addToast('Mohon isi Alamat Lengkap Pengiriman terlebih dahulu', 'warning');
      return;
    }

    if (!pendingOrderNumberRef.current) {
      pendingOrderNumberRef.current = generateOrderNumber();
    }

    setIsSubmittingWa(true);
    try {
      const savedOrder = await createOrder({
        orderNumber: pendingOrderNumberRef.current,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        voucherCode: appliedVoucher?.code || '',
        items: selectedItems,
        subtotal: selectedSubtotal,
        shippingCost: finalShippingCost,
        discount: voucherDiscount,
        grandTotal: grandTotal,
        paymentMethod: selectedPaymentMethod,
        notes: orderNotes.trim()
      });

      const waUrl = buildWhatsAppOrderMessage(savedOrder);
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      selectedItems.forEach((item) => {
        removeFromCart(item.cartItemId);
      });

      pendingOrderNumberRef.current = '';
      setShowWhatsAppModal(false);
      setOrderSuccessData(savedOrder);
      addToast(`Pesanan ${savedOrder.orderNumber} berhasil dibuat dengan status Menunggu Konfirmasi!`, 'success');
    } catch (err) {
      addToast(err?.message || 'Gagal menyimpan pesanan. Silakan periksa data & stok Anda.', 'error');
    } finally {
      setIsSubmittingWa(false);
    }
  };

  const handleProceedToWebCheckout = () => {
    const selectedItems = cartItems.filter((item) => item.selected);
    const hasUnavailable = selectedItems.some((item) => !isProductActive(item.productId || item.product?.id));
    if (hasUnavailable) {
      addToast('Terdapat produk yang sudah tidak tersedia dalam pilihan Anda. Hapus produk tersebut dari keranjang untuk melanjutkan checkout.', 'error');
      return;
    }

    if (selectedItemCount === 0) {
      addToast('Pilih minimal 1 produk camilan yang ingin Anda checkout', 'warning');
      return;
    }
    navigate('/checkout');
  };

  // Tampilan Sukses Checkout via WhatsApp Langsung dari Keranjang
  if (orderSuccessData) {
    return (
      <div className="container" style={{ padding: '40px 16px 80px', maxWidth: '740px' }}>
        <div className="snak-card" style={{ padding: '36px 24px', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--snak-cream-soft)', border: '2px solid var(--snak-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={40} color="var(--snak-orange)" />
          </div>

          <h2 style={{ fontSize: '1.6rem', color: 'var(--snak-text-dark)', marginBottom: '8px' }}>
            Pesanan Berhasil Disiapkan & Dibuka ke WhatsApp!
          </h2>
          <p style={{ color: 'var(--snak-text-muted)', marginBottom: '24px' }}>
            Nomor Pesanan: <strong style={{ color: 'var(--snak-red)', fontSize: '1.15rem' }}>{orderSuccessData.orderNumber}</strong>
          </p>

          <div style={{ background: '#FFFDF9', border: '1.5px dashed var(--snak-cream-border)', borderRadius: '12px', padding: '18px', textAlign: 'left', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ color: '#666' }}>Status Pesanan:</span>
              <span style={{ background: '#FFF3E0', color: '#E65100', border: '1px solid #FFE0B2', fontWeight: 800, fontSize: '0.82rem', padding: '4px 12px', borderRadius: '20px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={14} /> {orderSuccessData.status}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: '#666' }}>Nama Pemesan:</span>
              <strong>{orderSuccessData.customerName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
              <span style={{ color: '#666' }}>No. WhatsApp:</span>
              <strong>{orderSuccessData.customerPhone}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #DDD', paddingTop: '10px', marginTop: '8px' }}>
              <span style={{ fontWeight: 800 }}>Total Tagihan:</span>
              <strong style={{ color: 'var(--snak-red)', fontSize: '1.2rem' }}>
                {formatRupiah(orderSuccessData.grandTotal)}
              </strong>
            </div>
          </div>

          {calculateTotalWeightInGrams(orderSuccessData.items) > 1000 && (
            <WeightPreparationNotice
              totalWeightInGrams={calculateTotalWeightInGrams(orderSuccessData.items)}
              style={{ textAlign: 'left', marginBottom: '20px' }}
            />
          )}

          <div style={{ background: '#FFF9E6', border: '1px solid #FFE082', borderRadius: '8px', padding: '10px 14px', fontSize: '0.8rem', color: '#B78103', marginBottom: '20px', textAlign: 'left' }}>
            ℹ️ <strong>Ketentuan Sistem:</strong> Stok camilan <em>tidak berkurang</em> saat checkout WhatsApp ini. Stok baru akan berkurang setelah Admin mengonfirmasi pesanan Anda melalui dashboard.
          </div>

          {/* Kartu Pesan Balasan Otomatis WhatsApp Snack.in & Permintaan Share Location */}
          <WhatsAppAutoReplyCard order={orderSuccessData} />

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-whatsapp"
              onClick={() => {
                const waUrl = buildWhatsAppOrderMessage(orderSuccessData);
                window.open(waUrl, '_blank', 'noopener,noreferrer');
              }}
            >
              <Phone size={18} /> Buka Ulang Chat WhatsApp
            </button>
            <Link to="/pesanan" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ShoppingBag size={18} /> Lihat Pesanan Saya
            </Link>
            <Link to="/" className="btn btn-outline">
              Kembali ke Toko Camilan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '60px 16px 100px' }}>
        <div className="cart-empty-view">
          <div className="cart-empty-icon">🛒</div>
          <h2>Keranjang Belanja Camilan Kosong</h2>
          <p style={{ margin: '12px 0 24px', color: 'var(--snak-text-muted)' }}>
            Yuk, pilih camilan kiloan favoritmu seperti Basreng Balado, Keripik Kaca, atau Makaroni Pedas!
          </p>
          <Link to="/katalog" className="btn btn-primary btn-lg">
            Mulai Belanja Camilan <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '70px' }}>
      {/* Header Halaman */}
      <div className="cart-page-header">
        <div className="cart-page-title">
          <ShoppingCart size={26} color="var(--snak-red)" />
          <span>Keranjang Belanja Camilan ({totalItemCount} Bungkus)</span>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            if (window.confirm('Kosongkan seluruh keranjang belanja?')) {
              clearCart();
            }
          }}
        >
          Kosongkan Keranjang
        </button>
      </div>

      {/* Info data lokal */}
      <div className="demo-data-notice">
        <Info size={18} />
        <span>
          <strong>Penyimpanan Keranjang:</strong> Camilan dengan ukuran berbeda disimpan sebagai item terpisah dengan harga dan stok masing-masing. Anda dapat langsung memesan via <strong>WhatsApp</strong> atau melalui <strong>Checkout Web</strong>.
        </span>
      </div>

      <div className="cart-layout">
        {/* Kolom Kiri: Tabel Produk Keranjang (Ketentuan 2: Memeriksa produk, ukuran, jumlah, dan total harga) */}
        <div className="cart-table-wrap">
          {/* Pemberitahuan jika ada produk yang sudah tidak tersedia / telah dihapus */}
          {cartItems.some((item) => !isProductActive(item.productId || item.product?.id)) && (
            <div style={{
              background: '#FFF1F2',
              border: '1.5px solid #FCA5A5',
              borderRadius: '10px',
              padding: '12px 16px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: '#991B1B'
            }}>
              <AlertCircle size={22} color="#DC2626" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.86rem' }}>
                <strong>Pemberitahuan:</strong> Terdapat camilan di keranjang Anda yang <strong>sudah tidak tersedia</strong> (telah dihapus oleh Admin). Harap hapus camilan tersebut menggunakan tombol tempat sampah 🗑️ sebelum melanjutkan pemesanan.
              </div>
            </div>
          )}

          {/* Header Tabel */}
          <div className="cart-table-head">
            <input
              type="checkbox"
              className="cart-checkbox"
              checked={isAllSelected}
              onChange={toggleSelectAll}
              title="Pilih Semua Camilan"
              aria-label="Pilih Semua Camilan"
            />
            <span>Camilan & Ukuran</span>
            <span>Harga Satuan</span>
            <span style={{ textAlign: 'center' }}>Jumlah</span>
            <span style={{ textAlign: 'right' }}>Total Harga</span>
            <span></span>
          </div>

          {/* Baris Daftar Produk */}
          {cartItems.map((item) => {
            const isAvailable = isProductActive(item.productId || item.product?.id);
            return (
              <div
                key={item.cartItemId}
                className={`cart-item-row ${!isAvailable ? 'cart-item-unavailable' : ''}`}
                style={!isAvailable ? { background: '#FFF8F8' } : {}}
              >
                {/* Checkbox item */}
                <input
                  type="checkbox"
                  className="cart-checkbox"
                  checked={item.selected && isAvailable}
                  onChange={() => isAvailable && toggleSelectItem(item.cartItemId)}
                  disabled={!isAvailable}
                  title={!isAvailable ? 'Produk sudah tidak tersedia dan tidak dapat dipilih' : `Pilih ${item.product?.name || item.name}`}
                  aria-label={`Pilih ${item.product?.name || item.name}`}
                />

                {/* Info Produk & Ukuran */}
                <div className="cart-product-info">
                  <ProductImage
                    src={item.image || item.product?.mainImage || item.product?.image}
                    alt={item.product?.name || 'Camilan Snack.in'}
                    category={item.product?.category}
                    className="cart-product-thumb"
                  />
                  <div>
                    {isAvailable ? (
                      <Link
                        to={`/produk/${item.product?.id || item.productId}`}
                        className="cart-product-name"
                        title={item.product?.name || item.name}
                      >
                        {item.product?.name || item.name}
                      </Link>
                    ) : (
                      <span
                        className="cart-product-name"
                        style={{ color: '#991B1B', textDecoration: 'line-through' }}
                        title={item.product?.name || item.name}
                      >
                        {item.product?.name || item.name}
                      </span>
                    )}
                    <div className="cart-item-size-badge">
                      <span>Ukuran: <strong>{item.size}</strong></span>
                      {item.variant && item.variant !== 'Original' && (
                        <span> • Rasa: {item.variant}</span>
                      )}
                    </div>
                    {!isAvailable && (
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: '#FEE2E2',
                        color: '#DC2626',
                        border: '1px solid #FCA5A5',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        marginTop: '5px'
                      }}>
                        <AlertCircle size={13} />
                        <span>Produk Sudah Tidak Tersedia</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Harga Satuan Sesuai Ukuran & Status Paketan */}
                <div className="cart-unit-price" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {item.isPaketanApplied ? (
                    <>
                      <span style={{ textDecoration: 'line-through', color: '#9CA3AF', fontSize: '0.78rem' }}>
                        {formatRupiah(item.regularPrice)}
                      </span>
                      <span style={{ color: '#16A34A', fontWeight: 800 }}>
                        {formatRupiah(item.price)}
                      </span>
                      <span style={{ fontSize: '0.68rem', background: '#DCFCE7', color: '#15803D', padding: '1px 6px', borderRadius: '999px', fontWeight: 700, width: 'fit-content' }}>
                        Harga Paketan
                      </span>
                    </>
                  ) : (
                    <span>{formatRupiah(item.price)}</span>
                  )}
                </div>

                {/* Stepper Jumlah */}
                <div className="cart-quantity-box" style={{ display: 'flex', justifyContent: 'center' }}>
                  <div className="quantity-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      aria-label="Kurangi kuantitas"
                    >
                      -
                    </button>
                    <input
                      type="text"
                      className="qty-input"
                      value={item.quantity}
                      readOnly
                      aria-label="Kuantitas produk"
                    />
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      disabled={item.quantity >= (item.maxStock ?? 0)}
                      aria-label="Tambah kuantitas"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Subtotal Item */}
                <div className="cart-item-subtotal" style={{ textAlign: 'right' }}>
                  {formatRupiah(item.price * item.quantity)}
                </div>

                {/* Hapus Item */}
                <div style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    className="cart-delete-btn"
                    onClick={() => removeFromCart(item.cartItemId)}
                    title="Hapus camilan ini"
                    aria-label="Hapus camilan ini"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Kolom Kanan: Ringkasan Belanja & Opsi Checkout */}
        <aside className="cart-summary-card">
          <h3 className="cart-summary-title">Ringkasan Belanja</h3>

          {/* Form Kupon / Voucher */}
          {appliedVoucher ? (
            <div className="applied-voucher-badge">
              <div>
                <strong>{appliedVoucher.code}</strong>
                <div style={{ fontSize: '0.74rem' }}>{appliedVoucher.description}</div>
              </div>
              <button type="button" onClick={removeVoucher} title="Hapus voucher">
                ✕
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyVoucher} className="voucher-input-box">
              <input
                type="text"
                className="voucher-input"
                placeholder="Kode Voucher (cth: SNAKHEMAT)"
                value={voucherCodeInput}
                onChange={(e) => setVoucherCodeInput(e.target.value)}
              />
              <button type="submit" className="btn btn-outline-primary btn-sm">
                Pakai
              </button>
            </form>
          )}

          {/* Rincian Angka */}
          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal ({selectedItemCount} item terpilih):</span>
              <strong>{formatRupiah(selectedSubtotal)}</strong>
            </div>

            {paketanSavings > 0 && (
              <div className="summary-row discount">
                <span>Hemat Harga Paketan:</span>
                <span>-{formatRupiah(paketanSavings)}</span>
              </div>
            )}

            {totalSelectedPouches === 1 && (
              <div style={{
                background: '#FFFBEB',
                border: '1px solid #FDE68A',
                color: '#92400E',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '0.78rem',
                fontWeight: 600,
                marginBottom: '6px'
              }}>
                🎁 Tambah 1 bungkus lagi untuk dapat <strong>Harga Paketan</strong> (hemat Rp1.000/bks)!
              </div>
            )}

            {voucherDiscount > 0 && (
              <div className="summary-row discount">
                <span>Diskon Voucher ({appliedVoucher?.code}):</span>
                <span>-{formatRupiah(voucherDiscount)}</span>
              </div>
            )}

            <div className="summary-row">
              <span>Estimasi Ongkos Kirim:</span>
              <span style={{ color: 'var(--snak-green-ready, #16A34A)', fontWeight: 700 }}>
                GRATIS (Rp 0)
              </span>
            </div>
          </div>

          {/* Total Akhir */}
          <div className="summary-total-row">
            <span>Total Tagihan:</span>
            <span className="summary-total-price">{formatRupiah(grandTotal)}</span>
          </div>

          {/* Pilihan Metode Pembayaran Cepat untuk Pesanan WhatsApp */}
          <div className="cart-payment-method-selector">
            <span className="method-label">Metode Pembayaran:</span>
            <div className="method-options-grid">
              <label className={`method-card ${selectedPaymentMethod === 'QRIS' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="QRIS"
                  checked={selectedPaymentMethod === 'QRIS'}
                  onChange={() => setSelectedPaymentMethod('QRIS')}
                />
                <QrCode size={18} color="var(--snak-orange)" />
                <div className="method-text">
                  <strong>QRIS</strong>
                  <span>Scan E-Wallet / Bank</span>
                </div>
              </label>

              <label className={`method-card ${selectedPaymentMethod === 'COD' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={selectedPaymentMethod === 'COD'}
                  onChange={() => setSelectedPaymentMethod('COD')}
                />
                <Banknote size={18} color="var(--snak-green)" />
                <div className="method-text">
                  <strong>COD</strong>
                  <span>Bayar di Tempat</span>
                </div>
              </label>
            </div>
          </div>

          {/* Informasi Estimasi Waktu Pesanan Lebih dari 1 Kilogram */}
          {isOverOneKilogram && (
            <WeightPreparationNotice totalWeightInGrams={selectedTotalWeightInGrams} />
          )}

          {/* Tombol Utama: Checkout via WhatsApp (Permintaan F & 1-5) */}
          <button
            type="button"
            className="btn-checkout-wa"
            onClick={openWhatsAppModal}
            disabled={selectedItemCount === 0}
          >
            <Phone size={19} />
            <span>Pesan Sekarang via WhatsApp</span>
          </button>

          {/* Tombol Cadangan: Lanjut ke Halaman Checkout Lengkap */}
          <button
            type="button"
            className="btn-checkout-web"
            onClick={handleProceedToWebCheckout}
            disabled={selectedItemCount === 0}
          >
            <span>Lanjut ke Formulir Checkout</span>
            <ArrowRight size={17} />
          </button>

          <div className="cart-secure-badge">
            <ShieldCheck size={18} color="var(--snak-green)" />
            <span>Nomor pesanan resmi akan dibuat & dikirim ke WhatsApp Admin</span>
          </div>
        </aside>
      </div>

      {/* Modal Dialog Pemesanan WhatsApp (Ketentuan 1 & 2) */}
      {showWhatsAppModal && (
        <div className="wa-modal-backdrop" onClick={() => setShowWhatsAppModal(false)}>
          <div className="wa-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={22} color="var(--snak-wa)" />
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Checkout & Pemesanan WhatsApp</h3>
              </div>
              <button
                type="button"
                className="wa-modal-close"
                onClick={() => setShowWhatsAppModal(false)}
              >
                ✕
              </button>
            </div>

            <div className="wa-modal-body">
              <p style={{ fontSize: '0.88rem', color: 'var(--snak-text-body)', marginBottom: '16px' }}>
                Silakan lengkapi nama, nomor WhatsApp, dan alamat pengiriman Anda. Sistem akan menghasilkan nomor pesanan resmi berstatus <strong>Menunggu Konfirmasi</strong> dan membukanya ke WhatsApp Business Snack.in.
              </p>

              {/* Ketentuan 1: Pelanggan mengisi nama, nomor WhatsApp, dan alamat lengkap saat checkout */}
              <div className="wa-form-group">
                <label>Nama Lengkap Pemesan * :</label>
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="price-input"
                  required
                />
              </div>

              <div className="wa-form-group">
                <label>Nomor WhatsApp Aktif * :</label>
                <input
                  type="tel"
                  placeholder="Contoh: 085840043843"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="price-input"
                  required
                />
              </div>

              <div className="wa-form-group">
                <label>Alamat Lengkap Pengiriman * :</label>
                <textarea
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan/kecamatan, kota/kabupaten"
                  rows={2}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="price-input"
                  required
                />
              </div>

              <div className="wa-form-group">
                <label>Metode Pembayaran:</label>
                <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                  <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius: '8px', border: selectedPaymentMethod === 'QRIS' ? '2px solid var(--snak-orange)' : '1px solid #DDD', cursor: 'pointer', fontWeight: 700, fontSize: '0.86rem' }}>
                    <input
                      type="radio"
                      name="modalPaymentMethod"
                      value="QRIS"
                      checked={selectedPaymentMethod === 'QRIS'}
                      onChange={() => setSelectedPaymentMethod('QRIS')}
                    />
                    <span>QRIS (E-Wallet / Bank)</span>
                  </label>
                  <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', borderRadius: '8px', border: selectedPaymentMethod === 'COD' ? '2px solid var(--snak-green)' : '1px solid #DDD', cursor: 'pointer', fontWeight: 700, fontSize: '0.86rem' }}>
                    <input
                      type="radio"
                      name="modalPaymentMethod"
                      value="COD"
                      checked={selectedPaymentMethod === 'COD'}
                      onChange={() => setSelectedPaymentMethod('COD')}
                    />
                    <span>COD (Bayar di Tempat)</span>
                  </label>
                </div>
              </div>

              <div className="wa-form-group">
                <label>Catatan Tambahan untuk Admin (Opsional):</label>
                <input
                  type="text"
                  placeholder="Contoh: Tolong daun jeruknya dibanyakin ya kak"
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="price-input"
                />
              </div>

              {/* Ketentuan 2: Pelanggan memeriksa produk, ukuran, jumlah, dan total harga */}
              <div className="wa-order-preview-box">
                <span className="preview-label">Pemeriksaan Rincian Pembelian:</span>
                <ul className="preview-list">
                  {cartItems.filter((i) => i.selected).map((item) => (
                    <li key={item.cartItemId} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                      <span>
                        • <strong>{item.product.name}</strong> ({item.size}) × {item.quantity} bungkus
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--snak-text-dark)' }}>
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginTop: '6px', color: '#16A34A', fontWeight: 700 }}>
                  <span>Ongkos Kirim:</span>
                  <span>GRATIS (Rp 0)</span>
                </div>
                <div style={{ marginTop: '8px', borderTop: '1px dashed #DDD', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                  <span>Total Tagihan:</span>
                  <span style={{ color: 'var(--snak-red)', fontSize: '1.15rem' }}>{formatRupiah(grandTotal)}</span>
                </div>
              </div>

              {/* Pemberitahuan Estimasi Waktu Pesanan > 1 Kg pada Modal WA */}
              {isOverOneKilogram && (
                <WeightPreparationNotice totalWeightInGrams={selectedTotalWeightInGrams} />
              )}

              <div style={{ marginTop: '12px', fontSize: '0.78rem', color: '#B78103', background: '#FFF9E6', padding: '8px 12px', borderRadius: '6px' }}>
                ℹ️ Status awal pesanan: <strong>Menunggu Konfirmasi</strong>. Stok camilan baru berkurang setelah Admin mengonfirmasi pesanan.
              </div>
            </div>

            <div className="wa-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowWhatsAppModal(false)}
              >
                Batal
              </button>

              <button
                type="button"
                className="btn btn-whatsapp"
                onClick={handleCheckoutViaWhatsApp}
                disabled={isSubmittingWa}
              >
                <Phone size={18} /> {isSubmittingWa ? 'Menyimpan Pesanan...' : 'Simpan Pesanan & Buka WhatsApp'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
