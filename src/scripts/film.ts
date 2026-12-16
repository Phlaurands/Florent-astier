// Le film du haut de page : un temps t (secondes) → la position de chaque élément.
// Même principe qu'une composition Remotion, mais joué en direct dans la page.
// Seuls transform, opacity et quelques filtres courts sont animés.

const D = 25; // durée de la boucle
// l'idée, les visuels, l'équipe, les chiffres, la version B
const ACTS = [0, 3.8, 8.8, 13.6, 19.6];
const STILLS = [3.3, 7.6, 12.6, 18.7, 24.0]; // image fixe de chaque chapitre (mouvement réduit, pause)

const IDEA = "Ce que je dis au premier date vs ce que je pense vraiment";
const NEW_B = "ma mère a compris";
const VIEWS = [3400, 1200, 48000, 6100]; // inventés
const WIN = 2;
const PAUSED = 1; // la vidéo de Sami, mise en pause à la revue

// ---------- courbes ----------
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const A = (a: number, b: number) => 1 - 3 * b + 3 * a;
  const B = (a: number, b: number) => 3 * b - 6 * a;
  const C = (a: number) => 3 * a;
  const calc = (t: number, a: number, b: number) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t: number, a: number, b: number) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (calc(t, x1, x2) - x) / s;
    }
    return calc(t, y1, y2);
  };
};
const OUT = bezier(0.16, 1, 0.3, 1);
const IN = bezier(0.55, 0, 0.75, 0.2);
const INOUT = bezier(0.65, 0, 0.35, 1);
const GLIDE = bezier(0.45, 0, 0.15, 1);
const SOFT = bezier(0.22, 1.12, 0.36, 1);
const LIN = (x: number) => x;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const p = (t: number, a: number, b: number, ease = OUT) => ease(clamp01((t - a) / (b - a)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) return mix(k[i - 1][1], k[i][1], INOUT((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  }
  return k[k.length - 1][1];
};
const fmt = (n: number) => {
  if (n < 1000) return String(Math.round(n / 10) * 10);
  const k = n / 1000;
  return (k < 10 ? k.toFixed(1).replace(".", ",") : Math.round(k).toString()) + " k";
};

type Box = { x: number; y: number; s: number; r: number; o: number };
type Pt = { x: number; y: number };

export function startFilm() {
  const film = document.getElementById("film");
  if (!film || film.dataset.ready) return; // une seule horloge, même si le script est chargé deux fois
  film.dataset.ready = "1";
  const $ = <T extends Element>(sel: string, root: ParentNode = film) => root.querySelector(sel) as T;
  const $$ = <T extends Element>(sel: string, root: ParentNode = film) =>
    Array.from(root.querySelectorAll(sel)) as T[];

  const cam = $<HTMLElement>(".cam");
  const words = $$<HTMLElement>(".kw");
  const feed = $<HTMLElement>(".feed");
  const feedStrip = $<HTMLElement>(".feed-strip");
  const conv = $<HTMLElement>(".conv");
  const bubs = $$<HTMLElement>(".conv .bub");
  const card = $<HTMLElement>(".card.idea");
  const typed = $<HTMLElement>(".typed", card);
  const cardCaret = $<HTMLElement>(".caret", card);
  const persona = $<HTMLElement>(".persona");
  const veil = $<HTMLElement>(".veil");
  const scan = $<HTMLElement>(".scan");
  const personaChip = $<HTMLElement>(".persona .chip");
  const notif = $<HTMLElement>(".notif");
  const tl = $<HTMLElement>(".tl");
  const tracks = $$<HTMLElement>(".tl-tracks i");
  const tlHead = $<HTMLElement>(".tl-head");
  const links = $$<SVGPathElement>(".links path");
  const chat = $<HTMLElement>(".chat");
  const avs = $$<HTMLElement>(".av:not(.recruit)");
  const recruit = $<HTMLElement>(".recruit");
  const pay = $<HTMLElement>(".pay");
  const night = $<HTMLElement>(".night");
  const nightA = $<HTMLElement>(".night-a");
  const nightB = $<HTMLElement>(".night-b");
  const edit = $<HTMLElement>(".edit");
  const strike = $<HTMLElement>(".old i", edit);
  const oldTxt = $<HTMLElement>(".old b", edit);
  const newTxt = $<HTMLElement>(".new", edit);
  const editCaret = $<HTMLElement>(".caret", edit);
  const list = $<HTMLElement>(".list");
  const rows = $$<HTMLElement>(".row", list);
  const flag = $<HTMLElement>(".flag");
  const glow = $<HTMLElement>(".glow");
  const rings = $$<HTMLElement>(".burst i");
  const phones = $$<HTMLElement>(".ph").map((el) => ({
    el,
    views: el.querySelector(".ph-views") as HTMLElement,
    num: el.querySelector(".ph-views b") as HTMLElement,
    prog: el.querySelector(".ph-prog i") as HTMLElement,
    rec: el.querySelector(".ph-rec") as HTMLElement,
    tag: el.querySelector(".ph-tag") as HTMLElement,
    state: el.querySelector(".ph-state") as HTMLElement,
    sweep: el.querySelector(".sweep") as HTMLElement,
    label: el.querySelector(".ph-label") as HTMLElement,
    name: (el.querySelector(".ph-label") as HTMLElement).textContent ?? "",
  }));
  links.forEach((l) => l.setAttribute("pathLength", "1"));

  const wrap = film.closest(".film-wrap") as HTMLElement;
  const playBtn = $<HTMLButtonElement>(".play", wrap);
  const chapterBtns = $$<HTMLButtonElement>(".chapters button", wrap);
  const chapterBars = $$<HTMLElement>(".chapters .bar i", wrap);

  // ---------- mise en page ----------
  let W = 0, H = 0, portrait = false, pw = 0, bodyH = 0, feedW = 0, avS = 84, chatW = 0, tlW = 0;
  let slots: Box[] = [];
  let avPos: Pt[] = [];
  let recruitPos: Pt = { x: 0, y: 0 };

  const layout = () => {
    W = film.clientWidth;
    H = film.clientHeight;
    portrait = W / H < 0.95;
    if (portrait) {
      pw = Math.min((H * 0.36) / 1.73, W * 0.39);
      bodyH = pw * 1.73;
      const gx = pw * 0.58, gy = bodyH * 0.55 + 10, cy = H * 0.56;
      slots = [
        { x: W / 2 - gx, y: cy - gy, s: 1, r: -2, o: 1 },
        { x: W / 2 + gx, y: cy - gy + 14, s: 1, r: 1.5, o: 1 },
        { x: W / 2 - gx, y: cy + gy - 4, s: 1, r: 1.5, o: 1 },
        { x: W / 2 + gx, y: cy + gy + 10, s: 1, r: -2, o: 1 },
      ];
      avS = Math.min(62, W * 0.16);
      avPos = [0, 1, 2, 3].map((i) => ({ x: W * (0.14 + i * 0.24), y: H * 0.55 }));
      recruitPos = { x: W / 2, y: H * 0.8 };
    } else {
      pw = Math.min((H * 0.62) / 1.73, W * 0.18);
      bodyH = pw * 1.73;
      const gap = pw * 0.26;
      slots = [0, 1, 2, 3].map((i) => ({
        x: W / 2 + (i - 1.5) * (pw + gap),
        y: H * 0.56 + [8, -10, 4, -6][i],
        s: 1,
        r: [-2, 1.5, -1, 2][i],
        o: 1,
      }));
      avS = Math.min(96, W * 0.075);
      avPos = [0, 1, 2, 3].map((i) => ({ x: W * (0.56 + i * 0.115), y: H * 0.44 }));
      recruitPos = { x: W * 0.73, y: H * 0.76 };
    }
    feedW = pw * (portrait ? 1.22 : 1.12);
    for (const P of phones) {
      P.el.style.width = pw + "px";
      P.el.style.fontSize = pw / 15 + "px";
    }
    feed.style.width = feedW + "px";
    feed.style.fontSize = feedW / 15 + "px";
    card.style.width = (portrait ? W * 0.86 : Math.min(W * 0.42, 520)) + "px";
    card.style.fontSize = (portrait ? 20 : Math.min(26, W * 0.021)) + "px";
    persona.style.width = (portrait ? W * 0.27 : Math.min(W * 0.16, 210)) + "px";
    const sideW = portrait ? W * 0.86 : Math.min(W * 0.25, 330);
    notif.style.width = sideW + "px";
    tlW = sideW;
    tl.style.width = tlW + "px";
    chatW = portrait ? W * 0.88 : Math.min(W * 0.32, 400);
    chat.style.width = chatW + "px";
    chat.style.fontSize = (portrait ? 14 : 15) + "px";
    for (const a of [...avs, recruit]) a.style.setProperty("--avs", avS + "px");
    edit.style.width = (portrait ? W * 0.88 : Math.min(W * 0.4, 500)) + "px";
    edit.style.fontSize = (portrait ? 19 : Math.min(25, W * 0.02)) + "px";
    list.style.width = (portrait ? W * 0.88 : Math.min(W * 0.3, 390)) + "px";
    list.style.fontSize = (portrait ? 15 : 17) + "px";
    glow.style.width = glow.style.height = bodyH * 1.7 + "px";
    for (const r of rings) {
      r.style.width = pw + "px";
      r.style.height = bodyH + "px";
    }
  };

  const place = (el: HTMLElement, b: Box) => {
    el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) translate(-50%, -50%) rotate(${b.r}deg) scale(${b.s})`;
    el.style.opacity = String(clamp01(b.o));
  };
  const placeTL = (el: HTMLElement, b: Box, w: number, h: number) => {
    el.style.transform = `translate3d(${b.x - w / 2}px, ${b.y - h / 2}px, 0) rotate(${b.r}deg) scale(${b.s})`;
    el.style.opacity = String(clamp01(b.o));
  };
  const show = (el: Element, on: boolean) => {
    const st = (el as HTMLElement).style;
    const v = on ? "visible" : "hidden";
    if (st.visibility !== v) st.visibility = v;
  };
  const pop = (el: HTMLElement, k: number, dy = 8) => {
    el.style.opacity = String(clamp01(k));
    el.style.transform = `translate3d(0, ${(1 - k) * dy}px, 0) scale(${mix(0.92, 1, k)})`;
  };

  // ---------- une image du film ----------
  const render = (t: number) => {
    const win = slots[WIN];

    // Caméra : lents travellings, et un rapproché sur la vidéo qui perce
    const focus = p(t, 16.9, 17.6, GLIDE) * (1 - p(t, 18.9, 19.9, GLIDE));
    const camS =
      keys(t, [[0, 1.05], [1.3, 1], [3.6, 1.02], [4.6, 1], [8.4, 1.02], [9.3, 1], [13.3, 1.015], [14.4, 1], [16.8, 1.01], [19.9, 1], [22, 1.015], [23.2, 1], [D, 1.03]]) +
      focus * (portrait ? 0.025 : 0.06);
    const camX = (W / 2 - win.x) * focus * (portrait ? 0.2 : 0.55);
    const camY = (H * 0.55 - win.y) * focus * (portrait ? 0.15 : 0.55);
    const fadeIn = p(t, 0, 0.8);
    const fadeOut = p(t, D - 0.6, D, IN);
    cam.style.transform = `translate3d(${camX}px, ${camY}px, 0) scale(${camS - fadeOut * 0.03})`;
    cam.style.opacity = String(Math.min(fadeIn, 1 - fadeOut));

    // Titres des chapitres
    words.forEach((w, i) => {
      const a = ACTS[i] + (i === 0 ? 0.35 : 0.25);
      const b = i < ACTS.length - 1 ? ACTS[i + 1] : D - 0.4;
      const inK = p(t, a, a + 0.8);
      const outK = p(t, b - 0.45, b, IN);
      const span = w.firstElementChild as HTMLElement;
      span.style.transform = `translate3d(0, ${(1 - inK) * 105 - outK * 105}%, 0)`;
      span.style.opacity = String(Math.min(inK * 1.4, 1 - outK));
      show(w, inK > 0 && outK < 1);
    });

    // ===== 1. L'idée : le fil défile, s'arrête, l'idée en sort =====
    const feedPos = portrait ? { x: W / 2, y: H * 0.43 } : { x: W * 0.32, y: H * 0.55 };
    const assetPos = portrait ? { x: W / 2, y: H * 0.52, s: 0.95 } : { x: W * 0.5, y: H * 0.55, s: 1.08 };
    const chatPos = portrait ? { x: W / 2, y: H * 0.23 } : { x: W * 0.26, y: H * 0.5 };
    const cardPos = portrait ? { x: W / 2, y: H * 0.8 } : { x: W * 0.64, y: H * 0.55 };

    const fIn = p(t, 0.2, 1.0);
    const scrollK = p(t, 0.4, 1.7, INOUT);
    const vel = Math.abs(p(t + 0.04, 0.4, 1.7, INOUT) - scrollK) / 0.04;
    feedStrip.style.transform = `translate3d(0, ${-scrollK * 75}%, 0)`;
    feedStrip.style.filter = vel > 0.25 ? `blur(${Math.min(4, vel * 1.3).toFixed(1)}px)` : "";
    // le téléphone glisse au centre et devient l'écran qu'on fabrique, puis part vers le brief
    const toAsset = p(t, 3.6, 4.5, GLIDE);
    const toChat = p(t, 8.35, 9.1, GLIDE);
    let fb: Box = {
      x: mix(feedPos.x, assetPos.x, toAsset),
      y: mix(feedPos.y, assetPos.y, toAsset) + (1 - fIn) * 50,
      s: mix(mix(0.94, 1, fIn), assetPos.s, toAsset),
      r: portrait ? 0 : mix(mix(0, -3, fIn), 0, toAsset),
      o: fIn * 1.4,
    };
    fb = { x: mix(fb.x, chatPos.x, toChat), y: mix(fb.y, chatPos.y, toChat), s: fb.s * mix(1, 0.35, toChat), r: fb.r, o: fb.o * (1 - p(t, 8.6, 9.05, IN)) };
    placeTL(feed, fb, feedW, feedW * 1.73);
    show(feed, t < 9.1);

    const cIn = p(t, 1.6, 2.25, SOFT);
    const cOut = p(t, 3.5, 4.15, GLIDE);
    const typeK = clamp01((t - 1.9) / 1.05);
    typed.textContent = IDEA.slice(0, Math.round(IDEA.length * typeK));
    cardCaret.style.opacity = typeK < 1 || Math.floor(t * 2.2) % 2 === 0 ? "1" : "0";
    place(card, {
      x: mix(mix(feedPos.x, cardPos.x, cIn), assetPos.x, cOut),
      y: mix(mix(feedPos.y, cardPos.y, cIn), assetPos.y, cOut),
      s: mix(0.7, 1, cIn) * mix(1, 0.35, cOut),
      r: mix(-3, 0, cIn),
      o: Math.min(cIn * 2, 1 - p(t, 3.75, 4.15, IN)),
    });
    show(card, t > 1.55 && t < 4.2);

    // ===== 2. Les visuels : conversation, persona IA, notification, motion =====
    conv.style.opacity = String(p(t, 3.95, 4.4, INOUT));
    bubs.forEach((b, i) => pop(b, p(t, 4.7 + i * 0.6, 5.15 + i * 0.6, SOFT)));
    const out2 = p(t, 8.2, 8.75, IN);

    const pIn = p(t, 4.8, 5.35, SOFT);
    const pPos = portrait ? { x: W * 0.18, y: H * 0.66 } : { x: W * 0.21, y: H * 0.5 };
    place(persona, { x: pPos.x - out2 * 30, y: pPos.y + (1 - pIn) * 30, s: mix(0.9, 1, pIn), r: portrait ? -4 : -2, o: Math.min(pIn * 1.5, 1 - out2) });
    const genK = p(t, 5.2, 6.4, INOUT);
    veil.style.transform = `scaleY(${1 - genK})`;
    veil.style.transformOrigin = "50% 100%";
    scan.style.transform = `translate3d(0, ${genK * persona.offsetWidth * 1.333}px, 0)`;
    scan.style.opacity = genK > 0 && genK < 1 ? "1" : "0";
    personaChip.style.opacity = String(p(t, 6.4, 6.8));
    show(persona, t > 4.75 && t < 8.8);

    const nIn = p(t, 5.6, 6.15, SOFT);
    const nPos = portrait ? { x: W / 2, y: H * 0.15 } : { x: W * 0.79, y: H * 0.32 };
    place(notif, { x: nPos.x + out2 * 30, y: nPos.y - (1 - nIn) * 26, s: 1, r: 0, o: Math.min(nIn * 1.5, 1 - out2) });
    show(notif, t > 5.55 && t < 8.8);

    const tIn = p(t, 6.4, 6.95, SOFT);
    const tPos = portrait ? { x: W / 2, y: H * 0.87 } : { x: W * 0.79, y: H * 0.68 };
    place(tl, { x: tPos.x + out2 * 30, y: tPos.y + (1 - tIn) * 26, s: 1, r: 0, o: Math.min(tIn * 1.5, 1 - out2) });
    tracks.forEach((tr, i) => (tr.style.transform = `scaleX(${p(t, 6.6 + i * 0.15, 7.3 + i * 0.15)})`));
    tlHead.style.transform = `translate3d(${p(t, 6.7, 8.5, LIN) * (tlW - 30)}px, 0, 0)`;
    show(tl, t > 6.35 && t < 8.8);

    // ===== 3. L'équipe : brief, réponses, paiement, nouvelle recrue =====
    const chIn = p(t, 8.85, 9.4, SOFT);
    const out3 = p(t, 12.9, 13.45, IN);
    place(chat, { x: chatPos.x - out3 * 20, y: chatPos.y + (1 - chIn) * 20, s: mix(0.6, 1, chIn), r: 0, o: Math.min(chIn * 1.6, 1 - out3) });
    show(chat, t > 8.8 && t < 13.5);
    const chatH = chat.offsetHeight;
    const from: Pt = portrait ? { x: chatPos.x, y: chatPos.y + chatH / 2 } : { x: chatPos.x + chatW / 2, y: chatPos.y };

    avs.forEach((a, i) => {
      const at = avPos[i];
      const k = p(t, 9.25 + i * 0.1, 9.85 + i * 0.1, SOFT);
      const morph = p(t, 13.35, 13.8, IN);
      a.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) translate(-50%, -${avS / 2}px) scale(${mix(0.6, 1, k) * mix(1, 1.4, morph)})`;
      a.style.opacity = String(Math.min(k * 1.5, 1 - morph));
      show(a, t > 9.2 && t < 13.85);
      const rk = i === 3 ? p(t, 11.75, 12.15, SOFT) : p(t, 10.4 + i * 0.3, 10.8 + i * 0.3, SOFT);
      pop(a.querySelector(".reply") as HTMLElement, rk * (1 - out3));
      // le fil du brief
      const l = links[i];
      const to: Pt = { x: at.x, y: at.y - avS / 2 - 6 };
      const d = portrait
        ? `M${from.x} ${from.y} C${from.x} ${from.y + 60} ${to.x} ${to.y - 60} ${to.x} ${to.y}`
        : `M${from.x} ${from.y} C${mix(from.x, to.x, 0.5)} ${from.y} ${to.x - 24} ${to.y - 46} ${to.x} ${to.y}`;
      if (t > 9.5 && t < 13.5) l.setAttribute("d", d);
      l.style.strokeDashoffset = String(1 - p(t, 9.7 + i * 0.12, 10.35 + i * 0.12, INOUT));
      l.style.opacity = String(1 - out3);
    });
    const payK = p(t, 11.3, 11.7, SOFT) * (1 - out3);
    const a3 = avPos[3];
    const payAt = portrait ? { x: W * 0.74, y: a3.y + avS + 62 } : { x: a3.x - 10, y: a3.y + avS / 2 + 78 };
    place(pay, { x: payAt.x, y: payAt.y - (1 - payK) * 10, s: mix(0.9, 1, payK), r: 0, o: payK });
    show(pay, payK > 0.001);
    const rcK = p(t, 12.0, 12.5, SOFT) * (1 - out3);
    recruit.style.transform = `translate3d(${recruitPos.x}px, ${recruitPos.y}px, 0) translate(-50%, -${avS / 2}px) scale(${mix(0.7, 1, rcK)})`;
    recruit.style.opacity = String(rcK);
    pop(recruit.querySelector(".reply") as HTMLElement, p(t, 12.25, 12.65, SOFT) * (1 - out3));
    show(recruit, rcK > 0.001);

    // ===== 4. Les chiffres : relevé de la nuit, revue, pause, pub =====
    const act5 = t >= ACTS[4];
    const winK = p(t, 16.9, 17.6, GLIDE);
    const outK = p(t, 19.6, 20.5, GLIDE);
    const finK = p(t, 22.1, 22.9, GLIDE);
    const editPhone: Box = portrait ? { x: W / 2, y: H * 0.66, s: 1.2, r: 0, o: 1 } : { x: W * 0.68, y: H * 0.55, s: 1.1, r: 0, o: 1 };
    const finalB: Box = portrait ? { x: W / 2, y: H * 0.4, s: 0.92, r: 0, o: 1 } : { x: W * 0.3, y: H * 0.55, s: 1, r: 0, o: 1 };
    let winBox: Box = win;

    const nk = p(t, 14.0, 14.45, SOFT) * (1 - p(t, 19.4, 19.8, IN));
    place(night, { x: portrait ? W - 22 - night.offsetWidth / 2 : W / 2, y: portrait ? H * 0.15 : H * 0.12, s: mix(0.9, 1, nk), r: 0, o: nk });
    show(night, nk > 0.001);
    const swap = p(t, 17.85, 18.2, INOUT);
    nightA.style.opacity = String(1 - swap);
    nightB.style.opacity = String(swap);

    phones.forEach((P, i) => {
      const slot = slots[i];
      const st = 13.35 + i * 0.08;
      const k = p(t, st, st + 1.0, SOFT);
      const origin = avPos[i];
      let b: Box = {
        x: mix(origin.x, slot.x, k),
        y: mix(origin.y, slot.y, k),
        s: mix(avS / pw, 1, k),
        r: mix(0, slot.r, k),
        o: clamp01((t - st) / 0.3),
      };
      let dim = 0, blur = 0;

      if (i === WIN) {
        b.s *= mix(1, 1.1, winK) * (1 + 0.04 * Math.sin(Math.PI * p(t, 17.3, 17.75, LIN)));
        b.r = mix(b.r, 0, winK);
        b = { ...b, x: mix(b.x, editPhone.x, outK), y: mix(b.y, editPhone.y, outK), s: mix(b.s, editPhone.s, outK) };
        b = { ...b, x: mix(b.x, finalB.x, finK), y: mix(b.y, finalB.y, finK), s: mix(b.s, finalB.s, finK) };
        winBox = b;
      } else {
        dim = winK * (i === PAUSED ? 1 : 0.85);
        blur = winK * 1.5;
        b.s *= mix(1, 0.95, winK);
        const dir = slot.x < W / 2 ? -1 : 1;
        b.x += dir * outK * W * 0.08;
        b.s *= mix(1, 0.9, outK);
        blur += outK * 5;
        b.o *= 1 - outK;
        if ((i === 0 || i === 1) && t >= 22.4) {
          const side = i === 1 ? -1 : 1;
          const k3 = p(t, 22.4 + (i === 0 ? 0.1 : 0), 23.3, SOFT);
          const tgt: Box = portrait
            ? { x: finalB.x + side * W * 0.3, y: finalB.y + 16, s: 0.76, r: side * 4, o: 1 }
            : { x: finalB.x + side * pw * 1.08, y: finalB.y + 12, s: 0.86, r: side * 3, o: 1 };
          b = { x: mix(finalB.x, tgt.x, k3), y: mix(finalB.y, tgt.y, k3), s: mix(0.8, tgt.s, k3), r: mix(0, tgt.r, k3), o: clamp01(k3 * 2.5) };
          dim = 0;
          blur = (1 - clamp01(k3 * 1.6)) * 3;
        }
      }
      const life = p(t, st + 0.8, st + 1.6) * (i === WIN ? 1 : 1 - outK);
      b.y += Math.sin(t * 1.6 + i * 1.9) * 3 * life;
      b.r += Math.sin(t * 1.05 + i) * 0.35 * life;
      if (t < st) b.o = 0;
      placeTL(P.el, b, pw, bodyH);
      P.el.style.zIndex = i === WIN ? "3" : "2";
      const f = dim > 0.01 || blur > 0.05
        ? `saturate(${(1 - dim * 0.85).toFixed(2)}) brightness(${(1 - dim * 0.2).toFixed(2)}) blur(${blur.toFixed(1)}px)`
        : "";
      if (P.el.style.filter !== f) P.el.style.filter = f;
      if (dim > 0.01) P.el.style.opacity = String(clamp01(b.o) * (1 - dim * 0.45));
      show(P.el, b.o > 0.001);
      P.el.classList.toggle("win", i === WIN && t > 17.0);

      // relevé : la barre de lecture et les vues
      P.rec.style.opacity = "0";
      const progK = act5 ? p(t, 22.5, D, LIN) : p(t, 13.9 + i * 0.1, 16.5, LIN);
      P.prog.style.transform = `scaleX(${progK})`;
      const vk = clamp01((t - 14.6) / (i === WIN ? 2.4 : 1.8));
      const curve = i === WIN ? Math.pow(vk, 2.6) : OUT(vk);
      const vis = p(t, 14.4, 14.85) * (1 - p(t, 19.6, 20.1));
      P.views.style.opacity = vis.toFixed(3);
      if (vis > 0) {
        const txt = fmt(VIEWS[i] * curve);
        if (P.num.textContent !== txt) P.num.textContent = txt;
      }
      if (i === WIN) {
        const pk = Math.sin(Math.PI * p(t, 17.0, 17.4, LIN));
        P.num.style.transform = `scale(${1 + pk * 0.12})`;
        P.sweep.style.transform = `translateX(${mix(-130, 260, p(t, 17.0, 17.7, INOUT))}%) skewX(-12deg)`;
      }

      // revue de la semaine : une en pause, une en pub
      let state = "", sk = 0;
      if (i === PAUSED) {
        state = "En pause";
        sk = p(t, 18.1, 18.5, SOFT);
      } else if (i === WIN) {
        state = "En pub";
        sk = p(t, 18.6, 19.0, SOFT);
      }
      sk *= 1 - p(t, 19.6, 19.95, IN);
      if (P.state.textContent !== state) {
        P.state.textContent = state;
        P.state.classList.toggle("pub", i === WIN);
      }
      P.state.style.opacity = String(clamp01(sk));
      P.state.style.transform = `scale(${mix(0.7, 1, sk)})`;

      // version B, C, D
      let tag = "", tagK = 0, label = P.name;
      if (i === WIN && t >= 21.7) {
        tag = "B";
        tagK = p(t, 21.7, 22.1, SOFT);
      }
      if ((i === 0 || i === 1) && t >= 22.4) {
        tag = i === 1 ? "C" : "D";
        tagK = p(t, 22.95, 23.35, SOFT);
      }
      if (act5 && portrait) label = "";
      if (P.tag.textContent !== tag) P.tag.textContent = tag;
      if (P.label.textContent !== label) P.label.textContent = label;
      P.tag.style.opacity = String(clamp01(tagK));
      P.tag.style.transform = `scale(${mix(0.6, 1, tagK)})`;
    });

    // Celle-là perce
    const gK = p(t, 17.0, 17.6) * (1 - p(t, 18.6, 19.6, INOUT));
    place(glow, { x: winBox.x, y: winBox.y, s: mix(0.6, 1, gK), r: 0, o: gK * 0.75 });
    rings.forEach((r, i) => {
      const k = p(t, 17.15 + i * 0.18, 18.2 + i * 0.18, OUT);
      place(r, { x: winBox.x, y: winBox.y, s: 1.08 + k * 0.5, r: 0, o: k > 0 && k < 1 ? (1 - k) * 0.9 : 0 });
    });
    const fK = p(t, 17.2, 17.65, SOFT) * (1 - p(t, 18.35, 18.7, IN));
    place(flag, { x: win.x, y: win.y - (bodyH * 1.1) / 2 - 18 - (1 - fK) * 10, s: mix(0.9, 1, fK), r: 0, o: fK });
    show(flag, fK > 0.001);

    // ===== 5. La version B =====
    const eIn = p(t, 20.0, 20.55, SOFT);
    const eOut = p(t, 22.1, 22.5, IN);
    const ePos = portrait ? { x: W / 2, y: H * 0.23 } : { x: W * 0.3, y: H * 0.55 };
    place(edit, { x: ePos.x - eOut * (portrait ? 0 : 30), y: ePos.y + (1 - eIn) * 26 - (portrait ? eOut * 20 : 0), s: mix(0.96, 1, eIn), r: 0, o: Math.min(eIn * 2, 1 - eOut) });
    show(edit, t > 19.95 && t < 22.55);
    strike.style.transform = `scaleX(${p(t, 20.75, 21.1, INOUT)})`;
    oldTxt.style.opacity = String(1 - 0.6 * p(t, 21.05, 21.25));
    const tk = clamp01((t - 21.15) / 0.55);
    newTxt.textContent = NEW_B.slice(0, Math.round(NEW_B.length * tk));
    editCaret.style.opacity = t > 21.05 && (tk < 1 || Math.floor(t * 2.2) % 2 === 0) ? "1" : "0";

    const lIn = p(t, 22.8, 23.35, SOFT);
    const lPos = portrait ? { x: W / 2, y: H * 0.83 } : { x: W * 0.79, y: H * 0.55 };
    place(list, { x: lPos.x, y: lPos.y + (1 - lIn) * 24, s: 1, r: 0, o: lIn });
    show(list, t > 22.75);
    rows.forEach((r, i) => {
      const k = p(t, 22.95 + i * 0.13, 23.45 + i * 0.13);
      r.style.opacity = String(k);
      r.style.transform = `translate3d(0, ${(1 - k) * 8}px, 0)`;
    });

    chapterBars.forEach((bar, i) => {
      const a = ACTS[i], b = i < ACTS.length - 1 ? ACTS[i + 1] : D;
      bar.style.transform = `scaleX(${clamp01((t - a) / (b - a))})`;
    });
  };

  // ---------- lecture ----------
  // Une seule horloge : le temps du film avance avec requestAnimationFrame et ne recule
  // que si l'on clique sur un chapitre, ou à la fin de la boucle.
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let t = reduce.matches ? STILLS[3] : 0;
  let playing = !reduce.matches;
  let visible = true;
  let last = 0;
  let raf = 0;

  const setPressed = () => {
    playBtn.setAttribute("aria-pressed", String(!playing));
    playBtn.setAttribute("aria-label", playing ? "Mettre le film en pause" : "Lancer le film");
  };
  const tick = (now: number) => {
    if (last) t = (t + Math.min(0.1, (now - last) / 1000)) % D;
    last = now;
    render(t);
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    const live = playing && visible && !document.hidden;
    film.classList.toggle("live", live);
    if (live) raf = requestAnimationFrame(tick);
    else render(t);
  };

  playBtn.addEventListener("click", () => {
    playing = !playing;
    setPressed();
    run();
  });
  chapterBtns.forEach((btn, i) =>
    btn.addEventListener("click", () => {
      t = playing ? ACTS[i] : STILLS[i];
      run();
    }),
  );
  reduce.addEventListener("change", () => {
    playing = !reduce.matches;
    if (!playing) t = STILLS[3];
    setPressed();
    run();
  });
  document.addEventListener("visibilitychange", run);
  new IntersectionObserver((e) => {
    const v = e[e.length - 1].isIntersecting;
    if (v === visible) return;
    visible = v;
    run();
  }).observe(film);

  let lastW = 0, lastH = 0;
  new ResizeObserver(() => {
    if (film.clientWidth === lastW && film.clientHeight === lastH) return;
    lastW = film.clientWidth;
    lastH = film.clientHeight;
    layout();
    render(t);
  }).observe(film);
  document.fonts?.ready.then(() => {
    layout();
    render(t);
  });

  // pour les captures : ?t=8.5 fige le film à cet instant
  const q = new URLSearchParams(location.search).get("t");
  if (q !== null) {
    t = parseFloat(q);
    playing = false;
  }
  setPressed();
  layout();
  run();
}

// Apparitions au défilement, pour le reste de la page
export function startReveals() {
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));

  // les petits plans vidéo des outils ne bougent que lorsqu'on les voit
  const live = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle("live", e.isIntersecting);
  });
  document.querySelectorAll(".tool-visual").forEach((el) => live.observe(el));
}
