import React from 'react';
import { LOW_STOCK_THRESHOLD } from '../lib/data';

// Badge de stock SANS chiffre : rouge (rupture), doré (stock limité), vert (disponible).
// Rien n'est affiché si le stock est inconnu (chargement, erreur réseau, produit absent du Sheet).
export default function StockBadge({ stock }) {
  if (stock === null || stock === undefined) return null;
  if (stock <= 0) return <span className="stock out">● En rupture de stock</span>;
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="stock low">● Stock limité</span>;
  return <span className="stock ok">● Disponible</span>;
}