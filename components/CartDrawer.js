import React, { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { X, ShoppingBag, Trash2, MessageCircle } from 'lucide-react';
import ProductImage from './ProductImage';
import { useCart } from './CartProvider';
import { WHATSAPP_NUMBER, LAUNCH_LABEL, formatPrice, getShopMode } from '../lib/data';
import { deliveryZones, MAX_QTY_PER_LINE } from '../lib/config';
import { buildOrderMessage } from '../lib/cart-utils';
import { useIsoLayoutEffect, reducedMotion } from '../lib/motion';

const zoneGroups = deliveryZones.reduce((acc, z) => {
  const group = z.group || 'Livraison';
  if (!acc[group]) acc[group] = [];
  acc[group].push(z);
  return acc;
}, {});

const zoneOptionLabel = (z) => `${z.name} — ${typeof z.fee === 'number' ? formatPrice(z.fee) : 'tarif à confirmer'}`;

function CartDrawer() {
  const {
    lines, count, subtotal, zone, zoneId, setZoneId, deliveryFee, feeToConfirm, total,
    updateQty, removeItem, clearCart, closeCart, notice, dismissNotice, getRef,
  } = useCart();

  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closingRef = useRef(false);
  const [reserve] = useState(() => getShopMode() === 'prelaunch');

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (!reducedMotion() && overlayRef.current && panelRef.current) {
      gsap.to(panelRef.current, { xPercent: 100, duration: 0.34, ease: 'power3.in' });
      gsap.to(overlayRef.current, { opacity: 0, duration: 0.34, ease: 'power1.out', onComplete: closeCart });
    } else {
      closeCart();
    }
  }, [closeCart]);

  // Animation d'ouverture
  useIsoLayoutEffect(() => {
    if (reducedMotion() || !overlayRef.current || !panelRef.current) return;
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' });
    gsap.fromTo(panelRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' });
  }, []);

  // Blocage du défilement de la page : lenis.stop() à l'ouverture, lenis.start() à la fermeture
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

  const ready = lines.length > 0 && !!zone;
  const message = ready ? buildOrderMessage({ lines, zone, subtotal, deliveryFee, total, reserve, ref: getRef() }) : '';
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <div className="cart-overlay" ref={overlayRef} onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <aside className="cart" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="cart-title" data-lenis-prevent="true">
        <header className="cart-head">
          <div>
            <h3 className="serif" id="cart-title">Mon panier</h3>
            <span className="cart-count">{count} article{count > 1 ? 's' : ''}</span>
          </div>
          <button type="button" className="cart-close" ref={closeBtnRef} onClick={requestClose} aria-label="Fermer le panier">
            <X size={22} />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon"><ShoppingBag size={30} /></div>
            <h4 className="serif">Votre panier est vide</h4>
            <p>Ajoutez vos huiles et soins préférés, puis commandez en un seul message WhatsApp.</p>
            <Link href="/produits" className="btn btn-gold" onClick={requestClose}>Découvrir les produits</Link>
          </div>
        ) : (
          <>
            <div className="cart-scroll" data-lenis-prevent="true">
              {notice && (
                <div className="cart-notice" role="status">
                  <span>{notice}</span>
                  <button type="button" onClick={dismissNotice} aria-label="Masquer le message">OK</button>
                </div>
              )}
              {reserve && (
                <p className="cart-pre">🔒 Les commandes ouvrent le {LAUNCH_LABEL}. Votre panier sera envoyé comme réservation sur WhatsApp.</p>
              )}

              <ul className="cart-lines">
                {lines.map((l) => {
                  const atMax = l.qty >= l.max;
                  return (
                    <li className="cart-line" key={l.key}>
                      <div className="cart-thumb photo">
                        <ProductImage product={l.thumbs[0]} />
                        {l.type === 'pack' && <span className="cart-pack-tag">Pack</span>}
                      </div>
                      <div className="cart-line-main">
                        <div className="cart-line-top">
                          <div>
                            <strong className="cart-line-name">{l.name}</strong>
                            {l.detail && <span className="cart-line-detail">{l.detail}</span>}
                          </div>
                          <button type="button" className="cart-remove" onClick={() => removeItem(l.type, l.id)} aria-label={`Retirer ${l.name} du panier`}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                        <div className="cart-line-bottom">
                          <div className="mdl-qty">
                            <button type="button" aria-label={`Diminuer la quantité de ${l.name}`} onClick={() => updateQty(l.type, l.id, l.qty - 1)}>−</button>
                            <span aria-live="polite">{l.qty}</span>
                            <button
                              type="button"
                              aria-label={`Augmenter la quantité de ${l.name}`}
                              aria-disabled={atMax}
                              style={atMax ? { opacity: 0.4 } : undefined}
                              onClick={() => updateQty(l.type, l.id, l.qty + 1)}
                            >
                              +
                            </button>
                          </div>
                          <span className="cart-line-price">{formatPrice(l.unitPrice * l.qty)}</span>
                        </div>
                        {atMax && l.max < MAX_QTY_PER_LINE && <span className="cart-line-limit">Quantité maximale atteinte</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="cart-zone">
                <label className="cart-label" htmlFor="cart-zone">Zone de livraison</label>
                <select id="cart-zone" className="cart-select" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
                  <option value="">Choisir ma commune…</option>
                  {Object.keys(zoneGroups).map((group) => (
                    <optgroup label={group} key={group}>
                      {zoneGroups[group].map((z) => (
                        <option value={z.id} key={z.id}>{zoneOptionLabel(z)}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <button type="button" className="cart-clear" onClick={clearCart}>Vider le panier</button>
            </div>

            <footer className="cart-foot">
              <dl className="cart-totals">
                <div><dt>Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
                <div>
                  <dt>Livraison</dt>
                  <dd>{!zone ? '—' : feeToConfirm ? 'À confirmer' : formatPrice(deliveryFee)}</dd>
                </div>
                <div className="cart-grand">
                  <dt>{feeToConfirm ? 'Total (hors expédition)' : 'Total à payer'}</dt>
                  <dd>{formatPrice(total)}</dd>
                </div>
              </dl>
              {feeToConfirm && <p className="cart-hint">Frais d'expédition à confirmer sur WhatsApp : ils ne sont pas inclus dans ce total.</p>}
              {!zone && <p className="cart-hint">Choisissez votre zone de livraison pour finaliser la commande.</p>}

              {ready ? (
                <a className="btn btn-wa cart-order" href={waHref} target="_blank" rel="noreferrer">
                  <MessageCircle size={18} />
                  {reserve ? 'Réserver sur WhatsApp' : 'Commander sur WhatsApp'}
                </a>
              ) : (
                <button type="button" className="btn btn-disabled cart-order" disabled>
                  <MessageCircle size={18} />
                  {reserve ? 'Réserver sur WhatsApp' : 'Commander sur WhatsApp'}
                </button>
              )}
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

// Tiroir + petite notification « Ajouté au panier »
export default function CartUI() {
  const { isOpen, toast } = useCart();
  return (
    <>
      {isOpen && <CartDrawer />}
      <div className="cart-toast-wrap" aria-live="polite">
        {toast && (
          <div className={`cart-toast ${toast.tone === 'warn' ? 'warn' : ''}`} key={toast.id}>
            {toast.message}
          </div>
        )}
      </div>
    </>
  );
}