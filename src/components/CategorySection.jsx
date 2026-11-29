import React from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import '../styles/categories.css';

const CATEGORY_ITEMS = [
  {
    id: 'basreng',
    name: 'Basreng',
    image: '/Bspdj.full.png',
    emoji: '🍟'
  },
  {
    id: 'makaroni-pedas',
    name: 'Makaroni Pedas',
    image: '/mp.full.jpg',
    emoji: '🌶️'
  },
  {
    id: 'sosis-goreng',
    name: 'Sosis Goreng',
    image: '/so.full.jpg',
    emoji: '🌭'
  },
  {
    id: 'paket-bundling',
    name: 'Paket Hemat',
    image: '/ak_hematkos 75.png',
    emoji: '📦'
  },
  {
    id: 'keripik-kaca',
    name: 'Keripik Kaca',
    image: '/krp.full.jpeg',
    emoji: '🥓'
  },
  {
    id: 'camilan-lain',
    name: 'Camilan Lainnya',
    image: '/ks.full.jpeg',
    emoji: '🥣'
  }
];

const CategorySection = () => {
  return (
    <section className="category-reference-section">
      <div className="container">
        {/* Section Header: 🍿 Kategori Camilan & Lihat Semua -> */}
        <div className="category-section-header">
          <div className="category-header-title">
            <span className="category-header-icon">🍿</span>
            <h2>Kategori Camilan</h2>
          </div>
          <Link to="/katalog" className="category-header-link">
            Lihat Semua →
          </Link>
        </div>

        {/* Grid 5 Kartu Kategori Sesuai Referensi Visual */}
        <div className="category-card-reference-grid">
          {CATEGORY_ITEMS.map((cat) => {
            const isCatOutOfStock = cat.id === 'keripik-kaca' || cat.id === 'camilan-lain';
            return (
              <Link
                key={cat.id}
                to={`/katalog?kategori=${cat.id}`}
                className={`category-reference-card ${isCatOutOfStock ? 'is-cat-out-of-stock' : ''}`}
              >
                <div className="category-dish-box">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className={`category-dish-img ${isCatOutOfStock ? 'is-out-of-stock-grayscale' : ''}`}
                    grayscale={isCatOutOfStock}
                    category={cat.id}
                  />
                </div>
                <h3 className="category-card-name">
                  <span className="category-emoji" aria-hidden="true">{cat.emoji}</span>
                  <span className="category-title-text">{cat.name}</span>
                  {isCatOutOfStock && (
                    <span style={{ fontSize: '0.68rem', color: '#DC2626', fontWeight: 800, display: 'block', marginTop: '2px' }}>
                      (Stok Habis)
                    </span>
                  )}
                </h3>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
