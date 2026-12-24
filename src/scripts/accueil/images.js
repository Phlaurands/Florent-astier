import planche from "../../assets/accueil/mini-photos.webp?url";

// Les photos de la page, par nom : « chien-sujet.webp » devient chien_sujet
const fichiers = import.meta.glob(["../../assets/accueil/*.webp", "!../../assets/accueil/mini-*.webp"], {
  eager: true,
  query: "?url",
  import: "default",
});
export const IMAGES = Object.fromEntries(
  Object.entries(fichiers).map(([f, url]) => [f.split("/").pop().slice(0, -5).replaceAll("-", "_"), url]),
);
// Où se pose chaque sujet découpé, autour du cadre : gauche, haut, largeur, hauteur
export const SUJETS = {
  chien: [-0.0056, 0.2283, 0.7694, 0.7953],
  brunch: [-0.1194, 0.068, 1.2861, 0.932],
  yoga: [0.2569, 0.1102, 0.6486, 0.7258],
  fleurs: [0.0, 0.0, 1.1111, 1.0],
  poisson: [0.0, 0.1195, 0.9944, 0.8805],
};
// Les mêmes photos en tout petit, toutes sur une seule image : de quoi démarrer sans attendre les vraies
export const VIGNETTES = {
  url: planche,
  L: 27,
  H: 48,
  parLigne: 8,
  noms: Object.keys(IMAGES)
    .filter((k) => !/^semaine|_(sujet|fond|relief)$/.test(k))
    .sort(),
};
