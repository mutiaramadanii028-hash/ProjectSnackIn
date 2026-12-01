import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Phone, 
  ArrowRight, 
  Heart, 
  Truck, 
  Star,
  Sparkles
} from 'lucide-react';
import { STORE_INFO, PRODUCTS_DATA } from '../data/productsData';
import { useWhatsAppCheckoutRedirect } from '../hooks/useWhatsAppCheckoutRedirect';
import ProductImage from './ProductImage';
import '../styles/hero.css';

const HeroSection = () => {
  const handleWhatsAppOrderClick = useWhatsAppCheckoutRedirect();

  return (
    <section className="snak-hero-clean-section">
      <div className="container hero-clean-container">
        {/* Kolom Kiri: Headline & Call To Action */}
        <div className="hero-clean-left">
          {/* Badge Tagline Ceria Berwarna Kuning & Oranye Logo */}
          <div className="hero-badge-pill">
            <span className="hero-badge-flame">🌶️</span>
            <span className="hero-badge-text">Spesialis Camilan Kiloan Renyah & Bumbu Melimpah</span>
          </div>

          <div className="hero-title-group">
            <h1 className="hero-heading-top">Lagi Pengen Ngemil?</h1>
            <h1 className="hero-heading-main">Snack.in Aja!</h1>
          </div>

          <p className="hero-body-text">
            Sensasi camilan renyah, gurih, dan pedas nagih khas nusantara. 
            Dibalut bumbu cabai asli dan daun jeruk segar melimpah. 
            Kemasan standing pouch kedap udara mulai <strong>Rp5.000</strong>!
          </p>

          {/* Tombol Aksi Bersih & Menarik */}
          <div className="hero-cta-group">
            <Link to="/katalog" className="btn-hero-primary">
              <ShoppingBag size={18} />
              <span>Lihat Produk Camilan</span>
              <ArrowRight size={17} />
            </Link>

            <button
              type="button"
              onClick={handleWhatsAppOrderClick}
              className="btn-hero-wa"
            >
              <Phone size={18} color="var(--snak-green-ready)" />
              <span>Pesan Cepat via WhatsApp</span>
            </button>
          </div>

          {/* 3 Pilar Kepercayaan (Aksen Oranye, Merah & Kuning Logo) */}
          <div className="hero-trust-row">
            <div className="trust-card-item">
              <span className="trust-icon-pill icon-red">
                <Heart size={15} fill="#D32F2F" color="#D32F2F" />
              </span>
              <div className="trust-info">
                <strong>100% Pilihan</strong>
                <span>Rasa Bikin Nagih</span>
              </div>
            </div>

            <div className="trust-card-item">
              <span className="trust-icon-pill icon-orange">
                <Truck size={15} color="#FF7A00" />
              </span>
              <div className="trust-info">
                <strong>Pengiriman Cepat</strong>
                <span>Aman Bubble Wrap</span>
              </div>
            </div>

            <div className="trust-card-item">
              <span className="trust-icon-pill icon-yellow">
                <Star size={15} fill="#FFB800" color="#FFB800" />
              </span>
              <div className="trust-info">
                <strong>Mulai Rp5.000</strong>
                <span>Porsi 75g - 500g</span>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Showcase Camilan Bersih & Menggugah Selera */}
        <div className="hero-clean-right">
          {/* Latar Belakang Cahaya Hangat Lembut */}
          <div className="hero-warm-glow"></div>

          <div className="hero-showcase-box">
            {/* Pouch 1: Makaroni Balado */}
            <div className="hero-pouch-card pouch-front">
              <div className="pouch-top-tag">
                <span className="pouch-brand-tag">Snack.in</span>
                <span className="pouch-flavor-tag">MAKARONI BALADO</span>
              </div>
              <ProductImage
                src="/mb.full.jpg"
                alt="Snack.in Makaroni Balado"
                className="pouch-photo"
                category="makaroni-pedas"
              />
              <div className="pouch-footer-tag">
                <span>Renyah • Daun Jeruk</span>
              </div>
            </div>

            {/* Pouch 2: Keripik Kaca Balado (Stok Habis / Abu-abu) */}
            <div className="hero-pouch-card pouch-back">
              <div className="pouch-top-tag">
                <span className="pouch-brand-tag">Snack.in</span>
                <span className="pouch-flavor-tag">KERIPIK KACA</span>
              </div>
              <ProductImage
                src="/krbl.full.jpeg"
                alt="Snack.in Keripik Kaca"
                className="pouch-photo is-out-of-stock-grayscale"
                category="keripik-kaca"
                grayscale={true}
              />
              <div className="pouch-footer-tag" style={{ background: '#FEE2E2', color: '#DC2626', fontWeight: 800 }}>
                <span>Stok Habis</span>
              </div>
            </div>

            {/* Mangkok Camilan Fresh Fried di Depan */}
            <div className="hero-bowl-card">
              <ProductImage
                src="/Bspdj.full.png"
                alt="Mangkok Camilan Fresh Snack.in"
                className="bowl-photo"
                category="basreng"
              />
              <div className="bowl-ribbon">
                <Sparkles size={14} color="#FFD54F" />
                <span>Goreng Fresh Setiap Hari</span>
              </div>
            </div>

            {/* Aksen Partikel Rempah */}
            <div className="floating-bubble bubble-1">🍟</div>
            <div className="floating-bubble bubble-2">🌶️</div>
            <div className="floating-bubble bubble-3">✨</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
