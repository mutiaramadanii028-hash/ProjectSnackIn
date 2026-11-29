import React from 'react';
import { Clock } from 'lucide-react';
import { WEIGHT_NOTICE_MESSAGE, formatWeightDisplay } from '../utils/weightHelper';

/**
 * Komponen Banner Pemberitahuan Estimasi Waktu Pesanan > 1 Kg
 * Sesuai ketentuan resmi Snack.in:
 * "Informasi Pesanan: Total pesanan Anda melebihi 1 kg. Pesanan membutuhkan waktu persiapan sekitar 2–3 hari sebelum dikirim. Terima kasih atas pengertiannya."
 */
const WeightPreparationNotice = ({ totalWeightInGrams = null, style = {}, className = '' }) => {
  return (
    <div 
      className={`weight-prep-notice-banner ${className}`}
      style={{
        background: '#FFF9ED',
        border: '1.5px solid #FFB74D',
        borderRadius: '12px',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        margin: '12px 0 16px',
        boxShadow: '0 2px 8px rgba(230, 81, 0, 0.06)',
        ...style
      }}
      role="alert"
      aria-live="polite"
    >
      <div 
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: '#FFE082',
          color: '#E65100',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '1px'
        }}
      >
        <Clock size={18} />
      </div>
      <div style={{ flex: 1, fontSize: '0.88rem', lineHeight: '1.5', color: '#5D4037' }}>
        <p style={{ margin: 0, fontWeight: 500 }}>
          <strong style={{ color: '#E65100', fontWeight: 800 }}>Informasi Pesanan: </strong>
          Total pesanan Anda melebihi 1 kg. Pesanan membutuhkan waktu persiapan sekitar 2-3 hari sebelum dikirim. Terima kasih atas pengertiannya.
        </p>
        {totalWeightInGrams && totalWeightInGrams > 1000 && (
          <div style={{ marginTop: '6px', fontSize: '0.78rem', color: '#E65100', fontWeight: 700 }}>
            📦 Total Berat Pesanan: <strong>{formatWeightDisplay(totalWeightInGrams)}</strong>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeightPreparationNotice;

