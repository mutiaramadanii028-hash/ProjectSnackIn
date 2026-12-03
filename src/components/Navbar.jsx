import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Flame, 
  Search, 
  ShoppingCart, 
  ChevronDown, 
  Sparkles, 
  Tag, 
  Layers, 
  Utensils, 
  Zap, 
  Smile, 
  ExternalLink,
  ShieldCheck 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { STORE_INFO, getActiveCategories } from '../data/productsData';
import SnakLogo from './SnakLogo';
import '../styles/navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItemCount } = useCart();

  const [categories, setCategories] = useState(() => getActiveCategories());
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isProductOpen, setIsProductOpen] = useState(false);
  const [isMobileCategoryOpen, setIsMobileCategoryOpen] = useState(false);

  const categoryMenuRef = useRef(null);
  const productMenuRef = useRef(null);
  const mobileCategoryMenuRef = useRef(null);
  const categoryTimeoutRef = useRef(null);
  const productTimeoutRef = useRef(null);
  const categoryWasHoveredRef = useRef(false);
  const productWasHoveredRef = useRef(false);

  // Ambil query search dari URL jika ada
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) setSearchKeyword(q);
  }, [location.search]);

  // Sinkronkan hitungan kategori dinamis saat katalog dari Supabase dimuat/diperbarui
  useEffect(() => {
    const syncCategories = () => setCategories(getActiveCategories());
    window.addEventListener('snakin_products_updated', syncCategories);
    return () => window.removeEventListener('snakin_products_updated', syncCategories);
  }, []);

  // Handle klik di luar dropdown menu (desktop & mobile)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target)) {
        setIsCategoryOpen(false);
      }
      if (productMenuRef.current && !productMenuRef.current.contains(event.target)) {
        setIsProductOpen(false);
      }
      if (mobileCategoryMenuRef.current && !mobileCategoryMenuRef.current.contains(event.target)) {
        setIsMobileCategoryOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  // Bersihkan timeout saat komponen unmount
  useEffect(() => {
    return () => {
      if (categoryTimeoutRef.current) clearTimeout(categoryTimeoutRef.current);
      if (productTimeoutRef.current) clearTimeout(productTimeoutRef.current);
    };
  }, []);

  // Navigasi langsung ke kategori camilan
  const handleSelectCategory = (categoryId) => {
    setIsCategoryOpen(false);
    setIsMobileCategoryOpen(false);
    if (categoryId === 'semua') {
      navigate('/katalog');
    } else {
      navigate(`/katalog?kategori=${categoryId}`);
    }
  };

  // Navigasi langsung ke menu produk
  const handleSelectProduct = (path) => {
    setIsProductOpen(false);
    navigate(path);
  };

  // Handler interaksi dropdown Kategori (Desktop)
  const handleCategoryMouseEnter = () => {
    if (categoryTimeoutRef.current) clearTimeout(categoryTimeoutRef.current);
    setIsCategoryOpen(true);
    categoryWasHoveredRef.current = true;
    setTimeout(() => {
      categoryWasHoveredRef.current = false;
    }, 400);
  };

  const handleCategoryMouseLeave = () => {
    categoryTimeoutRef.current = setTimeout(() => {
      setIsCategoryOpen(false);
    }, 250);
  };

  const handleCategoryButtonClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (categoryTimeoutRef.current) clearTimeout(categoryTimeoutRef.current);
    if (categoryWasHoveredRef.current && isCategoryOpen) {
      setIsCategoryOpen(true);
      categoryWasHoveredRef.current = false;
    } else {
      setIsCategoryOpen((prev) => !prev);
    }
    setIsProductOpen(false);
  };

  // Handler interaksi dropdown Produk (Desktop)
  const handleProductMouseEnter = () => {
    if (productTimeoutRef.current) clearTimeout(productTimeoutRef.current);
    setIsProductOpen(true);
    productWasHoveredRef.current = true;
    setTimeout(() => {
      productWasHoveredRef.current = false;
    }, 400);
  };

  const handleProductMouseLeave = () => {
    productTimeoutRef.current = setTimeout(() => {
      setIsProductOpen(false);
    }, 250);
  };

  const handleProductButtonClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (productTimeoutRef.current) clearTimeout(productTimeoutRef.current);
    if (productWasHoveredRef.current && isProductOpen) {
      setIsProductOpen(true);
      productWasHoveredRef.current = false;
    } else {
      setIsProductOpen((prev) => !prev);
    }
    setIsCategoryOpen(false);
  };

  // Handler interaksi dropdown Kategori (Mobile / Layar Kecil)
  const handleMobileCategoryToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMobileCategoryOpen((prev) => !prev);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/katalog?q=${encodeURIComponent(searchKeyword.trim())}`);
    } else {
      navigate('/katalog');
    }
  };

  const isCurrentPath = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="snak-header">
      {/* Main Navbar Header */}
      <div className="header-main">
        <div className="container header-main-content">
          {/* Logo Asli Snack.in Tanpa Mengubah Warna, Bentuk, atau Desainnya */}
          <Link to="/" className="brand-logo" aria-label="Snack.in Beranda">
            <SnakLogo size="md" />
          </Link>

          {/* Navigation Menu Tengah (Desktop) */}
          <nav className="header-nav-center">
            {/* Beranda */}
            <Link
              to="/"
              className={`nav-menu-pill ${location.pathname === '/' ? 'active' : ''}`}
            >
              Beranda
            </Link>

            {/* Dropdown Produk */}
            <div 
              className="nav-dropdown-wrap" 
              ref={productMenuRef}
              onMouseEnter={handleProductMouseEnter}
              onMouseLeave={handleProductMouseLeave}
            >
              <button
                type="button"
                className={`nav-menu-btn ${isProductOpen || location.pathname.startsWith('/katalog') ? 'active-text' : ''}`}
                onClick={handleProductButtonClick}
                aria-expanded={isProductOpen}
              >
                <span>Produk</span>
                <ChevronDown size={14} className={`dropdown-arrow ${isProductOpen ? 'rotate' : ''}`} />
              </button>

              {isProductOpen && (
                <div className="nav-dropdown-card">
                  <button
                    type="button"
                    className="dropdown-card-item dropdown-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct('/katalog?kategori=basreng');
                    }}
                  >
                    <span className="cat-drop-emoji">🍟</span>
                    <div>
                      <div className="dropdown-item-title">Basreng (Bakso Goreng)</div>
                      <div className="dropdown-item-sub">Pedas, Balado, Original — 150g Rp9.000 (Paketan Rp8.000)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="dropdown-card-item dropdown-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct('/katalog?kategori=makaroni-pedas');
                    }}
                  >
                    <span className="cat-drop-emoji">🌶️</span>
                    <div>
                      <div className="dropdown-item-title">Makaroni Pedas</div>
                      <div className="dropdown-item-sub">Pedas, Balado, Original — 150g Rp6.000 (Paketan Rp5.000)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="dropdown-card-item dropdown-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct('/katalog?kategori=sosis-goreng');
                    }}
                  >
                    <span className="cat-drop-emoji">🌭</span>
                    <div>
                      <div className="dropdown-item-title">Sosis Goreng (Sosreng)</div>
                      <div className="dropdown-item-sub">Pedas/Balado Rp8.000, Original Rp6.000 (150g Ready)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="dropdown-card-item dropdown-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct('/katalog?kategori=paket-bundling');
                    }}
                  >
                    <span className="cat-drop-emoji">📦</span>
                    <div>
                      <div className="dropdown-item-title">Paket Hemat Camilan</div>
                      <div className="dropdown-item-sub">Paket 2 Pouch & 3 Pouch 150g Murah</div>
                    </div>
                  </button>

                  <div style={{ height: '1px', background: 'var(--snak-cream-border)', margin: '4px 0' }} />

                  <button
                    type="button"
                    className="dropdown-card-item dropdown-card-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectProduct('/katalog');
                    }}
                  >
                    <Sparkles size={16} color="var(--snak-brick)" />
                    <div>
                      <div className="dropdown-item-title">Semua Katalog Camilan</div>
                      <div className="dropdown-item-sub">Lihat seluruh produk & varian Snack.in</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Dropdown Kategori */}
            <div 
              className="nav-dropdown-wrap" 
              ref={categoryMenuRef}
              onMouseEnter={handleCategoryMouseEnter}
              onMouseLeave={handleCategoryMouseLeave}
            >
              <button
                type="button"
                className={`nav-menu-btn ${isCategoryOpen ? 'active-text' : ''}`}
                onClick={handleCategoryButtonClick}
                aria-expanded={isCategoryOpen}
              >
                <span>Kategori</span>
                <ChevronDown size={14} className={`dropdown-arrow ${isCategoryOpen ? 'rotate' : ''}`} />
              </button>

              {isCategoryOpen && (
                <div className="nav-dropdown-card">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className="dropdown-card-item dropdown-card-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectCategory(cat.id);
                      }}
                    >
                      <span className="cat-drop-emoji">{cat.emoji}</span>
                      <div>
                        <div className="dropdown-item-title">{cat.name}</div>
                        <div className="dropdown-item-sub">{cat.count} menu pilihan</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Menu Pesanan Pelanggan */}
            <Link
              to="/pesanan"
              className={`nav-menu-pill ${location.pathname.startsWith('/pesanan') ? 'active' : ''}`}
            >
              Pesanan
            </Link>
          </nav>

          {/* Kolom Kanan: Search Bar Pill, Tombol Admin & Keranjang Belanja */}
          <div className="header-right-tools">
            {/* Search Pill Input */}
            <form className="search-pill-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="search-pill-input"
                placeholder="Cari camilan favorit..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                aria-label="Cari camilan favorit"
              />
              <button type="submit" className="search-pill-btn" aria-label="Tombol cari">
                <Search size={16} />
              </button>
            </form>

            {/* Tombol Cepat Akses Admin */}
            <Link
              to="/admin"
              className="nav-admin-quick-btn"
              title="Panel Pengelolaan Admin Snack.in"
              aria-label="Panel Pengelolaan Admin"
            >
              <ShieldCheck size={16} />
              <span className="admin-quick-text">Admin</span>
            </Link>

            {/* Tombol Keranjang Belanja */}
            <Link to="/keranjang" className="cart-circle-btn" aria-label="Keranjang Belanja">
              <ShoppingCart size={22} />
              {totalItemCount > 0 && (
                <span className="cart-circle-badge">
                  {totalItemCount > 99 ? '99+' : totalItemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Sub-bar Navigasi Menu Responsif (Tampil di Layar HP & Tablet agar Menu Selalu Terlihat di Deploy) */}
      <div className="header-mobile-nav">
        <div className="container header-mobile-nav-inner">
          <Link
            to="/"
            className={`mobile-nav-pill ${location.pathname === '/' ? 'active' : ''}`}
          >
            Beranda
          </Link>
          <Link
            to="/katalog"
            className={`mobile-nav-pill ${location.pathname.startsWith('/katalog') ? 'active' : ''}`}
          >
            Produk
          </Link>
          <div className="mobile-nav-cat-dropdown" ref={mobileCategoryMenuRef}>
            <button
              type="button"
              className={`mobile-nav-pill ${isMobileCategoryOpen ? 'active' : ''}`}
              onClick={handleMobileCategoryToggle}
              aria-expanded={isMobileCategoryOpen}
            >
              <span>Kategori</span>
              <ChevronDown size={12} className={isMobileCategoryOpen ? 'rotate' : ''} />
            </button>
            {isMobileCategoryOpen && (
              <div className="mobile-dropdown-card">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="mobile-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectCategory(cat.id);
                    }}
                  >
                    <span className="cat-drop-emoji">{cat.emoji}</span>
                    <span className="mobile-cat-name">{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link
            to="/pesanan"
            className={`mobile-nav-pill ${location.pathname.startsWith('/pesanan') ? 'active' : ''}`}
          >
            Pesanan
          </Link>
          <Link
            to="/admin"
            className={`mobile-nav-pill mobile-nav-admin-pill ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
            title="Panel Admin Snack.in"
          >
            <ShieldCheck size={12} />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
