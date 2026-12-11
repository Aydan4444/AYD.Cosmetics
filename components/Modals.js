import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import gsap from 'gsap';
import { X, MessageCircle } from 'lucide-react';
import ProductImage from './ProductImage';
import StockBadge from './StockBadge';
import AddToCartButton from './AddToCartButton';
import { useStock } from './StockProvider';
import { BRAND, WHATSAPP_NUMBER, LAUNCH_LABEL, products, formatPrice, getShopMode } from '../lib/data';
import { useIsoLayoutEffect, reducedMotion } from '../lib/motion';

// ---------------------------------------------------------------------------
// Comportement commun : animation GSAP, lenis.stop()/lenis.start(), Échap, clic extérieur, focus
// ---------------------------------------------------------------------------
function useModalBehavior(onClose) {
  const overlayRef = useRef(null);
  const cardRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (!reducedMotion() && overlayRef.current && cardRef.current) {
      gsap.to(cardRef.current, { scale: 0.96, y: 12, opacity: 0, duration: 0.22, ease: 'power2.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.26, ease: 'power1.out', onComplete: () => onCloseRef.current() });
    } else {
      onCloseRef.current();
    }
  }, []);

  useIsoLayoutEffect(() => {
    if (reducedMotion() || !overlayRef.current || !cardRef.current) return;
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' });
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, scale: 0.94, y: 18 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'opacity,transform' }
    );
  }, []);

  // Blocage du défilement de la page pendant l'ouverture
  useEffect(() => {
    const lenis = window.__lenis;
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    if (lenis && typeof lenis.stop === 'function') lenis.stop();
    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPadding;
      const l = window.__lenis || lenis;
      if (l && typeof l.start === 'function') l.start();
    };
  }, []);

  // Échap + focus sur la croix, puis retour du focus sur l'élément d'origine
  useEffect(() => {
    const previous = document.activeElement;
    if (closeBtnRef.current) closeBtnRef.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') requestClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [requestClose]);

  return { overlayRef, cardRef, closeBtnRef, requestClose };
}

// Bouton « Me prévenir » : défile jusqu'au compte à rebours (page d'accueil) ou y renvoie
function useGoToWaitlist(requestClose) {
  const router = useRouter();
  return () => {
    requestClose();
    setTimeout(() => {
      const el = document.getElementById('ouverture');
      if (!el) {
        router.push('/#ouverture');
        return;
      }
      if (window.__lenis) window.__lenis.scrollTo(el, { offset: -90, duration: 1.2 });
      else el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 380);
  };
}

const waUrl = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
const note = 'Faites un test sur une petite zone avant la première utilisation. Ne remplace pas un avis médical.';

// ---------------------------------------------------------------------------
// Fenêtre produit : onglets Bienfaits / Ingrédients / Utilisation, quantité, panier, WhatsApp pré-rempli
// ---------------------------------------------------------------------------
export function ProductModal({ product, onClose }) {
  const [tab, setTab] = useState('benefits');
  const [qty, setQty] = useState(1);
  const [limitHit, setLimitHit] = useState(false);
  const { overlayRef, cardRef, closeBtnRef, requestClose } = useModalBehavior(onClose);
  const goToWaitlist = useGoToWaitlist(requestClose);
  const stock = useStock(product.id);
  const soldOut = stock !== null && stock <= 0;
  // La quantité ne peut jamais dépasser le stock réel (20 maximum par commande). Le chiffre n'est jamais affiché.
  const maxQty = stock !== null ? Math.max(1, Math.min(20, stock)) : 20;
  const mode = getShopMode();
  const reserve = mode === 'prelaunch';
  const total = product.price * qty;
  const volumeText = product.volume ? ` (${product.volume})` : '';
  const message = `Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} : ${product.name}${volumeText} x${qty} — Total : ${formatPrice(total).replace(' F', '')} FCFA (hors livraison)`;
  const restockMessage = `Bonjour ${BRAND}, prévenez-moi dès que ${product.name}${volumeText} est de nouveau disponible.`;

  // Le stock peut se mettre à jour pendant que la fenêtre est ouverte
  useEffect(() => {
    if (qty > maxQty) setQty(maxQty);
  }, [maxQty, qty]);

  // Le message disparaît dès que la quantité repasse sous la limite
  useEffect(() => {
    if (qty < maxQty) setLimitHit(false);
  }, [qty, maxQty]);

  const increase = () => {
    if (qty >= maxQty) {
      setLimitHit(true);
      return;
    }
    setQty(qty + 1);
  };

  const tabs = [
    ['benefits', 'Bienfaits'],
    ['ingredients', 'Ingrédients'],
    ['usage', 'Utilisation'],
  ];

  return (
    <div className="mdl-overlay" ref={overlayRef} onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <div className="mdl" ref={cardRef} role="dialog" aria-modal="true" aria-labelledby="mdl-title" data-lenis-prevent="true">
        <button type="button" className="mdl-close" ref={closeBtnRef} onClick={requestClose} aria-label="Fermer l'aperçu">
          <X size={22} />
        </button>

        <div className="mdl-media">
          {product.badge && <span className="mdl-badge">{product.badge}</span>}
          <div className="photo">
            <ProductImage product={product} />
          </div>
        </div>

        <div className="mdl-info">
          <span className="mdl-cat">{product.category}</span>
          <h3 className="mdl-title" id="mdl-title">{product.name}</h3>
          <div className="mdl-meta">
            <span className="mdl-price">{formatPrice(product.price)}</span>
            {product.volume && <span className="mdl-vol">{product.volume}</span>}
          </div>
          <div className="stock-slot mdl-stock" aria-live="polite">
            <StockBadge stock={stock} />
          </div>
          <p className="mdl-short">{product.shortBenefit}</p>

          <div className="mdl-tabs" role="tablist" aria-label="Détails du produit">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`mdl-tab ${tab === key ? 'active' : ''}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mdl-panel" role="tabpanel" key={tab}>
            {tab === 'benefits' && (
              <ul>
                {product.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
            {tab === 'ingredients' && <p>{product.ingredients}</p>}
            {tab === 'usage' && (
              <>
                <p>{product.usage}</p>
                <p className="mdl-note">{note}</p>
              </>
            )}
          </div>

          <div className="mdl-buy">
            {soldOut ? (
              <>
                <p className="mdl-pre mdl-pre-out">Ce produit est momentanément épuisé. Laissez-nous un message, nous vous prévenons dès son retour.</p>
                <div className="mdl-actions">
                  <button type="button" className="btn btn-disabled" disabled>
                    Indisponible pour le moment
                  </button>
                  <a className="btn btn-gold" href={waUrl(restockMessage)} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} />
                    Me prévenir du retour
                  </a>
                </div>
              </>
            ) : (
              <>
                {reserve && (
                  <p className="mdl-pre">🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Réservez dès maintenant ou laissez votre numéro pour être prévenu(e).</p>
                )}
                <div className="mdl-qtyrow">
                  <span className="mdl-qtylabel">Quantité</span>
                  <div className="mdl-qty">
                    <button type="button" aria-label="Diminuer la quantité" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                    <span aria-live="polite">{qty}</span>
                    <button
                      type="button"
                      aria-label="Augmenter la quantité"
                      aria-disabled={qty >= maxQty}
                      style={qty >= maxQty ? { opacity: 0.4 } : undefined}
                      onClick={increase}
                    >
                      +
                    </button>
                  </div>
                  <span className="mdl-total">Total : <strong>{formatPrice(total)}</strong></span>
                </div>
                {limitHit && qty >= maxQty && (
                  <p className="mdl-note" role="status" style={{ marginTop: 0, marginBottom: '0.7rem' }}>Quantité maximale atteinte.</p>
                )}
                <div className="mdl-actions">
                  <AddToCartButton type="product" id={product.id} qty={qty} className="btn btn-violet" />
                  {reserve && (
                    <button type="button" className="btn btn-gold" onClick={goToWaitlist}>🔔 Me prévenir à l'ouverture</button>
                  )}
                  <a className="btn btn-wa" href={waUrl(message)} target="_blank" rel="noreferrer">
                    <MessageCircle size={18} />
                    {reserve ? 'Réserver sur WhatsApp' : 'Commander sur WhatsApp'}
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fenêtre pack : économie, prix barré/promo, soins inclus, routine, panier, WhatsApp pré-rempli
// ---------------------------------------------------------------------------
export function PackModal({ pack, onClose }) {
  const { overlayRef, cardRef, closeBtnRef, requestClose } = useModalBehavior(onClose);
  const goToWaitlist = useGoToWaitlist(requestClose);
  const reserve = getShopMode() === 'prelaunch';

  const included = pack.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const value = included.reduce((sum, p) => sum + p.price, 0);
  const saving = value - pack.price;
  const message = `Bonjour ${BRAND}, je souhaite ${reserve ? 'réserver' : 'commander'} le ${pack.name} (${pack.compo}) — ${formatPrice(pack.price).replace(' F', '')} FCFA (hors livraison)`;

  return (
    <div className="mdl-overlay" ref={overlayRef} onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <div className="mdl" ref={cardRef} role="dialog" aria-modal="true" aria-labelledby="mdl-title" data-lenis-prevent="true">
        <button type="button" className="mdl-close" ref={closeBtnRef} onClick={requestClose} aria-label="Fermer la fenêtre du pack">
          <X size={22} />
        </button>

        <div className="mdl-media">
          {saving > 0 && <span className="mdl-badge">Économie de {formatPrice(saving)}</span>}
          <div className="mdl-gallery">
            {included.map((p) => (
              <div className="photo" key={p.id} title={p.name}>
                <ProductImage product={p} />
              </div>
            ))}
          </div>
        </div>

        <div className="mdl-info">
          <span className="mdl-cat">{pack.category}</span>
          <h3 className="mdl-title" id="mdl-title">{pack.name}</h3>
          <div className="mdl-meta">
            <span className="mdl-price">{formatPrice(pack.price)}</span>
            {saving > 0 && <span className="mdl-old">{formatPrice(value)}</span>}
          </div>
          <p className="mdl-short">{pack.tagline}</p>

          <h4 className="mdl-h">Soins inclus dans le pack</h4>
          <ul className="mdl-list">
            {included.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <span>{p.volume || formatPrice(p.price)}</span>
              </li>
            ))}
          </ul>

          <h4 className="mdl-h">Routine conseillée</h4>
          <ol className="mdl-routine">
            {pack.routine.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
          <p className="mdl-note">{note}</p>

          <div className="mdl-buy">
            {reserve && (
              <p className="mdl-pre">🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Réservez dès maintenant ou laissez votre numéro pour être prévenu(e).</p>
            )}
            <div className="mdl-actions">
              <AddToCartButton type="pack" id={pack.id} className="btn btn-violet" />
              {reserve && (
                <button type="button" className="btn btn-gold" onClick={goToWaitlist}>🔔 Me prévenir à l'ouverture</button>
              )}
              <a className="btn btn-wa" href={waUrl(message)} target="_blank" rel="noreferrer">
                <MessageCircle size={18} />
                {reserve ? 'Réserver ce pack sur WhatsApp' : 'Commander ce pack sur WhatsApp'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}