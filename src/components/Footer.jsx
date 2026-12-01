import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Flame, 
  Phone, 
  Mail, 
  ArrowRight,
  Heart
} from 'lucide-react';
import SnakLogo from './SnakLogo';
import { STORE_INFO } from '../data/productsData';
import { useToast } from '../context/ToastContext';
import { useWhatsAppCheckoutRedirect } from '../hooks/useWhatsAppCheckoutRedirect';
import '../styles/footer.css';

const Footer = () => {
  const { addToast } = useToast();
  const handleWhatsAppRedirect = useWhatsAppCheckoutRedirect();
  const [emailInput, setEmailInput] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      addToast('Terima kasih! Email Anda telah terdaftar untuk promo Snack.in.', 'success');
      setEmailInput('');
    }
  };

  return (
    <footer className="snak-reference-footer">
      <div className="container footer-reference-container">
        {/* Kolom 1: Logo Brand Resmi & Tagline */}
        <div className="footer-col-brand-reference">
          <Link to="/" className="footer-brand-logo-ref" aria-label="Snack.in Beranda">
            <SnakLogo size="sm" showTagline={false} />
            <div className="footer-brand-text-block">
              <span className="footer-brand-title-ref">Snack.in</span>
              <span className="footer-brand-subtag">Camilan Enak, Gak Perlu Banyak.</span>
            </div>
          </Link>
          <p className="footer-brand-tagline-ref">
            Spesialis camilan kiloan renyah, gurih, dan pedas nagih khas nusantara. Dikemas higienis dengan bumbu rempah pilihan mulai Rp5.000!
          </p>
        </div>

        {/* Kolom 2: Menu Navigasi */}
        <div className="footer-col-nav">
          <h4 className="footer-col-heading">Menu</h4>
          <ul className="footer-links-list">
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/katalog">Produk</Link></li>
            <li><Link to="/pesanan">Pesanan Pelanggan</Link></li>
            <li><Link to="/admin">Panel Admin</Link></li>
            <li><a href="#kenapa-snackin">Tentang Kami</a></li>
            <li>
              <a
                href="#checkout-whatsapp"
                onClick={(e) => {
                  e.preventDefault();
                  handleWhatsAppRedirect();
                }}
              >
                Kontak
              </a>
            </li>
          </ul>
        </div>

        {/* Kolom 3: Kategori Camilan */}
        <div className="footer-col-nav">
          <h4 className="footer-col-heading">Kategori</h4>
          <ul className="footer-links-list">
            <li><Link to="/katalog?kategori=basreng">Basreng</Link></li>
            <li><Link to="/katalog?kategori=keripik-kaca">Keripik Kaca</Link></li>
            <li><Link to="/katalog?kategori=sosis-goreng">Sosis Goreng</Link></li>
            <li><Link to="/katalog?kategori=makaroni-pedas">Makaroni Pedas</Link></li>
          </ul>
        </div>

        {/* Kolom 4: Hubungi Kami */}
        <div className="footer-col-nav">
          <h4 className="footer-col-heading">Hubungi Kami</h4>
          <ul className="footer-contact-list-ref">
            <li>
              <Phone size={14} className="contact-icon-ref" />
              <a
                href="#checkout-whatsapp"
                onClick={(e) => {
                  e.preventDefault();
                  handleWhatsAppRedirect();
                }}
              >
                {STORE_INFO.whatsapp.formatted}
              </a>
            </li>
            <li>
              <svg 
                className="contact-icon-ref" 
                width="14" 
                height="14" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                @snack.in
              </a>
            </li>
            <li>
              <Mail size={14} className="contact-icon-ref" />
              <a href={`mailto:${STORE_INFO.email}`}>
                snackin@gmail.com
              </a>
            </li>
          </ul>
        </div>

        {/* Kolom 5: Dapatkan Promo Menarik! */}
        <div className="footer-col-promo-ref">
          <div className="promo-heading-wrap">
            <h4 className="footer-col-heading">Dapatkan Promo Menarik!</h4>
            <Heart size={16} fill="#FFB800" color="#FFB800" className="heart-doodle" />
          </div>
          <p className="promo-subtext">Masukkan email kamu!</p>

          <form className="footer-email-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              className="footer-email-input"
              placeholder="Email Anda"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            <button type="submit" className="footer-email-btn" aria-label="Langganan email promo">
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="footer-bottom-reference">
        <p>© 2025 Snack.in. Semua Hak Dilindungi.</p>
      </div>
    </footer>
  );
};

export default Footer;
