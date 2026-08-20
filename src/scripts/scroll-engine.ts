import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHero } from './hero';

/**
 * Défilement fluide et moteur d'animation.
 * Chargé à la demande par `motion.ts`, jamais en reduced-motion.
 */
export function startEngine() {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    // Le tactile garde son inertie native : plus fluide et moins coûteux.
    syncTouch: false,
  });

  // Une seule boucle rAF pour Lenis et GSAP.
  const raf = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  const heroTimeline = initHero();

  /**
   * Recalcule les bornes de défilement.
   *
   * Elles sont figées à la création des ScrollTrigger, alors que la mise en
   * page bouge encore après : `font-display: swap` remplace la police de
   * secours et les images se décodent. Surtout, un onglet ouvert en
   * arrière-plan a un viewport de hauteur nulle : les unités vh valent 0 et
   * les bornes calculées seraient définitivement fausses.
   */
  const refresh = () => {
    lenis.resize();
    ScrollTrigger.refresh();
  };

  document.fonts?.ready.then(refresh);
  window.addEventListener('load', refresh, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh();
  });

  // Accès au moteur depuis la console, en développement uniquement.
  if (import.meta.env.DEV) {
    Object.assign(window, {
      __motion: { gsap, ScrollTrigger, lenis, heroTimeline, refresh },
    });
  }

  return {
    stop() {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill(true));
      gsap.globalTimeline.clear();
      gsap.ticker.remove(raf);
      lenis.destroy();
    },
  };
}
