import React from 'react';
import { STORE_INFO } from '../data/productsData';

/**
 * Tombol Chat WhatsApp Mengambang (Floating Action Button)
 * Selalu mengarahkan ke nomor WhatsApp resmi baru Snack.in: 6285840043843
 */
const FloatingWhatsApp = () => {
  const waNumber = STORE_INFO.whatsapp.number; // 6285840043843
  const defaultMessage = encodeURIComponent('Halo Admin Snack.in, saya mau tanya seputar produk camilan.');
  const waUrl = `https://wa.me/${waNumber}?text=${defaultMessage}`;

  return (
    <aside aria-label="Bantuan WhatsApp Snack.in">
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="snak-floating-wa-btn"
        aria-label="Hubungi Customer Service Snack.in via WhatsApp"
        title="Chat Customer Service Snack.in di WhatsApp (0858-4004-3843)"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 990,
          backgroundColor: '#25D366',
          color: '#FFFFFF',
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
      </a>
    </aside>
  );
};

export default FloatingWhatsApp;

