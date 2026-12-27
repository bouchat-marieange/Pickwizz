// Pack « Bonbons » : sept douceurs au caractère bien trempé (parfois dans le sirop). Les aides de forme viennent du pack WTF.
import { THREE, geo, fuseau, relief, etoile, toileTexture } from '../avatar/outils.js';
import { chaine, rondes, truffe } from '../avatar/corps.js';
import { Volume } from '../avatar/volume.js';
import { minois } from '../avatar/accessoires.js';
import { V3, nappe, tourne, peint, plaque, trace, tenir, doux, cloche, va, deux, bat, R } from './wtf.js';

const { sin: S, cos: C, PI, abs, max, min, floor, sqrt, hypot } = Math, TAU = PI * 2;
const MENTON = [0.15, -0.75, 1.75, 1.3];
const mini = (p, r) => max(r, [0.03, 0.045, 0.062][p.niveau]);
const VERMICELLES = ['#3FA9E8', '#FFD23A', '#FFFFFF', '#5CC98A', '#E8384F', '#9A6BE0'];

export const CORPS = {
  // ---------------------------------------------------------------- Gélatin
  ourson: {
    matiere: 'mouille', fond: '#E8323E', tete: { A: 0.5, H: 0.8, D: 0.86, m: 2.25, n: 2.1, k: -0.08, bosses: [{ x: 0, y: 0.27, z: 0.35, rx: 0.2, ry: 0.15, rz: 0.17, c: '#FF6B6E', k: 0.09 }] }, tronc: { A: 0.45, H: 0.86, D: 0.88, m: 2.3, n: 2.1, k: -0.18 }, pivot: 0.72, cou: 0.82, jambe: 0.2,
    peindreT(t) { t.fondu(0.45, 0.8, '#C81E30'); }, peindreC(t) { t.fondu(0, 0.4, '#FF6B6E'); t.ovale(0, 0.4, 0.25, 0.27, '#FF8A88'); },
    yeux: [[0.215, 0.6, 0.095, 0.138]], paupiere: '#C81E30', bouche: { y: 0.25, l: 0.3, style: 'sourire' }, joues: { x: 0.34, y: 0.4, l: 0.13, c: '#FFB0A0' },
    bras: { y: 0.74, l: 0.25, r: 0.145, r1: 0.14, rm: 0.15, k: 0.14 }, pattes: { r: 0.17, x: 0.24, k: 0.14, batir(p, g, s, br) { p.chair.boule(g, '#E8323E', { p: [0, 0.02, 0.08], s: [0.19, 0.13, 0.22], br, k: 0.12 }); g.add(p.piece(geo.boule(14), '#FF8A88', { p: [0, 0.035, 0.292], s: [0.085, 0.07, 0.02], ombre: false }, 'mouille')); } }, chapeau: { r: 0.8 },
    batir(p) {
      rondes(p, { x: 0.33, y: 0.88, rz: 0.55, r: 0.155, c: '#E8323E', dedans: '#FF8A88', h: 0.06, plat: 0.62 }); truffe(p, 0.43, 0.075, '#A81226', 0.72);
      // des bulles prises dans la gélatine, et l'étoile du moule sur le ventre
      for (const [V, g, l] of [[p.T, p.tete, [[0.36, 0.62, 0.03], [0.66, 0.68, 0.02], [0.3, 0.3, 0.022], [0.74, 0.34, 0.028], [0.9, 0.55, 0.03]]], [p.C, p.gC, [[0.32, 0.6, 0.026], [0.7, 0.3, 0.03], [0.26, 0.28, 0.02], [0.05, 0.5, 0.034], [0.85, 0.62, 0.024]]]]) for (const [u, y, r] of l) { const P = V.P(u, y, -r * 0.35); g.add(p.piece(geo.boule(10), '#FFD0C8', { p: P.toArray(), s: r, ombre: false }, 'mouille')); }
      p.gC.add(p.piece(p.C.plaquer(relief(etoile(5, 1, 0.55), 0.12, 0.1).scale(0.115, 0.115, 0.16), 0, 0.42, 0.004), '#FF6B6E', { ombre: false }, 'mouille'));
      p.chair.boule(p.gC, '#E8323E', { p: [0, 0.2, -0.42], s: 0.12, k: 0.08 });
    },
  },
  // ---------------------------------------------------------------- Glaçage
  donut: {
    matiere: 'vernis', fond: '#E9B56E', sansTete: true, tete: { A: 0.69, H: 1.4, D: 0.4, m: 2, n: 2 }, cou: 0.16, jambe: 0.2,
    yeux: [[0.2, 0.755, 0.098, 0.138]], paupiere: '#F06AAE', bouche: { y: 0.2, l: 0.34, style: 'sourire' }, joues: { x: 0.32, y: 0.31, l: 0.15, c: '#F0508E' },
    bras: { y: 0.42, l: 0.3, r: 0.08, r1: 0.08, rm: 0.11, main: '#FF8FC0', rentre: 0.1 }, pattes: { r: 0.09, x: 0.2, pied: '#C98A45' }, chapeau: { r: 0.6 },
    batir(p) {
      const cy = 0.7, Ro = 0.425, r = 0.265, cercle = (z, k = 1) => Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * TAU; return [S(a) * Ro * k, cy + C(a) * Ro * k, z]; });
      p.T.z = (x, y, off = 0) => 0.045 + sqrt(max(0.0004, (r + off) ** 2 - (hypot(x, y - cy) - Ro) ** 2));
      const bord = (x, y) => 0.015 + 0.045 * S(Math.atan2(x, y - cy) * 9 + 1) + 0.02 * S(Math.atan2(x, y - cy) * 5), rose = (x, y, z) => (z > bord(x, y) ? '#FF8FC0' : '#E9B56E');
      p.chair.tube(p.tete, cercle(0), r, r, rose, { seg: 30, k: 0.05 }); p.chair.tube(p.tete, cercle(0.05), r - 0.008, r - 0.008, rose, { seg: 30, k: 0.02 });
      // vermicelles, posés à la main (et de travers)
      for (let i = 0; i < 46; i++) { const a = i * 2.39996, d = (((i * 0.7548) % 1) - 0.5) * 0.4, x = S(a) * (Ro + d), y = cy + C(a) * (Ro + d); if (abs(x) > 0.06 && abs(x) < 0.34 && y > 0.88 && y < 1.24) continue; if (abs(x) < 0.42 && y < 0.5 && y > 0.12) continue; const n = p.T.NF(x, y), o = p.piece(geo.capsule(1, 2.2, 3, 7), VERMICELLES[i % 6], { s: 0.017, ombre: false }); o.position.set(x, y, p.T.z(x, y) + 0.004); o.quaternion.setFromUnitVectors(V3(0, 0, 1), n); o.rotateZ(i * 1.9); o.updateMatrix(); p.tete.add(o); }
      const g = p.groupe(p.tete, 0, 0.98, 0.02); g.add(p.piece(geo.boule(12), '#FFD0E6', { p: [-0.36, 0.17, 0.2], s: [0.035, 0.09, 0.02], r: [0, 0, 0.75], ombre: false }, 'mouille')); // le reflet du sucre
      // le trou de mémoire : quand il cherche, un point d'interrogation y tourne (canal « ai »)
      const q = p.groupe(p.tete, 0, cy, 0), h = trace([[-0.07, 0.05], [0, 0.125, -0.07, 0.125], [0.07, 0.05, 0.07, 0.125], [0.018, -0.03, 0.07, 0.0], [0.018, -0.06], [-0.018, -0.06], [-0.018, -0.02], [0.034, 0.05, 0.034, 0.02], [0, 0.088, 0.034, 0.088], [-0.034, 0.05, -0.034, 0.088], [-0.07, 0.05]]); q.add(p.piece(plaque(h, 0.03, 0.012), '#6B3FB0', { ombre: false }), p.piece(geo.boule(10), '#6B3FB0', { p: [0, -0.105, 0], s: 0.026, ombre: false })); let v = 0; p.anime((t, dt, k) => { v += (max(0, k.ai) - v) * min(1, dt * 12); q.scale.setScalar(max(0.001, v)); q.visible = v > 0.03; q.rotation.y = 0.7 * S(t * 3); q.rotation.z = 0.15 * S(t * 2.2); });
    },
  },
  // ---------------------------------------------------------------- Cerise
  cupcake: {
    matiere: 'pate', fond: '#F3CF94', tete: { A: 0.53, H: 1.0, D: 0.96, m: 4, n: 2, k: 0.14 }, cou: 0.3, jambe: 0.2,
    peindreT(t) { t.fondu(0.55, 1.0, '#E5B06A'); for (const [d, y] of [[0.62, 0.62], [-0.7, 0.7], [0.9, 0.55], [-0.95, 0.75], [0.45, 0.85], [-0.42, 0.88]]) t.ovale(d, y, 0.025, 0.02, '#D99A50', { tour: true }); },
    yeux: [[0.2, 0.665, 0.098, 0.14]], paupiere: '#E5B06A', bouche: { y: 0.505, l: 0.3, style: 'sourire' }, joues: { x: 0.36, y: 0.53, l: 0.16, c: '#F58FA8' },
    bras: { y: 0.5, l: 0.32, r: 0.075, r1: 0.075, rm: 0.105, main: '#FFFFFF' }, pattes: { r: 0.085, x: 0.19, pied: '#E0607E' }, chapeau: { r: 0.6 },
    batir(p) {
      p.hauteur = 1.5; // la crème compte : l'étiquette du nom et le cadrage du portrait passent au-dessus
      // caissette de papier vraiment plissée
      p.tete.add(peint(p, tourne(p, [[0.36, -0.015], [0.45, 0.02], [0.52, 0.22], [0.575, 0.42], [0.6, 0.44], [0.565, 0.42]], { nu: p.hd ? 108 : 72, nv: 10, vif: true, onde: (a, v) => 1 + 0.032 * S(a * 24) }), (u, v) => (v > 0.7 ? '#FFFFFF' : S(u * TAU * 24) > 0 ? '#F9C6DA' : '#F0A3C0'), { s: [1, 1, 0.97] }, 'toile'));
      // la crème : un vrai tour de poche à douille, d'une traite
      const n = 44, T = 2.75, pts = Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = k * T * TAU + 0.6, r = 0.47 * (1 - k) ** 0.85 + 0.0; return [S(a) * r, 0.98 + 0.56 * k ** 1.05, C(a) * r]; });
      p.chair.volume(p.groupe(p.tete, 0, 0.9, 0), new Volume({ A: 0.38, H: 0.5, D: 1, m: 2, n: 2, k: -0.3 }), '#FFF3E4', { k: 0.03 }); p.chair.tube(p.tete, pts, 0.148, 0.05, (x, y, z, s) => ['#FFF3E4', '#FFD3E2', 0.5 + 0.5 * S(s * 60)], { seg: 40, k: 0.02 });
      for (let i = 0; i < 22; i++) { const a = i * 2.39996, k = 0.08 + 0.8 * ((i * 0.618) % 1), r = 0.55 * (1 - k) ** 0.8 + 0.09; p.tete.add(p.piece(geo.capsule(1, 2.2, 3, 6), VERMICELLES[i % 6], { p: [S(a) * r, 1.05 + 0.5 * k, C(a) * r], r: [i, i * 2, a], s: 0.016, ombre: false })); }
      // LA cerise : elle saute (canal « ai »), et glisse sur le côté les mauvais jours
      const c = p.groupe(p.tete, 0, 1.6, 0), g = p.groupe(c); g.add(p.piece(geo.boule(22), '#D8162E', { s: [0.135, 0.125, 0.135] }, 'mouille'), p.piece(fuseau([[0, 0.09, 0], [0.03, 0.2, 0], [0.12, 0.3, 0.02]], 0.014, 0.018, { seg: 8, cotes: 6 }), '#5E8F3E'), p.piece(geo.boule(10), '#6DB648', { p: [0.17, 0.27, 0.02], s: [0.08, 0.03, 0.045], r: [0, 0, -0.5] }), p.piece(geo.boule(8), '#FFD0D4', { p: [-0.05, 0.055, 0.1], s: [0.022, 0.03, 0.012], r: [0, 0, 0.5], ombre: false }, 'lueur')); let v = 0; p.anime((t, dt, q) => { v += (q.ai - v) * min(1, dt * 14); const h = max(0, v), b = max(0, -v); g.position.set(0.44 * b, 0.75 * h - 0.62 * b * b - 0.02 * b, 0.34 * b); g.rotation.z = TAU * h - 1.6 * b; });
      p.ballant(c, { raideur: 90, amorti: 3, force: 0.35 });
    },
  },
  // ---------------------------------------------------------------- Mousseline
  cotonsucre: {
    matiere: 'nuage', fond: '#FFB3DC', tete: { A: 0.55, H: 0.96, D: 0.9, m: 2.1, n: 2 }, cou: 0.24, jambe: 0.66, pattes: null,
    peindreT(t) { t.fondu(0.6, 0.96, '#FFC9E8'); },
    yeux: [[0.2, 0.52, 0.1, 0.145]], paupiere: '#F28CC4', bouche: { y: 0.375, l: 0.26, style: 'mince' }, joues: { x: 0.35, y: 0.4, l: 0.17, c: '#FF7FB8' },
    bras: { y: 0.34, l: 0.27, r: 0.115, r1: 0.1, rm: 0.125, main: '#FFC9E8' }, chapeau: { r: 0.7 },
    batir(p) {
      p.hauteur = 1.75; // les volutes comptent : l'étiquette du nom et le cadrage du portrait passent au-dessus
      const b = (x, y, z, r, c) => p.chair.boule(p.tete, c, { p: [x, y, z], s: [r, r * 0.9, r * 0.92], k: 0.07 }); // les volutes : rose, mauve, un peu de bleu
      b(-0.36, 0.84, -0.02, 0.26, '#E3C2FF'); b(0.32, 0.88, 0, 0.25, '#FFB3DC'); b(-0.02, 1.06, -0.03, 0.27, '#BFE4FF'); b(-0.52, 0.45, -0.06, 0.22, '#FFB3DC'); b(0.52, 0.5, -0.06, 0.23, '#E3C2FF'); b(0, 0.6, -0.42, 0.32, '#FFB3DC'); b(0.3, 0.16, 0, 0.22, '#FFC9E8'); b(-0.3, 0.14, 0, 0.22, '#E3C2FF'); b(0.12, 1.28, -0.02, 0.13, '#FFC9E8');
      // le cornet de papier : sa seule jambe, pointe en bas
      const g = p.groupe(p.corps); g.add(peint(p, tourne(p, [[0.0, -0.655], [0.03, -0.65], [0.13, -0.3], [0.235, 0.08], [0.25, 0.085], [0.22, 0.07]], { nu: 34, nv: 30, vif: true }), (u, v) => (S(u * TAU + v * 16) > 0 ? '#FFFFFF' : '#F0508E'), {}, 'toile'));
      let v = 0; p.anime((t, dt, q) => { v += (q.ai - v) * min(1, dt * 7); const k = 1 + 0.22 * v; p.tete.scale.set(k, 1 + 0.14 * v, k); g.rotation.y += dt * 6 * max(0, q.qu); });
      const e = p.groupe(p.tete, 0.33, 1.06, 0.16); e.rotation.set(0.2, 0.3, -0.35); e.add(p.piece(relief(etoile(5, 1, 0.55), 0.14, 0.1), '#FFD23A', { s: 0.1 }, 'mouille')); p.ballant(e, { force: 0.4 }); // une étoile en sucre collée là : tout lui colle
    },
  },
  // ---------------------------------------------------------------- Neuzeke
  cuberdon: {
    matiere: 'vernis', fond: '#8E2A6B', tete: { A: 0.62, H: 1.32, D: 0.96, m: 4.2, n: 2, prof: (t) => 1.02 - 0.66 * ((t + 1) / 2) ** 1.15 }, cou: 0.2, jambe: 0.2,
    peindreT(t) { t.fondu(0, 0.4, '#6E1C54'); t.fondu(0.95, 1.32, '#B5488E'); t.trait([[0.2, 1.12], [0.12, 1.03], [0.19, 0.98], [0.1, 0.9]], 0.018, '#4A0E38'); t.trait([[0.13, 1.03], [0.05, 1.0]], 0.013, '#4A0E38'); },
    yeux: [[0.165, 0.5, 0.092, 0.132]], cerne: '#F6D3E8', paupiere: '#6E1C54', bouche: { y: 0.365, l: 0.28, style: 'sourire', c: '#FFE6F2' }, joues: { x: 0.29, y: 0.385, l: 0.15, c: '#E85AA0' },
    bras: { y: 0.34, l: 0.32, r: 0.08, r1: 0.08, rm: 0.11 }, pattes: { r: 0.1, x: 0.22, pied: '#4A0E38' }, chapeau: { r: 0.5 },
    batir(p) {
      // l'écharpe de bourgmestre, aux couleurs du pays
      const y = (u) => 0.24 + 0.14 * S((u - 0.5) * TAU), l = 0.052; ['#D8262E', '#F7D038', '#1F1D26'].forEach((c, i) => p.tete.add(p.piece(p.T.peau((u) => y(u) + i * l, (u) => y(u) + (i + 1) * l, 0.014, { nu: p.hd ? 56 : 30, nv: 2 }), c, {}, 'soyeux'))); const n = p.groupe(p.tete, 0, 0, 0), P = p.T.P(0.74, y(0.74) + 0.07, 0.03); n.position.copy(P); n.rotation.y = 0.9; ['#1F1D26', '#F7D038', '#D8262E'].forEach((c, i) => n.add(p.piece(geo.boite(0.2), c, { p: [(i - 1) * 0.045, -0.15, 0], s: [0.045, 0.3, 0.018] }, 'soyeux'))); n.add(p.piece(geo.boule(12), '#F7D038', { s: [0.085, 0.07, 0.05] }, 'metal')); p.ballant(n, { raideur: 40, amorti: 2.5, force: 0.8 });
      // le cœur coulant : ça perle à la fêlure, et ça fait une flaque les jours de grande émotion (canal « ai »)
      const f = p.groupe(p.tete, 0.12, 0.9, p.T.z(0.12, 0.9) - 0.006); f.rotation.x = -0.35; f.add(p.piece(geo.boule(14), '#F0408E', { p: [0, 0, 0], s: [0.034, 0.05, 0.026], ombre: false }, 'mouille'), p.piece(geo.boule(10), '#F0408E', { p: [0.012, 0.075, 0], s: [0.02, 0.05, 0.016], ombre: false }, 'mouille')); const s = p.groupe(p.racine, 0.05, 0.012, 0.12), fl = p.piece(tourne(p, [[0, 0.03], [0.6, 0.028], [0.92, 0.016], [1, 0]].reverse(), { nu: 40, nv: 8, onde: (a) => 1 + 0.12 * S(a * 3 + 1) + 0.07 * S(a * 5) }), '#E0307E', {}, 'mouille'); s.add(fl); let v = 0; p.anime((t, dt, q) => { const c = max(0, q.ai); v += (c - v) * min(1, dt * (c > v ? 2.2 : 5)); s.visible = v > 0.02; s.scale.set(0.02 + 0.66 * v, 0.3 + 0.9 * v, 0.02 + 0.5 * v); f.scale.set(1 + 0.6 * v, 1 + 1.9 * v, 1 + 0.4 * v); });
      // l'étiquette du transporteur
      const g = p.groupe(p.tete, -0.02, 1.27, p.T.z(0, 1.22) - 0.03), m = toileTexture(256, 128, (c, W, H) => { c.fillStyle = '#FFFBEF'; c.fillRect(0, 0, W, H); c.strokeStyle = '#D8262E'; c.lineWidth = 12; c.strokeRect(12, 12, W - 24, H - 24); c.fillStyle = '#D8262E'; c.font = '900 52px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FRAGILE', W / 2, H / 2 + 3, W - 44); }), h = new THREE.Mesh(nappe(p, (u, w) => [(u - 0.5) * 0.3, (w - 0.5) * 0.15, 0.012 * S(u * PI)], 4, 2, { exact: true }), p.matMap('fragile', m, { rug: 0.85, double: true })); h.position.set(-0.3, -0.16, 0.03); h.rotation.z = 0.18; h.castShadow = true; g.add(h, p.piece(fuseau([[0.02, 0.02, -0.08], [-0.06, -0.02, 0.0], [-0.17, -0.11, 0.03]], 0.007, 0.007, { seg: 8, cotes: 5 }), '#F6E6C0')); p.ballant(g, { raideur: 34, amorti: 2, force: 1 });
    },
  },
  // ---------------------------------------------------------------- Zan-Zig
  reglisse: {
    matiere: 'vernis', fond: '#FF9CC4', tete: { A: 0.42, H: 0.84, D: 0.7, m: 2, n: 2 }, cou: 0.4, jambe: 0.56,
    peindreT(t) { t.fondu(0, 0.2, '#F07FAE'); },
    yeux: [[0.165, 0.58, 0.096, 0.14]], paupiere: '#F07FAE', bouche: { y: 0.36, l: 0.28, style: 'sourire' }, joues: { x: 0.24, y: 0.42, l: 0.12, c: '#E8447E' },
    bras: { y: 0.42, l: 0.36, r: 0.058, r1: 0.055, rm: 0.095, c: '#2F2A38', main: '#FF9CC4', rentre: -0.21, k: 0.04 }, pattes: { r: 0.06, x: 0.17, h: 0.09, c: '#2F2A38', pied: '#FF9CC4', k: 0.04, batir(p, g) { g.add(p.piece(geo.boule(16), '#5CC4E8', { p: [0, 0.015, 0.04], s: [0.115, 0.1, 0.135] })); for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, r = sqrt(1 - y * y), a = i * 2.39996; if (y < -0.6) continue; g.add(p.piece(geo.boule(6), '#8ADCF2', { p: [C(a) * r * 0.113, 0.015 + y * 0.098, 0.04 + S(a) * r * 0.133], s: 0.022, ombre: false })); } } }, chapeau: { r: 0.6 },
    batir(p) {
      // le rouleau : un seul lacet, enroulé autour du visage, dont le bout traîne et se déroule
      const cy = 0.42, T = 1.62, n = 40, pt = (k) => { const a = (k - 1) * T * TAU, r = 0.46 + 0.138 * k * T; return [S(a) * r, cy + C(a) * r, 0.02 - 0.03 * k]; };
      p.tete.add(p.piece(fuseau(Array.from({ length: n }, (_, i) => pt(i / (n - 1))), 0.088, 0.09, { milieu: 0.094, seg: [84, 100, 110][p.niveau], cotes: [14, 12, 10][p.niveau] }), '#2F2A38', {}, 'corps')); // en une pièce, pour que le bord du visage reste net
      const f = pt(1), g = p.groupe(p.tete, f[0], f[1], f[2]), os = chaine(p, g, [[-0.06, 0, 0], [0.14, 0.03, 0.01], [0.36, 0.15, 0.02], [0.6, 0.16, 0.03], [0.76, 0.02, 0.04], [0.7, -0.13, 0.05], [0.57, -0.1, 0.05]], 0.09, mini(p, 0.06), '#2F2A38', { n: 4, k: 0.02, seg: 14 }); let v = 0, w = 0; p.anime((t, dt, q) => { v += (q.ai - v) * min(1, dt * 9); w += (q.qu - w) * min(1, dt * 11); g.rotation.z = 0.03 * S(t * 1.6) + 0.14 * v + 0.06 * w; os[1].rotation.z = 0.07 * S(t * 1.6 - 0.8) + 0.4 * v + 0.3 * w; os[2].rotation.z = 0.1 * S(t * 1.6 - 1.6) + 0.55 * v + 0.35 * S(t * 9) * abs(w); os[3].rotation.z = 0.14 * S(t * 1.6 - 2.4) + 0.75 * v + 0.6 * S(t * 9 - 1) * abs(w); });
      // un bonbon anglais en guise de chapeau : noir, rose, jaune
      const c = p.groupe(p.tete, -0.24, cy + 0.66, 0.02); c.rotation.set(0, 0.25, 0.34); ['#2F2A38', '#FFFFFF', '#2F2A38', '#FFD23A', '#2F2A38'].forEach((q, i) => c.add(p.piece(geo.boite(0.2), q, { p: [0, 0.03 + i * 0.043, 0], s: [0.27, 0.046, 0.22] }))); p.ballant(c, { raideur: 90, amorti: 4, force: 0.35 });
    },
  },
  // ---------------------------------------------------------------- Mollo
  guimauve: {
    matiere: 'velours', fond: '#FDF3F0', tete: { A: 0.47, H: 1.08, D: 0.98, m: 5, n: 2, k: -0.08 }, cou: 0.3, jambe: 0.18,
    peindreT(t) { t.forme(Array.from({ length: 33 }, (_, i) => [-1 + i / 16, 0.86 + 0.05 * S(i * 1.9) + 0.03 * S(i * 0.7)]).concat([[1, 1.2], [-1, 1.2]]), '#E9BE86', { tour: true, rond: false }); t.forme(Array.from({ length: 33 }, (_, i) => [-1 + i / 16, 0.965 + 0.035 * S(i * 2.3 + 1)]).concat([[1, 1.2], [-1, 1.2]]), '#B87E48', { tour: true, rond: false }); t.fondu(0, 0.22, '#F9D6DE'); },
    yeux: [[0.195, 0.6, 0.095, 0.138]], paupiere: '#F3CFD4', bouche: { y: 0.455, l: 0.28, style: 'mince' }, joues: { x: 0.32, y: 0.48, l: 0.17, c: '#FFA8B8' },
    bras: { y: 0.46, l: 0.46, r: 0.085, r1: 0.08, rm: 0.105 }, pattes: { r: 0.115, x: 0.2, pied: '#F9D6DE' }, chapeau: { r: 0.6 },
    batir(p) {
      // le béret du régiment : biscuit et chocolat fondu
      const g = p.groupe(p.tete, 0.05, 1.075, 0); g.rotation.set(0.05, 0.35, -0.16); g.add(p.piece(geo.boite(0.24), '#5E3420', { p: [0, 0.025, 0], s: [0.62, 0.07, 0.6] }, 'mouille'), p.piece(geo.boite(0.16), '#DDA45E', { p: [0, 0.095, 0], s: [0.72, 0.085, 0.7] }, 'pate')); for (const [x, z, l] of [[0.31, 0.12, 0.15], [-0.05, 0.31, 0.19], [-0.31, 0.05, 0.12], [0.2, 0.3, 0.1]]) g.add(p.piece(geo.boule(12), '#5E3420', { p: [x, 0.02 - l * 0.4, z], s: [0.055, l * 0.62, 0.04] }, 'mouille')); for (let i = 0; i < 9; i++) g.add(p.piece(geo.boule(7), '#A8713A', { p: [((i % 3) - 1) * 0.2, 0.14, (floor(i / 3) - 1) * 0.2], s: [0.02, 0.01, 0.02], ombre: false })); p.ballant(g, { raideur: 90, amorti: 4, force: 0.35 });
      // la lance : une brochette, une petite sœur au bout
      const l = tenir(p); l.add(p.piece(fuseau([[0, -0.36, 0.05], [0.005, 0.2, 0.05], [0, 0.72, 0.05]], 0.02, 0.013, { seg: 10, cotes: 7 }), '#C99A5E')); const m = p.groupe(l, 0, 0.52, 0.05); m.add(p.piece(geo.boite(0.4), '#FDF3F0', { s: [0.17, 0.17, 0.17] }, 'velours'), p.piece(geo.boite(0.4), '#E9BE86', { p: [0, 0.055, 0], s: [0.174, 0.08, 0.174] }, 'velours')); minois(p, m, 0, -0.005, 0.088, 0.95);
      p.chair.boule(p.tete, '#FDF3F0', { p: [0.3, 0.04, 0.24], s: [0.13, 0.08, 0.12], k: 0.08 }); p.chair.boule(p.tete, '#FDF3F0', { p: [-0.34, 0.05, 0.12], s: [0.12, 0.09, 0.14], k: 0.08 }); // elle fond déjà un peu par le bas
    },
  },
};

export const ROBES = {
  ourson: [R('framboise', 'Framboise', '#E8323E'), R('pomme', 'Pomme verte', '#5CBF3A', { '#E8323E': '#58BC38', '#C81E30': '#3A9A28', '#FF6B6E': '#8EDC5E', '#FF8A88': '#A8E87A', '#FFD0C8': '#E2FACC', '#FFB0A0': '#F2D05A', '#A81226': '#1F6E1C' }), R('ananas', 'Ananas', '#F7C21E', { '#E8323E': '#F7BE1E', '#C81E30': '#E09A0C', '#FF6B6E': '#FFDA5C', '#FF8A88': '#FFE680', '#FFD0C8': '#FFF8D6', '#FFB0A0': '#FF9A4A', '#A81226': '#A8640A' })],
  donut: [R('fraise', 'Glaçage fraise', '#FF8FC0'), R('chocolat', 'Double chocolat', '#6B3A22', { '#FF8FC0': '#74432A', '#F06AAE': '#55301C', '#F0508E': '#F2856B', '#FFD0E6': '#C99A7A', '#6B3FB0': '#F2A03C' }), R('menthe', 'Menthe fraîche', '#7FDCC0', { '#FF8FC0': '#86DFC4', '#F06AAE': '#55BC9C', '#F0508E': '#FF8FA0', '#FFD0E6': '#E2FFF4', '#6B3FB0': '#E8506E' })],
  cupcake: [R('rose', 'Rose pâtisserie', '#F9C6DA'), R('pistache', 'Pistache', '#BFE08A', { '#F9C6DA': '#C6E596', '#F0A3C0': '#98C860', '#FFD3E2': '#D3EFA8', '#E0607E': '#6E9E3E' }), R('chocolat', 'Tout chocolat', '#8A5230', { '#F3CF94': '#B0744A', '#E5B06A': '#8E5630', '#D99A50': '#5E3418', '#F9C6DA': '#5FB6D8', '#F0A3C0': '#3F92B8', '#FFF3E4': '#8A5230', '#FFD3E2': '#B5784C', '#F58FA8': '#F2856B', '#E0607E': '#3F6F8E' })],
  cotonsucre: [R('foire', 'Rose de foire', '#FFB3DC'), R('ciel', 'Bout de ciel', '#A9DBFF', { '#FFB3DC': '#A9DBFF', '#FFC9E8': '#CDEBFF', '#E3C2FF': '#BFF0E4', '#BFE4FF': '#FFFFFF', '#F28CC4': '#6FB4E8', '#FF7FB8': '#FF9AB8', '#F0508E': '#3F8FD8' }), R('citron', 'Citron nuageux', '#FFEFA0', { '#FFB3DC': '#FFEE9E', '#FFC9E8': '#FFF7CC', '#E3C2FF': '#FFD8A8', '#BFE4FF': '#D8F5B8', '#F28CC4': '#F0C850', '#FF7FB8': '#FF9A7A', '#F0508E': '#5CB85A' })],
  cuberdon: [R('framboise', 'Framboise, l’original', '#8E2A6B'), R('violette', 'Violette', '#5B3FA8', { '#8E2A6B': '#6446B0', '#6E1C54': '#452C88', '#B5488E': '#8E72D4', '#4A0E38': '#2A1660', '#E85AA0': '#C07AF0', '#F0408E': '#A05CF0', '#E0307E': '#8A46E0' }), R('ananas', 'Coup de soleil', '#F2A01E', { '#8E2A6B': '#F0A024', '#6E1C54': '#D07C0E', '#B5488E': '#FFC65A', '#4A0E38': '#8A4A06', '#E85AA0': '#F2705A', '#F0408E': '#FFD23A', '#E0307E': '#F7B81E' })],
  reglisse: [R('noire', 'Pur réglisse', '#2A2530'), R('fraise', 'Lacet fraise', '#D8263E', { '#2F2A38': '#D8263E', '#FF9CC4': '#FFE9C8', '#F07FAE': '#F2CDA0', '#E8447E': '#F58A6E', '#5CC4E8': '#5CB85A', '#8ADCF2': '#96DC8A' }), R('pomme', 'Lacet pomme acide', '#7CC62E', { '#2F2A38': '#7CC62E', '#FF9CC4': '#FFF3A8', '#F07FAE': '#F0D870', '#E8447E': '#F2906A', '#5CC4E8': '#F0508E', '#8ADCF2': '#FF8FC0' })],
  guimauve: [R('vanille', 'Vanille grillée', '#FBEFF4'), R('fraise', 'Rose tendre', '#FFC2D2', { '#FDF3F0': '#FFC6D6', '#F9D6DE': '#FF9FBC', '#F3CFD4': '#F29AB4', '#FFA8B8': '#F0608A' }), R('menthe', 'Menthe à l’eau', '#C2F0DC', { '#FDF3F0': '#C6F2E0', '#F9D6DE': '#8EDCC0', '#F3CFD4': '#86CDB4', '#FFA8B8': '#FF9AA8' })],
};

export const CARACTERES = {
  // Gélatin : tombe, rebondit, recommence. Même pas mal
  ourson: {
    voix: { f: 360, w: 'sine', v: 'oioi', vit: 1.3, vib: 0.08, chute: 0.2 }, rythme: 4.4,
    repos(t, p) { const s = S(t * 3.4); p.e = 1 + 0.045 * s; p.px = 0.08 * S(t * 1.7); p.tz = -0.12 * S(t * 1.7 - 0.7); p.g = [0.5 + 0.1 * S(t * 3.4 - 0.6), 0.1, 0.2, 1]; p.d = [0.5 + 0.1 * S(t * 3.4 - 0.9), 0.1, 0.2, 1]; p.to = 0.08 * S(t * 2.3); },
    pense(t, p) { const s = S(t * 2); p.e = 1 + 0.07 * s; p.g = [0.5, -0.4, 1.4 + 0.15 * s, 1.15]; p.d = [0.4, -1.0, 1.6, 1.25]; p.tz = 0.2 * S(t); p.gy = 0.6; p.px = 0.12 * S(t); p.dy = 0.03 * bat(t * 4); }, // se tâte le ventre : ça gigote
    repondu(t, p) { p.yeux = 'joie'; const k = (t * 1.3) % 1, w = S(k * 25) * (1 - k); p.to = 0.35 * w; p.e = 1 + 0.06 * w; p.g = [1.4 + 0.3 * w, 0.2, 0, 1.1]; p.d = [1.4 - 0.3 * w, 0.2, 0, 1.1]; }, // vibre comme un flan
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.55), k = (t / 0.55) % 1, d = q % 2 ? 1 : -1; p.dx = 0.42 * d * (2 * k - 1); p.dy = 0.75 * 4 * k * (1 - k); p.e = 0.62 + 0.6 * S(k * PI) ** 0.7; p.rz = -0.5 * d * S(k * PI); p.g = [2.2, 0.2, 0, 1.25]; p.d = [2.2, 0.2, 0, 1.25]; p.jg = [0.4 * S(k * PI), 0, 0, 1]; p.jd = [0.4 * S(k * PI), 0, 0, 1]; x.une('b' + q, true, () => { x.dire('boing'); x.emettre('sucre', 4, { y: 0.15, large: 0.4 }); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); }, // flipper
    peine(t, p, x) { const f = doux(t / 0.35) * (1 - doux((t - 1.25) / 0.2)), a = max(0, t - 1.4), r = Math.exp(-a * 2.4) * S(a * 17); p.yeux = t < 1.3 ? 'croix' : a < 1 ? 'ouvert' : 'malin'; p.bouche = t < 1.3 ? 'grimace' : 'rire'; p.rx = 1.35 * f; p.pivot = 0.08; p.dy = 0.32 * f; p.e = 1 - 0.3 * cloche((t - 0.35) / 0.4, 0.2, 0.6) + (t > 1.4 ? 0.3 * r : 0); deux(p, f > 0.5 ? [1.7, 0.1, 0, 1.1] : [1.0 + 0.5 * r, 0.1, 0.1, 1.1]); x.une('s', t > 0.33, () => x.dire('splotch')); x.une('b', t > 1.3, () => { x.dire('boing'); x.bondir(0.5, 0.45); }); x.une('c', t > 1.8, () => x.dire('cri', 'rire')); }, // SPLOTCH… boing ! Même pas mal
    gestes: {
      tic: [2.2, (k, p, x, s) => { const e = k < 0.35 ? doux(k / 0.3) : 0, a = max(0, s - 0.78), r = Math.exp(-a * 3.2) * C(a * 20) * (k > 0.35 ? 1 : 0); p.e = 1 - 0.45 * e + 0.42 * r; p.yeux = k < 0.35 ? 'ferme' : 'joie'; p.bouche = k < 0.35 ? 'plat' : 'rire'; p.g = [0.5 + 1.0 * e + 0.8 * max(0, r), 0.2, 0, 1.1]; p.d = [...p.g]; x.une('b', k > 0.35, () => { x.dire('boing'); x.bondir(0.85, 0.55); x.emettre('sucre', 8, { y: 0.2, large: 0.5 }); }); x.une('c', k > 0.5, () => x.dire('cri', 'content')); }], // s'écrase… et décolle
      bis: [2, (k, p, x, s) => { const e = cloche(k, 0.35, 0.55), r = k > 0.6 ? Math.exp(-(k - 0.6) * 9) * S(s * 30) : 0; p.g = va(p.g, [1.55, 0, 0, 2.0], e); p.d = va(p.d, [1.55, 0, 0, 2.0], e); p.g[3] += 0.35 * r; p.d[3] += 0.35 * r; p.e = 1 - 0.1 * e + 0.1 * r; p.yeux = e > 0.4 ? 'ferme' : 'joie'; x.une('t', k > 0.1, () => x.dire('tapote')); x.une('p', k > 0.6, () => { x.dire('pop'); x.dire('boing'); }); }], // s'étire les bras, clac
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.3 + 0.4 * S(s * 16), 0.3 * S(s * 16 - 1), 0.1, 1.35], e); p.to = 0.15 * S(s * 16) * e; p.bouche = 'rire'; x.une('c', k > 0.1, () => { x.dire('cri'); x.bondir(0.25, 0.3); }); }],
    },
  },
  // Glaçage : il allait dire quelque chose
  donut: {
    voix: { f: 260, w: 'triangle', v: 'eueo', vit: 0.95, chute: 0.15 }, rythme: 5.2,
    repos(t, p) { p.rz = 0.08 * S(t * 1.1); p.dx = -0.05 * S(t * 1.1); p.g = [0.5 + 0.1 * S(t * 1.6), 0.1, 0.1, 1]; p.d = [0.5 - 0.1 * S(t * 1.6), 0.1, 0.1, 1]; p.gx = 0.6 * S(t * 0.7); p.gy = 0.5; p.ai = t % 8 > 5.6 ? 0.85 : 0; if (t % 8 > 5.6) { p.gy = -0.9; p.gx = 0; } p.e = 1 + 0.015 * S(t * 2); },
    pense(t, p, x) { p.ai = 1; p.gy = -0.9 + 0.2 * S(t * 2); p.d = [0.2, -1.05, 1.6, 1.25]; p.g = [0.5, -0.8, 0.7, 1]; p.rz = 0.1 * S(t * 1.3); p.yeux = t % 4 > 3.2 ? 'ferme' : 'ouvert'; x.une('h' + floor(t / 2.6), t > 0.6, () => x.dire('pop', 0.4)); },
    repondu(t, p) { p.yeux = t % 4 < 2.8 ? 'joie' : 'ouvert'; if (t % 4 > 2.8) { p.ai = 0.9; p.gy = -0.8; p.bouche = 'oh'; } p.rz = 0.07 * S(t * 2.4); deux(p, [0.6, -1.0, 0.9, 1.05]); }, // content… de quoi déjà ?
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const m = t / 1.5, q = floor(m), k = m - q, d = q % 2 ? -1 : 1; p.dx = 0.55 * d * (2 * doux(k) - 1) * doux(t / 0.4); p.rz = -d * TAU * doux(k); p.pivot = 0.5; p.dy = -0.06 + 0.05 * bat(k * 9); deux(p, [0.9, 0.9, 0.3, 0.7]); p.jg = [0.3, -0.5, 0, 0.6]; p.jd = [0.3, -0.5, 0, 0.6]; x.une('r' + q, true, () => x.dire('toupie')); x.une('s' + floor(t / 0.5), true, () => x.emettre('confetti', 3, { y: x.hauteur * 0.6 })); x.une('c', t > 0.1, () => x.dire('cri', 'content')); }, // il fait la roue, au sens strict
    peine(t, p, x) { const k = doux((t - 0.3) / 0.6); p.yeux = 'triste'; p.bouche = 'triste'; p.ai = t > 0.8 && t < 2.4 ? 1 : 0; p.pz = 0.12 * k; p.e = 1 - 0.1 * k; p.gy = -0.9 * k; p.d = va([0.4, 0, 0, 1], [0.05, -0.95, 1.55, 1.35], k); p.g = va([0.4, 0, 0, 1], [0.2, 0.1, 0.2, 1.1], k); p.rz = 0.09 * S(t * 1.6) * k; x.une('c', t > 0.4, () => x.dire('cri', 'triste')); x.une('h', t > 0.9, () => x.dire('gargouille')); x.une('l' + floor(t / 1), t > 1.2, () => x.emettre('sucre', 2, { y: x.hauteur * 0.75, force: 0.3 })); }, // une main dans le trou : rien
    gestes: {
      tic: [3.2, (k, p, x) => { const a = cloche(k / 0.42, 0.2, 0.8), b = doux((k - 0.42) / 0.08); p.d = va(p.d, [2.3, 0.1, 0.4, 1.2], a); p.o = 1 + 0.3 * a; p.bouche = a > 0.4 ? 'oh' : 'plat'; p.e = 1 + 0.08 * a; if (b) { p.ai = k < 0.9 ? 1 : 0; p.gy = -1; p.yeux = k > 0.72 && k < 0.9 ? 'ferme' : 'ouvert'; p.g = va(p.g, [0.1, -0.95, 1.5, 1.3], cloche((k - 0.45) / 0.5)); p.rz = 0.1 * S(k * 25) * (1 - k); } x.une('a', k > 0.08, () => { x.dire('cri', 'surpris'); x.emettre('hop', 1, { y: x.hauteur + 0.3 }); }); x.une('h', k > 0.46, () => x.dire('gargouille')); x.une('s', k > 0.85, () => x.dire('soupir')); }], // Ah ! Je sais ! … Non.
      bis: [2.2, (k, p, x, s) => { const e = cloche(k), a = s * 9; p.dx = 0.12 * S(a) * e; p.rz = -0.14 * S(a) * e; p.ry = 0.5 * C(a) * e; deux(p, va(p.g, [1.7, 0.5, 0, 1.05], e)); p.yeux = 'joie'; x.une('t', k > 0.15, () => x.dire('toupie')); }], // hula hoop, il est à la fois l'un et l'autre
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.4 + 0.5 * S(s * 13), 0.2, 1.15], e); p.rz = -0.12 * e; p.bouche = 'rire'; if (k > 0.85) p.ai = 0.8; x.une('c', k > 0.1, () => x.dire('cri')); }], // salue, et oublie qui
    },
  },
  // Cerise : protège sa crème comme une œuvre d'art
  cupcake: {
    voix: { f: 580, w: 'triangle', v: 'eiee', vit: 1.25, vib: 0.03, chute: 0.1 }, rythme: 5,
    repos(t, p) { p.g = [0.95, -0.35, -0.1 + 0.04 * S(t * 1.8), 1]; p.d = [0.95, -0.35, -0.1 + 0.04 * S(t * 1.8 + 1), 1]; p.rz = 0.035 * S(t * 1.8); p.dy = 0.03 * bat(t * 1.8); p.gx = 0.7 * S(t * 0.8); p.tz = 0.04 * S(t * 0.9); if (t % 6 > 4.6) { p.d = [1.7, 1.45, 0.25, 1.65]; p.gy = 0.9; p.gx = 0.4; } }, // tient sa jupe de papier, retouche la crème
    pense(t, p) { p.d = [1.65, 1.4 + 0.16 * S(t * 4), 0.3, 1.65]; p.g = [1.55, -2.6, 0.05, 1.3]; p.gy = 0.9; p.gx = 0.5; p.yeux = 'mi'; p.rz = -0.05; p.jd = [0.05, 0, 0.12 * bat(t * 3), 1]; },
    repondu(t, p) { p.yeux = 'ferme'; p.g = [1.0, -0.4, -0.1, 1.05]; p.d = [1.0, -0.4, -0.1, 1.05]; p.ry = 0.35 * S(t * 1.4); p.dy = 0.06 * bat(t * 2.8); p.jg = [0.05, 0, -0.2, 1]; p.jd = [0.05, 0, 0.2, 1]; p.tx = -0.08; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.8), k = (t / 0.8) % 1; p.ai = 4 * k * (1 - k); p.dy = 0.2 * bat(t * 7.85); p.ry = q % 2 ? TAU * doux(k) : 0.3 * S(t * 4); p.g = [2.3 + 0.2 * S(t * 12), 0.35, 0.1, 1.25]; p.d = [2.3 - 0.2 * S(t * 12), 0.35, 0.1, 1.25]; p.e = 1 - 0.1 * S(k * PI * 2); x.une('p' + q, true, () => { x.dire('pop'); x.emettre('confetti', 5, { y: x.hauteur }); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); }, // la cerise saute de joie avant lui
    peine(t, p, x) { const k = doux((t - 0.35) / 0.4); p.ai = -1 * k; p.yeux = t < 0.8 ? 'ouvert' : 'triste'; p.o = t < 0.8 ? 1.35 : 1; p.bouche = t < 0.8 ? 'oh' : 'triste'; p.rz = -0.12 * k; p.gx = 0.9 * k; p.gy = 0.4 * k; const h = doux((t - 0.8) / 0.4); p.g = va([1.6, 0.4 * S(t * 25), 0, 1.1], [0.35, -1.0, 1.75, 1.25], h); p.d = va([1.6, 0.4 * S(t * 25), 0, 1.1], [0.35, -1.0, 1.75, 1.25], h); p.e = 1 - 0.07 * h; x.une('s', t > 0.35, () => x.dire('trappe')); x.une('c', t > 0.7, () => x.dire('cri', 'triste')); x.une('p', t > 0.75, () => x.dire('splotch')); }, // la cerise a glissé. Catastrophe
    gestes: {
      tic: [2.8, (k, p, x, s) => { const a = cloche(k, 0.12, 0.82); p.yeux = 'fache'; p.bouche = S(s * 16) > 0 ? 'parle' : 'plat'; p.d = va(p.d, [0.9, -0.85, 1.5, 1.2], a); p.d[0] += 0.3 * S(s * 13) * a; p.g = va(p.g, [1.7, 1.45, 0.3, 1.65], a); p.pz = 0.12 * a; p.ty = 0.1 * S(s * 13) * a; x.une('c', k > 0.1, () => x.dire('cri')); x.une('t', k > 0.4, () => x.dire('tapote')); if (k > 0.85) p.yeux = 'malin'; }], // Pas. De doigts. Dans la crème.
      bis: [2.4, (k, p, x) => { p.ry = TAU * doux(k / 0.8); p.dy = 0.16 * S(min(1, k / 0.8) * PI); p.ai = 0.7 * S(min(1, k / 0.8) * PI); deux(p, [1.25, 0.3, 0, 1.1]); p.jg = [0.1, -0.4, 0, 1]; p.yeux = 'ferme'; x.une('f', k > 0.1, () => x.dire('froufrou')); x.une('p', k > 0.78, () => { x.dire('pop'); x.emettre('eclat', 4, { y: x.hauteur }); }); }], // tour de présentoir
      salut: [1.9, (k, p, x) => { const e = cloche(k, 0.3, 0.7); p.pz = 0.28 * e; p.jg = [0.05, -0.3 * e, -0.4 * e, 1]; p.g = va(p.g, [1.35, -0.4, -0.15, 1.1], e); p.d = va(p.d, [1.35, -0.4, -0.15, 1.1], e); p.yeux = e > 0.5 ? 'ferme' : 'ouvert'; x.une('c', k > 0.15, () => x.dire('cri')); }], // révérence, caissette pincée
    },
  },
  // Mousseline : tourne sur sa pointe, colle à tout
  cotonsucre: {
    voix: { f: 700, w: 'sine', v: 'ouai', vit: 0.8, vib: 0.05, chute: -0.2 }, rythme: 5.4,
    repos(t, p) { p.rz = 0.11 * S(t * 1.3); p.rx = 0.05 * C(t * 1.3); p.dy = 0.04 + 0.03 * S(t * 2.6); p.ai = 0.25 * S(t * 1.5); p.g = [0.75 + 0.15 * S(t * 1.3 + 1), 0.2, 0.1, 1]; p.d = [0.75 - 0.15 * S(t * 1.3 + 1), 0.2, 0.1, 1]; p.gx = 0.5 * S(t * 0.6); p.to = 0.15 * S(t * 0.9); }, // toupie au ralenti
    pense(t, p) { p.rz = 0.15 * S(t * 1.8); p.rx = 0.12 * C(t * 1.8); p.ry = 0.5 * S(t * 0.9); p.d = [...MENTON]; p.g = [0.8, 0.2, 0.2, 1]; p.gy = 0.7; p.ai = 0.3 * S(t * 2.4); },
    repondu(t, p) { p.yeux = 'ferme'; p.dy = 0.12 + 0.06 * S(t * 1.6); p.ai = 0.55 + 0.2 * S(t * 1.6); p.rz = 0.07 * S(t * 1.6); deux(p, [0.45, -0.85, 1.05, 1]); }, // s'enlace : c'est moelleux
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = doux(t / 1.4); p.ry = t < 2.6 ? TAU * 3 * doux(t / 2.6) : 0; p.qu = 1; p.ai = 1.3 * k; p.dy = 0.12 + 0.28 * k * bat(t * 2.6); p.rz = 0.12 * S(t * 5); deux(p, [1.55 + 0.4 * k, 0.1, 0, 1.2]); x.une('t', true, () => x.dire('toupie')); x.une('s' + floor(t / 0.35), true, () => x.emettre('sucre', 4, { y: x.hauteur * 0.7, large: 0.6 })); x.une('c', t > 0.3, () => x.dire('cri', 'content')); }, // la machine à barbe à papa, c'est elle
    peine(t, p, x) { const k = doux(t / 1.7); p.yeux = 'triste'; p.bouche = 'triste'; p.ai = -1.5 * k; p.z = 1 - 0.1 * k; deux(p, [1.75, 1.7, 0.3, 1.75]); p.gy = 0.8 * (1 - k); p.dx = 0.02 * S(t * 22) * k; p.tx = 0.15 * k; x.une('p' + floor(t / 0.3), t < 2.6, () => x.emettre('pluie', 4, { y: x.hauteur + 0.5, large: 0.5 })); x.une('g', true, () => x.dire('gargouille')); x.une('c', t > 0.5, () => x.dire('cri', 'triste')); }, // il pleut. Le sucre, l'eau…
    gestes: {
      tic: [3, (k, p, x, s) => { const c = k > 0.15 && k < 0.7, e = doux(k / 0.15); p.d = va(p.d, [1.25, 1.85 + (c ? 0.12 * S(s * 22) : 0), 0.55, 1.15], e * (1 - doux((k - 0.7) / 0.05))); if (c) { p.rz = 0.16 * S(s * 11); p.tz = 0.1 * S(s * 11); p.yeux = 'croix'; p.g = [1.5 + 0.3 * S(s * 11), 0.2, 0.1, 1.1]; p.ai = 0.3 * S(s * 11); } if (k > 0.7) { const r = 1 - (k - 0.7) / 0.3; p.d = [1.9 * r + 0.6, 0.2, 0.1, 1 + 0.5 * r]; p.yeux = k > 0.8 ? 'malin' : 'ouvert'; p.dx = -0.12 * r; } x.une('a', k > 0.15, () => x.dire('tapote')); x.une('p', k > 0.7, () => { x.dire('pop'); x.emettre('sucre', 7, { y: x.hauteur * 0.8, x: 0.3 }); }); }], // la main reste collée. Tire. Tire. POP
      bis: [2.2, (k, p, x) => { const e = cloche(k, 0.35, 0.6); p.ai = -0.9 * e; p.g = va(p.g, [0.4, -0.9, 1.35, 1.15], e); p.d = va(p.d, [0.4, -0.9, 1.35, 1.15], e); p.yeux = 'ferme'; x.une('i', k > 0.05, () => x.dire('inspire')); x.une('p', k > 0.65, () => { x.dire('pouf'); x.emettre('sucre', 6, { y: x.hauteur * 0.7 }); }); if (k > 0.65) p.ai = 0.9 * (1 - (k - 0.65) / 0.35); }], // se comprime… pouf
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.1, 0.3 + 0.4 * S(s * 10), 0.1, 1.2], e); p.ry = 0.5 * S(s * 5) * e; p.ai = 0.4 * e; x.une('c', k > 0.1, () => x.dire('cri')); }],
    },
  },
  // Neuzeke : dignité de notable, coquille fragile
  cuberdon: {
    voix: { f: 200, w: 'triangle', v: 'eueu', vit: 0.95, chute: -0.1 }, rythme: 5.8,
    repos(t, p) { p.g = [0.4, 0.05, -0.65, 1]; p.d = [0.4, 0.05, -0.65, 1]; p.e = 1.015 + 0.012 * S(t * 1.5); p.ry = 0.16 * S(t * 0.6); p.jg = [0, 0, 0.1 * S(t * 3), 1]; p.jd = [0, 0, -0.1 * S(t * 3), 1]; p.rz = 0.02 * S(t * 3); p.yeux = t % 6 > 5 ? 'mi' : 'ouvert'; p.ai = 0.03; }, // mains dans le dos, à petits pas
    pense(t, p) { p.d = [1.3, 1.55 + 0.15 * S(t * 3), 0.75, 1.25]; p.g = [0.5, -0.9, 0.6, 1]; p.gy = 0.6; p.gx = 0.4 * S(t * 0.9); p.rz = 0.05 * S(t * 0.9); p.yeux = 'mi'; p.ai = 0.05; },
    repondu(t, p) { p.yeux = 'ferme'; p.d = [0.3, -1.45, 0.95, 1.05]; p.g = [0.4, 0.05, -0.65, 1]; p.e = 1.04 + 0.012 * S(t * 1.8); p.pz = -0.06; }, // main sur l'écharpe, hymne intérieur
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = t * 6; p.dx = 0.3 * S(t * 1.6); p.ry = 0.45 * C(t * 1.6); p.dy = 0.05 * bat(k); p.rz = 0.06 * S(k); p.jg = [0, -0.35 * max(0, S(k)), 0.35 * S(k), 1]; p.jd = [0, -0.35 * max(0, -S(k)), -0.35 * S(k), 1]; p.d = [2.15, 0.2 + 0.4 * S(t * 7), 0.25, 1.2]; p.g = [1.6 + 0.2 * S(t * 7 + 1), 0.7, 0.2, 1.1]; p.ai = 0.12; x.une('m' + floor(t / 1.8), true, () => x.dire('fanfare', 0.6)); x.une('f' + floor(t / 0.7), true, () => x.emettre('confetti', 5, { y: x.hauteur + 0.2 })); x.une('c', t > 0.3, () => x.dire('cri', 'content')); }, // défilé des fêtes de Gand
    peine(t, p, x) { const k = doux((t - 0.5) / 1.6); p.yeux = t < 0.7 ? 'ouvert' : 'triste'; p.o = t < 0.7 ? 1.3 : 1; p.bouche = t < 0.7 ? 'oh' : 'triste'; p.ai = k; p.e = 1 - 0.12 * k; p.px = 0.12 * k; const h = doux((t - 0.4) / 0.3); deux(p, va([0.4, 0, 0, 1], [1.85, 1.0, 0.5, 1.75], h)); p.dx = 0.015 * S(t * 26) * h * (1 - k); x.une('k', t > 0.35, () => { x.dire('croustille'); x.emettre('eclat', 4, { y: x.hauteur * 0.85 }); }); x.une('g', t > 0.9, () => x.dire('gargouille')); x.une('c', t > 1, () => x.dire('cri', 'triste')); }, // crac. Le cœur coule (c'est du sirop de framboise)
    gestes: {
      tic: [2.8, (k, p, x) => { const n = [0.18, 0.32, 0.46], h = n.some((q) => k > q && k < q + 0.05); const e = cloche(k, 0.12, 0.62); p.d = va(p.d, [1.6, h ? 1.65 : 1.15, 0.4, 1.6], e); p.yeux = k < 0.55 ? 'malin' : k < 0.8 ? 'ouvert' : 'mi'; n.forEach((q, i) => x.une('t' + i, k > q, () => { x.dire(i < 2 ? 'castagnette' : 'croustille'); })); if (k > 0.5 && k < 0.85) { p.o = 1.35; p.bouche = 'oh'; p.ai = 0.3; p.gx = 0.3; p.gy = 1; } x.une('g', k > 0.55, () => x.emettre('goutte', 1, { y: x.hauteur * 0.8, z: 0.5, x: 0.12, large: 0.02, force: 0.2 })); }], // toc, toc : solide ! Cr… oh.
      bis: [2, (k, p, x, s) => { const e = cloche(k, 0.2, 0.75); p.g = va(p.g, [0.6, -0.3, 1.2 + 0.1 * S(s * 8), 1.1], e); p.d = va(p.d, [0.6, -0.3, 1.2 - 0.1 * S(s * 8), 1.1], e); p.dx = 0.05 * S(s * 5) * e; p.yeux = 'ouvert'; p.gy = -0.7 * e; p.jg = [0.1, -0.4 * max(0, S(s * 5)), 0.2 * S(s * 5), 1]; p.jd = [0.1, -0.4 * max(0, -S(s * 5)), -0.2 * S(s * 5), 1]; x.une('t', k > 0.2, () => x.dire('tapote')); }], // sur des œufs
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.05, -0.25 + 0.3 * S(s * 6), 0.4, 1.1], e); p.pz = 0.1 * e; p.yeux = 'joie'; x.une('c', k > 0.15, () => x.dire('cri')); }],
    },
  },
  // Zan-Zig : on l'adore, on le déteste, il change d'avis aussi
  reglisse: {
    voix: { f: 150, w: 'sawtooth', v: 'aoao', vit: 1.1, chute: -0.2 }, rythme: 4.6,
    repos(t, p) { p.rz = 0.13 * S(t * 1.2); p.dx = -0.09 * S(t * 1.2); p.ai = 0.12 * S(t * 1.2 - 0.6); p.g = [0.7, -1.4, 0.4, 1]; p.d = [0.55 + 0.1 * S(t * 2), 0.1, 0.1, 1]; p.yeux = t % 6 > 4.4 ? 'malin' : 'ouvert'; p.gx = 0.5 * S(t * 0.8); },
    pense(t, p) { const s = S(t * 1.4); p.rz = 0.5 * s; p.pivot = 0.5; p.dx = -0.24 * s; p.d = [0.3, -0.9, 1.5, 1.25]; p.g = [0.8, 0.2, 0, 1]; p.yeux = 'mi'; p.gy = 0.5; p.qu = 0.4 * S(t * 2.8); }, // roule d'un bord à l'autre
    repondu(t, p) { p.yeux = 'malin'; p.g = [0.75, -1.5, 0.75, 1.05]; p.d = [0.75, -1.5, 0.75, 1.05]; p.rz = -0.12; p.qu = 0.6 * S(t * 3); p.ai = 0.15; },
    joie(t, p, x) { const c = floor(t / 0.5) % 2; p.yeux = t < 1.9 ? 'joie' : c ? 'coeur' : 'joie'; p.bouche = 'rire'; const k = min(1, t / 1.9), a = doux(k); p.dx = 0.5 * S(a * TAU); p.rz = -PI * S(a * TAU); p.pivot = 0.5; p.dy = 0.05 + 0.1 * bat(t * 6.5) + 0.65 * (0.5 - 0.5 * C(p.rz)); p.ai = 1.0 * bat(t * 3.2); p.qu = S(t * 7); p.g = [2.2, 0.3, 0.1, 1.2]; p.d = [2.2, 0.3 + 0.4 * S(t * 14), 0.1, 1.2]; x.une('r', true, () => x.dire('toupie')); x.une('h' + floor(t / 0.7), true, () => x.emettre('coeur', 2, { y: x.hauteur })); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { const k = doux((t - 0.2) / 1); p.yeux = 'triste'; p.bouche = 'langue'; p.ai = -0.95 * k; p.rz = -0.24 * k; p.dx = 0.05 * k; p.e = 1 - 0.13 * k; p.g = [0.15, 0.05, 0.1, 1.25]; p.d = [0.15, 0.05, 0.1, 1.25]; p.gy = -0.5; p.tx = 0.15 * k; x.une('f', t > 0.1, () => x.dire('trappe')); x.une('c', t > 0.7, () => x.dire('cri', 'triste')); x.une('s', t > 1.6, () => x.dire('soupir')); }, // se dévide
    gestes: {
      tic: [3, (k, p, x, s) => { const n = floor(k * 5), a = n % 2 === 0; p.yeux = a ? 'coeur' : 'croix'; p.bouche = a ? 'rire' : 'langue'; p.pz = a ? 0.12 : -0.12; p.g = a ? [0.4, -0.95, 1.2, 1.1] : [1.5, 0.3 * S(s * 25), 0.4, 1.15]; p.d = [...p.g]; p.rz = a ? 0.08 * S(s * 9) : 0.05 * S(s * 30); for (let i = 0; i < 5; i++) x.une('n' + i, k * 5 > i, () => { x.dire(i % 2 ? 'splotch' : 'bisou'); if (i % 2 === 0) x.emettre('coeur', 2, { y: x.hauteur }); }); }], // j'adore. Beurk. J'adore. Beurk. J'adore.
      bis: [2.2, (k, p, x, s) => { const e = cloche(k, 0.2, 0.7); p.ai = 1.5 * e; p.qu = e; p.rz = 0.12 * e; p.d = va(p.d, [1.9, -0.3 + 0.2 * S(s * 8), 0.5, 1.15], e); p.yeux = 'malin'; x.une('w', k > 0.15, () => x.dire('froufrou')); x.une('c', k > 0.55, () => { x.dire('clac'); x.emettre('eclat', 5, { x: 0.8, y: x.hauteur * 0.9 }); }); }], // coup de fouet
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.ai = 1.1 * e; p.qu = 1.2 * S(s * 8) * e; p.g = va(p.g, [2.1, 0.3 + 0.4 * S(s * 12), 0.1, 1.15], e); p.rz = 0.12 * e; x.une('c', k > 0.1, () => x.dire('cri')); }], // salue du bout du lacet
    },
  },
  // Mollo : l'uniforme tient mieux que lui
  guimauve: {
    voix: { f: 230, w: 'sine', v: 'oouo', vit: 0.65, chute: 0.35 }, rythme: 5.6,
    repos(t, p) { const k = (t % 5) / 5, m = doux((k - 0.25) / 0.55); p.e = 1.04 - 0.13 * m; p.px = 0.3 * m; p.pz = 0.12 * m; p.g = [0.12, 0.05, 0.05, 1 + 0.25 * m]; p.d = [0.42, -0.55, 0.75, 1]; p.yeux = m > 0.75 ? 'mi' : 'ouvert'; if (k > 0.94) { p.e = 1.1; p.px = 0; p.pz = 0; p.o = 1.25; p.yeux = 'ouvert'; } }, // se tient droit… se tient… se redresse !
    pense(t, p) { p.px = 0.35 * S(t * 0.9); p.pz = 0.1; p.g = [0.25, -0.8, 1.7, 1.25]; p.d = [0.42, -0.55, 0.75, 1]; p.tz = 0; p.gy = 0.5; p.e = 0.96 + 0.03 * S(t * 1.8); p.yeux = 'mi'; },
    repondu(t, p) { p.yeux = 'ferme'; p.g = [1.35, 2.15, 0.5, 1.1]; p.d = [0.42, -0.55, 0.75, 1]; p.e = 1.06 - 0.04 * bat(t * 0.7); p.px = 0.1 * S(t * 1.4); }, // salut militaire, un peu fondu
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.75), k = (t / 0.75) % 1, h = S(k * PI); p.dy = 0.55 * 4 * k * (1 - k); p.e = 0.55 + 0.75 * h; p.px = 0.4 * (q % 2 ? 1 : -1) * h; p.g = [1.8 + 0.8 * h, 0.5 - h, 0, 1.35]; p.d = [2.2, 0.1, 0.2, 1.2]; x.une('b' + q, true, () => { x.dire('splotch', 0.6); x.dire('boing'); }); x.une('s' + q, k > 0.4, () => x.emettre('sucre', 4, { y: x.hauteur })); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { const k = doux(t / 2); p.yeux = t < 1 ? 'triste' : 'mi'; p.bouche = 'triste'; p.e = 1 - 0.52 * k; p.px = 0.2 * S(t * 1.4) * k; p.pz = 0.15 * k; p.g = [0.5 + 0.6 * k, 0.4, 0.1, 1.2]; p.d = [0.5 + 0.35 * k, -0.2, 0.5, 1.1]; p.jg = [0.5 * k, 0, 0, 0.8]; p.jd = [0.5 * k, 0, 0, 0.8]; x.une('f' + floor(t / 0.7), true, () => x.emettre('fumee', 1, { y: x.hauteur * (1 - 0.4 * k) })); x.une('f', true, () => x.dire('friture')); x.une('c', t > 0.8, () => x.dire('cri', 'triste')); x.une('s', t > 1.9, () => x.dire('splotch')); }, // trop près du feu
    gestes: {
      tic: [3, (k, p, x) => { const h = k < 0.35, e = h ? doux(k / 0.06) : 0, m = h ? 0 : doux((k - 0.35) / 0.35) * (1 - doux((k - 0.88) / 0.1)); p.e = 1 + 0.14 * e - 0.1 * m; p.g = h ? va(p.g, [1.35, 2.15, 0.5, 1.1], e) : va([1.35, 2.15, 0.5, 1.1], [0.15, 0.1, 0.3, 1.45], m); p.px = -0.75 * m; p.pz = 0.35 * m; p.yeux = h ? 'fache' : m > 0.6 ? 'mi' : 'ouvert'; p.bouche = h ? 'plat' : m > 0.6 ? 'langue' : 'plat'; x.une('g', k > 0.03, () => { x.dire('clac'); x.dire('cri'); }); x.une('m', k > 0.4, () => x.dire('snif')); x.une('r', k > 0.88, () => { x.dire('boing'); x.bondir(0.2, 0.25); }); }], // Garde-à-vous ! … garde… à… vous…
      bis: [2.4, (k, p, x, s) => { const e = cloche(k, 0.15, 0.8); p.yeux = k < 0.45 ? 'ouvert' : 'ferme'; p.gy = 1; p.o = 1.3; p.g = va(p.g, [1.9, 0.75 + 0.4 * S(s * 22), 0.25, 1.45], e); p.bouche = 'oh'; p.dx = 0.03 * S(s * 30) * e; p.tx = -0.12 * e; x.une('f', k > 0.02, () => { x.dire('flamme', 0.5); x.emettre('fumee', 4, { y: x.hauteur }); }); x.une('p', k > 0.6, () => { x.dire('pschit'); x.emettre('fumee', 5, { y: x.hauteur + 0.1 }); }); }], // ça sent le grillé : évente son biscuit
      salut: [1.9, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.2, 0.7 * S(s * 7), 0.1, 1.5], e); p.px = 0.2 * S(s * 7 - 1) * e; p.bouche = 'rire'; x.une('c', k > 0.1, () => x.dire('cri')); }], // coucou en nouille
    },
  },
};
