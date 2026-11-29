import React from 'react';
import { Link } from 'react-router-dom';
import { formatRupiah } from '../data/productsData';
import ProductImage from './ProductImage';
import '../styles/product-card.css';

const ProductCard = ({ product }) => {
  const lowestPrice = product.minPrice || (product.sizeVariants ? product.sizeVariants[0]?.price : product.price);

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
              <span className="ready-bullet"></span> Stok Ready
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

          <div className="card-price-row">
            <span className="card-price-value">{formatRupiah(lowestPrice)}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
