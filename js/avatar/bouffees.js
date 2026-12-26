// Petites choses qui sortent d'un personnage : cœurs, larmes, étincelles, bulles de sommeil…
// Formes et matières sont communes à tous, chaque personnage n'a qu'une poignée de mailles.
import { THREE, geo, relief, coeur, etoile, forme, eclairForme } from './outils.js';

const matiere = new Map();
const M = (c, lum = false) => { const k = c + lum; if (!matiere.has(k)) matiere.set(k, lum ? new THREE.MeshBasicMaterial({ color: c, transparent: true }) : new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, transparent: true })); return matiere.get(k); };
const formes = new Map();
const G = (k, f) => { if (!formes.has(k)) { const g = f(); g.userData.partage = true; formes.set(k, g); } return formes.get(k); };
const lettre = (c) => { // « Z », « ? », « ! » en relief
  if (c === 'z') return relief(forme([[-0.7, 0.9], [0.7, 0.9], [0.7, 0.5], [-0.15, -0.5], [0.7, -0.5], [0.7, -0.9], [-0.7, -0.9], [-0.7, -0.5], [0.15, 0.5], [-0.7, 0.5]]), 0.25, 0.08);
  if (c === '!') return relief(forme([[-0.28, 1], [0.28, 1], [0.16, -0.25], [-0.16, -0.25]]), 0.25, 0.1);
  const s = new THREE.Shape(); s.moveTo(-0.62, 0.45); s.bezierCurveTo(-0.6, 1.2, 0.66, 1.2, 0.66, 0.42); s.bezierCurveTo(0.66, -0.05, 0.17, 0, 0.17, -0.35); s.lineTo(-0.17, -0.35); s.bezierCurveTo(-0.17, 0.12, 0.3, 0.1, 0.3, 0.45); s.bezierCurveTo(0.3, 0.75, -0.24, 0.75, -0.26, 0.45); s.closePath(); return relief(s, 0.25, 0.07);
};
// forme, couleurs, taille, vitesse (x, y, z), gravité, durée
const T = {
  coeur: { g: () => relief(coeur(), 0.4, 0.16), c: ['#F0386B', '#F06AB5'], s: 0.075, v: [0.5, 0.9, 0.3], pes: -0.2, d: 1.5 },
  etoile: { g: () => relief(etoile(), 0.3, 0.12), c: ['#FFC233', '#FFE28A'], s: 0.075, v: [1.5, 1.5, 0.7], pes: 2.2, d: 1.2, lum: true },
  eclat: { g: () => relief(etoile(4, 1, 0.28), 0.1, 0.04), c: ['#FFE28A', '#FFFFFF', '#F9B8E0'], s: 0.07, v: [1.1, 0.8, 0.6], pes: 0.2, d: 1.1, lum: true },
  goutte: { g: () => geo.boule(10), c: ['#63B8F2'], s: 0.045, v: [0.7, 0.8, 0.5], pes: 4, d: 0.9 },
  larme: { g: () => geo.boule(10), c: ['#7CC7F7'], s: 0.05, v: [0.25, 0.1, 0.25], pes: 3, d: 0.9 },
  fumee: { g: () => geo.boule(12), c: ['#E9ECF7', '#CDD3E6'], s: 0.1, v: [0.4, 0.8, 0.5], pes: -0.4, d: 1.1, gonfle: 1.4 },
  flamme: { g: () => geo.cone(8), c: ['#FF8A3D', '#FFC233', '#E8384F'], s: 0.09, v: [0.25, 0.5, 1.8], pes: -1.2, d: 0.6, lum: true },
  zzz: { g: () => lettre('z'), c: ['#8FA8FF', '#B7C6FF'], s: 0.085, v: [0.35, 0.5, 0.1], pes: -0.05, d: 2, gonfle: 0.6 },
  hein: { g: () => lettre('?'), c: ['#FFC233'], s: 0.13, v: [0.25, 0.75, 0.1], pes: 0.4, d: 1.3 },
  hop: { g: () => lettre('!'), c: ['#E8384F'], s: 0.13, v: [0.1, 1.1, 0.1], pes: 1.4, d: 0.9 },
  spore: { g: () => geo.boule(8), c: ['#FFE9B8', '#F9D7E8'], s: 0.032, v: [0.7, 0.6, 0.7], pes: -0.15, d: 2 },
  frite: { g: () => geo.boite(0.1), c: ['#FFC94A', '#F6AE2D'], s: [0.045, 0.24, 0.045], v: [0.9, 2.6, 0.5], pes: 5, d: 1.1 },
  sucre: { g: () => geo.boite(0.2), c: ['#FFFFFF', '#FFF1D6'], s: 0.045, v: [0.9, 1.3, 0.6], pes: 4, d: 0.9 },
  encre: { g: () => geo.boule(10), c: ['#3B2A6B', '#574099'], s: 0.075, v: [0.8, 0.6, 1.2], pes: 2.4, d: 1 },
  plume: { g: () => geo.boule(10), c: ['#A86BA0', '#7B4173'], s: [0.03, 0.08, 0.012], v: [0.8, 0.9, 0.5], pes: 1, d: 1.6 },
  eclair: { g: () => relief(eclairForme(), 0.2, 0.06), c: ['#FFE25A', '#7FD8FF'], s: 0.09, v: [1.2, 0.8, 0.5], pes: 0, d: 0.5, lum: true },
  note: { g: () => geo.boule(10), c: ['#2EBD6B', '#F06AB5', '#FFC233'], s: 0.05, v: [0.5, 0.8, 0.2], pes: -0.2, d: 1.4 },
  bulle: { g: () => geo.boule(14), c: ['#CFE9FF', '#E9D9FF', '#D3F7E4'], s: 0.055, v: [0.25, 0.55, 0.2], pes: -0.25, d: 2.2, op: 0.7 },
  pluie: { g: () => geo.boule(8), c: ['#5EA8E8'], s: [0.016, 0.05, 0.016], v: [0.05, -0.6, 0.05], pes: 3, d: 0.6 },
  mouche: { g: () => geo.boule(8), c: ['#22223B'], s: 0.04, v: [0.2, 0.2, 0.2], pes: 0, d: 0.8 },
  petale: { g: () => geo.boule(8), c: ['#8E1A2A', '#C2304A', '#4A1020'], s: [0.045, 0.06, 0.012], v: [0.6, 0.35, 0.5], pes: 0.7, d: 2 },
  sable: { g: () => geo.boule(6), c: ['#D9C08A', '#C4A468', '#EFE0B4'], s: 0.022, v: [0.7, 0.5, 0.6], pes: 2.2, d: 1.1 },
  confetti: { g: () => geo.boite(0.1), c: ['#E8384F', '#2D6CDF', '#FFC233', '#2EBD6B', '#F06AB5'], s: [0.05, 0.03, 0.012], v: [1.4, 2.2, 1], pes: 3.2, d: 1.6 },
};
export const TYPES = Object.keys(T);

export class Bouffees {
  constructor(parent, max = 26) { this.parent = parent; this.max = max; this.l = []; }
  emettre(type, n = 1, { x = 0, y = 1, z = 0.4, large = 0.25, force = 1, dir = null } = {}) {
    const k = T[type]; if (!k) return;
    for (let i = 0; i < n && this.l.length < this.max; i++) {
      const r = () => Math.random() * 2 - 1, m = new THREE.Mesh(G(type, k.g), M(k.c[i % k.c.length], k.lum).clone());
      const s = Array.isArray(k.s) ? k.s : [k.s, k.s, k.s], v = new THREE.Vector3(r() * k.v[0], k.v[1] * (0.6 + Math.random() * 0.6), (dir ? 1 : r()) * k.v[2]).multiplyScalar(force);
      m.position.set(x + r() * large, y + r() * large * 0.4, z + r() * large * 0.4); m.scale.set(...s); m.rotation.z = r() * 0.4; this.parent.add(m);
      this.l.push({ m, k, v, s, t: -i * 0.03, d: k.d * (0.8 + Math.random() * 0.4), rot: r() * 3 });
    }
  }
  tic(dt) {
    if (!this.l.length) return;
    this.l = this.l.filter((o) => {
      o.t += dt; if (o.t < 0) { o.m.visible = false; return true; } o.m.visible = true;
      const q = o.t / o.d; if (q >= 1) { o.m.material.dispose(); o.m.removeFromParent(); return false; }
      o.v.y -= o.k.pes * dt; o.m.position.addScaledVector(o.v, dt); o.m.rotation.z += o.rot * dt * (o.k.gonfle ? 0.1 : 1);
      const g = (q < 0.18 ? q / 0.18 : 1) * (1 + (o.k.gonfle || 0) * q) * (q > 0.75 ? 1 - (q - 0.75) * 2.4 : 1); o.m.scale.set(o.s[0] * g, o.s[1] * g, o.s[2] * g);
      o.m.material.opacity = (o.k.op || 1) * Math.min(1, (1 - q) * 4); return true;
    });
  }
  detruire() { this.l.forEach((o) => { o.m.material.dispose(); o.m.removeFromParent(); }); this.l = []; }
}
