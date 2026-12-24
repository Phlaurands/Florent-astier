// Le nom « à plat », posé dès le premier affichage, exactement là où le nom en verre viendra prendre sa place.
// Ce fichier est mis tel quel dans la page (NomPlat.astro), avant le reste : pas d'import ici. scene.js relit window.nomAPlat.
window.nomAPlat = (() => {
  const plat = document.querySelector("#plat"),
    scene = document.querySelector("#scene"),
    racine = document.documentElement;
  const empile = matchMedia("(max-aspect-ratio:85/100),(max-width:900px) and (max-aspect-ratio:115/100)"); // le même test que dans accueil.css
  const bornes = plat.dataset.bornes.split(" ").map(Number); // bords gauche et droit du premier mot, pour une taille de 1

  // bord gauche, ligne du premier mot, taille des lettres et interligne
  function mesure(L, H, tel, marge) {
    const large = bornes[1] - bornes[0],
      bas = H < 520;
    const em = tel ? Math.min((L - 2 * marge) / large, H * 0.17) : Math.min((L * 0.605) / large, H * (bas ? 0.22 : 0.252));
    const haut = tel ? Math.max(70, H * 0.1) : bas ? 44 : Math.max(82, H * 0.128);
    return { em, x: marge - bornes[0] * em, y: haut + 0.74 * em, pas: 0.835 };
  }

  function pose() {
    const L = scene.clientWidth,
      H = racine.classList.contains("pose") ? innerHeight : scene.clientHeight;
    const n = mesure(L, H, empile.matches, parseFloat(getComputedStyle(document.querySelector(".haut")).paddingLeft));
    plat.querySelector("g").setAttribute("transform", `translate(${n.x} ${n.y}) scale(${n.em / 1e4})`);
    if (!empile.matches) racine.style.setProperty("--sous", Math.round(n.y + n.pas * n.em + Math.min(52, H * 0.055)) + "px");
  }

  pose();
  addEventListener("resize", pose);
  return { empile, bornes, mesure, pose };
})();
