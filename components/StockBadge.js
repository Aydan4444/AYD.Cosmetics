import React from 'react';
import { LOW_STOCK_THRESHOLD } from '../lib/data';

// Badge de stock : vert (en stock), doré (stock bas), rouge (rupture). Rien si le stock est inconnu.
export default function StockBadge({ stock }) {
  if (stock === null || stock === undefined) return null;
  if (stock <= 0) return <span className="stock out">● Rupture de stock</span>;
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="stock low">● Plus que {stock} en stock</span>;
  return <span className="stock ok">● En stock ({stock} disponibles)</span>;
}