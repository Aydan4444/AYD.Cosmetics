import React, { useState, useRef, useEffect } from 'react';

// Photo du produit : product.image + .jpg / .jpeg / .png / .webp (essayés dans cet ordre).
// Sans photo, l'emoji du produit s'affiche. Toujours object-fit: contain (jamais coupée).
const photoExtensions = ['jpg', 'jpeg', 'png', 'webp'];

// Fond homogène : on lit la couleur des 4 coins de la photo et on l'applique au conteneur,
// pour que les bords de la case se fondent exactement avec le fond violet du flacon.
// (Si la lecture est impossible, la couleur CSS --photo-bg reste utilisée.)
function tintParent(img) {
  try {
    const parent = img.parentElement;
    if (!parent || !img.naturalWidth || !img.naturalHeight) return;
    const size = 24;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);
    const points = [[1, 1], [size - 2, 1], [1, size - 2], [size - 2, size - 2]];
    let r = 0;
    let g = 0;
    let b = 0;
    let n = 0;
    points.forEach(([x, y]) => {
      const d = ctx.getImageData(x, y, 1, 1).data;
      if (d[3] > 200) {
        r += d[0];
        g += d[1];
        b += d[2];
        n += 1;
      }
    });
    if (n > 0) parent.style.backgroundColor = `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
  } catch (e) {
    /* on garde la couleur CSS par défaut */
  }
}

export default function ProductImage({ product }) {
  const [extIndex, setExtIndex] = useState(0);
  const imgRef = useRef(null);

  // Image déjà en cache avant l'hydratation : onLoad n'est alors pas déclenché
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth) tintParent(img);
  }, [extIndex]);

  if (extIndex >= photoExtensions.length) return <span>{product.emoji}</span>;
  const base = product.image || `/produits/${product.id}`;
  return (
    <img
      ref={imgRef}
      src={`${base}.${photoExtensions[extIndex]}`}
      alt={product.name}
      loading="lazy"
      onLoad={(e) => tintParent(e.currentTarget)}
      onError={() => setExtIndex(extIndex + 1)}
    />
  );
}