/**
 * Panneau de diagnostic, développement uniquement.
 *
 * Ouvre le site avec `?debug` depuis un vrai téléphone pour voir pourquoi la
 * séquence ne se joue pas. Le simulateur du navigateur de bureau ne reproduit
 * ni les réglages d'accessibilité du système, ni le mode économie d'énergie.
 */

export function afficherDiagnostic() {
  if (!new URL(window.location.href).searchParams.has('debug')) return;

  const panneau = document.createElement('div');
  panneau.setAttribute('role', 'status');
  panneau.style.cssText = [
    'position:fixed',
    'inset:auto 8px 8px 8px',
    'z-index:9999',
    'padding:10px 12px',
    'background:#0b0d08ee',
    'color:#f1e8d6',
    'font:12px/1.5 ui-monospace,monospace',
    'border:1px solid #8d867455',
    'white-space:pre',
    'pointer-events:none',
  ].join(';');
  document.body.appendChild(panneau);

  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');

  const rafraichir = () => {
    const moteur = (window as { __motion?: unknown }).__motion as
      | { ScrollTrigger: { getAll: () => Array<{ progress: number }> } }
      | undefined;
    const trigger = moteur?.ScrollTrigger.getAll()[0];
    const video = document.querySelector<HTMLVideoElement>('[data-hero-video]');

    panneau.textContent = [
      `reduced-motion : ${reduit.matches ? 'OUI (tout est coupé)' : 'non'}`,
      `largeur        : ${window.innerWidth}px ${window.innerWidth >= 768 ? '(desktop)' : '(mobile)'}`,
      `moteur chargé  : ${moteur ? 'oui' : 'NON'}`,
      `progression    : ${trigger ? trigger.progress.toFixed(3) : '—'}`,
      `vidéo          : ${video ? `readyState ${video.readyState}, t=${video.currentTime.toFixed(2)}` : 'absente'}`,
      `scroll         : ${Math.round(window.scrollY)}`,
    ].join('\n');

    requestAnimationFrame(rafraichir);
  };

  rafraichir();
}
