import React, { useEffect, Fragment } from 'react';

// ---------------------------------------------------------------------------
// Motion design AYD.Cosmetics (Lenis + GSAP + ScrollTrigger)
// - Les scripts Lenis / GSAP / ScrollTrigger sont chargés par la page (balises <script> CDN en bas de page).
// - Tout le contenu est VISIBLE par défaut : si un script ne se charge pas ou si une erreur survient,
//   le site reste complet et lisible (rien ne reste caché ou à demi-transparent).
// - Tout est désactivé si le visiteur a réglé son appareil sur « réduire les animations ».
// - L'instance Lenis est exposée dans window.__lenis : la fenêtre d'aperçu produit s'en sert
//   pour bloquer le défilement de la page (lenis.stop() / lenis.start()).
// ---------------------------------------------------------------------------

const motionCss = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes moSweep { 0% { left: -75%; } 40%, 100% { left: 135%; } }
  @keyframes moShine { to { background-position: 200% center; } }
  @keyframes moBadge { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2.5deg) translateY(-2px); } }

  /* Barre de progression de lecture */
  .mo-progress { position: fixed; top: 0; left: 0; width: 100%; height: 3px; z-index: 70; pointer-events: none;
    transform-origin: 0 50%; transform: scaleX(var(--mo-p, 0)); background: linear-gradient(90deg, #7c3aed, #d4af37); }

  /* En-tête : se resserre et prend de l'ombre au scroll */
  .header { transition: box-shadow 0.3s ease; }
  .logo-img { transition: height 0.3s ease; }
  .header.mo-scrolled { box-shadow: 0 10px 28px rgba(0, 0, 0, 0.28); }
  .header.mo-scrolled .logo-img { height: 42px; }

  /* Mot doré du titre qui brille */
  .hero h2 em {
    background: linear-gradient(90deg, #d4af37 0%, #fff3b0 50%, #d4af37 100%); background-size: 200% auto;
    -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;
    animation: moShine 4s linear infinite;
  }

  /* Reflet lumineux sur les boutons dorés */
  .btn-gold { position: relative; overflow: hidden; }
  .btn-gold::after { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%;
    background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.55), transparent); transform: skewX(-20deg); animation: moSweep 3.5s ease-in-out infinite; }

  /* Micro-interactions */
  .btn:active { transform: scale(0.95); }
  .btn-violet:hover { box-shadow: 0 10px 22px rgba(124, 58, 237, 0.4); }
  .chip:active { transform: scale(0.94); }
  .cart-btn svg { transition: transform 0.25s ease; }
  .cart-btn:hover svg { transform: rotate(-8deg) scale(1.12); }
  .pack-badge { animation: moBadge 3.5s ease-in-out infinite; }
  .trust-icon { transition: transform 0.3s ease, background 0.3s ease; }
  .trust-item:hover .trust-icon { transform: rotate(-10deg) scale(1.12); background: #e6d4ff; }
}

/* Accessibilité : aucune animation si l'utilisateur le demande */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
  .mo-progress { display: none; }
}
`;

export function MotionStyles() {
  return React.createElement(
    Fragment,
    null,
    React.createElement('style', { dangerouslySetInnerHTML: { __html: motionCss } }),
    React.createElement('div', { className: 'mo-progress', 'aria-hidden': 'true' })
  );
}

// Groupes d'éléments qui apparaissent en cascade dès que leur section entre dans l'écran
const REVEAL_GROUPS = [
  { trigger: '.trust', items: '.trust-item' },
  { trigger: '.packs-grid', items: '.pack-card' },
  { trigger: '#produits .grid', items: '.card' },
  { trigger: '.steps', items: '.step' },
];

// Éléments seuls qui apparaissent quand ils entrent dans l'écran
const REVEAL_SINGLES = '.section-title, .cta-box';

// Tout ce qui pourrait avoir été caché par une animation : sert de filet de sécurité
const SAFETY_SELECTOR =
  '.trust-item, .pack-card, #produits .card, .step, .section-title, .cta-box, .hero-inner > *';

function showEverything() {
  document.querySelectorAll(SAFETY_SELECTOR).forEach((el) => {
    el.style.opacity = '';
    el.style.transform = '';
    el.style.visibility = '';
    el.style.transition = '';
  });
}

function setup(undo) {
  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);

  const root = document.documentElement;

  // ---------- Lenis (défilement fluide) synchronisé avec GSAP / ScrollTrigger ----------
  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  // Exposé pour la fenêtre d'aperçu produit (window.__lenis.stop() / .start())
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  undo.push(() => {
    gsap.ticker.remove(tick);
    if (window.__lenis === lenis) window.__lenis = null;
    lenis.destroy();
  });

  // ---------- Liens d'ancrage (#packs, #produits, #commander) : défilement doux ----------
  const onClick = (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    let target = null;
    try {
      target = document.querySelector(hash);
    } catch (err) {}
    if (!target) return;
    e.preventDefault();
    const header = document.querySelector('.header');
    const offset = -((header ? header.offsetHeight : 0) + 8);
    lenis.scrollTo(target, { offset, duration: 1.2 });
  };
  document.addEventListener('click', onClick);
  undo.push(() => document.removeEventListener('click', onClick));

  // ---------- Animations GSAP ----------
  const header = document.querySelector('.header');
  const ctx = gsap.context(() => {
    // Barre de progression
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => root.style.setProperty('--mo-p', self.progress.toFixed(4)),
    });

    // En-tête qui se resserre au scroll
    if (header) {
      ScrollTrigger.create({
        start: 40,
        end: 'max',
        onToggle: (self) => header.classList.toggle('mo-scrolled', self.isActive),
      });
    }

    // Entrée du Hero au chargement : le contenu reste TOUJOURS visible (seul un léger mouvement est animé)
    const heroItems = document.querySelectorAll(
      '.hero-logo, .hero .eyebrow, .hero h2, .hero p, .hero .btn'
    );
    if (heroItems.length) {
      heroItems.forEach((el) => (el.style.transition = 'none'));
      gsap.from(heroItems, {
        y: 28,
        scale: 0.97,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,transition',
      });
    }

    // Parallaxe discrète du Hero
    if (document.querySelector('.hero')) {
      const parallax = (selector, y) => {
        if (!document.querySelector(selector)) return;
        gsap.to(selector, {
          y,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        });
      };
      parallax('.hero-inner', 60);
      parallax('.hero-orbs', 130);
    }

    // Apparition rapide en cascade (déclenchée dès que la section entre dans l'écran)
    REVEAL_GROUPS.forEach(({ trigger, items }) => {
      const box = document.querySelector(trigger);
      if (!box) return;
      const els = box.querySelectorAll(items);
      if (!els.length) return;
      els.forEach((el) => (el.style.transition = 'none'));
      gsap.from(els, {
        opacity: 0,
        y: 28,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'opacity,transform,transition',
        scrollTrigger: { trigger: box, start: 'top 88%', once: true },
      });
    });

    // Titres de sections et bloc d'appel à l'action
    document.querySelectorAll(REVEAL_SINGLES).forEach((el) => {
      el.style.transition = 'none';
      gsap.from(el, {
        opacity: 0,
        y: 22,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'opacity,transform,transition',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });
  });

  undo.push(() => {
    ctx.revert();
    root.style.removeProperty('--mo-p');
    if (header) header.classList.remove('mo-scrolled');
  });

  // Recalcule les positions quand la page et les polices sont complètement chargées
  const onLoad = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoad);
  undo.push(() => window.removeEventListener('load', onLoad));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  }
}

export function useMotion() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let undo = [];
    const teardown = () => {
      undo.forEach((fn) => {
        try {
          fn();
        } catch (err) {}
      });
      undo = [];
    };

    const run = () => {
      try {
        setup(undo);
      } catch (err) {
        // En cas de problème : on annule tout et on affiche le site normalement
        console.warn('Animations désactivées :', err);
        teardown();
        showEverything();
      }
    };

    // Les scripts CDN se chargent en bas de page : on attend qu'ils soient prêts (15 s maximum)
    let started = false;
    const poll = setInterval(() => {
      if (window.gsap && window.ScrollTrigger && window.Lenis) {
        clearInterval(poll);
        started = true;
        run();
      }
    }, 100);
    const giveUp = setTimeout(() => clearInterval(poll), 15000);

    return () => {
      clearInterval(poll);
      clearTimeout(giveUp);
      if (started) {
        teardown();
        showEverything();
      }
    };
  }, []);
}