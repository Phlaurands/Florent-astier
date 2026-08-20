/**
 * Point d'entrée des animations, volontairement minuscule.
 *
 * Aucun import statique ici : GSAP et Lenis (~51 ko gzip) ne sont téléchargés
 * que si le visiteur va réellement les utiliser. En `prefers-reduced-motion:
 * reduce`, rien n'est chargé du tout, le défilement reste natif et tout le
 * contenu est déjà visible dans le HTML.
 */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let engine: { stop: () => void } | null = null;
let loading = false;

async function start() {
  if (engine || loading || reducedMotion.matches) return;
  loading = true;
  try {
    const { startEngine } = await import('./scroll-engine');
    // Le réglage a pu changer pendant le téléchargement.
    engine = reducedMotion.matches ? null : startEngine();
  } finally {
    loading = false;
  }
}

function stop() {
  engine?.stop();
  engine = null;
}

// Le réglage système peut changer pendant la visite : on suit.
reducedMotion.addEventListener('change', () =>
  reducedMotion.matches ? stop() : start()
);

// Panneau de diagnostic (?debug), développement uniquement : il aide à
// comprendre pourquoi la séquence ne se joue pas sur un vrai téléphone.
if (import.meta.env.DEV) {
  void import('./diagnostic').then(({ afficherDiagnostic }) =>
    afficherDiagnostic()
  );
}

void start();
