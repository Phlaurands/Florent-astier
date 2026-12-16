// Le film du haut de page : un temps t (secondes) → la position de chaque élément.
// Même principe qu'une composition Remotion, mais joué en direct dans la page.
// Seuls transform, opacity et quelques filtres courts sont animés.

const D = 18; // durée de la boucle
const ACTS = [0, 4.4, 8.0, 11.8]; // l'idée, le tournage, les chiffres, la version B
const STILLS = [4.0, 7.4, 11.3, 17.2]; // image fixe de chaque chapitre (mouvement réduit, pause)

const IDEA = "Ce que je dis au premier date vs ce que je pense vraiment";
const NEW_B = "ma mère a compris";
const VIEWS = [3400, 1200, 48000, 6100]; // inventés
const WIN = 2;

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
const OUT = bezier(0.16, 1, 0.3, 1); // sortie très douce
const IN = bezier(0.55, 0, 0.75, 0.2);
const INOUT = bezier(0.65, 0, 0.35, 1);
const GLIDE = bezier(0.45, 0, 0.15, 1); // départ lent, arrivée posée
const SOFT = bezier(0.22, 1.12, 0.36, 1); // léger dépassement
const LIN = (x: number) => x;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const p = (t: number, a: number, b: number, ease = OUT) => ease(clamp01((t - a) / (b - a)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** courbe par clés : [t, valeur], fondu INOUT entre deux clés */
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

export function startFilm() {
  const film = document.getElementById("film");
  if (!film) return;
  const $ = <T extends Element>(sel: string, root: ParentNode = film) => root.querySelector(sel) as T;
  const $$ = <T extends Element>(sel: string, root: ParentNode = film) =>
    Array.from(root.querySelectorAll(sel)) as T[];

  const cam = $<HTMLElement>(".cam");
  const words = $$<HTMLElement>(".kw");
  const feed = $<HTMLElement>(".feed");
  const feedStrip = $<HTMLElement>(".feed-strip");
  const card = $<HTMLElement>(".card:not(.edit):not(.list)");
  const typed = $<HTMLElement>(".typed", card);
  const cardCaret = $<HTMLElement>(".caret", card);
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
    sweep: el.querySelector(".sweep") as HTMLElement,
    label: el.querySelector(".ph-label") as HTMLElement,
    name: (el.querySelector(".ph-label") as HTMLElement).textContent ?? "",
  }));

  const wrap = film.closest(".film-wrap") as HTMLElement;
  const playBtn = $<HTMLButtonElement>(".play", wrap);
  const chapterBtns = $$<HTMLButtonElement>(".chapters button", wrap);
  const chapterBars = $$<HTMLElement>(".chapters .bar i", wrap);

  // ---------- mise en page ----------
  let W = 0, H = 0, portrait = false, pw = 0, bodyH = 0, feedW = 0;
  let slots: Box[] = [];

  const layout = () => {
    W = film.clientWidth;
    H = film.clientHeight;
    portrait = W / H < 0.95;
    if (portrait) {
      pw = Math.min((H * 0.36) / 1.73, W * 0.39);
      bodyH = pw * 1.73;
      const gx = pw * 0.58, gy = bodyH * 0.55 + 10, cy = H * 0.55;
      slots = [
        { x: W / 2 - gx, y: cy - gy, s: 1, r: -2, o: 1 },
        { x: W / 2 + gx, y: cy - gy + 14, s: 1, r: 1.5, o: 1 },
        { x: W / 2 - gx, y: cy + gy - 4, s: 1, r: 1.5, o: 1 },
        { x: W / 2 + gx, y: cy + gy + 10, s: 1, r: -2, o: 1 },
      ];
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
    edit.style.width = (portrait ? W * 0.88 : Math.min(W * 0.4, 500)) + "px";
    edit.style.fontSize = (portrait ? 19 : Math.min(25, W * 0.02)) + "px";
    list.style.width = (portrait ? W * 0.88 : Math.min(W * 0.3, 390)) + "px";
    list.style.fontSize = (portrait ? 15 : 17) + "px";
    const gs = bodyH * 1.7;
    glow.style.width = glow.style.height = gs + "px";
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
  const show = (el: HTMLElement, on: boolean) => {
    const v = on ? "visible" : "hidden";
    if (el.style.visibility !== v) el.style.visibility = v;
  };

  // ---------- une image du film ----------
  const render = (t: number) => {
    const win = slots[WIN];

    // Caméra : lents travellings dans chaque chapitre, et un rapproché sur la vidéo qui perce
    const focus = p(t, 10.15, 10.9, GLIDE) * (1 - p(t, 11.7, 12.6, GLIDE));
    const camS = keys(t, [[0, 1.06], [1.4, 1.0], [4.2, 1.025], [5.4, 0.99], [8.0, 1.0], [10.1, 1.01], [12.6, 1.0], [15.2, 1.02], [16.4, 1.0], [D, 1.03]]) + focus * 0.06;
    const camX = (W / 2 - win.x) * focus * 0.55;
    const camY = (H * 0.55 - win.y) * focus * 0.55;
    const fadeIn = p(t, 0, 0.8, OUT);
    const fadeOut = p(t, D - 0.6, D, IN);
    cam.style.transform = `translate3d(${camX}px, ${camY}px, 0) scale(${camS - fadeOut * 0.03})`;
    cam.style.opacity = String(Math.min(fadeIn, 1 - fadeOut));

    // Titres des chapitres : ils montent, sortent par le haut
    words.forEach((w, i) => {
      const a = ACTS[i] + (i === 0 ? 0.35 : 0.25);
      const b = i < 3 ? ACTS[i + 1] : D - 0.4;
      const inK = p(t, a, a + 0.8);
      const outK = p(t, b - 0.45, b, IN);
      const span = w.firstElementChild as HTMLElement;
      span.style.transform = `translate3d(0, ${(1 - inK) * 105 - outK * 105}%, 0)`;
      span.style.opacity = String(Math.min(inK * 1.4, 1 - outK));
      show(w, inK > 0 && outK < 1);
    });

    // Acte 1 : le fil défile, s'arrête sur une vidéo, l'idée en sort
    const feedPos = portrait ? { x: W / 2, y: H * 0.43 } : { x: W * 0.32, y: H * 0.55 };
    const cardPos = portrait ? { x: W / 2, y: H * 0.8 } : { x: W * 0.64, y: H * 0.55 };
    const fIn = p(t, 0.2, 1.1);
    const fOut = p(t, 4.1, 4.75, INOUT);
    const scrollK = p(t, 0.5, 2.05, INOUT);
    const vel = Math.abs(p(t + 0.04, 0.5, 2.05, INOUT) - scrollK) / 0.04;
    feedStrip.style.transform = `translate3d(0, ${-scrollK * 75}%, 0)`;
    feedStrip.style.filter = vel > 0.25 ? `blur(${Math.min(4, vel * 1.3).toFixed(1)}px)` : "";
    placeTL(
      feed,
      {
        x: feedPos.x - fOut * (portrait ? 0 : W * 0.04),
        y: feedPos.y + (1 - fIn) * 50 + fOut * 24,
        s: mix(0.94, 1, fIn) * mix(1, 0.9, fOut),
        r: portrait ? 0 : mix(0, -3, fIn),
        o: Math.min(fIn * 1.4, 1 - fOut),
      },
      feedW,
      feedW * 1.73,
    );
    show(feed, t < 4.8);

    const cIn = p(t, 2.0, 2.7, SOFT);
    const cOut = p(t, 4.15, 4.75, INOUT);
    const typeK = clamp01((t - 2.4) / 1.15);
    typed.textContent = IDEA.slice(0, Math.round(IDEA.length * typeK));
    cardCaret.style.opacity = typeK < 1 || Math.floor(t * 2.2) % 2 === 0 ? "1" : "0";
    const cardX = W / 2, cardY = H * 0.55;
    place(card, {
      x: mix(mix(feedPos.x, cardPos.x, cIn), cardX, cOut),
      y: mix(mix(feedPos.y, cardPos.y, cIn), cardY, cOut),
      s: mix(0.7, 1, cIn) * mix(1, 0.45, cOut),
      r: mix(-3, 0, cIn),
      o: Math.min(cIn * 2, 1 - p(t, 4.35, 4.8, IN)),
    });
    show(card, t > 1.95 && t < 4.85);

    // Les téléphones
    const act4 = t >= ACTS[3];
    const winK = p(t, 10.15, 10.9, GLIDE);
    const outK = p(t, 11.8, 12.8, GLIDE);
    const finK = p(t, 15.1, 16.0, GLIDE);
    const editPhone: Box = portrait
      ? { x: W / 2, y: H * 0.66, s: 1.2, r: 0, o: 1 }
      : { x: W * 0.68, y: H * 0.55, s: 1.1, r: 0, o: 1 };
    const finalB: Box = portrait
      ? { x: W / 2, y: H * 0.4, s: 0.92, r: 0, o: 1 }
      : { x: W * 0.3, y: H * 0.55, s: 1, r: 0, o: 1 };
    let winBox: Box = win;

    phones.forEach((P, i) => {
      const slot = slots[i];
      const st = 4.4 + i * 0.12;
      const k = p(t, st, st + 1.1, SOFT);
      let b: Box = {
        x: mix(cardX, slot.x, k),
        y: mix(cardY, slot.y, k),
        s: mix(0.4, 1, k),
        r: mix(i % 2 ? 6 : -6, slot.r, k),
        o: clamp01((t - st) / 0.3),
      };
      let dim = 0, blur = 0;

      if (i === WIN) {
        b.s *= mix(1, 1.1, winK) * (1 + 0.04 * Math.sin(Math.PI * p(t, 10.55, 11.0, LIN)));
        b.r = mix(b.r, 0, winK);
        b = { ...b, x: mix(b.x, editPhone.x, outK), y: mix(b.y, editPhone.y, outK), s: mix(b.s, editPhone.s, outK) };
        b = { ...b, x: mix(b.x, finalB.x, finK), y: mix(b.y, finalB.y, finK), s: mix(b.s, finalB.s, finK) };
        winBox = b;
      } else {
        dim = winK;
        blur = winK * 1.5;
        b.s *= mix(1, 0.95, winK);
        // ils s'éloignent : flou de profondeur, glissé, fondu
        const dir = slot.x < W / 2 ? -1 : 1;
        b.x += dir * outK * W * 0.08;
        b.s *= mix(1, 0.9, outK);
        blur += outK * 5;
        b.o *= 1 - outK;
        // Sami et Léa reviennent avec les versions C et D
        if ((i === 0 || i === 1) && t >= 15.45) {
          const side = i === 1 ? -1 : 1;
          const k3 = p(t, 15.45 + (i === 0 ? 0.1 : 0), 16.4, SOFT);
          const tgt: Box = portrait
            ? { x: finalB.x + side * W * 0.3, y: finalB.y + 16, s: 0.76, r: side * 4, o: 1 }
            : { x: finalB.x + side * pw * 1.08, y: finalB.y + 12, s: 0.86, r: side * 3, o: 1 };
          b = {
            x: mix(finalB.x, tgt.x, k3),
            y: mix(finalB.y, tgt.y, k3),
            s: mix(0.8, tgt.s, k3),
            r: mix(0, tgt.r, k3),
            o: clamp01(k3 * 2.5),
          };
          dim = 0;
          blur = (1 - clamp01(k3 * 1.6)) * 3;
        }
      }
      // le téléphone flotte un peu, comme tenu à la main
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
      P.el.classList.toggle("win", i === WIN && t > 10.3);

      // tournage : point rouge qui respire, barre de lecture
      const shoot = t > 5.2 && t < 8.0;
      P.rec.style.opacity = shoot ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5))).toFixed(2) : "0";
      const progK = act4 ? p(t, 15.4, D, LIN) : clamp01((t - 5.1 - i * 0.15) / 2.7);
      P.prog.style.transform = `scaleX(${progK})`;

      // les chiffres : les autres montent vite puis plafonnent, elle part tard et décolle
      const vk = clamp01((t - 8.3) / (i === WIN ? 2.3 : 1.8));
      const curve = i === WIN ? Math.pow(vk, 2.6) : OUT(vk);
      const vis = p(t, 8.1, 8.6) * (1 - p(t, 11.8, 12.3));
      P.views.style.opacity = vis.toFixed(3);
      if (vis > 0) {
        const txt = fmt(VIEWS[i] * curve);
        if (P.num.textContent !== txt) P.num.textContent = txt;
      }
      if (i === WIN) {
        const pop = Math.sin(Math.PI * p(t, 10.55, 10.95, LIN));
        P.num.style.transform = `scale(${1 + pop * 0.12})`;
        P.sweep.style.transform = `translateX(${mix(-130, 260, p(t, 10.5, 11.2, INOUT))}%) skewX(-12deg)`;
      }

      // étiquettes de version
      let tag = "", tagK = 0, label = P.name;
      if (i === WIN && t >= 14.6) {
        tag = "B";
        tagK = p(t, 14.6, 15.0, SOFT);
      }
      if ((i === 0 || i === 1) && t >= 15.45) {
        tag = i === 1 ? "C" : "D";
        tagK = p(t, 16.0, 16.4, SOFT);
      }
      if (act4 && portrait) label = "";
      if (P.tag.textContent !== tag) P.tag.textContent = tag;
      if (P.label.textContent !== label) P.label.textContent = label;
      P.tag.style.opacity = String(clamp01(tagK));
      P.tag.style.transform = `scale(${mix(0.6, 1, tagK)})`;
    });

    // Celle-là perce : halo, deux ondes, une étiquette
    const gK = p(t, 10.4, 11.0) * (1 - p(t, 11.6, 12.4, INOUT));
    place(glow, { x: winBox.x, y: winBox.y, s: mix(0.6, 1, gK), r: 0, o: gK * 0.75 });
    rings.forEach((r, i) => {
      const k = p(t, 10.55 + i * 0.18, 11.6 + i * 0.18, OUT);
      place(r, { x: winBox.x, y: winBox.y, s: 1.08 + k * 0.5, r: 0, o: k > 0 && k < 1 ? (1 - k) * 0.9 : 0 });
    });
    const fK = p(t, 10.6, 11.05, SOFT) * (1 - p(t, 11.65, 12.0, IN));
    place(flag, {
      x: win.x,
      y: win.y - (bodyH * 1.1) / 2 - 18 - (1 - fK) * 10,
      s: mix(0.9, 1, fK),
      r: 0,
      o: fK,
    });
    show(flag, fK > 0.001);

    // Acte 4 : la fiche se corrige
    const eIn = p(t, 12.45, 13.1, SOFT);
    const eOut = p(t, 15.0, 15.45, IN);
    const ePos = portrait ? { x: W / 2, y: H * 0.23 } : { x: W * 0.3, y: H * 0.55 };
    place(edit, {
      x: ePos.x - eOut * (portrait ? 0 : 30),
      y: ePos.y + (1 - eIn) * 26 - (portrait ? eOut * 20 : 0),
      s: mix(0.96, 1, eIn),
      r: 0,
      o: Math.min(eIn * 2, 1 - eOut),
    });
    show(edit, t > 12.4 && t < 15.5);
    strike.style.transform = `scaleX(${p(t, 13.35, 13.8, INOUT)})`;
    oldTxt.style.opacity = String(1 - 0.6 * p(t, 13.7, 13.95));
    const nk = clamp01((t - 13.95) / 0.7);
    newTxt.textContent = NEW_B.slice(0, Math.round(NEW_B.length * nk));
    editCaret.style.opacity = t > 13.85 && (nk < 1 || Math.floor(t * 2.2) % 2 === 0) ? "1" : "0";

    // Les trois versions de la semaine suivante
    const lIn = p(t, 15.9, 16.5, SOFT);
    const lPos = portrait ? { x: W / 2, y: H * 0.83 } : { x: W * 0.79, y: H * 0.55 };
    place(list, { x: lPos.x, y: lPos.y + (1 - lIn) * 24, s: 1, r: 0, o: lIn });
    show(list, t > 15.85);
    rows.forEach((r, i) => {
      const k = p(t, 16.05 + i * 0.14, 16.55 + i * 0.14);
      r.style.opacity = String(k);
      r.style.transform = `translate3d(0, ${(1 - k) * 8}px, 0)`;
    });

    chapterBars.forEach((bar, i) => {
      const a = ACTS[i], b = i < 3 ? ACTS[i + 1] : D;
      bar.style.transform = `scaleX(${clamp01((t - a) / (b - a))})`;
    });
  };

  // ---------- lecture ----------
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let t = reduce.matches ? STILLS[2] : 0;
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
      t = playing ? (i === 0 ? 0 : ACTS[i]) : STILLS[i];
      run();
    }),
  );
  reduce.addEventListener("change", () => {
    playing = !reduce.matches;
    if (!playing) t = STILLS[2];
    setPressed();
    run();
  });
  document.addEventListener("visibilitychange", run);
  new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    run();
  }).observe(film);

  const relayout = () => {
    layout();
    render(t);
  };
  new ResizeObserver(relayout).observe(film);
  document.fonts?.ready.then(relayout);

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
