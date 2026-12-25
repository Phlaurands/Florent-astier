// La finesse de la 3D : combien de points calculer par pixel de la page. Assez pour être net, jamais au point de ralentir.
// Sur téléphone, ce qu'on regarde a la finesse de l'écran ; pendant que ça défile, un peu moins, et rien ne saccade.
// Un appareil qui ne suit pas descend d'un cran, puis remonte dès qu'il suit de nouveau : un ralentissement d'un instant ne laisse pas l'image floue.
export function fabriqueFinesse(tactile) {
  const etats = {}, // une situation : « ça défile » (sans nom), ou le chapitre qu'on regarde. q : son cran, 0 pour le plus fin
    F = {
      fine: 1, // pour les scènes
      toile: 1, // pour la toile où elles sont posées
      perdu: 0, // les crans perdus pendant que ça défile
      ecran,
      image,
    };
  let base = 1,
    defile = [1],
    pose = null,
    tenue = 0, // la plus grande finesse tenue jusqu'ici
    ici,
    temps = 0,
    passe = 0,
    durees = [];

  // un nouvel écran : les crans possibles, du plus fin au plus simple
  function ecran(W, H, dpr) {
    base = Math.min(dpr, tactile ? 1.7 : 1.75);
    F.toile = tactile ? Math.max(base, Math.min(dpr, Math.sqrt(3.9e6 / (W * H)))) : base;
    if (F.toile < base * 1.08) base = F.toile;
    defile = [base, ...[0.85, 0.7, 0.55].map((k) => base * k).filter((v) => v > (tactile ? Math.min(1.1, base * 0.69) : 0.69))];
    pose = F.toile > base ? [F.toile, Math.sqrt(F.toile * base), base, base * 0.85] : null;
    F.fine = defile[Math.min(F.perdu, defile.length - 1)];
    ici = null;
  }

  // à chaque image. dt : sa durée ; lieu : le chapitre qu'on regarde, rien si ça défile ; normal : la durée d'une image quand rien ne freine
  function image(dt, lieu, normal) {
    const nom = (pose && lieu) || "",
      crans = nom ? pose : defile,
      e = (etats[nom] ??= { q: nom ? crans.findIndex((v) => v <= Math.max(tenue, base) * 1.001) : 0, rates: 0, retour: 0, normal: 0 });
    e.q = Math.min(e.q, crans.length - 1);
    temps += dt;
    if (nom !== ici) {
      ici = nom;
      durees = [];
      passe = 2; // changer de finesse prend un instant : ces images-là ne comptent pas
    } else if (passe) passe--;
    else if (dt < 0.3) durees.push(dt);
    if (durees.length > 7 && somme(durees) > (tactile ? 0.4 : 0.8)) {
      // les deux images les plus longues ne comptent pas : un accroc n'est pas de la lenteur
      const l = durees.sort((a, b) => a - b).slice(0, -2),
        m = somme(l) / l.length,
        n = Math.max(normal, e.normal);
      durees = [];
      if (m > Math.max(0.028, n * 1.35)) {
        if (e.q < crans.length - 1) {
          e.avant ??= m;
          if (e.essai) e.rates++;
          e.retour = temps + 8 * 2 ** e.rates;
          e.q++;
        } else if (m > e.avant * 0.9) {
          // même au plus simple, le rythme est resté le même : ce n'est pas la finesse qui ralentit
          e.normal = m;
          e.q = 0;
        }
        e.essai = false;
      } else if (m < Math.max(0.021, n * 1.25)) {
        if (nom) tenue = Math.max(tenue, crans[e.q]);
        e.avant = undefined;
        e.essai = e.q > 0 && temps > e.retour;
        if (e.essai) e.q--;
      }
    }
    F.perdu = etats[""]?.q ?? 0;
    if (crans[e.q] === F.fine) return false;
    F.fine = crans[e.q];
    durees = [];
    passe = 2;
    return true;
  }
  return F;
}
const somme = (l) => l.reduce((a, b) => a + b, 0);
