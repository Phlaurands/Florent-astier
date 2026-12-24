// Le déroulé de la page, en hauteurs d'écran : les passages d'un chapitre à l'autre (M), quand chaque texte est là (VU), où mènent les liens (ANCRES)
export const FIN_VOYAGE = 8.25,
  M = { vol: [0.04, 1.06], eclate: [2.1, 2.78], range: [3.58, 4.36], avance: [5.31, 6.07], ouvre: [7, 7.76], fin: FIN_VOYAGE };
export const VU = {
  debut: [-9, 0.11],
  idees: [1.1, M.eclate[0] + 0.04],
  equipe: [M.eclate[1] - 0.24, M.range[0] + 0.02],
  outils: [M.range[1] - 0.21, M.avance[0] + 0.04],
  videos: [M.avance[1] - 0.18, M.ouvre[0] + 0.05],
  fin: [M.ouvre[1] - 0.14, 99],
};
export const ANCRES = {
  debut: 0,
  idees: 1.32,
  ambassadeurs: M.eclate[1] + 0.28,
  outils: M.range[1] + 0.3,
  videos: M.avance[1] + 0.3,
  ecrire: M.ouvre[1] + 0.26,
};
