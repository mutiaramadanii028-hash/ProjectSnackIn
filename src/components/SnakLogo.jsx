import React from 'react';
import { resolveProductImage } from '../utils/imageHelper';

/**
 * Komponen Logo Asli Snack.in
 * Menggunakan vektor resmi SVG dengan warna identitas:
 * Merah Cabai (#D32F2F), Oranye Camilan (#FF7A00), Kuning Gurih (#FFB800), dan Krem Bersih (#FFFDF7).
 */
const SnakLogo = ({ size = 'md', className = '', showTagline = true, ...props }) => {
  const sizeMap = {
    xs: { height: 36, width: 44 },
    sm: { height: 44, width: 54 },
    md: { height: 56, width: 70 },
    lg: { height: 76, width: 94 },
    xl: { height: 110, width: 135 }
  };

  const dim = sizeMap[size] || sizeMap.md;

  return (
    <div 
      className={`snak-official-logo-box ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: `${dim.height}px`,
        flexShrink: 0
      }}
      {...props}
    >
      <img
        src={resolveProductImage('/snak-logo.svg')}
        alt="Logo Asli Snack.in — Camilan Enak, Gak Perlu Banyak"
        style={{
          height: '100%',
          width: 'auto',
          objectFit: 'contain',
          display: 'block'
        }}
        loading="eager"
      />
    </div>
  );
};

export default SnakLogo;
