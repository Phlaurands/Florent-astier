import { THREE } from "./trois.js";
import { borne, couvre, lisse, mixe, ressort } from "./outils.js";
import { MG_P, OR, SEMAINE, caseXY, planning } from "./ecrans.js";
import { atelier, formePave } from "./objets.js";

// ---------- le planning en vraie 3D : la nuit, un rideau de lumière relève les vidéos ; chacune monte selon ses vues ; au matin, celle qui perce dépasse tout
export const MONTE = [
    [18, 34, 72],
    [84, 62, 96],
    [96, 70, 92],
    [88, 78],
    [58, 92, 66],
    [40, 64, 44],
  ],
  PERCE = 345,
  EPAIS = 26; // hauteur de chaque vidéo postée, ligne par ligne, dans les unités du planning
export const RELEVE = [0.5, 1.95],
  ENVOL = 2.1; // le relevé (début, fin), puis la vidéo qui perce, en secondes

export function fabriqueTableau(rendu, tactile, { gens, imgs, photos, gagne }) {
  const A = atelier(rendu, { taille: tactile ? 768 : 1536, champ: 3.3, prises: tactile ? 14 : 28 }),
    { sc, U, objet } = A,
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    Co = (x) => new THREE.Color(x),
    pave = formePave(8, 4),
    g = new THREE.Group();
  sc.add(g);
  let P,
    tex,
    kF,
    barres,
    liste,
    vu = -1,
    tN;
  const n3 = V(0, 0, 0),
    or = Co(OR);
  // le plateau : un verre sombre, avec le planning imprimé dessus
  const plateau = objet(
    pave,
    "pave",
    { uBase: Co("#0c0e15"), uBri: 0.17, uFace: null },
    {
      frag: `float F=face(); vec4 i=texture2D(uFace,vU)*F; vec3 k=lin(b)*(1.-i.a)+lin(i.rgb/max(i.a,.001))*i.a; vec3 c=eclaire(k,N,V,uBri,o)+lin(i.rgb/max(i.a,.001))*i.a*uImp*(.35+.65*o)+rideau(vP)*(.35+i.a)+tube(vP,N)*(.05+k); c=c*mix(vec3(.72,.86,1.16),vec3(1.),i.a)+(1.-F)*vec3(.011,.013,.02); gl_FragColor=vec4(ecran(c),1.);`,
    },
  );
  g.add(plateau);
  // le rideau : une lame de lumière debout sur le plateau
  const lame = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      uniforms: { a: { value: 0 }, c: { value: or } },
      vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 v; uniform float a; uniform vec3 c; void main(){ float k=pow(1.-v.y,2.6)*.42+exp(-v.y*26.)*.7; k*=smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x); gl_FragColor=vec4(mix(c,vec3(1.,.8,.62),exp(-v.y*30.))*k*a,0.); }`,
    }),
  );
  lame.rotation.x = Math.PI / 2;
  lame.frustumCulled = false;
  g.add(lame);

  function monter(plan) {
    // refait quand la mise en page change
    P = plan;
    liste = [];
    SEMAINE.forEach((l, i) => {
      let n = 0,
        q = 0;
      [...l].forEach((e, j) => {
        if (e === "x" || e === "b") {
          const [x, y] = caseXY(P, i, j);
          liste.push({
            i,
            j,
            x: x - P.L / 2,
            y: P.H / 2 - y,
            h: MONTE[i][q++],
            b: e === "b",
            img: e === "x" ? imgs()[i][n++] : photos()[i],
            v: 0,
            _v: 0,
          });
        }
      });
    });
    const N = liste.length,
      k = document.createElement("canvas"),
      w = 184,
      h = Math.round((w * P.ch) / P.cw);
    k.width = w * 5;
    k.height = h * 4;
    const c = k.getContext("2d"),
      asp = P.cw / P.ch;
    liste.forEach((o, q) => {
      const x = (q % 5) * w,
        y = Math.floor(q / 5) * h,
        im = o.img;
      if (!im) return;
      if (o.b) {
        const iw = im.width * 0.965,
          ih = (im.height * 0.965 * 0.5625) / asp,
          cy = 1 - mixe(0.5, 0.66, borne((asp - 0.5625) / 0.45));
        c.drawImage(im, (im.width - iw) / 2, im.height * cy - ih / 2, iw, ih, x, y, w, h);
      } else {
        c.save();
        c.beginPath();
        c.rect(x, y, w, h);
        c.clip();
        couvre(c, im, x, y, w, h);
        c.restore();
      }
    });
    tN?.dispose();
    tN = new THREE.CanvasTexture(k);
    tN.anisotropy = 4;
    tN.minFilter = THREE.LinearMipmapLinearFilter;
    if (!barres) {
      const f = formePave(8, 4);
      f.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4));
      f.setAttribute("iC", new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4));
      barres = objet(
        f,
        "barre",
        { uCase: V(P.cw, P.ch, EPAIS / 2 - 7), uFace: tN, uBri: 0.9 },
        {
          n: N,
          frag: `float F=face(); vec3 t=lin(texture2D(uFace,vU).rgb)*(.8+.2*o)*mix(1.,mix(.12,1.,vC.a),uNuit2)+rideau(vP)*.6, k=lin(vC.rgb)*mix(.05,1.,smoothstep(0.,1.05,vZ)), c=mix(eclaire(k,N,V,uBri,o)*mix(1.,mix(.25,1.,vC.a),uNuit2)+k*vC.a*.28*vZ+rideau(vP)+tube(vP,N)*(k+.03),t,F); gl_FragColor=vec4(ecran(c),1.);`.replaceAll(
            "uNuit2",
            "uImp",
          ),
        },
      );
      g.add(barres);
      liste.forEach((o, q) => {
        const t = Co(o.b && o.i === gagne ? OR : gens[o.i][2]);
        f.attributes.iC.setXYZW(q, t.r, t.g, t.b, 0);
      });
    }
    barres.material.uniforms.uCase.value.set(P.cw, P.ch, EPAIS / 2 - 7);
    barres.material.uniforms.uFace.value = tN;
    plateau.material.uniforms.dim.value.set(P.L, P.H, EPAIS);
    plateau.material.uniforms.ray.value.set(46, 6);
    lame.scale.set(P.L, 300, 1);
    kF = document.createElement("canvas");
    const r = 1.5;
    kF.width = P.L * r;
    kF.height = P.H * r;
    kF.getContext("2d").scale(r, r);
    tex?.dispose();
    tex = new THREE.CanvasTexture(kF);
    tex.premultiplyAlpha = true;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    plateau.material.uniforms.uFace.value = tex;
    vu = -1;
  }
  const quand = (y) => RELEVE[0] + ((P.H / 2 - y) / P.H) * (RELEVE[1] - RELEVE[0]) - 0.02; // l'instant où le rideau passe sur une ligne
  // la hauteur d'une vidéo à l'instant t. plat : 0 quand le planning doit redevenir plat
  const haut = (o, t, plat) => {
    const d = t - quand(o.y),
      v = o.h * ressort(d * 1.05, 0.5, 11);
    return Math.max(0, (o.b && o.i === gagne ? v + (PERCE - o.h) * ressort((t - ENVOL) * 0.95, 0.55, 9) : v) * plat);
  };
  const star = () => liste.find((o) => o.b && o.i === gagne);
  // pose : où est le planning ; t : depuis que les vidéos sont rangées ; plat : 1 en place, 0 à plat ; sans : les vidéos de jeudi volent encore au-dessus
  function image(cam, pose, t, { plat = 1, sans = false, jour = 1, w, h, sansStar = false } = {}) {
    if (A.rt.width !== w || A.rt.height !== h) A.rt.setSize(w, h);
    const e = pose.S / (P.H + 2 * MG_P);
    g.position.copy(pose.P);
    g.quaternion.copy(pose.Q);
    g.scale.setScalar(e);
    g.updateMatrixWorld();
    const u = borne((t - RELEVE[0]) / (RELEVE[1] - RELEVE[0])),
      nuit = lisse((t - 0.1) / 0.45) * plat,
      matin = lisse((t - RELEVE[1] + 0.35) / 0.95),
      n = P.noms ? Math.min(3, Math.floor(u * 3.4)) : 3; // sans les noms des plateformes, rien ne se coche : le planning n'est dessiné qu'une fois
    if (vu !== n) {
      vu = n;
      const c = kF.getContext("2d");
      c.clearRect(0, 0, P.L, P.H);
      planning(c, P, { gens, coches: n });
      tex.needsUpdate = true;
    }
    // la lumière : le plein jour, puis la nuit bleue, puis le soleil du matin, bas et chaud, qui monte
    const N = nuit * (1 - matin),
      k = 1 - 0.86 * N;
    U.uCle.value.setRGB(mixe(1.1, 0.28, N) + 0.18 * matin * plat, mixe(1.05, 0.36, N), mixe(1, 0.62, N) - 0.1 * matin * plat);
    U.uCiel.value.setRGB(0.5 * k, 0.52 * k, 0.6 * k + 0.05);
    U.uSol.value.setRGB(0.1, 0.1, 0.14);
    U.uDir.value.set(mixe(-0.5, -0.86, nuit * (1 - 0.55 * matin)), mixe(0.62, 0.42, N), mixe(0.62, 0.36, N)).normalize();
    plateau.material.uniforms.uImp.value = mixe(0.62, 0.3, N);
    barres.material.uniforms.uImp.value = nuit;
    const A1 = barres.geometry.attributes.iA,
      C1 = barres.geometry.attributes.iC;
    liste.forEach((o, q) => {
      const cache = (sans && o.b) || (sansStar && o.b && o.i === gagne);
      A1.setXYZW(q, o.x, o.y, cache ? -1 : haut(o, t, plat) + 8, q);
      C1.setW(q, Math.max(lisse((t - quand(o.y)) / 0.35), 1 - plat));
    });
    A1.needsUpdate = C1.needsUpdate = true;
    // le rideau du relevé
    const y = P.H / 2 + 30 - u * (P.H + 60),
      ap = u > 0 && u < 1 ? Math.min(1, u * 9, (1 - u) * 9) * plat : 0;
    lame.visible = ap > 0;
    lame.position.set(0, y, EPAIS / 2 + 150);
    lame.material.uniforms.a.value = ap;
    n3.set(0, 1, 0).transformDirection(g.matrixWorld);
    const O = V(0, y, 0).applyMatrix4(g.matrixWorld);
    U.uBal.value.set(n3.x, n3.y, n3.z, n3.dot(O));
    U.uBalC.value.set(1.5 * ap, 0.5 * ap, 0.2 * ap, 9 * e);
    {
      const S = star(),
        z = haut(S, t, plat),
        f = borne((z - S.h) / (PERCE - S.h), 0, 1.15);
      U.uTube0.value.set(S.x, S.y, EPAIS / 2).applyMatrix4(g.matrixWorld);
      U.uTube1.value.set(S.x, S.y, EPAIS / 2 + z).applyMatrix4(g.matrixWorld);
      U.uTubeC.value.set(1.9 * f, 0.55 * f, 0.16 * f);
    }
    A.rendre(cam, pose.P);
  }
  return {
    monter,
    image,
    haut,
    star,
    programmes: A.programmes,
    rt: A.rt,
    U,
    get P() {
      return P;
    },
  };
}

// Où poser un objet incliné pour que tout ce qu'il montre tienne dans un rectangle de l'écran [gauche, haut, droite, bas]
export function cadrerObjet(poseA, ecranDe, points, r, rx, ry, rz) {
  let x = (r[0] + r[2]) / 2,
    y = (r[1] + r[3]) / 2,
    h = r[3] - r[1];
  for (let k = 0; k < 9; k++) {
    const po = poseA(x, y, h, rx, ry, rz);
    let a = 1e9,
      b = -1e9,
      c = 1e9,
      d = -1e9;
    for (const p of points) {
      const [X, Y] = ecranDe(po, p);
      a = Math.min(a, X);
      b = Math.max(b, X);
      c = Math.min(c, Y);
      d = Math.max(d, Y);
    }
    h *= Math.min((r[2] - r[0]) / (b - a), (r[3] - r[1]) / (d - c));
    x += (r[0] + r[2] - a - b) / 2;
    y += (r[1] + r[3] - c - d) / 2;
  }
  return { x, y, h };
}
