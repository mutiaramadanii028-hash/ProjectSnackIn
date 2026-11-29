import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Sparkles, Flame, Percent } from 'lucide-react';
import { PROMO_BANNERS } from '../data/productsData';
import '../styles/promo-banner.css';

const PromoBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero-promo-section">
      <div className="container">
        <div className="hero-grid">
          {/* Main Slider Banner */}
          <div className="main-banner-slider">
            {PROMO_BANNERS.map((banner, index) => (
              <div
                key={banner.id}
                className={`banner-slide ${index === currentSlide ? 'active' : ''}`}
                style={{ background: banner.bgColor }}
              >
                <div className="banner-content">
                  <span className="banner-tag">{banner.tag}</span>
                  <h2 className="banner-title">{banner.title}</h2>
                  <p className="banner-subtitle">{banner.subtitle}</p>
                  <Link to="/katalog" className="banner-cta">
                    {banner.ctaText} <ChevronRight size={16} />
                  </Link>
                </div>

                <div className="banner-image-wrap">
                  <img src={banner.image} alt={banner.title} className="banner-img" />
                </div>
              </div>
            ))}

            <div className="slider-dots">
              {PROMO_BANNERS.map((_, index) => (
                <button
                  key={index}
                  className={`slider-dot ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Slide ke-${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Side Promo Banners (Shopee Style) */}
          <div className="side-banners">
            <Link to="/katalog?promo=flash-sale" className="side-banner-card">
              <div className="side-banner-info">
                <h4>Flash Sale Cemilan</h4>
                <p>Harga heboh serba Rp 10.000-an</p>
                <span className="side-banner-btn">
                  Lihat Promo <ChevronRight size={14} />
                </span>
              </div>
              <div className="side-banner-icon">
                🔥
              </div>
            </Link>

            <Link to="/katalog?kategori=basreng" className="side-banner-card">
              <div className="side-banner-info">
                <h4>Basreng Daun Jeruk</h4>
                <p>Kriuk renyah daun jeruk melimpah</p>
                <span className="side-banner-btn">
                  Beli Sekarang <ChevronRight size={14} />
                </span>
              </div>
              <div className="side-banner-icon">
                🌶️
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
