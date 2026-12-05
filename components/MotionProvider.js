import { useEffect } from 'react';
import { useRouter } from 'next/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

/**
 * Défilement fluide Lenis synchronisé avec GSAP ScrollTrigger.
 * - Lenis n'est PAS démarré si l'utilisateur demande « mouvement réduit ».
 * - Exposé sur window.__lenis pour les fenêtres (lenis.stop() / lenis.start()).
 */
export default function MotionProvider({ children }) {
  const router = useRouter();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    window.gsap = gsap;

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;
    let tick = null;

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      window.removeEventListener('load', onLoad);
      if (tick) gsap.ticker.remove(tick);
      if (lenis) lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  // Changement de page : retour en haut (sauf lien avec #ancre) puis recalcul des animations
  useEffect(() => {
    const done = (url) => {
      if (!String(url).includes('#')) {
        if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      }
      setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    router.events.on('routeChangeComplete', done);
    return () => router.events.off('routeChangeComplete', done);
  }, [router.events]);

  return children;
}