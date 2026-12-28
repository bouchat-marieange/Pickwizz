// Les lieux du jeu. Chacun a son fichier dans js/decors/ et ne se charge que si une partie s'en sert.
// scene.js s'occupe des avatars et de la caméra ; ici : la liste des lieux déjà chargés, et la machine qui en monte un.
import { THREE, jeter, N_AMPOULES, RAYON, H_SUPPORT, trajetCrochet, PI, TAU, S, C, abs, min, floor, hypot, borne, lerp, R_FOND, L_FOND, H_FOND, teinte, voile, Pinceau, tour, Kit } from './decors/outils.js';
import { NOMS_DECORS } from './decors-liste.js';
import { logoPret, peindreEnseigne } from './decors/logo.js';
import { Miroir } from './decors/miroir.js';

export { N_AMPOULES, RAYON, H_SUPPORT, trajetCrochet };
export const DECORS = {}; // rempli par chargerDecor
const demandes = new Map();
// Va chercher un lieu (une seule fois). Rend sa fiche, ou null si le fichier manque.
export function chargerDecor(id) {
  if (!Object.hasOwn(NOMS_DECORS, id)) return Promise.resolve(null);
  if (!demandes.has(id)) demandes.set(id, import(`./decors/${id}.js`).then(async (m) => { await logoPret(m.default.sobre); return (DECORS[id] = Object.assign(m.default, { id, ...NOMS_DECORS[id] })); }).catch((e) => { demandes.delete(id); console.warn(`Décor « ${id} » introuvable :`, e.message); return null; }));
  return demandes.get(id);
}

const PROFIL_BANC = [[6.9, 0], [6.9, 0.36], [6.84, 0.48], [6.7, 0.55], [6.08, 0.55], [5.94, 0.5], [5.88, 0.4], [5.88, 0]];

// Un lieu monté, prêt à être posé dans la scène (g). tic() l'anime, support() fabrique un socle de réponse, detruire() rend toute la mémoire.
export class Lieu {
  constructor(id, { lent = false, surBruit = null, titre = '' } = {}) {
    const D = (this.D = DECORS[id]), K = (this.K = new Kit(D)); Object.assign(this, { id, lent, surBruit, titre, g: K.g, eteinte: new THREE.Color(D.ampoule.eteinte) });
    // le cyclorama : on voit le cylindre de l'intérieur, donc l'image est retournée
    const l = L_FOND / R_FOND, fg = new THREE.CylinderGeometry(R_FOND, R_FOND, H_FOND, 96, 1, true, PI - l / 2, l), uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    this.fond = K.maille(fg, new THREE.MeshBasicMaterial({ map: K.toile(L_FOND, H_FOND, 4096 / L_FOND, (P) => D.fond(P)), side: THREE.BackSide, fog: false, toneMapped: false }), { p: [0, H_FOND / 2, 0] });
    this.sols = []; this.miroir = D.miroir ? new Miroir() : null; const disque = (r, px, f, y, rug, mir, taille) => { const map = K.toile(2 * r, 2 * r, px / (2 * r), f, { sens: 1 });
      // taille : une vraie matière (marbre, bois…) fait le sol ; la peinture ne pose plus dessus que des joints et des ombres
      if (taille) { const b = taille(K); if (mir) this.miroir.equiper(b, mir); const q = K.maille(new THREE.CircleGeometry(r, 96), b, { p: [0, y, 0], r: [-PI / 2, 0, 0] }); q.receiveShadow = true; const v = K.maille(new THREE.CircleGeometry(r, 96), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }), { p: [0, y + 0.004, 0], r: [-PI / 2, 0, 0] }); v.renderOrder = 1; this.sols.push(q, v); return q; }
      const m = K.maille(new THREE.CircleGeometry(r, 72), mir ? this.miroir.equiper(new THREE.MeshStandardMaterial({ map, roughness: rug || 0.3 }), mir) : rug ? new THREE.MeshStandardMaterial({ map, roughness: rug }) : new THREE.MeshLambertMaterial({ map }), { p: [0, y, 0], r: [-PI / 2, 0, 0] }); m.receiveShadow = true; this.sols.push(m); return m; };
    disque(R_FOND, 2048, (P) => { D.sol(P); P.rond(0, 0, R_FOND, ['r', voile(D.brume[0], 0), [0.74, voile(D.brume[0], 0)], voile(D.brume[0], D.lisiere ?? 0.75)]); P.ombre(0, 0.15, 7.9, D.sobre ? 0.3 : 0.5); }, -0.02, D.poli?.sol, D.miroir?.sol, D.taille?.sol); disque(6.05, D.sobre ? 2048 : 1024, (P) => D.piste(P), 0, D.poli?.piste, D.miroir?.piste, D.taille?.piste); // poli : un sol qui prend la lumière
    // banc de piste
    const B = D.banc, prof = B.profil || PROFIL_BANC, bg = tour(prof, 120), bp = bg.attributes.position, bu = bg.attributes.uv, S0 = [0]; prof.forEach((q, i) => i && S0.push(S0[i - 1] + hypot(q[0] - prof[i - 1][0], q[1] - prof[i - 1][1]))); const long = S0[S0.length - 1], np = prof.length;
    for (let i = 0; i < bp.count; i++) { const v = S0[i % np] / long; bu.setY(i, v); if (B.bosse) { const a = (floor(i / np) / 120) * TAU, [dr, dy] = B.bosse(a, v), r = hypot(bp.getX(i), bp.getZ(i)) + dr; bp.setXYZ(i, S(a) * r, bp.getY(i) + dy, C(a) * r); } } if (B.bosse) bg.computeVertexNormals();
    const tl = (TAU * 6.9) / B.tuiles; this.banc = K.maille(bg, new THREE.MeshStandardMaterial({ map: K.toile(tl, long, min(150, 1024 / tl), (P, w, h) => B.peindre(P, w, h), { centre: false, repete: [B.tuiles, 1] }), roughness: B.rug ?? 0.36, metalness: B.metal || 0 }), { ombre: true }); this.banc.receiveShadow = true;
    // les soixante lumières du chrono
    this.yAmpoule = (B.haut ?? 0.55) + (D.ampoule.y ?? 0.13); this.ampoules = new THREE.InstancedMesh(D.ampoule.g(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), N_AMPOULES); this.ampoules.frustumCulled = false; K.g.add(this.ampoules);
    const pos = [], col = []; for (let i = 0; i < N_AMPOULES; i++) { const a = -PI / 2 + ((i + 0.5) / N_AMPOULES) * TAU; pos.push(C(a) * (RAYON + 0.2), this.yAmpoule + 0.03, S(a) * (RAYON + 0.2)); col.push(1, 1, 1); } const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: K.rond, size: 2.6, opacity: 0.5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); this.halos.frustumCulled = false; K.g.add(this.halos);
    // l'enseigne
    const E = D.enseigne, el = E.l || 8, eh = E.h || 2.25; this.enseigne = K.panneau(el, eh, K.toile(el, eh, 1024 / el, (P) => peindreEnseigne(E, P, this.titre)), { p: [0, E.y ?? 6.55, E.z ?? -9.7] }); this.enseigne.material.alphaTest = 0.04; this.enseigne.renderOrder = 2; this.ye = this.enseigne.position.y;
    this.tE = D.entree?.(K, this); this.tB = D.batir?.(K, this);
    if (!Lieu.polices) { const L = ['100px Shrikhand', '100px Gabarito', '600 100px "Instrument Sans"']; Promise.all(L.map((f) => document.fonts.load(f))).then(() => { Lieu.polices = true; if (this.K.toiles.length) K.repeindre(); }).catch(() => {}); }
  }
  annoncer(t) { this.titre = t; this.enseigne.material.map.repeindre(); }
  // f : feux ; k : tension du chrono ; o : ouverture de l'entrée ; fete : 1 → 0 après une bonne réponse
  tic(dt, t, E) {
    if (E.lent) dt *= 0.15; const q = lerp(0.66, 1, borne(E.f)); this.fond.material.color.setRGB(q * (1 + E.k * 0.06), q * (1 - E.k * 0.06), q * (1 - E.k * 0.08));
    this.tE?.(E.o, dt, t, E); this.tB?.(dt, t, E); this.K.gerbes.forEach((g) => g.tic(dt)); const e = this.enseigne, b = this.D.enseigne.balance ?? 0.012; if (this.D.sobre) { e.material.opacity = 1 - 0.85 * E.sursaut ** 2; return; } /* un lieu sobre : l'annonce se fond, elle ne saute pas */ e.rotation.z = S(t * 0.8) * b + S(t * 22) * 0.05 * E.sursaut; e.scale.setScalar(1 + 0.12 * E.sursaut * abs(S(t * 9)));
  }
  // Un socle de réponse. Au podium, les plus hauts sont une pile du même objet.
  support({ x, r, h, c, marque }) {
    this.K.cap = Math.atan2(-x, 12.5); /* tourné vers la caméra : la lettre reste bien en face */ const g = new THREE.Group(), n = h > 1.4 && !this.D.sobre ? Math.round(h) : 1, e = h / n, L = Array.from({ length: n }, (_, i) => { const q = new THREE.Group(); q.position.y = i * e; g.add(q); return this.D.support(this.K, { x, r: r * (1 + (n - 1 - i) * 0.07), h: e, c, marque: i === n - 1 ? marque : '', g: q, haut: i === n - 1, bas: i === 0, L: this }) || {}; }), p = L[n - 1];
    return { g, get angle() { return p.angle; }, faux: (o) => p.faux?.(o), juste: (o) => p.juste?.(o), tic: (dt, t, o) => L.forEach((q) => q.tic?.(this.lent ? dt * 0.3 : dt, t, o)), detruire() { g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); jeter(g); } };
  }
  celebrer(x, y, z, force = 1) { if (!this.lent) this.D.fete?.(this, x, y, z, force); }
  // La lumière propre au lieu : ses panneaux lumineux se reflètent dans le métal, le verre et les sols
  ambiance(rendu) { if (!this.D.studio) return null; if (!this.env) { const s = this.D.studio(), g = new THREE.PMREMGenerator(rendu); this.envR = g.fromScene(s, 0.02, 0.1, 100); this.env = this.envR.texture; g.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } return this.env; }
  detruire() { this.miroir?.detruire(); this.envR?.dispose(); this.g.removeFromParent(); this.K.detruire(); this.tE = this.tB = null; }
}

// Vignette du panneau de choix : le même fond, le même sol et la même enseigne, peints en petit, sans monter la 3D.
const vignettes = new Map(); let attente = Promise.resolve();
export async function vignetteDecor(id, { l = 320, h = 180 } = {}) {
  const D = await chargerDecor(id), cle = `${id},${l},${h}`; if (!D) return null; if (!Lieu.polices) { await Promise.all(['100px Shrikhand', '100px Gabarito', '600 100px "Instrument Sans"'].map((f) => document.fonts.load(f))).catch(() => {}); Lieu.polices = true; }
  if (!vignettes.has(cle)) { attente = attente.then(() => new Promise((ok) => setTimeout(ok))); await attente; } // une à la fois : la page reste fluide
  if (!vignettes.has(cle)) {
    const e = document.createElement('canvas'); e.width = l; e.height = h; const c = e.getContext('2d'), u = l / 21, y0 = h * 0.6, yc = h * 0.82, k = 0.3, sol = () => { c.setTransform(u, 0, 0, u * k, l / 2, yc); };
    D.fond(new Pinceau(c, { u, ox: l / 2, oy: y0, q: 0.16 }));
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(0, y0, l, h); c.clip(); const P = new Pinceau(c, { u, sens: 1, q: 0.1 }); sol(); D.sol(P); P.ombre(0, 0.4, 8.2, 0.6); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); const fg = c.createLinearGradient(0, y0 - 6, 0, y0 + 12); fg.addColorStop(0, voile(D.brume[0], 0)); fg.addColorStop(0.35, voile(D.brume[0], 0.55)); fg.addColorStop(1, voile(D.brume[0], 0)); c.fillStyle = fg; c.fillRect(0, y0 - 6, l, 18);
    const u2 = u * 0.8, M = new Pinceau(c, { u: u2, ox: l / 2, oy: y0 + 3, q: 0.3 }); D.mini?.(M); c.setTransform(u2, 0, 0, u2, l / 2, y0 + 3 - (D.enseigne.miniY ?? 5.35) * u2); peindreEnseigne(D.enseigne, M, 'Pickwizz !');
    const Q = new Pinceau(c, { u, sens: 1, q: 0.1 }); c.save(); sol(); c.beginPath(); c.arc(0, 0, 6.1, 0, TAU); c.clip(); D.piste(Q); c.restore();
    // banc et lumières, l'arrière puis l'avant
    const [a, b] = D.banc.mini, arc = (dy, ep, f, tirets) => { c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.ellipse(l / 2, yc + dy, 6.4 * u, 6.4 * u * k, 0, 0, TAU); c.lineWidth = ep; c.strokeStyle = f; c.lineCap = 'butt'; c.setLineDash(tirets || []); c.stroke(); c.setLineDash([]); };
    arc(3, u * 0.62, teinte(a, -0.2)); arc(0, u * 0.6, a); if (b) arc(0, u * 0.6, b, [u * 1.1, u * 1.1]); arc(-u * 0.22, u * 0.12, 'rgba(255,255,255,.28)');
    for (let i = 0; i < 44; i++) { const q = ((i + 0.5) / 44) * TAU, x = l / 2 + C(q) * 6.4 * u, y = yc + S(q) * 6.4 * u * k - u * 0.34, f = D.ampoule.couleurs[i % D.ampoule.couleurs.length], r = u * (0.15 + 0.045 * S(q)); c.fillStyle = voile(f, 0.28); c.beginPath(); c.arc(x, y, r * 2.1, 0, TAU); c.fill(); c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.36, 0, TAU); c.fill(); }
    vignettes.set(cle, e);
  }
  const s = vignettes.get(cle), o = document.createElement('canvas'); o.width = l; o.height = h; o.getContext('2d').drawImage(s, 0, 0); return o;
}
