// Assemble un personnage (corps + accessoires) et le fait vivre.
// La fiche d'un avatar : { p: 'renard', tete, yeux, visage, cou, main, aura }.
import { THREE, geo, finesse, maille, fuseau, etoile, coeur, croixForme, relief, toileTexture, teindre, souder, jeter, lisse } from './outils.js';
import { Deformeur, Boudin, Ballant, Ressort } from './elastique.js';
import { Volume } from './volume.js';
import { Chair } from './chair.js';
import { draper, nouvelle, MATIERES } from './matieres.js';
import { valider, ROBES } from './catalogue.js';
import { CORPS as ANCIENS } from './corps.js';
import { CORPS2 } from './corps2.js';
import { ACCESSOIRES } from './accessoires.js';
import './accessoires2.js';
import './sport.js';
import './sport2.js';
import './cours.js';
import './bas.js';
import './chaussures2.js';
import { CARACTERES } from './caractere.js';
import { HUMEURS } from './humeurs.js';
import { MOODS, SUPERS, HUMEUR } from '../moods.js';

// Les super moods et leurs objets n'arrivent que si quelqu'un en a débloqué un
let JEUX = null, attenteJeux = null; export const chargerSupers = () => (attenteJeux ||= import('./supermoods.js').then((m) => (JEUX = m.JEUX), () => { attenteJeux = null; }));
import { teinteur } from './robes.js';
import { Bouffees } from './bouffees.js';
import { Pion } from './pions.js';

// Un corps est une fiche, ou une fonction (avatar, robe) → fiche quand sa forme dépend des choix (humains). Les packs ajoutent les leurs ici.
export const CORPS = { ...ANCIENS, ...CORPS2 };
export const MARINE = '#171A42', BLANC = '#FFFFFF';
const fondre = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();
const clarte = (c) => { const x = new THREE.Color(c); return 0.21 * x.r + 0.72 * x.g + 0.07 * x.b; };
export const nuance = (c, k) => { const x = new THREE.Color(c), h = {}; x.getHSL(h); return '#' + x.setHSL(h.h, h.s, Math.min(0.97, Math.max(0.03, h.l * k))).getHexString(); };
const TENIR = [1.4, 0.45, 0.6, 1.3]; // bras tendu qui montre l'objet, à côté de la tête
const toiles = new Map(); // les textures sont communes à tous les exemplaires d'un même personnage
const peaux = new Map(), reliefs = new Map(); // la peau et le relief du visage aussi : on ne les taille qu'une fois
// On garde en réserve les dernières formes taillées, pas toutes : un humain a des milliers de variantes
const ranger = (m, k, v, n) => { m.set(k, v); if (m.size > n) { const [c, x] = m.entries().next().value; m.delete(c); for (const g of [x, x.g, x.i]) g?.dispose?.(); } return v; };
const JAMBE = 0.36, JOUR = 0.06; // hauteur minimale des jambes ; demi-écart garanti entre les deux pieds, pour qu'ils ne se collent jamais
const BRAS0 = 1.0; // angle des bras au moment où la peau est taillée
// Trois niveaux de détail : 0 de près, 1 en petite troupe, 2 dans la foule
const NIVEAUX = [{ pas: 0.04, couches: 11, fin: 1 }, { pas: 0.052, couches: 5, fin: 0.7 }, { pas: 0.07, couches: 3, fin: 0.45 }];

const poseNeutre = () => ({ e: 1, px: 0, pz: 0, to: 0, dy: 0, dx: 0, ry: 0, rx: 0, rz: 0, tx: 0, ty: 0, tz: 0, g: [0.42, 0.35, 0, 1], d: [0.42, 0.35, 0, 1], jg: [0.05, 0, 0, 1], jd: [0.05, 0, 0, 1], yeux: 'ouvert', bouche: 'repos', o: 1, b: 1, gx: null, gy: null, or: 0, qu: 0, ai: 0, z: 1, sx: 1, sy: 1, pivot: 0 });
// Un seul nombre impossible dans la pose suffirait à effacer la peau et les vêtements (les accessoires, eux, resteraient) : on le remplace par la valeur neutre
const NEUTRE = poseNeutre(), assainir = (p) => { for (const k in p) { const v = p[k]; if (typeof v === 'number') { if (!Number.isFinite(v)) p[k] = NEUTRE[k] ?? 0; } else if (Array.isArray(v) && !v.every(Number.isFinite)) p[k] = v.map((n, i) => (Number.isFinite(n) ? n : NEUTRE[k]?.[i] ?? 0)); } };

export class Perso {
  constructor(fiche, { hd = true, niveau = hd ? 0 : 1, tout = false } = {}) { this.niveau = niveau; this.fin = NIVEAUX[niveau].fin; finesse(this.fin, () => this.batir(fiche, tout)); }
  batir(fiche, tout) {
    this.f = valider(fiche, tout); this.hd = this.niveau === 0; this.car = CARACTERES[this.f.p]; const robe = (ROBES[this.f.p] || []).find((r) => r.id === this.f.robe) || {};
    this.c = CORPS[this.f.p]; if (typeof this.c === 'function') this.c = this.c(this.f, robe); this.cle = this.c.cle || this.f.p; // cle : même clé, même silhouette (peau, relief et patrons partagés)
    const teintes = teinteur(robe.t); this.teinte = this.teintes = teintes; this.robe = robe; this.fond = this.teinte(this.c.fond); this.matiere = robe.matiere || this.c.matiere || 'fourrure';
    this.objet = new THREE.Group();   // placé par le décor
    this.racine = new THREE.Group();  // sauts et pirouettes ; repère de la déformation
    this.corps = new THREE.Group(); this.jambe = this.c.pattes === null ? this.c.jambe : Math.max(JAMBE, (this.c.jambe ?? 0.2) + 0.1); this.corps.position.y = this.jambe; // assez de jambe pour rester visible d'en haut
    this.socle = new THREE.Group(); this.objet.add(this.socle); this.socle.add(this.racine); this.racine.add(this.corps); // socle : la hauteur des semelles
    this.mats = new Map(); this.yeux = []; this.ballants = []; this.tics = []; this.p = poseNeutre();
    const c = this.c;
    this.chair = new Chair(); this.T = new Volume(c.tete); this.C = c.tronc ? new Volume(c.tronc) : this.T;
    this.uPeau = { uChapeau: { value: new THREE.Vector4(99, 0, 99, 99) } };
    this.tete = new THREE.Group(); this.tete.position.set(0, c.tronc ? c.pivot : 0, c.avance || 0); this.corps.add(this.tete);
    this.gC = c.tronc ? this.corps : this.tete;            // porte les bras et les accessoires de cou
    this.nez = new THREE.Group(); this.tete.add(this.nez); // remplacé par le nez de clown
    this.w = this.T.a(this.fy(c.yeux[0][1]));              // demi-largeur du visage à hauteur des yeux
    this.hauteur = this.corps.position.y + this.tete.position.y + this.T.H;
    this.batirCorps(); this.batirMembres(); c.batir?.(this); this.coudre(); this.batirVisage(); c.habiller?.(this); // habiller : cheveux, vêtements et chaussures qui font partie du personnage
    this.teinte = (x) => x; // les accessoires gardent leurs couleurs, quelle que soit la robe
    for (const s of ['bas', 'habit', 'pieds', 'tete', 'yeux', 'visage', 'cou', 'main', 'aura']) if (this.f[s]) ACCESSOIRES[s][this.f[s]].poser(this);
    this.degager(); souder(this.racine);
    this.def = new Deformeur(this.racine, this.hauteur - this.socle.position.y, this.jambes ? this.jambe : 0); this.def.habiller(this.racine);
    if (this.dehors) souder(this.dehors);
    this.R = { tx: new Ressort(0, 150, 11), ty: new Ressort(0, 130, 12), tz: new Ressort(0, 140, 9), o: new Ressort(1, 260, 9), b: new Ressort(1, 260, 9), gx: new Ressort(0, 120, 13), gy: new Ressort(0, 120, 13), z: new Ressort(1, 160, 10) };
    this.t = Math.random() * 40; this.mode = 'repos'; this.tMode = 0; this.geste = null; this.vol = null; this.faits = new Set();
    this.clin = 1 + Math.random() * 3; this.prochain = 2 + Math.random() * 6; this.avantPos = null; this.vit = new THREE.Vector3();
    this.regard0('ouvert'); this.levres('repos'); this.tic(0.001);
  }
  get voix() { return { ...this.car.voix, id: this.f.p }; }
  fy(k) { return this.T.H * k; } // hauteur sur le visage, en proportion

  // ---------- matières ----------
  mat(nom) {
    if (this.mats.has(nom)) return this.mats.get(nom);
    const hd = this.hd, P = (o) => (hd ? new THREE.MeshPhysicalMaterial(o) : new THREE.MeshStandardMaterial((delete o.clearcoat, delete o.clearcoatRoughness, o)));
    const m = {
      vinyle: () => P({ vertexColors: true, roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.2 }),
      vinyle2: () => P({ vertexColors: true, roughness: 0.36, clearcoat: 0.75, clearcoatRoughness: 0.2, side: THREE.DoubleSide }),
      tissu: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }),
      metal: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.24, metalness: 0.7 }),
      lueur: () => new THREE.MeshBasicMaterial({ vertexColors: true }),
      halo: () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
      mat: () => new THREE.MeshLambertMaterial({ vertexColors: true }),
      verre: () => P({ vertexColors: true, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.42, depthWrite: false }),
      bulle: () => P({ vertexColors: true, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.86 }),
      corps: () => draper(nouvelle(this.matiere, hd, { side: THREE.DoubleSide }), this.matiere, { fin: hd }), // même matière que la peau, pour ailes et nageoires
    }[nom]?.() ?? draper(nouvelle(nom, hd, { side: THREE.DoubleSide }), nom, { fin: hd });
    if (nom !== 'corps' && !MATIERES[nom]) m.userData.vinyle = !['lueur', 'halo', 'metal', 'mat'].includes(nom);
    this.mats.set(nom, m); return m;
  }
  matMap(cle, map, { trans = false, rug = 0.36, double = false, plat = false } = {}) {
    if (plat) { const m = new THREE.MeshBasicMaterial({ map }); this.mats.set(cle, m); return m; }
    const o = { map, roughness: rug, transparent: trans, side: double ? THREE.DoubleSide : THREE.FrontSide };
    const m = this.hd && !trans ? new THREE.MeshPhysicalMaterial({ ...o, clearcoat: 0.75, clearcoatRoughness: 0.2 }) : new THREE.MeshStandardMaterial(o);
    if (trans) { m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; }
    m.userData.vinyle = !trans; this.mats.set(cle, m); return m;
  }
  // Une pièce = une forme + une couleur. Tout partage la même matière, donc se soude en une seule maille.
  piece(g, couleur, opts = {}, mat = 'vinyle') { const k = g.userData.partage ? g.clone() : g; k.userData = {}; const t = this.teinte; return maille(teindre(k, typeof couleur === 'function' ? (...a) => t(couleur(...a)) : t(couleur)), this.mat(mat), opts); }
  // Pose un objet sur le visage, axe Z vers l'extérieur
  surFace(o, x, y, off = 0, penche = 1) {
    const n = this.T.NF(x, y).lerp(new THREE.Vector3(0, 0, 1), 1 - penche).normalize();
    o.position.set(x, y, this.T.z(x, y)).addScaledVector(n, off); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); this.tete.add(o); return o;
  }
  // Pose un objet debout sur un volume (axe Y vers l'extérieur)
  dresser(o, V, u, y, off = 0, parent = this.tete) { const n = V.N(u, y); o.position.copy(V.P(u, y)).addScaledVector(n, off); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); parent.add(o); return o; }
  rehausse(t) { this.socle.position.y = t; this.hauteur += t; this.socle.updateMatrixWorld(true); }
  groupe(parent = this.tete, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
  paire(f) { return [-1, 1].map((s) => f(s)); }
  ballant(g, o) { const b = new Ballant(g, o); this.ballants.push(b); return b; }
  anime(f) { this.tics.push(f); }
  // Touffes de fourrure en vinyle, plantées en quinconce et couchées vers le bas
  fourrure(V, parent, { y0, y1, rangs, tours, l, r, couleur, saute = null, bas = 1.1 }) {
    const o = new THREE.Object3D(), axe = new THREE.Vector3(0, 1, 0);
    for (let j = 0; j < rangs; j++) {
      const y = y0 + ((y1 - y0) * j) / Math.max(1, rangs - 1), n = Math.max(5, Math.round((tours * V.a(y)) / V.A));
      for (let i = 0; i < n; i++) {
        const u = (i + (j % 2) * 0.5) / n; if (saute?.(u, y)) continue;
        const N = V.N(u, y), d = N.clone().addScaledVector(axe, -bas * (0.75 + 0.5 * Math.abs(Math.sin(i * 7.3 + j)))).normalize(), k = 0.8 + 0.4 * Math.abs(Math.sin(i * 3.7 + j * 1.9));
        o.position.copy(V.P(u, y)).addScaledVector(N, -r * 0.25).addScaledVector(d, l * k * 0.3); o.quaternion.setFromUnitVectors(axe, d); o.scale.set(r * k, l * k * 0.5, r * k * 0.62);
        parent.add(this.piece(geo.meche(), typeof couleur === 'function' ? couleur(u, y) : couleur, { p: o.position.toArray(), s: o.scale.toArray(), r: [o.rotation.x, o.rotation.y, o.rotation.z] }));
      }
    }
  }

  // ---------- corps ----------
  toile(cle, V, fond, peindre, brute = false) {
    const k = `${this.cle}.${this.f.robe}.${cle}.${this.hd ? 1024 : 512}`;
    if (!toiles.has(k)) { const t = V.toile(this.teinte(fond), peindre, this.hd ? 1024 : 512, this.teinte); t.userData.commun = true; if (brute) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } ranger(toiles, k, t, 240); }
    return brute ? toiles.get(k) : this.matMap(cle, toiles.get(k));
  }
  toileHabit(id, V, fond, peindre) {
    const k = `habit.${this.cle}.${id}.${this.hd ? 1024 : 512}`;
    if (!toiles.has(k)) { const t = V.toile(fond, peindre, this.hd ? 1024 : 512); t.userData.commun = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; ranger(toiles, k, t, 240); }
    return toiles.get(k);
  }
  batirCorps() {
    const { c, T, C, chair } = this;
    if (!c.sansTete) chair.volume(this.tete, T, c.fond, { peint: 1, k: c.fonte ?? 0.12, poil: c.poilTete ?? 1 });
    if (c.tronc) chair.volume(this.corps, C, c.fond, { peint: 2, k: c.fonte ?? 0.12 });
    for (const b of T.bosses) if (b.c) chair.boule(this.tete, b.c, { p: [b.x, b.y, b.z], s: [b.rx, b.ry, b.rz], k: b.k ?? 0.08, poil: b.poil ?? 0.5 });
    this.racine.updateMatrixWorld(true); // le visage se lit déjà sur la surface fondue, avant même les membres
    if (!c.sansTete) {
      if (!reliefs.has(this.cle)) { chair.figer(); reliefs.set(this.cle, chair.visage(this.tete, T)); }
      const f = reliefs.get(this.cle); T.z = (x, y, off = 0) => { const z = f(x, y); if (!off) return z; const a = (f(x + 0.02, y) - f(x - 0.02, y)) / 0.04, b = (f(x, y + 0.02) - f(x, y - 0.02)) / 0.04; return z + off * Math.min(2.2, Math.sqrt(1 + a * a + b * b)); };
    }
  }
  batirMembres() {
    const { c, C, chair } = this, B = c.bras, J = c.pattes ?? {};
    if (B) {
      const y = C.H * B.y, cb = typeof B.c === 'function' ? B.c : () => B.c || c.fond, bout = B.main || cb(1), r0 = B.r ?? 0.13;
      this.bras = this.paire((s) => {
        const b = new Boudin({ long: B.l ?? 0.42 }), att = this.groupe(this.gC, s * (C.a(y) - (B.rentre ?? 0.06)), y, B.z ?? 0); att.scale.x = s; att.add(b.groupe); // miroir : mêmes angles à gauche et à droite
        b.figer(BRAS0); b.br = chair.branche(); b.main = new THREE.Group(); b.bout.add(b.main);
        chair.tube(b.groupe, [[0, 0, 0], [0, -b.long, 0]], r0, B.r1 ?? 0.115, cb, { s: [1, 1, B.plat ?? 1], os: b.os, br: b.br, k: B.k ?? 0.13, poil: B.poil ?? 0.85, seg: 6 }).membre = s < 0 ? 1 : 2;
        if (B.batirMain) B.batirMain(this, b.main, s, b.br); else { const r = B.rm ?? 0.125; chair.boule(b.main, bout, { p: [0, -r * 0.25, 0], s: [r, r * 0.95, r * (B.plat ?? 1)], br: b.br, k: 0.06, poil: 0.6 }); }
        return b;
      });
      [this.brasG, this.brasD] = this.bras;
    }
    if (c.pattes !== null) {
      const j = this.corps.position.y, r = J.r ?? 0.155, cj = J.c || c.fond, pied = J.pied || cj, h = J.h ?? r * 0.66;
      this.jambes = this.paire((s) => {
        const x = J.x ?? C.a(C.H * 0.18) * 0.52, y = j + 0.1, b = new Boudin({ long: y - h - 0.012, nb: 2 }), att = this.groupe(this.racine, s * x, y, J.z ?? 0); att.scale.x = s; att.add(b.groupe); // plante des pieds au ras du sol
        b.figer(0); b.pli.k = 160; b.pli.c = 10; b.br = chair.branche();
        chair.tube(b.groupe, [[0, 0.04, 0], [0, -b.long, 0]], r, r * 0.94, () => cj, { os: b.os, br: b.br, k: J.k ?? 0.1, poil: 0.7, seg: 3 }).membre = s < 0 ? 3 : 4;
        if (J.batir) J.batir(this, b.bout, s, b.br); else chair.boule(b.bout, pied, { p: [0, 0, r * 0.36], s: [r * 1.08, h, r * 1.42], br: b.br, k: 0.07, poil: 0.5 });
        this.separer(b, att, x, s); return b;
      });
    }
  }
  // Mesure ce qui dépasse vers l'intérieur (jambe, pied, orteils, griffes) et écarte la jambe juste assez pour laisser un jour entre les deux
  separer(b, att, x, s) {
    att.updateMatrixWorld(true); const v = new THREE.Vector3(), I = att.matrixWorld.clone().invert(), M = new THREE.Matrix4(); let d = 0;
    for (const q of this.chair.prims) if (q.br === b.br) { M.copy(I).multiply(q.noeud.matrixWorld).multiply(q.L); if (q.pts) for (let i = 0; i < q.ray.length; i++) d = Math.max(d, q.ray[i] - v.set(q.pts[i * 3], q.pts[i * 3 + 1], q.pts[i * 3 + 2]).applyMatrix4(M).x); else if (q.r) { const e = M.elements; d = Math.max(d, Math.hypot(e[0] * q.r[0], e[4] * q.r[1], e[8] * q.r[2]) - e[12]); } }
    b.bout.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; M.copy(I).multiply(o.matrixWorld); for (let i = 0; i < P.count; i += 2) d = Math.max(d, -v.fromBufferAttribute(P, i).applyMatrix4(M).x); });
    att.position.x = s * Math.max(x, d + JOUR + (this.f.pieds || this.c.humain ? 0.03 : 0)); /* chaussé, le pied prend plus de place */ att.updateMatrixWorld(true);
  }
  // Une fois les chaussures, les bottes ou les volants posés, s'il ne reste qu'un fil entre les deux pieds, les jambes s'écartent encore un peu
  degager() {
    if (!this.jambes) return; const v = new THREE.Vector3(), M = new THREE.Matrix4(); this.racine.updateMatrixWorld(true); let manque = 0;
    for (const b of this.jambes) { const att = b.groupe.parent, I = att.matrixWorld.clone().invert(); let d = 0; b.groupe.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh) return; const P = o.geometry.attributes.position; M.copy(I).multiply(o.matrixWorld); for (let i = 0; i < P.count; i++) d = Math.max(d, -v.fromBufferAttribute(P, i).applyMatrix4(M).x); }); manque = Math.max(manque, d + JOUR - Math.abs(att.position.x)); }
    for (const o of this.racine.children) { if (!o.isSkinnedMesh || o === this.peau || o === this.poils) continue; const P = o.geometry.attributes.position; let x = 9; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > 0.03 && y < this.jambe * 0.5) x = Math.min(x, Math.abs(P.getX(i))); } manque = Math.max(manque, 0.045 - x); } // pantalon large
    if (manque > 0) for (const b of this.jambes) { const x = b.groupe.parent.position; x.x += Math.sign(x.x) * Math.min(manque, 0.08); }
  }
  // Taille la peau (ou la reprend si un autre exemplaire l'a déjà taillée), puis la coud sur les os
  coudre() {
    const { c, chair, hd, f } = this; this.racine.updateMatrixWorld(true);
    const S = MATIERES[this.matiere], N = NIVEAUX[this.niveau], cle = [this.cle, f.robe, f.tete ? 1 : 0, f.pieds ? 1 : 0, this.niveau].join('.');
    if (!peaux.has(cle)) {
      chair.figer(); const t = this.tete.matrixWorld.elements, masque = (x, y, z) => this.rase(x - t[12], y - t[13], z - t[14]);
      const g = chair.habiller(chair.tailler(N.pas), { teinte: this.teinte, masque }), n = N.couches, i = new THREE.InstancedBufferGeometry();
      for (const a of ['position', 'normal', 'color', 'aPeint', 'aPoil', 'skinIndex', 'skinWeight']) i.setAttribute(a, g.attributes[a]);
      i.setIndex(g.index); i.setAttribute('aCouche', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, q) => ((q + 1) / n) ** 0.85)), 1)); i.instanceCount = n; i.userData.partage = true;
      ranger(peaux, cle, { g, i }, this.niveau ? 120 : 24);
    }
    const { g, i } = peaux.get(cle), T = this.T, C = this.C, V4 = (V) => ({ value: new THREE.Vector4(V.D, V.H, V.m, V.n) }), O = (n) => ({ value: new THREE.Vector3().setFromMatrixPosition(n.matrixWorld) });
    Object.assign(this.uPeau, { uToileT: { value: this.toile('tete', T, c.fond, c.peindreT, true) }, uToileC: { value: c.tronc ? this.toile('tronc', C, c.fond, c.peindreC, true) : null }, uVT: V4(T), uVC: V4(C), uOT: O(this.tete), uOC: O(this.corps) });
    this.tissu = { g, cle }; // la peau sert de patron aux vêtements
    const os = new THREE.Skeleton(chair.os), mettre = (geom, m) => { const x = new THREE.SkinnedMesh(geom, m); x.bind(os, new THREE.Matrix4()); x.frustumCulled = false; x.userData.libre = true; this.racine.add(x); return x; };
    this.os = os; this.mats.set('peau', draper(nouvelle(this.matiere, hd), this.matiere, { chair: this.uPeau, fin: hd }));
    this.peau = mettre(g, this.mats.get('peau')); this.peau.castShadow = true;
    if (S.poil) { this.mats.set('poils', draper(nouvelle(this.matiere, hd), this.matiere, { chair: this.uPeau, couches: true, fin: hd })); this.poils = mettre(i, this.mats.get('poils')); this.poils.castShadow = false; this.poils.renderOrder = 1; }
  }
  // Longueur du poil selon l'endroit : ras autour des yeux, de la bouche et du nez
  rase(x, y, z) {
    if (z < 0.05) return 1; const { c } = this; let k = 1; const ov = (cx, cy, a, b, v) => { const q = ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2; k = Math.min(k, v + (1 - v) * lisse((q - 0.7) / 1.1)); };
    for (const [ex, ey, rx, ry] of c.yeux) for (const s of [-1, 1]) ov(s * ex, this.fy(ey), rx * 1.45, ry * 1.3, 0.12);
    if (c.bouche) { const l = c.bouche.l ?? 0.5; ov(0, this.fy(c.bouche.y), l * 0.52, l * 0.3, 0.05); ov(0, this.fy(c.bouche.y) + l * 0.22, l * 0.36, l * 0.24, 0.12); }
    if (c.joues) for (const s of [-1, 1]) ov(s * c.joues.x, this.fy(c.joues.y), 0.12, 0.08, 0.15);
    return k * (y > 0 && y < this.T.H ? 0.62 + 0.38 * lisse((Math.hypot(x, (y - this.T.H * 0.45) * 1.1) - 0.2) / 0.45) : 1);
  }

  // ---------- visage ----------
  batirVisage() {
    const { c, T } = this;
    this.lentilles = [];
    const ajouter = (x, y, rx, ry, rot, cote) => {
      const g = this.surFace(new THREE.Group(), x, y, -rx * 0.12); if (rot) g.rotateZ(rot);
      const o = { g, rx, ry, x, y, s: cote, base: g.position.clone(), rot, etats: {} }; this.yeux.push(o); this.lentilles.push(o); return o;
    };
    for (const [x, k, rx, ry, rot = 0] of c.yeux) { const y = this.fy(k); if (x === 0) ajouter(0, y, rx, ry, rot, 0); else this.paire((s) => ajouter(s * x, y, rx, ry, -s * rot, s)); }
    const b = c.bouche; this.yb = this.fy(b?.y ?? 0.35);
    if (b && !b.bec) { this.bL = b.l ?? this.w * 0.75; this.dessinerBouche(); }
    if (c.joues) this.joues = this.paire((s) => this.decal(s * c.joues.x, this.fy(c.joues.y), c.joues.l ?? 0.2, (c.joues.l ?? 0.2) * 0.62, (g, W, H) => { g.fillStyle = c.joues.c || '#F2647F'; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.44, H * 0.42, 0, 0, 7); g.fill(); }, 128));
  }
  decal(cx, cy, w, h, dessiner, res = 256, off = 0.007) {
    const g = this.T.decal(cx, cy, w, h, off), map = toileTexture(res, Math.round((res * h) / w), (k, W, H) => { k.lineCap = k.lineJoin = 'round'; dessiner(k, W, H); });
    const m = maille(g, this.matMap('d' + this.mats.size, map, { trans: true, rug: 0.45 }), { p: g.userData.centre, ombre: false });
    m.renderOrder = 2; this.tete.add(m); return m;
  }
  dessinerBouche(style = this.c.bouche.style || 'sourire') {
    const N = 8, L = this.bL, off = 0.008; this.mBouche?.removeFromParent();
    const map = toileTexture(1024, 256, (k) => { k.lineCap = k.lineJoin = 'round'; BOUCHES.forEach((nom, i) => { k.save(); k.translate((i % 4) * 256, Math.floor(i / 4) * 128); k.beginPath(); k.rect(0, 0, 256, 128); k.clip(); k.scale(256, 256); dessinBouche(k, nom, style); k.restore(); }); });
    map.repeat.set(4 / N * 0.5, 0.5);
    const g = this.T.decal(this.c.bouche.x || 0, this.yb, L, L / 2, off);
    this.mBouche = maille(g, this.matMap('bouche', map, { trans: true, rug: 0.4 }), { p: g.userData.centre, ombre: false }); this.mBouche.renderOrder = 3; this.tete.add(this.mBouche);
  }
  levres(nom) {
    if (nom === this.levre) return; this.levre = nom;
    if (this.mBouche) { const i = Math.max(0, BOUCHES.indexOf(nom)); this.mBouche.material.map.offset.set((i % 4) / 4, i < 4 ? 0.5 : 0); }
  }
  // Chaque expression est une forme d'œil à part, fabriquée la première fois qu'elle sert.
  regard0(etat) {
    if (etat === this.etatYeux) return; this.etatYeux = etat;
    for (const o of this.yeux) {
      if (!o.etats[etat]) { const g = finesse(this.fin, () => this.oeil(o, etat)); o.etats[etat] = g; o.g.add(g); if (this.def) { souder(o.g); this.def.habiller(g); } }
      for (const [k, g] of Object.entries(o.etats)) g.visible = k === etat;
    }
  }
  oeil(o, etat) {
    const { rx, ry, s } = o, propre = this.c.oeil?.(this, o, etat); if (propre) return propre; // certains corps dessinent leurs propres yeux
    const g = new THREE.Group(), rz = rx * 0.5, plat = (x, y) => rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2));
    const trait = (pts, k = 0.17) => g.add(this.piece(fuseau(pts.map(([x, y]) => [x * rx, y * ry, plat(x * rx * 0.7, 0) * 0.75 + 0.012]), rx * k, rx * k, { seg: 14, cotes: 8 }), MARINE, { ombre: false }));
    const bouchon = (x, y, k = 0.17) => g.add(this.piece(geo.boule(8), MARINE, { p: [x * rx, y * ry, plat(x * rx * 0.7, 0) * 0.75 + 0.012], s: rx * k, ombre: false }));
    const relie = (sh, c, k) => g.add(this.piece(relief(sh, 0.3, 0.12), c, { p: [0, 0, rz * 0.55], s: k, ombre: false }));
    if (etat === 'joie') { trait([[-0.95, -0.35], [-0.55, 0.22], [0, 0.42], [0.55, 0.22], [0.95, -0.35]]); bouchon(-0.95, -0.35); bouchon(0.95, -0.35); return g; }
    if (etat === 'ferme') { trait([[-0.95, 0.05], [-0.5, -0.28], [0, -0.4], [0.5, -0.28], [0.95, 0.05]]); bouchon(-0.95, 0.05); bouchon(0.95, 0.05); return g; }
    if (etat === 'etoile') { relie(etoile(5, 1, 0.5), '#FFC233', Math.max(rx, ry) * 1.05); return g; }
    if (etat === 'coeur') { relie(coeur(), '#F0386B', Math.max(rx, ry) * 0.95); return g; }
    if (etat === 'croix') { relie(croixForme(), MARINE, Math.max(rx, ry) * 0.72); return g; }
    // Œil taillé par une paupière : droite, fâchée (vers le nez) ou triste (vers l'extérieur)
    const coupe = { mi: () => 0.06, fache: (x) => 0.32 + 0.5 * x * (s || 1) * (s ? 1 : 0), triste: (x) => 0.36 - 0.48 * x * s, malin: (x) => 0.12 + 0.22 * x * s }[etat];
    const iris = this.robe.iris || this.c.iris || '#5667D8', globe = this.piece(geo.boule(26), (x, y, z) => fondre(MARINE, iris, Math.max(0, z) * lisse((-y - 0.12) / 0.75) * 0.85), { ombre: false }), p = globe.geometry.attributes.position;
    if (coupe) for (let i = 0; i < p.count; i++) { const y = coupe(p.getX(i)); if (p.getY(i) > y) p.setY(i, y); }
    const cerne = this.c.cerne || (clarte(this.fond) < 0.09 ? fondre(this.fond, '#FFFFFF', 0.42) : null); if (cerne) g.add(this.piece(geo.boule(22), cerne, { p: [0, 0, -rz * 0.3], s: [rx * 1.13, ry * 1.1, rz * 0.98], ombre: false })); // sur un pelage sombre, un liseré clair détache l'œil
    globe.scale.set(rx, ry, rz); if (coupe) globe.geometry.computeVertexNormals(); g.add(globe);
    if (coupe) {
      const l = this.piece(geo.boule(26), this.c.paupiere ? this.teintes(this.c.paupiere) : nuance(this.fond, 0.86), { ombre: false }, 'corps'), q = l.geometry.attributes.position;
      for (let i = 0; i < q.count; i++) { const y = coupe(q.getX(i)) - 0.03; if (q.getY(i) < y) q.setY(i, y); }
      l.geometry.computeVertexNormals(); l.scale.set(rx * 1.07, ry * 1.05, rz * 1.12); g.add(l);
    }
    const eclat = (x, y, a, b, c) => { if (coupe && y + b * 0.6 > coupe(x)) return; g.add(this.piece(geo.boule(12), c, { p: [x * rx, y * ry, plat(x * rx, y * ry) * 0.96], s: [a * rx, b * ry, rz * 0.13], r: [-y * 0.5, x * 0.6, 0.35], ombre: false }, 'lueur')); };
    eclat(-0.28, coupe ? -0.2 : 0.42, 0.3, 0.27, BLANC); eclat(0.34, -0.48, 0.17, 0.15, '#7C79B8'); if (!coupe) eclat(-0.02, 0.04, 0.09, 0.07, BLANC);
    return g;
  }

  // ---------- commandes ----------
  // mode : ce que fait le personnage en continu (repos, pense, repondu, joie, peine)
  passer(mode) { if (mode === this.mode) return this; this.mode = mode; this.tMode = 0; this.faitsMode = new Set(); this.geste = null; this.def.choc(0.35); return this; }
  // geste : une petite scène unique (salut, tic, joie…) qui prend le dessus puis s'efface
  faire(nom, d) { const f = this.car.gestes[nom] || GENERIQUES[nom]; if (!f) return this; const l = d ?? f[0]; this.geste = { nom, f: f[1], d: l > 0 ? l : 2.2, t: 0 }; this.faits = new Set(); this.vol = null; return this; }
  // mood : des éléments apparaissent autour du personnage pendant qu'il joue l'émotion, puis s'en vont
  mood(id, { elements = true, d = HUMEUR, fort = false } = {}) {
    if (Object.hasOwn(SUPERS, id)) return this.superMood(id, elements, fort); const m = MOODS[id]; if (!m) return this; this.finirMood();
    if (elements) { // on les pose comme un accessoire « autour », mais dans un groupe à part
      const garde = [this.dehors, this.tics, this.ballants]; this.dehors = null; this.tics = []; this.ballants = [];
      finesse(this.fin, () => ACCESSOIRES.aura[m.a].poser(this)); const g = this.dehors; souder(g);
      this.humeur = { g, tics: this.tics, ballants: this.ballants, t: 0, d }; [this.dehors, this.tics, this.ballants] = garde; if (this.dehors) this.dehors.visible = false; g.scale.setScalar(0.001);
    }
    if (m.cri) this.dire('cri', m.cri); this.geste = { nom: `mood ${id}`, f: HUMEURS[id], d, t: 0 }; this.faits = new Set(); this.vol = null; return this;
  }
  superMood(id, plein, fort) {
    if (!JEUX) { this.finirMood(); const n = this.demande; chargerSupers().then(() => JEUX && !this.jete && n === this.demande && this.superMood(id, plein, fort)); return this; } // (un autre mood demandé entre-temps passe devant)
    const m = SUPERS[id]; this.finirMood(); this.humeur = { g: this.groupe(this.objet), objets: new Map(), tics: [], ballants: [], t: 0, d: m.d, plein, fort, scene: true }; if (this.dehors) this.dehors.visible = false; if (this.objetMain) this.objetMain.visible = false;
    if (m.cri) this.dire('cri', m.cri); this.geste = { nom: `super ${id}`, f: JEUX[id], d: m.d, t: 0 }; this.faits = new Set(); this.vol = null; return this;
  }
  bruit(nom) { this.dire('bruit', nom); }
  coup(type) { this.surCoup?.(type); }
  // Écrasé par la masse d'un barbare, puis regonflé
  aplatir(retard = 0) { this.plat = { t: -retard, d: 2.4 }; }
  finirMood() { const h = this.humeur; this.demande = (this.demande || 0) + 1; if (!h) return; this.humeur = null; if (h.scene) { h.objets.forEach(jeterPerso); h.teint?.forEach(([m, c, e]) => { m.color.copy(c); if (e) m.emissive.copy(e); }); if (this.objetMain) this.objetMain.visible = true; if (this.geste?.nom.startsWith('super ')) this.geste = null; } jeterPerso(h.g); if (this.dehors) this.dehors.visible = true; }
  ticMood(dt, p) {
    const h = this.humeur; h.t += dt; if (h.t >= h.d) return this.finirMood(); if (h.scene) return;
    const a = Math.min(1, h.t / 0.38), z = Math.min(1, (h.d - h.t) / 0.3), k = Math.max(0.001, (1 + 2.2 * (a - 1) ** 3 + 1.2 * (a - 1) ** 2) * z * z * (3 - 2 * z)), y = this.hauteur * 0.52; // ils jaillissent du ventre
    h.g.scale.setScalar(k); h.g.position.y = y * (1 - k); for (const f of h.tics) f(this.t, dt, p); for (const b of h.ballants) b.tic(dt);
  }
  get enAction() { return !!this.geste || !!this.vol; }
  bondir(h = 0.6, d = 0.5) { this.vol = { t: 0, h, d }; this.def.elan(0.9); }
  dire(quoi, ...a) { this.surSon?.(quoi, ...a); }
  emettre(type, n = 1, o = {}) { (this.bouffees ||= new Bouffees(this.objet)).emettre(type, n, { y: this.hauteur * 0.8, ...o }); }

  // Une main ne traverse jamais le ventre : si la pose la met dedans, le bras passe un peu plus devant
  ecarter(a) {
    const B = this.c.bras, C = this.C, y0 = C.H * B.y, x0 = C.a(y0) - (B.rentre ?? 0.06), L = this.brasG.long * a[3], m = (B.rm ?? 0.125) * 0.85;
    if (a[2] < 0) return; // main dans le dos : elle y reste
    for (let n = 0; n < 12; n++) {
      let dedans = false;
      for (const s of [0.6, 1]) { const q = (a[1] || 1e-4), R = L / q, u = R * (1 - Math.cos(q * s)), v = -R * Math.sin(q * s), ca = Math.cos(a[0]), sa = Math.sin(a[0]), x = x0 + u * ca - v * sa, w = u * sa + v * ca, y = y0 + w * Math.cos(a[2]), z = -w * Math.sin(a[2]) + (B.z ?? 0), t = (2 * y) / C.H - 1; if (Math.abs(t) < 0.98 && (x / (C.a(y) + m)) ** 2 + (z / (C.a(y) * C.D + m)) ** 2 < 1 && x < x0 - 0.02) dedans = true; }
      if (!dedans) return; a[2] += 0.12;
    }
  }

  // ---------- à chaque image ----------
  tic(dt) {
    this.t += dt; this.tMode += dt;
    const { t, def: d, R, car } = this, p = Object.assign(this.p, poseNeutre());
    if (this.tient) p.d = [...TENIR];
    const x = this; // « x » dans les fiches de caractère
    x.une = (cle, vrai, f) => { if (vrai && !this.faits.has(cle)) { this.faits.add(cle); f(); } };
    car.repos(t, p, x);
    if (this.tient && this.mode !== 'joie' && !this.geste) { p.d = [...TENIR]; p.d[0] += 0.1 * Math.sin(t * 2.1); }
    if (this.mode !== 'repos') {
      const une = x.une; x.une = (cle, vrai, f) => { if (vrai && !this.faitsMode.has(cle)) { this.faitsMode.add(cle); f(); } };
      (car[this.mode] || GENERIQUES.modes[this.mode])?.(this.tMode, p, x); x.une = une;
    }
    if (this.geste) { const g = this.geste; g.t += dt; const k = Math.min(1, g.t / g.d); g.f(k, p, x, g.t); if (k >= 1 && this.geste === g) this.geste = null; } else if (!this.calme && ['repos', 'pense'].includes(this.mode)) {
      this.prochain -= dt; if (this.prochain < 0) { this.prochain = (car.rythme || 6) * (0.6 + Math.random() * 0.9); this.faire(car.gestes.bis && Math.random() < 0.45 ? 'bis' : 'tic'); }

    }
    assainir(p);
    if (this.plat) { const P = this.plat; P.t += dt; if (P.t > 0) { const k = P.t < 0.09 ? P.t / 0.09 : P.t < P.d - 0.25 ? 1 : Math.max(0, (P.d - P.t) / 0.25); p.sy *= 1 - 0.8 * k; p.sx *= 1 + 0.45 * k; p.yeux = 'croix'; p.bouche = 'langue'; p.dy = 0; if (P.t < 0.09 + dt) this.emettre('etoile', 3); if (P.t >= P.d) { this.plat = null; d.elan(1.1); this.dire('pop'); } } }
    // Vol : trajectoire du saut, écrasement à l'arrivée
    let dy = p.dy;
    if (this.vol) { const v = this.vol; v.t += dt; const k = v.t / v.d; if (k >= 1) { this.vol = null; d.choc(0.9 + v.h * 0.5); this.surSol?.(); } else { dy += 4 * v.h * k * (1 - k); p.jg = [0.3, -0.7, 0.35, 1.1]; p.jd = [0.3, -0.7, -0.2, 1.1]; } }
    d.etire.cible = p.e; d.pliX.cible = p.px; d.pliZ.cible = p.pz; d.torsion.cible = p.to;
    this.racine.position.y += (dy - this.racine.position.y) * (this.vol || dy === 0 ? 1 : Math.min(1, dt * 14)); this.racine.position.x = p.dx; this.racine.position.z = 0;
    if (p.pivot) { const h = p.pivot * this.hauteur; this.racine.position.x += h * Math.sin(p.rz); this.racine.position.y = dy + h * (1 - Math.cos(p.rz) * Math.cos(p.rx)); this.racine.position.z = -h * Math.sin(p.rx); } // pirouette autour du ventre, pas des pieds
    this.racine.rotation.set(p.rx, p.ry, p.rz); { const z = Math.max(0.02, (R.z.cible = p.z, R.z.tic(dt))); this.racine.scale.set(z * p.sx, z * p.sy, z * p.sx); }
    R.tx.cible = p.tx; R.ty.cible = p.ty; R.tz.cible = p.tz;
    if (this.c.tronc) this.tete.rotation.set(R.tx.tic(dt), R.ty.tic(dt), R.tz.tic(dt)); else this.tete.rotation.set(R.tx.tic(dt) * 0.6, R.ty.tic(dt) * 0.8, R.tz.tic(dt) * 0.6);
    if (this.bras) { this.ecarter(p.g); this.ecarter(p.d); this.brasG.viser(p.g[0], p.g[1], -p.g[2], p.g[3]); this.brasD.viser(p.d[0], p.d[1], -p.d[2], p.d[3]); }
    if (this.jambes) { const air = Math.min(1, Math.max(0, this.racine.position.y) * 3); [p.jg, p.jd].forEach((j, i) => this.jambes[i].viser(j[0] + air * 0.2, j[1] - air * 0.4, -j[2], j[3])); }
    // Inertie : tout ce qui bouge laisse le haut du corps et les accessoires en arrière
    const w = this.objet.getWorldPosition(new THREE.Vector3()); w.y += this.racine.position.y;
    if (this.avantPos && dt > 0.0005) {
      const v = w.clone().sub(this.avantPos).divideScalar(dt); if (v.length() > 30) v.set(0, 0, 0);
      const dv = v.clone().sub(this.vit); this.vit.copy(v); dv.clampLength(0, 8);
      dv.applyQuaternion(this.objet.getWorldQuaternion(new THREE.Quaternion()).invert());
      d.pliX.pousser(-dv.x * 0.8); d.pliZ.pousser(-dv.z * 0.8);
      for (const b of this.ballants) b.secouer(dv.x * 0.9, dv.y * 0.8, dv.z * 0.9);
      this.bras?.forEach((b) => b.angle.pousser(-dv.y * 0.5));
    }
    this.avantPos = w;
    // Regard, clignements, expressions
    if (Math.random() < dt * 0.45 && !this.calme) { R.gx.cible = (Math.random() - 0.5) * 1.6; R.gy.cible = (Math.random() - 0.5) * 0.9; }
    if (p.gx !== null) { R.gx.cible = p.gx; R.gy.cible = p.gy ?? 0; }
    this.clin -= dt; const cl = this.clin < 0 ? Math.max(0.07, Math.abs(this.clin + 0.07) / 0.07) : 1; if (this.clin < -0.14) this.clin = 1.6 + Math.random() * 3.6;
    this.regard0(p.yeux); this.levres(p.bouche); R.o.cible = p.o; R.b.cible = p.b;
    const o = R.o.tic(dt), b = R.b.tic(dt), gx = R.gx.tic(dt), gy = R.gy.tic(dt), peutCligner = !['joie', 'ferme', 'etoile', 'coeur', 'croix'].includes(p.yeux);
    this.yeux.forEach((y, i) => { const c1 = this.c.clinAlterne ? (Math.floor(t * 0.7) % this.yeux.length === i ? cl : 1) : cl; y.g.scale.set(0.5 + o * 0.5, Math.max(0.06, o * (peutCligner ? c1 : 1)), 1); y.g.position.set(y.base.x + gx * y.rx * 0.22, y.base.y + gy * y.ry * 0.16, y.base.z); });
    if (this.mBouche) this.mBouche.scale.set(0.7 + b * 0.3, b, 1);
    if (this.bec) this.bec.rotation.x = ({ rire: 0.62, oh: 0.4, parle: 0.3, langue: 0.5, grimace: 0.18 }[p.bouche] || 0) * b;
    if (this.objetMain) this.objetMain.rotation.set(this.brasD.avant.v * -1 + 0.1, 0, -this.brasD.angle.v - this.brasD.pli.v - 0.14, 'ZXY'); // l'objet reste debout quoi que fasse le bras
    for (const f of this.tics) f(t, dt, p);
    if (this.humeur) this.ticMood(dt, p);
    for (const m of [...(this.bras || []), ...(this.jambes || []), ...this.ballants]) m.tic(dt);
    this.bouffees?.tic(dt); d.tic(dt);
  }
  detruire() { this.jete = true; this.bouffees?.detruire(); this.def.detruire(); jeterPerso(this.objet); this.os?.dispose?.(); this.mats.forEach((m) => { if (m.map && !m.map.userData.commun) m.map.dispose(); m.dispose(); }); }
}
// Un personnage, ou une pièce de jeu quand la fiche en demande une
export const creer = (fiche, o) => (CORPS[fiche?.p]?.pion ? new Pion(fiche, o) : new Perso(fiche, o));
function jeterPerso(racine) { racine.traverse((o) => { if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose(); }); racine.removeFromParent(); }

// ---------- bouches ----------
export const BOUCHES = ['repos', 'rire', 'oh', 'triste', 'plat', 'grimace', 'langue', 'parle'];
const GORGE = '#6B1B3F', LANGUE = '#FF7E93';
// Repère : 1 de large, 0.5 de haut, centre (0.5, 0.25)
function dessinBouche(c, nom, style) {
  const tr = (w = 0.026) => { c.lineWidth = w; c.strokeStyle = MARINE; c.stroke(); };
  const arc = (l, y, d) => { c.beginPath(); c.moveTo(0.5 - l, y); c.quadraticCurveTo(0.5, y + d, 0.5 + l, y); };
  const fossettes = (l, y) => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.5 + s * (l - 0.018), y + 0.022); c.quadraticCurveTo(0.5 + s * (l + 0.012), y + 0.004, 0.5 + s * (l + 0.03), y - 0.018); tr(0.022); } };
  const ouverte = (l, y, d, { langue = 0.55, dents = false } = {}) => {
    const T = () => { c.beginPath(); c.moveTo(0.5 - l, y); c.quadraticCurveTo(0.5, y + d * 0.16, 0.5 + l, y); c.bezierCurveTo(0.5 + l * 0.95, y + d * 1.28, 0.5 - l * 0.95, y + d * 1.28, 0.5 - l, y); c.closePath(); };
    T(); c.fillStyle = GORGE; c.fill(); c.save(); c.clip(); c.fillStyle = LANGUE; c.beginPath(); c.ellipse(0.5, y + d * 1.02, l * langue, d * 0.42, 0, 0, 7); c.fill();
    if (dents) { c.fillStyle = BLANC; c.fillRect(0, y - 0.02, 1, d * 0.3); }
    if (style === 'vampire') { c.fillStyle = '#FFF4E0'; for (const s of [-1, 1]) { const x = 0.5 + s * l * 0.56; c.beginPath(); c.moveTo(x - 0.035, y); c.lineTo(x, y + d * 0.52); c.lineTo(x + 0.035, y); c.fill(); c.lineWidth = 0.012; c.strokeStyle = MARINE; c.stroke(); } }
    c.restore(); T(); tr();
  };
  if (style === 'vampire' && ['repos', 'parle', 'rire', 'langue'].includes(nom)) { ouverte(nom === 'repos' ? 0.27 : 0.32, 0.12, nom === 'repos' ? 0.2 : 0.29); return fossettes(nom === 'repos' ? 0.27 : 0.32, 0.12); }
  if (style === 'dents' && nom === 'repos') nom = 'grimace'; if (style === 'plat' && nom === 'repos') nom = 'plat';
  if (nom === 'repos') {
    if (style === 'chat') { c.beginPath(); c.moveTo(0.34, 0.21); c.bezierCurveTo(0.35, 0.33, 0.49, 0.33, 0.5, 0.21); c.bezierCurveTo(0.51, 0.33, 0.65, 0.33, 0.66, 0.21); return tr(); }
    if (style === 'large') { arc(0.4, 0.17, 0.26); tr(0.024); return fossettes(0.4, 0.17); }
    if (style === 'ouvert') return ouverte(0.11, 0.18, 0.13);
    if (style === 'ravi') return ouverte(0.2, 0.15, 0.2);
    if (style === 'mince') { arc(0.18, 0.22, 0.1); return tr(); }
    arc(0.15, 0.2, 0.18); return tr();
  }
  if (nom === 'rire') return ouverte(style === 'large' ? 0.36 : 0.27, 0.1, 0.31);
  if (nom === 'parle') return ouverte(0.17, 0.17, 0.17);
  if (nom === 'oh') { c.beginPath(); c.ellipse(0.5, 0.25, 0.085, 0.115, 0, 0, 7); c.fillStyle = GORGE; c.fill(); c.save(); c.clip(); c.fillStyle = LANGUE; c.beginPath(); c.ellipse(0.5, 0.35, 0.07, 0.05, 0, 0, 7); c.fill(); c.restore(); c.beginPath(); c.ellipse(0.5, 0.25, 0.085, 0.115, 0, 0, 7); return tr(); }
  if (nom === 'triste') { arc(0.17, 0.32, -0.19); return tr(); }
  if (nom === 'plat') { c.beginPath(); c.moveTo(0.36, 0.25); c.quadraticCurveTo(0.47, 0.215, 0.55, 0.25); c.quadraticCurveTo(0.6, 0.27, 0.64, 0.24); return tr(); }
  if (nom === 'grimace') { c.beginPath(); c.roundRect(0.28, 0.16, 0.44, 0.17, 0.08); c.fillStyle = BLANC; c.fill(); tr(); c.beginPath(); c.moveTo(0.29, 0.245); c.lineTo(0.71, 0.245); for (const q of [0.39, 0.5, 0.61]) { c.moveTo(q, 0.165); c.lineTo(q, 0.325); } return tr(0.014); }
  if (nom === 'langue') { arc(0.2, 0.17, 0.16); tr(); c.beginPath(); c.moveTo(0.47, 0.245); c.bezierCurveTo(0.45, 0.47, 0.66, 0.47, 0.64, 0.225); c.fillStyle = LANGUE; c.fill(); tr(0.018); c.beginPath(); c.moveTo(0.555, 0.27); c.lineTo(0.56, 0.35); return tr(0.011); }
}

// ---------- gestes communs, quand une fiche n'a pas le sien ----------
const S = Math.sin;
export const GENERIQUES = {
  entree: [0.9, (k, p, x) => { p.e = k < 0.15 ? 0.6 : 1.1; x.une('s', k > 0.12, () => x.bondir(0.7, 0.55)); p.g = [2.3, 0.7, 0, 1.1]; p.d = [2.3, 0.7, 0, 1.1]; p.bouche = 'rire'; }],
  touche: [0.8, (k, p) => { p.e = 1 - 0.4 * S(k * 9) * (1 - k); p.o = 1.35; p.bouche = 'oh'; p.to = 0.8 * S(k * 14) * (1 - k); }],
  chute: [1.4, (k, p) => { p.yeux = 'ouvert'; p.o = 1.5; p.bouche = 'oh'; p.e = 1.25; p.g = [2.6 + 0.5 * S(k * 60), 0.4, 0, 1.3]; p.d = [2.6 - 0.5 * S(k * 60), 0.4, 0, 1.3]; }],
  modes: { repondu: (t, p) => { p.yeux = 'joie'; p.g = [0.9, -1.6, 0.2, 1]; }, joie: (t, p) => { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.25 * Math.abs(S(t * 6)); }, peine: (t, p) => { p.yeux = 'triste'; p.bouche = 'triste'; p.tx = 0.35; p.e = 0.9; } },
};
export { lisse };
