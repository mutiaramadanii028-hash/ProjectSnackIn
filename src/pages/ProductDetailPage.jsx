import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Star, 
  ShoppingCart, 
  ShieldCheck, 
  Truck, 
  ArrowLeft, 
  ChevronRight, 
  Check, 
  Info, 
  Phone, 
  Package, 
  Clock, 
  Award,
  AlertTriangle 
} from 'lucide-react';
import { 
  PRODUCTS_DATA, 
  STORE_INFO, 
  formatRupiah, 
  getProductSizeImage, 
  getProductMainImage,
  getActiveProducts
} from '../data/productsData';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { generateSingleProductWhatsAppUrl } from '../services/whatsappService';
import { parseWeightInGrams } from '../utils/weightHelper';
import WeightPreparationNotice from '../components/WeightPreparationNotice';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import '../styles/product-detail.css';

// Helper pencocokan varian rasa ke produk saudara dalam kategori yang sama
const findProductForFlavor = (baseProduct, flavorName, allProducts) => {
  if (!baseProduct || !flavorName || !allProducts || allProducts.length === 0) return baseProduct;
  const fLower = flavorName.toLowerCase();
  const categoryProds = allProducts.filter((p) => p.category === baseProduct.category);

  const matched = categoryProds.find((p) => {
    const pLower = p.name.toLowerCase();
    if (fLower.includes('original') && pLower.includes('original')) return true;
    if (fLower.includes('extra pedas') && (pLower.includes('extra pedas') || pLower.includes('level pedas'))) return true;
    if (
      (fLower.includes('daun jeruk') || fLower.includes('pedas daun')) &&
      (pLower.includes('daun jeruk') || pLower.includes('stik pedas') || pLower.includes('kering pedas'))
    ) return true;
    if (fLower.includes('balado') && pLower.includes('balado')) return true;
    if (fLower.includes('bbq') && pLower.includes('bbq')) return true;
    if (fLower.includes('pedas') && !fLower.includes('extra') && !fLower.includes('daun') && pLower.includes('pedas')) return true;
    return false;
  });

  return matched || baseProduct;
};

// Helper menentukan rasa awal yang sesuai dengan produk yang sedang dibuka
const getInitialFlavor = (prod) => {
  if (!prod || !prod.flavorVariants || prod.flavorVariants.length === 0) return null;
  const pName = prod.name.toLowerCase();
  if (
    pName.includes('bbq') ||
    pName.includes('mini') ||
    pName.includes('extra pedas') ||
    pName.includes('kering pedas') ||
    pName === 'basreng daun jeruk' ||
    pName === 'makaroni daun jeruk'
  ) {
    return null;
  }
  const matched = prod.flavorVariants.find((f) => {
    const fName = f.name.toLowerCase();
    if (pName.includes('original') && fName.includes('original')) return true;
    if (pName.includes('balado') && fName.includes('balado')) return true;
    if (pName.includes('pedas') && fName.includes('pedas')) return true;
    return false;
  });
  return matched || null;
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [activeProducts, setActiveProducts] = useState(() => getActiveProducts());

  // Dengarkan perubahan data produk dari Admin (penghapusan, penambahan, edit stok)
  useEffect(() => {
    const handleProductsUpdated = () => {
      setActiveProducts(getActiveProducts());
    };
    window.addEventListener('snakin_products_updated', handleProductsUpdated);
    window.addEventListener('storage', handleProductsUpdated);
    return () => {
      window.removeEventListener('snakin_products_updated', handleProductsUpdated);
      window.removeEventListener('storage', handleProductsUpdated);
    };
  }, []);

  const product = activeProducts.find((p) => p.id === id || p.slug === id) || null;

  // States
  const [selectedSizeName, setSelectedSizeName] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(() => getInitialFlavor(product));
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('deskripsi');

  useEffect(() => {
    if (product) {
      setSelectedSizeName('');
      setSelectedVariant(getInitialFlavor(product));
      setQuantity(1);
      window.scrollTo(0, 0);
    }
  }, [id, product?.id]);

  // Produk aktif yang ditampilkan sesuai varian rasa terpilih
  const displayedProduct = selectedVariant
    ? findProductForFlavor(product, selectedVariant.name, activeProducts)
    : product;

  // Cari objek ukuran terpilih pada displayedProduct
  const currentSizeObj = displayedProduct?.sizeVariants?.find((s) => s.size === selectedSizeName) || null;

  // Cek status stok saat ini (mengikuti ukuran jika dipilih, atau total produk jika belum pilih ukuran)
  const isOutOfStock = (() => {
    if (!displayedProduct) return false;
    if (selectedSizeName) {
      return currentSizeObj ? (Number(currentSizeObj.stock) || 0) <= 0 : false;
    }
    const totalStock = displayedProduct.sizeVariants && displayedProduct.sizeVariants.length > 0
      ? displayedProduct.sizeVariants.reduce((sum, s) => sum + (Number(s.stock) || 0), 0)
      : (Number(displayedProduct.stock) || 0);
    return totalStock <= 0;
  })();

  // Foto yang aktif mengikuti ukuran terpilih atau foto utama
  const activeImage = selectedSizeName
    ? getProductSizeImage(displayedProduct, selectedSizeName)
    : getProductMainImage(displayedProduct);

  const isImageGrayscale = isOutOfStock;

  // Ketika ukuran dipilih: update ukuran dan sesuaikan kuantitas
  const handleSizeSelect = (sizeObj) => {
    setSelectedSizeName(sizeObj.size);
    const stockNum = Number(sizeObj.stock) || 0;
    if (stockNum > 0) {
      if (quantity > stockNum) {
        setQuantity(stockNum);
      } else if (quantity === 0) {
        setQuantity(1);
      }
    } else {
      setQuantity(1);
    }
  };

  // Ketika rasa dipilih: tombol tetap aktif & bisa diklik
  const handleFlavorSelect = (flavor) => {
    setSelectedVariant(flavor);
  };

  const selectedTotalWeight = parseWeightInGrams(selectedSizeName) * quantity;

  const handleQtyChange = (type) => {
    if (!selectedSizeName) {
      addToast('Silakan pilih ukuran terlebih dahulu', 'warning');
      return;
    }
    const maxStock = currentSizeObj ? currentSizeObj.stock : 99;
    if (type === 'inc') {
      if (quantity < maxStock) {
        setQuantity((prev) => prev + 1);
      } else {
        addToast(`Maksimal pembelian ${maxStock} bungkus untuk ukuran ${selectedSizeName}`, 'warning');
      }
    } else if (type === 'dec') {
      if (quantity > 1) {
        setQuantity((prev) => prev - 1);
      }
    }
  };

  const handleAddToCart = () => {
    if (!selectedSizeName) {
      addToast('Silakan pilih ukuran terlebih dahulu sebelum menambahkan ke keranjang!', 'warning');
      return;
    }
    if (isOutOfStock) {
      addToast(`Maaf, ukuran ${selectedSizeName} sedang habis stok!`, 'error');
      return;
    }
    addToCart(displayedProduct, selectedVariant, selectedSizeName, quantity);
  };

  // Buka WhatsApp langsung untuk pesan produk ini
  const handleBuyViaWhatsApp = () => {
    if (!selectedSizeName) {
      addToast('Silakan pilih ukuran terlebih dahulu!', 'warning');
      return;
    }
    if (isOutOfStock) {
      addToast(`Maaf, ukuran ${selectedSizeName} sedang habis stok!`, 'error');
      return;
    }
    const waUrl = generateSingleProductWhatsAppUrl(displayedProduct, selectedVariant, selectedSizeName, quantity);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Produk Terkait / Serupa (hanya dari produk camilan aktif)
  const relatedProducts = product
    ? activeProducts.filter((p) => p.id !== product.id).slice(0, 4)
    : [];

  if (!product) {
    return (
      <div className="container" style={{ padding: '60px 16px 100px', textAlign: 'center' }}>
        <div className="snak-card" style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>📦</div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--snak-text-dark)', marginBottom: '12px' }}>
            Produk Sudah Tidak Tersedia
          </h2>
          <p style={{ color: 'var(--snak-text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
            Mohon maaf, camilan yang Anda tuju sudah tidak tersedia atau telah dihapus dari katalog Snack.in.
          </p>
          <Link to="/katalog" className="btn btn-primary btn-lg">
            <ArrowLeft size={18} /> Lihat Camilan Lainnya di Katalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Breadcrumb Navigasi */}
      <nav className="breadcrumb-nav" aria-label="Breadcrumb">
        <Link to="/">Beranda</Link>
        <ChevronRight size={14} />
        <Link to={`/katalog?kategori=${product.category}`}>{product.categoryName}</Link>
        <ChevronRight size={14} />
        <span className="breadcrumb-current">{product.name}</span>
      </nav>

      {/* Label Notifikasi Data Awal */}
      <div className="demo-data-notice">
        <Info size={18} />
        <span>
          <strong>Variasi Ukuran Camilan:</strong> Setiap ukuran ({product.sizeVariants?.map((s) => s.size).join(', ')}) memiliki foto, harga awal, dan stok masing-masing. Memilih ukuran akan otomatis mengubah foto dan harga di bawah ini.
        </span>
      </div>

      {/* Main Detail Card */}
      <div className="product-detail-card">
        {/* Kolom Galeri Foto Produk - Berubah Sesuai Ukuran Terpilih & Status Stok */}
        <div className="detail-gallery">
          <div className="detail-main-img-box">
            <ProductImage
              src={activeImage}
              alt={`${displayedProduct.name} - Ukuran ${selectedSizeName || 'Semua'}`}
              className={`detail-main-img ${isImageGrayscale ? 'is-out-of-stock-grayscale' : ''}`}
              key={`${activeImage}-${isImageGrayscale}`}
              category={displayedProduct.category}
              grayscale={isImageGrayscale}
              style={isImageGrayscale ? { filter: 'grayscale(100%)', WebkitFilter: 'grayscale(100%)' } : {}}
            />
            {isOutOfStock && (
              <div className="detail-out-of-stock-overlay">
                <span>STOK HABIS</span>
              </div>
            )}
            <span className="detail-active-size-tag">
              {selectedSizeName ? `Ukuran: ${selectedSizeName}` : 'Pilih Ukuran'}
            </span>
          </div>

          {/* Thumbnail Pilihan Ukuran untuk Cepat Switch Foto */}
          {displayedProduct?.sizeVariants && displayedProduct.sizeVariants.length > 0 && (
            <div className="detail-size-thumbnails">
              <span className="thumb-label">Foto Berdasarkan Pilihan Ukuran:</span>
              <div className="thumb-flex-row">
                {displayedProduct.sizeVariants.map((variant) => {
                  const isVarEmpty = (Number(variant.stock) || 0) <= 0;
                  return (
                    <div
                      key={variant.size}
                      className={`detail-thumb-item ${selectedSizeName === variant.size ? 'active' : ''} ${isVarEmpty ? 'out-of-stock' : ''}`}
                      onClick={() => handleSizeSelect(variant)}
                      title={`Ukuran ${variant.size} - ${formatRupiah(variant.price)}${isVarEmpty ? ' (Stok Habis)' : ''}`}
                    >
                      <ProductImage
                        src={variant.image}
                        alt={variant.size}
                        className={`detail-thumb-img ${isVarEmpty ? 'is-out-of-stock-grayscale' : ''}`}
                        category={displayedProduct.category}
                        grayscale={isVarEmpty}
                        style={isVarEmpty ? { filter: 'grayscale(100%)', WebkitFilter: 'grayscale(100%)' } : {}}
                      />
                      <span className="thumb-size-text">
                        {variant.size}
                        {isVarEmpty && <span className="thumb-empty-badge"> (Habis)</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Kolom Rincian Produk & Interaksi */}
        <div className="detail-info-col">
          <span className="detail-category-badge">{displayedProduct.categoryName}</span>
          <h1 className="detail-product-title">{displayedProduct.name}</h1>

          {/* Rating, Penilaian, dan Terjual */}
          <div className="detail-meta-row">
            <div className="detail-rating">
              <Star size={16} fill="#FFB800" stroke="#FFB800" />
              <span>{displayedProduct.rating || '4.9'}</span>
            </div>
            <span className="detail-divider">|</span>
            <span>{displayedProduct.reviewCount || 120} Penilaian</span>
            <span className="detail-divider">|</span>
            <span>
              {displayedProduct.soldCount > 1000
                ? `${(displayedProduct.soldCount / 1000).toFixed(1)}rb terjual`
                : `${displayedProduct.soldCount} terjual`}
            </span>
          </div>

          {/* Box Harga Dinamis (Berubah sesuai ukuran & kuantitas paketan) */}
          {(() => {
            const isPaketanActive = Boolean(currentSizeObj?.bundlePrice && quantity >= 2);
            const activeUnitPrice = currentSizeObj
              ? (isPaketanActive ? currentSizeObj.bundlePrice : currentSizeObj.price)
              : null;
            const fallback150 = displayedProduct.sizeVariants?.find((s) => s.weight === '150g' || (s.size || '').includes('150'));
            const displayBundlePrice = currentSizeObj?.bundlePrice || fallback150?.bundlePrice || null;

            return (
              <div className="detail-price-box" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '8px' }}>
                  <div className="price-main-wrap">
                    <span className="detail-price-current">
                      {activeUnitPrice
                        ? formatRupiah(activeUnitPrice)
                        : `Mulai ${formatRupiah(displayedProduct.minPrice || displayedProduct.sizeVariants?.[0]?.price || 6000)}`}
                    </span>
                    {isPaketanActive ? (
                      <span className="detail-price-original">
                        {formatRupiah(currentSizeObj.price)}
                      </span>
                    ) : (
                      currentSizeObj && currentSizeObj.originalPrice && (
                        <span className="detail-price-original">
                          {formatRupiah(currentSizeObj.originalPrice)}
                        </span>
                      )
                    )}
                  </div>
                  <span className="detail-badge-size-info">
                    {isPaketanActive
                      ? '🎁 Harga Paketan Aktif (≥2 bks)'
                      : currentSizeObj
                      ? currentSizeObj.badge || `Porsi ${selectedSizeName}`
                      : 'Pilih Ukuran di Bawah'}
                  </span>
                </div>

                {displayBundlePrice && !isOutOfStock && (
                  <div style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#15803D',
                    background: '#DCFCE7',
                    border: '1px solid #86EFAC',
                    padding: '4px 10px',
                    borderRadius: '8px'
                  }}>
                    {isPaketanActive
                      ? `✅ Hemat Paketan: ${formatRupiah(displayBundlePrice)}/bks (Total ${quantity} bks: ${formatRupiah(displayBundlePrice * quantity)})`
                      : `🎁 Harga Paketan (min. 2 bks): ${formatRupiah(displayBundlePrice)}/bks`}
                  </div>
                )}
              </div>
            );
          })()}

          {/* 1. PILIHAN UKURAN CAMILAN (Tetap bisa diklik meski stok 0 untuk cek status) */}
          <div className="option-select-row">
            <span className="option-select-label">Pilih Ukuran:</span>
            <div className="option-pills-wrap">
              {displayedProduct?.sizeVariants?.map((s) => {
                const isSizeEmpty = (Number(s.stock) || 0) <= 0;
                return (
                  <button
                    key={s.size}
                    type="button"
                    className={`size-variant-card-btn ${selectedSizeName === s.size ? 'active' : ''} ${isSizeEmpty ? 'out-of-stock' : ''}`}
                    onClick={() => handleSizeSelect(s)}
                  >
                    <div className="size-btn-top">
                      <span className="size-name">{s.size}</span>
                      {isSizeEmpty && <span className="size-empty-tag">Stok Habis</span>}
                    </div>
                    <span className="size-price">{formatRupiah(s.price)}</span>
                    {!isSizeEmpty && s.bundlePrice && (
                      <span style={{ fontSize: '0.7rem', color: '#15803D', fontWeight: 700 }}>
                        Paketan: {formatRupiah(s.bundlePrice)}/bks
                      </span>
                    )}
                    <span className="size-stock-info">
                      {isSizeEmpty ? 'Kosong' : `Stok: ${s.stock}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. PILIHAN VARIAN RASA (Tetap Aktif & Bisa Diklik) */}
          {product.flavorVariants && product.flavorVariants.length > 0 && (
            <div className="option-select-row">
              <span className="option-select-label">Pilihan Rasa:</span>
              <div className="option-pills-wrap">
                {product.flavorVariants.map((flavor, idx) => {
                  const flavorProd = findProductForFlavor(product, flavor.name, activeProducts);
                  const flavorSizeObj = selectedSizeName
                    ? flavorProd?.sizeVariants?.find((s) => s.size === selectedSizeName)
                    : null;
                  const flavorStock = flavorSizeObj
                    ? (Number(flavorSizeObj.stock) || 0)
                    : (flavorProd?.sizeVariants?.reduce((acc, s) => acc + (Number(s.stock) || 0), 0) || (Number(flavorProd?.stock) || 0));
                  const isFlavorEmpty = flavorStock <= 0;

                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`option-pill-btn ${selectedVariant?.name === flavor.name ? 'active' : ''} ${isFlavorEmpty ? 'is-flavor-empty' : ''}`}
                      onClick={() => handleFlavorSelect(flavor)}
                    >
                      {flavor.name}
                      {isFlavorEmpty && <span className="flavor-empty-tag"> (Habis)</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. KUANTITAS PEMBELIAN */}
          <div className="option-select-row">
            <span className="option-select-label">Kuantitas:</span>
            <div className="quantity-control-wrap">
              <div className="quantity-stepper">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => handleQtyChange('dec')}
                  disabled={!currentSizeObj || quantity <= 1 || isOutOfStock}
                  aria-label="Kurangi kuantitas"
                >
                  -
                </button>
                <input
                  type="text"
                  className="qty-input"
                  value={isOutOfStock ? 0 : quantity}
                  readOnly
                  aria-label="Kuantitas"
                />
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => handleQtyChange('inc')}
                  disabled={!currentSizeObj || quantity >= (currentSizeObj?.stock || 0) || isOutOfStock}
                  aria-label="Tambah kuantitas"
                >
                  +
                </button>
              </div>

              <span className="stock-info-text">
                {!selectedSizeName ? (
                  <span style={{ color: 'var(--snak-orange)', fontWeight: 700 }}>Silakan pilih ukuran di atas untuk melihat stok</span>
                ) : isOutOfStock ? (
                  <strong style={{ color: 'var(--snak-red)' }}>Stok Habis untuk ukuran ini</strong>
                ) : (
                  <span>
                    Tersisa <strong>{currentSizeObj.stock}</strong> bungkus (ukuran {selectedSizeName})
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Informasi Estimasi Waktu Pesanan > 1 Kg */}
          {selectedTotalWeight > 1000 && (
            <WeightPreparationNotice totalWeightInGrams={selectedTotalWeight} style={{ marginBottom: '16px' }} />
          )}

          {/* 4. TOMBOL AKSI: TAMBAH KE KERANJANG & PESAN VIA WHATSAPP (BERDAMPINGAN) */}
          <div className="detail-actions-row">
            <button
              type="button"
              className="btn-add-cart-lg"
              onClick={handleAddToCart}
              disabled={Boolean(!selectedSizeName || isOutOfStock)}
            >
              <ShoppingCart size={18} />{' '}
              {!selectedSizeName
                ? 'Pilih Ukuran Dahulu'
                : isOutOfStock
                ? 'Stok Habis'
                : 'Tambah ke Keranjang'}
            </button>

            <button
              type="button"
              className="btn-wa-direct-lg"
              onClick={handleBuyViaWhatsApp}
              disabled={Boolean(!selectedSizeName || isOutOfStock)}
              title="Pesan langsung melalui WhatsApp"
            >
              <Phone size={18} /> Pesan via WhatsApp
            </button>
          </div>

          {/* Garansi Snack.in */}
          <div className="detail-guarantees-row">
            <div className="guarantee-item">
              <Truck size={16} color="var(--snak-orange)" />
              <span>Pengiriman Cepat & Aman (Gratis Kardus)</span>
            </div>
            <div className="guarantee-item">
              <ShieldCheck size={16} color="var(--snak-wa)" />
              <span>Garansi 100% Bumbu Renyah Asli</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rincian Deskripsi & Spesifikasi */}
      <div className="detail-extra-box">
        <div className="detail-tabs-header">
          <button
            type="button"
            className={`detail-tab-btn ${activeTab === 'deskripsi' ? 'active' : ''}`}
            onClick={() => setActiveTab('deskripsi')}
          >
            Spesifikasi & Deskripsi Camilan
          </button>
          <button
            type="button"
            className={`detail-tab-btn ${activeTab === 'ulasan' ? 'active' : ''}`}
            onClick={() => setActiveTab('ulasan')}
          >
            Penilaian Pelanggan ({product.reviewCount || 120})
          </button>
        </div>

        {activeTab === 'deskripsi' ? (
          <div>
            <table className="product-specs-table">
              <tbody>
                <tr>
                  <td>Kategori</td>
                  <td><strong>{displayedProduct.categoryName}</strong></td>
                </tr>
                <tr>
                  <td>Pilihan Ukuran Tersedia</td>
                  <td>
                    {displayedProduct.sizeVariants?.map((s) => `${s.size} (${formatRupiah(s.price)})`).join(' • ')}
                  </td>
                </tr>
                <tr>
                  <td>Ukuran Terpilih</td>
                  <td><strong>{selectedSizeName || 'Belum dipilih'}</strong></td>
                </tr>
                <tr>
                  <td>Izin Edar Resmi P-IRT</td>
                  <td>{displayedProduct.pirt || 'P-IRT No. 2063204012345-28 Terdaftar Resmi'}</td>
                </tr>
                <tr>
                  <td>Masa Simpan (Shelf Life)</td>
                  <td>{displayedProduct.shelfLife || '6 Bulan dalam kemasan tertutup rapat'}</td>
                </tr>
                <tr>
                  <td>Komposisi Bahan Alami</td>
                  <td>{displayedProduct.ingredients || 'Bahan pilihan berkualitas tinggi, cabai asli, daun jeruk segar.'}</td>
                </tr>
              </tbody>
            </table>

            <h4 style={{ fontSize: '1.05rem', margin: '18px 0 8px', color: 'var(--snak-text-dark)' }}>
              Tentang Camilan Ini:
            </h4>
            <p className="detail-desc-text">{displayedProduct.description}</p>
          </div>
        ) : (
          <div className="product-reviews-box">
            <div className="review-item">
              <div className="review-user-row">
                <span className="review-user-name">Salsa Nabila</span>
                <span className="review-date">Kemarin</span>
              </div>
              <div className="review-stars">★★★★★</div>
              <p className="review-comment">
                "Basreng baladonya juara banget! Daun jeruknya wangi dan pedasnya pas nagih di lidah. Paling suka pesan yang ukuran 250g pas banget buat teman nonton."
              </p>
            </div>

            <div className="review-item">
              <div className="review-user-row">
                <span className="review-user-name">Rian Kurniawan</span>
                <span className="review-date">3 hari lalu</span>
              </div>
              <div className="review-stars">★★★★★</div>
              <p className="review-comment">
                "Pesan ukuran 500 gram puas banget sekeluarga suka. Pengiriman cepat, packing rapi pakai bubble wrap tebal jadi basrengnya gak ancur. Mantap Snack.in!"
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bagian Rekomendasi Camilan Lainnya */}
      <section style={{ marginTop: '40px' }}>
        <div className="section-header">
          <div className="section-header-title">
            <span>🍿 Rekomendasi Camilan Lainnya</span>
          </div>
          <Link to="/katalog" className="section-header-link">
            Lihat Semua →
          </Link>
        </div>

        <div className="product-grid">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
