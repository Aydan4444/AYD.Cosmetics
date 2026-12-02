import React, { useEffect, Fragment } from 'react';

// ---------------------------------------------------------------------------
// Motion design AYD.Cosmetics
// - apparition au scroll (cartes, packs, étapes, titres) avec effet de cascade
// - barre de progression dorée + en-tête qui se réduit au scroll
// - léger effet de profondeur (parallaxe) sur le hero + texte doré qui brille
// - reflet lumineux sur les boutons dorés, zoom doux des photos produits
// Tout est désactivé automatiquement si le visiteur a réglé son appareil
// sur « réduire les animations ».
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

  /* Hero : profondeur au scroll + mot doré qui brille */
  .mo-on .hero-inner { transform: translateY(calc(var(--mo-y, 0) * 0.15px)); opacity: calc(1 - var(--mo-y, 0) / 800); will-change: transform, opacity; }
  .hero h2 em {
    background: linear-gradient(90deg, #d4af37 0%, #fff3b0 50%, #d4af37 100%); background-size: 200% auto;
    -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent;
    animation: moShine 4s linear infinite;
  }

  /* Apparition au scroll */
  .mo-on .card, .mo-on .pack-card { animation: none; }
  .mo-hide {
    opacity: 0; transform: translateY(28px) scale(0.98);
    transition: opacity 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms), transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms);
  }
  .mo-hide.mo-in { opacity: 1; transform: none; }
  .section-title.mo-hide .divider { width: 0; }
  .section-title.mo-in .divider { width: 60px; transition: width 0.8s ease 0.3s; }
  .step.mo-hide .step-num { transform: scale(0); }
  .step.mo-in .step-num { transform: scale(1); transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) calc(var(--d, 0ms) + 200ms); }

  /* Boutons */
  .btn-gold { position: relative; overflow: hidden; }
  .btn-gold::after { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%;
    background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.55), transparent); transform: skewX(-20deg); animation: moSweep 3.5s ease-in-out infinite; }
  .btn:active { transform: scale(0.95); }
  .btn-violet:hover { box-shadow: 0 10px 22px rgba(124, 58, 237, 0.4); }
  .chip:active { transform: scale(0.94); }
  .cart-btn svg { transition: transform 0.25s ease; }
  .cart-btn:hover svg { transform: rotate(-8deg) scale(1.12); }

  /* Cartes produits : c'est la photo qui respire, pas tout le cadre */
  .card:hover .card-visual { transform: none; }
  .card-visual img { transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .card:hover .card-visual img { transform: scale(1.08) translateY(-4px); }
  .pack-badge { animation: moBadge 3.5s ease-in-out infinite; }
  .trust-icon { transition: transform 0.3s ease, background 0.3s ease; }
  .trust-item:hover .trust-icon { transform: rotate(-10deg) scale(1.12); background: #e6d4ff; }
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

const REVEAL = '.section-title, .trust-item, .card, .pack-card, .step, .cta-box, .wl-box';

export function useMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const root = document.documentElement;
    root.classList.add('mo-on');

    // --- Apparition au scroll (les cartes ajoutées plus tard par un filtre sont prises en compte) ---
    const timers = [];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          el.classList.add('mo-in');
          io.unobserve(el);
          // on rend la main au CSS normal une fois l'animation finie (le survol refonctionne)
          timers.push(setTimeout(() => el.classList.remove('mo-hide', 'mo-in'), 1300));
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    const seen = new WeakSet();
    const scan = () => {
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        const idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--d', `${(idx % 4) * 90}ms`);
        el.classList.add('mo-hide');
        io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // --- Scroll : progression, parallaxe du hero, en-tête ---
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--mo-p', max > 0 ? (y / max).toFixed(4) : '0');
      root.style.setProperty('--mo-y', String(Math.min(y, 700)));
      const header = document.querySelector('.header');
      if (header) header.classList.toggle('mo-scrolled', y > 40);
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      io.disconnect();
      mo.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.classList.remove('mo-on');
    };
  }, []);
}