import { THREE } from "./trois.js";
import { boite, borne, lisse, mixe, police, ressort, suivre } from "./outils.js";
import { coeur } from "./ecrans.js";
import { atelier, bouffi, contourSvg, formePave } from "./objets.js";

// ---------- la vidéo écrite en code : trois plans, une ligne chacun. Tout se calcule à partir du temps et des valeurs du visiteur, rien n'est enregistré.
export const PLANS = [2.67, 3.3, 2.7],
  DUREE_FILM = PLANS.reduce((a, b) => a + b, 0),
  planDe = (t) => {
    t = ((t % DUREE_FILM) + DUREE_FILM) % DUREE_FILM;
    let i = 0;
    while (i < 2 && t >= PLANS[i]) t -= PLANS[i++];
    return [i, t];
  };
export const FANTOME =
  "M346.085 624.442C419.111 637.97 498.234 626.099 569.167 591.158C704.767 524.363 774.498 359.473 698.325 186.164C634.268 40.4208 489.768 -27.0792 296.21 10.0216C138.781 40.1973 68.1192 239.677 112.236 402.88C55.4297 391.037 13.0441 394.978 2.92584 416.878C-13.7614 452.996 40.5327 520.239 175.794 576.104C254.228 604.169 308.617 619.561 346.085 624.442Z";
export const REPONSE = "Carrément",
  MARGE_F = 0.17;
export const melanger = (a, b, k) => {
  const x = parseInt(a.slice(1), 16),
    y = parseInt(b.slice(1), 16);
  return (
    "#" +
    [16, 8, 0]
      .map((d) =>
        Math.round(((x >> d) & 255) * (1 - k) + ((y >> d) & 255) * k)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
};

// L'écran des téléphones : une conversation dans l'appli
export function discussion(c, W, H, { texte, couleur, t }) {
  const e = W / 390,
    rond = (x, y, r, f) => {
      c.fillStyle = f;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    };
  c.save();
  c.scale(e, e);
  H /= e;
  W = 390;
  c.fillStyle = "#050506";
  c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  police(c, 17, 700, "normal");
  c.fillStyle = "#fff";
  c.fillText("20:30", 44, 36);
  boite(c, 318, 24, 26, 13, 4);
  c.fill();
  for (let i = 0; i < 4; i++) c.fillRect(288 + i * 6, 33 - i * 3, 4, 4 + i * 3);
  c.strokeStyle = "#fff";
  c.lineWidth = 3;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(34, 78);
  c.lineTo(24, 88);
  c.lineTo(34, 98);
  c.stroke();
  c.save();
  c.translate(52, 72);
  c.scale(0.05, 0.05);
  c.fillStyle = "#fff";
  c.fill(new Path2D(FANTOME));
  c.restore();
  c.textAlign = "right";
  police(c, 18, 720, "normal");
  c.fillText("Naomi", 318, 94);
  rond(350, 88, 19, "#ffc7ee");
  c.textAlign = "center";
  c.fillStyle = "#17070f";
  police(c, 19, 780);
  c.fillText("N", 350, 95);
  rond(W / 2, 236, 52, couleur);
  rond(W / 2, 236, 47, "#ffc7ee");
  c.fillStyle = "#17070f";
  police(c, 46, 780);
  c.fillText("N", W / 2, 252);
  c.fillStyle = "#fff";
  police(c, 23, 760, "normal");
  c.fillText("Naomi", W / 2, 322);
  c.fillStyle = "#8d8f98";
  police(c, 14, 560, "normal");
  c.fillText("Vous avez matché aujourd’hui", W / 2, 346);
  const bulle = (x, y, moi, k, larg) => {
    if (k <= 0) return;
    police(c, 24, 620, "normal");
    const w = larg ?? c.measureText(x).width + 40,
      X = moi ? W - 18 - w : 18;
    c.save();
    c.translate(moi ? W - 18 : 18, y + 50);
    c.scale(k, k);
    c.translate(-(moi ? W - 18 : 18), -(y + 50));
    c.fillStyle = moi ? couleur : "#26272c";
    boite(c, X, y, w, 50, moi ? [25, 25, 8, 25] : [25, 25, 25, 8]);
    c.fill();
    if (x) {
      c.fillStyle = moi ? "#0b0b0d" : "#fff";
      c.textAlign = "left";
      c.fillText(x, X + 20, y + 33);
    } else for (let i = 0; i < 3; i++) rond(X + 24 + i * 16, y + 25 - 5 * Math.max(0, Math.sin(t * 11 - i * 0.9)), 5, "#a4a6af");
    c.restore();
  };
  bulle("Coucou", 420, true, 1);
  bulle("Hello toi", 482, false, 1);
  bulle(texte, 556, true, ressort((t - 1) * 1.2, 0.55, 13));
  if (t < 2.05) bulle("", 622, false, ressort((t - 1.42) * 1.2, 0.6, 13), 80);
  else bulle(REPONSE, 622, false, 0.7 + 0.3 * ressort((t - 2.05) * 1.2, 0.5, 13));
  c.fillStyle = "#1a1b20";
  boite(c, 18, H - 86, W - 36, 54, 27);
  c.fill();
  c.textAlign = "left";
  c.fillStyle = "#7c7e88";
  police(c, 18, 540, "normal");
  c.fillText("Message", 40, H - 53);
  rond(W - 45, H - 59, 20, couleur);
  c.strokeStyle = "#0b0b0d";
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(W - 45, H - 50);
  c.lineTo(W - 45, H - 68);
  c.moveTo(W - 52, H - 61);
  c.lineTo(W - 45, H - 68);
  c.lineTo(W - 38, H - 61);
  c.stroke();
  c.restore();
}

export function fabriqueFilm(rendu, tactile) {
  const A = atelier(rendu, { taille: tactile ? 768 : 1024, champ: 2.35, prises: tactile ? 16 : 40 }),
    { sc, U, objet } = A,
    Co = (x) => new THREE.Color(x),
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    cam = new THREE.PerspectiveCamera(30, 1, 0.01, 40),
    groupe = () => {
      const g = new THREE.Group();
      sc.add(g);
      return g;
    };
  const pave = formePave(),
    mur = A.decor(0.4),
    r = { texte: "On se voit ?", couleur: "#FC72FF", telephones: 5, coeurs: 40 },
    C = { recul: 1 };
  let fond = Co("#fc72ff");

  // le fantôme de Ghosted : son tracé, gonflé comme un ballon. Ses yeux suivent la souris et clignent
  const gF = bouffi(contourSvg(FANTOME, 1 / 628, 356, 314), 0.31, 84, contourSvg(FANTOME, 1 / 628, 356, 314, 44)),
    fantome = groupe(),
    corps = objet(gF, "forme", { uRec: 0.5 });
  fantome.add(corps);
  const boule = new THREE.SphereGeometry(1, 30, 22),
    arc = new THREE.TorusGeometry(0.066, 0.02, 10, 22, Math.PI * 0.86);
  arc.rotateZ(Math.PI * 0.07);
  const yeux = [
    [389.37, 186.11],
    [548.14, 185.36],
  ].map(([x, y]) => {
    const o = objet(boule, "forme", { uBase: Co("#08080a"), uBri: 1.3 }),
      f = objet(arc, "forme", { uBase: Co("#08080a") });
    fantome.add(o, f);
    return { o, f, x: (x - 356) / 628 - gF.centre[0], y: -(y - 314) / 628 - gF.centre[1] };
  });
  function visage(lx, ly, ferme, content) {
    yeux.forEach(({ o, f, x, y }) => {
      const X = x + lx * 0.05,
        Y = y + ly * 0.045,
        z = gF.haut(X, Y);
      o.visible = !content;
      f.visible = content;
      o.position.set(X, Y, z - 0.01);
      o.rotation.set(-Y * 0.9, X * 1.1, 0.314);
      o.scale.set(0.072, 0.119 * Math.max(0.09, 1 - ferme), 0.034);
      f.position.set(X, Y - 0.02, z + 0.004);
      f.rotation.set(-Y * 0.9, X * 1.1, 0.2);
    });
  }

  // ce qu'il dit
  const bulle = groupe(),
    kT = document.createElement("canvas"),
    cT = kT.getContext("2d");
  kT.width = 1400;
  kT.height = 300;
  const tT = new THREE.CanvasTexture(kT);
  tT.anisotropy = 4;
  tT.minFilter = THREE.LinearMipmapLinearFilter;
  tT.premultiplyAlpha = true;
  const NOIR = Co("#0d0d11"),
    dalle = objet(pave, "pave", { uBase: NOIR, uFace: tT, uImp: 1, ray: new THREE.Vector2(0.17, 0.045) }),
    pointe = objet(pave, "pave", { uBase: NOIR, dim: V(0.2, 0.2, 0.1), ray: new THREE.Vector2(0.035, 0.03) });
  bulle.add(pointe, dalle);
  let LT = 1,
    larg = 1,
    lettres = [];
  function ecrire(k) {
    // les lettres arrivent une par une, et la bulle s'élargit avec elles. k : secondes depuis le début de la phrase
    const fini = k > lettres.length * 0.045 + 0.8,
      cle = fini ? "fini" : k.toFixed(3);
    if (ecrire.cle === cle) return;
    ecrire.cle = cle;
    larg = fini ? LT : lettres.reduce((s, [, , w], i) => s + w * ressort((k - i * 0.045 + 0.05) * 1.2, 0.7, 14), 0);
    cT.setTransform(1, 0, 0, 1, 0, 0);
    cT.clearRect(0, 0, kT.width, kT.height);
    cT.scale(kT.width / (larg + 90), kT.height / 187);
    police(cT, 100, 760, "semi-expanded");
    cT.fillStyle = "#fff";
    cT.textBaseline = "alphabetic";
    lettres.forEach(([l, x, w], i) => {
      const a = fini ? 1 : ressort((k - i * 0.045) * 1.3, 0.5, 14);
      if (a <= 0) return;
      cT.save();
      cT.translate(45 + x + w / 2, 129 - 36 * (1 - a));
      cT.scale(a, a);
      cT.fillText(l, -w / 2, 0);
      cT.restore();
    });
    tT.needsUpdate = true;
  }

  // les téléphones
  const kD = document.createElement("canvas"),
    cD = kD.getContext("2d");
  kD.width = tactile ? 420 : 560;
  kD.height = Math.round((kD.width * 1.53) / 0.7);
  const tD = new THREE.CanvasTexture(kD);
  tD.anisotropy = 8;
  tD.minFilter = THREE.LinearMipmapLinearFilter;
  tD.premultiplyAlpha = true;
  const POSE = [
    [0.03, 0, 0.235, -0.13, 0.015, -0.02],
    [-0.9, 0.36, 0.05, 0.44, 0, 0],
    [0.93, 0.2, 0.05, -0.5, 0, 0],
    [-0.66, -0.9, 0.135, 1.12, 0.02, 0.05],
    [0.68, -0.95, 0.13, 0.36, -0.03, 0.04],
    [0.2, 1.2, 0.13, 1.4, 0.03, 0],
    [-1.68, -0.4, 0.05, -0.28, 0, 0],
    [1.72, -0.5, 0.05, 0.95, 0, 0],
    [-1.25, 1.42, 0.05, -0.85, 0, 0],
    [1.3, 1.45, 0.05, 0.62, 0, 0],
    [-1.75, -1.6, 0.05, 0.5, 0, 0],
    [1.6, -1.75, 0.05, -0.7, 0, 0],
  ];
  const tels = POSE.map((p, i) => {
    const g = groupe(),
      bord = objet(pave, "pave", { uBase: Co("#2b2b31"), uBri: 1.5, dim: V(0.76, 1.59, 0.092), ray: new THREE.Vector2(0.128, 0.022) }),
      vitre = objet(
        pave,
        "pave",
        { uBase: Co("#050506"), uFace: tD, uImp: 1, uBri: 0.55, dim: V(0.715, 1.545, 0.012), ray: new THREE.Vector2(0.108, 0.004) },
        { ombre: false },
      );
    vitre.position.z = 0.043;
    g.add(bord, vitre);
    for (const [y, h] of [
      [0.36, 0.16],
      [0.14, 0.16],
    ]) {
      const b = objet(pave, "pave", { uBase: Co("#2b2b31"), dim: V(0.02, h, 0.03), ray: new THREE.Vector2(0.01, 0.006) }, { ombre: false });
      b.position.set(-0.384, y, 0);
      g.add(b);
    }
    return { g, vitre, p, la: i < 5 ? 1 : 0 };
  });

  // les cœurs. Celui dans lequel la caméra plonge est vu de tout près : son bord est plus fin, et sa pointe arrondie par un arc de cercle.
  // rond : où l'arc commence, de part et d'autre de la pointe (en radians)
  const surCoeur = (a) => [
    (16 * Math.sin(a) ** 3) / 30,
    (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 30,
  ];
  const contourCoeur = (n, rond = 0) => {
    const [x0, y0] = surCoeur(Math.PI - rond),
      [x1, y1] = surCoeur(Math.PI - rond - 1e-3),
      R = (x0 * Math.hypot(x1 - x0, y1 - y0)) / Math.abs(y1 - y0),
      ouvert = Math.asin(x0 / R),
      c = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        d = (Math.PI - a) / rond;
      if (Math.abs(d) < 1) c.push(R * Math.sin(d * ouvert), y0 + R * (Math.cos(ouvert) - Math.cos(d * ouvert)));
      else c.push(...surCoeur(a));
    }
    return c;
  };
  const gC = bouffi(contourCoeur(72), 0.25, 40),
    MAX = 120,
    essaim = objet(gC, "essaim", {}, { n: MAX }),
    teintes = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  gC.setAttribute("aC", teintes);
  const seul = objet(bouffi(contourCoeur(72, 0.39), 0.25, 84, contourCoeur(480, 0.39)), "forme", {}),
    h1 = (i, k) => {
      const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return x - Math.floor(x);
    },
    M4 = new THREE.Matrix4(),
    Q = new THREE.Quaternion(),
    E = new THREE.Euler();

  function regle(n) {
    const avant = r.couleur + r.texte;
    Object.assign(r, n);
    if (avant === r.couleur + r.texte && C.fait) return;
    C.fait = 1;
    police(cT, 100, 760, "semi-expanded");
    cT.setTransform(1, 0, 0, 1, 0, 0);
    LT = cT.measureText(r.texte).width;
    lettres = [...r.texte].map((l, i, t) => {
      const x = cT.measureText(t.slice(0, i).join("")).width;
      return [l, x, cT.measureText(t.slice(0, i + 1).join("")).width - x];
    });
    ecrire.cle = "";
    const clair = melanger(r.couleur, "#ffffff", 0.62),
      fonce = melanger(r.couleur, "#000000", 0.42),
      J = ["#ffffff", fonce, clair, "#ffd84d", "#ffffff", fonce],
      D = [fonce, "#ffd84d", fonce];
    C.pale = melanger(r.couleur, "#ffffff", 0.86);
    for (let i = 0; i < MAX; i++) {
      const l = Math.abs(h1(i, 3) - 0.5) < 0.3 ? D : J,
        c = Co(l[Math.floor(h1(i, 7) * l.length)]);
      teintes.setXYZ(i, c.r, c.g, c.b);
    }
    teintes.needsUpdate = true;
    seul.material.uniforms.uBase.value = Co(r.couleur);
    C.vieux = -1;
  }

  const cible = V(0, 0, 0),
    place = (x, y, z, X = 0, Y = 0, Z = 0) => {
      cam.position.set(x, y, z);
      cible.set(X, Y, Z);
      cam.up.set(0, 1, 0);
      cam.lookAt(cible);
    },
    D0 = 1 / Math.tan((15 * Math.PI) / 180),
    exp = (a, b, k) => a * Math.pow(b / a, k),
    entree = (x) => borne(x) ** 3;
  // t : le temps du film ; a : largeur / hauteur du cadre ; px : hauteur du cadre en pixels ; sx, sy : la souris
  function image(t, { a = 1, px = 700, sx = 0, sy = 0, dt = 0.016, vie = t, tient = -1 } = {}) {
    // vie : l'horloge des petits mouvements ; tient : le plan sur lequel on reste pendant qu'une valeur change
    const [plan, k] = planDe(t),
      T = vie;
    const h = Math.round(px * (1 + 2 * MARGE_F)),
      w = Math.round(px * (a + 2 * MARGE_F));
    if (A.rt.width !== w || A.rt.height !== h) A.rt.setSize(w, h);
    cam.fov = (Math.atan((1 + 2 * MARGE_F) / D0) * 360) / Math.PI;
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    let sort = 1;
    const f1 = plan === 0,
      f2 = plan === 1,
      f3 = plan === 2,
      serre = Math.min(1, a / 1.05);
    fantome.visible = f1 || f3;
    bulle.visible = f1;
    tels.forEach((o) => (o.g.visible = f2));
    essaim.visible = f3;
    seul.visible = f2 && k > 2.35;
    corps.material.uniforms.uNoir.value = 0;
    yeux.forEach(({ o }) => {
      o.material.uniforms.uNoir.value = 0;
      o.material.uniforms.uBri.value = 1.3;
    });
    const teinte = f2 ? C.pale : r.couleur;
    fond.set(teinte);
    const L = Co(teinte);
    U.uSol.value.setRGB(L.r ** 2.2 * 0.62 + 0.05, L.g ** 2.2 * 0.62 + 0.05, L.b ** 2.2 * 0.62 + 0.05);
    U.uDir.value.set(-0.42, 0.62, 0.66).normalize();
    mur.position.z = f2 ? 0 : -0.62;
    mur.rotation.set(0, 0, 0);
    mur.material.uniforms.uFort.value = f2 ? 0.42 : 0.36;

    if (f1) {
      // <Fantome /> : il saute dans le cadre, regarde la caméra, puis dit sa phrase. À la fin, on plonge dans son œil
      const y = (x) => -2.3 + 2.02 * ressort(x * 0.92, 0.52, 9.5),
        v = (y(k + 0.01) - y(k - 0.01)) / 0.02,
        et = borne(v * 0.055, -0.2, 0.34),
        fl = Math.sin(T * 2.1) * 0.02 * borne(k - 0.8),
        dit = k - 0.95,
        gx = -0.12 * serre,
        ec = 1.12;
      fantome.position.set(gx, y(k) + fl, 0);
      fantome.rotation.set(
        -0.05 - sy * 0.12 + et * 0.2,
        0.16 + sx * 0.32 + Math.sin(T * 1.3) * 0.05,
        -0.05 + Math.sin(T * 1.7) * 0.025 - 0.12 * Math.exp(-((k - 1.25) ** 2) / 0.05),
      );
      fantome.scale.set(ec * (1 - et * 0.55), ec * (1 + et), ec * (1 - et * 0.55));
      const cl = (x) => Math.exp(-((k - x) ** 2) / 0.0016),
        versB = lisse((k - 0.72) / 0.2) * (1 - lisse((k - 1.75) / 0.25));
      visage(mixe(sx * 0.9, 0.5, versB), mixe(sy * 0.9, 0.9, versB), Math.max(cl(0.62), cl(1.72), k < 0.3 ? 0.7 : 0), false);
      const p = ressort(dit * 1.15, 0.52, 12),
        fs = Math.min(0.235, (1.74 * serre) / ((LT + 90) / 100)),
        lh = fs * 1.87;
      ecrire(tient === 0 ? 99 : Math.max(0, dit - 0.1));
      const lw = (fs * (larg + 90)) / 100;
      dalle.material.uniforms.dim.value.set(lw, lh, 0.13);
      bulle.visible = dit > 0;
      bulle.position.set(gx + 0.16 - (fs * (LT - larg)) / 200 + (1 - p) * -0.1, 0.63 + Math.sin(T * 1.9 + 1) * 0.012 - (1 - p) * 0.28, 0.3);
      bulle.scale.setScalar(Math.max(0.001, p));
      bulle.rotation.set(-sy * 0.1 - 0.03, -0.14 + sx * 0.22, 0.045 + (1 - p) * 0.4);
      pointe.position.set(-Math.min(0.3, lw * 0.25), -lh / 2 + 0.005, -0.01);
      pointe.rotation.z = Math.PI / 4;
      const z = lisse((k - 2.14) / 0.66) ** 1.6,
        Y = yeux[0],
        but = V(Y.o.position.x, Y.o.position.y, Y.o.position.z).applyMatrix4((fantome.updateMatrixWorld(), fantome.matrixWorld)),
        d = exp(D0, 0.05, z),
        e = 1 - (d - 0.05) / (D0 - 0.05);
      place(
        mixe(sx * 0.1, but.x, e),
        mixe(0.02 + sy * 0.05, but.y, e),
        mixe(0, but.z, e) + d,
        mixe(0, but.x, e),
        mixe(0.02, but.y, e),
        mixe(0, but.z, e),
      );
      Y.o.material.uniforms.uNoir.value = lisse((z - 0.45) / 0.35);
      Y.o.material.uniforms.uBri.value = 1.3 * (1 - z);
      sort = 1 - lisse((k - 1.94) / 0.2); // au moment de plonger, tout est dans le cadre : rien n'est coupé à vue
    }
    if (f2) {
      // <Telephones /> : on ressort d'un écran noir, il tombe sur les autres, posés en vrac. La réponse arrive, et on plonge dans le cœur
      suivre(C, "recul", 1 + 0.082 * Math.max(0, r.telephones - 5), 7, dt); // plus il y a de téléphones, plus la caméra recule
      const TI = 0.54,
        G = V(0.02, -0.12, 0.1),
        pc = V(Math.sin(T * 0.35) * 0.3 + sx * 0.4, -2.75 + sy * 0.3, 4.35)
          .sub(G)
          .multiplyScalar(C.recul)
          .add(G),
        vue = pc.clone().sub(G).normalize(),
        choc = Math.max(0, k - TI);
      const im = k < 1 ? 0 : Math.floor(Math.min(k, 2.8) * 60);
      if (C.vieux !== im) {
        C.vieux = im;
        discussion(cD, kD.width, kD.height, { texte: r.texte, couleur: r.couleur, t: k });
        tD.needsUpdate = true;
      }
      tels.forEach((o, i) => {
        const [x, y, z, rz, tx, ty] = o.p,
          g = o.g;
        suivre(o, "la", i < r.telephones ? 1 : 0, 9, dt);
        if (o.la < 0.01) return (g.visible = false);
        const R = new THREE.Quaternion().setFromEuler(E.set(tx, ty, rz));
        o.vitre.material.uniforms.uNoir.value = 1 - lisse((k - 0.28 - i * 0.03) / 0.18);
        if (!i) {
          const q = borne(k / TI),
            F = new THREE.Matrix4().lookAt(pc, G, V(0, 1, 0)),
            face = new THREE.Quaternion().setFromRotationMatrix(F),
            p0 = pc.clone().addScaledVector(vue, -0.85),
            re = choc > 0 ? 0.075 * Math.abs(Math.cos((choc * Math.PI) / 0.3 - Math.PI / 2)) * Math.exp(-choc * 9) : 0;
          g.position.copy(p0).lerp(V(x, y, z), q * q);
          g.position.z += re;
          g.quaternion.copy(face).slerp(R, lisse(q * 1.05));
        } else {
          const t1 = 0.26 + i * 0.055,
            q = borne(k / t1),
            ap = Math.max(0, k - t1),
            n = Math.hypot(x, y) || 1,
            re = ap > 0 ? 0.05 * Math.abs(Math.sin((ap * Math.PI) / 0.2)) * Math.exp(-ap * 11) : 0,
            sa = choc > 0 && choc < 0.24 ? Math.sin((choc * Math.PI) / 0.24) * 0.06 * Math.exp(-n * 0.5) : 0;
          g.position.set(
            x + (x / n) * 2.4 * (1 - q * q),
            y + (y / n) * 2.4 * (1 - q * q),
            z + 2.6 * (1 - q * q) + re + sa + (1 - o.la) * 5,
          );
          g.quaternion
            .copy(R)
            .multiply(
              Q.setFromEuler(
                E.set((1 - q) * 1.4 * h1(i, 1), (1 - q) * -1.2 * h1(i, 2), (1 - q) * 1.8 * (h1(i, 3) - 0.5) + sa * 0.4 * (h1(i, 4) - 0.5)),
              ),
            );
        }
      });
      const main = tels[0].g;
      main.updateMatrixWorld();
      const u = V(0.045, -0.41, 0.05).applyMatrix4(main.matrixWorld),
        p = ressort((k - 2.35) * 1.2, 0.42, 13),
        nz = V(0, 0, 1).applyQuaternion(main.quaternion);
      seul.position.copy(u).addScaledVector(nz, 0.05);
      seul.quaternion.copy(main.quaternion).multiply(Q.setFromEuler(E.set(0, 0, 0.22)));
      seul.scale.setScalar(Math.max(0.001, 0.21 * p));
      const z = lisse((k - 2.64) / 0.66) ** 1.7,
        d0 = pc.distanceTo(G),
        d = exp(d0, 0.09, z),
        e = 1 - (d - 0.09) / (d0 - 0.09),
        but = seul.position.clone().addScaledVector(nz, 0.045),
        ci = G.clone().lerp(but, e),
        dir = vue.clone().lerp(nz, e).normalize();
      cam.position.copy(ci).addScaledVector(dir, d);
      cam.up.set(0, 1, 0);
      cam.lookAt(ci);
      seul.material.uniforms.uPlat.value = lisse((z - 0.5) / 0.35);
      sort = lisse((k - 0.34) / 0.2) * (1 - lisse((k - 2.68) / 0.2));
    } else seul.material.uniforms.uPlat.value = 0;
    if (f3) {
      // <Coeurs /> : il fait la fête, et les cœurs débordent du cadre
      const y = (x) =>
          -2.3 +
          2.16 * ressort(x * 0.95, 0.55, 9.5) +
          0.2 * Math.max(0, Math.sin((x - 0.75) * 6.2)) * lisse((x - 0.7) / 0.1) * (1 - lisse((x - 1.75) / 0.2)) -
          2.6 * entree((x - 1.85) / 0.7),
        v = (y(k + 0.01) - y(k - 0.01)) / 0.02,
        et = borne(v * 0.05, -0.2, 0.3),
        ec = 1.02;
      fantome.position.set(0, y(k), 0);
      fantome.rotation.set(
        -0.04 - sy * 0.1,
        sx * 0.26 - 0.1 + 0.3 * Math.sin((k - 0.5) * 6.2) * lisse((k - 0.5) / 0.3),
        Math.sin(k * 6.2) * 0.1,
      );
      fantome.scale.set(ec * (1 - et * 0.55), ec * (1 + et), ec * (1 - et * 0.55));
      visage(sx * 0.6, 0.1, 0, k > 0.35);
      for (let i = 0; i < MAX; i++) {
        const d = tient === 2 ? (T * 0.9 + h1(i, 1) * 1.9) % 1.9 : k - 0.16 - h1(i, 1) * 0.85,
          s = (0.13 + 0.25 * h1(i, 2) ** 2) * lisse(d / 0.18) * (i < r.coeurs ? 1 : 0);
        if (d <= 0 || s <= 0) {
          M4.makeScale(0, 0, 0);
          essaim.setMatrixAt(i, M4);
          continue;
        }
        const an = (h1(i, 3) - 0.5) * 2,
          dos = Math.abs(an) < 0.5,
          vx = an * 1.8 * Math.min(1.25, a),
          vy = (dos ? 3.7 : 2.9) + 1.7 * h1(i, 4),
          vz = dos ? -0.12 : -0.1 + 1.75 * h1(i, 5);
        Q.setFromEuler(
          E.set(
            (h1(i, 6) - 0.5) * 2 + d * (h1(i, 8) - 0.5) * 5,
            (h1(i, 9) - 0.5) * 2 + d * (h1(i, 10) - 0.5) * 6,
            an * -0.5 + d * (h1(i, 11) - 0.5) * 3,
          ),
        );
        const X = an * 0.25 + vx * d,
          Y = -0.75 + vy * d - 3.1 * d * d,
          Z = (dos ? -0.42 : 0.1) + vz * d,
          g = D0 / (D0 - Z),
          q = lisse(
            Math.min(a + 2 * MARGE_F - Math.abs(X) * g - s * 0.62 * g, 1 + 2 * MARGE_F - Math.abs(Y) * g - s * 0.62 * g, 0.16) / 0.16,
          ),
          S = q < 0.16 ? 0 : s * q;
        M4.compose(V(X, Y, Z), Q, V(S, S, S));
        essaim.setMatrixAt(i, M4);
      }
      essaim.instanceMatrix.needsUpdate = true;
      place(sx * 0.12, 0.02 + sy * 0.06, D0, 0, 0, 0);
    }
    A.rendre(cam, V(0, 0, 0));
    return { plan, k: k / PLANS[plan], sort, bas: f2 ? sort : 0 };
  }
  regle(r);
  return { image, regle, programmes: () => A.programmes(cam), rt: A.rt, fond, U };
}

// Le cadre du film dans la page : le décor reste dedans, les objets ont le droit d'en sortir. « trou » : le rond par lequel l'affiche de la fin arrive
export const matFilm = (film, prem, fine) =>
  new THREE.ShaderMaterial({
    ...prem,
    uniforms: {
      m: { value: film.rt.texture },
      asp: { value: 1 },
      coin: { value: 0.045 },
      a: { value: 1 },
      r: { value: 0 },
      uFond: { value: film.fond },
      uSort: { value: new THREE.Vector2(1, 1) },
      aspF: { value: 1 },
      zF: { value: 1 },
      trou: { value: 0 },
    },
    vertexShader: `uniform float asp; varying vec2 q; void main(){ q=position.xy*(vec2(asp,1.)+${(2 * MARGE_F).toFixed(3)}); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.); }`,
    fragmentShader: `varying vec2 q; uniform sampler2D m; uniform float asp,coin,a,trou,aspF,zF; uniform vec2 uSort; uniform vec3 uFond; void main(){ vec2 T=vec2(aspF,1.)+${(2 * MARGE_F).toFixed(3)}, b=abs(q)-vec2(asp*.5,.5)+coin, u=q*zF/T+.5; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-coin, w=fwidth(d)*.8, dans=1.-smoothstep(-w,w,d);
    ${fine ? "vec2 dx=dFdx(u)*.25, dy=dFdy(u)*.25; vec4 o=(texture2D(m,u+dx+dy,-1.)+texture2D(m,u-dx-dy,-1.)+texture2D(m,u+dx-dy,-1.)+texture2D(m,u-dx+dy,-1.))*.25;" : "vec4 o=texture2D(m,u);"} vec2 e=min(u,1.-u)*T, g=(q-vec2(-.08,.14))/vec2(max(asp,.8),1.); float dehors=(1.-dans)*smoothstep(0.,.05,min(e.x,e.y))*mix(uSort.y,uSort.x,smoothstep(-.5-w,-.5+w,q.y)); vec3 f=min(uFond*(1.07-.34*dot(g,g)),1.);
    vec4 c=vec4(f*(1.-o.a)+o.rgb,1.)*dans+o*dehors; if(trou>0.){ float t=length(q), v=fwidth(t); c*=smoothstep(trou-v,trou+v,t); } gl_FragColor=c*a; }`,
  });

// Sans animation : la première image du film, dessinée à plat, avec les mêmes valeurs
export function filmFixe(c, { texte, couleur, coeurs }) {
  const L = 900,
    H = 800,
    x0 = 60,
    y0 = 90,
    w = L - 120,
    h = H - 150,
    hz = (i, k) => {
      const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
      return x - Math.floor(x);
    },
    J = ["#ffffff", melanger(couleur, "#000000", 0.42), melanger(couleur, "#ffffff", 0.62), "#ffd84d"];
  c.clearRect(0, 0, L, H);
  c.save();
  c.fillStyle = couleur;
  boite(c, x0, y0, w, h, 34);
  c.fill();
  c.clip();
  c.save();
  c.translate(190, 300);
  c.scale(0.66, 0.66);
  const p = new Path2D(FANTOME);
  c.save();
  c.translate(70, 60);
  c.fillStyle = "rgba(0,0,0,.2)";
  c.fill(p);
  c.restore();
  c.fillStyle = "#fff";
  c.fill(p);
  c.fillStyle = "#0b0b0d";
  for (const [x, y] of [
    [389.37, 186.11],
    [548.14, 185.36],
  ]) {
    c.beginPath();
    c.ellipse(x, y, 45, 75, (-18 * Math.PI) / 180, 0, 7);
    c.fill();
  }
  c.restore();
  c.restore();
  for (let i = 0; i < Math.min(60, coeurs); i++) {
    const a = hz(i, 1) * Math.PI * 2,
      d = 0.55 + 0.5 * hz(i, 2),
      x = L / 2 + Math.cos(a) * w * 0.56 * d,
      y = y0 + h * 0.52 + Math.sin(a) * h * 0.58 * d;
    if (y > H - 80) continue;
    c.save();
    c.translate(x, y);
    c.rotate((hz(i, 4) - 0.5) * 1.2);
    coeur(c, 0, 0, 0.5 + 0.9 * hz(i, 3));
    c.fillStyle = J[i % 4];
    c.fill();
    c.restore();
    c.restore();
  }
  police(c, 62, 760, "semi-expanded");
  const l = Math.min(w - 40, c.measureText(texte).width + 84);
  c.save();
  c.translate(150, 160);
  c.rotate(-0.05);
  c.fillStyle = "#0d0d11";
  boite(c, 0, 0, l, 118, 48);
  c.fill();
  c.beginPath();
  c.moveTo(120, 112);
  c.lineTo(160, 158);
  c.lineTo(196, 112);
  c.fill();
  c.fillStyle = "#fff";
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillText(texte, 42, 80, l - 84);
  c.restore();
}
