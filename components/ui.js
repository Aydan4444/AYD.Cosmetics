import React from 'react';
import Link from 'next/link';

// Titre révélé par masque (voir useReveals). reveal={false} pour le gérer soi-même (Hero).
export function MaskTitle({ as: Tag = 'h2', reveal = true, className = '', children }) {
  return (
    <Tag className={className}>
      <span className="mask" {...(reveal ? { 'data-mask': '' } : {})}>
        <span className="mask-in">{children}</span>
      </span>
    </Tag>
  );
}

// En-tête de section façon éditoriale : numéro + libellé, titre, intro, lien
export function SectionHead({ num, label, title, intro, href, hrefLabel }) {
  return (
    <div className="sec-head">
      <div>
        <span className="eyebrow" data-reveal>
          <b>{num}</b>
          {label}
        </span>
        <MaskTitle>{title}</MaskTitle>
      </div>
      <div>
        {intro && <p data-reveal>{intro}</p>}
        {href && (
          <Link href={href} className="link-arrow" data-reveal style={{ marginTop: '0.8rem' }}>
            {hrefLabel} →
          </Link>
        )}
      </div>
    </div>
  );
}