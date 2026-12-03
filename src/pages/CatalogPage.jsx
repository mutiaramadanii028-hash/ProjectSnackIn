import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getActiveCategories, getActiveProducts } from '../data/productsData';
import '../styles/catalog.css';

const CatalogPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeProducts, setActiveProducts] = useState(() => getActiveProducts());
  const [categories, setCategories] = useState(() => getActiveCategories());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [sortBy, setSortBy] = useState('terkait');
  const [onlyFlashSale, setOnlyFlashSale] = useState(false);

  // Dengarkan perubahan produk yang dilakukan oleh Admin / Supabase sync
  useEffect(() => {
    const handleProductsUpdated = () => {
      setActiveProducts(getActiveProducts());
      setCategories(getActiveCategories());
    };
    window.addEventListener('snakin_products_updated', handleProductsUpdated);
    window.addEventListener('storage', handleProductsUpdated);
    return () => {
      window.removeEventListener('snakin_products_updated', handleProductsUpdated);
      window.removeEventListener('storage', handleProductsUpdated);
    };
  }, []);

  // Parse parameter URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    const kategori = params.get('kategori');
    const sort = params.get('sort');
    const promo = params.get('promo');

    setSearchQuery(q || '');
    setSelectedCategory(kategori || 'semua');
    setSortBy(sort || 'terkait');
    setOnlyFlashSale(promo === 'flash-sale');
  }, [location.search]);

  // Filter & Sorting Logic
  const filteredProducts = useMemo(() => {
    let result = [...activeProducts];

    // Filter Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.categoryName.toLowerCase().includes(query)
      );
    }

    // Filter Kategori
    if (selectedCategory && selectedCategory !== 'semua') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Filter Flash Sale (jika navigasi via link promo)
    if (onlyFlashSale) {
      result = result.filter((p) => p.isFlashSale);
    }

    // Pengurutan (Sorting)
    switch (sortBy) {
      case 'terlaris':
        result.sort((a, b) => b.soldCount - a.soldCount);
        break;
      case 'terbaru':
        result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'harga-termurah':
        result.sort((a, b) => (a.minPrice || a.price) - (b.minPrice || b.price));
        break;
      case 'harga-termahal':
        result.sort((a, b) => (b.minPrice || b.price) - (a.minPrice || a.price));
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'terkait':
      default:
        break;
    }

    return result;
  }, [activeProducts, searchQuery, selectedCategory, sortBy, onlyFlashSale]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('semua');
    setSortBy('terkait');
    setOnlyFlashSale(false);
    navigate('/katalog');
  };

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Demo data notice */}
      <div className="demo-data-notice" style={{ marginTop: '20px' }}>
        <Info size={18} />
        <span>
          <strong>Katalog Camilan Kiloan:</strong> Seluruh camilan resmi Snack.in tersedia dalam pilihan ukuran 150 gram siap kirim. Klik pada produk untuk melihat varian dan harga dinamisnya.
        </span>
      </div>

      <div className="catalog-page-layout">
        {/* Bagian Utama Katalog */}
        <main className="catalog-main">
          {/* Quick Category Filter Pills (Sangat Mudah Digunakan di HP & Layar Sentuh) */}
          <div className="catalog-category-tabs" aria-label="Filter Kategori Camilan">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`catalog-cat-pill ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    if (cat.id === 'semua') {
                      navigate('/katalog');
                    } else {
                      navigate(`/katalog?kategori=${cat.id}`);
                    }
                  }}
                >
                  <span className="cat-pill-emoji">{cat.emoji}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Header Sorting Bar */}
          <div className="catalog-content-header">
            <div className="sort-group">
              <span className="sort-label">Urutkan:</span>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'terkait' ? 'active' : ''}`}
                onClick={() => setSortBy('terkait')}
              >
                Pilihan
              </button>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'terlaris' ? 'active' : ''}`}
                onClick={() => setSortBy('terlaris')}
              >
                Terlaris
              </button>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'terbaru' ? 'active' : ''}`}
                onClick={() => setSortBy('terbaru')}
              >
                Terbaru
              </button>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'harga-termurah' ? 'active' : ''}`}
                onClick={() => setSortBy('harga-termurah')}
              >
                Harga Termurah
              </button>
              <button
                type="button"
                className={`sort-btn ${sortBy === 'harga-termahal' ? 'active' : ''}`}
                onClick={() => setSortBy('harga-termahal')}
              >
                Harga Termahal
              </button>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--snak-text-muted)' }}>
              Menampilkan <strong>{filteredProducts.length}</strong> camilan
            </div>
          </div>

          {/* Info Filter Aktif */}
          {(searchQuery || (selectedCategory && selectedCategory !== 'semua')) && (
            <div className="catalog-search-info">
              {searchQuery && (
                <span>Hasil pencarian: "<strong>{searchQuery}</strong>" </span>
              )}
              {selectedCategory && selectedCategory !== 'semua' && (
                <span>Kategori: <strong>{categories.find(c => c.id === selectedCategory)?.name || selectedCategory}</strong> </span>
              )}
              <button 
                type="button" 
                onClick={handleResetFilters} 
                style={{ marginLeft: '10px', background: 'none', border: 'none', color: 'var(--snak-red)', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700 }}
              >
                Tampilkan Semua
              </button>
            </div>
          )}

          {/* Grid Produk Mengisi Ruang Penuh */}
          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <div className="catalog-empty-icon">🔍</div>
              <h3>Camilan yang Anda cari tidak ditemukan</h3>
              <p>Coba gunakan kata kunci lain seperti "Basreng", "Makaroni", "Sosis", atau klik tombol di bawah untuk menampilkan seluruh camilan.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
              >
                Tampilkan Semua Camilan
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CatalogPage;
