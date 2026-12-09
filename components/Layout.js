import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { BRAND, WHATSAPP_NUMBER, FACEBOOK_URL } from '../lib/data';
import { useCart } from './CartProvider';
import CartUI from './CartDrawer';

function FacebookIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const links = [
  { href: '/', label: 'Accueil' },
  { href: '/produits', label: 'Produits' },
  { href: '/packs', label: 'Packs' },
];

// Barre fixe en verre dépoli + barre de progression dorée au scroll + icône panier
function Navbar() {
  const router = useRouter();
  const barRef = useRef(null);
  const { count, openCart } = useCart();

  useEffect(() => {
    let frame = null;
    const update = () => {
      frame = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [router.asPath]);

  return (
    <header className="nav-bar">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label={`${BRAND}, accueil`}>
          <img src="/logo-light.png" alt={BRAND} />
        </Link>
        <nav aria-label="Navigation principale">
          <ul className="nav-links">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={router.pathname === l.href ? 'active' : ''} aria-current={router.pathname === l.href ? 'page' : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-actions">
          <a className="nav-cta" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" aria-label="Écrire sur WhatsApp">
            <MessageCircle size={16} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="nav-cart"
            onClick={openCart}
            aria-label={count > 0 ? `Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}` : 'Ouvrir le panier'}
          >
            <ShoppingBag size={20} />
            {count > 0 && <span className="nav-cart-badge" key={count}>{count > 99 ? '99+' : count}</span>}
          </button>
        </div>
      </div>
      <div className="nav-progress" ref={barRef} aria-hidden="true" />
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <img src="/logo-light.png" alt={BRAND} style={{ height: '90px', width: 'auto', display: 'block', margin: '0 auto 0.8rem' }} />
      <p>Soins capillaires &amp; soins de la peau par Aydan • CÔTE D'IVOIRE, Abidjan</p>

      <nav className="footer-nav" aria-label="Liens rapides">
        <Link href="/packs">Packs</Link>
        <Link href="/produits">Produits</Link>
        <Link href="/#ouverture">Ouverture</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>

      <div className="footer-pay">
        Paiements acceptés : <strong>Wave · Orange Money · Moov Money · Espèces</strong>
      </div>

      {FACEBOOK_URL && (
        <div className="socials">
          <a className="social" href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="Facebook">
            <FacebookIcon />
          </a>
        </div>
      )}

      <p>
        <a className="footer-link" href="mailto:aydancosmetics444@gmail.com">aydancosmetics444@gmail.com</a>
        {' • '}
        <a className="footer-link" href="tel:+2250152105101">0152105101</a>
      </p>
      <div className="footer-sep" />
      <p>© {new Date().getFullYear()} {BRAND}. Tous droits réservés.</p>
    </footer>
  );
}

export default function Layout({ children }) {
  return (
    <>
      <div className="ambient" aria-hidden="true">
        <i className="a1" />
        <i className="a2" />
      </div>
      <Navbar />
      <main className="page">{children}</main>
      <Footer />
      <a
        className="wa-float"
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour ${BRAND}, j'ai une question.`)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Discuter sur WhatsApp"
      >
        <MessageCircle size={28} />
      </a>
      <CartUI />
    </>
  );
}