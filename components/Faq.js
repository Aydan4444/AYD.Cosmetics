import React, { useState } from 'react';
import { faqItems } from '../lib/data';
import { SectionHead } from './ui';

// FAQ : accordéon fluide (un seul élément ouvert à la fois)
export default function Faq({ num = '04' }) {
  const [openIndex, setOpenIndex] = useState(-1);
  return (
    <section className="section container" id="faq">
      <SectionHead
        num={num}
        label="FAQ"
        title="Questions fréquentes"
        intro="Les réponses aux questions que l'on nous pose le plus souvent."
      />
      <div className="faq">
        {faqItems.map((item, i) => {
          const open = openIndex === i;
          return (
            <div className={`faq-item ${open ? 'open' : ''}`} key={i} data-reveal>
              <button
                type="button"
                className="faq-q"
                aria-expanded={open}
                aria-controls={`faq-a-${i}`}
                id={`faq-q-${i}`}
                onClick={() => setOpenIndex(open ? -1 : i)}
              >
                <span>{item.q}</span>
                <span className="faq-icon" aria-hidden="true">+</span>
              </button>
              <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <div className="faq-a-inner">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}