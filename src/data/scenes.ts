// Les plans des quatre créateurs du film. Chaque plan est fait de couches qui bougent
// à des vitesses différentes (fond, lumières floues, lumière principale, personne, grain) :
// on croit voir une vidéo filmée au téléphone, hors du net.

type Bokeh = [x: number, y: number, size: number, rgb: string, dur: number, dx: number, dy: number, o: number];

const lights: Bokeh[][] = [
  // Léa, sa chambre : guirlande chaude et lampe de chevet
  [
    [8, 14, 16, "255,196,120", 9, 6, 3, 0.55],
    [26, 8, 10, "255,224,170", 7, -4, 5, 0.6],
    [44, 16, 13, "255,170,110", 11, 5, -4, 0.45],
    [70, 9, 9, "255,214,150", 8, -6, 4, 0.55],
    [84, 22, 18, "255,180,120", 10, 4, 6, 0.4],
  ],
  // Sami, sa voiture le soir : feux de la rue derrière la vitre
  [
    [6, 20, 20, "255,190,100", 8, 10, -2, 0.55],
    [34, 10, 12, "255,90,80", 6, -8, 3, 0.5],
    [56, 18, 9, "255,236,190", 7, 7, 2, 0.7],
    [74, 8, 22, "120,170,255", 12, -6, 4, 0.4],
    [88, 30, 11, "255,120,90", 9, 5, -5, 0.45],
    [18, 34, 8, "255,210,140", 10, -5, -4, 0.5],
  ],
  // Inès, la rue sous un néon
  [
    [4, 12, 26, "255,80,165", 7, 5, 4, 0.55],
    [30, 6, 10, "255,160,210", 6, -4, 6, 0.5],
    [62, 14, 14, "90,220,255", 9, 6, -3, 0.45],
    [82, 26, 20, "255,90,170", 11, -7, 5, 0.4],
    [48, 30, 8, "255,230,240", 8, 4, -6, 0.55],
  ],
  // Hugo, sa cuisine en plein jour : reflets de la fenêtre
  [
    [62, 6, 30, "255,253,240", 10, -5, 4, 0.7],
    [88, 20, 16, "255,250,225", 8, 4, -3, 0.6],
    [14, 30, 12, "230,170,120", 12, 6, 4, 0.35],
    [40, 12, 9, "255,255,250", 9, -6, 5, 0.5],
  ],
];

// La personne : une silhouette tête-épaules, très floue, éclairée par le côté
const subject = `<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMax slice"><path d="M45 52 C55.5 52 61.5 60.5 61.5 71 C61.5 80.5 57.5 87 53.5 90 L54.5 98 C67 101 80 110 84 126 L88 160 L2 160 L6 126 C10 110 23 101 35.5 98 L36.5 90 C32.5 87 28.5 80.5 28.5 71 C28.5 60.5 34.5 52 45 52 Z" fill="var(--subj)"/><path d="M55 56 C60 61 62 70 59 81 M60 104 C72 110 79 120 82 140" stroke="var(--rim)" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;

const scene = (i: number) => {
  const bokeh = lights[i]
    .map(
      ([x, y, s, c, d, dx, dy, o]) =>
        `<b style="--x:${x}%;--y:${y}%;--s:${s}%;--c:${c};--d:${d}s;--dx:${dx}%;--dy:${dy}%;--o:${o}"></b>`,
    )
    .join("");
  return `<div class="sc sc-${i}" aria-hidden="true"><i class="sc-bg"></i><i class="sc-light"></i><span class="sc-bokeh">${bokeh}</span><i class="sc-subj">${subject}</i><i class="sc-glass"></i><i class="sc-grain"></i></div>`;
};

export const scenes = [0, 1, 2, 3].map(scene);

// Prénoms inventés, comme tout le reste du film
export const cast = ["Léa", "Sami", "Inès", "Hugo"];
