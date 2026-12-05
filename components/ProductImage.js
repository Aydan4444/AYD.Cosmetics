import React, { useState } from 'react';

// Photo du produit : product.image + .jpg / .jpeg / .png / .webp (essayés dans cet ordre).
// Sans photo, l'emoji du produit s'affiche. Toujours object-fit: contain (jamais coupée).
const photoExtensions = ['jpg', 'jpeg', 'png', 'webp'];

export default function ProductImage({ product }) {
  const [extIndex, setExtIndex] = useState(0);
  if (extIndex >= photoExtensions.length) return <span>{product.emoji}</span>;
  const base = product.image || `/produits/${product.id}`;
  return (
    <img
      src={`${base}.${photoExtensions[extIndex]}`}
      alt={product.name}
      loading="lazy"
      onError={() => setExtIndex(extIndex + 1)}
    />
  );
}