import React, { useState, useEffect } from 'react';
import { resolveProductImage, DEFAULT_FALLBACK_IMAGE } from '../utils/imageHelper';

/**
 * Komponen Reusable untuk Menampilkan Foto Produk Snack.in
 * Memenuhi Ketentuan:
 * 5. Tidak menanamkan alamat foto secara permanen di banyak komponen React
 * 6. Siap menerima sumber foto dari backend (Proses 2)
 * 7. Menampilkan gambar cadangan yang rapi jika foto belum tersedia atau gagal dimuat
 */
const ProductImage = ({
  src,
  alt = 'Foto Camilan Snack.in',
  className = '',
  category = 'basreng',
  style = {},
  loading = 'lazy',
  grayscale = false,
  ...restProps
}) => {
  const resolvedInitialSrc = resolveProductImage(src, category);
  const [currentSrc, setCurrentSrc] = useState(resolvedInitialSrc);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const resolved = resolveProductImage(src, category);
    setCurrentSrc(resolved);
    setHasError(false);
  }, [src, category]);

  const handleImageError = () => {
    const sosrengFallbacks = {
      'so.full.jpg': '/so.full.png',
      'sbbq.full.jpg': '/sbbq.full.png',
      'sb.full.jpg': '/sb.full.png',
      'sp.full.jpg': '/sp.full.png',
      'skp.full.jpg': '/skp.full.png',
      'sm.full.jpg': '/sm.full.png',
      'sbbq.500.jpg': '/500gr.jpg',
    };
    for (const [key, fallbackPath] of Object.entries(sosrengFallbacks)) {
      if (currentSrc && currentSrc.endsWith(key)) {
        setCurrentSrc(resolveProductImage(fallbackPath, category));
        return;
      }
    }
    if (!hasError) {
      setHasError(true);
      setCurrentSrc(DEFAULT_FALLBACK_IMAGE);
    }
  };

  const finalStyle = {
    ...(grayscale ? { filter: 'grayscale(100%)', WebkitFilter: 'grayscale(100%)' } : {}),
    ...style
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={`snak-product-image ${className} ${hasError ? 'is-fallback' : ''} ${grayscale ? 'is-out-of-stock-grayscale' : ''}`}
      style={finalStyle}
      loading={loading}
      onError={handleImageError}
      {...restProps}
    />
  );
};

export default ProductImage;
