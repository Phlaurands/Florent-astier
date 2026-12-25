// La page d'accueil : une seule scène, qui passe d'un chapitre à l'autre quand on défile.
// Le fil des idées, l'équipe, le planning, la vidéo en code, puis l'affiche du visiteur. Le déroulé est dans deroule.js
import { chargeTrois, THREE } from "./trois.js";
import { $, $$, calme, PAS_A_PAS, racine, tactile } from "./page.js";
import { ANCRES, M, VU } from "./deroule.js";
import { IMAGES, SUJETS, VIGNETTES } from "./images.js";
import { borne, boite, couvre, double, elan, lisse, mixe, OH, OL, ressort, seg, sortie, suivre, tourne } from "./outils.js";
import {
  affiche,
  caseXY,
  dessineBulle,
  etiquette,
  MG_P,
  OR,
  panneau,
  planning,
  plansOutil,
  recap,
  surimpression,
  tournage,
} from "./ecrans.js";
import { DUREE_FILM, fabriqueFilm, filmFixe, matFilm, planDe, PLANS } from "./film.js";
import { cadrerObjet, ENVOL, EPAIS, fabriqueTableau, PERCE } from "./tableau.js";
import { contact } from "./contact.js";
import { fabriqueFinesse } from "./finesse.js";

const { empile, bornes: NOM, mesure: mesureNom, pose: poseNom } = window.nomAPlat;
const charge = (s) =>
  new Promise((r) => {
    const i = new Image();
    i.onload = () => (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(() => r(i));
    i.onerror = () => r(null);
    i.src = s;
  });
// ---------- ce que montre chaque chapitre. Les images suivent le doigt, les textes et la mise au point se déclenchent d'un coup
const PAS_FIL = 0.3; // dans le fil, chaque PAS_FIL d'écran défilé fait avancer d'un cran, comme dans l'appli
// Le fil : une phrase, puis la réponse. Le sujet sort du cadre : point fixe (x, y), agrandissement, décalage (x, y), en fraction de l'image, et les bords par où il a le droit de sortir (haut, gauche, droite, bas) ; puis la hauteur de la bulle, là où elle ne cache rien
const FIL = [
  ["chien", "Je viens avec un ami.", [0.42, 1, 1.28, 0.02, 0, "hgd"], 0.345],
  ["brunch", "J’ai pas très faim.", [0.5, 1, 1.13, 0, 0, "hgd"], 0.13],
  ["yoga", "Je fais beaucoup de yoga.", [0.45, 0.8, 1.27, 0, 0, "hgdb"], 0.36],
  ["fleurs", "Personne ne m’offre de fleurs.", [0, 1, 1.12, 0, 0, "hd"], 0.335],
  ["poisson", "J’ai enfin trouvé la bonne.", [0.5, 1, 1.17, 0, 0, "hgd"], 0.36],
  ["canape", "J’arrive dans cinq minutes.", null, -0.405],
];
// L'équipe : la même idée tournée par chacun, là où il est. Prénoms d'exemple. La couleur est celle de sa pastille
const EQUIPE = [
    ["concert", "Naomi", "#ff9ad6"],
    ["ski", "Théo", "#ff8f45"],
    ["billard", "Idriss", "#efe6bf"],
    ["surf", "Hugo", "#ffcb47"],
    ["canape", "Camille", "#ff9bb0"],
    ["champ", "Pauline", "#ff6464"],
  ],
  GAGNE = 1;
// Le mur de l'arrivée, par colonne (0 = le fil). Une seule colonne est au point, hors du texte : « nette », choisie dans cadre()
const COLONNES = {
  "-6": ["guitare", "golden", "ski", "toit"],
  "-5": ["spritz", "surf", "chat", "marche"],
  "-4": ["champ", "padel", "concert", "vespa"],
  "-3": ["mer", "toit", "port", "cafe"],
  "-2": ["balcon", "festival", "ski", "guitare"],
  "-1": ["surf", "billard", "golden", "padel"],
  1: ["spritz", "festival", "champ", "mer"],
  2: ["ski", "marche", "concert", "chat"],
  3: ["vespa", "port", "marche", "balcon", "guitare"],
  4: ["spritz", "billard", "golden", "toit"],
  5: ["champ", "cafe", "surf", "chat"],
  6: ["festival", "concert", "vespa", "port"],
};
const DUREES = [1.8, 3.1, 0.34];
const ANCIENS = { contact: "ecrire", projets: "idees" }; // les liens de l'ancien site mènent toujours quelque part
const voyage = $("#voyage"),
  scene = $("#scene"),
  blocs = Object.fromEntries($$(".bloc").map((e) => [e.dataset.m, e]));
scene.addEventListener("scroll", () => (scene.scrollTop = 0)); // pour les navigateurs qui ne connaissent pas « overflow: clip »

// ---------- la vidéo et ses réglages. Toucher à une valeur montre tout de suite le plan où elle se voit
const reglages = { rythme: 1, telephones: 5, coeurs: 40 },
  couleurs = ["#FC72FF", "#FFC93C", "#5B8CFF", "#FF6A3D", "#23C9B6"],
  SON_PLAN = { texte: 0, telephones: 1, coeurs: 2 },
  VOIT = [1.7, 1.15, 0.5],
  TIENT = [2.05, 2.5, 1.5],
  debutPlan = (i) => PLANS.slice(0, i).reduce((a, b) => a + b, 0);
let ic = 0,
  tv = 0,
  touchee = -1e9,
  tenu = -1,
  essai = 0,
  film = null;
const valeurs = () => ({
  texte: $("#mot").value.trim().slice(0, 18) || "On se voit ?",
  couleur: couleurs[ic],
  telephones: Math.round(reglages.telephones),
  coeurs: Math.round(reglages.coeurs),
});
const redessine = (quoi) => {
  film?.regle(valeurs());
  if (quoi in SON_PLAN) {
    const i = SON_PLAN[quoi];
    if (planDe(tv)[0] !== i) tv = debutPlan(i) + VOIT[i];
    tenu = i;
    touchee = performance.now();
  }
  if (racine.classList.contains("pose")) statique();
};
const inscrire = (e, v) => {
    const { k, min, max, dec } = e.dataset;
    reglages[k] = borne(v, +min, +max);
    e.textContent = reglages[k].toFixed(+dec);
    e.setAttribute("aria-valuenow", e.textContent);
  },
  poser = (e, v) => {
    inscrire(e, v);
    if (e.dataset.k !== "rythme") redessine(e.dataset.k);
  };
// le visiteur prend la main pendant la démonstration : elle s'efface
const arrete = () => {
  if (essai === 1) {
    const e = $('[data-k="coeurs"]');
    e.classList.toggle("pris", false);
    inscrire(e, 40);
    film?.regle(valeurs());
  }
  essai = 2;
};
$$(".val[data-k]").forEach((e) => {
  const { k, min, max } = e.dataset;
  e.tabIndex = 0;
  e.setAttribute("role", "slider");
  e.setAttribute("aria-label", k);
  e.setAttribute("aria-valuemin", min);
  e.setAttribute("aria-valuemax", max);
  e.setAttribute("aria-valuenow", e.textContent);
  let x0 = null,
    v0;
  e.addEventListener("pointerdown", (p) => {
    e.setPointerCapture(p.pointerId);
    arrete();
    x0 = p.clientX;
    v0 = reglages[k];
    e.classList.add("pris");
  });
  e.addEventListener("pointermove", (p) => {
    if (x0 != null) poser(e, v0 + ((p.clientX - x0) * (max - min)) / 280);
  });
  ["pointerup", "pointercancel"].forEach((n) =>
    e.addEventListener(n, () => {
      x0 = null;
      e.classList.remove("pris");
    }),
  );
  e.addEventListener("keydown", (p) => {
    const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[p.key];
    if (s) {
      p.preventDefault();
      arrete();
      poser(e, reglages[k] + (s * (max - min)) / 40);
    }
  });
});
$("#couleur").onclick = () => {
  ic = (ic + 1) % couleurs.length;
  $("#couleur b").textContent = couleurs[ic];
  $("#couleur").setAttribute("aria-label", `Changer la couleur, ${couleurs[ic]}`);
  $("#code").style.setProperty("--c", couleurs[ic]);
  arrete();
  redessine("couleur");
};
$("#mot").addEventListener("input", () => {
  arrete();
  redessine("texte");
});
const lignesPlan = $$(".plan");
lignesPlan.forEach((e, i) =>
  e.addEventListener("click", (p) => {
    if (p.target.closest(".val")) return;
    arrete();
    tenu = -1;
    tv = debutPlan(i);
  }),
);

// ---------- la fin : l'idée du visiteur devient l'affiche
const { idee } = contact,
  FIN = "Tu as une idée\u00a0?",
  EX = [
    "Un site pour mon resto, mais qui donne faim",
    "Un outil pour arrêter de recopier des chiffres",
    "Une vidéo pour mon appli, sans que ça fasse pub",
  ],
  fin = { texte: FIN, flou: 0, att: 3.6, n: 0, foyer: 0.4 };
function finale(dt) {
  const v = contact.merci || idee.value.trim();
  let veut = FIN,
    but = 0;
  if (!v && document.activeElement !== idee) {
    fin.att -= dt;
    if (fin.att <= 0) {
      fin.n = (fin.n + 1) % (2 * EX.length);
      fin.att = fin.n % 2 ? 3.4 : 2.8;
    }
    veut = fin.n % 2 ? EX[(fin.n - 1) / 2] : FIN;
  } else if (!v) {
    fin.n = 0;
    fin.att = 2.8;
  }
  if (v) {
    fin.texte = v;
    but = contact.merci ? 0 : 0.03 * Math.pow(1 - borne(v.length / 32), 1.3);
  } else if (veut !== fin.texte) {
    but = 0.07;
    if (fin.flou > 0.05) fin.texte = veut;
  }
  suivre(fin, "flou", but, v ? 7 : 11, dt);
}

// ---------- les liens de la page. Un clic pendant le chargement n'est pas perdu : il part dès que la scène est prête
let aller = null,
  demande = null;
document.addEventListener("click", (e) => {
  const n = e.target.closest('a[href^="#"]')?.getAttribute("href").slice(1);
  if (ANCRES[n] == null || racine.classList.contains("pose")) return;
  e.preventDefault();
  if (aller) aller(n);
  else {
    demande = n;
    racine.classList.add("attend");
  }
});

// L'image la plus courte vue pendant le chargement. Un téléphone en économie d'énergie s'arrête à 30 images par seconde : ce n'est pas de la lenteur
let courte = 1;
if (!calme) {
  let avant = 0;
  requestAnimationFrame(function mesure(t) {
    if (avant) courte = Math.min(courte, (t - avant) / 1000);
    avant = t;
    if (!racine.classList.contains("pret")) requestAnimationFrame(mesure);
  });
}

// ---------- les photos partent tout de suite, en même temps que la 3D. Sur une connexion lente, une ligne fine montre qu'elles arrivent.
// Après PATIENCE (en ms), on démarre avec ce qui est arrivé, et le reste en vignettes
const im = {},
  noms = Object.keys(IMAGES),
  PATIENCE = 1300,
  trois = calme ? null : chargeTrois(),
  vignettesVite = calme ? null : charge(VIGNETTES.url);
let charges = 0;
const photos = calme
  ? []
  : noms.map(async (k) => {
      im[k] = await charge(IMAGES[k]);
      racine.style.setProperty("--charge", ++charges / noms.length);
    });
const cases = EQUIPE.flatMap(([k]) => [1, 2].map((n) => `semaine_${k}_${n}`)).filter((k) => IMAGES[k]);
// les images du planning, une liste par ligne : chaque ligne garde la même tête
const vignettes = () => EQUIPE.map(([k]) => cases.filter((c) => c.startsWith(`semaine_${k}_`)).map((c) => im[c]));

// ---------- sans animation ou sans 3D : les mêmes morceaux, posés
async function statique() {
  racine.classList.add("pose");
  poseNom();
  blocs.debut.style.setProperty("--photo", `url(${IMAGES.port})`);
  blocs.debut.style.setProperty("--photo2", `url(${IMAGES.mer})`);
  await Promise.all([FIL[0][0], ...cases, ...EQUIPE.map((e) => e[0])].map(async (k) => (im[k] ??= await charge(IMAGES[k]))));
  const toile = (n, w, h, cl) => {
    let k = blocs[n].querySelector("canvas");
    if (!k) {
      k = document.createElement("canvas");
      k.className = "fixe " + (cl || "");
      blocs[n].prepend(k);
    }
    k.width = w;
    k.height = h;
    return k.getContext("2d");
  };
  {
    const c = toile("idees", 700, 1100);
    c.save();
    c.translate(80, 90);
    c.save();
    boite(c, 0, 0, OL, OH, 44);
    c.clip();
    couvre(c, im[FIL[0][0]], 0, 0, OL, OH);
    c.restore();
    c.restore();
    const b = document.createElement("canvas");
    b.width = 760;
    b.height = 320;
    dessineBulle(b.getContext("2d"), FIL[0][1], 760, 320);
    c.drawImage(b, 0, 20, 640, 270);
  }
  if (!blocs.equipe.querySelector(".six")) {
    const d = document.createElement("div");
    d.className = "six";
    d.append(
      ...EQUIPE.map(([k, n]) => {
        const i = new Image();
        i.src = IMAGES[k];
        i.alt = n + " tourne l’idée à sa façon";
        return i;
      }),
    );
    blocs.equipe.prepend(d);
  }
  {
    const P = plansOutil(false),
      c = toile("outils", P.L + 2 * MG_P, P.H + 2 * MG_P + 236),
      p = document.createElement("canvas");
    c.save();
    panneau(c, P.L, P.H, "#191c26", "#101218");
    planning(c, P, { gens: EQUIPE, imgs: vignettes() });
    EQUIPE.forEach(([k], i) => {
      const [x, y] = caseXY(P, i, 3);
      c.save();
      boite(c, x - P.cw / 2, y - P.ch / 2, P.cw, P.ch, 18);
      c.clip();
      if (im[k]) {
        const L = im[k].width,
          h = (L * P.ch) / P.cw;
        c.drawImage(im[k], 0, im[k].height * 0.34 - h / 2, L, h, x - P.cw / 2, y - P.ch / 2, P.cw, P.ch);
      }
      c.restore();
      if (i === GAGNE) {
        c.strokeStyle = OR;
        c.lineWidth = 6;
        boite(c, x - P.cw / 2, y - P.ch / 2, P.cw, P.ch, 18);
        c.stroke();
      }
    });
    c.restore();
    p.width = 640 + 2 * MG_P;
    p.height = 236 + 2 * MG_P;
    recap(p.getContext("2d"), 60.6, 640, 236);
    c.drawImage(p, P.L - 640, P.H - 24);
  }
  filmFixe(toile("videos", 900, 800), valeurs());
  {
    const w = blocs.fin.clientWidth,
      h = blocs.fin.clientHeight,
      q = Math.min(2, devicePixelRatio || 1),
      m = parseFloat(getComputedStyle($(".haut")).paddingLeft),
      bas = $(".champ").offsetHeight + 44,
      c = toile("fin", w * q, h * q);
    c.scale(q, q);
    const mot = contact.merci || idee.value.trim();
    affiche(c, mot || FIN, {
      x: m,
      y: 30,
      L: w - 2 * m,
      H: h - 30 - bas,
      mur: mot ? 0 : 0.62,
      loupe: 1.6,
      foyer: 0.35,
      ecart: Math.max(6, w * 0.009),
    });
  }
}

await document.fonts.load('800 40px "Mona Sans"');
let rendu;
const dors = (ms) => new Promise((r) => setTimeout(r, ms));
// Le flou des textes : une copie de chaque bloc, floue une fois pour toutes, qui passe devant pendant que le texte arrive ou s'en va
const ombres =
  calme || PAS_A_PAS
    ? {}
    : Object.fromEntries(
        Object.entries(blocs).map(([n, e]) => {
          const o = e.cloneNode(true);
          o.querySelectorAll(".cache").forEach((x) => x.remove());
          for (const x of [o, ...o.querySelectorAll("*")])
            for (const a of ["id", "data-m", "data-k", "data-p", "aria-label", "role", "tabindex", "href"]) x.removeAttribute(a);
          o.classList.remove("vu");
          o.classList.add("ombre");
          o.setAttribute("aria-hidden", "true");
          o.inert = true;
          $("#voile").before(o);
          return [n, o];
        }),
      );
const effets =
  calme || PAS_A_PAS
    ? null
    : (async () => {
        racine.classList.add("rodage");
        await dors(200);
        racine.classList.remove("rodage");
      })();
if (!calme)
  try {
    await trois;
    rendu = new THREE.WebGLRenderer({ canvas: $("#monde"), antialias: !tactile, powerPreference: "high-performance" });
  } catch (e) {
    rendu = null;
  }
if (rendu) monde();
else {
  statique();
  contact.change = statique;
  addEventListener("resize", statique);
  if (demande) location.hash = demande;
}

async function monde() {
  for (const b of Object.values(blocs)) b.removeAttribute("id"); // les liens visent des repères posés le long du défilement, plus les textes eux-mêmes
  for (const [n, v] of Object.entries(ANCRES)) {
    const a = document.createElement("i");
    a.className = "ancre";
    a.id = n;
    a.style.top = `calc(${v} * var(--pas))`;
    voyage.append(a);
  }
  THREE.ColorManagement.enabled = false;
  rendu.outputColorSpace = THREE.LinearSRGBColorSpace;
  rendu.autoClear = false;
  rendu.setClearColor(0, 0);
  const TAN = Math.tan((32 * Math.PI) / 360),
    HT = 4,
    KD = HT / (2 * TAN),
    cam = new THREE.PerspectiveCamera(32, 1, 0.02, 900),
    camV = cam.clone(),
    sc = new THREE.Scene(),
    verre = new THREE.Scene(),
    plein = new THREE.Scene(),
    ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const cible = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o }),
    net = cible(),
    vue = cible(),
    dos = cible({ depthBuffer: true, type: THREE.HalfFloatType, samples: 4 }),
    nomV = tactile ? cible({ depthBuffer: true, samples: 4 }) : null, // sur téléphone, le nom en verre est calculé à part : la toile garde la finesse de l'écran, le verre celle que l'appareil tient
    f1 = cible(),
    f2 = cible(),
    FOND = new THREE.Color("#07080b");

  // ---------- les images
  await Promise.race([Promise.all(photos), dors(Math.max(0, PATIENCE - performance.now()))]);
  // connexion lente : on démarre quand même, avec des vignettes floues ; chaque photo devient nette en arrivant
  const attendues = new Set(noms.filter((k) => im[k] === undefined)),
    attente = {},
    arrivees = [];
  if (attendues.size) {
    const planche = await vignettesVite,
      point = (c) => {
        const k = document.createElement("canvas");
        k.width = k.height = 1;
        const x = k.getContext("2d");
        x.fillStyle = c;
        x.fillRect(0, 0, 1, 1);
        return k;
      };
    const vignette = (n) => {
      const i = VIGNETTES.noms.indexOf(n);
      if (i < 0 || !planche) return point("#181a22");
      const { L, H, parLigne } = VIGNETTES,
        k = document.createElement("canvas");
      k.width = L;
      k.height = H;
      k.getContext("2d").drawImage(planche, (i % parLigne) * L, Math.floor(i / parLigne) * H, L, H, 0, 0, L, H);
      return k;
    };
    for (const k of attendues) {
      im[k] ??= k.endsWith("_sujet")
        ? point("rgba(0,0,0,0)")
        : k.endsWith("_relief")
          ? point("#6b6b6b")
          : vignette(k.replace("_fond", "").replace(/^semaine_(.*)_\d$/, "$1"));
      attente[k] = 1;
      photos[noms.indexOf(k)].then(() => arrivees.push(k));
    }
  }
  const entier = (k) => !attendues.has(k) && !attendues.has(k + "_sujet") && !attendues.has(k + "_fond");
  const tex = {},
    vide = new THREE.DataTexture(new Uint8Array([24, 26, 34, 255]), 1, 1);
  vide.needsUpdate = true;
  for (const k of noms) {
    if (!im[k]) {
      tex[k] = vide;
      continue;
    }
    const t = new THREE.Texture(im[k]);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    if (k.endsWith("_sujet")) t.premultiplyAlpha = true;
    t.needsUpdate = true;
    tex[k] = t;
  }

  // une photo : ses coins ronds, son flou (de vrais disques de lumière), son relief, et l'ombre du sujet qui sort du cadre
  const carre = new THREE.PlaneGeometry(1, 1),
    QS = `uniform float r,asp; varying vec2 q; void main(){ q=position.xy*(vec2(asp,1.)+2.*r); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.); }`;
  const matPhoto = (k, nb) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        m: { value: tex[k] ?? vide },
        m2: { value: tex[k + "_fond"] ?? vide },
        rel: { value: tex[k + "_relief"] ?? vide },
        suj: { value: tex[k + "_sujet"] ?? vide },
        h: { value: im[k]?.height ?? 960 },
        r: { value: 0 },
        a: { value: 1 },
        dim: { value: 1 },
        coin: { value: 0.045 },
        nb: { value: nb },
        asp: { value: 0.5625 },
        uv4: { value: new THREE.Vector4(1, 1, 0.5, 0.5) },
        dep: { value: new THREE.Vector2() },
        mx: { value: 0 },
        omb: { value: 0 },
        bo: { value: 1 },
        aff: { value: new THREE.Vector4(1, 1, 0, 0) },
        cad: { value: 0 },
        uFond: { value: FOND },
      },
      vertexShader: QS,
      fragmentShader: `varying vec2 q; uniform sampler2D m,m2,rel,suj; uniform float r,a,h,dim,coin,nb,asp,mx,omb,cad,bo; uniform vec4 uv4,aff; uniform vec2 dep; uniform vec3 uFond;
      void main(){ vec2 b=abs(q)-vec2(asp*.5,.5)+coin; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-coin, f=fwidth(d), w=max(r*bo,f*.8)+1e-4, k=(1.-smoothstep(-w,w,d))*a; if(k<.003) discard; vec2 A=vec2(1./asp,1.), u=clamp(q*A,-.5,.5), t=u*uv4.xy+uv4.zw; vec3 c;
        if(r<.0014){ if(dot(dep,dep)>0.) t+=(texture2D(rel,t).r-.42)*dep; c=texture2D(m,t).rgb; if(mx>.001) c=mix(c,texture2D(m2,t).rgb,mx); }
        else { float L=log2(max(1.,r*h*uv4.y*2.2/sqrt(nb))); vec3 s=vec3(0.); float W=0.; for(int i=0;i<80;i++){ float g=float(i); if(g>=nb) break; g+=.5; vec3 e=textureLod(m,clamp((q+vec2(cos(g*2.39996323),sin(g*2.39996323))*sqrt(g/nb)*r)*A,-.5,.5)*uv4.xy+uv4.zw,L).rgb; float p=1.+2.*smoothstep(.55,1.,dot(e,vec3(.3,.59,.11))); s+=e*e*p; W+=p; } c=sqrt(s/W); }
        if(omb>.001) c*=1.-omb*textureLod(suj,(u+.5)*aff.xy+aff.zw,4.6).a;
        if(cad>0.) c=mix(c,vec3(1.,.357,.18),smoothstep(-f,f,d+cad));
        gl_FragColor=vec4(mix(uFond,c,dim),k); }`,
    });
  const PREM = {
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  };
  const matFeuille = (t, h, asp, fine) =>
    new THREE.ShaderMaterial({
      ...PREM,
      uniforms: {
        m: { value: t },
        h: { value: h },
        r: { value: 0 },
        a: { value: 1 },
        asp: { value: asp },
        coin: { value: 0 },
        lim: { value: new THREE.Vector4() },
        pl: { value: new THREE.Vector3() },
      },
      vertexShader: QS,
      fragmentShader: `varying vec2 q; uniform sampler2D m; uniform float r,a,h,asp,coin; uniform vec4 lim; uniform vec3 pl; float rond(vec2 p, vec2 d, float c){ vec2 b=abs(p)-d+c; return length(max(b,0.))+min(max(b.x,b.y),0.)-c; } void main(){ vec2 A=vec2(1./asp,1.), t=q*A+.5; vec4 c; if(r<.0014) ${fine ? "{ vec2 dx=dFdx(t)*.25, dy=dFdy(t)*.25; c=(texture2D(m,t+dx+dy,-1.)+texture2D(m,t-dx-dy,-1.)+texture2D(m,t+dx-dy,-1.)+texture2D(m,t-dx+dy,-1.))*.25; }" : "c=texture2D(m,t);"} else { float L=log2(max(1.,r*h*.45)); c=vec4(0.); for(int i=0;i<24;i++){ float g=float(i)+.5; c+=textureLod(m,t+vec2(cos(g*2.39996323),sin(g*2.39996323))*sqrt(g/24.)*r*A,L); } c/=24.; } float k=a; if(coin>0.){ float d=rond(q,vec2(asp*.5,.5),coin), w=fwidth(d)*.8; k*=1.-smoothstep(-w,w,d); } if(lim.z>lim.x){ float d=rond(pl.xy+q*pl.z-(lim.xy+lim.zw)*.5,(lim.zw-lim.xy)*.5,.045), w=fwidth(d)*.8; k*=1.-smoothstep(-w,w,d); } gl_FragColor=c*k; }`,
    });
  const maille = (mat) => {
    const p = new THREE.Mesh(carre, mat);
    p.visible = false;
    p.frustumCulled = false;
    sc.add(p);
    return p;
  };
  const photo = (k, nb = 28) => {
    const p = maille(matPhoto(k, nb));
    return { p, u: p.material.uniforms, k };
  };
  // une feuille : un petit dessin refait en direct
  const feuille = (L, H, res) => {
    const k = document.createElement("canvas");
    k.width = Math.round(L * res);
    k.height = Math.round(H * res);
    const c = k.getContext("2d");
    c.scale(res, res);
    const t = new THREE.CanvasTexture(k);
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    t.premultiplyAlpha = true;
    const p = maille(matFeuille(t, k.height, L / H));
    return { p, u: p.material.uniforms, c, t, L, H };
  };
  // le mur, le fil, l'équipe
  const mur = Object.entries(COLONNES).flatMap(([i, l]) => l.map((k, j) => ({ ...photo(k, tactile ? 20 : 28), i: +i, j, n: l.length })));
  const fils = FIL.map(([k, , sort]) => {
    const o = photo(k, tactile ? 40 : 72);
    o.sort = sort;
    if (sort) {
      const B = (o.b = SUJETS[k]);
      o.s = maille(matFeuille(tex[k + "_sujet"], 1280, (0.5625 * B[2]) / B[3]));
    }
    return o;
  });
  const gens = EQUIPE.map(([k, nom, teinte]) => ({
    ...photo(k, tactile ? 30 : 48),
    nom,
    teinte,
    foc: 1,
    sur: 0,
    f: feuille(OL, OH, 0.5),
  }));
  gens.forEach((o) => (o.f.u.coin.value = 0.045));
  const bul = { ...feuille(760, 320, 1), v: 0, texte: "" },
    surv = feuille(OL, OH, 0.9);
  // l'outil : le planning en vraie 3D, l'étiquette de la vidéo qui perce, et le récap qui s'écrit tout seul
  let PO = plansOutil(false),
    pan = null;
  const tab = fabriqueTableau(rendu, tactile, { gens: EQUIPE, gagne: GAGNE, imgs: vignettes, photos: () => EQUIPE.map(([k]) => im[k]) }),
    vitrineT = maille(matFeuille(tab.rt.texture, 900, 1, !tactile)),
    etiq = feuille(420, 150, tactile ? 1.35 : 1.2),
    camT = cam.clone();
  etiquette(etiq.c, 420, 150);
  etiq.t.needsUpdate = true;
  const RC = { L: 600, H: 236 };
  function panneaux() {
    if (pan) {
      sc.remove(pan.p);
      pan.t.dispose();
      pan.p.material.dispose();
    }
    RC.c = tel || W < 1250;
    RC.L = RC.c ? 560 : 600;
    RC.H = RC.c ? 146 : 228;
    pan = feuille(RC.L + 2 * MG_P, RC.H + 2 * MG_P, tactile ? 1.45 : 1.1);
  }
  // la vidéo en code, puis l'affiche plein écran, qui arrive par un rond
  film = fabriqueFilm(rendu, tactile);
  film.regle(valeurs());
  const pF = maille(matFilm(film, PREM, !tactile)),
    AF = [1, 0.8].map((q) => {
      const k = document.createElement("canvas");
      return { k, c: k.getContext("2d"), t: null, q, part: q };
    });
  const P2 = photo("", tactile ? 24 : 40);

  // ---------- les lettres : gonflées à partir de la distance au bord, donc parfaitement lisses
  const RB = 0.078,
    EP = 0.12,
    PAS = 0.0095;
  function gonfle(contours) {
    const seg = [];
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9;
    for (const { p } of contours)
      for (let i = 0, n = p.length / 2; i < n; i++) {
        const a = p[2 * i],
          b = p[2 * i + 1],
          k = (i + 1) % n;
        seg.push(a, b, p[2 * k], p[2 * k + 1]);
        x0 = Math.min(x0, a);
        x1 = Math.max(x1, a);
        y0 = Math.min(y0, b);
        y1 = Math.max(y1, b);
      }
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      nx = Math.ceil((x1 - x0) / PAS) + 3,
      ny = Math.ceil((y1 - y0) / PAS) + 3,
      ox = x0 - PAS,
      oy = y0 - PAS,
      D = new Float32Array(nx * ny),
      GX = new Float32Array(nx * ny),
      GY = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = ox + i * PAS,
          y = oy + j * PAS;
        let m = 1e9,
          qx = 0,
          qy = 0,
          dedans = false;
        for (let s = 0; s < seg.length; s += 4) {
          const ax = seg[s],
            ay = seg[s + 1],
            bx = seg[s + 2],
            by = seg[s + 3],
            ux = bx - ax,
            uy = by - ay,
            h = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy + 1e-12))),
            dx = x - ax - ux * h,
            dy = y - ay - uy * h,
            d = dx * dx + dy * dy;
          if (d < m) {
            m = d;
            qx = dx;
            qy = dy;
          }
          if (ay > y !== by > y && x < (ux * (y - ay)) / uy + ax) dedans = !dedans;
        }
        const k = j * nx + i,
          d = Math.sqrt(m),
          sg = dedans ? 1 : -1;
        D[k] = d * sg;
        GX[k] = (qx / (d + 1e-9)) * sg;
        GY[k] = (qy / (d + 1e-9)) * sg;
      }
    for (const G of [GX, GY])
      for (let k = 0; k < 7; k++) {
        const a = G.slice();
        for (let j = 1; j < ny - 1; j++)
          for (let i = 1; i < nx - 1; i++) {
            const q = j * nx + i;
            G[q] =
              (a[q] * 4 +
                2 * (a[q - 1] + a[q + 1] + a[q - nx] + a[q + nx]) +
                a[q - nx - 1] +
                a[q - nx + 1] +
                a[q + nx - 1] +
                a[q + nx + 1]) /
              16;
          }
      }
    const pos = [],
      nor = [],
      idx = [],
      vu = new Map();
    const pt = (x, y, d, gx, gy) => {
      const u = Math.min(1, Math.max(0, d) / RB),
        co = 1 - u,
        si = Math.sqrt(1 - co * co),
        z = EP * si;
      let a = (-gx * co) / RB,
        b = (-gy * co) / RB,
        c = si / EP;
      const l = Math.hypot(a, b, c) || 1;
      a /= l;
      b /= l;
      c /= l;
      pos.push(x - cx, y - cy, z, x - cx, y - cy, -z);
      nor.push(a, b, c, a, b, -c);
      return pos.length / 3 - 2;
    };
    const noeud = (i, j) => {
      const k = j * nx + i;
      if (!vu.has("n" + k)) vu.set("n" + k, pt(ox + i * PAS, oy + j * PAS, D[k], GX[k], GY[k]));
      return vu.get("n" + k);
    };
    const arete = (i, j, i2, j2) => {
      const a = j * nx + i,
        b = j2 * nx + i2,
        c = a < b ? a + "_" + b : b + "_" + a;
      if (!vu.has(c)) {
        const h = D[a] / (D[a] - D[b]),
          k = D[a] > 0 ? a : b;
        vu.set(c, pt(ox + (i + (i2 - i) * h) * PAS, oy + (j + (j2 - j) * h) * PAS, 0, GX[k], GY[k]));
      }
      return vu.get(c);
    };
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const co = [
            [i, j],
            [i + 1, j],
            [i + 1, j + 1],
            [i, j + 1],
          ],
          v = co.map(([a, b]) => D[b * nx + a] > 0);
        if (!v.some(Boolean)) continue;
        const poly = [];
        for (let e = 0; e < 4; e++) {
          const f = (e + 1) % 4;
          if (v[e]) poly.push(noeud(...co[e]));
          if (v[e] !== v[f]) poly.push(arete(...co[e], ...co[f]));
        }
        for (let e = 1; e < poly.length - 1; e++) idx.push(poly[0], poly[e], poly[e + 1], poly[0] + 1, poly[e + 1] + 1, poly[e] + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return { g, cx, cy };
  }
  const VV = `varying vec3 vN, vV, vW; void main(){ vec4 w=modelMatrix*vec4(position,1.), v=viewMatrix*w; vN=normalize(normalMatrix*normal); vV=v.xyz; vW=w.xyz; gl_Position=projectionMatrix*v; }`;
  const matDos = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: VV,
    fragmentShader: `varying vec3 vN; void main(){ gl_FragColor=vec4(normalize(vN),1.); }`,
  });
  const U = {
    uNet: { value: net.texture },
    uFlou: { value: f1.texture },
    uVue: { value: vue.texture },
    uDos: { value: dos.texture },
    uRes: { value: new THREE.Vector2() },
    uT: { value: 0 },
    uFond: { value: FOND },
    uP: { value: new THREE.Vector3() },
    uFoc: { value: 1 },
    uG: { value: 1.5 },
    uVo: { value: new THREE.Vector3() },
    uBas: { value: new THREE.Vector2(0.24, 0.5) },
    uHaut: { value: new THREE.Vector2(0.84, 0.97) },
    uOp: { value: 1 },
  };
  // le verre : une perle. Le cœur des lettres est dépoli, donc clair et facile à lire ; leur bord garde le mur net et ses couleurs. Pendant la traversée du « o », tout redevient transparent (uOp)
  const matVerre = new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    vertexShader: VV,
    fragmentShader: `
    varying vec3 vN, vV, vW; uniform sampler2D uNet, uFlou, uDos; uniform vec2 uRes; uniform float uT, uFoc, uOp; uniform vec3 uFond, uP;
    float al(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    float mise, grain;
    vec3 monde(vec2 u){ vec4 q=texture2D(uFlou,u), s=mix(vec4(q.rgb,1.),texture2D(uNet,u),smoothstep(.3,1.,mise)*grain); return s.rgb+(1.-s.a)*(q.rgb*1.15+.03); }
    vec3 studio(vec3 r){ float h=smoothstep(.15,1.,r.y), b=smoothstep(.1,.0,abs(r.x*.9+r.y*.4-.55))*smoothstep(-.3,.4,r.y), g=smoothstep(.09,.0,abs(r.x+.75))*smoothstep(-.7,.1,r.y); return vec3(h*.5+b*1.3)+vec3(.75,.85,1.)*g*.8; }
    void main(){
      mise=clamp((uT-.05-vW.x*.17)/.85,0.,1.); vec2 uv=gl_FragCoord.xy/uRes; vec3 N=normalize(vN), V=normalize(-vV), B=texture2D(uDos,uv).xyz;
      vec2 dp=vW.xy-uP.xy; float dl=length(dp)+1e-4; N=normalize(N+vec3(dp/dl*sin(dl*22.-uT*8.)*exp(-dl*4.2)*uP.z,0.));
      vec3 n=normalize(N-B*.45); float loin=uFoc/max(.6,-vV.z), bord=1.-abs(N.z), j=al(gl_FragCoord.xy); vec3 c=vec3(0.); grain=mix(1.,mix(.08,.95,smoothstep(.2,.8,bord)),uOp);
      for(int i=0;i<10;i++){ float k=(float(i)+j)/10.;
        c.r+=monde(uv+refract(-V,n,1./(1.14+.05*k)).xy*loin).r; c.g+=monde(uv+refract(-V,n,1./(1.18+.05*k)).xy*loin).g; c.b+=monde(uv+refract(-V,n,1./(1.22+.06*k)).xy*loin).b; }
      c/=10.; float l=dot(c,vec3(.3,.59,.11)); vec3 clair=(pow(max(vec3(0.),mix(vec3(l),c,1.42)),vec3(.8))*1.3+.04)*(1.-.42*smoothstep(.35,.98,bord));
      c=max(vec3(0.),mix(vec3(l),c,1.2)); vec3 t=max(mix(vec3(1.),c/max(l,.06),.95),vec3(.28)); t/=dot(t,vec3(.3,.59,.11)); c=min(t*mix(.70,1.,smoothstep(.02,.6,l)),vec3(1.05))*(1.-.36*smoothstep(.45,.98,bord)); c=mix(clair,c,uOp);
      float fr=pow(1.-max(dot(N,V),0.),3.2); vec3 r=reflect(-V,N); c+=studio(r)*(fr*.95+.05);
      c+=pow(max(dot(r,normalize(vec3(-.45,.75,.55))),0.),90.)*1.1;
      gl_FragColor=vec4(c,1.); }`,
  });
  const lettres = [];
  let oX = 0,
    oY = 0;
  // les contours sont relus dans le nom à plat, déjà dans la page : un tracé par lettre, en dix-millièmes, la hauteur vers le bas
  const contours = (d) =>
    d
      .split("z")
      .filter(Boolean)
      .map((t) => {
        const v = t.match(/-?\d+/g).map(Number),
          p = [];
        let x = 0,
          y = 0;
        for (let i = 0; i < v.length; i += 2) p.push((x += v[i]) / 1e4, -(y += v[i + 1]) / 1e4);
        return { p };
      });
  $$("#plat path").forEach((e, n) => {
    const { g, cx: x, cy: y } = gonfle(contours(e.getAttribute("d"))),
      l = new THREE.Mesh(g, matVerre);
    l.position.set(x, y, 0);
    l.userData = { x, y, n };
    // la troisième est le « o » que la caméra traverse
    if (n === 2) {
      oX = x;
      oY = y;
    }
    lettres.push(l);
    verre.add(l);
  });

  // ---------- la lueur et l'assemblage
  const quad = (fs, u) => {
    const q = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: u,
        vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
        fragmentShader: `varying vec2 v; ` + fs,
      }),
    );
    q.frustumCulled = false;
    return q;
  };
  const uL = { m: { value: null }, d: { value: new THREE.Vector2() } },
    qLueur = quad(
      `uniform sampler2D m; uniform vec2 d; void main(){ vec4 c=vec4(0.); float s=0.; for(int i=-8;i<=8;i++){ float k=float(i), w=exp(-k*k/26.); c+=texture2D(m,v+d*k)*w; s+=w; } gl_FragColor=c/s; }`,
      uL,
    );
  const qTout = quad(
    `uniform sampler2D uVue, uFlou; uniform vec2 uBas, uHaut; uniform vec3 uFond, uVo; uniform float uG; float al(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 f=texture2D(uFlou,v), n=texture2D(uVue,v); float l=dot(f.rgb,vec3(.3,.59,.11)); f.rgb=max(vec3(0.),mix(vec3(l),f.rgb,1.55)); vec3 c=n.rgb+(uFond+f.rgb*f.rgb*uG)*(1.-n.a);
      float o=(1.-uVo.x*(1.-smoothstep(.3,.8,v.x)))*(1.-uVo.y*(1.-smoothstep(uBas.x,uBas.y,v.y)))*(1.-uVo.z*smoothstep(uHaut.x,uHaut.y,v.y)); c=mix(uFond,c,o); gl_FragColor=vec4(c+(al(gl_FragCoord.xy)-.5)/170.,1.); }`,
    U,
  );
  const qNom = nomV && quad(`uniform sampler2D m; void main(){ gl_FragColor=texture2D(m,v); }`, { m: { value: nomV.texture } });
  if (qNom) Object.assign(qNom.material, PREM);
  const passe = (q, c) => {
    rendu.setRenderTarget(c);
    plein.children.length = 0;
    plein.children.push(q);
    rendu.render(plein, ortho);
  };
  function lueur(src) {
    uL.m.value = src.texture;
    uL.d.value.set(1 / f1.width / 1.1, 0);
    passe(qLueur, f2);
    uL.m.value = f2.texture;
    uL.d.value.set(0, 1 / f1.height / 1.1);
    passe(qLueur, f1);
    uL.m.value = f1.texture;
    uL.d.value.set(1.25 / f1.width, 0);
    passe(qLueur, f2);
    uL.m.value = f2.texture;
    uL.d.value.set(0, 1.25 / f1.height);
    passe(qLueur, f1);
  }

  // ---------- les poses : un plan est toujours à un endroit de l'espace, calculé depuis sa place à l'écran en pixels
  const V3 = THREE.Vector3,
    Q4 = THREE.Quaternion,
    eu = new THREE.Euler(),
    quat = (x, y, z) => new Q4().setFromEuler(eu.set(x, y, z)),
    parPx = (d) => (2 * TAN * d) / H;
  const poseA = (x, y, h, rx = 0, ry = 0, rz = 0) => {
    const d = (KD * H) / h,
      e = parPx(d);
    return { P: new V3((x - W / 2) * e, (H / 2 - y) * e, -d), Q: quat(rx, ry, rz), S: HT };
  };
  // un plan posé sur un autre : sa place et sa taille sont en fraction de la hauteur du parent
  const enfant = (o, x, y, z, h, rx = 0, rz = 0) => ({
    P: new V3(x, -y, z).multiplyScalar(o.S).applyQuaternion(o.Q).add(o.P),
    Q: rx || rz ? o.Q.clone().multiply(quat(rx, 0, rz)) : o.Q,
    S: o.S * h,
  });
  const melange = (a, b, k, saut = 0) => {
    const P = a.P.clone().lerp(b.P, k);
    P.z += Math.sin(k * Math.PI) * saut;
    return { P, Q: a.Q.clone().slerp(b.Q, k), S: mixe(a.S, b.S, k) };
  };
  const met = (o, po, ordre) => {
    const p = o.p ?? o;
    p.position.copy(po.P);
    p.quaternion.copy(po.Q);
    p.scale.setScalar(po.S);
    p.renderOrder = ordre;
    p.visible = true;
    o.po = po;
  };

  // ---------- cadrage
  const PENCHE = [-0.84, 0.04, 0.3],
    ecranDe = (po, [a, b, c]) => {
      const q = new V3(a, b, c)
        .multiplyScalar(po.S / (PO.H + 2 * MG_P))
        .applyQuaternion(po.Q)
        .add(po.P);
      return [W / 2 + q.x / parPx(-q.z), H / 2 - q.y / parPx(-q.z)];
    };
  let W,
    H,
    Hv,
    m,
    tel,
    UH,
    MG,
    nette = 3,
    BB,
    FC,
    FM,
    GQ,
    TB,
    RT,
    N,
    Z0,
    repos,
    zone,
    MU;
  const reste = (n) => Hv - 24 - blocs[n].querySelector(":scope>div").offsetHeight - 22;
  const finesse = fabriqueFinesse(tactile),
    plusFin = () => (tactile || finesse.perdu ? 1 : borne(1.5 / finesse.fine, 1, 1.5)), // les objets en 3D sont calculés plus finement que l'écran, tant que l'ordinateur suit
    flous = [...mur, ...fils, ...gens, P2].map((o) => [o.u.nb, o.u.nb.value]);
  // la toile et les scènes, à la finesse du moment
  function surfaces() {
    const b = rendu.domElement.getBoundingClientRect(),
      points = (l, k) => Math.max(1, Math.round(l * k)),
      t = tactile ? finesse.toile : finesse.fine,
      k = rendu.domElement,
      w = points(b.width, finesse.fine),
      h = points(b.height, finesse.fine);
    if (k.width !== points(b.width, t) || k.height !== points(b.height, t)) rendu.setSize(points(b.width, t), points(b.height, t), false);
    U.uRes.value.set(w, h);
    for (const c of [net, vue, nomV]) c?.setSize(w, h);
    dos.setSize(tactile ? w >> 1 : w, tactile ? h >> 1 : h);
    // la lueur ne dépend pas de la finesse : elle garde sa taille
    const l = tactile ? Math.min(devicePixelRatio || 1, 1.7) : finesse.fine;
    for (const f of [f1, f2]) f.setSize(Math.max(8, points(b.width, l) >> 4), Math.max(8, points(b.height, l) >> 4));
    // la vitre du planning : sur téléphone, un point calculé tombe pile sur un point de l'écran
    RT.pw = Math.round(tactile ? (RT.L * w) / W : RT.L * finesse.fine * plusFin());
    RT.ph = Math.round(tactile ? (RT.H * h) / H : RT.H * finesse.fine * plusFin());
    RT.w = tactile ? (RT.pw * W) / w : RT.L;
    RT.h = tactile ? (RT.ph * H) / h : RT.H;
    camT.aspect = W / H;
    camT.setViewOffset(W, H, 0, 0, RT.w, RT.h);
    // ordinateur lent : des flous plus simples
    for (const [n, v] of flous) n.value = Math.max(12, v * 0.7 ** finesse.perdu);
  }
  function cadre() {
    W = scene.clientWidth;
    H = scene.clientHeight;
    Hv = $("#svh").offsetHeight || H;
    tel = empile.matches;
    m = parseFloat(getComputedStyle($(".haut")).paddingLeft);
    UH = (voyage.offsetHeight - H) / M.fin;
    const haut = tel ? 62 : H < 520 ? 50 : 76;
    for (const c of [cam, camV]) {
      c.aspect = W / H;
      c.updateProjectionMatrix();
    }
    // le nom : la caméra du verre se place pour que les lettres tombent exactement où le nom à plat est dessiné
    N = mesureNom(W, H, tel, m);
    Z0 = H / (2 * TAN * N.em);
    repos = { x: N.x + oX * N.em, d: (W / 2 - m) * 0.0095, y: N.y - oY * N.em };
    U.uFoc.value = 0.34 / (2 * TAN); // les lettres sont bombées : vues de côté, elles débordent un peu, d'où le petit décalage « d », qui vient quand elles se gonflent
    // le fil : sur téléphone, 30 px de plus au-dessus pour ce qui sort du cadre
    {
      const libre = reste("idees") - haut - 30,
        place = W * 0.51 - m * 0.4,
        h = tel ? Math.min(borne(libre, Hv * 0.24, Hv * 0.6), (W - 8) / 0.83) : Math.min(H * 0.775, H - 128, place / 0.835);
      FC = { x: tel ? W / 2 : m * 0.4 + place / 2 - h * 0.006, y: tel ? haut + 34 + h / 2 + Math.max(0, libre - h) * 0.8 : H * 0.522, h };
    }
    // la vidéo : de la place autour, ses objets sortent du cadre
    {
      const place = W * 0.5 - m,
        libre = reste("videos") - haut,
        h = tel ? borne(libre - 30, Hv * 0.2, Hv * 0.5) : Math.min(H * 0.68, H - 150, (place * 0.84) / 0.95);
      FM = {
        x: tel ? W / 2 : m + place * 0.46,
        y: tel ? haut + 24 + h / 2 : H * 0.522,
        h,
        a: tel ? borne((W - 2 * m - 6) / h, 0.8, 1.4) : borne((place * 0.84) / h, 0.95, 1.2),
      };
    }
    // l'équipe : trois colonnes, deux rangs
    {
      const tete = tel ? 26 : 0,
        libre = tel ? borne(reste("equipe") - haut - tete, Hv * 0.26, Hv * 0.62) : H - haut - 30,
        g = tel ? 8 : borne(W * 0.0105, 10, 20),
        dec = tel ? 0 : H * 0.028,
        hq = Math.min((libre - g - dec * 2) / 2, ((tel ? W - 2 * m : W * 0.485 - m) - 2 * g) / 3 / 0.5625);
      GQ = { x: tel ? W / 2 : Math.max(m + (1.6875 * hq + 2 * g) / 2, W * 0.258), y: haut + tete + libre / 2, h: hq, g, dec };
    }
    // l'outil : le planning tient à plat, puis couché, avec la vidéo qui perce et son étiquette
    PO = plansOutil(tel);
    panneaux();
    tab.monter(PO);
    {
      const yT = reste("outils") + 10,
        e = tab.star(),
        coins = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([a, b]) => [(a * PO.L) / 2, (b * PO.H) / 2, 0]),
        r = tel ? [4, haut + 20, W - 4, yT - 56] : [m * 0.55, haut + 36, W * 0.5, H - Math.max(70, H * 0.1)];
      RT = tel ? { L: W, H: Math.min(H, Math.round(yT + 60)) } : { L: Math.round(W * 0.56), H };
      finesse.ecran(W, H, devicePixelRatio || 1);
      surfaces();
      TB = {
        plat: cadrerObjet(poseA, ecranDe, coins, tel ? r : [m, haut + 20, W * 0.485, H - 40], -0.06, tel ? 0 : 0.14, 0),
        pench: cadrerObjet(poseA, ecranDe, [...coins, [e.x, e.y + PO.ch / 2, PERCE + (tel ? 90 : 75)]], r, ...PENCHE),
        r,
        yT,
      };
      // le récap se pose contre le bord du planning couché, dans le coin que la perspective laisse libre
      const po = poseA(TB.pench.x, TB.pench.y, TB.pench.h, ...PENCHE),
        [ax, ay] = ecranDe(po, [-PO.L / 2, -PO.H / 2, -EPAIS / 2]),
        [bx, by] = ecranDe(po, [PO.L / 2, -PO.H / 2, -EPAIS / 2]),
        l = tel ? borne(W * 0.46, Math.min(W * 0.74, 330), 480) : borne(W * 0.258, 290, 900),
        h = (RC.H * l) / RC.L,
        xg = (tel ? W - 10 : W * 0.5 + 6) - l,
        bas = tel ? yT - 6 : H - Math.max(18, H * 0.03);
      RC.x = xg + l / 2;
      RC.e = l / RC.L;
      RC.y = Math.min(ay + ((xg - ax) / (bx - ax)) * (by - ay), bas - h) + h / 2;
    }
    const y0N = N.y + N.pas * N.em,
      y1N = blocs.debut.querySelector(".dit").offsetTop;
    if (tel) U.uHaut.value.set(1 - (y0N + 0.03 * H) / H, 1 - (y0N - 0.09 * H) / H);
    else U.uHaut.value.set(0.84, 0.97);
    const yT = Hv - 24 - blocs.idees.querySelector(":scope>div").offsetHeight;
    BB = tel ? [1 - y1N / H - 0.05, 1 - y1N / H + 0.13, 1 - (yT - 3) / H, 1 - (yT - 22) / H] : [0.24, 0.5, 0.24, 0.5];
    MU = tel
      ? { x: W * 0.5, y: (y0N + y1N) / 2, h: borne((y1N - y0N) * 1.02, Hv * 0.22, Hv * 0.36), th: 0.42, F: 0 }
      : { x: W * 0.292, y: H * 0.5, h: H * 0.4, th: 0.56 };
    {
      const d0 = (KD * H) / MU.h;
      nette = W / H < 1.28 ? 2 : 3;
      MU.F = tel ? 0 : d0 - nette * 0.6125 * HT * Math.sin(MU.th);
      // la colonne au point commence après le nom, jamais dessous
      if (!tel) {
        const u = (nette * 0.6125 - 0.29) * HT,
          D = d0 - u * Math.sin(MU.th),
          veut = N.x + NOM[1] * N.em + 18;
        MU.x = Math.max(MU.x, W / 2 + ((veut - W / 2 - (u * Math.cos(MU.th) * H) / (2 * TAN * D)) * D) / d0);
      }
    }
    // l'affiche : entre le nom, en haut, et le champ, en bas
    const y0 = tel ? 62 : H < 520 ? 48 : 74,
      r = blocs.fin.querySelector(".champ").offsetHeight,
      bas = H - Hv + parseFloat(getComputedStyle(blocs.fin).bottom) - (tel ? H - Hv : 0) + r + (tel ? 14 : borne(H * 0.03, 12, 26));
    zone = { x: tel ? 14 : m, y: y0, L: W - 2 * (tel ? 14 : m), H: H - y0 - bas };
    MG = Math.ceil(H * 0.075);
    // deux dessins : pleine finesse une fois posée, allégé pendant qu'elle s'ouvre. Sur téléphone, elle est plus fine encore tant que l'appareil suit
    const plus = tactile ? Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / ((W + 2 * MG) * (H + 2 * MG)))) : 0;
    for (const o of AF) {
      o.q = Math.min(devicePixelRatio || 1, 1.5, 2000 / W) * o.part;
      o.fin = o.part < 1 ? o.q : Math.max(o.q, plus);
      o.k.width = Math.ceil((W + 2 * MG) * o.fin);
      o.k.height = Math.ceil((H + 2 * MG) * o.fin);
      o.t?.dispose();
      o.t = new THREE.CanvasTexture(o.k);
      o.t.minFilter = THREE.LinearMipmapLinearFilter;
    }
  }
  cadre();
  {
    const h = location.hash.slice(1),
      v = ANCRES[ANCIENS[h] ?? h];
    if (v) scrollTo({ top: voyage.offsetTop + v * UH, behavior: "instant" });
  }
  addEventListener("resize", () => {
    if (scene.clientWidth !== W || scene.clientHeight !== H) cadre();
  });

  // ---------- la souris, le doigt
  const souris = { x: 0, y: 0, cx: 0, cy: 0, v: 0, t: -1e9 };
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      const x = (e.clientX / innerWidth) * 2 - 1,
        y = -(e.clientY / innerHeight) * 2 + 1;
      souris.v = Math.min(1, souris.v + Math.hypot(x - souris.x, y - souris.y) * 1.3);
      souris.x = x;
      souris.y = y;
      souris.px = e.clientX;
      souris.py = e.clientY;
      souris.t = performance.now();
    },
    { passive: true },
  );
  scene.addEventListener("click", (e) => {
    if (e.target.closest("a,button,input,.val") || s < 1.05 || s > M.eclate[0]) return;
    const b = scene.getBoundingClientRect(),
      x = e.clientX - b.left,
      y = e.clientY - b.top;
    if (Math.abs(x - FC.x) < FC.h * 0.32 && Math.abs(y - FC.y) < FC.h * 0.56) {
      if (fil.ph === 0) phase(1);
      else if (fil.ph === 1) phase(2);
    }
  });

  // ---------- mouvement
  let s = scrollY / UH,
    avant = performance.now(),
    T = 0,
    visible = true,
    montre = false,
    sVu = s,
    yVu = -1,
    tVu = 0,
    allure = 0, // la vitesse du défilement, en écrans par seconde
    regarde = 0; // depuis combien de temps on regarde, sans défiler vite
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(scene);
  const pas = { p: 0, but: 0, t: 0 },
    fil = { p: 0, but: 0, libre: false, ph: 0, t: 0, foc: 1, pop: 0, cran: 0 },
    phase = (n) => {
      fil.ph = n;
      fil.t = 0;
    },
    eq = { t: 0, bul: 0 },
    outil = { t: 0 };
  let orange = false;
  const barre = $('meta[name="theme-color"]'); // la barre du navigateur suit la couleur de la page
  let saut = 0; // l'instant jusqu'où un saut par le menu est caché par le voile : l'ancien texte s'efface d'un coup
  const on = (n, v) => {
    const e = blocs[n],
      o = ombres[n],
      neuf = e._v === undefined;
    if (e._v === v) return;
    const sec = !v && performance.now() < saut;
    e._v = v;
    e.classList.toggle("sec", sec);
    e.classList.toggle("vu", v);
    e.inert = !v;
    if (!o || neuf) return;
    if (sec) {
      o._a?.cancel();
      o.style.visibility = "";
      return;
    }
    const x = o._a?.playState === "running" ? +getComputedStyle(o).opacity : 0;
    o._a?.cancel();
    o.style.visibility = "visible";
    o._a = o.animate(
      v
        ? [{ opacity: x }, { opacity: 0.95, offset: 0.42 }, { opacity: 0 }]
        : [{ opacity: Math.max(x, 0.5) }, { opacity: 0.8, offset: 0.3 }, { opacity: 0 }],
      { duration: v ? 520 : 240 },
    );
    o._a.onfinish = () => (o.style.visibility = "");
  };
  const SUIT = tactile ? 28 : 16; // à quelle vitesse la scène rattrape le défilement : plus haut, plus collé à la molette ou au doigt
  const net0 = (r) => (r < 0.0016 ? 0 : r);
  // entre deux chapitres il n'y a rien à lire : si le visiteur s'arrête là, la page finit le passage toute seule, dans le sens où il allait. Le moindre geste reprend la main, et un seul cran en arrière ne fait rien repartir
  const PASSAGES = [
      [VU.debut[1], 1.14, 0, ANCRES.idees],
      ...[M.eclate, M.range, M.avance, M.ouvre].map(([a, b]) => [a + 0.02, b + 0.02, a - 0.17, b + 0.17]),
    ],
    halte = { y: -1, t: 0, sens: 1 };
  let course = 0,
    enCourse = false,
    doigt = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((n) =>
    addEventListener(
      n,
      () => {
        course++;
        enCourse = false;
      },
      { passive: true },
    ),
  );
  ["touchstart", "touchend", "touchcancel"].forEach((n) => addEventListener(n, (e) => (doigt = e.touches.length > 0), { passive: true }));
  const glisser = (v, D, elance = 0) => {
    const a = scrollY,
      b = voyage.offsetTop + v * UH,
      t0 = performance.now(),
      moi = ++course;
    enCourse = true;
    const pas = (t) => {
      if (moi !== course) return;
      const k = borne((t - t0) / D);
      scrollTo({ top: mixe(a, b, k * (elance + k * (3 - 2 * elance + k * (elance - 2)))), behavior: "instant" });
      if (k < 1) requestAnimationFrame(pas);
      else enCourse = false;
    };
    requestAnimationFrame(pas);
  };
  function finirPassage(y, dt) {
    if (Math.abs(y - halte.y) > 1e-5) {
      if (!enCourse && halte.y >= 0) halte.sens = y > halte.y ? 1 : -1;
      halte.y = y;
      halte.t = 0;
    } else halte.t += dt;
    if (enCourse || doigt || halte.t < 0.1 || PAS_A_PAS) return;
    const z = PASSAGES.find(([a, b]) => y >= a && y < b);
    if (z) {
      const v = z[halte.sens > 0 ? 3 : 2];
      glisser(v, 460 + 900 * Math.abs(v - y), 1.4);
    }
  }

  // une photo arrivée après le démarrage prend la place de sa vignette, une seule à la fois pour ne rien saccader
  function recoit(dt) {
    for (const k in attente)
      if (!attendues.has(k)) {
        attente[k] -= dt * 2.4;
        if (attente[k] <= 0) delete attente[k];
      }
    const k = arrivees.shift();
    if (!k) return;
    attendues.delete(k);
    if (im[k]) {
      const t = tex[k];
      t.dispose();
      t.image = im[k];
      t.needsUpdate = true;
      rendu.initTexture(t);
      for (const o of [...mur, ...fils, ...gens]) if (o.k === k) o.u.h.value = im[k].height;
    }
    if (!attendues.size) tab.monter(PO); // les vidéos du planning, une fois qu'elles sont toutes là
  }

  function image(t0) {
    requestAnimationFrame(image);
    // un écran à 120 images par seconde : quand on regarde sans défiler, une sur deux suffit
    if (tactile && regarde > 0.2 && t0 - tVu < 10.5 && scrollY === yVu) return;
    tVu = t0;
    yVu = scrollY;
    const now = performance.now(),
      vrai = Math.max(0, (now - avant) / 1000),
      dt = Math.min(0.1, vrai);
    avant = now;
    if (!visible && T > 1) return;
    T += vrai > 1.5 ? 0.016 : vrai;
    const but = Math.max(0, -voyage.getBoundingClientRect().top / UH);
    s += (but - s) * (1 - Math.exp(-dt * SUIT));
    if (Math.abs(but - s) < 0.0005) s = but;
    if (vrai) allure += (Math.abs(s - sVu) / vrai - allure) * (1 - Math.exp(-vrai * 15));
    sVu = s;
    regarde = allure > 0.35 ? 0 : regarde + vrai;
    const lieu = regarde > 0.15 && Object.keys(VU).find((n) => s >= VU[n][0] && s < VU[n][1]);
    if (T > (tactile ? 1.6 : 2.5) && finesse.image(vrai, lieu, courte)) surfaces();
    finirPassage(but, vrai);
    recoit(dt);
    souris.cx += (souris.x - souris.cx) * (1 - Math.exp(-dt * 5));
    souris.cy += (souris.y - souris.cy) * (1 - Math.exp(-dt * 5));
    souris.v *= Math.exp(-dt * 1.7);
    const vol = seg(s, M.vol),
      ecl = seg(s, M.eclate),
      ra = seg(s, M.range),
      av = seg(s, M.avance),
      so = seg(s, M.ouvre),
      cx = souris.cx,
      cy = souris.cy;
    const tenue = (a, b) => borne((s - a) / (b - a)) - 0.5,
      dI = tenue(1.14, M.eclate[0]),
      dE = tenue(M.eclate[1], M.range[0]),
      dO = tenue(M.range[1], M.avance[0]),
      dV = tenue(M.avance[1], M.ouvre[0]); // pendant qu'on lit un chapitre, ce qu'on voit bascule un peu avec la molette : la page répond toujours
    racine.classList.toggle("entre", s > 0.8);
    if (orange !== so > 0.62) {
      orange = so > 0.62;
      racine.classList.toggle("orange", orange);
      barre.content = orange ? OR : "#07080b";
    }
    racine.classList.toggle("bas", but > M.fin + 0.02);
    for (const p of sc.children) p.visible = false;

    // ----- le mur derrière le nom, vu de biais, puis la caméra traverse le « o » et n'en garde qu'une colonne : le fil
    const e = double(seg(s, [0.16, 1.12])),
      cu = lisse(seg(s, [0.62, 1.14])),
      ec = lisse(seg(s, [0.5, 1.1])),
      hA = mixe(MU.h, FC.h, e),
      xA = mixe(MU.x, FC.x, e),
      yA = mixe(MU.y, FC.y, e),
      th = MU.th * (1 - e),
      d0 = (KD * H) / hA,
      eA = parPx(d0),
      Qm = quat(0, -th, 0);
    const poseMur = (u, y) => ({
      P: new V3((xA - W / 2) * eA + u * HT * Math.cos(th), (H / 2 - yA) * eA - y * HT, -(d0 - u * HT * Math.sin(th))),
      Q: Qm,
      S: HT,
    });
    const flouMur = (po, i) => {
      if (tel) {
        const y = (H / 2 - po.P.y / parPx(-po.P.z) - MU.y) / H;
        return borne((Math.abs(y) - 0.07) * 0.7, i ? 0.05 : 0, 0.12);
      }
      return borne(0.3 * Math.abs(-po.P.z / MU.F - 1) - 0.004, 0, 0.13);
    };
    const dehors = (po) => {
      const d = -po.P.z,
        h = po.S / parPx(d);
      return Math.abs(po.P.x) / parPx(d) > W / 2 + h * 0.45 || Math.abs(po.P.y) / parPx(d) > H / 2 + h * 0.68;
    };
    if (s < 0.5) {
      pas.t += dt;
      if (pas.t > 3.4) {
        pas.t = 0;
        pas.but++;
        if (tel && s < 0.3) fil.but++;
      }
    }
    suivre(pas, "p", pas.but, 6.5, dt);
    const couv = vol < 1;
    if (couv)
      for (const o of mur) {
        const h = o.n * 1.05,
          y =
            tourne(
              (o.i === nette && !tel
                ? (o.j - pas.p) * 1.05
                : o.j * 1.05 + T * (0.045 + 0.012 * tourne(o.i, 3)) * (o.i % 2 ? 1 : -1) + o.i * 0.41) +
                h / 2,
              h,
            ) -
            h / 2,
          u = o.i * 0.6125 + Math.sign(o.i) * ec * (0.5 + 1.2 * ec),
          po = poseMur(u, y);
        if (po.P.z > -0.6 || dehors(po)) continue;
        met(o, po, -500 + po.P.z);
        o.r = Math.min(0.14, flouMur(po, o.i) + 0.12 * ec);
        o.u.a.value = 1 - lisse((ec - 0.25) / 0.6);
        if (o.u.a.value < 0.004) o.p.visible = false;
      }

    // ----- le fil : une phrase sur une image floue, la mise au point, le sujet qui sort du cadre, puis la suivante
    if (s < 0.3 && !tel) {
      fil.p += dt * 0.05;
      fil.libre = true;
    } else {
      if (fil.libre) {
        fil.libre = false;
        fil.but = Math.ceil(fil.p - 0.1);
        phase(0);
      }
      suivre(fil, "p", fil.but, 8.5, dt);
    }
    const DER = FIL.length - 1,
      act = tourne(Math.round(fil.p), FIL.length),
      pose1 = fil.but - fil.p,
      surFil = s > 0.98 && ecl < 0.02,
      versDer = s > M.eclate[0] - 0.22;
    fil.t += dt;
    if (!surFil && s < 1) phase(0);
    else if (versDer) {
      if (tourne(fil.but, FIL.length) !== DER) {
        fil.but += tourne(DER - fil.but, FIL.length);
        phase(3);
      } else if (fil.ph === 1 || fil.ph === 2) phase(0);
      else if (fil.ph === 3 && Math.abs(pose1) < 0.05) phase(0);
    } else if (surFil) {
      const cran = Math.floor((s - 1.12) / PAS_FIL);
      if (cran !== fil.cran) {
        if (cran > fil.cran && cran > 0) {
          if (fil.ph === 0 && fil.t > 0.4) phase(1);
          else if (fil.ph === 1 && fil.t > 1) phase(2);
        }
        fil.cran = cran;
      }
      if (fil.ph < 3 && fil.t > DUREES[fil.ph]) {
        if (fil.ph === 2) {
          fil.but++;
          phase(3);
        } else phase(fil.ph + 1);
      } else if (fil.ph === 3 && Math.abs(pose1) < 0.05) phase(0);
    }
    {
      const net = fil.ph === 1;
      if (net) elan(fil, "foc", 0, 0.46, 9, dt);
      else suivre(fil, "foc", 1, 9, dt);
      const p = fil.ph === 1 && fil.t > 0.34 ? 1 : 0;
      if (p) elan(fil, "pop", 1, 0.5, 11, dt);
      else suivre(fil, "pop", 0, 17, dt);
    }
    const G = poseA(FC.x, FC.y - dI * H * 0.012, FC.h, cy * -0.06 + dI * 0.15, cx * 0.12 + (tel ? 0 : 0.07), 0),
      visFil = s < M.eclate[1] ? 1 - lisse(ecl * 5) : 0;
    if (visFil > 0 || ecl < 0.2)
      fils.forEach((o, q) => {
        const off = tourne(q - fil.p + 3, FIL.length) - 3,
          a = off * 0.8;
        if (Math.abs(off) > (cu > 0.98 ? 1.7 : 2.9)) return;
        const plat = poseMur(0, off * 1.05),
          roue = enfant(G, 0, Math.sin(a) * 1.0, -(1 - Math.cos(a)) * 1.0, 1, -a),
          po = melange(plat, roue, cu),
          actif = q === act,
          v = 1 - lisse((Math.abs(off) - 1.1) / 0.6) * cu;
        met(o, po, actif ? 20 : 10 - Math.abs(off));
        const fo = actif ? Math.abs(fil.foc) * 0.1 : 0.085,
          z = 1 / (1.03 + 0.02 * Math.sin(T * 0.5 + q));
        o.r = mixe(flouMur(po, 0), fo, cu);
        o.u.bo.value = actif ? 1 - cu : 1;
        o.u.a.value = v * (actif ? 1 : visFil) * (ecl > 0.02 && actif ? 0 : 1);
        o.u.dim.value = mixe(1, 1 - 0.55 * borne(Math.abs(off)), cu);
        o.u.uv4.value.set(z, z, 0.5, 0.5);
        if (o.u.a.value < 0.004) o.p.visible = false;
        const S = entier(o.k) && o.sort,
          k = actif ? fil.pop : 0;
        o.u.dep.value.set(0, 0);
        o.u.mx.value = 0;
        o.u.omb.value = 0;
        if (S && k > 0.002 && Math.abs(fil.foc) < 0.2) {
          const [ax, ay, K, dx, dy, bords] = S,
            [bx, by, bw, bh] = o.b,
            kk = 1 + (K - 1) * k * (tel ? 0.75 : 1),
            X = dx * k - cx * 0.012 * k,
            Y = dy * k,
            prof = 0.04 * k,
            us = o.s.material.uniforms;
          o.u.mx.value = borne(k * 3);
          o.u.omb.value = 0.5 * borne(k);
          o.u.aff.value.set(
            z / (kk * bw),
            z / (kk * bh),
            ((0.5 - 0.5 * z - ax - X - 0.03) / kk + ax - bx) / bw,
            1 - ((0.5 + 0.5 * z - ay - Y - 0.03) / kk + ay - by) / bh,
          );
          const px = (((bx + bw / 2 - ax) * kk + ax + X - 0.5) / z) * 0.5625,
            py = ((by + bh / 2 - ay) * kk + ay + Y - 0.5) / z,
            nl = new V3(0, 0, 1).applyQuaternion(po.Q),
            ouv = 1 + (prof * po.S) / po.P.dot(nl),
            gx = ((ouv - 1) * po.P.dot(new V3(1, 0, 0).applyQuaternion(po.Q))) / po.S,
            gy = ((ouv - 1) * po.P.dot(new V3(0, 1, 0).applyQuaternion(po.Q))) / po.S,
            L = (b, v) => (bords.includes(b) ? 3 * Math.sign(v) : v * ouv);
          us.lim.value.set(L("g", -0.28125) + gx, L("b", -0.5) + gy, L("d", 0.28125) + gx, L("h", 0.5) + gy);
          us.pl.value.set(px, -py, (kk * bh) / z); // le bord du cadre, vu depuis la caméra, sur le plan du sujet qui est un peu devant
          met(o.s, enfant(po, px, py, prof, (kk * bh) / z), 24);
          o.s.material.uniforms.a.value = borne(k * 4);
          o.r = 0;
        }
      });
    // la bulle, les icônes
    {
      const enPlace = cu > 0.97 && Math.abs(pose1) < 0.3,
        la = (s > 0.98 && ecl < 0.02 && enPlace && (fil.ph === 1 || (fil.ph === 0 && fil.t > 0.24))) || (ecl > 0.02 && ra < 0.2 && s > 1),
        veut = ecl > 0.02 || versDer ? FIL[DER][1] : FIL[act][1];
      if (la && bul.texte !== veut && (bul.v < 0.3 || ecl > 0.02)) {
        bul.texte = veut;
        bul.y = FIL.find((f) => f[1] === veut)[3];
        dessineBulle(bul.c, veut, 760, 320);
        bul.t.needsUpdate = true;
      }
      if (la && bul.texte === veut) elan(bul, "v", 1, 0.55, 15, dt);
      else suivre(bul, "v", 0, 20, dt);
      if (bul.v > 0.02) {
        const hB = tel ? 0.268 : 0.232,
          x = tel ? 0.02 : -0.105,
          base = enfant(G, x, (bul.y ?? 0) + (tel && bul.y > 0 ? 0.02 : 0), 0.11, hB),
          loin = GB(),
          k = double(seg(s, [M.eclate[0] + 0.05, M.eclate[1]])),
          po = melange(base, loin, k),
          q = Math.max(0.01, bul.v);
        po.S *= 0.55 + 0.45 * q;
        met(bul, po, 60);
        bul.u.a.value = borne(q * 1.6) * (1 - lisse(ra * 6));
        bul.u.r.value = 0;
      }
      const vS = cu > 0.97 ? (1 - borne(Math.abs(pose1) * 5)) * (1 - lisse(ecl * 8)) : 0;
      if (vS > 0.01) {
        const prog =
          fil.ph === 0 ? 0.8 * lisse(fil.t / DUREES[0]) : fil.ph === 1 ? 0.8 + 0.2 * borne(fil.t / DUREES[1]) : fil.ph === 2 ? 1 : 0;
        surimpression(surv.c, { prog, aime: fil.ph === 1 ? fil.t - 0.75 : fil.ph === 2 ? 3 : -1 });
        surv.t.needsUpdate = true;
        met(surv, enfant(G, 0, 0, 0.055, 1), 30);
        surv.u.a.value = vS;
      }
    }

    // ----- l'équipe : la même idée part chez six personnes, et chacune la tourne à sa façon
    function GB() {
      const g = groupe();
      return enfant(g, tel ? 0.12 : 1.27, tel ? -1.02 : -0.965, 0.16, 0.42);
    }
    function groupe() {
      return poseA(GQ.x, GQ.y - dE * H * 0.012, GQ.h, cy * -0.05 + dE * 0.17, cx * 0.1 + (tel ? 0 : 0.05), 0);
    }
    if (ecl > 0.9 && ra < 0.3) eq.t += dt;
    else if (ecl < 0.5) eq.t = 0;
    const T0 = outilPose();
    if (ecl > 0.02 && av < 1) {
      const g = groupe(),
        pasX = 0.5625 + GQ.g / GQ.h,
        pasY = 1 + GQ.g / GQ.h,
        dec = GQ.dec / GQ.h;
      gens.forEach((o, i) => {
        const col = i % 3,
          rg = i < 3 ? 0 : 1,
          ordre = [4, 0, 5, 1, 3, 2].indexOf(i),
          k = double(borne((ecl - 0.03 - ordre * 0.055) / 0.68)),
          fini = eq.t > 4.6 + ((i * 0.37) % 1) * 2.2,
          sous = souris.px != null && !tactile && ecl > 0.98 && ra < 0.02 && dansG(o);
        suivre(o, "sur", sous ? 1 : 0, 13, dt);
        if (eq.t > 0.08 + ordre * 0.2) elan(o, "foc", 0, 0.45, 8.5, dt);
        else suivre(o, "foc", 1, 9, dt);
        const place = enfant(
            g,
            (col - 1) * pasX,
            (rg - 0.5) * pasY + (col - 1) * -dec + Math.sin(T * 0.5 + i * 1.9) * 0.008,
            0.02 * Math.sin(T * 0.4 + i * 2.3) + 0.12 * o.sur,
            1 + 0.06 * o.sur,
            0,
            0,
          ),
          pile = enfant(G, 0, 0, -0.012 * ordre, 1),
          a = melange(pile, place, k, 0.7);
        // puis sa vidéo part se ranger dans la semaine, le jour où elle est postée
        const kr = double(borne((ra - 0.04 - i * 0.05) / 0.66)),
          [xc, yc] = caseXY(PO, i, 3),
          EP = PO.H + 2 * MG_P,
          pc = enfant(
            T0.a,
            (xc - PO.L / 2) / EP,
            (yc - PO.H / 2) / EP,
            (EPAIS / 2 + 1 + (i === GAGNE && ra >= 1 ? tab.haut(tab.star(), outil.t, 1) : 0)) / EP,
            PO.ch / EP,
          );
        let po = kr > 0 ? melange(a, pc, kr, 0.5) : a,
          asp = mixe(0.5625, PO.cw / PO.ch, kr),
          ord = 40 - ordre + (o.sur > 0.02 ? 10 : 0);
        const u = o.u;
        let vis = ra >= 1 && av <= 0 ? 0 : 1; // rangées, ce sont les barres du planning qui portent les photos
        if (av > 0) {
          if (i === GAGNE) {
            const q = double(av);
            po = melange(po, vPose(), q, 0.5);
            po.Q = po.Q.clone().multiply(quat(0, q * Math.PI, 0));
            asp = mixe(asp, FM.a, borne(q * 2));
            vis = q < 0.5 ? 1 : 0;
            ord = 90;
          } else vis = 0;
        }
        const uv = (asp * 0.5625 ** -1) ** -1;
        met(o, po, ord);
        u.asp.value = asp;
        u.uv4.value.set(0.965, 0.965 * borne((uv * 0.5625) / 0.5625, 0, 1), 0.5, mixe(0.5, 0.66, borne((asp - 0.5625) / 0.45)));
        u.coin.value = mixe(0.045, 0.2, borne((asp - 0.5625) / 0.45));
        o.r = Math.max(0.1 * Math.abs(o.foc), 0.07 * Math.sin(k * Math.PI), av > 0 && i !== GAGNE ? 0.1 * av : 0);
        u.a.value = vis;
        u.dim.value = 1;
        u.bo.value = 1 - lisse((k - 0.7) / 0.3) * (1 - lisse(ra * 5));
        const cam = 1 - kr;
        u.dep.value.set((0.02 * Math.sin(T * 0.55 + i * 2.1) + cx * 0.014) * cam, (0.014 * Math.sin(T * 0.43 + i * 1.3) + cy * 0.01) * cam);
        if (vis < 0.004) o.p.visible = false;
        const kf = lisse((k - 0.75) / 0.25) * (1 - lisse(ra * 5));
        if (kf > 0.01) {
          const deb = 0.35 + ordre * 0.2,
            tt = eq.t > deb ? eq.t - deb : -1,
            cle = [fini, Math.floor(tt), tt % 1 < 0.6, Math.round(kf * 40)].join();
          if (o.cle !== cle) {
            o.cle = cle;
            tournage(o.f.c, { nom: o.nom, teinte: o.teinte, t: tt, fini, k: kf });
            o.f.t.needsUpdate = true;
          }
          met(o.f, enfant(po, 0, 0, 0.006, 1), ord + 0.5);
          o.f.u.a.value = 1;
        }
      });
    }
    function dansG(o) {
      const p = o.po;
      if (!p) return false;
      const d = -p.P.z,
        x = W / 2 + p.P.x / parPx(d),
        y = H / 2 - p.P.y / parPx(d),
        h = p.S / parPx(d);
      return Math.abs(souris.px - x) < h * 0.28 && Math.abs(souris.py - y) < h * 0.5;
    }

    // ----- l'outil : le planning se couche, la nuit un rideau de lumière relève les vidéos, le matin on voit celle qui perce
    function outilPose() {
      const k1 = sortie(ra * 1.25),
        plat = lisse((ra - 0.86) / 0.14),
        q = double((outil.t - 0.05) / 1.15) * plat,
        v = double(av),
        a = TB.plat,
        b = TB.pench,
        g = poseA(
          mixe(a.x, b.x, q) - (tel ? 0 : W * 0.1 * v),
          mixe(a.y, b.y, q) + (1 - k1) * H * 0.12,
          mixe(a.h, b.h, q),
          mixe(-0.06, PENCHE[0], q) + cy * -0.06 + (1 - k1) * -0.35,
          mixe(tel ? 0 : 0.14, PENCHE[1], q) + cx * 0.1 * (1 - 0.6 * q) + 0.2 * v,
          (PENCHE[2] + cx * 0.09 + Math.sin(T * 0.33) * 0.03 - dO * 0.13) * q,
        );
      g.P.z -= 1.2 * v;
      return { a: g, k1, plat };
    }
    if (ra > 0.97) outil.t += dt;
    else if (ra < 0.3) outil.t = 0;
    if (ra > 0 && av < 0.78) {
      const t = outil.t,
        v = 1 - lisse((av - 0.1) / 0.66), // il reste là pendant que la vidéo se retourne : jamais d'écran vide
        EP = PO.H + 2 * MG_P,
        u = vitrineT.material.uniforms;
      camT.position.set(cx * 0.05, cy * 0.035, 0);
      camT.updateMatrixWorld();
      tab.image(camT, T0.a, t, { plat: T0.plat, sans: ra < 1, w: RT.pw, h: RT.ph });
      {
        const po = poseA(RT.w / 2, RT.h / 2, RT.h);
        po.P.add(camT.position);
        met(vitrineT, po, 34);
        u.asp.value = RT.w / RT.h;
        u.h.value = RT.ph;
        u.a.value = borne(T0.k1 * 1.6) * v;
        u.r.value = net0(Math.max(0.03 * (1 - T0.k1), 0.04 * av));
      }
      const e = tab.star(),
        kE = ressort((t - ENVOL - 0.32) * 1.1, 0.5, 12);
      if (kE > 0.02) {
        const P = enfant(T0.a, e.x / EP, -(e.y + PO.ch * 0.46) / EP, (EPAIS / 2 + 6 + tab.haut(e, t, T0.plat)) / EP, 1).P,
          S = (tel ? 74 : borne(H * 0.108, 66, 150)) * parPx(-P.z) * kE;
        P.y += S * 0.36;
        met(etiq, { P, Q: quat(0, 0, 0), S }, 57);
        etiq.u.a.value = borne(kE * 2) * v * T0.plat;
        etiq.u.r.value = 0;
      }
      const tr = t - ENVOL - 0.65;
      if (tr > 0) {
        const k = sortie(tr / 0.5),
          n = Math.floor(Math.max(0, tr - 0.25) * 80),
          cle = Math.min(n, 400) + "|" + (tr % 1 < 0.55);
        if (pan.cle !== cle && (n < 130 || pan.car !== tr % 1 < 0.55)) {
          pan.cle = cle;
          pan.car = tr % 1 < 0.55;
          recap(pan.c, tr, RC.L, RC.H, { compact: RC.c });
          pan.t.needsUpdate = true;
        }
        met(
          pan,
          poseA(RC.x, RC.y + (1 - k) * 46 - dO * H * 0.014, (RC.H + 2 * MG_P) * RC.e, cy * -0.05, cx * 0.08 + (tel ? 0 : 0.05), 0),
          58,
        );
        pan.u.a.value = k * v * T0.plat;
        pan.u.r.value = net0(Math.max(0.07 * (1 - k), 0.06 * av));
      }
    }

    // ----- la vidéo en code, puis l'affiche
    function vPose() {
      return poseA(FM.x, FM.y, FM.h, cy * -0.05 + dV * 0.12, cx * 0.1 + (tel ? 0 : 0.06), 0);
    }
    if (av < 0.45) tv = 0;
    if (av > 0.4 && double(av) >= 0.5) {
      avanceVideo(av > 0.8 ? dt : 0, now, av > 0.97 && so < 0.05);
      if (so > 0.3) finale(dt);
      const libre = now - souris.t > 2600 || tactile;
      suivre(fin, "foyer", libre ? 0.5 - 0.5 * Math.cos(T * 0.75) : borne(((0.5 - souris.y / 2) * H - zone.y) / zone.H), libre ? 3 : 7, dt);
      const k = double(so),
        w = mixe(FM.h * FM.a, W + 2 * MG, k),
        h = mixe(FM.h, H + 2 * MG, k),
        coin = 0.045 * (1 - lisse(so * 1.4)),
        a = double(av);
      let po;
      if (so > 0)
        po = poseA(
          mixe(FM.x, W / 2, k),
          mixe(FM.y, H / 2, k),
          h,
          (cy * -0.05 + dV * 0.12) * (1 - k),
          (cx * 0.1 + (tel ? 0 : 0.06)) * (1 - k),
          0,
        );
      else {
        const g = gens[GAGNE].po,
          fin1 = vPose();
        po = av < 1 && g ? { P: g.P, Q: fin1.Q.clone(), S: g.S } : fin1;
        if (av < 1) po.Q.multiply(quat(0, (a - 1) * Math.PI, 0));
      }
      const rond = 1.35 * double((so - 0.04) / 0.6);
      if (rond < 1.34) {
        const f = film.image(tv, {
            a: FM.a,
            px: Math.min(1280, FM.h * finesse.fine * (so > 0 ? 1 : plusFin())),
            sx: cx,
            sy: cy - dV * 1.1,
            dt,
            vie: T,
            tient: tenu,
          }),
          u = pF.material.uniforms,
          d = lisse((av - 0.88) / 0.12) * (1 - lisse(so * 6));
        u.asp.value = w / h;
        u.aspF.value = FM.a;
        u.zF.value = 1 / Math.max(1, w / h / (FM.a + 0.3));
        u.coin.value = coin;
        u.uSort.value.set(f.sort * d, f.bas * d);
        u.trou.value = rond;
        met(pF, po, 96);
      }
      const [pl, kp] = planDe(tv);
      lignesPlan.forEach((e, i) => {
        const j = i === pl && so < 0.05,
          q = j ? Math.round((kp / PLANS[i]) * 250) / 250 : 0;
        if (e._j !== j) {
          e._j = j;
          e.classList.toggle("joue", j);
        }
        if (e._k !== q) {
          e._k = q;
          e.style.setProperty("--k", q);
        }
      });
      if (rond > 0) {
        // l'affiche arrive par un rond qui s'ouvre dans le film
        const u = P2.u,
          vite = so < 0.985,
          dessin = AF[vite ? 1 : 0],
          { k: kV, c: cV, t: tV } = dessin,
          q = finesse.fine > 1.75 ? dessin.fin : dessin.q,
          cw = Math.min(kV.width, w * q),
          ch = Math.min(kV.height, h * q);
        u.m.value = tV;
        u.h.value = kV.height;
        cV.setTransform(1, 0, 0, 1, 0, 0);
        cV.fillStyle = OR;
        cV.fillRect(0, 0, kV.width, kV.height);
        cV.scale(q, q);
        const j = lisse((so - 0.3) / 0.36),
          mm = fin.texte === FIN,
          mx = mixe(12, zone.x + MG, j),
          my = mixe(10, zone.y + MG, j);
        affiche(cV, fin.texte, {
          x: mx,
          y: my,
          L: Math.max(40, w - 2 * mx),
          H: Math.max(40, h - my - mixe(10, H + MG - zone.y - zone.H, j)),
          mur: mm ? 0.62 : 0,
          loupe: mm ? 2.6 : 0.9,
          foyer: fin.foyer,
          ecart: Math.max(5, W * 0.0085),
          vite,
        });
        tV.needsUpdate = true;
        u.uv4.value.set(cw / kV.width, ch / kV.height, cw / kV.width / 2, 1 - ch / kV.height / 2);
        u.asp.value = w / h;
        u.coin.value = coin;
        P2.r = so > 0.7 ? fin.flou : 0;
        met(P2, po, 95);
      }
    }

    // ----- les textes, un à la fois
    for (const n in VU) on(n, s >= VU[n][0] && s < VU[n][1]);
    for (const a of $$(".haut nav a")) {
      const v = VU[{ idees: "idees", ambassadeurs: "equipe", outils: "outils", videos: "videos" }[a.hash.slice(1)]],
        la = s >= v[0] - 0.1 && s < v[1];
      if (a._la !== la) {
        a._la = la;
        la ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      }
    }

    // ----- le rendu : le mur net pour les lettres, le mur flou pour les yeux, la lueur de tout ce qui brille, puis le nom
    const nom = vol < 0.82,
      tous = [...mur, ...fils, ...gens, P2];
    cam.position.set(cx * 0.05 * (1 - so), cy * 0.035 * (1 - so), 0);
    cam.updateMatrixWorld();
    if (nom) {
      // dans les lettres, les photos se touchent : jamais de trou gris
      const plat = (v, asp, coin, k) => {
          for (const o of v) {
            o.u.r.value = 0;
            o.u.asp.value = asp;
            o.u.coin.value = coin;
            o.p.scale.multiplyScalar(k);
          }
        },
        v = [...mur, ...fils];
      plat(v, 0.5834, 0, 1.05);
      for (const o of gens) o.u.r.value = 0;
      rendu.setRenderTarget(net);
      rendu.clear();
      rendu.render(sc, cam);
      plat(v, 0.5625, 0.045, 1 / 1.05);
    }
    for (const o of tous) o.u.r.value = net0(Math.max(o.r ?? 0, 0.045 * lisse(attente[o.k] ?? 0)));
    rendu.setRenderTarget(vue);
    rendu.clear();
    rendu.render(sc, cam);
    lueur(vue);
    U.uT.value = T;
    const sombre = 1 - lisse(seg(s, [0.1, 0.8])),
      kb = lisse(seg(s, [0.55, 1.05]));
    U.uBas.value.set(mixe(BB[0], BB[2], kb), mixe(BB[1], BB[3], kb));
    U.uVo.value.set(
      tel ? 0.25 * sombre : 0.74 * sombre,
      tel ? Math.max(0.9 * sombre, kb * (1 - lisse(ecl * 6))) : 0.35 * sombre,
      (tel ? 0.68 : 0.62) * sombre,
    );
    U.uG.value = 1.5;
    U.uOp.value = 1 - lisse((vol - 0.35) / 0.35);
    if (nom) {
      const app = lisse(vol / 0.5),
        z = Math.max(0.03, Z0 * (1 - Math.pow(vol / 0.82, 1.3))),
        ez = parPx(z),
        x = mixe(repos.x + repos.d * sortie((T - 0.12) / 1.2), FC.x, app),
        y = mixe(repos.y, FC.y, app),
        am = 0.03 * (1 - app);
      camV.position.set(oX - (x - W / 2) * ez + cx * am, oY + (y - H / 2) * ez + cy * am * 0.6, z);
      camV.updateMatrixWorld();
      // le nom à plat se gonfle en verre, lettre après lettre
      lettres.forEach((l) => {
        const { n } = l.userData,
          c = ressort(T - 0.12 - n * 0.045, 0.62, 7),
          tr = ((1 - app) * 0.9 + 0.1) * borne(c);
        l.scale.z = 0.04 + 0.96 * c;
        l.rotation.set((-cy * 0.2 + Math.sin(T * 0.7 + n * 0.55) * 0.07) * tr, (cx * 0.34 + Math.sin(T * 0.55 + n * 0.42) * 0.13) * tr, 0);
      });
      U.uP.value.set(camV.position.x + souris.x * z * TAN * (W / H), camV.position.y + souris.y * z * TAN, souris.v * 0.5 * (1 - app));
      rendu.setRenderTarget(dos);
      rendu.clear();
      verre.overrideMaterial = matDos;
      rendu.render(verre, camV);
      verre.overrideMaterial = null;
    }
    rendu.setRenderTarget(null);
    rendu.clear();
    passe(qTout, null);
    if (nom && nomV) {
      rendu.setRenderTarget(nomV);
      rendu.clear();
      rendu.render(verre, camV);
      passe(qNom, null);
    } else if (nom) {
      rendu.clearDepth();
      rendu.render(verre, camV);
    }
    if (!montre) {
      montre = true;
      requestAnimationFrame(() => racine.classList.add("pret"));
    }
  }
  function avanceVideo(dt, now, pose) {
    // la première fois, le nombre de cœurs bouge tout seul pendant leur plan : on comprend que le code pilote l'image
    const [pl, k] = planDe(tv),
      e = $('[data-k="coeurs"]');
    if (pose && !essai && pl === 2) essai = 1;
    if (essai === 1) {
      const q = k / 1.7,
        v = pl === 2 && q < 1;
      e.classList.toggle("pris", v);
      inscrire(e, v ? 40 + 75 * Math.sin(q * Math.PI) : 40);
      film.regle(valeurs());
      if (!v) essai = 2;
    }
    tv += dt * reglages.rythme;
    if (tenu >= 0) {
      if (now - touchee > 1900) tenu = -1;
      else tv = Math.min(tv, debutPlan(tenu) + TIENT[tenu]);
    }
    if (tv >= DUREE_FILM) tv %= DUREE_FILM;
  }
  // ---------- les liens : le bouton de l'arrivée fait défiler, les autres passent par le flou
  let minuteur = 0;
  const voile = $("#voile"),
    bascule = (agit) => {
      clearTimeout(minuteur);
      voile.classList.add("la");
      minuteur = setTimeout(() => {
        saut = performance.now() + 200;
        agit();
        minuteur = setTimeout(() => voile.classList.remove("la"), 50);
      }, 210);
    };
  const mene = (n) => {
    const v = ANCRES[n];
    if (n === "idees" && s < 0.6) return glisser(v, 1800);
    course++;
    enCourse = false;
    bascule(() => {
      scrollTo({ top: voyage.offsetTop + v * UH, behavior: "instant" });
      s = v;
    });
  };

  // ---------- l'échauffement : la carte graphique prépare tout ce qui servira plus bas pendant que l'arrivée à plat est déjà là. Sans ça, chaque écran se figeait un instant la première fois
  await echauffe();
  avant = performance.now();
  requestAnimationFrame(image);
  aller = mene;
  if (demande) mene(demande);
  async function echauffe() {
    const tic = () => new Promise((r) => setTimeout(r));
    rendu.debug.checkShaderErrors = PAS_A_PAS;
    // les programmes, compilés tous à la fois et sans bloquer la page
    const os = new THREE.Scene();
    os.add(new THREE.Mesh(lettres[0].geometry, matDos));
    const qs = new THREE.Scene();
    qs.add(qLueur.clone(), qTout.clone());
    if (qNom) qs.add(qNom.clone());
    const prets = Promise.all([
      rendu.compileAsync(sc, cam),
      rendu.compileAsync(verre, camV),
      rendu.compileAsync(os, camV),
      rendu.compileAsync(qs, ortho),
      tab.programmes(camT),
      film.programmes(),
    ]);
    // les petits dessins, chacun une fois
    dessineBulle(bul.c, FIL[0][1], 760, 320);
    surimpression(surv.c, { prog: 0.5, aime: 0.4 });
    for (const [t, fini, k] of [
      [-1, false, 0.3],
      [1.2, false, 1],
      [1.2, true, 1],
    ]) {
      tournage(gens[0].f.c, { nom: gens[0].nom, teinte: gens[0].teinte, t, fini, k });
      gens[0].f.t.needsUpdate = true;
      rendu.initTexture(gens[0].f.t);
    }
    recap(pan.c, 2.4, RC.L, RC.H, { compact: RC.c });
    for (const o of AF) {
      affiche(o.c, FIN, {
        x: zone.x,
        y: zone.y,
        L: zone.L,
        H: zone.H,
        mur: 0.62,
        loupe: 2.6,
        foyer: 0.4,
        ecart: Math.max(5, W * 0.0085),
        vite: o === AF[1],
      });
      o.t.needsUpdate = true;
    }
    P2.u.m.value = AF[0].t;
    for (const o of [bul, surv, pan]) o.t.needsUpdate = true;
    // les images, envoyées une à une
    let t0 = performance.now();
    for (const t of [...Object.values(tex), ...AF.map((o) => o.t), bul.t, surv.t, etiq.t, pan.t, ...gens.map((o) => o.f.t)]) {
      rendu.initTexture(t);
      if (performance.now() - t0 > 14) {
        await tic();
        t0 = performance.now();
      }
    }
    await prets;
    await effets;
    // une première fois à blanc : chaque objet est dessiné, hors de vue
    camT.updateMatrixWorld();
    const px = Math.min(1280, FM.h * finesse.fine * plusFin());
    tab.image(camT, poseA(TB.pench.x, TB.pench.y, TB.pench.h, ...PENCHE), 1.7, {
      plat: 1,
      w: RT.pw,
      h: RT.ph,
    });
    await tic();
    for (const t of [1.6, PLANS[0] + 2.6, PLANS[0] + PLANS[1] + 0.8]) {
      film.image(t, { a: FM.a, px, dt: 0.016, vie: t });
      await tic();
    }
    for (const p of sc.children) p.visible = true;
    rendu.setRenderTarget(vue);
    rendu.clear();
    rendu.render(sc, cam);
    rendu.setRenderTarget(net);
    rendu.clear();
    rendu.setRenderTarget(null);
    const gl = rendu.getContext(),
      f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let i = 0; i < 400; i++) {
      const e = gl.clientWaitSync(f, 0, 0);
      if (e === gl.ALREADY_SIGNALED || e === gl.CONDITION_SATISFIED) break;
      await new Promise((r) => setTimeout(r, 4));
    }
    gl.deleteSync(f);
  }
}
