import { OL, OH, borne, lisse, ressort, police, boite, couvre, lignes } from "./outils.js";

// Tout ce qui se dessine à la main dans la page. t en secondes.
export const OR = "#ff5b2e",
  EN = "#f6f7f9",
  GR = "#9a9eaa";

// L'accroche : un message, dans une bulle
export function dessineBulle(c, texte, L, H) {
  c.save();
  c.clearRect(0, 0, L, H);
  police(c, 52, 700, "normal");
  const l = lignes(c, texte, 440),
    w = Math.max(...l.map((x) => c.measureText(x).width)) + 78,
    h = l.length * 60 + 50,
    y = (H - h) / 2;
  c.shadowColor = "rgba(0,0,0,.42)";
  c.shadowBlur = 34;
  c.shadowOffsetY = 14;
  c.fillStyle = OR;
  boite(c, 40, y, w, h, [40, 40, 40, 10]);
  c.fill();
  c.shadowColor = "transparent";
  c.fillStyle = "#fff";
  c.textBaseline = "alphabetic";
  l.forEach((x, i) => c.fillText(x, 79, y + 69 + i * 60));
  c.restore();
  return [40 + w, h];
}

export const coeur = (c, x, y, k) => {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.beginPath();
  c.moveTo(0, 17);
  c.bezierCurveTo(-29, -3, -19, -27, 0, -11);
  c.bezierCurveTo(19, -27, 29, -3, 0, 17);
  c.closePath();
};
// Ce qu'une appli pose par-dessus une vidéo : les trois icônes, les cœurs qui montent, et la barre qui avance jusqu'à la réponse
export function surimpression(c, { prog = 0, aime = -1 } = {}) {
  c.clearRect(0, 0, OL, OH);
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff";
  c.lineWidth = 3.4;
  const X = OL - 60,
    Y = 612;
  c.shadowColor = "rgba(0,0,0,.5)";
  c.shadowBlur = 12;
  const b = aime > 0 ? ressort(aime * 1.3, 0.4, 13) : 0;
  coeur(c, X, Y, aime > 0 ? 0.6 + 0.72 * b : 1.14);
  if (aime > 0) {
    c.fillStyle = "#ff3b5c";
    c.fill();
  } else c.stroke();
  c.restore();
  c.save();
  c.translate(X, Y + 82);
  c.beginPath();
  c.arc(0, 0, 20, 2.5, 8.2);
  c.lineTo(-20, 20);
  c.closePath();
  c.stroke();
  c.translate(0, 82);
  c.beginPath();
  c.moveTo(-20, 15);
  c.bezierCurveTo(-15, -5, -4, -8, 5, -8);
  c.lineTo(5, -20);
  c.lineTo(22, -1);
  c.lineTo(5, 15);
  c.lineTo(5, 5);
  c.bezierCurveTo(-6, 5, -13, 7, -20, 15);
  c.closePath();
  c.stroke();
  c.restore();
  if (aime > 0)
    for (let i = 0; i < 7; i++) {
      const u = (aime - 0.06 - i * 0.13) / 1.7;
      if (u <= 0 || u >= 1) continue;
      const k = (0.42 + 0.4 * ((i * 0.37) % 1)) * ressort(u * 3, 0.5, 12);
      c.globalAlpha = 1 - lisse((u - 0.55) / 0.45);
      coeur(c, X - 8 + Math.sin(u * 5 + i * 2.1) * (16 + 11 * i), Y - 40 - u * (330 + 40 * (i % 3)), k);
      c.fillStyle = i % 3 ? "#ff3b5c" : OR;
      c.fill();
      c.restore();
    }
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  c.fillStyle = "rgba(255,255,255,.3)";
  boite(c, 34, OH - 46, OL - 68, 7, 4);
  c.fill();
  c.fillStyle = "#fff";
  boite(c, 34, OH - 46, Math.max(7, (OL - 68) * borne(prog)), 7, 4);
  c.fill();
  c.restore();
}

// Une vidéo en train d'être tournée : le point rouge et le temps, puis « Tournée » ; en bas, qui filme
export function tournage(c, { nom, teinte, t = -1, fini = false, k = 1 }) {
  c.clearRect(0, 0, OL, OH);
  if (k <= 0) return;
  c.save();
  c.globalAlpha = k;
  const g = c.createLinearGradient(0, 640, 0, OH);
  g.addColorStop(0, "rgba(5,6,10,0)");
  g.addColorStop(1, "rgba(5,6,10,.86)");
  c.fillStyle = g;
  c.fillRect(0, 640, OL, OH - 640);
  const h = c.createLinearGradient(0, 0, 0, 190);
  h.addColorStop(0, "rgba(5,6,10,.6)");
  h.addColorStop(1, "rgba(5,6,10,0)");
  c.fillStyle = h;
  c.fillRect(0, 0, OL, 190);
  c.textBaseline = "alphabetic";
  c.fillStyle = teinte;
  c.beginPath();
  c.arc(74, 876, 38, 0, 7);
  c.fill();
  c.fillStyle = "#0b0b0d";
  police(c, 42, 780);
  c.textAlign = "center";
  c.fillText(nom[0], 74, 891);
  c.textAlign = "left";
  c.fillStyle = "#fff";
  police(c, 52, 720, "normal");
  c.fillText(nom, 130, 894);
  if (t >= 0) {
    police(c, 40, 680, "normal");
    if (fini) {
      c.strokeStyle = OR;
      c.lineWidth = 8;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      c.moveTo(38, 69);
      c.lineTo(51, 82);
      c.lineTo(75, 54);
      c.stroke();
      c.fillText("Tournée", 96, 83);
    } else {
      c.globalAlpha = k * (t % 1 < 0.6 ? 1 : 0.25);
      c.fillStyle = "#ff3b3b";
      c.beginPath();
      c.arc(56, 69, 15, 0, 7);
      c.fill();
      c.globalAlpha = k;
      c.fillStyle = "#fff";
      c.fillText("0:" + String(Math.floor(t) + 1).padStart(2, "0"), 88, 83);
    }
  }
  c.restore();
}

// ---------- l'outil de l'équipe. Trois panneaux : la semaine, ce qui monte, ce qui s'est fait la nuit
export const SEMAINE = ["x.xb.o.", ".xxb..o", "xx.bo..", ".x.b.o.", "x.xb..o", "xx.bo.."],
  MG_P = 56; // x : postée, b : l'idée du jour, o : à tourner
export const plansOutil = (compact) =>
  compact
    ? { L: 760, H: 754, x0: 122, pas: 87, cw: 76, y0: 146, pasY: 88, ch: 76, noms: false, titre: 46 }
    : { L: 1000, H: 842, x0: 262, pas: 101, cw: 91, y0: 144, pasY: 93, ch: 83, noms: true, titre: 54 };
export const caseXY = (P, i, j) => [P.x0 + j * P.pas + P.cw / 2, P.y0 + i * P.pasY + P.ch / 2];
export function panneau(c, L, H, haut = "#191c26", bas = "#101218") {
  c.save();
  c.translate(MG_P, MG_P);
  c.shadowColor = "rgba(0,0,0,.62)";
  c.shadowBlur = 46;
  c.shadowOffsetY = 20;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, haut);
  g.addColorStop(1, bas);
  c.fillStyle = g;
  boite(c, 0, 0, L, H, 44);
  c.fill();
  c.shadowColor = "transparent";
  c.shadowBlur = 0;
  c.strokeStyle = "rgba(255,255,255,.11)";
  c.lineWidth = 2;
  boite(c, 1, 1, L - 2, H - 2, 43);
  c.stroke();
}

// Le planning à plat : le titre, les jours, les prénoms, ce qui est posté et ce qu'il reste à tourner. « imgs » : les vidéos sont dessinées dedans (page sans animation) ; sans elles, ce sont les barres en 3D qui les portent
export function planning(c, P, { gens, imgs, coches = 3 }) {
  c.textBaseline = "alphabetic";
  c.fillStyle = EN;
  police(c, P.titre, 800);
  c.textAlign = "left";
  c.fillText("La semaine", 48, 94);
  // au bord du planning : les trois plateformes, cochées pendant le relevé
  if (P.noms) {
    const y = P.H - 34;
    c.textAlign = "left";
    police(c, 27, 600, "normal");
    c.fillStyle = GR;
    c.fillText("Relevé cette nuit", 48, y);
    let x = 48 + c.measureText("Relevé cette nuit").width + 44;
    police(c, 27, 680, "normal");
    ["TikTok", "YouTube", "Instagram"].forEach((n, i) => {
      const a = coches > i;
      c.strokeStyle = a ? OR : "rgba(255,255,255,.3)";
      c.lineWidth = 4.5;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      if (a) {
        c.moveTo(x, y - 9);
        c.lineTo(x + 7, y - 2);
        c.lineTo(x + 20, y - 18);
      } else c.arc(x + 10, y - 9, 8, 0, 7);
      c.stroke();
      c.globalAlpha = a ? 1 : 0.5;
      c.fillStyle = EN;
      c.fillText(n, x + 32, y);
      c.globalAlpha = 1;
      x += c.measureText(n).width + 72;
    });
  }
  c.textAlign = "center";
  police(c, 27, 750);
  ["L", "M", "M", "J", "V", "S", "D"].forEach((d, j) => {
    const [x] = caseXY(P, 0, j),
      y = P.y0 + 6 * P.pasY + 34;
    if (j === 3) {
      c.fillStyle = OR;
      c.beginPath();
      c.arc(x, y - 9, 24, 0, 7);
      c.fill();
    }
    c.fillStyle = j === 3 ? "#0b0b0d" : GR;
    c.fillText(d, x, y);
  });
  gens.forEach(([, nom, teinte], i) => {
    let n = 0;
    const [, y] = caseXY(P, i, 0),
      xa = 72;
    c.fillStyle = teinte;
    c.beginPath();
    c.arc(xa, y, 25, 0, 7);
    c.fill();
    c.fillStyle = "#0b0b0d";
    c.textAlign = "center";
    police(c, 27, 780);
    c.fillText(nom[0], xa, y + 10);
    if (P.noms) {
      c.textAlign = "left";
      c.fillStyle = EN;
      police(c, 31, 650, "normal");
      c.fillText(nom, 112, y + 11);
    }
    [...SEMAINE[i]].forEach((e, j) => {
      const [x] = caseXY(P, i, j),
        w = P.cw,
        h = P.ch;
      if (e === "x" || e === "b") {
        c.fillStyle = "rgba(0,0,0,.42)";
        boite(c, x - w / 2, y - h / 2, w, h, 18);
        c.fill();
        if (imgs && e === "x") {
          c.save();
          boite(c, x - w / 2, y - h / 2, w, h, 18);
          c.clip();
          couvre(c, imgs[i][n++], x - w / 2, y - h / 2, w, h);
          c.restore();
        }
      } else if (e === "o") {
        c.strokeStyle = "rgba(255,255,255,.34)";
        c.lineWidth = 3;
        c.lineCap = "round";
        c.setLineDash([9, 10]);
        boite(c, x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 17);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.moveTo(x - 11, y);
        c.lineTo(x + 11, y);
        c.moveTo(x, y - 11);
        c.lineTo(x, y + 11);
        c.stroke();
      } else {
        c.fillStyle = "rgba(255,255,255,.13)";
        c.beginPath();
        c.arc(x, y, 4.5, 0, 7);
        c.fill();
      }
    });
  });
}

// Le récap du matin, qui s'écrit tout seul : un texte où les prénoms gardent la couleur de leur pastille
export const RECAP = [
    ["Théo", OR],
    [" perce avec sa vidéo de jeudi. "],
    ["Camille", "#ff9bb0"],
    [" et "],
    ["Idriss", "#efe6bf"],
    [" montent aussi. Il reste six vidéos à tourner."],
  ],
  RECAP_TEL = [["Théo", OR], [" perce. Six vidéos à tourner."]],
  long = (r) => r.reduce((s, [x]) => s + x.length, 0);
export function recap(c, t, L, H, { compact = false } = {}) {
  c.clearRect(0, 0, L + 2 * MG_P, H + 2 * MG_P);
  panneau(c, L, H, "#23262f", "#191b23");
  const R = compact ? RECAP_TEL : RECAP,
    m = compact ? 34 : 40,
    T = compact ? 30 : 28,
    n = Math.max(0, Math.floor((t - 0.25) * 80)),
    tot = long(R),
    y1 = compact ? 62 : 64;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.fillStyle = EN;
  police(c, compact ? 36 : 36, 800);
  c.fillText("Récap du matin", m, y1);
  // des mots entiers, coloriés, posés ligne par ligne
  const mots = [];
  for (const [x, f] of R) for (const w of x.split(/(?<= )/)) if (w) mots.push([w, f]);
  police(c, T, 560, "normal");
  let x = m,
    y = y1 + (compact ? 50 : 54),
    k = 0,
    cx = m,
    cy = y;
  for (const [w, f] of mots) {
    police(c, T, f ? 760 : 560, "normal");
    const l = c.measureText(w.trimEnd()).width;
    if (x + l > L - m) {
      x = m;
      y += T * 1.4;
    }
    const s = w.slice(0, Math.max(0, n - k));
    k += w.length;
    if (s) {
      c.fillStyle = f ?? "#d9dbe2";
      c.fillText(s, x, y);
      cx = x + c.measureText(s).width;
      cy = y;
    }
    x += c.measureText(w).width;
  }
  if (n < tot || t % 1 < 0.55) {
    c.fillStyle = OR;
    c.fillRect(cx + 4, cy - T * 0.78, 4, T);
  }
  c.restore();
}
// L'étiquette posée sur la vidéo qui perce
export function etiquette(c, L, H) {
  c.clearRect(0, 0, L, H);
  c.save();
  police(c, 46, 800);
  const w = c.measureText("Ça perce").width + 62;
  c.shadowColor = "rgba(0,0,0,.4)";
  c.shadowBlur = 18;
  c.shadowOffsetY = 8;
  c.fillStyle = OR;
  boite(c, (L - w) / 2, 26, w, 84, 42);
  c.fill();
  c.beginPath();
  c.moveTo(L / 2 - 20, 106);
  c.lineTo(L / 2, 130);
  c.lineTo(L / 2 + 20, 106);
  c.fill();
  c.shadowColor = "transparent";
  c.fillStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.fillText("Ça perce", L / 2, 84);
  c.restore();
}

// ---------- l'affiche : un texte sur toute la largeur. Chaque ligne remplit sa bande, une loupe en fait enfler une et serre les autres
const _compo = new Map();
export function composer(c, texte, L, H, mur) {
  const cle = [texte, Math.round(L), Math.round(H), mur || 0].join("|");
  let r = _compo.get(cle);
  if (r) return r;
  if (_compo.size > 60) _compo.clear();
  c.save();
  police(c, 100, 800);
  if ("letterSpacing" in c) c.letterSpacing = "-3.6px";
  const mots = texte
      .trim()
      .replace(/\s+([?!:;»])/g, "\u00a0$1")
      .replace(/«\s+/g, "«\u00a0")
      .split(/ +/),
    long = (s) => c.measureText(s).width;
  const mes = (s) => {
    const m = c.measureText(s);
    return {
      s,
      g: m.actualBoundingBoxLeft,
      w: Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      a: m.actualBoundingBoxAscent,
      h: Math.max(1, m.actualBoundingBoxAscent + Math.max(0, m.actualBoundingBoxDescent)),
    };
  };
  const coupe = (max) => {
    const o = [];
    let l = "";
    for (const m of mots) {
      const e = l ? l + " " + m : m;
      if (l && long(e) > max) {
        o.push(l);
        l = m;
      } else l = e;
    }
    o.push(l);
    return o;
  };
  const essai = (ls, n, vise, cout) => {
    const l = ls.map(mes),
      nat = l.map((m) => (m.h * L) / m.w),
      S = nat.reduce((a, b) => a + b, 0) * n,
      e = Math.abs(Math.log(H / S / vise)) + cout;
    if (!r || e < r.e) r = { e, l: Array(n).fill(l).flat(), nat: Array(n).fill(nat).flat() };
  };
  if (mur) for (let n = 3; n <= 12; n++) essai([mots.join(" ")], n, mur, 0);
  else
    for (let k = 1; k <= Math.min(mots.length, 9); k++) {
      let a = Math.max(...mots.map(long)),
        b = long(mots.join(" "));
      for (let i = 0; i < 12; i++) {
        const m = (a + b) / 2;
        if (coupe(m).length > k) a = m;
        else b = m;
      }
      const ls = coupe(b);
      for (let n = 1; n <= 8; n++) essai(ls, n, 1.15, (n - 1) * 0.16);
    }
  c.restore();
  _compo.set(cle, r);
  return r;
}
// Pendant que l'affiche s'ouvre, ses lignes sont des images toutes prêtes : redessiner de vraies lettres à une autre taille à chaque image coûtait trop cher
const _bandes = new Map(),
  BORD = 2;
export function bande(m) {
  let b = _bandes.get(m.s);
  if (b) return b;
  if (_bandes.size > 12) _bandes.clear();
  const q = 1500 / m.w;
  b = document.createElement("canvas");
  b.width = Math.ceil((m.w + 2 * BORD) * q);
  b.height = Math.ceil((m.h + 2 * BORD) * q);
  const c = b.getContext("2d");
  c.scale(q, q);
  c.fillStyle = "#0b0b0d";
  c.textBaseline = "alphabetic";
  police(c, 100, 800);
  if ("letterSpacing" in c) c.letterSpacing = "-3.6px";
  c.fillText(m.s, m.g + BORD, m.a + BORD);
  _bandes.set(m.s, b);
  return b;
}
export function affiche(
  c,
  texte,
  { x = 0, y = 0, L = OL, H = OH, mur = 0, loupe = 1, foyer = 0, ecart = 7, encre = "#0b0b0d", vite = false } = {},
) {
  const { l, nat } = composer(c, texte, L, H, mur),
    p = nat.map((h, i) => h * (1 + loupe * Math.exp(-((i - foyer * (nat.length - 1)) ** 2) / 1.5))),
    s = p.reduce((a, b) => a + b, 0);
  c.save();
  c.fillStyle = encre;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  police(c, 100, 800);
  if ("letterSpacing" in c) c.letterSpacing = "-3.6px";
  let v = y;
  p.forEach((q, i) => {
    const h = ((H + ecart) * q) / s - ecart,
      m = l[i];
    if (vite && h > 1) {
      const kx = L / m.w,
        ky = h / m.h;
      c.drawImage(bande(m), x - BORD * kx, v - BORD * ky, (m.w + 2 * BORD) * kx, (m.h + 2 * BORD) * ky);
    } else if (h > 1) {
      c.save();
      c.translate(x, v);
      c.scale(L / m.w, h / m.h);
      c.fillText(m.s, m.g, m.a);
      c.restore();
    }
    v += h + ecart;
  });
  c.restore();
  return l.length;
}
