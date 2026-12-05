import { useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// useLayoutEffect côté navigateur (pas de flash avant la peinture), useEffect côté serveur
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Révélations au défilement, dans le conteneur `scopeRef` :
 *  - [data-mask]   : le titre glisse depuis le bas de son cadre (yPercent)
 *  - [data-reveal] : apparition rapide en cascade (stagger)
 * Sécurités : aucune animation si « mouvement réduit », les propriétés sont nettoyées
 * en fin d'animation (clearProps) et en cas d'erreur tout est remis visible.
 */
export function useReveals(scopeRef, deps = []) {
  useIsoLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope || reducedMotion()) return undefined;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      try {
        scope.querySelectorAll('[data-mask]').forEach((el) => {
          const inner = el.querySelector('.mask-in');
          if (!inner) return;
          gsap.set(inner, { yPercent: 110 });
          ScrollTrigger.create({
            trigger: el,
            start: 'top 92%',
            once: true,
            onEnter: () => gsap.to(inner, { yPercent: 0, duration: 1, ease: 'power4.out', clearProps: 'transform' }),
          });
        });

        const items = gsap.utils.toArray(scope.querySelectorAll('[data-reveal]'));
        if (items.length) {
          gsap.set(items, { opacity: 0, y: 34 });
          ScrollTrigger.batch(items, {
            start: 'top 94%',
            once: true,
            interval: 0.08,
            batchMax: 6,
            onEnter: (batch) =>
              gsap.to(batch, { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'opacity,transform' }),
          });
        }
      } catch (e) {
        gsap.set(scope.querySelectorAll('[data-reveal], .mask-in'), { clearProps: 'all' });
      }
    }, scope);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}