import React from 'react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../data/productsData';
import ProductImage from './ProductImage';
import '../styles/product-card.css';

const ProductCard = ({ product }) => {
  const readyVariants = (product.sizeVariants || []).filter((sv) => (Number(sv.stock) || 0) > 0);
  const active150Variant =
    readyVariants[0] ||
    (product.sizeVariants || []).find((sv) => sv.weight === '150g' || (sv.size || '').includes('150')) ||
    product.sizeVariants?.[0];

  const lowestPrice =
    readyVariants.length > 0
      ? Math.min(...readyVariants.map((sv) => sv.price))
      : (product.minPrice || active150Variant?.price || product.price);

  const bundlePrice = active150Variant?.bundlePrice || null;

  const totalStock = product.sizeVariants && product.sizeVariants.length > 0
    ? product.sizeVariants.reduce((sum, sv) => sum + (Number(sv.stock) || 0), 0)
    : (Number(product.stock) || 0);

  const isOutOfStock = totalStock <= 0;

  return (
    <div className={`snak-product-reference-card ${isOutOfStock ? 'is-card-out-of-stock' : ''}`}>
      <Link to={`/produk/${product.id}`} className="card-link-wrapper" aria-label={`Lihat detail ${product.name}`}>
        {/* Gambar Produk dengan Rounded Corner 12px dan Padding Frame */}
        <div className="card-image-box">
          {isOutOfStock ? (
            <span className="card-badge-ready out-of-stock">
              <span className="ready-bullet empty"></span> Stok Habis
            </span>
          ) : (
            <span className="card-badge-ready">
              <span className="ready-bullet"></span>{' '}
              {product.category === 'paket-bundling' ? 'Stok Ready' : `Stok: ${totalStock} bks`}
            </span>
          )}

          <ProductImage
            src={product.mainImage || product.image}
            alt={product.name}
            category={product.category}
            className={`card-main-img ${isOutOfStock ? 'is-out-of-stock-grayscale' : ''}`}
            grayscale={isOutOfStock}
            style={isOutOfStock ? { filter: 'grayscale(100%)', WebkitFilter: 'grayscale(100%)' } : {}}
            loading="lazy"
          />
        </div>

        {/* Informasi Produk */}
        <div className="card-body">
          <h3 className="card-title" title={product.name}>
            {product.name}
          </h3>

          <div className="card-price-row" style={{ flexDirection: 'column', gap: '3px', marginBottom: '4px' }}>
            <span className="card-price-value">{formatRupiah(lowestPrice)}</span>
            {!isOutOfStock && bundlePrice && (
              <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#16A34A' }}>
                Paketan: {formatRupiah(bundlePrice)}/bks
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
