import React from 'react';
import ProductImage from './ProductImage';
import StockBadge from './StockBadge';
import AddToCartButton from './AddToCartButton';
import { useStock } from './StockProvider';
import { formatPrice } from '../lib/data';

const openOnKey = (e, fn) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fn();
  }
};

export default function ProductCard({ product, index, onOpen }) {
  const stock = useStock(product.id);
  const open = () => onOpen(product);
  return (
    <article className={`card glass ${stock === 0 ? 'card-soldout' : ''}`} data-reveal>
      <div
        className="photo"
        role="button"
        tabIndex={0}
        aria-label={`Aperçu rapide : ${product.name}`}
        onClick={open}
        onKeyDown={(e) => openOnKey(e, open)}
      >
        <ProductImage product={product} />
        {product.badge && <span className="card-badge">{product.badge}</span>}
        <span className="card-num">{String(index + 1).padStart(2, '0')}</span>
        <span className="card-peek">Aperçu rapide</span>
      </div>
      <div className="card-body">
        <span className="tag">{product.category}</span>
        <h3 className="card-title" role="button" tabIndex={0} onClick={open} onKeyDown={(e) => openOnKey(e, open)}>
          {product.name}
        </h3>
        {product.volume && <p className="card-volume">{product.volume}</p>}
        <p className="card-short">{product.shortBenefit}</p>
        <div className="card-foot">
          <span className="price">{formatPrice(product.price)}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={open}>
            Voir le détail →
          </button>
        </div>
        <div className="card-actions">
          <AddToCartButton type="product" id={product.id} className="btn btn-violet btn-sm" />
        </div>
        <div className="stock-slot" aria-live="polite">
          <StockBadge stock={stock} />
        </div>
      </div>
    </article>
  );
}