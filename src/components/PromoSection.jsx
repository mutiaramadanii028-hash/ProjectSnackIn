import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Wallet, PackageCheck, ArrowRight, Sparkles } from 'lucide-react';
import { PROMO_SLOGANS } from '../data/productsData';
import '../styles/promo-banner.css';

const PromoSection = () => {
  const getSloganIcon = (iconName) => {
    switch (iconName) {
      case 'Flame':
        return <Flame size={26} color="#D32F2F" />;
      case 'Wallet':
        return <Wallet size={26} color="#E65100" />;
      case 'Package':
        return <PackageCheck size={26} color="#F57F17" />;
      default:
        return <Sparkles size={26} color="var(--snak-orange)" />;
    }
  };

  return (
    <section className="snak-promo-section">
      <div className="container">
        {/* Tiga Pilar Promosi Khas Snack.in */}
        <div className="promo-slogans-grid">
          {PROMO_SLOGANS.map((slogan) => (
            <div
              key={slogan.id}
              className="promo-slogan-card"
              style={{ background: slogan.bg }}
            >
              <div className="slogan-badge-wrap">
                <span className="slogan-tag">{slogan.tag}</span>
                <div className="slogan-icon-box">
                  {getSloganIcon(slogan.icon)}
                </div>
              </div>

              <h3 className="slogan-title" style={{ color: slogan.color }}>
                {slogan.title}
              </h3>

              <p className="slogan-subtitle">{slogan.subtitle}</p>

              <div className="slogan-card-footer">
                <Link to="/katalog" className="slogan-action-link" style={{ color: slogan.color }}>
                  <span>Coba Sekarang</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromoSection;
