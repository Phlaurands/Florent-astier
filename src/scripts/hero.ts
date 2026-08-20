import { gsap } from 'gsap';

/**
 * Séquence du hero.
 *
 * Une timeline unique, de durée 1, mappée sur la hauteur de la section par
 * ScrollTrigger. Les positions sont donc des fractions de la séquence :
 *
 *   0 ──────── 0.15 ─────────────────── 0.75 ──────── 1
 *   │ le titre s'efface                 │ fondu vers la section suivante
 *   └─ dézoom (vidéo scrubée ou poster) ─────────────┘
 *
 * Le dézoom a deux sources possibles. Le poster est utilisé par défaut, y
 * compris sur desktop pendant le chargement : la séquence est donc jouable
 * immédiatement. Si la vidéo devient disponible, elle prend le relais en
 * fondu, sans rupture.
 */

const DESKTOP = '(min-width: 768px)';

export function initHero() {
  const section = document.querySelector<HTMLElement>('[data-hero]');
  if (!section) return null;

  const visual = section.querySelector<HTMLElement>('[data-hero-visual]');
  const content = section.querySelector<HTMLElement>('[data-hero-content]');
  const fade = section.querySelector<HTMLElement>('[data-hero-fade]');
  const hint = section.querySelector<HTMLElement>('[data-hero-scroll-hint]');
  const chrome = section.querySelectorAll<HTMLElement>('[data-hero-chrome]');
  const video = section.querySelector<HTMLVideoElement>('[data-hero-video]');
  if (!visual) return null;

  let videoPrete = false;

  /**
   * Le poster porte le dézoom uniquement quand la vidéo ne le fera pas.
   *
   * Sinon il démarrerait à scale(1.35) et reviendrait sèchement à scale(1) au
   * moment du relais : l'image sauterait d'un cadrage à l'autre. On décide
   * donc dès le départ, à partir de ce qu'on sait déjà (présence d'une source
   * et état du réseau), et on ne bascule vers le poster animé que si la vidéo
   * se révèle finalement indisponible.
   */
  let posterAnime = !video || !reseauSuffisant();
  gsap.set(visual, { scale: posterAnime ? 1.35 : 1 });

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      // `true` plutôt qu'une valeur de lissage : Lenis adoucit déjà le
      // défilement, et un lissage supplémentaire multiplierait les seeks
      // vidéo, qui sont l'opération coûteuse ici.
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  // Le titre est lisible au chargement, puis s'efface sur le premier sixième.
  if (content) {
    timeline.to(
      content,
      { opacity: 0, yPercent: -6, ease: 'none', duration: 0.15 },
      0
    );
  }

  if (hint) {
    timeline.to(hint, { opacity: 0, ease: 'none', duration: 0.08 }, 0);
  }

  // Le plan s'éclaircit fortement en fin de séquence : les mentions en crème
  // deviendraient illisibles sur le blanc. Elles s'effacent avant.
  if (chrome.length) {
    timeline.to(chrome, { opacity: 0, ease: 'none', duration: 0.25 }, 0.35);
  }

  /**
   * Cœur de la séquence.
   *
   * La timeline anime un simple nombre, jamais la vidéo directement, et sa
   * structure ne change plus après coup. C'est délibéré : ScrollTrigger fige
   * la structure de l'animation à sa création, et retirer ou ajouter un tween
   * ensuite (au moment où la vidéo finit de charger) laisse la timeline
   * désynchronisée du défilement.
   *
   * Le rendu, lui, s'adapte : tant que la vidéo n'est pas prête, c'est le
   * poster qui recule ; dès qu'elle l'est, c'est elle qu'on parcourt.
   */
  /**
   * Pilote de recherche vidéo.
   *
   * Écrire `currentTime` à chaque frame de défilement paraît naturel et
   * fonctionne sur desktop, où un décodeur avale une recherche en quelques
   * millisecondes. Sur mobile c'est faux : une recherche coûte bien plus qu'un
   * intervalle de frame, les demandes s'empilent, et le navigateur rend une
   * image sur cinq. D'où le hachage, alors même que le fichier est déjà chargé.
   *
   * Deux corrections, sans changer un octet de vidéo :
   *
   * 1. Une seule recherche en vol à la fois. Les positions demandées pendant
   *    ce temps ne sont pas mises en file, elles écrasent la précédente : à
   *    l'arrivée, on repart vers la dernière connue. Vingt demandes en retard
   *    deviennent une seule recherche vers la bonne image.
   * 2. Alignement sur la grille d'images. À 24 i/s, un défilement à 60 Hz
   *    demande deux fois plus de positions qu'il n'existe d'images : plus de
   *    la moitié des recherches visaient l'image déjà affichée.
   */
  const FPS = 24;
  let cible = 0;
  let enVol = false;

  const lancer = () => {
    if (!video) return;
    enVol = true;
    video.currentTime = cible;
  };

  const viser = (temps: number) => {
    if (!video) return;
    const aligne = Math.round(temps * FPS) / FPS;
    if (aligne === cible) return;
    cible = aligne;

    // `seeking` fait foi : si le navigateur a abandonné une recherche sans
    // émettre `seeked`, on ne resterait pas bloqué à attendre l'événement.
    if (enVol && video.seeking) return;
    lancer();
  };

  if (video) {
    video.addEventListener('seeked', () => {
      enVol = false;
      // Le défilement a continué pendant la recherche : on rattrape, une fois.
      if (Math.abs(video.currentTime - cible) > 0.5 / FPS) lancer();
    });
  }

  const etat = { avancement: 0 };

  timeline.to(
    etat,
    {
      avancement: 1,
      ease: 'none',
      duration: 1,
      onUpdate: () => {
        if (videoPrete && video) {
          viser(etat.avancement * video.duration);
        } else if (posterAnime) {
          gsap.set(visual, { scale: 1.35 - 0.35 * etat.avancement });
        }
      },
    },
    0
  );

  // Fondu final vers la couleur de fond de la section suivante.
  if (fade) {
    timeline.fromTo(
      fade,
      { opacity: 0 },
      { opacity: 1, ease: 'none', duration: 0.25 },
      0.75
    );
  }

  if (video) {
    /**
     * La vidéo ne se charge jamais avant le poster : celui-ci est l'image
     * mesurée par le navigateur au premier rendu, et la faire concourir avec
     * plusieurs mégaoctets de vidéo dégraderait le score sans rien apporter.
     * On attend donc la fin du chargement de la page, puis un moment creux.
     */
    let demarre = false;

    const activerVideo = () => {
      if (demarre) return;

      // Un onglet ouvert en arrière-plan a une largeur nulle : la media query
      // répondrait « mobile » et on téléchargerait le mauvais fichier pour de
      // bon. On attend de connaître la vraie taille de la fenêtre.
      if (window.innerWidth === 0) return;

      const source = window.matchMedia(DESKTOP).matches
        ? video.dataset.mp4
        : video.dataset.mp4Mobile;
      if (!source) return;

      demarre = true;

      void loadVideo(video, source).then((ready) => {
        if (!ready) {
          // La vidéo ne viendra pas : le poster reprend le mouvement. Le
          // changement de cadrage est amené en douceur plutôt que d'un coup.
          demarre = false;
          posterAnime = true;
          gsap.to(visual, {
            scale: 1.35 - 0.35 * etat.avancement,
            duration: 0.5,
            ease: 'power2.out',
          });
          return;
        }

        videoPrete = true;

        // Le poster n'a pas été mis à l'échelle : la vidéo se substitue à lui
        // dans le même cadrage, sans saut.
        viser(etat.avancement * video.duration);

        // Transition CSS plutôt qu'un tween GSAP : le ticker de GSAP est
        // suspendu quand l'onglet passe en arrière-plan, et la vidéo resterait
        // alors invisible pendant que le poster, lui, a cessé de bouger.
        video.style.transition = 'opacity 400ms ease-out';
        video.style.opacity = '1';
      });
    };

    const planifier = () => {
      if (!reseauSuffisant()) return;
      // Safari n'a requestIdleCallback que depuis peu : repli sur un délai.
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(activerVideo, { timeout: 2500 });
      } else {
        window.setTimeout(activerVideo, 600);
      }
    };

    if (document.readyState === 'complete') planifier();
    else window.addEventListener('load', planifier, { once: true });

    // Nouvelles tentatives quand la taille devient connue ou change.
    window.addEventListener('resize', planifier, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') planifier();
    });
  }

  return timeline;
}

/**
 * Refuse le téléchargement de la vidéo sur les connexions où elle coûterait
 * plus qu'elle n'apporte. Le poster assure alors seul la séquence : le
 * visiteur garde l'animation, sans payer plusieurs mégaoctets.
 */
function reseauSuffisant(): boolean {
  const connexion = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!connexion) return true; // information indisponible : on tente
  if (connexion.saveData) return false;
  return !/(^|-)2g$/.test(connexion.effectiveType ?? '');
}

/**
 * Promeut les data-* en <source> et charge la vidéo.
 * Tant que cette fonction n'est pas appelée, aucun octet de vidéo n'est
 * téléchargé : c'est ce qui garantit qu'un mobile n'en charge jamais.
 */
function loadVideo(video: HTMLVideoElement, src: string): Promise<boolean> {
  const source = document.createElement('source');
  source.src = src;
  source.type = 'video/mp4';
  video.appendChild(source);

  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('error', onError);
      resolve(ok);
    };
    const onReady = () => {
      // Safari refuse de chercher dans une vidéo jamais lue : on l'amorce.
      video.play().then(() => video.pause()).catch(() => {});
      video.currentTime = 0;
      done(Number.isFinite(video.duration) && video.duration > 0);
    };
    const onError = () => done(false);

    video.addEventListener('loadeddata', onReady, { once: true });
    video.addEventListener('error', onError, { once: true });
    video.preload = 'auto';
    video.load();
  });
}
