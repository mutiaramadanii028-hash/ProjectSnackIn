import React, { useState } from 'react';
import { MessageSquare, MapPin, Copy, Check, ExternalLink, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/productsData';
import { WHATSAPP_AUTO_REPLY_MESSAGE } from '../services/orderService';
import { useToast } from '../context/ToastContext';

const WhatsAppAutoReplyCard = ({ order = null, style = {}, className = '' }) => {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(WHATSAPP_AUTO_REPLY_MESSAGE);
    setCopied(true);
    addToast('Pesan balasan otomatis berhasil disalin!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const sharelocText = order?.orderNumber 
    ? `Halo Admin Snack.in, saya mau kirim Share Location untuk pesanan *${order.orderNumber}*:` 
    : 'Halo Admin Snack.in, ini Share Location pengiriman saya:';
  
  const sharelocWaUrl = `https://wa.me/${STORE_INFO.whatsapp.number}?text=${encodeURIComponent(sharelocText)}`;

  return (
    <div 
      className={`wa-auto-reply-card ${className}`}
      style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        border: '2px solid #C8E6C9',
        boxShadow: '0 4px 16px rgba(37, 211, 102, 0.12)',
        overflow: 'hidden',
        textAlign: 'left',
        margin: '20px 0',
        ...style
      }}
    >
      {/* Header Bar Mockup WhatsApp Chat */}
      <div 
        style={{
          background: 'linear-gradient(135deg, #075E54 0%, #128C7E 100%)',
          padding: '12px 18px',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div 
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#FFFFFF',
              color: '#075E54',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '1.1rem',
              flexShrink: 0
            }}
          >
            🍿
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <strong style={{ fontSize: '0.95rem', letterSpacing: '0.3px' }}>Admin Snack.in</strong>
              <span style={{ background: '#25D366', color: '#FFF', fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', fontWeight: 700 }}>
                ✓ Official
              </span>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#E0F2F1' }}>
              Pesan Balasan Otomatis WhatsApp Toko
            </div>
          </div>
        </div>

        <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.18)', padding: '3px 8px', borderRadius: '12px' }}>
          Terhubung WhatsApp Business
        </span>
      </div>

      {/* Body: Gelembung Chat WhatsApp */}
      <div style={{ padding: '18px 20px', background: '#F0F2F5' }}>
        <div 
          style={{
            background: '#FFFFFF',
            borderRadius: '0 12px 12px 12px',
            padding: '14px 16px',
            maxWidth: '100%',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            borderLeft: '4px solid #25D366',
            position: 'relative'
          }}
        >
          {/* Teks Pesan Balasan Resmi Sesuai Ketentuan 1 */}
          <div style={{ fontSize: '0.88rem', lineHeight: '1.6', color: '#111B21', whiteSpace: 'pre-line' }}>
            {WHATSAPP_AUTO_REPLY_MESSAGE}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '0.7rem', color: '#667781' }}>
            <span>Baru saja</span>
            <span style={{ color: '#53BDEB', fontWeight: 800 }}>✓✓</span>
          </div>
        </div>

        {/* Box Edukasi Share Location untuk Pelanggan (Ketentuan 2) */}
        <div 
          style={{
            marginTop: '14px',
            background: '#E8F5E9',
            border: '1.5px dashed #81C784',
            borderRadius: '10px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px'
          }}
        >
          <div 
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: '#2E7D32',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '1px'
            }}
          >
            <MapPin size={16} />
          </div>
          <div style={{ fontSize: '0.82rem', color: '#1B5E20', lineHeight: '1.5' }}>
            <strong>Permintaan Share Location:</strong>
            <p style={{ margin: '2px 0 0', color: '#2E7D32' }}>
              Untuk memastikan titik lokasi pengiriman tidak salah, mohon kirimkan <em>Share Location (Shareloc)</em> Kakak langsung melalui ruang chat WhatsApp ini ke Admin Snack.in.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Aksi */}
      <div 
        style={{
          padding: '12px 18px',
          background: '#FFFFFF',
          borderTop: '1px solid #E0E0E0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <button
          type="button"
          onClick={handleCopyMessage}
          style={{
            background: 'none',
            border: '1px solid #CCC',
            color: '#555',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.76rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          {copied ? <Check size={13} color="#2E7D32" /> : <Copy size={13} />}
          <span>{copied ? 'Pesan Tersalin!' : 'Salin Pesan Balasan'}</span>
        </button>

        <a
          href={sharelocWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            background: '#25D366',
            color: '#FFFFFF',
            padding: '7px 14px',
            borderRadius: '6px',
            textDecoration: 'none',
            fontSize: '0.8rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 6px rgba(37,211,102,0.3)'
          }}
        >
          <Phone size={14} />
          <span>Kirim Shareloc ke WhatsApp Admin</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
};

export default WhatsAppAutoReplyCard;
