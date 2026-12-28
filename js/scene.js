// La piste : caméra, avatars, verdict et podium. Le lieu lui-même (chapiteau, chalet, plage…) vient de decors.js.
// La guirlande de soixante lumières posée sur le banc de piste EST le chrono : elle s'éteint une à une.
import { THREE, lisse } from './avatar/outils.js';
import { creerRendu, eclairer } from './avatar/studio.js';
import { creer } from './avatar/perso.js';
import { Ressort } from './avatar/elastique.js';
import { REPONSES } from './partie.js';
import { calme } from './ui.js';
import { DECORS, Lieu, chargerDecor, N_AMPOULES, RAYON, H_SUPPORT, trajetCrochet, vignetteDecor } from './decors.js';
import { NOMS_DECORS } from './decors-liste.js';
import { SUPERS } from './moods.js';
import { enfonce } from './decors/sobre.js';
import { sobrement } from './style.js';
import { Foule } from './foule.js';
export { N_AMPOULES, DECORS, NOMS_DECORS, vignetteDecor, chargerDecor };

const PI = Math.PI, TAU = PI * 2, S = Math.sin, R = Math.random, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = THREE.MathUtils.lerp;
const FOULE = 30; // au-delà, les prénoms se montrent à tour de rôle
const FOV = 30, LARG = 1.42, HAUT = 1.9; // encombrement d'un personnage à l'échelle 1

// Range n personnages dans un cercle, aussi grands que possible, en quinconce.
export function places(n, r = 5, max = 1.3, cw = 2.05, cd = 1.95) {
  if (!n) return [];
  for (let s = max; ; s -= 0.03) for (let rangs = 1; rangs <= 9; rangs++) {
    const prof = (rangs - 1) * cd * s; if (prof / 2 > r * 0.8) break; const L = [];
    for (let i = 0; i < rangs; i++) { const z = -prof / 2 + i * cd * s, demi = Math.sqrt(Math.max(0, r * r - z * z)) - s * 0.62; L.push({ z, cap: demi < 0 ? 0 : Math.floor((2 * demi) / (cw * s)) + 1 }); }
    let total = L.reduce((a, l) => a + l.cap, 0); if (total < n && s > 0.24) continue;
    for (let k = 0; total > n; k++) { const l = L.reduce((a, b) => (b.cap > a.cap || (b.cap === a.cap && k % 2) ? b : a)); l.cap--; total--; }
    const out = []; L.forEach((l, i) => { for (let j = 0; j < l.cap; j++) out.push({ x: (j - (l.cap - 1) / 2) * cw * s + (l.cap % 2 === (L[i - 1]?.cap ?? 1) % 2 && i % 2 ? cw * s * 0.25 : 0), z: l.z, s }); });
    while (out.length < n) out.push({ x: (R() - 0.5) * r, z: (R() - 0.5) * r, s }); return out;
  }
}

// Combien de personnages par étage : « cap » au plus, et jamais plus en haut qu'en bas.
function etages(n, cap) { const k = Math.ceil(n / cap), L = Array(k).fill(cap); for (let trop = k * cap - n; trop > 0; trop--) L[L.lastIndexOf(Math.max(...L))]--; return L; }
const MONTEE = 0.42; // le support d'une bonne réponse se soulève pour la fête : on garde cette place sous la question
// Une pyramide d'acrobates sur un disque de rayon r. Le premier rang tient tout entier sur le disque (largeur et profondeur),
// chacun des suivants se pose sur la plus haute des têtes qui le portent. On garde la plus grande échelle qui tient sous « haut ».
// tailles : hauteur réelle de chacun à l'échelle 1. Rend { x, y, z, s, e : étage, p : indices des porteurs }, y compté depuis le dessus.
export function chorale(n, r, haut = 3, max = 1.05, tailles = []) {
  if (!n) return [];
  for (let s = max; ; s -= 0.01) {
    const demi = r - (LARG / 2) * s; if (demi < 0) continue; const cap = Math.floor((2 * demi) / (LARG * s) + 1e-6) + 1, out = []; let bas = [], sommet = 0;
    etages(n, cap).forEach((m, e) => {
      const rang = []; for (let j = 0; j < m; j++) { const x = (j - (m - 1) / 2) * LARG * s, p = bas.filter((q) => Math.abs(q.x - x) < LARG * s * 0.8), y = Math.max(0, ...p.map((q) => q.y + q.h)), h = (tailles[out.length] ?? HAUT) * s; sommet = Math.max(sommet, y + h); const o = { x, y, z: 0, s, h, e, p: p.map((q) => q.i), i: out.length }; out.push(o); rang.push(o); }
      bas = rang;
    });
    if (sommet <= haut || s < 0.16) return out;
  }
}
// ---------- comment on quitte un support quand la réponse est fausse ----------
// Chaque lieu a sa manière : DECORS[id].depart est un nom ci-dessous, ou une manière à lui, { apres, fin, init(d, aides), pas(a, d, dt, o, aides) }, aides = { retomber, tomber }.
// pas(a, d, dt, o) rend vrai quand c'est fini.
// d : { t, i, n, u (au hasard), x, y, z, s, ry } au départ ; o : le support ; fin : 'cache' (sorti de scène) ou 'sol' (resté, un peu penaud).
const DEPARTS = {
  // la trappe s'ouvre : on tombe
  trappe: { apres: 0.3, init(d) { d.vy = 1.5; }, pas(a, d, dt) { d.vy -= 26 * dt; a.y += d.vy * dt; a.ry += dt * 5; return a.y < -6; } },
  // la boîte à surprise : le ressort envoie tout le monde au plafond
  ressort: { apres: 0.22, init(d) { d.vy = 17 + d.u * 4; d.vx = (d.x - d.o.x) * 1.4 + (d.u - 0.5) * 2; }, pas(a, d, dt) { d.vy -= 9 * dt; a.y += d.vy * dt; a.x += d.vx * dt; a.z -= dt * 1.5; a.rz += dt * (d.u - 0.5) * 16; return a.y > 13; } },
  // la coquille cède : on se retrouve debout dans la moitié d'œuf, à regarder par-dessus le bord
  coquille: { fin: 'sol', init: retomber, pas: tomber },
  // la citrouille éclate dans un nuage de fumée violette… et plus personne
  pouf: { apres: 0.06, init(d) { d.r = (d.u - 0.5) * 3; }, pas(a, d, dt) { const k = borne(d.t / 0.42); a.y = d.y + S(k * PI) * 0.9; a.x = d.x + d.r * k * 0.5; a.ry += dt * 14; a.s = d.s * (1 - lisse(k)) + 0.001; return k >= 1; } },
  // le gâteau s'affaisse : on s'enfonce dans la crème jusqu'à la taille
  gateau: { fin: 'pris', apres: 0.05, init(d) { retomber(d); d.c.y = -0.34 * d.c.s; }, pas: tomber },
  // la caisse à roulettes file en coulisse : on pédale un instant dans le vide, puis on tombe
  derobe: { fin: 'sol', init(d) { retomber(d); d.pause = 0.62 + d.u * 0.1; }, pas(a, d, dt, o) { if (d.t < d.pause) { a.y = d.y + 0.06 * S(d.t * 34); a.rz = 0.09 * S(d.t * 26 + d.i); return false; } a.rz = 0; d.t -= d.pause; d.pause = 0; d.y = a.y; return tomber(a, d, dt, o); } },
  // la bobine s'emballe : un tour de manège, puis la force centrifuge
  manege: {
    init(d) { d.a = Math.atan2(d.z || 0.001, d.x - d.o.x); d.r = Math.hypot(d.x - d.o.x, d.z); d.w = 0; },
    pas(a, d, dt, o) {
      if (d.t < 0.85) { d.w += 22 * dt; d.a += d.w * dt; d.r = Math.min(o.r * 0.95, d.r + dt * 0.8); a.x = o.x + Math.cos(d.a) * d.r; a.z = S(d.a) * d.r; a.ry -= d.w * dt; a.rz = 0.25; return false; }
      if (d.vx === undefined) { const c = Math.sign(o.x || d.u - 0.5) || 1; d.vx = c * (9 + d.u * 5); d.vy = 6 + d.u * 2.5; d.vz = -2 - d.u * 3; } d.vy -= 13 * dt; a.x += d.vx * dt; a.y += d.vy * dt; a.z += d.vz * dt; a.rz -= Math.sign(d.vx) * dt * 9; return a.y < -4 || Math.abs(a.x) > 15;
    },
  },
  // la grande canne sort des coulisses et ramène tout le monde derrière le décor
  crochet: { init(d) { d.dx = d.x - d.o.x; }, pas(a, d, dt, o) { const q = trajetCrochet(d.t, o.x); a.x = d.x + q.x; a.y = d.y + q.y; a.z = d.z + q.z; a.rz = q.a; return q.fini; } },
  // le pouf est trop moelleux : il avale
  avale: { apres: 0.05, pas(a, d, dt, o) { const k = borne((d.t - d.u * 0.12) / 0.62), q = k * k; a.y = lerp(d.y, -1.6 * d.s, q); a.x = lerp(d.x, o.x + (d.x - o.x) * 0.6, k); a.rz = 0.2 * S(d.t * 16 + d.i) * (1 - k); a.s = d.s * (1 - 0.35 * q); return k >= 1; } },
  // le tonneau bascule en arrière : toboggan
  bascule: { pas(a, d, dt, o) { const g = o.v.angle || 0; if (g < 0.75) { const y = d.y, z = d.z + o.r, c = Math.cos(g), s = S(g); a.y = y * c + z * s; a.z = -o.r + z * c - y * s; a.rx = -g; d.vy = 1; d.vz = -3.4; return false; } d.vy = (d.vy ?? 0) - 20 * dt; a.y += d.vy * dt; a.z += (d.vz ?? -3) * dt; a.rx -= dt * 5; return a.y < -2; } },
  // le magnétoscope rembobine : retour direct dans la grande télé
  rembobine: { init(d) { d.r = d.u * 0.25; }, pas(a, d) { const k = borne((d.t - 0.1 - d.r) / 0.72), q = k * k * (3 - 2 * k) * k; a.x = lerp(d.x, 0, q); a.y = lerp(d.y, 2.3, q) + S(k * PI) * 0.7; a.z = lerp(d.z, -10.3, q); a.rx = -1.3 * lisse(k * 3) * (1 - k * 0.3); a.rz = k * k * 9; a.s = d.s * (1 - 0.86 * q); return k >= 1; } },
  // la vague passe, et le ressac emporte tout vers la mer
  vague: { apres: 0.42, init(d) { d.v = 0; }, pas(a, d, dt) { d.v = Math.min(9, d.v + 13 * dt); a.z -= d.v * dt; const but = 0.62 + 0.16 * S(d.t * 9 + d.i); a.y += (but - a.y) * Math.min(1, dt * 9); a.rz = 0.45 * S(d.t * 7 + d.i * 2); a.rx = -0.5 * lisse(d.t * 3); a.s = d.s * (1 - 0.45 * borne((-a.z - 4) / 6)); return a.z < -11; } },
  // le geyser : on flotte en haut de la colonne d'eau, puis elle pousse
  geyser: { apres: 0.12, init(d) { d.h = 2.6 + d.y * 0.35; }, pas(a, d, dt) { if (d.t < 1) { const k = lisse(d.t / 0.32); a.y = d.y + d.h * k + 0.22 * S(d.t * 15 + d.i) * k; a.ry += dt * 7 * (d.i % 2 ? 1 : -1); a.rz = 0.3 * S(d.t * 9 + d.i * 1.7); return false; } d.vy = (d.vy ?? 9) + 26 * dt; a.y += d.vy * dt; a.ry += dt * 12; return a.y > 13; } },
  // le trou noir : une spirale qui rétrécit
  spirale: { apres: 0.1, init(d) { d.a = Math.atan2(d.z || 0.001, d.x - d.o.x); d.r = Math.hypot(d.x - d.o.x, d.z) + 0.25; }, pas(a, d, dt, o) { const k = borne((d.t - d.u * 0.15) / 1.05), q = 1 - k; d.a += dt * (3 + 15 * k); a.x = o.x + Math.cos(d.a) * d.r * q; a.z = S(d.a) * d.r * q; a.y = lerp(d.y, H_SUPPORT + 1.35, lisse(k)); a.rz += dt * 9 * k; a.s = d.s * (1 - k * k) + 0.001; return k >= 1; } },
  // un lieu sobre : le socle s'enfonce, la pièce descend avec lui et reste là
  descend: { fin: 'sol', init(d) { d.reste = Math.max(0, d.y - d.o.h); }, pas(a, d, dt, o) { a.y = enfonce(d.t + dt, o.h) + d.reste * (1 - lisse(borne(d.t / 1.15))) + 0.01; return d.t > 1.2; } },
  // animations réduites : on s'efface sans bruit
  doux: { pas(a, d) { const k = borne(d.t / 0.5); a.s = d.s * (1 - k) + 0.001; return k >= 1; } },
};
// Retomber sur la piste, à l'intérieur de l'ancien support : { c } est la place d'arrivée
function retomber(d) { const L = d.o.places ||= places(d.n, d.o.r * 0.95, 1, 1.5, 1.25); d.c = { ...L[d.i % L.length], y: 0.02 }; d.vy = 2.2 + d.u; }
function tomber(a, d, dt, o) { d.vy -= 24 * dt; a.y += d.vy * dt; const k = borne(d.t / 0.45); a.x = lerp(d.x, o.x + d.c.x, k); a.z = lerp(d.z, d.c.z, k); a.s = lerp(d.s, Math.min(d.s, d.c.s), k); if (a.y > d.c.y || k < 1) { a.y = Math.max(a.y, d.c.y); return false; } a.y = d.c.y; a.p.def.choc(1.6); a.p.emettre('fumee', 1, { y: 0.15 }); return true; }

// Un lieu sobre : personne ne grimpe sur personne. Les pièces se rangent à plat sur le socle, sur deux ou trois rangs.
function etal(L, r) { const p = L.every((a) => a.p.pion), n = L.length, large = p ? 1.12 : 1.45, serre = Math.min(1.12, (1.84 * r) / (n * large)), Q = n <= 3 ? L.map((_, i) => ({ x: (i - (n - 1) / 2) * large * serre, z: 0, s: serre })) : places(n, r * 0.92, 1.05, large, p ? 1.02 : 1.3); return Q.map((q, i) => ({ x: q.x, y: 0, z: q.z, s: q.s, h: 0, e: 0, p: [], i })); }
// Le public du podium s'installe devant, au bord de la piste, sans cacher les chiffres des marches 2 et 3.
function parterre(n) {
  for (let s = 0.66; ; s -= 0.03) { const L = []; for (let z = n > 30 ? 4.35 : 4.9; z >= 2.3; z -= 1.15 * s) { const demi = Math.min(2.3, Math.sqrt(5.75 * 5.75 - z * z) - s * 0.6); L.push({ z, cap: Math.floor((2 * demi) / (1.5 * s)) + 1 }); } const total = L.reduce((a, l) => a + l.cap, 0); if (total < n && s > 0.25) continue;
    const out = []; let reste = n; for (const l of L) { const m = Math.min(l.cap, reste); reste -= m; for (let j = 0; j < m; j++) out.push({ x: (j - (m - 1) / 2) * 1.5 * s, z: l.z, s }); } return out; }
}

// l : largeur visible (en mètres de piste) ; e : hauteur de l'œil (angle) ; dx, dy : où tombe la cible à l'écran
const VUES = { accueil: { l: 30, y: 2.7, e: 0.25, dx: 0.245, dy: 0.0 }, salon: { l: 24, y: 2.4, e: 0.3, dx: 0.19, dy: 0.03 }, intro: { l: 21, y: 1.6, e: 0.24, dx: 0, dy: -0.23 }, large: { l: 25, y: 1, e: 0.42, dx: 0, dy: 0.06 }, resultat: { l: 12.1, y: 1.9, e: 0.2, dx: 0, dy: 0.02 }, classement: { l: 26.5, y: 1.4, e: 0.33, dx: 0.215, dy: -0.06 }, podium: { l: 18, y: 2.7, e: 0.2, dx: 0, dy: 0.0 }, atelier: { l: 26, y: 1, e: 0.4, dx: 0, dy: -0.12 } };

const souffler = () => new Promise((r) => setTimeout(r)); // on rend la main au navigateur

const puceModeste = (r) => { try { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return !x || /Intel|SwiftShader|llvmpipe|Basic Render|Mali|Adreno|PowerVR/i.test(g.getParameter(x.UNMASKED_RENDERER_WEBGL)); } catch { return true; } };
export class Piste {
  constructor(canvas, etiquettes, { surSon = () => {}, surBruit = null, ratio = 2, decor = 'chapiteau' } = {}) {
    this.canvas = canvas; this.zone = etiquettes; this.surSon = surSon; this.surBruit = surBruit; this.acteurs = new Map(); this.t = 0; this.minuteurs = []; this.k = 0;
    this.rendu = creerRendu(canvas, { alpha: false, ratio }); this.ratio = this.ratioMax = Math.min(ratio, devicePixelRatio || 1); this.modeste = puceModeste(this.rendu);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(); this.scene.fog = new THREE.Fog('#141B4D', 34, 62);
    this.soleil = eclairer(this.scene, this.rendu, { taille: 8.5, carte: 2048, env: 0.42, cle: 2.5, sol: '#C58A6A' }); this.soleil.position.set(5, 13, 9); this.envBase = this.scene.environment;
    this.hemi = this.scene.children.find((x) => x.isHemisphereLight);
    this.cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.5, 120);
    this.C = { l: new Ressort(24, 26, 9.5), x: new Ressort(0, 26, 9.5), y: new Ressort(1, 26, 9.5), z: new Ressort(0, 26, 9.5), e: new Ressort(0.36, 26, 9.5), a: new Ressort(0, 26, 9.5), dx: new Ressort(0.2, 26, 9.5), dy: new Ressort(0, 26, 9.5) }; this.balance = 0.05;
    this.foule = new Foule(this); this.tambours = []; this.batir(); this.installer(DECORS[decor] ? decor : Object.keys(DECORS)[0]); /* le premier lieu doit être chargé avant (chargerDecor) */ this.lentes = 0; this.moy = 16;
    let avant = performance.now(); const boucle = (t) => { requestAnimationFrame(boucle); if (this.coulisse) { avant = t; return; } if (this.gel) { avant = t; if (++this.passe % 15 === 0) this.image(1e-4, 0); return; } /* en pause : la scène est figée, juste redessinée si la fenêtre change */ if (this.voile && ++this.passe % 3) return; const vrai = Math.max(0, t - avant), dt = Math.min(0.05, vrai / 1000); avant = t; this.image(dt, vrai); }; requestAnimationFrame(boucle);
  }

  // ---------- le lieu ----------
  batir() {
    // ce qui ne change pas d'un lieu à l'autre : l'état des soixante lumières et les ombres « taches » sous les personnages
    this.A = Array.from({ length: N_AMPOULES }, (_, i) => { const a = -PI / 2 + ((i + 0.5) / N_AMPOULES) * TAU; return { a, x: Math.cos(a) * (RAYON + 0.2), z: S(a) * (RAYON + 0.2), v: 1, r: new Ressort(1, 300, 8) }; }); this.allumees = N_AMPOULES; this.regime = 'fete';
    this.ouverture = new Ressort(0, 60, 11); this.feux = new Ressort(1, 12, 7); this.titre = 'Pickwizz !';
    const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(45,20,45,.55)'); g.addColorStop(1, 'rgba(45,20,45,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64);
    this.taches = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), 120); this.ombresSol = [this.taches.material.map, (() => { const q = k.createRadialGradient(32, 32, 3, 32, 32, 31); q.addColorStop(0, 'rgba(12,16,20,.5)'); q.addColorStop(0.5, 'rgba(12,16,20,.2)'); q.addColorStop(1, 'rgba(12,16,20,0)'); const e = document.createElement('canvas'); e.width = e.height = 64; const z = e.getContext('2d'); z.fillStyle = q; z.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(e); })()]; /* violette sur les pistes de fête, neutre dans un lieu sobre */ this.taches.frustumCulled = false; this.taches.renderOrder = 1; this.scene.add(this.taches);
  }
  // Monte un lieu et démonte le précédent. Les avatars ne bougent pas ; les supports déjà en scène sont refaits dans le nouveau style.
  construire(id) { return new Lieu(id, { lent: calme(), surBruit: (n) => this.surBruit?.(n), titre: this.titre }); }
  installer(id, L = this.construire(id)) {
    const vieux = this.lieu; this.lieu = L; if (L.titre !== this.titre) L.annoncer(this.titre); this.scene.add(L.g); const D = L.D;
    this.taches.material.map = this.ombresSol[D.sobre ? 1 : 0]; this.scene.background.set(D.brume[0]); this.scene.fog.color.set(D.brume[0]); this.scene.fog.near = D.brume[1]; this.scene.fog.far = D.brume[2]; this.scene.environment = L.ambiance(this.rendu) || this.envBase; this.soleil.position.set(...(D.lumiere.pos || [5, 13, 9])); this.soleil.color.set(D.lumiere.soleil[0]); this.hemi.groundColor.set(D.lumiere.sol); this.enseigne = L.enseigne; this.enseigne.visible = this.vueNom !== 'atelier';
    this.tambours = this.tambours.filter((t) => { this.scene.remove(t.g); return !t.sort; }).map((t) => { const n = this.lieu.support({ x: t.x, r: t.r, h: t.h, c: t.c, marque: t.marque }); n.g.position.copy(t.g.position); this.scene.add(n.g); return Object.assign(t, { g: n.g, v: n, tf: undefined, tj: undefined }); });
    if (!!L.miroir !== !!vieux?.miroir) this.doser(!!L.miroir); vieux?.detruire(); this.compter?.(); return L;
  }
  // Un lieu noble calcule ses matières pixel par pixel. Sur une puce graphique d'entrée de gamme, on part d'une image un peu moins fine plutôt que de perdre les reflets
  doser(noble) { const c = this.canvas, px = (c.clientWidth || innerWidth) * (c.clientHeight || innerHeight); this.ratio = noble && this.modeste ? Math.min(this.ratioMax, Math.max(0.7, Math.sqrt(1.3e6 / px))) : this.ratioMax; this.sansReflet = this.fige = false; this.palier = null; this.lentes = 0; this.moy = 16; this.repit = (this.t || 0) + 8; /* le temps que les matières se préparent */ this.sale = true; }
  get decor() { return this.vise || this.lieu.id; }
  get sobre() { return !!this.lieu?.D.sobre; }
  // Change de lieu à chaud. Le nouveau se prépare en coulisse (une toile par image, pour ne pas figer l'écran), puis un fondu très court cache l'échange.
  // La promesse se résout quand le lieu est en place. Le dernier appel l'emporte.
  async decorer(id, { net = false } = {}) {
    if (!Object.hasOwn(NOMS_DECORS, id) || id === this.decor) return; this.vise = id; if (!(await chargerDecor(id))) { if (this.vise === id) this.vise = this.lieu.id; return; } if (this.vise !== id) return; const s = this.canvas.style, dodo = (ms) => new Promise((r) => setTimeout(r, ms)), fondu = !net && !calme() && !document.hidden, L = (this.titre = sobrement(this.titre), this.construire(id)), perdu = () => { if (this.vise === id) return false; L.detruire(); return true; };
    if (!net) { for (const t of [...L.K.toiles]) { await dodo(24); if (perdu()) return; this.rendu.initTexture(t); } try { await this.rendu.compileAsync(L.g, this.cam, this.scene); } catch { /* les matières se prépareront à la première image */ } if (perdu()) return; }
    if (fondu) { s.transition = 'opacity .18s'; s.opacity = 0; await dodo(190); if (perdu()) return; } this.installer(id, L); this.sursaut = 1; this.surBruit?.('changement'); if (this.coulisse) await this.preparer(); else this.image(0.001, 0); // caché derrière l'écran de choix : tout se prépare sans figer la page
    if (fondu) { await dodo(30); s.transition = 'opacity .35s'; } s.opacity = 1;
  }

  // À l'ouverture, pendant que le logo s'anime : le lieu et ses personnages se préparent sans rien dessiner. Les matières se fabriquent à part et les
  // images partent une à une vers la carte graphique, qui garde ainsi ses forces pour le logo. La première vraie image est prête quand la promesse se résout.
  async preparer() {
    const T = new Set(this.lieu.K.toiles); this.scene.traverse((o) => [o.material].flat().forEach((m) => { if (m) for (const k in m) if (m[k]?.isTexture && m[k].image && !m[k].isRenderTargetTexture) T.add(m[k]); }));
    for (const t of T) { await souffler(); this.rendu.initTexture(t); }
    try { await this.rendu.compileAsync(this.scene, this.cam); } catch { /* les matières se prépareront à la première image */ } await souffler(); this.image(0.001, 0);
  }

  // L'enseigne annonce la suite : le code, la question en cours, le bravo final
  annoncer(texte) { texte = sobrement(texte); if (texte === this.titre) return; this.titre = texte; this.lieu.annoncer(texte); this.sursaut = 1; }

  // ---------- caméra ----------
  vue(nom, o = {}, net = false) {
    const V = VUES[nom];
    this.vueNom = nom; this.enseigne.visible = nom !== 'atelier'; const v = { x: 0, z: 0, a: 0, ...V, ...o }; for (const k in this.C) { this.C[k].cible = v[k]; if (net) this.C[k].poser?.(v[k]); } this.balance = (['accueil', 'salon', 'podium'].includes(nom) ? 0.07 : 0.015) * (this.sobre ? 0.45 : 1);
  }
  apres(s, f) { const m = { t: s, f }; this.minuteurs.push(m); return m; }
  oublier() { this.minuteurs = []; }
  // Sous le voile d'une question, la piste se voit à peine : une image sur trois suffit, la machine garde ses forces pour l'extrait vidéo
  voiler(oui) { clearTimeout(this.tVoile); this.passe = 0; if (oui) this.tVoile = setTimeout(() => { this.voile = true; }, 700); else this.voile = false; }

  // ---------- acteurs ----------
  // Trois niveaux de détail : de près, en petite troupe, dans la foule. Quand la troupe grandit, les premiers arrivés s'allègent un à un.
  get niveau() { const n = this.acteurs.size; return n <= 5 ? 0 : n <= 16 ? 1 : 2; }
  refaire(a, fiche, niveau) { const v = a.p, p = creer(fiche, { niveau }); p.surSon = v.surSon; Object.assign(p, { t: v.t, mode: v.mode, tMode: v.tMode, faitsMode: v.faitsMode || new Set() }); this.scene.remove(v.objet); v.detruire(); a.p = p; this.foule.perimer(a); this.foule.poser(a); p.objet.visible = v.objet.visible; this.poser(a); return p; }
  affiner(dt) { if (this.vueNom === 'podium') return; if ((this.tAffine = (this.tAffine ?? 0) - dt) > 0) return; this.tAffine = 0.3; const N = this.niveau; for (const a of this.acteurs.values()) if (a.p.niveau < N && !a.saut && !a.file.length && !a.p.enAction && !a.p.humeur) { this.refaire(a, a.p.f, N); return; } }
  ajouter(id, fiche, nom = '', { entree = true, place } = {}) {
    let a = this.acteurs.get(id); if (a) { this.changer(id, fiche, nom); return a; }
    const p = creer(fiche, { niveau: this.niveau }); a = { id, p, nom, x: 0, y: 0, z: -10.6, s: 1, ry: 0, rx: 0, rz: 0, etage: 0, saut: null, file: [], etat: 'sol', vy: 0 }; p.surSon = (...q) => this.surSon(p.voix, ...q); this.scene.add(p.objet);
    a.e = document.createElement('div'); a.e.className = 'nom3d'; a.e.textContent = nom; this.zone.append(a.e); this.acteurs.set(id, a); this.ombrer(a); this.fige = false;
    if (entree) { if (!this.ouverture.cible) this.surBruit?.('entree'); this.ouverture.cible = 1; clearTimeout(this.ferme); this.ferme = setTimeout(() => { this.ouverture.cible = 0; }, 1500); a.neuf = true; } else Object.assign(a, place || { x: (R() - 0.5) * 6, z: (R() - 0.5) * 4 });
    p.objet.position.set(a.x, a.y, a.z); return a;
  }
  changer(id, fiche, nom) {
    const a = this.acteurs.get(id); if (!a) return; if (nom !== undefined && a.nom !== nom) { a.nom = nom; a.e.textContent = nom; } if (JSON.stringify(a.p.f) === JSON.stringify(fiche)) return;
    const p = this.refaire(a, fiche, this.niveau); p.faitsMode = new Set(); this.ombrer(a); p.def.etire.v = 0.6; p.def.choc(0.8); p.emettre('etoile', 6, { r: 0.8, v: 1.6 });
  }
  ombrer() { this.soleil.castShadow = this.ombres !== false && this.acteurs.size <= (this.sobre ? 40 : 14); } // à partir de quinze, les taches au sol suffisent
  retirer(id) { const a = this.acteurs.get(id); if (!a) return; this.acteurs.delete(id); this.foule.oublier(a); a.e.remove(); a.p.emettre('fumee', 5); this.scene.remove(a.p.objet); a.p.detruire(); }
  vider() { [...this.acteurs.keys()].forEach((k) => this.retirer(k)); }
  poser(a) {
    const o = a.p.objet, rx = a.rx || 0, rz = a.rz || 0; o.position.set(a.x, a.y, a.z); o.scale.setScalar(a.s); o.rotation.set(rx, a.ry, rz, 'ZXY');
    if (rx || rz) { const h = a.p.hauteur * a.s * 0.5; o.position.x += h * S(rz) * Math.cos(rx); o.position.y += h * (1 - Math.cos(rz) * Math.cos(rx)); o.position.z -= h * S(rx); } // on culbute autour du ventre, pas des pieds
  }
  // Un bond vers une place : { x, y, z, s, ry }
  sauter(a, c, { d = 0.62, h = 1.3, retard = 0, fin, net = false } = {}) {
    if (net) { Object.assign(a, { y: 0, ry: 0, rx: 0, rz: 0, ...c, saut: null, file: [], depart: null, etat: 'sol' }); fin?.(a); return; }
    a.file = a.file || []; a.file.push({ c: { y: 0, ry: 0, ...c }, d, h, retard, fin });
  }
  // Tout le monde dans la piste
  ronde(ids = [...this.acteurs.keys()], { r = 5, max = 1.3, net = false, etale = 0.5, mode = 'repos', z = 0 } = {}) {
    const pions = this.sobre && ids.every((id) => this.acteurs.get(id)?.p.pion), L = pions ? places(ids.length, r * 0.94, max * 1.22, 1.72, 2) : places(ids.length, r, max); // des pièces tiennent moins de place que des personnages
    // le plus proche prend la place la plus proche : personne ne traverse toute la piste
    const reste = [...L]; ids.map((id) => this.acteurs.get(id)).filter(Boolean).forEach((a, i) => {
      let k = 0, m = 1e9; reste.forEach((q, j) => { const d = (q.x - a.x) ** 2 + (q.z - a.z) ** 2 + (a.neuf ? R() * 30 : 0); if (d < m) { m = d; k = j; } }); const c = reste.splice(k, 1)[0]; c.z += z; c.ry = pions ? 0 : -c.x * 0.035 + (R() - 0.5) * 0.16;
      const bouge = Math.hypot(c.x - a.x, c.z - a.z) > 0.25 || Math.abs(c.s - a.s) > 0.05 || a.y || a.saut || a.file.length || a.etat !== 'sol'; a.p.objet.visible = true; a.file = []; a.depart = null; // un nouvel ordre remplace les bonds en attente
      if (net) { Object.assign(a, { etat: 'sol', rx: 0, rz: 0 }); }
      if (a.neuf && !net) { a.neuf = false; Object.assign(a, { x: (R() - 0.5) * 1.2, y: 0, z: -10.4, s: c.s, etat: 'sol' }); a.p.passer(mode); this.sauter(a, { x: c.x * 0.4, z: -7.6, y: 0, s: c.s, ry: 0 }, { d: 0.5, h: 1.2, retard: 0.25 }); this.sauter(a, c, { d: 0.62, h: 1.9, fin: () => { a.p.faire('salut'); a.p.dire('content'); } }); return; }
      if (a.etat === 'part' || a.etat === 'cache') { Object.assign(a, { x: c.x, z: c.z, y: -4, s: c.s, rx: 0, rz: 0, etat: 'sol', tambour: null }); a.p.passer(mode); this.sauter(a, c, { d: 0.75, h: 5.2, retard: R() * etale, fin: () => a.p.emettre('fumee', 3, { y: 0.2 }) }); return; }
      if (bouge) this.sauter(a, c, { net, retard: R() * etale, d: 0.5, h: 0.9 + R() * 0.5 }); if (a.p.mode !== mode) this.apres(net ? 0 : R() * 0.4, () => a.p.passer(mode));
    });
  }
  mode(id, m) { this.acteurs.get(id)?.p.passer(m); }
  tous(f) { [...this.acteurs.values()].forEach(f); }
  geste(id, g) { this.acteurs.get(id)?.p.faire(g); }
  // Un mood : au-delà d'une douzaine d'humeurs à la fois, la gestuelle reste mais les éléments autour attendent
  mood(id, m, fort = false) { const a = this.acteurs.get(id); if (!a || a.saut || a.depart || a.file.length || !a.p.objet.visible) return; let n = 0; this.acteurs.forEach((x) => { n += x.p.humeur ? 1 : 0; }); a.p.surCoup = (c) => this.coup(a, c); a.p.mood(m, { elements: n < (Object.hasOwn(SUPERS, m) ? 6 : 12), fort }); }
  // Certaines scènes bousculent tout le monde : la masse écrase, l'attaque souffle, le géant fait trembler le sol
  coup(a, type) {
    this.secousse = Math.max(this.secousse || 0, { ecraser: 1, souffler: 0.8, trembler: 0.45 }[type] || 0);
    this.acteurs.forEach((b) => { if (b === a || b.saut || b.depart || b.etat !== 'sol' || !b.p.objet.visible) return; const e = Math.abs(b.x - a.x), s = Math.sign(b.x - a.x) || 1; if (type === 'ecraser') return b.p.aplatir(e * 0.05); if (type === 'souffler') { b.p.def.pencher(-9 * s / (1 + e * 0.15)); b.p.def.choc(0.5); if (!b.p.enAction && this.acteurs.size <= 40) b.p.bondir(0.22, 0.4); } else if (!b.p.enAction) b.p.bondir(0.1 + 0.12 / (1 + e), 0.3); });
  }
  noms(oui) { this.zone.classList.toggle('montre', !!oui); this.avecNoms = !!oui; this.acteurs.forEach((a) => { a.muet = false; }); }

  // ---------- les supports des réponses ----------
  // Un support sort du sol en rebondissant. Son dessus est plat, à la hauteur h, sur tout son rayon r.
  tambour({ x, r, h, c, marque, y0 = -h - 0.3 }) {
    const v = this.lieu.support({ x, r, h, c, marque }), o = { g: v.g, v, r, h, x, c, marque, y: this.sobre ? new Ressort(y0, 26, 10.2) : new Ressort(y0, 70, 9), ids: [] }; v.g.position.set(x, y0, 0); this.scene.add(v.g); o.y.cible = 0; this.tambours.push(o); return o;
  }
  ranger() { this.tambours.forEach((t) => { if (!t.sort) { t.sort = true; t.retrait = 0.42; } }); } // ils s'enfoncent une fois tout le monde descendu
  occupe(t) { for (const a of this.acteurs.values()) if (a.tambour === t && a.surTambour && !a.saut && a.file.length) return true; return false; } // quelqu'un attend encore pour sauter
  defaire() { this.tambours.forEach((t) => t.v.detruire()); this.tambours = []; }
  // Hauteur réelle d'un personnage, chapeau compris (à l'échelle 1)
  taille(a) { const p = a.p; if (!p.haut3d) { p.objet.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(p.tete), s = p.objet.scale.y || 1; p.haut3d = borne((b.max.y - p.objet.position.y - p.racine.position.y * s) / s, p.hauteur * 0.97, 2.15); } return p.haut3d; }
  // Où poser les supports, de quelle largeur, et d'où regarder : on compare quelques cadrages et on garde celui où les personnages sont le plus grands.
  // La question couvre le haut de l'écran et les cartes de réponse le bas : tout se joue entre les deux.
  // plafond : la part de l'écran cachée en plus par un haut ticket d'anecdote ; la troupe se fait plus petite et reste entière en dessous
  plan(groupes, plafond = 0) {
    const n = groupes.length, asp = Math.max(1.35, this.cam.aspect), nb = groupes.map((q) => q.ids.length), T = groupes.map((q) => q.ids.map((id) => this.acteurs.get(id)).filter(Boolean).sort((a, b) => this.taille(a) - this.taille(b))); let mieux = null; // les grands chapeaux en haut de la pyramide
    for (const l of [12.1, 12.8, 13.6, 14.4, 15.2]) {
      const pas = (l * 0.96) / n, base = Math.min(1.9, pas * 0.455), petit = Math.min(base, 0.98), rs = nb.map((m) => borne(base * (0.72 + 0.17 * Math.sqrt(m)), m > 4 ? base : Math.min(base, 1.28), 2.1));
      for (let i = 0; i < n; i++) for (const j of [i - 1, i + 1]) if (j >= 0 && j < n) { const trop = rs[i] + rs[j] - (pas - 0.12); if (trop > 0) { const k = nb[i] < nb[j] || (nb[i] === nb[j] && i > j) ? i : j, q = k === i ? j : i, ote = Math.min(trop, rs[k] - petit); rs[k] -= ote; rs[q] -= trop - ote; } }
      const X = nb.map((_, i) => (i - (n - 1) / 2) * pas);
      if (n > 1) for (const [i, j, k] of [[0, 1, 1], [n - 1, n - 2, -1]]) { const a = Math.abs(X[i]), b = n > 2 ? Math.abs(X[j]) : -a, bord = l * 0.478; if (a + rs[i] * 1.07 > bord) { const x = Math.min(a, Math.max(a - 0.35, (bord + 1.07 * (b + rs[j] + 0.12)) / 2.07)); X[i] = -k * x; rs[i] = Math.max(petit, Math.min(rs[i], (bord - x) / 1.07)); } } // les deux du bord restent entiers à l'écran
      const haut = (l / asp) * (0.475 - plafond) - 0.72 - 0.42, P = T.map((L, i) => (this.sobre ? etal(L, rs[i]) : null) || chorale(L.length, rs[i] - 0.06, haut - (groupes[i].bon ? MONTEE + 0.12 : 0), 1.05, L.map((a) => this.taille(a)))), note = Math.min(...P.map((L) => (L.length ? L[0].s : 1.05))) / l;
      if (!mieux || note > mieux.note * 1.04) mieux = { note, l, X, rs, P, T, vue: { l, y: H_SUPPORT - 0.72 + (0.135 * l) / asp } };
    }
    return mieux;
  }

  // Chaque groupe saute sur son support ; puis le lieu se débarrasse des mauvaises réponses à sa façon, et fête les bonnes.
  // groupes : [{ ids, bon: true|false|null, c, marque }]
  verdict(groupes, absents = [], { surTrappe, surBon, plafond = 0 } = {}) {
    this.oublier(); this.defaire(); const D = this.lieu.D, plan = this.plan(groupes, plafond); this.vue('resultat', plan.vue); this.noms(Math.max(0, ...groupes.map((q) => q.ids.length)) <= 8); this.feux.cible = 0.35; this.surBruit?.('support');
    groupes.forEach((q, i) => {
      const t = this.tambour({ x: plan.X[i], r: plan.rs[i], h: H_SUPPORT, c: q.c, marque: q.marque }), L = plan.P[i], A = plan.T[i]; t.ids = q.ids; t.bon = q.bon;
      A.forEach((a, k) => { a.tambour = t; a.surTambour = false; a.file = []; a.depart = null; a.etat = 'sol'; a.p.objet.visible = true; a.p.passer('repos'); a.etage = L[k].y; a.porteurs = L[k].p.map((j) => A[j]); this.sauter(a, { x: t.x + L[k].x, z: L[k].z, y: t.h + 0.01 + L[k].y, s: L[k].s }, { d: 0.6, h: 1.7, retard: 0.45 + R() * 0.2 + L[k].e * 0.16 }); });
    });
    const la = Math.min(1.7, 9 / absents.length); absents.forEach((id, k) => { const ax = (k - (absents.length - 1) / 2) * la, az = -Math.sqrt(6.4 * 6.4 - ax * ax); const a = this.acteurs.get(id); if (!a) return; a.muet = absents.length > 8; Object.assign(a, { file: [], depart: null, tambour: null, surTambour: false, porteurs: null, etage: 0 }); a.p.passer('repos'); this.sauter(a, { x: ax, z: az, y: this.sobre ? (D.banc.haut ?? 0.55) + 0.01 : 0.55, s: borne(la * 0.6, 0.4, 0.95) }, { d: 0.6, h: 1, retard: R() * 0.4, fin: () => a.p.emettre('zzz', 2) }); });
    const juge = groupes.some((q) => q.bon !== null); if (!juge) { this.apres(1.7, () => { this.feux.cible = 1; surBon?.(); this.tous((a) => a.p.faire('bis')); }); return; }
    this.apres(1.6, () => groupes.forEach((q) => q.ids.forEach((id) => { const a = this.acteurs.get(id); if (a) a.p.passer('pense'); })));
    this.apres(this.sobre ? 2.2 : 2.6, () => {
      const faux = this.tambours.filter((t) => t.bon === false); surTrappe?.(); if (faux.some((t) => t.ids.length)) this.surBruit?.(D.bruits.faux);
      faux.forEach((t) => { t.tf = 0; t.v.faux?.(t); t.ids.forEach((id, i) => { const a = this.acteurs.get(id); if (!a) return; a.p.passer('repos'); a.p.faire('chute'); if (R() < 0.4) a.p.dire('oh'); this.partir(a, t, i, t.ids.length); }); });
    });
    this.apres(3.6, () => { this.feux.cible = 1; surBon?.(); const bons = this.tambours.filter((t) => t.bon); if (bons.some((t) => t.ids.length)) { this.surBruit?.(D.bruits.juste); this.fete = 1; } bons.forEach((t) => { t.y.cible = MONTEE; t.tj = 0; t.v.juste?.(t); if (t.ids.length) this.lieu.celebrer(t.x, t.h + 0.4, 0, 1); t.ids.forEach((id, k) => { const a = this.acteurs.get(id); a?.p.passer('joie'); if (k < 6) a?.p.emettre('confetti', 4, { v: 2.4 }); }); }); });
  }
  // Un personnage quitte son support, à la manière du lieu
  partir(a, o, i, n) {
    const nom = calme() ? 'doux' : this.lieu.D.depart, M = typeof nom === 'object' ? nom : DEPARTS[nom] || DEPARTS.trappe; if (a.saut) { Object.assign(a, a.saut.c); a.saut = null; }
    Object.assign(a, { etat: 'part', file: [], depart: { M, o, i, n, u: R(), t: -(M.apres || 0), pret: false } });
  }

  // Podium : le troisième, puis le deuxième, puis le premier
  podium(ids, autres, { surMontee, surFin } = {}) {
    this.oublier(); this.acteurs.forEach((a) => { a.etage = 0; a.porteurs = null; a.depart = null; a.tambour = null; a.surTambour = false; a.rx = a.rz = 0; }); this.defaire(); this.vue('podium'); this.noms(false); this.feux.cible = 0.3; // (on oublie le support de la dernière question, sinon on y serait ramené)
    const L = parterre(autres.length), tous = !ids.length; if (tous) L.forEach((l) => { l.x *= 1.6; l.z = (l.z - 4.9) * 1.2 + 1.6; l.s *= 1.25; }); /* personne n'a marqué : photo de groupe, face à la salle */ autres.forEach((id, k) => { const a = this.acteurs.get(id); if (!a) return; a.p.passer('repos'); a.p.objet.visible = true; if (a.etat !== 'sol') { a.y = 0; a.s = L[k].s; a.etat = 'sol'; } this.sauter(a, { ...L[k], ry: tous ? -L[k].x * 0.05 : PI * 0.86 * Math.sign(L[k].x || 1) }, { retard: R() * 0.6, fin: () => { if (R() < 0.5) this.apres(R() * 6, () => a.p.faire('bis')); } }); });
    const H = [3, 2, 1.25], X = [0, -3.35, 3.35], Cc = this.sobre ? ['#B58C3A', '#7F8B94', '#96613D'] : ['#FFC233', '#AFC1DE', '#D98A4B'], ordre = ids.map((_, i) => i).reverse();
    ids.forEach((id) => { const a = this.acteurs.get(id); if (a) { a.etat = 'cache'; a.file = []; a.saut = null; a.p.objet.visible = false; if (a.p.niveau > 1) this.refaire(a, a.p.f, 1); } }); // les trois premiers se voient de près
    if (!ids.length) this.apres(1.6, () => { this.fete = 1; autres.forEach((id) => this.acteurs.get(id)?.p.passer('joie')); surFin?.(); }); // personne n'a marqué : on fête tout le monde
    ordre.forEach((i, k) => this.apres(1 + k * 2.1, () => {
      const t = this.tambour({ x: X[i], r: 1.4, h: H[i], c: Cc[i], marque: String(i + 1) }); t.y.k = 30; const a = this.acteurs.get(ids[i]); surMontee?.(i); this.surBruit?.('support'); if (this.sobre && a) this.lever(a, t, i, X[i], autres, surFin);
      this.apres(0.9, () => { if (!a) return; if (this.sobre) return; /* déjà debout sur sa marche */ Object.assign(a, { x: X[i], z: 0.05, y: 9, s: 1.05, etat: 'sol', ry: 0, tambour: t, surTambour: false }); a.p.objet.visible = true; a.p.passer('repos'); this.sauter(a, { x: X[i], z: 0.05, y: H[i] + 0.01, s: i ? 1.05 : 1.25 }, { d: 0.55, h: 0.2, fin: () => { a.p.passer('joie'); a.p.emettre('confetti', 14, { v: 3 }); t.tj = 0; t.v.juste?.(t); this.lieu.celebrer(X[i], H[i] + 0.3, 0, i ? 0.5 : 1.4); if (!i) { this.fete = 2; this.surBruit?.(this.lieu.D.bruits.juste); this.feux.cible = 1.3; this.tous((q) => { if (q.p.mode !== 'joie') { q.p.passer('joie'); this.sauter(q, { x: q.x, z: q.z, s: q.s, ry: -q.x * 0.04 }, { d: 0.5, h: 0.9, retard: R() * 0.5 }); } }); surFin?.(); } } }); });
    }));
  }

  // Un lieu sobre : la marche se lève lentement avec sa pièce dessus, puis la lumière s'ouvre à son pied
  lever(a, t, i, x, autres, surFin) {
    t.porte = true; t.y.k = 9; t.y.c = 6.4; Object.assign(a, { x, z: 0.05, y: -2, s: i ? 1.12 : 1.3, etat: 'sol', ry: 0, rx: 0, rz: 0, saut: null, file: [], depart: null, porteurs: null, etage: 0, tambour: t, surTambour: true }); a.p.objet.visible = true; a.p.passer('repos');
    this.apres(1.55, () => { a.p.passer('joie'); t.tj = 0; this.lieu.celebrer(x, t.h, 0, i ? 0.5 : 1); if (i) return; this.fete = 2; this.surBruit?.(this.lieu.D.bruits.juste); this.feux.cible = 1.2; autres.forEach((id) => this.acteurs.get(id)?.p.faire('salut')); surFin?.(); });
  }

  // ---------- la guirlande-chrono ----------
  // k : part de temps restante (0 à 1). regime : 'fete' (chenillard), 'chrono', 'veille'
  chrono(k, { alerte = false, regime = 'chrono' } = {}) {
    this.regime = regime; const n = regime === 'chrono' ? Math.ceil(k * N_AMPOULES - 1e-6) : N_AMPOULES; if (n < this.allumees) for (let i = N_AMPOULES - this.allumees; i < N_AMPOULES - n; i++) if (this.A[i]) { this.A[i].r.pousser(9); } this.allumees = n; this.alerte = alerte;
  }
  tendre(k) { this.k = k; }

  // ---------- à chaque image ----------
  // Au-delà de trente, tous les prénoms à la fois feraient un mur : on en montre quelques-uns, bien écartés, à tour de rôle. Qui vient d'arriver passe devant.
  presenter(dt, t, v) {
    if ((this.tNoms = (this.tNoms ?? 0) - dt) > 0) return; this.tNoms = 0.5; const pris = [], ou = (a) => { v.set(a.x, a.y + a.p.hauteur * a.s, a.z).project(this.cam); return [v.x, v.y]; }, loin = ([x, y]) => pris.every(([X, Y]) => Math.abs(X - x) > 0.13 || Math.abs(Y - y) > 0.07);
    const L = [...this.acteurs.values()].filter((a) => a.p.objet.visible && a.y > -0.4); for (const a of L) if (a.dit > t) pris.push(ou(a)); L.filter((a) => !(a.dit > t)).sort((a, b) => (a.dit ?? -1) - (b.dit ?? -1)).slice(0, 40).forEach((a) => { if (pris.length >= 14) return; const q = ou(a); if (loin(q)) { pris.push(q); a.dit = t + 2.6 + R() * 1.2; } });
  }
  image(dt, vrai) {
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight; if (!W || !H) return; this.t += dt; const t = this.t, lent = calme();
    if (this.W !== W || this.H !== H || this.sale) { this.W = W; this.H = H; this.sale = false; this.rendu.setPixelRatio(this.ratio); this.rendu.setSize(W, H, false); this.cam.aspect = W / H; }
    for (let i = this.minuteurs.length - 1; i >= 0; i--) { const m = this.minuteurs[i]; if ((m.t -= dt) <= 0) { this.minuteurs.splice(i, 1); m.f(); } }
    this.affiner(dt);
    this.cadrer(dt, t, lent); this.allumer(dt, t, lent); this.tambours = this.tambours.filter((o) => { if (o.retrait > 0 && (o.retrait -= dt) <= 0) { if ((o.attente = (o.attente || 0) + dt) < 1.5 && this.occupe(o)) o.retrait = 1e-4; else o.y.cible = -o.h - 1.4; } o.g.position.y = o.y.tic(dt); if (o.tf !== undefined) o.tf += dt; if (o.tj !== undefined) o.tj += dt; o.v.tic(dt, t, o); if (o.sort && o.y.v < 0.4 && o.g.position.y < -o.h - 0.9) { o.v.detruire(); return false; } return true; });
    const M = new THREE.Matrix4(), v = new THREE.Vector3(), Q = new THREE.Quaternion(), noms = this.avecNoms, foule = noms && this.acteurs.size > FOULE; if (foule) this.presenter(dt, t, v); let i = 0;
    for (const a of this.acteurs.values()) {
      this.bouger(a, dt); this.foule.tic(a, dt); const sol = a.tambour && !a.tambour.sort && a.y > 0.5 && a.etat === 'sol' ? a.tambour.h + (a.etage || 0) : 0, haut = Math.max(0, a.y - sol + (a.p.racine.position.y || 0)), g = a.p.objet.visible && a.y > -0.5 && !a.etage ? a.s * 1.75 * (1 - Math.min(0.7, haut * 0.16)) : 0.0001;
      if (i < 120) this.taches.setMatrixAt(i++, M.compose(v.set(a.x, sol + (a.tambour ? a.tambour.g.position.y * (sol ? 1 : 0) : 0) + 0.03, a.z), Q, new THREE.Vector3(g, 1, g * 0.8)));
      if (noms) { v.set(a.x, a.y + (a.p.hauteur + 0.28) * a.s + a.p.racine.position.y * a.s, a.z).project(this.cam); const vu = !a.muet && (!foule || a.dit > t) && a.p.objet.visible && a.y > -0.4 && Math.abs(v.x) < 1.05; const ou = vu ? `translate(-50%,-100%) translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px) scale(${borne(0.62 + a.s * 0.36, 0.7, 1.15)})` : 'translate(-200vw,0)'; if (ou !== a.ou) { a.ou = a.e.style.transform = ou; a.e.style.zIndex = Math.round((a.z + 12) * 10); } }
    }
    this.taches.count = i; this.taches.instanceMatrix.needsUpdate = true; this.foule.image(dt); this.refleter(t, W, H, lent); this.rendu.render(this.scene, this.cam);
    if (vrai < 400 && !document.hidden) { this.moy += (vrai - this.moy) * 0.03; this.alleger(vrai); }
  }
  // Le sol d'un lieu noble : la salle vue de dessous, à demi-définition. Sous le voile d'une question, inutile
  refleter(t, W, H, lent) { const M = this.lieu.miroir; if (!M) return; const oui = !this.sansReflet && !this.voile; M.u.uMirOn.value = oui ? 1 : 0; M.u.uMirT.value = t; if (!oui) return; const foule = this.acteurs.size > 24; if (M.fait && !lent && (this.unSurDeux = !this.unSurDeux)) return; M.fait = true; /* une image sur deux suffit : la vue bouge lentement, et le sol relit le reflet avec la matrice de l'image qui l'a produit. À plus de 24, le miroir ne garde que la salle */ M.rendre(this.rendu, this.scene, this.cam, [...this.lieu.sols, this.taches, ...(foule ? [...this.acteurs.values()].map((a) => a.p.objet) : [])], Math.min(900, W * this.ratio * 0.5), Math.min(506, H * this.ratio * 0.5)); }
  // Machine un peu juste : on allège par paliers, et on revient en arrière si le palier ne change rien
  // (certains navigateurs plafonnent simplement à 30 images par seconde).
  alleger(ms) {
    if (this.fige || this.t < 5 || this.t < this.repit) return; this.lentes = this.moy > 36 || this.palier ? (this.lentes || 0) + ms : 0; if (this.lentes < 2600) return; this.lentes = 0; const n = this.acteurs.size;
    if (this.palier && this.moy > this.palier.moy * 0.92) { Object.assign(this, this.palier.avant); this.sale = true; this.ombrer(); this.palier = null; this.fige = true; return; }
    this.palier = null; if (this.moy <= 36) return; const avant = { ombres: this.ombres, ratio: this.ratio, sansReflet: this.sansReflet };
    if (this.lieu.miroir && this.ratio > 0.85) this.ratio = Math.max(0.78, this.ratio * 0.8); else if (this.lieu.miroir && !this.sansReflet) this.sansReflet = true; else if (this.ombres !== false && n <= 14) this.ombres = false; else if (this.ratio > 0.7) this.ratio = Math.max(0.7, this.ratio * 0.78); else { this.fige = true; return; }
    this.palier = { moy: this.moy, avant }; this.sale = true; this.ombrer();
  }
  cadrer(dt, t, lent) {
    const C = this.C, v = {}; for (const k in C) v[k] = C[k].tic(lent ? 0.05 : dt); const a = v.a + (lent ? 0 : S(t * 0.13) * this.balance), W = this.W, H = this.H, asp = W / H, d = v.l / (2 * Math.tan((FOV * PI) / 360) * Math.max(1.35, asp)) , e = v.e + (lent ? 0 : S(t * 0.19) * 0.008) - this.k * 0.02;
    this.cam.position.set(v.x + S(a) * Math.cos(e) * d, Math.max(0.6, v.y + S(e) * d), v.z + Math.cos(a) * Math.cos(e) * d); this.cam.lookAt(v.x, v.y, v.z); if (this.secousse > 0) { this.secousse = Math.max(0, this.secousse - dt * 1.9); if (!lent) { this.cam.position.y += S(t * 71) * 0.07 * this.secousse ** 2; this.cam.rotation.z += S(t * 53) * 0.006 * this.secousse ** 2; } } if (this.k > 0.75 && !lent && !this.sobre) this.cam.rotation.z += S(t * 26) * 0.0011 * (this.k - 0.75) * 4; this.cam.setViewOffset(W, H, -v.dx * W, v.dy * H, W, H);
  }
  allumer(dt, t, lent) {
    const L = this.lieu, D = L.D, Am = D.ampoule, c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), E = new THREE.Vector3(), cp = L.halos.geometry.attributes.color, battement = this.alerte && S(t * 14) > 0, y = L.yAmpoule;
    this.A.forEach((a, i) => {
      const vie = i >= N_AMPOULES - this.allumees; let v = vie ? 1 : 0; if (this.regime === 'fete') v = 0.45 + 0.55 * Math.max(0, S(t * 4 - i * 0.52)) ** 2; if (this.regime === 'veille') v = 0.35 + 0.1 * S(t * 1.5 + i); if (Am.sobre && this.regime !== 'chrono') v = this.regime === 'fete' ? 0.86 + 0.14 * S(t * 0.8 - i * 0.105) : 0.5; /* une respiration, pas un chenillard */ a.v += (v - a.v) * Math.min(1, dt * 9); a.r.cible = v > 0.2 ? 1 : 0.74;
      if (this.regime === 'chrono' && vie && this.alerte) c.set(Am.sobre ? '#E08A4A' : battement ? '#FF5A4E' : '#FFE3B0'); else c.set(Am.couleurs[i % Am.couleurs.length]);
      const h = a.v * (Am.halo ?? 0.8); cp.setXYZ(i, c.r * h, c.g * h, c.b * h); c.lerp(L.eteinte, (1 - a.v) ** 1.7); L.ampoules.setColorAt(i, c); const s = Math.max(0.4, a.r.tic(dt)); L.ampoules.setMatrixAt(i, M.compose(P.set(a.x, y + (Am.saute && !lent ? Math.max(0, S(t * 4 - i * 0.52)) * Am.saute * a.v : 0), a.z), Q.setFromAxisAngle(Y, PI / 2 - a.a), E.setScalar(s)));
    });
    cp.needsUpdate = true; L.ampoules.instanceColor.needsUpdate = true; L.ampoules.instanceMatrix.needsUpdate = true;
    const f = this.feux.tic(dt), k = this.k, o = this.ouverture.tic(dt), Lu = D.lumiere, joie = f > 0.9 && ['podium', 'resultat'].includes(this.vueNom); this.fete = Math.max(0, (this.fete || 0) - dt / 3.2); this.sursaut = Math.max(0, (this.sursaut || 0) - dt * 1.4);
    this.soleil.intensity = lerp(Lu.soleil[1], Lu.soleil[2], borne(f)) * (1 - k * 0.12); this.hemi.color.set(Lu.ciel || '#FFFFFF').lerp(c.set('#FF9A7A'), k * (this.sobre ? 0.12 : 0.75)); this.scene.environmentIntensity = lerp(Lu.env[0], Lu.env[1], borne(f)) * (1 - k * 0.2);
    L.tic(dt, t, { f, k, o, joie: joie && !lent, fete: lent ? 0 : Math.min(1, this.fete), lent, vue: this.vueNom, sursaut: this.sursaut });
  }
  bouger(a, dt) {
    const d = a.depart;
    if (d) {
      if (d.t < 0) a.y = d.o.h + d.o.g.position.y + 0.01 + (a.etage || 0);
      if ((d.t += dt) >= 0) { if (!d.pret) { d.pret = true; Object.assign(d, { x: a.x, y: a.y, z: a.z, s: a.s, ry: a.ry }); d.M.init?.(d, { retomber, tomber }); } if (d.M.pas(a, d, dt, d.o, { retomber, tomber })) { a.depart = null; a.porteurs = null; a.etage = 0; a.tambour = null; if (d.M.fin) { a.etat = d.M.fin; a.rx = a.rz = 0; a.p.passer('peine'); } else { a.etat = 'cache'; a.p.objet.visible = false; } } }
      this.poser(a); return;
    }
    if (!a.saut && a.file.length) { const n = a.file[0]; if ((n.retard -= dt) <= 0) { a.file.shift(); a.etat = 'sol'; a.porteurs = n.c.y > 0.5 ? a.porteurs : null; a.saut = { ...n, t: 0, de: { x: a.x, y: a.y, z: a.z, s: a.s, ry: a.ry, rx: a.rx || 0, rz: a.rz || 0 } }; a.p.def.elan(0.9); } }
    if (a.saut) { const q = a.saut, S1 = this.sobre; q.t += dt; const k1 = borne(q.t / (S1 ? q.d * 1.7 : q.d)), k = S1 ? k1 * k1 * k1 * (k1 * (6 * k1 - 15) + 10) : k1, b = q.de, c = q.c; /* un lieu sobre : on soulève, on glisse, on pose */ a.x = lerp(b.x, c.x, k); a.z = lerp(b.z, c.z, k); a.y = lerp(b.y, c.y, k) + 4 * (S1 ? 0.22 + 0.5 * Math.max(0, c.y - b.y) : q.h) * k1 * (1 - k1); a.s = lerp(b.s, c.s, lisse(k)); a.ry = lerp(b.ry, c.ry, k); a.rx = b.rx * (1 - k); a.rz = b.rz * (1 - k); if (k1 >= 1) { a.saut = null; a.p.def.choc(1); a.surTambour = c.y > 0.5 && !!a.tambour && !a.tambour.sort; q.fin?.(a); } }
    // Posé sur un support : les pieds restent exactement sur le dessus, même quand il monte ; à l'étage, on suit les bonds de ceux qui portent
    else if (a.tambour && a.surTambour && (a.tambour.sort ? a.tambour.retrait > 0 : !a.file.length)) { a.leve = a.porteurs?.length ? Math.max(0, ...a.porteurs.map((q) => (q.leve || 0) + Math.max(0, q.p.racine.position.y) * q.s)) : 0; a.y = a.tambour.h + a.tambour.g.position.y + 0.01 + (a.etage || 0) + a.leve; }
    if (a.y < 0.3 && !a.saut && !a.file.length && !a.tambour?.porte) a.tambour = null; this.poser(a); // (tant qu'un bond attend, on garde son support : sinon on resterait en bas quand il monte)
  }
}
export { REPONSES };
