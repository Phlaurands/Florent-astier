// Les outils communs : le format des vidéos, les courbes, les ressorts, et de quoi dessiner dans un canvas
export const OL = 540,
  OH = 960;
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sortie = (x) => 1 - Math.pow(1 - borne(x), 4);
export const lisse = (x) => {
  x = borne(x);
  return x * x * (3 - 2 * x);
};
export const double = (x) => {
  x = borne(x);
  return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;
};
export const ressort = (x, z = 0.55, w = 15) => {
  if (x <= 0) return 0;
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + (z / Math.sqrt(1 - z * z)) * Math.sin(d * x));
};
export function police(c, taille, graisse = 800, large = "expanded") {
  c.font = `${graisse} ${taille}px "Mona Sans", system-ui, sans-serif`;
  if ("fontStretch" in c) c.fontStretch = large;
}
export function boite(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
export function couvre(c, img, x, y, w, h, zoom = 1, dx = 0, dy = 0) {
  if (!img || !(img.width || img.naturalWidth)) return;
  const iw = img.naturalWidth || img.width,
    ih = img.naturalHeight || img.height,
    s = Math.max(w / iw, h / ih) * zoom;
  c.drawImage(img, x + (w - iw * s) / 2 + dx, y + (h - ih * s) / 2 + dy, iw * s, ih * s);
}
export function lignes(c, texte, larg) {
  const coupe = (w) => {
    const out = [];
    let l = "";
    for (const m of texte.split(" ")) {
      const e = l ? l + " " + m : m;
      if (c.measureText(e).width > w && l) {
        out.push(l);
        l = m;
      } else l = e;
    }
    out.push(l);
    return out;
  };
  let r = coupe(larg);
  const n = r.length;
  for (let w = larg * 0.95; w > larg * 0.4; w *= 0.95) {
    const e = coupe(w);
    if (e.length > n || e.some((x) => c.measureText(x).width > w)) break;
    r = e;
  }
  return r; // lignes équilibrées, pas de mot tout seul
}

export const seg = (s, [a, b]) => borne((s - a) / (b - a)),
  mixe = (a, b, k) => a + (b - a) * k,
  tourne = (x, n) => ((x % n) + n) % n;
// Deux ressorts exacts quel que soit le nombre d'images par seconde : sans rebond, et avec (la mise au point dépasse, puis revient)
export const suivre = (o, k, but, w, dt) => {
  const v = o["_" + k] || 0,
    x = o[k] - but,
    e = Math.exp(-w * dt);
  o[k] = but + (x + (v + w * x) * dt) * e;
  o["_" + k] = (v - w * (v + w * x) * dt) * e;
};
export const elan = (o, k, but, z, w, dt) => {
  const v = o["_" + k] || 0,
    x = o[k] - but,
    d = w * Math.sqrt(1 - z * z),
    e = Math.exp(-z * w * dt),
    c = Math.cos(d * dt),
    n = Math.sin(d * dt);
  o[k] = but + e * (x * c + ((v + z * w * x) / d) * n);
  o["_" + k] = e * (v * c - ((w * w * x + z * w * v) / d) * n);
};
