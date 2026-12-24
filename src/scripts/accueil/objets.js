import { THREE } from "./trois.js";

// ---------- des objets en vraie 3D, avec leur lumière de studio et leur ombre portée. Tout est calculé ici, rien n'est chargé.

// Un pavé aux bords ronds. Ses dimensions arrivent dans le shader : la même forme sert pour un téléphone, une bulle ou une barre
export function formePave(q = 9, b = 5) {
  const D = [],
    B = [],
    I = [],
    tour = 4 * (q + 1),
    S = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ];
  const anneau = (f, c) => {
    for (let k = 0; k < 4; k++)
      for (let i = 0; i <= q; i++) {
        const a = ((k + i / q) * Math.PI) / 2;
        D.push(Math.cos(a), Math.sin(a), ...S[k]);
        B.push(Math.sin(f), Math.cos(f), c);
      }
  };
  for (let j = 0; j <= b; j++) anneau(((j / b) * Math.PI) / 2, 1);
  for (let j = b; j >= 0; j--) anneau(((j / b) * Math.PI) / 2, -1);
  for (let r = 0; r < 2 * b + 1; r++)
    for (let i = 0; i < tour; i++) {
      const a = r * tour + i,
        c = r * tour + ((i + 1) % tour);
      I.push(a, a + tour, c, c, a + tour, c + tour);
    }
  const n = D.length / 4;
  D.push(0, 0, 0, 0, 0, 0, 0, 0);
  B.push(0, 1, 1, 0, 1, -1);
  const der = (2 * b + 1) * tour;
  for (let i = 0; i < tour; i++) {
    const c = (i + 1) % tour;
    I.push(n, i, c, n + 1, der + c, der + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((n + 2) * 3), 3));
  g.setAttribute("aD", new THREE.Float32BufferAttribute(D, 4));
  g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 3));
  g.setIndex(I);
  return g;
}

// Une forme gonflée comme un ballon : la hauteur est la solution d'une membrane sous pression, donc sans arête. contour = [x, y, x, y, ...]
export function bouffi(contour, ep, res = 84, fin) {
  // fin : le même contour, en plus de points, pour un bord parfaitement lisse
  const n = contour.length / 2;
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (let i = 0; i < n; i++) {
    x0 = Math.min(x0, contour[2 * i]);
    x1 = Math.max(x1, contour[2 * i]);
    y0 = Math.min(y0, contour[2 * i + 1]);
    y1 = Math.max(y1, contour[2 * i + 1]);
  }
  const h = Math.max(x1 - x0, y1 - y0) / res,
    nx = Math.ceil((x1 - x0) / h) + 4,
    ny = Math.ceil((y1 - y0) / h) + 4,
    ox = x0 - 1.5 * h,
    oy = y0 - 1.5 * h,
    N = nx * ny,
    D = new Float32Array(N),
    GX = new Float32Array(N),
    GY = new Float32Array(N),
    u = new Float32Array(N);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = ox + i * h,
        y = oy + j * h;
      let m = 1e9,
        qx = 0,
        qy = 0,
        dedans = false;
      for (let s = 0; s < n; s++) {
        const e = (s + 1) % n,
          ax = contour[2 * s],
          ay = contour[2 * s + 1],
          bx = contour[2 * e],
          by = contour[2 * e + 1],
          ux = bx - ax,
          uy = by - ay,
          k = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy + 1e-12))),
          dx = x - ax - ux * k,
          dy = y - ay - uy * k,
          d = dx * dx + dy * dy;
        if (d < m) {
          m = d;
          qx = dx;
          qy = dy;
        }
        if (ay > y !== by > y && x < (ux * (y - ay)) / uy + ax) dedans = !dedans;
      }
      const k = j * nx + i,
        d = Math.sqrt(m) + 1e-9,
        sg = dedans ? 1 : -1;
      D[k] = d * sg;
      GX[k] = (qx / d) * sg;
      GY[k] = (qy / d) * sg;
    }
  // la membrane : à côté du bord, on tient compte de la vraie distance au contour, pas de la grille
  const cel = [],
    T = new Map();
  for (let j = 1; j < ny - 1; j++)
    for (let i = 1; i < nx - 1; i++) {
      const k = j * nx + i;
      if (D[k] <= 0) continue;
      const t = [k - 1, k + 1, k - nx, k + nx].map((v) => (D[v] > 0 ? 1 : Math.max(0.05, D[k] / (D[k] - D[v])))),
        [a, b, c, d] = t;
      cel.push([
        k,
        D[k - 1] > 0 ? 2 / (a * (a + b)) : 0,
        D[k + 1] > 0 ? 2 / (b * (a + b)) : 0,
        D[k - nx] > 0 ? 2 / (c * (c + d)) : 0,
        D[k + nx] > 0 ? 2 / (d * (c + d)) : 0,
        2 / (a * b) + 2 / (c * d),
      ]);
      T.set(k, t);
    }
  for (let it = 0; it < 220; it++)
    for (const [k, a, b, c, d, e] of cel) u[k] += 1.88 * ((a * u[k - 1] + b * u[k + 1] + c * u[k - nx] + d * u[k + nx] + 1) / e - u[k]);
  let mx = 0;
  for (const v of u) mx = Math.max(mx, v);
  const K = (ep * ep) / mx,
    pos = [],
    nor = [],
    idx = [],
    vu = new Map(),
    cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  const pt = (x, y, v, gx, gy) => {
    const z = Math.sqrt(Math.max(0, K * v));
    let a = -K * gx,
      b = -K * gy,
      c = 2 * z;
    const l = Math.hypot(a, b, c) || 1;
    a /= l;
    b /= l;
    c /= l;
    pos.push(x - cx, y - cy, z, x - cx, y - cy, -z);
    nor.push(a, b, c, a, b, -c);
    return pos.length / 3 - 2;
  };
  const pente = (k, d, q) => {
    const t = T.get(k);
    if (!t) return 0;
    const a = t[q],
      b = t[q + 1],
      v = u[k],
      g = a < 1 ? 0 : u[k - d],
      e = b < 1 ? 0 : u[k + d];
    return (((e - v) * a) / b + ((v - g) * b) / a) / ((a + b) * h);
  };
  const noeud = (i, j) => {
      const k = j * nx + i;
      if (!vu.has(k)) vu.set(k, pt(ox + i * h, oy + j * h, u[k], pente(k, 1, 0), pente(k, nx, 2)));
      return vu.get(k);
    },
    L0 = fin ? 1.5 * h : 0;
  const arete = (i, j, i2, j2) => {
    const a = j * nx + i,
      b = j2 * nx + i2,
      c = a < b ? a + "_" + b : b + "_" + a;
    if (!vu.has(c)) {
      const t = (D[a] - L0) / (D[a] - D[b]),
        k = D[a] > L0 ? a : b;
      vu.set(
        c,
        fin
          ? pt(
              ox + (i + (i2 - i) * t) * h,
              oy + (j + (j2 - j) * t) * h,
              u[a] + (u[b] - u[a]) * t,
              pente(a, 1, 0) * (1 - t) + pente(b, 1, 0) * t,
              pente(a, nx, 2) * (1 - t) + pente(b, nx, 2) * t,
            )
          : pt(ox + (i + (i2 - i) * t) * h, oy + (j + (j2 - j) * t) * h, 0, GX[k], GY[k]),
      );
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
        v = co.map(([a, b]) => D[b * nx + a] > L0);
      if (!v.some(Boolean)) continue;
      const p = [];
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4;
        if (v[e]) p.push(noeud(...co[e]));
        if (v[e] !== v[f]) p.push(arete(...co[e], ...co[f]));
      }
      for (let e = 1; e < p.length - 1; e++) idx.push(p[0], p[e], p[e + 1], p[0] + 1, p[e + 1] + 1, p[e] + 1);
    }
  const lire = (x, y) => {
    const a = (x - ox) / h,
      b = (y - oy) / h,
      i = Math.floor(a),
      j = Math.floor(b);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return 0;
    const s = a - i,
      t = b - j,
      k = j * nx + i;
    return (u[k] * (1 - s) + u[k + 1] * s) * (1 - t) + (u[k + nx] * (1 - s) + u[k + nx + 1] * s) * t;
  };
  if (fin) {
    const N = fin.length / 2,
      R = 8,
      dl = 2.3 * h;
    let aire = 0;
    for (let i = 0; i < N; i++) {
      const e = (i + 1) % N;
      aire += fin[2 * i] * fin[2 * e + 1] - fin[2 * e] * fin[2 * i + 1];
    }
    const sg = Math.sign(aire),
      A = [];
    for (let i = 0; i < N; i++) {
      const a = (i + N - 1) % N,
        b = (i + 1) % N;
      let tx = fin[2 * b] - fin[2 * a],
        ty = fin[2 * b + 1] - fin[2 * a + 1];
      const l = Math.hypot(tx, ty) || 1,
        qx = (-ty / l) * sg,
        qy = (tx / l) * sg,
        x = fin[2 * i],
        y = fin[2 * i + 1],
        va = (d) => lire(x + qx * d, y + qy * d),
        v = va(dl),
        vp = (va(dl + 0.5 * h) - va(dl - 0.5 * h)) / h,
        m = (vp * dl - v) / (dl * dl),
        n0 = (2 * v) / dl - vp,
        l1 = [];
      for (let j = 0; j <= R; j++) {
        const d = dl * (j / R) ** 2,
          g = n0 + 2 * m * d;
        l1.push(pt(x + qx * d, y + qy * d, (n0 + m * d) * d, qx * g, qy * g));
      }
      A.push(l1);
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < R; j++) {
        let [a, b] = [A[i], A[(i + 1) % N]];
        if (sg < 0) [a, b] = [b, a];
        idx.push(a[j], b[j], b[j + 1], a[j], b[j + 1], a[j + 1], a[j] + 1, b[j + 1] + 1, b[j] + 1, a[j] + 1, a[j + 1] + 1, b[j + 1] + 1);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  // la hauteur de la surface à un endroit donné, pour y poser quelque chose
  g.haut = (x, y) => Math.sqrt(Math.max(0, K * lire(x + cx, y + cy)));
  g.centre = [cx, cy];
  return g;
}
// Un tracé SVG simple (M, C, Z) en contour, ramené à une hauteur de 1
export function contourSvg(d, ech, mx, my, n = 14) {
  const v = d.match(/-?[\d.]+/g).map(Number),
    o = [];
  let x = v[0],
    y = v[1];
  for (let i = 2; i < v.length; i += 6) {
    const [a, b, c, e, f, g] = v.slice(i, i + 6);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        s = 1 - t;
      o.push(
        (s ** 3 * x + 3 * s * s * t * a + 3 * s * t * t * c + t ** 3 * f - mx) * ech,
        -(s ** 3 * y + 3 * s * s * t * b + 3 * s * t * t * e + t ** 3 * g - my) * ech,
      );
    }
    x = f;
    y = g;
  }
  return o;
}

// Le studio : une lumière principale avec son ombre, deux boîtes à lumière qui se reflètent, et la couleur du décor qui remonte sur les objets
export const STUDIO = `
  uniform sampler2D uOmb; uniform mat4 uLum; uniform vec3 uDir,uCle,uCiel,uSol; uniform float uLarge,uPrises; uniform vec4 uBal,uBalC; uniform vec3 uTube0,uTube1,uTubeC;
  float grain(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  float prises(vec2 c, float z, float r, float g){ float s=0.; for(int i=0;i<48;i++){ float k=float(i)+.5; if(k>uPrises) break; s+=step(z,texture2D(uOmb,c+vec2(cos(k*2.39996323+g),sin(k*2.39996323+g))*sqrt(k/uPrises)*r).r); } return s/uPrises; }
  vec3 lieu(vec3 P, vec3 N){ return (uLum*vec4(P+N*.014,1.)).xyz*.5+.5; }
  float hors(vec3 c){ return max(step(c.x,.002)+step(.998,c.x),step(c.y,.002)+step(.998,c.y)); }
  // sur un objet : une ombre douce, toujours la même. Sur le décor : nette là où l'objet touche, floue là où il est loin
  float ombre(vec3 P, vec3 N){ vec3 c=lieu(P,N); return hors(c)>0. ? 1. : prises(c.xy,c.z-.0022,.0085,grain(gl_FragCoord.xy)*6.2831853); }
  float ombreDecor(vec3 P, vec3 N){ vec3 c=lieu(P,N); if(hors(c)>0.) return 1.; float g=grain(gl_FragCoord.xy)*6.2831853, m=0., n=0.; for(int i=0;i<18;i++){ float k=float(i)+.5, d=texture2D(uOmb,c.xy+vec2(cos(k*2.39996323+g),sin(k*2.39996323+g))*sqrt(k/18.)*uLarge).r, v=smoothstep(c.z-.0014,c.z-.004,d); m+=d*v; n+=v; } if(n<.01) return 1.; return prises(c.xy,c.z-.0014,clamp((c.z-m/n)*.9,.0018,uLarge),g); }
  vec3 reflet(vec3 r){ float h=smoothstep(.42,.72,r.y)*smoothstep(1.,.55,abs(r.x+.1)), g=smoothstep(.2,.07,abs(r.x+.74))*smoothstep(.8,.5,abs(r.y-.06)), d=smoothstep(.1,.03,abs(r.x-.86))*smoothstep(.8,.3,abs(r.y)); return mix(uSol*.8,uCiel*.55,smoothstep(-.6,.6,r.y))+uCle*(h*1.5+g*1.15+d*.5); }
  vec3 rideau(vec3 P){ float d=dot(P,uBal.xyz)-uBal.w; return uBalC.rgb*(exp(-pow(d/uBalC.a,2.))*1.5+step(0.,d)*exp(-d/(uBalC.a*11.))*.2); }
  // une barre allumée éclaire ce qu'il y a autour d'elle
  vec3 tube(vec3 P, vec3 N){ vec3 D=uTube1-uTube0, l=uTube0+D*clamp(dot(P-uTube0,D)/max(dot(D,D),1e-6),0.,1.)-P; float d=dot(l,l); return uTubeC*max(dot(N,l)/sqrt(d+1e-6)*.8+.2,0.)/(1.+d*14.); }
  float face(){ float w=fwidth(vF)*.75+1e-4; return smoothstep(.5-w,.5+w,vF); }
  vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
  vec3 ecran(vec3 c){ c=mix(c,.85+.15*(1.-exp(-(c-.85)/.15)),step(.85,c)); return pow(max(c,0.),vec3(.4545)); }
  vec3 eclaire(vec3 b, vec3 N, vec3 V, float br, float o){ float nl=clamp((dot(N,uDir)+.22)/1.22,0.,1.), f=.04+.96*pow(1.-max(dot(N,V),0.),5.); vec3 a=mix(uSol,uCiel,N.y*.42+.58)*(.82+.18*max(N.z,0.)); return b*(uCle*nl*nl*(3.-2.*nl)*o+a*(.62+.38*o))+reflet(reflect(-V,N))*f*br+uCle*pow(max(dot(reflect(-V,N),uDir),0.),140.)*br*.5*o; }`;
export const CORPS = {
  pave: [
    "attribute vec4 aD; attribute vec3 aB; uniform vec3 dim; uniform vec2 ray;",
    "vec2 dm=dim.xy*.5; float r=min(ray.x,min(dm.x,dm.y)), b=min(ray.y,min(r,dim.z*.5)); vec3 p=vec3(aD.zw*(dm-r)+aD.xy*(r-b+b*aB.x),aB.z*(dim.z*.5-b+b*aB.y)), n=vec3(aD.xy*aB.x,aB.z*aB.y); vec2 u=p.xy/dim.xy+.5; float f=step(.99,aB.y*step(0.,aB.z));",
  ],
  forme: ["", "vec3 p=position, n=normal; vec2 u=vec2(0.); float f=0.;"],
  barre: [
    "attribute vec4 aD,iA,iC; attribute vec3 aB; uniform vec3 uCase; varying vec4 vC; varying float vZ;",
    "vec2 dm=uCase.xy*.5; float H=max(iA.z,1.5), r=18., b=min(5.,H*.5); vec3 p=vec3(aD.zw*(dm-r)+aD.xy*(r-b+b*aB.x),aB.z*(H*.5-b+b*aB.y)), n=vec3(aD.xy*aB.x,aB.z*aB.y); vec2 u=p.xy/uCase.xy+.5; float f=step(.99,aB.y*step(0.,aB.z)); vZ=(p.z+H*.5)/max(H,70.); p=(p+vec3(iA.xy,uCase.z+H*.5))*step(0.,iA.z); u=(vec2(mod(iA.w,5.),3.-floor(iA.w/5.))+mix(vec2(.012),vec2(.988),u))/vec2(5.,4.); vC=iC;",
  ],
  essaim: [
    "attribute vec3 aC; varying vec3 vC;",
    "vec3 p=(instanceMatrix*vec4(position,1.)).xyz, n=normalize(mat3(instanceMatrix)*normal); vec2 u=vec2(0.); float f=0.; vC=aC;",
  ],
};
export function atelier(rendu, { taille = 1024, champ = 3, prises = 36 } = {}) {
  const sc = new THREE.Scene(),
    oeil = new THREE.OrthographicCamera(-champ, champ, champ, -champ, 0.1, 14),
    prof = new THREE.WebGLRenderTarget(taille, taille, {
      depthTexture: new THREE.DepthTexture(taille, taille, THREE.UnsignedIntType),
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
    });
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }),
    U = {
      uOmb: { value: prof.depthTexture },
      uLum: { value: new THREE.Matrix4() },
      uDir: { value: new THREE.Vector3(-0.4, 0.62, 0.68).normalize() },
      uCle: { value: new THREE.Color(1.02, 1, 0.97) },
      uCiel: { value: new THREE.Color(0.6, 0.62, 0.68) },
      uSol: { value: new THREE.Color(0.3, 0.3, 0.34) },
      uLarge: { value: 0.03 },
      uPrises: { value: prises },
      uBal: { value: new THREE.Vector4(0, 0, 1, 99) },
      uBalC: { value: new THREE.Vector4(0, 0, 0, 1) },
      uTube0: { value: new THREE.Vector3() },
      uTube1: { value: new THREE.Vector3(0, 0, 1) },
      uTubeC: { value: new THREE.Vector3() },
    },
    porte = [],
    sans = [];
  const VERT = ([t, c], fin = "") =>
    `${t} centroid varying vec3 vN,vP; varying vec2 vU; varying float vF; void main(){ ${c} vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=(vec4(normalMatrix*n,0.)*viewMatrix).xyz; vU=u; vF=f; gl_Position=projectionMatrix*viewMatrix*w; ${fin} }`;
  // un objet : sa forme, sa couleur, et ce qui est imprimé sur sa face
  const objet = (g, genre, u = {}, { ombre = true, frag, n } = {}) => {
    const un = {
      ...U,
      uBase: { value: new THREE.Color(1, 1, 1) },
      uBri: { value: 1 },
      uFace: { value: null },
      uImp: { value: 0 },
      uNoir: { value: 0 },
      uPlat: { value: 0 },
      uRec: { value: 1 },
      dim: { value: new THREE.Vector3(1, 1, 0.1) },
      ray: { value: new THREE.Vector2(0.1, 0.03) },
    };
    for (const k in u) un[k] = u[k]?.value !== undefined ? u[k] : { value: u[k] };
    const m = new THREE.ShaderMaterial({
      uniforms: un,
      vertexShader: VERT(CORPS[genre]),
      fragmentShader: `centroid varying vec3 vN,vP; varying vec2 vU; varying float vF; uniform vec3 uBase; uniform float uBri,uImp,uNoir,uPlat,uRec; uniform sampler2D uFace; ${genre === "essaim" ? "varying vec3 vC;" : genre === "barre" ? "varying vec4 vC; varying float vZ;" : ""} ${STUDIO} void main(){ vec3 N=normalize(vN), V=normalize(cameraPosition-vP), b=${{ essaim: "vC", barre: "vC.rgb" }[genre] ?? "uBase"}; float o=mix(1.,ombre(vP,N),uRec); ${frag ?? "vec4 i=texture2D(uFace,vU)*face()*step(.001,uImp); vec3 c=eclaire(lin(b)*(1.-i.a),N,V,uBri,o)+lin(i.rgb/max(i.a,.001))*i.a*uImp*(.84+.16*o); gl_FragColor=vec4(mix(ecran(c),uBase,uPlat)*(1.-uNoir),1.);"} }`,
    });
    const p = n ? new THREE.InstancedMesh(g, m, n) : new THREE.Mesh(g, m);
    p.frustumCulled = false;
    if (ombre)
      porte.push({
        p,
        m,
        o: new THREE.ShaderMaterial({
          uniforms: un,
          vertexShader: VERT(CORPS[genre]),
          fragmentShader: "void main(){ gl_FragColor=vec4(1.); }",
          colorWrite: false,
        }),
      });
    else sans.push(p);
    sc.add(p);
    return p;
  };
  // le décor : invisible, il ne garde que l'ombre
  const decor = (v = 0.42) => {
    const u = { ...U, uFort: { value: v } },
      p = new THREE.Mesh(
        new THREE.PlaneGeometry(40, 40),
        new THREE.ShaderMaterial({
          uniforms: u,
          transparent: true,
          depthWrite: false,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          vertexShader: VERT(CORPS.forme),
          fragmentShader: `centroid varying vec3 vN,vP; varying vec2 vU; varying float vF; uniform float uFort; ${STUDIO} void main(){ gl_FragColor=vec4(0.,0.,0.,uFort*(1.-ombreDecor(vP,normalize(vN)))); }`,
        }),
      );
    p.renderOrder = -10;
    p.frustumCulled = false;
    sans.push(p);
    sc.add(p);
    return p;
  };
  const vers = new THREE.Vector3();
  function rendre(cam, centre = vers.set(0, 0, 0)) {
    oeil.position.copy(U.uDir.value).multiplyScalar(7).add(centre);
    oeil.up.set(0, Math.abs(U.uDir.value.y) > 0.95 ? 0 : 1, Math.abs(U.uDir.value.y) > 0.95 ? 1 : 0);
    oeil.lookAt(centre);
    oeil.updateMatrixWorld();
    U.uLum.value.multiplyMatrices(oeil.projectionMatrix, oeil.matrixWorldInverse);
    const caches = sans.filter((p) => p.visible);
    for (const p of caches) p.visible = false;
    for (const q of porte) q.p.material = q.o;
    rendu.setRenderTarget(prof);
    rendu.clear();
    rendu.render(sc, oeil);
    for (const q of porte) q.p.material = q.m;
    for (const p of caches) p.visible = true;
    rendu.setRenderTarget(rt);
    rendu.clear();
    rendu.render(sc, cam);
  }
  // les programmes de la carte graphique, préparés d'avance : ceux des objets, puis ceux de leur ombre
  const programmes = (cam) => {
    const l = [rendu.compileAsync(sc, cam)];
    for (const q of porte) q.p.material = q.o;
    l.push(rendu.compileAsync(sc, oeil));
    for (const q of porte) q.p.material = q.m;
    return Promise.all(l);
  };
  return { sc, U, rt, objet, decor, rendre, oeil, programmes };
}
