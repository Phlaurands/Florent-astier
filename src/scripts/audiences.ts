import { AUDIENCE_PARAM, DEFAULT_AUDIENCE } from '../config/audiences';

/**
 * Bascule des onglets d'audience.
 *
 * L'onglet actif vit dans l'URL (`?metier=`) pour qu'un lien reste partageable
 * Utile en prospection : envoyer directement la vue « Restaurant ».
 *
 * `replaceState` plutôt que `pushState` : empiler cinq entrées d'historique
 * obligerait le visiteur à autant de retours arrière pour quitter la page.
 */

const section = document.querySelector<HTMLElement>('[data-audiences]');

if (section) {
  const tabs = Array.from(
    section.querySelectorAll<HTMLButtonElement>('[data-audience-tab]')
  );
  const panels = Array.from(
    section.querySelectorAll<HTMLElement>('[data-audience-panel]')
  );
  const ids = tabs.map((tab) => tab.dataset.audienceTab!);

  const show = (id: string, { updateUrl = true, focusTab = false } = {}) => {
    if (!ids.includes(id)) return;

    tabs.forEach((tab) => {
      const actif = tab.dataset.audienceTab === id;
      tab.setAttribute('aria-selected', String(actif));
      // Un seul onglet est atteignable au Tab : les flèches parcourent le reste.
      tab.tabIndex = actif ? 0 : -1;
      if (actif && focusTab) tab.focus();
    });

    panels.forEach((panel) => {
      panel.hidden = panel.dataset.audiencePanel !== id;
    });

    if (!updateUrl) return;
    const url = new URL(window.location.href);
    if (id === DEFAULT_AUDIENCE) url.searchParams.delete(AUDIENCE_PARAM);
    else url.searchParams.set(AUDIENCE_PARAM, id);
    history.replaceState(null, '', url);
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => show(tab.dataset.audienceTab!));
  });

  // Navigation clavier attendue d'un tablist : flèches, Début, Fin.
  section
    .querySelector('[role="tablist"]')
    ?.addEventListener('keydown', (event) => {
      const key = (event as KeyboardEvent).key;
      const courant = ids.findIndex(
        (id) =>
          section
            .querySelector(`[data-audience-tab="${id}"]`)
            ?.getAttribute('aria-selected') === 'true'
      );
      if (courant === -1) return;

      let cible: number | null = null;
      if (key === 'ArrowRight') cible = (courant + 1) % ids.length;
      else if (key === 'ArrowLeft') cible = (courant - 1 + ids.length) % ids.length;
      else if (key === 'Home') cible = 0;
      else if (key === 'End') cible = ids.length - 1;
      if (cible === null) return;

      event.preventDefault();
      show(ids[cible], { focusTab: true });
    });

  // État initial : ce que dit l'URL, sans la réécrire.
  const demande = new URL(window.location.href).searchParams.get(AUDIENCE_PARAM);
  if (demande && demande !== DEFAULT_AUDIENCE) {
    show(demande, { updateUrl: false });
  }
}
