import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import ProductImage from './ProductImage';
import AddToCartButton from './AddToCartButton';
import { BRAND, WHATSAPP_NUMBER, formatPrice, getPackPricing, getShopMode } from '../lib/data';

// Présentation détaillée d'un pack : flacons inclus, économie, routine Matin / Soir,
// quantité, ajout au panier et réservation WhatsApp pré-remplie.
export default function PackShowcase({ pack, index, onOpen }) {
  const [qty, setQty] = useState(1);
  const [reserve, setReserve] = useState(true);
  const { included, value, saving } = getPackPricing(pack);
  const total = pack.price * qty;

  // Calculé côté navigateur (la date d'ouverture change le libellé du bouton)
  useEffect(() => {
    setReserve(getShopMode() === 'prelaunch');
  }, []);

  const message = `Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} : ${pack.name} (${pack.compo}) x${qty} — Total : ${formatPrice(total).replace(' F', '')} FCFA (hors livraison)`;
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <article className="ps glass" data-reveal>
      <div className="ps-visual">
        <div>
          <span className="ps-num">{String(index + 1).padStart(2, '0')}</span>
          <div className="ps-cat">{pack.category}</div>
        </div>
        <div className="ps-bottles">
          {included.map((p) => (
            <figure key={p.id}>
              <div className="photo">
                <ProductImage product={p} />
              </div>
              <figcaption>
                {p.name}
                {p.volume ? ` · ${p.volume}` : ''}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="ps-info">
        {saving > 0 && <span className="ps-badge">Économie de {formatPrice(saving)}</span>}
        <h2 className="serif">{pack.name}</h2>
        <p className="ps-compo">{pack.compo}</p>
        <p className="ps-tag">{pack.tagline}</p>

        <div className="ps-price">
          {saving > 0 && <span className="mdl-old">{formatPrice(value)}</span>}
          <span className="price">{formatPrice(pack.price)}</span>
        </div>

        <div>
          <h3 className="mdl-h" style={{ marginTop: 0 }}>Routine conseillée</h3>
          <div className="ps-sched">
            {pack.schedule.map((slot) => (
              <div className="ps-slot" key={slot.when}>
                <b>{slot.when}</b>
                {slot.text}
              </div>
            ))}
          </div>
        </div>

        <div className="ps-buy">
          <div className="ps-row">
            <div className="mdl-qty">
              <button type="button" aria-label="Diminuer la quantité" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="Augmenter la quantité" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
            </div>
            <span className="mdl-total">Total : <strong>{formatPrice(total)}</strong></span>
          </div>
          <div className="ps-actions">
            <AddToCartButton type="pack" id={pack.id} qty={qty} className="btn btn-violet" />
            <a className="btn btn-wa" href={waHref} target="_blank" rel="noreferrer">
              <MessageCircle size={18} />
              {reserve ? 'Réserver ce pack sur WhatsApp' : 'Commander ce pack sur WhatsApp'}
            </a>
            <button type="button" className="btn btn-outline" onClick={() => onOpen(pack)}>
              Voir le détail →
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}