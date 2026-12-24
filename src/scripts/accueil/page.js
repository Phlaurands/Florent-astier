// La page et le visiteur
export const racine = document.documentElement;
export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];
export const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const tactile = matchMedia("(pointer: coarse)").matches;
// Les essais avancent image par image avec leur propre horloge : rien ne doit bouger tout seul entre deux images
export const PAS_A_PAS = "__h" in window;

// Sur iPhone et iPad, Safari agrandit toute la page quand on touche un champ écrit en petit, comme le mot de la vidéo : pas ici. Le zoom à deux doigts, lui, marche toujours
if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
  $('meta[name="viewport"]').content += ", maximum-scale=1";
}
