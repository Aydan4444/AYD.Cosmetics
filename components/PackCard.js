import React from 'react';
import ProductImage from './ProductImage';
import AddToCartButton from './AddToCartButton';
import { products, formatPrice } from '../lib/data';

export default function PackCard({ pack, index, onOpen }) {
  const included = pack.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const value = included.reduce((sum, p) => sum + p.price, 0);
  const saving = value - pack.price;
  const open = () => onOpen(pack);
  const stop = (e) => e.stopPropagation();

  return (
    <article
      className="pack-card glass"
      data-reveal
      role="button"
      tabIndex={0}
      aria-label={`Voir le pack : ${pack.name}`}
      onClick={open}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      }}
    >
      {saving > 0 && <span className="pack-badge">Économie de {formatPrice(saving)}</span>}
      <span className="pack-num">{String(index + 1).padStart(2, '0')} · {pack.category}</span>
      <h3>{pack.name}</h3>
      <div className="pack-thumbs">
        {included.map((p) => (
          <div className="photo" key={p.id} title={p.name}>
            <ProductImage product={p} />
          </div>
        ))}
      </div>
      <p className="pack-compo">{pack.compo}</p>
      <p className="pack-tagline">{pack.tagline}</p>
      <span className="pack-more">Voir le pack →</span>
      <div className="pack-foot">
        <div>
          {saving > 0 && <span className="pack-old">{formatPrice(value)}</span>}
          <span className="price">{formatPrice(pack.price)}</span>
        </div>
        <div onClick={stop} onKeyDown={stop}>
          <AddToCartButton type="pack" id={pack.id} label="Ajouter" className="btn btn-violet btn-sm" />
        </div>
      </div>
    </article>
  );
}