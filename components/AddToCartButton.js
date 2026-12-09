import React, { useState, useRef, useEffect } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useCart } from './CartProvider';
import { MAX_QTY_PER_LINE } from '../lib/config';

// Bouton « Ajouter au panier » partagé (cartes, packs, fenêtres, diagnostic).
// Respecte le stock : désactivé en rupture, ou quand le panier contient déjà tout le stock.
export default function AddToCartButton({ type = 'product', id, qty = 1, className = 'btn btn-violet', label = 'Ajouter au panier' }) {
  const { addToCart, getStockLimit, getRemaining, getInCart } = useCart();
  const [done, setDone] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const limit = getStockLimit(type, id);
  const inCart = getInCart(type, id);
  const remaining = getRemaining(type, id);
  const soldOut = limit <= 0;
  const maxed = !soldOut && (remaining <= 0 || inCart >= MAX_QTY_PER_LINE);

  const handleClick = (e) => {
    e.stopPropagation();
    const result = addToCart(type, id, qty);
    if (result.ok) {
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1500);
    }
  };

  if (soldOut) {
    return (
      <button type="button" className="btn btn-disabled" disabled>
        Rupture de stock
      </button>
    );
  }
  if (maxed) {
    return (
      <button type="button" className="btn btn-disabled" disabled>
        Maximum atteint ({inCart} au panier)
      </button>
    );
  }
  return (
    <button type="button" className={className} onClick={handleClick}>
      {done ? <Check size={18} /> : <ShoppingBag size={18} />}
      {done ? 'Ajouté' : label}
    </button>
  );
}