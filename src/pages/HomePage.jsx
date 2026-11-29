import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart,
  ShieldCheck,
  Banknote,
  Truck,
  ArrowRight
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import CategorySection from '../components/CategorySection';
import ProductCard from '../components/ProductCard';
import PromoSection from '../components/PromoSection';
import { PRODUCTS_DATA, getActiveProducts } from '../data/productsData';
import '../styles/home.css';

const HomePage = () => {
  const [activeProducts, setActiveProducts] = useState(() => getActiveProducts());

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

  // 4 Produk Unggulan (Hanya produk yang benar-benar aktif dan belum dihapus)
  const featuredProducts = useMemo(() => {
    const preferredIds = [
      'snak-basreng-balado',
      'snak-keripik-kaca-pedas',
      'snak-sosis-goreng-pedas',
      'snak-makaroni-pedas'
    ];
    const result = [];
    preferredIds.forEach((pid) => {
      const found = activeProducts.find((p) => p.id === pid || p.slug === pid);
      if (found && !result.some((r) => r.id === found.id)) {
        result.push(found);
      }
    });
    // Jika ada produk unggulan yang dihapus oleh Admin, lengkapi dari activeProducts lain
    activeProducts.forEach((p) => {
      if (result.length < 4 && !result.some((r) => r.id === p.id)) {
        result.push(p);
      }
    });
    return result;
  }, [activeProducts]);

  return (
    <div className="home-page-wrap">
      {/* 1. HERO SECTION (Sesuai Referensi Visual) */}
      <HeroSection />

      {/* 2. KATEGORI CAMILAN (🍿 Kategori Camilan) */}
      <CategorySection />

      {/* 3. PRODUK UNGGULAN (⭐ Produk Unggulan - 4 Kartu) */}
      <section className="container" id="katalog-section" style={{ marginTop: '10px', marginBottom: '24px' }}>
        <div className="section-reference-header">
          <div className="section-reference-title">
            <span className="section-title-icon">⭐</span>
            <h2>Produk Unggulan</h2>
          </div>
          <Link to="/katalog" className="section-reference-link">
            Lihat Semua Produk →
          </Link>
        </div>

        {/* 4 Kartu Produk Sesuai Referensi Visual */}
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. BANNER PROMOSI LENGKUNG ("Snack Enak, Harga Bersahabat!") */}
      <div className="container">
        <div className="promo-banner-reference-bar">
          <div className="promo-banner-left">
            <div className="promo-banner-flame-blob">
              🔥
            </div>
            <div className="promo-banner-text">
              <h3>Snack Enak, Harga Bersahabat!</h3>
              <p>Camilan favoritmu, kini lebih hemat!</p>
            </div>
          </div>

          <div className="promo-banner-middle">
            <Link to="/katalog" className="promo-banner-btn">
              <span>Belanja Sekarang</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="promo-banner-right-art">
            <span className="promo-crown-doodle">👑</span>
            <span className="promo-chips-art">🥔✨</span>
          </div>
        </div>
      </div>

      {/* 5. KENAPA PILIH SNACK.IN? (4 Kartu Fitur Sesuai Referensi Visual) */}
      <section className="container why-snakin-section" id="kenapa-snackin">
        <div className="section-reference-header">
          <div className="section-reference-title">
            <span className="section-title-icon">🎁</span>
            <h2>Kenapa Pilih Snack.in?</h2>
          </div>
        </div>

        <div className="why-snakin-grid">
          {/* Fitur 1 */}
          <div className="why-snakin-card">
            <div className="why-icon-box coral-circle">
              <Heart size={22} fill="currentColor" />
            </div>
            <div className="why-card-text">
              <span className="why-card-title">Rasa Lezat Bikin Nagih</span>
              <span className="why-card-sub">Racikan bumbu rempah pilihan</span>
            </div>
          </div>

          {/* Fitur 2 */}
          <div className="why-snakin-card">
            <div className="why-icon-box green-circle">
              <ShieldCheck size={22} />
            </div>
            <div className="why-card-text">
              <span className="why-card-title">Bahan Berkualitas dan Higienis</span>
              <span className="why-card-sub">Terdaftar resmi & halal</span>
            </div>
          </div>

          {/* Fitur 3 */}
          <div className="why-snakin-card">
            <div className="why-icon-box amber-circle">
              <Banknote size={22} />
            </div>
            <div className="why-card-text">
              <span className="why-card-title">Harga Terjangkau untuk Semua</span>
              <span className="why-card-sub">Mulai Rp5.000 hemat kantong</span>
            </div>
          </div>

          {/* Fitur 4 */}
          <div className="why-snakin-card">
            <div className="why-icon-box peach-circle">
              <Truck size={22} />
            </div>
            <div className="why-card-text">
              <span className="why-card-title">Pengiriman Cepat ke Seluruh Indonesia</span>
              <span className="why-card-sub">Aman kardus & bubble wrap</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PILAR PROMOSI SNACK.IN */}
      <PromoSection />
    </div>
  );
};

export default HomePage;
