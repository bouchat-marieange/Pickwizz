// Les pions : des pièces de jeu tournées, taillées ou moulées, sans visage ni membres. Même mode d'emploi que Perso (scène, vitrine et portraits ne voient pas la différence),
// mais tout est posé : une pièce se soulève, glisse, pivote et se repose. Elle ne s'écrase pas, ne crie pas et n'éclate pas en étoiles.
import { THREE, detail, finesse } from './outils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { grain } from './matieres.js';
import { valider } from './catalogue.js';
import { CARACTERES } from './caractere.js';
import { FINITIONS, finition } from '../packs/finitions.js';

const { PI, sin, cos, min, max, hypot, exp } = Math, TAU = PI * 2;

// ================= l'établi =================
// Un profil : [rayon, hauteur, arrondi du coin]…, de bas en haut. La pièce se tourne ensuite comme sur un tour à bois.
function adoucir(L) {
  const P = []; L.forEach(([x, y, r = 0], i) => {
    const a = L[i - 1], b = L[i + 1]; if (!r || !a || !b) return P.push([x, y]); const u = [a[0] - x, a[1] - y], v = [b[0] - x, b[1] - y], lu = hypot(...u) || 1, lv = hypot(...v) || 1, q = min(r, lu * 0.5, lv * 0.5), A = [x + (u[0] / lu) * q, y + (u[1] / lu) * q], B = [x + (v[0] / lv) * q, y + (v[1] / lv) * q];
    for (let k = 0; k <= 5; k++) { const t = k / 5, s = 1 - t; P.push([s * s * A[0] + 2 * s * t * x + t * t * B[0], s * s * A[1] + 2 * s * t * y + t * t * B[1]]); }
  }); return P;
}
export const arc = (cx, cy, R, a0, a1, n = 18, k = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * PI) / 180; return [max(0, cx + cos(a) * R), cy + sin(a) * R * k]; });
export const courbe = (L, n = 14) => new THREE.SplineCurve(L.map((p) => new THREE.Vector2(...p))).getPoints(n).map((v) => [v.x, v.y]);
export const tour = (L, n = 72) => new THREE.LatheGeometry(adoucir(L).map(([x, y]) => new THREE.Vector2(max(0.0001, x), y)), detail(n, 14));
// Le même profil sur peu de côtés, à arêtes vives : gemmes, pyramides, obélisques
export const facettes = (L, n, a = 0) => { const g = new THREE.LatheGeometry(L.map(([x, y]) => new THREE.Vector2(max(0.0001, x), y)), n).toNonIndexed(); g.rotateY(a); g.computeVertexNormals(); return g; };
export const forme = (L, trous = []) => { const s = new THREE.Shape(L.map((p) => new THREE.Vector2(...p))); s.holes = trous; return s; };
export const extruder = (s, e, b = 0.03, n = 24) => { const g = new THREE.ExtrudeGeometry(s, { depth: max(0.001, e - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: detail(5, 2), curveSegments: detail(n, 6) }); g.translate(0, 0, -e / 2 + b); return g; };
export const place = (g, { p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) => { const x = g.clone(); x.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); return x; };
export const socle = (r = 0.42, h = 0.1, d = 0.05) => [[0, 0], [r, 0, 0.025], [r, h * 0.62, 0.03], [r - d, h, 0.03]]; // un pied discret, commun à toute la collection
// Réunit les morceaux d'une pièce en un seul volume : la veine du bois ou du marbre la traverse sans couture
function souder(L) { const M = [L].flat().map((g) => { const x = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(x.attributes)) if (!['position', 'normal'].includes(a)) x.deleteAttribute(a); return x; }), g = M.length > 1 ? mergeGeometries(M) : M[0]; g.computeBoundingBox(); return g; }

const FINESSE = [1, 0.62, 0.36], taillees = new Map();
function tailler(id, faire, niveau) { const k = `${id}.${niveau}`; if (!taillees.has(k)) { const g = finesse(FINESSE[niveau], () => souder(faire())); g.userData.partage = true; taillees.set(k, g); } return taillees.get(k); }

// ================= les matières =================
// Calculées dans la masse, en trois dimensions, à partir du même bruit que les pelages : aucune image à télécharger, aucune couture.
const TETE = /* glsl */ `varying vec3 vP; uniform highp sampler3D uGrain; uniform vec3 uA; uniform vec3 uB; uniform vec4 uQ; uniform float uReflet; vec4 gr(vec3 p) { return texture(uGrain, p); }`;
const COULEUR = {
  bois: /* glsl */ `{ vec3 q = vP; q.xz = mat2(0.8, -0.6, 0.6, 0.8) * q.xz; float w = gr(vec3(q.x * 0.45, q.y * 0.15, q.z * 0.45) + 0.2).g;
    float r = length(vec2(q.x + uQ.x * q.y + 0.85, q.z * 0.8 + 0.3)) * 8.5 + w * 2.4, a = fract(r), cerne = smoothstep(0.0, 0.74, a) * (1.0 - smoothstep(0.88, 1.0, a));
    float fibre = gr(vec3(q.x * 3.3, q.y * 0.2, q.z * 3.3)).b, pore = smoothstep(0.62, 0.95, gr(vec3(q.x * 4.6, q.y * 0.3, q.z * 4.6)).r);
    diffuseColor.rgb = max(vec3(0.0), mix(uA, uB, clamp(cerne * 0.6 + (fibre - 0.5) * 0.5, 0.0, 1.0)) * (1.0 - 0.2 * pore)); }`,
  marbre: /* glsl */ `{ float n = gr(vP * 0.24).g, m = gr(vP * 0.55 + 0.3).g, c = gr(vP * 1.3).b - 0.5, v = 1.0 - abs(sin((vP.x * 1.3 + vP.y * 1.9 + vP.z * 0.9) * 2.7 + (n - 0.5) * 8.0 + (m - 0.5) * 2.2 + c * 0.4)), f = 1.0 - abs(sin((vP.y * 1.5 - vP.x * 1.7 + vP.z) * 3.4 + (m - 0.5) * 5.0 + c * 0.5));
    diffuseColor.rgb = mix(uA, uB, clamp(pow(v, uQ.y) * uQ.x + pow(f, 26.0) * uQ.x * 0.45 * smoothstep(0.3, 0.55, n), 0.0, 1.0)) * (0.92 + 0.18 * n); }`,
  granit: /* glsl */ `{ float g1 = gr(vP * uQ.y).r, g2 = gr(vP * uQ.y * 1.7 + 0.4).b, g3 = gr(vP * uQ.y * 0.63 + 0.7).r; diffuseColor.rgb = mix(uA, uB, smoothstep(0.5, 0.78, g1) * uQ.x); diffuseColor.rgb = mix(diffuseColor.rgb, uA * 1.55 + 0.04, smoothstep(0.62, 0.86, g3) * 0.6 * uQ.x) * (0.88 + 0.24 * g2); }`,
  strates: /* glsl */ `{ float n = gr(vP * vec3(0.5, 0.3, 0.5)).g, m = gr(vP * vec3(1.2, 2.4, 1.2) + 0.2).b, s = 0.5 + 0.5 * sin((vP.y + 0.16 * vP.x) * 13.0 + (n - 0.5) * 9.0), t = 0.5 + 0.5 * sin((vP.y + 0.16 * vP.x) * 41.0 + (m - 0.5) * 5.0);
    diffuseColor.rgb = mix(uA, uB, clamp(s * 0.55 + t * 0.2 + (m - 0.5) * 0.3, 0.0, 1.0) * uQ.x); diffuseColor.rgb *= 1.0 - uQ.y * smoothstep(0.7, 0.92, gr(vP * vec3(1.5, 3.4, 1.5)).r); }`,
  lapis: /* glsl */ `{ float n = gr(vP * 0.7).g, m = gr(vP * 1.6 + 0.3).b; diffuseColor.rgb = uA * (0.72 + 0.6 * gr(vP * 0.45).g + 0.16 * (m - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, uB, smoothstep(0.86, 0.93, gr(vP * 1.35).r) * smoothstep(0.5, 0.62, m)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.66, 0.78), 0.32 * pow(1.0 - abs(sin(vP.y * 2.4 + vP.x * 1.6 + (gr(vP * 0.3).g - 0.5) * 6.0)), 18.0)); }`,
};
// Le brossé suit le tour de la pièce, comme après un passage à l'abrasif
const BROSSE = /* glsl */ `float brosse = gr(vec3(0.13, vP.y * 7.0, 0.4)).b * 0.55 + gr(vec3(0.7, vP.y * 19.0, 0.2)).r * 0.45; roughnessFactor = clamp(roughnessFactor + (brosse - 0.5) * uQ.x, 0.05, 1.0);`;
// Le verre : au lieu de redessiner la scène derrière lui (trop lourd pour cent joueurs), il montre la lumière du studio réfractée et teintée par son épaisseur
const VERRE = /* glsl */ `
  #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
  { vec3 V = normalize(vViewPosition); float f = clamp(dot(normal, V), 0.0, 1.0); vec3 R1 = transformDirectionByInverseViewMatrix(refract(-V, normal, 0.66), viewMatrix), R2 = transformDirectionByInverseViewMatrix(refract(-V, normalize(normal + 0.35 * vec3(normal.y, -normal.x, 0.0)), 0.72), viewMatrix);
    vec3 L = mix(textureLod(envMap, envMapRotation * R1, roughnessToMip(uQ.x)).rgb, textureLod(envMap, envMapRotation * R2, roughnessToMip(uQ.x)).rgb, 0.35) * uQ.y; float epais = mix(0.32, 1.35, smoothstep(0.0, 0.95, f));
    vec3 teinte = mix(pow(max(uB, vec3(0.02)), vec3(epais * 0.8)), pow(max(uA, vec3(0.01)), vec3(epais * 1.2)), 0.84); float bord = pow(1.0 - f, 3.0);
    outgoingLight = outgoingLight * uQ.w + L * teinte + uB * bord * 0.22 + uA * 0.05; diffuseColor.a = clamp(mix(uQ.z, 1.0, bord), 0.0, 1.0); }
  #endif
  #include <opaque_fragment>`;
const PIERRES = { carrare: ['marbre', 0.85, 6], marquina: ['marbre', 0.95, 22], guatemala: ['marbre', 0.62, 9], jade: ['marbre', 0.5, 2.6], bleue: ['granit', 0.5, 2.6], granit: ['granit', 1, 1.9], travertin: ['strates', 0.8, 0.35], onyx: ['strates', 0.9, 0], lapis: ['lapis', 1, 0] };
const REGLAGES = {
  laque: () => ({ o: { roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.26 }, reflet: 1.1 }),
  bois: () => ({ o: { roughness: 0.5, clearcoat: 0.28, clearcoatRoughness: 0.34 }, couleur: 'bois', q: [0.2, 0, 0, 0], reflet: 1 }),
  verre: (F) => ({ o: { roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true }, verre: true, q: [0.06, F.clair ? 1.15 : 2.2, F.clair ? 0.42 : 0.86, 0.9], reflet: 1.5 }),
  depoli: () => ({ o: { roughness: 0.42, clearcoat: 0.2, clearcoatRoughness: 0.4, transparent: true }, verre: true, q: [0.62, 1.25, 0.88, 0.5], reflet: 1 }),
  metal: () => ({ o: { roughness: 0.3, metalness: 1 }, brosse: true, q: [0.24, 0, 0, 0], reflet: 1.9 }),
  precieux: () => ({ o: { roughness: 0.13, metalness: 1 }, reflet: 2.1 }),
  pierre: (F) => { const [couleur, x, y] = PIERRES[F.id.split('-')[1]] || PIERRES[F.comme] || PIERRES.carrare; return { o: { roughness: couleur === 'strates' ? 0.42 : 0.26, clearcoat: 0.35, clearcoatRoughness: 0.16 }, couleur, q: [x, y, 0, 0], reflet: 1.2 }; },
};
const matieres = new Map();
// ech : échelle des veines. Au-dessus de 0, la matière se pose dans l'espace de la salle : un mur de plusieurs blocs garde une veine continue.
// F peut aussi être une finition sur mesure : { id, m, a, b, o : réglages three.js, q : réglages du motif, reflet }
export function matiere(F, hd = true, ech = 0, neuve = false) {
  const k = `${F.id}.${hd}.${ech}`; if (matieres.has(k) && !neuve) return matieres.get(k); const { o, couleur, brosse, verre, q = [0, 0, 0, 0], reflet = 1 } = REGLAGES[F.m](F), leger = !hd && !verre && !o.metalness;
  if (leger) { delete o.clearcoat; delete o.clearcoatRoughness; } if (F.o) { Object.assign(o, F.o); if (leger || !o.clearcoat) { delete o.clearcoat; delete o.clearcoatRoughness; } } if (F.q) F.q.forEach((x, i) => { if (x !== null) q[i] = x; }); const m = new (leger || !o.clearcoat ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial)({ ...o, color: verre ? '#0A0C0E' : couleur ? '#FFFFFF' : F.a });
  const u = { uGrain: { value: grain() }, uA: { value: new THREE.Color(F.a) }, uB: { value: new THREE.Color(F.b) }, uQ: { value: new THREE.Vector4(...q) }, uReflet: { value: F.reflet ?? reflet }, uEch: { value: ech || 1 }, uLum: { value: F.lum || 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uEch;').replace('#include <begin_vertex>', ech ? '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz * uEch;\n#else\nvP = (modelMatrix * vec4(position, 1.0)).xyz * uEch;\n#endif' : '#include <begin_vertex>\nvP = position;');
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\n${TETE}`).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#if defined( RE_IndirectSpecular )\nradiance *= uReflet;\n#endif');
    if (couleur) f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${COULEUR[couleur]}`); if (brosse) f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${BROSSE}`); if (verre) f = f.replace('#include <opaque_fragment>', VERRE); if (F.lum) f = f.replace('#include <common>', '#include <common>\nuniform float uLum;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLum;'); s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `pion.${couleur || ''}.${brosse ? 1 : 0}.${verre ? 1 : 0}.${ech ? 1 : 0}.${F.lum ? 1 : 0}`; if (neuve) return m; m.userData.partage = true; matieres.set(k, m); return m;
}

// ================= la gestuelle =================
const doux = (x) => { const t = min(1, max(0, x)); return t * t * t * (t * (6 * t - 15) + 10); }, cloche = (k) => sin(min(1, max(0, k)) * PI) ** 2, palier = (k, a = 0.28) => doux(min(k, 1 - k) / a);
// Un geste : [durée, (avancement, pose)]. La pose : y (levée), ry (pivot), rx et rz (inclinaisons), o (l'anneau de lumière au pied)
export const GESTES = {
  salut: [1.5, (k, p) => { p.rx = 0.2 * cloche(k); }], touche: [0.9, (k, p) => { p.y = 0.07 * cloche(k); }],
  tic: [1.7, (k, p) => { p.ry = 0.95 * cloche(k); }], bis: [2.4, (k, p) => { p.y = 0.17 * palier(k); p.ry = TAU * doux(k); p.o = palier(k); }], chute: [0.1, () => {}],
};
const LAITON = '#E3C27A', HUMEURS = {
  bravo: [2.2, LAITON, (k, p) => { p.y = 0.1 * Math.abs(sin(k * PI * 2)) ** 1.5; p.o = palier(k, 0.2); }], joie: [2.4, LAITON, (k, p) => { p.y = 0.18 * palier(k); p.ry = TAU * doux(k); p.o = palier(k, 0.2); }],
  idee: [2.6, '#FFFFFF', (k, p) => { p.y = 0.24 * palier(k, 0.3); p.o = palier(k, 0.2); }], question: [2.6, '#8FB6D8', (k, p) => { p.rz = -0.2 * palier(k); p.ry = 0.35 * palier(k); p.o = 0.8 * palier(k, 0.2); }],
  reflexion: [3.2, '#8FB6D8', (k, p) => { p.ry = 0.6 * sin(k * TAU); p.o = 0.6 * palier(k, 0.2); }], fierte: [2.8, LAITON, (k, p) => { p.y = 0.2 * palier(k); p.rx = -0.09 * palier(k); p.o = palier(k, 0.2); }], salut: [1.8, '#FFFFFF', (k, p) => { p.rx = 0.24 * cloche(k); p.o = 0.5 * palier(k); }],
};
const MODES = {
  pense: (t, p) => { p.ry = 0.13 * sin(t * 0.8); }, repondu: (t, p) => { p.y = 0.035 * doux(t * 2); p.o = (0.5 + 0.18 * sin(t * 1.7)) * doux(t * 2); },
  joie: (t, p) => { p.y = 0.14 * cloche(t / 1.9) + 0.03 * doux(t - 1); p.ry = TAU * doux(t / 1.9) + 0.22 * sin(max(0, t - 1.9) * 0.6); p.o = 0.9 * doux(t * 2); }, peine: (t, p) => { p.rx = 0.07 * doux(t * 1.5); },
};
const ANNEAU = new THREE.RingGeometry(0.9, 1, 72).rotateX(-PI / 2);

export class Pion {
  constructor(fiche, { hd = true, niveau = hd ? 0 : 1 } = {}) {
    this.f = valider(fiche); this.niveau = niveau; this.hd = niveau === 0; this.car = CARACTERES[this.f.p]; this.finition = finition(this.f.robe); this.pion = true;
    const g = tailler(this.f.p, this.car.tailler, niveau), b = g.boundingBox; this.hauteur = b.max.y; this.pied = Math.max(0.34, min(0.62, hypot(b.max.x, 0) + 0.12));
    this.objet = new THREE.Group(); this.racine = new THREE.Group(); this.tete = new THREE.Group(); this.objet.add(this.racine); this.racine.add(this.tete);
    this.corps = new THREE.Mesh(g, matiere(this.finition, niveau < 2)); this.corps.castShadow = true; this.tete.add(this.corps);
    this.mAnneau = new THREE.MeshBasicMaterial({ color: LAITON, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); this.anneau = new THREE.Mesh(ANNEAU, this.mAnneau); this.anneau.position.y = 0.02; this.anneau.scale.setScalar(this.pied); this.anneau.visible = false; this.objet.add(this.anneau);
    this.e = { y: 0, ry: 0, rx: 0, rz: 0, o: 0 }; this.t = Math.random() * 40; this.mode = 'repos'; this.tMode = 0; this.faitsMode = new Set(); this.geste = this.humeur = this.vol = null; this.prochain = 5 + Math.random() * 9;
    // Une pièce de jeu ne se déforme pas : elle se pose, avec le bruit de sa matière
    this.def = { choc: (k = 1) => { if (k >= 0.9) this.dire('toc'); }, elan() {}, pencher() {}, etire: { v: 0, cible: 1 }, torsion: { v: 0, cible: 0, pousser() {} } };
  }
  get voix() { return { id: 'pion', f: 200 }; }
  get enAction() { return !!this.geste || !!this.vol; }
  passer(mode) { if (mode === this.mode) return this; this.mode = mode; this.tMode = 0; this.geste = null; return this; }
  faire(nom, d) { const f = GESTES[nom]; if (f) this.geste = { nom, f: f[1], d: d ?? f[0], t: 0 }; return this; }
  mood(id) { const [d, c, f] = HUMEURS[id] || HUMEURS.salut; this.mAnneau.color.set(c); this.humeur = { t: 0, d }; this.geste = { nom: `mood ${id}`, f, d, t: 0 }; return this; }
  finirMood() { this.humeur = null; if (this.geste?.nom.startsWith('mood')) this.geste = null; }
  bondir(h = 0.3, d = 0.7) { this.vol = { t: 0, h: min(0.16, h * 0.4), d: max(0.6, d) }; }
  aplatir() { this.bondir(0.3); } bruit() {} coup() {} emettre() {}
  dire(quoi) { if (quoi === 'toc') this.surSon?.('toc', this.finition.m); } // les cris et les soupirs des personnages ne sont pas pour elle
  tic(dt) {
    this.t += dt; this.tMode += dt; const p = { y: 0, ry: 0, rx: 0, rz: 0, o: 0 }, e = this.e; MODES[this.mode]?.(this.tMode, p);
    if (this.geste) { const g = this.geste; g.t += dt; const k = min(1, g.t / g.d), avant = p.o; g.f(k, p); p.o = max(p.o, avant); if (k >= 1) { this.geste = null; if (Math.abs(p.ry) > 6) e.ry -= TAU * Math.sign(p.ry); } } // un tour complet revient à zéro sans repasser à l'envers
    else if (!this.calme && this.mode === 'repos' && (this.prochain -= dt) < 0) { this.prochain = 9 + Math.random() * 12; this.faire('tic'); }
    if (this.humeur && (this.humeur.t += dt) >= this.humeur.d) this.humeur = null;
    if (this.vol) { const v = this.vol; v.t += dt; const k = v.t / v.d; if (k >= 1) this.vol = null; else p.y += v.h * cloche(k); }
    if (this.mode === 'joie' && this.tMode > 1.9 && !this.tourne) { this.tourne = true; e.ry -= TAU; } if (this.mode !== 'joie') this.tourne = false; else if (this.tourne) p.ry -= TAU;
    const a = 1 - exp(-dt * 11); for (const k in e) e[k] += (p[k] - e[k]) * a;
    this.racine.position.y = e.y; this.tete.rotation.set(e.rx, e.ry, e.rz, 'YXZ'); const o = max(0, e.o); this.anneau.visible = o > 0.02; if (!this.humeur) this.mAnneau.color.set(LAITON); this.mAnneau.opacity = o * 0.9; this.anneau.scale.setScalar(this.pied * (1 + 0.12 * o));
  }
  detruire() { this.jete = true; this.objet.removeFromParent(); this.mAnneau.dispose(); }
}
// Un pack de pions : { identifiant: () => volume(s) }. Toutes les pièces partagent les mêmes finitions.
export const collection = (P) => ({ CORPS: Object.fromEntries(Object.keys(P).map((k) => [k, { pion: true }])), ROBES: Object.fromEntries(Object.keys(P).map((k) => [k, FINITIONS])), CARACTERES: Object.fromEntries(Object.entries(P).map(([k, tailler]) => [k, { voix: { id: 'pion' }, gestes: GESTES, tailler }])) });
