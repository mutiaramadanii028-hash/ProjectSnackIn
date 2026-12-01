import React from 'react';
import { useWhatsAppCheckoutRedirect } from '../hooks/useWhatsAppCheckoutRedirect';

/**
 * Tombol Chat WhatsApp Mengambang (Floating Action Button)
 * Mewajibkan pelanggan memasukkan produk ke keranjang & mengisi Checkout & Pemesanan WhatsApp.
 */
const FloatingWhatsApp = () => {
  const handleWhatsAppClick = useWhatsAppCheckoutRedirect();

  return (
    <aside aria-label="Bantuan WhatsApp Snack.in">
      <button
        type="button"
        onClick={handleWhatsAppClick}
        className="snak-floating-wa-btn"
        aria-label="Checkout & Pemesanan WhatsApp Snack.in"
        title="Masukkan camilan ke keranjang & isi Checkout & Pemesanan WhatsApp"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 990,
          backgroundColor: '#25D366',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '50px',
          padding: '12px 18px 12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 4px 16px rgba(37, 211, 102, 0.4)',
          textDecoration: 'none',
          fontWeight: 700,
          fontSize: '0.88rem',
          transition: 'all 0.25s ease',
          cursor: 'pointer'
        }}
      >
        {/* Ikon WhatsApp Resmi */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <span className="wa-floating-label">Chat WhatsApp</span>
      </button>
    </aside>
  );
};

export default FloatingWhatsApp;

