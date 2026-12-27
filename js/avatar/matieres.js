// Les matières : fourrure, laine, plumes, écailles, cuir de reptile, peau mouillée, métal brossé, tissu…
// Tout est calculé au démarrage, sans image à télécharger. Une matière se pose en trois dimensions,
// donc sans couture : le motif traverse le cou et les épaules sans s'interrompre.
import { THREE } from './outils.js';

const { floor, min, max, abs, sqrt, sin, PI } = Math;
const hache = (a, b = 0, c = 0) => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - floor(s); };
const lisse = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const memo = new Map(), une = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

// Bruit en volume. R : brins de poil, G : grandes taches douces, B : mèches
export const grain = () => une('grain', () => {
  const N = 48, C = 12, t = N / C, D = new Uint8Array(N * N * N * 4), pts = [];
  for (let k = 0; k < C; k++) for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) pts.push([hache(i, j, k), hache(i + 40, j, k), hache(i, j + 40, k), 0.55 + 0.45 * hache(i, j, k + 40)]);
  const val = (x, y, z, P) => { const n = N / P, X = x / n, Y = y / n, Z = z / n, i = floor(X), j = floor(Y), k = floor(Z), a = lisse(X - i), b = lisse(Y - j), c = lisse(Z - k), h = (q, r, s) => hache(mod(i + q, P) + P * 7, mod(j + r, P), mod(k + s, P)), l = (u, v, w) => u + (v - u) * w; return l(l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b), l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b), c); };
  for (let z = 0, q = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, q += 4) {
    const i = floor(x / t), j = floor(y / t), k = floor(z / t); let v = 0;
    for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = pts[mod(i + a, C) + C * (mod(j + b, C) + C * mod(k + c, C))], d = sqrt((x / t - i - a - p[0]) ** 2 + (y / t - j - b - p[1]) ** 2 + (z / t - k - c - p[2]) ** 2); v = max(v, p[3] * (1 - d / 0.78)); }
    D[q] = 255 * v; D[q + 1] = 255 * (0.6 * val(x, y, z, 3) + 0.4 * val(x, y, z, 6)); D[q + 2] = 255 * val(x, y, z, 8); D[q + 3] = 255;
  }
  const T = new THREE.Data3DTexture(D, N, N, N); T.wrapS = T.wrapT = T.wrapR = THREE.RepeatWrapping; T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.generateMipmaps = true; T.unpackAlignment = 1; T.needsUpdate = true; return T;
});

// Motif carrelable. RG : pente du relief, B : ombre propre, A : hasard propre à chaque plume ou écaille
const carreau = (h, pente = 1, N = 256) => {
  const V = new Float32Array(N * N), D = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = h((x + 0.5) / N, (y + 0.5) / N); V[y * N + x] = r[0]; D[(y * N + x) * 4 + 2] = 255 * min(1, max(0, r[1])); D[(y * N + x) * 4 + 3] = 255 * r[2]; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = (y * N + x) * 4, a = (V[y * N + mod(x + 1, N)] - V[y * N + mod(x - 1, N)]) * pente, b = (V[mod(y + 1, N) * N + x] - V[mod(y - 1, N) * N + x]) * pente; D[q] = 255 * min(1, max(0, 0.5 + a)); D[q + 1] = 255 * min(1, max(0, 0.5 + b)); }
  const T = new THREE.DataTexture(D, N, N); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.needsUpdate = true; return T;
};
// Rangées qui se chevauchent comme des tuiles : plumes (longues, barbées) ou écailles (rondes)
const tuiles = (R, C, long, large, dedans) => (u, v) => {
  for (let k = 1; k >= -1; k--) { // la rangée du dessus recouvre celle du dessous
    const r = floor(v * R) + 1 + k, y0 = r, t = (y0 - v * R) / long; if (t < 0 || t > 1) continue;
    const dec = mod(r, 2) * 0.5, c = floor(u * C - dec + 0.5), x = (u * C - dec - c) / (0.5 * large), bout = sqrt(max(0, 1 - max(0, (t - 0.45) / 0.55) ** 2)); if (abs(x) > bout) continue;
    const id = hache(mod(c, C) + 3, mod(r, R) + 9), bord = 1 - abs(x) / max(0.05, bout); return dedans(x, t, min(1, bord * 3), id, k);
  }
  return [0, 0.35, 0.5];
};
const cellules = (C, u, v) => { const x = u * C, y = v * C, i = floor(x), j = floor(y); let a = 9, b = 9, id = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const m = mod(i + p, C), n = mod(j + q, C), d = Math.hypot(i + p + 0.15 + 0.7 * hache(m, n) - x, j + q + 0.15 + 0.7 * hache(m + 50, n) - y); if (d < a) { b = a; a = d; id = hache(m, n + 77); } else if (d < b) b = d; } return [a, b, id]; };
const bruit2 = (u, v, P, Q = P) => { const x = u * P, y = v * Q, i = floor(x), j = floor(y), a = lisse(x - i), b = lisse(y - j), h = (p, q) => hache(mod(i + p, P) + 13, mod(j + q, Q) + P); return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b; };
const MOTIFS = {
  plumes: () => carreau(tuiles(6, 6, 1.75, 1.1, (x, t, b, id) => { const barbe = 0.5 + 0.5 * sin((abs(x) * 1.6 + t * 2.4) * 26), tige = max(0, 1 - abs(x) * 14); return [0.55 * t + 0.25 * b + 0.05 * barbe + 0.1 * tige, 0.52 + 0.4 * t - 0.22 * (1 - b) - 0.08 * barbe + 0.12 * tige, id]; }), 5),
  ecailles: () => carreau(tuiles(6, 6, 1.55, 1.12, (x, t, b, id) => [0.6 * t + 0.3 * b * (1 - 0.4 * x * x), 0.45 + 0.5 * t - 0.25 * (1 - b), id]), 5),
  galets: () => carreau((u, v) => { const [a, b, id] = cellules(9, u, v), e = lisse((b - a) / 0.3), [a2, b2] = cellules(26, u, v); return [0.85 * e + 0.12 * lisse((b2 - a2) / 0.4), 0.5 + 0.45 * e, id]; }, 4),
  brosse: () => carreau((u, v) => { const l = 0.6 * bruit2(u, v, 3, 128) + 0.4 * bruit2(u, v, 9, 64), r = bruit2(u, v, 5); return [l * 0.4, 0.62 + 0.3 * l, r]; }, 2),
  grain: () => carreau((u, v) => { const n = 0.5 * bruit2(u, v, 8) + 0.3 * bruit2(u, v, 24) + 0.2 * bruit2(u, v, 64); return [n, 0.55 + 0.4 * n, bruit2(u, v, 5)]; }, 3),
  tricot: () => carreau((u, v) => { const x = mod(u * 12, 1), y = mod(v * 14 + abs(x - 0.5) * 1.1, 1), m = max(0, 1 - ((x < 0.5 ? x - 0.25 : x - 0.75) / 0.25) ** 2) * max(0, 1 - ((y - 0.5) / 0.55) ** 2); return [m, 0.45 + 0.5 * m, hache(floor(u * 12), floor(v * 14))]; }, 4),
  toile: () => carreau((u, v) => { const a = sin(u * PI * 96), b = sin(v * PI * 96), d = sin((u + v) * PI * 64); return [0.5 + 0.2 * a * b + 0.2 * d, 0.72 + 0.12 * d + 0.08 * bruit2(u, v, 40), bruit2(u, v, 12)]; }, 2),
};
export const motif = (n) => une('m' + n, MOTIFS[n]);

// poil : longueur (0 = pas de fourrure) ; brin : écart entre les brins ; f : motifs par unité ; relief, ombre, varie : force du motif
export const MATIERES = {
  fourrure: { poil: 0.055, brin: 0.026, rug: 1, bord: 0.5, varie: 0.16, couche: 0.5 },
  soie: { poil: 0.12, brin: 0.034, rug: 0.8, bord: 0.5, varie: 0.12, couche: 1.6 },
  soyeux: { motif: 'brosse', f: 1.1, relief: 0.9, ombre: 0.5, rug: 0.5, bord: 0.5, varie: 0.1, brille: 0.3 },
  granule: { motif: 'galets', f: 2.3, relief: 0.75, ombre: 0.42, rug: 0.45, bord: 0.35, varie: 0.18, brille: 0.35 },
  os: { motif: 'grain', f: 1.1, relief: 0.6, ombre: 0.4, rug: 0.5, bord: 0.3, varie: 0.14, brille: 0.32 },
  velours: { poil: 0.03, brin: 0.02, rug: 1, bord: 0.55, varie: 0.1, couche: 0.35 },
  laine: { poil: 0.12, brin: 0.042, rug: 1, bord: 0.4, varie: 0.2, couche: 1.3 },
  plumes: { motif: 'plumes', f: 1.7, relief: 1.6, ombre: 0.75, rug: 0.72, bord: 0.35, varie: 0.18, brille: 0.15 },
  ecailles: { motif: 'ecailles', f: 1.9, relief: 1.2, ombre: 0.65, rug: 0.3, bord: 0.4, varie: 0.16, brille: 0.8, irise: 0.3 },
  cuir: { motif: 'galets', f: 1.25, relief: 1.35, ombre: 0.6, rug: 0.58, bord: 0.28, varie: 0.22, brille: 0.25 },
  mouille: { motif: 'grain', f: 0.8, relief: 0.18, ombre: 0.12, rug: 0.2, bord: 0.5, varie: 0.14, brille: 1 },
  metal: { motif: 'brosse', f: 0.9, relief: 0.35, ombre: 0.35, rug: 0.34, bord: 0.12, varie: 0.06, metal: 0.72, brille: 0.35 },
  peau: { motif: 'grain', f: 1.2, relief: 0.12, ombre: 0.08, rug: 0.55, bord: 0.32, varie: 0.07, brille: 0.32 },
  cheveux: { motif: 'brosse', f: 0.8, relief: 1, ombre: 0.55, rug: 0.5, bord: 0.5, varie: 0.16, brille: 0.28 },
  crepu: { motif: 'galets', f: 3.4, relief: 1.2, ombre: 0.65, rug: 0.9, bord: 0.4, varie: 0.18 },
  pate: { motif: 'grain', f: 1.4, relief: 0.8, ombre: 0.35, rug: 0.62, bord: 0.3, varie: 0.2, brille: 0.2 },
  feuille: { motif: 'grain', f: 1.1, relief: 0.4, ombre: 0.25, rug: 0.5, bord: 0.4, varie: 0.22, brille: 0.35 },
  nuage: { poil: 0.12, brin: 0.075, rug: 1, bord: 0.55, varie: 0.12, couche: 0.4 },
  voile: { motif: 'toile', f: 0.8, relief: 0.2, ombre: 0.12, rug: 0.7, bord: 0.6, varie: 0.1 },
  tricot: { motif: 'tricot', f: 1.5, relief: 1.1, ombre: 0.6, rug: 0.95, bord: 0.3, varie: 0.08 },
  toile: { motif: 'toile', f: 1.2, relief: 0.5, ombre: 0.4, rug: 0.9, bord: 0.18, varie: 0.12 },
  blouson: { motif: 'grain', f: 1.5, relief: 0.55, ombre: 0.4, rug: 0.36, bord: 0.4, varie: 0.14, brille: 0.65 },
  vernis: { motif: 'grain', f: 0.9, relief: 0.1, ombre: 0.05, rug: 0.22, bord: 0.35, varie: 0.05, brille: 1 },
};

const VERT_TETE = /* glsl */ `
varying vec3 vBind; varying vec3 vBN; varying vec2 vPeint; varying float vPoil; varying float vCouche;
#ifdef CHAIR
  attribute vec2 aPeint; attribute float aPoil; uniform vec4 uChapeau;
#endif
#ifdef COUCHES
  attribute float aCouche; uniform float uPoil;
#endif
#ifdef HABIT
  attribute vec2 aHabit; varying vec2 vHabit; // distance à l'ourlet, position le long du bras ou de la jambe
#endif`;
const VERT_POSE = /* glsl */ `#include <begin_vertex>
  vBind = position; vBN = normal; vPeint = vec2(0.0); vPoil = 1.0; vCouche = 0.0;
  #ifdef CHAIR
    vPeint = aPeint; vPoil = aPoil * (1.0 - aPeint.x * smoothstep(uChapeau.x, uChapeau.x + 0.05, position.y)) * (1.0 - max(aPeint.x, aPeint.y) * smoothstep(uChapeau.z, uChapeau.z + 0.03, position.y) * (1.0 - smoothstep(uChapeau.w - 0.03, uChapeau.w, position.y)));
  #endif
  #ifdef HABIT
    vHabit = aHabit;
  #endif
  #ifdef COUCHES
    vCouche = aCouche; transformed += normalize(normal + vec3(0.0, -0.45 * aCouche, 0.0)) * uPoil * vPoil * aCouche;
  #endif`;
const FRAG_TETE = /* glsl */ `
varying vec3 vBind; varying vec3 vBN; varying vec2 vPeint; varying float vPoil; varying float vCouche;
uniform highp sampler3D uGrain; uniform vec4 uS; uniform vec4 uS2;   // uS : brins/unité, varie, bord, irisé ; uS2 : motif/unité, relief, ombre, inclinaison
#ifdef MOTIF
  uniform sampler2D uMotif;
  vec4 carreau(out vec3 g) { vec3 n = normalize(vBN), w = pow(abs(n), vec3(5.0)); w.y *= 0.5; w /= w.x + w.y + w.z; vec3 q = vBind * uS2.x;
    vec4 a = texture2D(uMotif, q.xy), b = texture2D(uMotif, q.zy), c = texture2D(uMotif, q.xz);
    g = vec3(a.r - 0.5, a.g - 0.5, 0.0) * w.z + vec3(0.0, b.g - 0.5, b.r - 0.5) * w.x + vec3(c.r - 0.5, 0.0, c.g - 0.5) * w.y; return a * w.z + b * w.x + c * w.y; }
#endif
#ifdef CHAIR
  uniform sampler2D uToileT; uniform sampler2D uToileC; uniform vec4 uVT; uniform vec4 uVC; uniform vec3 uOT; uniform vec3 uOC;
  vec3 toile(sampler2D t, vec3 q, vec4 V) { // V : profondeur, hauteur, rondeurs m et n
    float th = atan(sign(q.z) * pow(abs(q.z) / V.x, V.w * 0.5), sign(q.x) * pow(abs(q.x), V.w * 0.5)), h = clamp(2.0 * q.y / V.y - 1.0, -1.0, 1.0);
    return texture2D(t, vec2(fract((4.712389 - th) / 6.2831853), (asin(clamp(sign(h) * pow(abs(h), V.z * 0.5), -1.0, 1.0)) + 1.5707963) / 3.1415927)).rgb; }
#endif
#ifdef HABIT
  varying vec2 vHabit; uniform vec4 uOurlet; uniform vec4 uCouture; uniform vec3 uRaies; uniform vec3 uRaieC;
  #ifdef IMPRIME
    uniform sampler2D uImprime; uniform float uImpF;
  #endif
#endif`;
const FRAG_COULEUR = /* glsl */ `#include <color_fragment>
  #ifdef CHAIR
    if (vPeint.x > 0.002) diffuseColor.rgb += vPeint.x * diffuse * toile(uToileT, vBind - uOT, uVT);
    if (vPeint.y > 0.002) diffuseColor.rgb += vPeint.y * diffuse * toile(uToileC, vBind - uOC, uVC);
  #endif
  #ifdef HABIT
    #ifdef IMPRIME
      { vec3 n = pow(abs(normalize(vBN)), vec3(12.0)); n /= n.x + n.y + n.z; vec3 q = vBind * uImpF; diffuseColor.rgb = texture2D(uImprime, q.xy).rgb * n.z + texture2D(uImprime, q.zy).rgb * n.x + texture2D(uImprime, q.xz).rgb * n.y; }
    #endif
    if (uRaies.x > 0.0) { float q = vHabit.y * uRaies.x + uRaies.z, a = fwidth(q); q = fract(q); diffuseColor.rgb = mix(diffuseColor.rgb, uRaieC, smoothstep(0.0, a, q) * (1.0 - smoothstep(uRaies.y, uRaies.y + a, q)) * (1.0 - vPeint.y - vPeint.x)); }
    if (uCouture.w > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, uCouture.rgb, (1.0 - smoothstep(0.004, 0.0075, abs(vHabit.x - uCouture.w))) * step(0.35, fract((vBind.x - vBind.z + vBind.y * 1.4) * 21.0)));
    diffuseColor.rgb = mix(uOurlet.rgb, diffuseColor.rgb, smoothstep(uOurlet.w, uOurlet.w + 0.006, vHabit.x));
  #endif
  float tache = texture(uGrain, vBind * 0.62).g - 0.5; float vif = 1.0;
  #ifdef POILU
    vec3 qB = (vBind + vec3(0.0, uS2.w * vCouche, 0.0)) * uS.x; float meche = texture(uGrain, qB * 0.31).b, brin = texture(uGrain, qB).r * (0.62 + 0.62 * meche);
    #ifdef COUCHES
      if (vPoil < 0.04 || brin < vCouche * 0.92) discard;
    #endif
    vif = mix(1.0, mix(0.7, 1.1, vCouche) + 0.12 * (meche - 0.5), min(1.0, vPoil * 1.4));
  #endif
  #ifdef MOTIF
    vec3 pente; vec4 car = carreau(pente); vif = 1.0 + uS2.z * (car.b - 0.8); diffuseColor.rgb *= 1.0 + uS.y * 0.9 * (car.a - 0.5);
  #endif
  diffuseColor.rgb *= vif * (1.0 + uS.y * 1.6 * tache);`;
const FRAG_NORMALE = /* glsl */ `#include <normal_fragment_maps>
  #ifdef MOTIF
    { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1) * faceDirection;
      vec2 dH = vec2(dot(pente, dFdx(vBind)), dot(pente, dFdy(vBind))) * uS2.y; normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2)); }
  #endif`;
const FRAG_BORD = /* glsl */ `
  { float bord = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.4);
    outgoingLight += (diffuseColor.rgb * 0.95 + vec3(0.07, 0.075, 0.09)) * bord * uS.z;
    #ifdef IRISE
      outgoingLight += uS.w * diffuseColor.rgb * (0.5 + 0.5 * cos(6.28 * (bord * 1.6 + vBind.y * 0.7 + vec3(0.0, 0.33, 0.67)))) * (0.25 + bord);
    #endif
  }
  #include <opaque_fragment>`;

// Équipe une matière three.js. chair : la peau unique (dessins de la tête et du tronc, longueur du poil) ; couches : le poil qui dépasse
export function draper(m, nom, { chair = null, couches = false, fin = true, habit = null } = {}) {
  const S = MATIERES[nom], u = {
    uGrain: { value: grain() }, uS: { value: new THREE.Vector4(1 / (12 * (S.brin || 0.03) * (fin ? 1 : 1.45)), S.varie || 0, S.bord || 0, S.irise || 0) }, uS2: { value: new THREE.Vector4(S.f || 1, (S.relief || 0) * 0.1, S.ombre || 0, (S.poil || 0) * (S.couche || 0)) },
  };
  if (S.motif) u.uMotif = { value: motif(S.motif) };
  if (couches) u.uPoil = { value: S.poil };
  if (chair) Object.assign(u, chair); if (habit) Object.assign(u, habit);
  m.defines = { ...m.defines, ...(chair ? { CHAIR: 1 } : {}), ...(couches ? { COUCHES: 1 } : {}), ...(habit ? { HABIT: 1 } : {}), ...(habit?.uImprime ? { IMPRIME: 1 } : {}), ...(S.poil ? { POILU: 1 } : {}), ...(S.motif ? { MOTIF: 1 } : {}), ...(S.irise ? { IRISE: 1 } : {}) };
  m.userData.surface = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_TETE).replace('#include <begin_vertex>', VERT_POSE);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_TETE).replace('#include <color_fragment>', FRAG_COULEUR).replace('#include <normal_fragment_maps>', FRAG_NORMALE).replace('#include <opaque_fragment>', FRAG_BORD);
  };
  m.userData.vinyle = false; m.userData.cle = 'drap'; return m;
}
// La matière three.js qui convient : rugosité, vernis, métal
export function nouvelle(nom, hd, o = {}) {
  const S = MATIERES[nom], b = { vertexColors: true, roughness: S.rug, metalness: S.metal || 0, ...o };
  return hd && S.brille > 0.3 ? new THREE.MeshPhysicalMaterial({ ...b, clearcoat: S.brille * 0.8, clearcoatRoughness: 0.18 }) : new THREE.MeshStandardMaterial(b);
}
