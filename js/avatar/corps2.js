// Les nouveaux venus : bêtes, dinosaures, bande de la nuit et créatures de légende.
// Même recette que corps.js : des volumes fondus en une seule peau, des motifs peints, puis « batir » pour ce qui n'est qu'à eux.
import { THREE, geo, fuseau, relief, coeur } from './outils.js';
import { oreilles, pointue, bosse, rondes, chaine, queue, narines, truffe, bec, pieds, pas, TETE, TRONC, BRAS } from './corps.js';

const { sin: S, cos: C, PI, abs, max, min } = Math, BLANC = '#FFFFFF', NUIT = '#1B1924';
const courbe = (l) => { const h = new THREE.Shape(); h.moveTo(...l[0]); for (const [x, y, cx, cy] of l.slice(1)) cx === undefined ? h.lineTo(x, y) : h.quadraticCurveTo(cx, cy, x, y); return h; };
const memo = new Map(), forme1 = (k, f) => { if (!memo.has(k)) { const g = f(); g.userData.partage = true; memo.set(k, g); } return memo.get(k); };
// Nageoires, ailes et plaques : une forme découpée puis épaissie
const dorsale = () => relief(courbe([[0, -0.24], [0.42, 0.36, 0.06, 0.3], [0.4, -0.18, 0.26, 0.08], [0, -0.24, 0.2, -0.28]]), 0.07, 0.045);
const caudale = () => relief(courbe([[0, 0.02], [0.4, -0.3, 0.12, -0.22], [0.12, -0.36, 0.32, -0.4], [0, -0.24, 0.05, -0.32], [-0.12, -0.36, -0.05, -0.32], [-0.4, -0.3, -0.32, -0.4], [0, 0.02, -0.12, -0.22]]), 0.05, 0.035);
const eventail = () => relief(courbe([[-0.04, 0], [0.42, 0.42, 0.14, 0.12], [0.3, 0.04, 0.24, 0.2], [0.36, -0.3, 0.27, -0.12], [-0.04, 0, 0.12, -0.16]]), 0.05, 0.035);
const AILE = () => courbe([[0, 0], [0.34, 0.46, 0.04, 0.42], [0.92, 0.5, 0.62, 0.6], [0.8, 0.14, 0.78, 0.32], [0.56, 0.02, 0.62, 0.14], [0.3, -0.12, 0.42, 0.02], [0.02, -0.18, 0.14, -0.05]]);
const ailes = (p, c, c2, { t = 1, y = 0.5, repos = 0.25 } = {}) => { p.ailes = p.paire((s) => { const g = p.groupe(p.gC, s * 0.16, y, -0.28); g.add(p.piece(relief(AILE(), 0.035, 0.03), (x, Y) => (Y > 0.36 + 0.14 * x || abs(S(x * 10 + Y * 4)) < 0.14 ? c2 : c), { s: [s * t, t, 1] }, 'corps')); p.anime((k, dt, q) => { g.rotation.y = -s * (repos + 0.75 * q.ai * S(k * 20) + 0.1 * S(k * 2.2)); g.rotation.z = s * 0.35 * q.ai * S(k * 20 + 1); }); return g; }); };
const crocs = (p, y, l, { r = 0.026, h = 0.07, haut = true } = {}) => { p.dents = p.paire((s) => l.map((x) => { const d = p.piece(geo.cone(8), '#FFF8E8', { p: [s * x, p.fy(y), p.T.z(s * x, p.fy(y)) + 0.012], r: [haut ? PI : 0, 0, 0], s: [r, h, r * 0.7], ombre: false }); d.userData.libre = true; p.tete.add(d); return d; })).flat(); p.anime(() => { const v = ['repos', 'rire', 'parle', 'langue'].includes(p.levre) && p.f.visage !== 'vampire' && p.f.visage !== 'bandana'; for (const d of p.dents) d.visible = v; }); };
const VENTRE_MER = [[0, 0.98], [0.2, 0.93], [0.34, 0.76], [0.43, 0.5], [0.4, 0.2], [0.22, 0.06], [0, 0.04], [-0.22, 0.06], [-0.4, 0.2], [-0.43, 0.5], [-0.34, 0.76], [-0.2, 0.93]];
const nageoires = (c, l = 0.4) => ({ y: 0.42, l, r: 0.16, r1: (s) => 0.16 - 0.06 * s, plat: 0.42, batirMain(p, g, s, br) { p.chair.boule(g, c, { p: [0, -0.02, 0], s: [0.1, 0.13, 0.05], br, k: 0.04 }); } });
const doigts = (c, n, r, e, l = 0.08) => ({ batirMain(p, g, s, br) { p.chair.boule(g, c, { p: [0, -0.02, 0], s: r, br, k: 0.05, poil: 0.4 }); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * e; p.chair.boule(g, c, { p: [S(a) * (r + l * 0.4), -0.03 - C(a) * (r + l * 0.35), 0.01], s: r * 0.42, br, k: 0.05, poil: 0.2 }); } } });
const sabots = (c) => ({ batir(p, g, s, br) { p.paire((q) => p.chair.boule(g, c, { p: [q * 0.075, -0.01, 0.06], s: [0.09, 0.1, 0.17], br, k: 0.025, poil: 0 })); } });
const meches = (p, l, c, r = 0.1, k = 0.05) => l.forEach((pts, i) => p.chair.tube(p.tete, pts, r, 0.03, Array.isArray(c) ? c[i % c.length] : c, { br: p.chair.branche(), k, seg: 7, poil: 0.5 }));

export const CORPS2 = {
  // ================= bêtes de la terre et de l'air =================
  capibara: {
    matiere: 'fourrure', fond: '#A9743F', tete: { A: 0.55, H: 0.92, D: 1.0, m: 3, n: 2.6, k: -0.02, bosses: [{ x: 0, y: 0.31, z: 0.36, rx: 0.36, ry: 0.27, rz: 0.36, c: '#8E5E33', k: 0.16 }] }, tronc: { ...TRONC, A: 0.5, H: 0.86, k: -0.1 }, pivot: 0.7, cou: 0.72, jambe: 0.18,
    peindreC(t) { t.ovale(0, 0.36, 0.3, 0.3, '#C29460'); },
    yeux: [[0.37, 0.72, 0.075, 0.1]], paupiere: '#8E5E33', iris: '#8A5A30', bouche: { y: 0.17, l: 0.36, style: 'mince' },
    bras: { ...BRAS, main: '#6B4324' }, pattes: { pied: '#6B4324' }, chapeau: { r: 0.66, incl: -0.06 },
    batir(p) {
      narines(p, 0.45, 0.12, '#3B2416', 0.04); rondes(p, { x: 0.4, y: 0.93, rz: 0.5, r: 0.11, c: '#8E5E33', dedans: '#6B4324', h: 0.05 });
      if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H - 0.02, 0); g.add(p.piece(geo.boule(22), '#F7931E', { p: [0, 0.12, 0], s: [0.15, 0.13, 0.15] }, 'pate'), p.piece(fuseau([[0, 0.24, 0], [0.05, 0.3, 0.02], [0.16, 0.31, 0.04]], 0.012, 0.05, { seg: 8, cotes: 8 }), '#4E9A3B')); p.ballant(g, { raideur: 120, amorti: 6, force: 0.35 }); } // la mandarine, posée là, sereine
    },
  },
  perroquet: {
    matiere: 'plumes', fond: '#D8262E', tete: { A: 0.55, H: 0.94, D: 0.92, m: 2.2, n: 2.05 }, tronc: { A: 0.45, H: 0.9, D: 0.88, m: 2.3, k: -0.1 }, pivot: 0.7, cou: 0.7, jambe: 0.14,
    peindreT(t) { t.ovale(0.29, 0.5, 0.22, 0.25, '#FBF3E6', { miroir: true }); for (let i = 0; i < 3; i++) t.trait([[0.17 + i * 0.07, 0.36], [0.24 + i * 0.07, 0.33]], 0.03, '#D8262E', { miroir: true }); },
    peindreC(t) { t.fondu(0, 0.4, '#A9141D'); },
    yeux: [[0.28, 0.56, 0.085, 0.12]], iris: '#F2B01E', bouche: { bec: true, y: 0.36 },
    bras: { y: 0.74, l: 0.42, r: 0.17, r1: 0.14, plat: 0.45, c: (s) => (s < 0.32 ? '#D8262E' : s < 0.68 ? '#F7C325' : '#1F6FD0'), batirMain(p, g, s, br) { [-0.1, 0, 0.1].forEach((x, i) => p.chair.boule(g, '#1F6FD0', { p: [x, -0.08 - (i === 1 ? 0.07 : 0), 0], s: [0.066, 0.17, 0.05], r: [0, 0, x * 2.2], br, k: 0.05 })); } },
    pattes: { r: 0.08, c: '#5A5866', x: 0.19, batir: pieds('#5A5866') }, chapeau: { r: 0.7, incl: -0.05 },
    batir(p) {
      bec(p, 0.44, 0.14, 0.42, 0.26, '#33313D', '#454352');
      if (!p.f.tete) meches(p, [[[0, 0.86, 0.12], [0.02, 1.02, 0.06], [0.1, 1.14, -0.06]], [[-0.08, 0.86, 0.04], [-0.1, 1.0, -0.04], [-0.06, 1.12, -0.2]], [[0.08, 0.84, -0.02], [0.12, 0.96, -0.1], [0.2, 1.02, -0.24]]], ['#F7C325', '#D8262E', '#D8262E'], 0.08);
      [[-0.09, '#1F6FD0'], [0.09, '#1F6FD0'], [0, '#D8262E']].forEach(([x, c], i) => queue(p, [[0, 0.04, 0.05], [x * 0.6, -0.16, -0.14], [x * 1.6, -0.42 - (i === 2 ? 0.1 : 0), -0.3]], 0.1, 0.05, c, { x, y: 0.24, plat: 1.2 }));
    },
  },
  chameau: {
    matiere: 'fourrure', fond: '#C99A5B', tete: { A: 0.46, H: 0.86, D: 1.0, m: 2.3, n: 2.05, k: 0.08, bosses: [{ x: 0, y: 0.24, z: 0.36, rx: 0.29, ry: 0.2, rz: 0.4, c: '#DDB47C', k: 0.16 }] }, tronc: { ...TRONC, A: 0.48, H: 0.84, k: -0.1 }, pivot: 0.92, cou: 0.86, jambe: 0.3,
    peindreC(t) { t.ovale(0, 0.36, 0.26, 0.28, '#E3C08C'); },
    yeux: [[0.26, 0.62, 0.095, 0.13]], paupiere: '#A97C43', iris: '#8A5A30', bouche: { y: 0.17, l: 0.42, style: 'mince' },
    bras: { ...BRAS, l: 0.4, main: '#8C6234' }, pattes: { r: 0.14, pied: '#8C6234' }, chapeau: { r: 0.72, incl: -0.05 },
    batir(p) {
      p.chair.tube(p.corps, [[0, 0.62, 0], [0, 0.86, -0.03], [0, 1.12, 0]], 0.26, 0.24, '#C99A5B', { os: [p.corps, p.tete], k: 0.14, seg: 5 });
      for (const [y, z] of [[0.66, -0.4], [0.3, -0.46]]) p.chair.boule(p.gC, (x, Y) => ['#C99A5B', '#A97C43', pas((Y - 0.3) * 2)], { p: [0, y, z], s: [0.21, 0.2, 0.26], r: [-0.7, 0, 0], br: p.chair.branche(), k: 0.14 });
      narines(p, 0.33, 0.085, '#5E3F20', 0.028);
      oreilles(p, { x: 0.36, y: 0.86, rz: 1.0, ouvre: 0.15, faire: (g) => pointue(p, g, { h: 0.2, r: 0.09, c: '#C99A5B', dedans: '#E3C08C' }) });
      if (!p.f.tete) meches(p, [[[0, 0.8, 0.1], [-0.03, 0.96, 0.14], [-0.1, 0.96, 0.26]], [[0.06, 0.8, 0.04], [0.1, 0.96, 0.06], [0.14, 0.94, 0.2]], [[-0.06, 0.78, 0], [-0.12, 0.94, 0], [-0.22, 0.9, 0.08]]], '#8C6234', 0.1);
      p.paire((s) => [0, 1].forEach((i) => p.nez.add(p.piece(fuseau([[s * (0.32 + i * 0.03), 0.6 - i * 0.03, 0.33], [s * (0.39 + i * 0.03), 0.62 - i * 0.04, 0.35], [s * (0.43 + i * 0.03), 0.66 - i * 0.05, 0.35]], 0.012, 0.004, { seg: 6, cotes: 6 }), '#3B2416', { ombre: false }))));
      queue(p, [[0, 0, 0.05], [0.06, -0.12, -0.12], [0.1, -0.3, -0.14]], 0.055, 0.04, '#C99A5B', { boule: { c: '#8C6234', r: [0.07, 0.1, 0.07] } });
    },
  },
  bichon: {
    matiere: 'soie', fond: '#FAF7F2', tete: { A: 0.6, H: 0.98, D: 0.9, m: 2.2, n: 2.05, bosses: [{ x: 0, y: 0.3, z: 0.4, rx: 0.25, ry: 0.19, rz: 0.27, c: '#FFFFFF', poil: 0.45 }] }, tronc: { ...TRONC, A: 0.45 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    peindreT(t) { t.forme([[0.1, 0.97], [0.085, 0.66], [0.16, 0.42], [0.36, 0.33], [0.6, 0.42], [0.62, 0.78], [0.34, 0.97]], '#26242E', { miroir: true }); t.forme([[0.62, 0.98], [0.55, 0.5], [0.6, 0.1], [1, 0.05], [1, 0.98]], '#26242E', { tour: true, rond: false, miroir: true }); },
    peindreC(t) { t.forme([[0.5, 0.84], [0.46, 0.5], [0.6, 0.12], [1.02, 0.06], [1.02, 0.84]], '#26242E', { tour: true, rond: false, miroir: true }); },
    yeux: [[0.27, 0.53, 0.1, 0.14]], iris: '#A0622D', bouche: { y: 0.235, l: 0.42, style: 'chat' },
    bras: { ...BRAS, c: (s) => (s < 0.4 ? '#26242E' : '#FAF7F2') }, pattes: { r: 0.17, pied: '#FFFFFF' }, chapeau: { r: 0.88, incl: -0.05 },
    batir(p) {
      truffe(p, 0.36, 0.085);
      oreilles(p, { x: 0.46, y: 0.84, rz: 0, ouvre: 0.05, souple: 40, faire: (g, s) => p.chair.tube(g, [[-s * 0.06, 0.02, 0], [s * 0.09, 0, 0.02], [s * 0.13, -0.22, 0.05], [s * 0.1, -0.46, 0.08]], 0.1, 0.08, '#26242E', { milieu: 0.13, poil: 0.6, s: [1, 1, 0.7], br: p.chair.branche(), k: 0.1, seg: 8 }) });
      if (!p.f.tete) meches(p, [[[0, 0.86, 0.1], [-0.05, 1.03, 0.16], [-0.16, 0.98, 0.3]], [[0.03, 0.86, 0.06], [0.08, 1.02, 0.12], [0.18, 0.96, 0.24]]], ['#FAF7F2', '#26242E'], 0.12, 0.09);
      queue(p, [[0, 0, 0.05], [0.12, 0.22, -0.2], [0.34, 0.4, -0.16], [0.52, 0.26, -0.06]], 0.09, 0.08, (x) => ['#26242E', '#FAF7F2', pas((x - 0.24) * 6)], { milieu: 0.16 });
    },
  },
  gecko: {
    matiere: 'granule', fond: '#7BC043', tete: { A: 0.66, H: 0.82, D: 0.98, m: 2.3, n: 2.05, k: -0.08, bosses: [{ x: 0.39, y: 0.62, z: 0.2, rx: 0.2, ry: 0.2, rz: 0.22, c: '#7BC043' }, { x: -0.39, y: 0.62, z: 0.2, rx: 0.2, ry: 0.2, rz: 0.22, c: '#7BC043' }] }, tronc: { ...TRONC, A: 0.37 }, pivot: 0.67, cou: 0.69, jambe: 0.2, w: 0.6, haut: 0.88,
    peindreT(t) { t.trait([[0, 0.8], [0, 0.6]], 0.13, '#E4572E'); t.ovale(0.17, 0.66, 0.05, 0.06, '#E4572E', { miroir: true }); [[0.5, 0.66], [0.72, 0.72], [0.9, 0.6], [0.64, 0.5]].forEach(([d, y]) => t.ovale(d, y, 0.05, 0.06, '#E4572E', { tour: true, miroir: true })); },
    peindreC(t) { t.ovale(0, 0.38, 0.23, 0.32, '#DDF0B2'); [[0.5, 0.6], [0.62, 0.34], [0.86, 0.62], [0.84, 0.3]].forEach(([d, y]) => t.ovale(d, y, 0.06, 0.06, '#E4572E', { tour: true, miroir: true })); },
    yeux: [[0.39, 0.79, 0.125, 0.145]], iris: '#FFD23F', bouche: { y: 0.38, l: 0.84, style: 'large' },
    bras: { ...BRAS, r: 0.1, r1: 0.085, ...doigts('#7BC043', 4, 0.09, 0.62, 0.1) }, pattes: { r: 0.12, batir: pieds('#7BC043', 4, 0.2, false) }, chapeau: { r: 0.44, z: -0.12, incl: -0.16, bas: 0.02 },
    batir(p) { narines(p, 0.56, 0.05, '#3F6E1C', 0.016); queue(p, [[0, 0, 0.05], [0.24, -0.1, -0.18], [0.6, -0.06, -0.26], [0.8, 0.2, -0.2], [0.62, 0.36, -0.14]], 0.13, 0.03, (x, y, z, s) => (S(s * 24) > 0.55 ? '#E4572E' : '#7BC043'), { milieu: 0.13 }); },
  },
  cerf: {
    matiere: 'velours', fond: '#9A623A', tete: { A: 0.52, H: 1.0, D: 0.98, m: 2.2, n: 2.05, k: 0.08, bosses: [{ x: 0, y: 0.26, z: 0.38, rx: 0.23, ry: 0.19, rz: 0.35, c: '#D9B48C', k: 0.16 }] }, tronc: { ...TRONC, A: 0.4, H: 0.88 }, pivot: 0.76, cou: 0.78, jambe: 0.3,
    peindreT(t) { t.ovale(0.28, 0.5, 0.18, 0.2, '#D9B48C', { miroir: true }); },
    peindreC(t) { t.ovale(0, 0.44, 0.24, 0.4, '#EBD5B6'); for (const [d, y] of [[0.5, 0.62], [0.62, 0.42], [0.5, 0.24], [0.76, 0.6], [0.8, 0.3], [0.94, 0.48]]) t.ovale(d, y, 0.045, 0.045, '#9A623B', { tour: true, miroir: true }); },
    yeux: [[0.29, 0.54, 0.1, 0.15]], iris: '#A0622D', bouche: { y: 0.17, l: 0.32, style: 'mince' },
    bras: { ...BRAS, r: 0.11, r1: 0.1, l: 0.4, ...sabots('#3B2A20'), batirMain(p, g, s, br) { p.paire((q) => p.chair.boule(g, '#3B2A20', { p: [q * 0.05, -0.06, 0], s: [0.06, 0.1, 0.09], br, k: 0.025, poil: 0 })); } }, pattes: { r: 0.12, ...sabots('#3B2A20') }, chapeau: { r: 0.62, incl: -0.05 },
    batir(p) {
      truffe(p, 0.35, 0.09); oreilles(p, { x: 0.42, y: 0.76, rz: 1.15, ouvre: 0.15, faire: (g) => pointue(p, g, { h: 0.36, r: 0.11, milieu: 0.13, c: '#9A623A', dedans: '#EBD5B6' }) });
      p.paire((s) => { // les bois, un andouiller après l'autre
        const g = p.groupe(p.tete, s * 0.2, p.T.H * 0.93, -0.02), c = (x, y) => (y > 0.42 ? '#F1E3C4' : '#C9A878'), t = (a, r) => g.add(p.piece(fuseau(a.map(([x, y, z]) => [s * x, y, z]), r, 0.014, { seg: 12, cotes: 8 }), c, {}, 'pate')); g.rotation.z = p.f.tete ? -s * 0.35 : 0;
        t([[0, -0.08, 0], [0.12, 0.2, -0.02], [0.34, 0.4, 0], [0.38, 0.66, 0.06]], 0.05); t([[0.08, 0.12, 0], [0.1, 0.22, 0.12], [0.06, 0.32, 0.2]], 0.034); t([[0.2, 0.3, 0], [0.16, 0.44, 0.02], [0.18, 0.6, 0.04]], 0.032); t([[0.34, 0.44, 0.01], [0.48, 0.52, 0], [0.56, 0.64, 0.02]], 0.03);
      });
      bosse(p, p.C, 0, 0.26, 0.05, [0.09, 0.12, 0.09], '#FFF6E6');
    },
  },
  loup: {
    matiere: 'fourrure', fond: '#7F8896', tete: { ...TETE, A: 0.64, H: 1.0, bosses: [{ x: 0, y: 0.29, z: 0.36, rx: 0.2, ry: 0.155, rz: 0.36, c: '#EEF1F5', k: 0.12 }] }, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.24,
    peindreT(t) { t.forme([[0, 0.375], [0.07, 0.35], [0.16, 0.345], [0.27, 0.4], [0.38, 0.47], [0.5, 0.47], [0.56, 0.36], [0.5, 0.12], [0.3, 0.015], [0, 0.004], [-0.3, 0.015], [-0.5, 0.12], [-0.56, 0.36], [-0.5, 0.47], [-0.38, 0.47], [-0.27, 0.4], [-0.16, 0.345], [-0.07, 0.35]], '#EEF1F5', { tour: true }); t.forme([[0, 0.5], [0.09, 0.78], [0.2, 0.98], [-0.2, 0.98], [-0.09, 0.78]], '#4C5463'); t.trait([[0.17, 0.72], [0.28, 0.79], [0.38, 0.75]], 0.06, '#EEF1F5', { miroir: true }); },
    peindreC(t) { t.ovale(0, 0.44, 0.25, 0.36, '#EEF1F5'); t.forme([[0.7, 0.84], [0.72, 0.1], [1.02, 0.1], [1.02, 0.84]], '#4C5463', { tour: true, rond: false, miroir: true }); },
    yeux: [[0.29, 0.54, 0.095, 0.135]], iris: '#F2B01E', bouche: { y: 0.195, l: 0.36, style: 'sourire' },
    bras: { ...BRAS, main: '#EEF1F5' }, pattes: { pied: '#EEF1F5' }, chapeau: { r: 0.86, incl: -0.06 },
    batir(p) {
      truffe(p, 0.36, 0.08); oreilles(p, { x: 0.38, y: 0.9, rz: 0.28, ouvre: 0.35, faire: (g) => pointue(p, g, { h: 0.42, r: 0.17, c: '#7F8896', bout: '#3A404D', dedans: '#D9C4BE' }) });
      p.paire((s) => { for (let i = 0; i < 3; i++) { const y = 0.52 - i * 0.14, a = p.T.a(y); p.chair.tube(p.tete, [[s * (a - 0.16), y + 0.04, 0.02], [s * (a + 0.04), y - 0.03, 0.03], [s * (a + 0.18 - i * 0.02), y - 0.14, 0.03]], 0.13, 0.03, i ? '#EEF1F5' : '#7F8896', { s: [1, 1, 1.2], k: 0.1, br: p.chair.branche(), seg: 5 }); } });
      queue(p, [[0, 0, 0.05], [0.2, -0.12, -0.18], [0.46, -0.16, -0.26], [0.66, 0.02, -0.24]], 0.08, 0.03, (x, y, z, s) => ['#7F8896', '#3A404D', pas((s - 0.7) * 6)], { milieu: 0.19 });
    },
  },
  // ================= bêtes de la mer =================
  orque: {
    matiere: 'mouille', fond: '#20232F', tete: { A: 0.64, H: 1.42, D: 0.96, m: 2.5, n: 2, k: -0.08, bosses: [{ x: 0, y: 0.68, z: 0.3, rx: 0.4, ry: 0.2, rz: 0.4, c: '#20232F', k: 0.18 }] }, cou: 0.4, jambe: 0.14,
    peindreT(t) { t.forme(VENTRE_MER.map(([x, y]) => [x * 1.08, y * 0.66]), '#F6F9FC', { tour: true }); t.forme([[0.37, 1.02], [0.41, 1.14], [0.52, 1.17], [0.6, 1.08], [0.55, 0.99], [0.45, 0.97]], '#F6F9FC', { miroir: true }); t.ovale(1, 1.0, 0.16, 0.12, '#8A93A3', { tour: true, miroir: true }); },
    yeux: [[0.36, 0.63, 0.08, 0.115]], iris: '#4FB3E8', bouche: { y: 0.44, l: 0.62, style: 'ravi' },
    bras: nageoires('#20232F', 0.42), pattes: { r: 0.15, x: 0.24 }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) { crocs(p, 0.47, [0.07, 0.17]); const g = p.groupe(p.tete, 0, p.f.tete ? 0.86 : 1.18, -0.34); g.rotation.y = PI / 2; g.add(p.piece(dorsale(), '#20232F', { s: [1, 1.35, 1] }, 'corps')); p.ballant(g, { force: 0.2 }); queue(p, [[0, 0, 0.05], [0.18, -0.05, -0.2], [0.4, 0.02, -0.3]], 0.17, 0.07, '#20232F', { y: 0.16, plus: (i, os) => os[3].add(p.piece(caudale(), '#20232F', { p: [-0.02, 0, 0], r: [-1.1, 0, 0.9], s: 1.15 }, 'corps')) }); },
  },
  dauphin: {
    matiere: 'mouille', fond: '#6E90BC', tete: { A: 0.56, H: 1.38, D: 0.94, m: 2.4, n: 2, k: -0.08, bosses: [{ x: 0, y: 0.8, z: 0.36, rx: 0.19, ry: 0.115, rz: 0.44, c: '#6E90BC', k: 0.16 }] }, cou: 0.4, jambe: 0.14,
    peindreT(t) { t.forme(VENTRE_MER.map(([x, y]) => [x * 0.95, y * 0.82]), '#F1F6FA'); t.fondu(0.2, 0.7, '#6E90BD'); t.forme(VENTRE_MER.map(([x, y]) => [x * 0.88, y * 0.78]), '#F1F6FA'); },
    yeux: [[0.3, 0.7, 0.085, 0.125]], iris: '#3E7FC4', bouche: { y: 0.55, l: 0.3, style: 'sourire' },
    bras: nageoires('#6E90BC'), pattes: { r: 0.14, x: 0.23 }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) { p.tete.add(p.piece(geo.boule(12), '#3F5D85', { p: [0, p.T.H - 0.005, 0.02], s: [0.05, 0.016, 0.03], ombre: false })); const g = p.groupe(p.tete, 0, p.f.tete ? 0.8 : 1.02, -0.36); g.rotation.y = PI / 2; g.add(p.piece(dorsale(), '#5A7BA6', { s: 0.95 }, 'corps')); p.ballant(g, { force: 0.25 }); queue(p, [[0, 0, 0.05], [0.2, -0.05, -0.18], [0.44, 0.04, -0.26]], 0.14, 0.055, '#6E90BC', { y: 0.16, plus: (i, os) => os[3].add(p.piece(caudale(), '#5A7BA6', { p: [-0.02, 0, 0], r: [-1.0, 0, 1.0] }, 'corps')) }); },
  },
  baleine: {
    matiere: 'mouille', fond: '#3E6C9E', tete: { A: 0.82, H: 1.2, D: 0.9, m: 2.5, n: 2.1, k: -0.12 }, cou: 0.3, jambe: 0.14,
    peindreT(t) { t.forme([[0, 0.43], [0.3, 0.44], [0.52, 0.5], [0.66, 0.4], [0.62, 0.02], [-0.62, 0.02], [-0.66, 0.4], [-0.52, 0.5], [-0.3, 0.44]], '#E6F0F7', { tour: true }); for (let i = -6; i <= 6; i++) t.trait([[i * 0.095, 0.03], [i * 0.1, 0.36 + 0.02 * abs(i % 2)]], 0.022, '#9DBAD3', { tour: true }); t.ovale(0.5, 0.86, 0.03, 0.03, '#6E97C2', { miroir: true }); t.ovale(0.42, 0.94, 0.02, 0.02, '#6E97C2', { miroir: true }); },
    yeux: [[0.47, 0.52, 0.08, 0.12]], iris: '#6FB6E8', bouche: { y: 0.4, l: 0.92, style: 'large' }, joues: { x: 0.62, y: 0.42, l: 0.13, c: '#F2A0B4' },
    bras: { ...nageoires('#3E6C9E', 0.36), y: 0.3 }, pattes: { r: 0.15, x: 0.32 }, chapeau: { r: 0.62, incl: -0.05 },
    batir(p) {
      if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H - 0.02, -0.04), c = '#A9DDFA'; p.paire((s) => g.add(p.piece(fuseau([[0, -0.02, 0], [s * 0.05, 0.22, 0], [s * 0.2, 0.32, 0], [s * 0.3, 0.2, 0]], 0.04, 0.05, { seg: 14 }), c, {}, 'bulle'), p.piece(geo.boule(12), c, { p: [s * 0.32, 0.12, 0], s: [0.055, 0.07, 0.055] }, 'bulle'))); g.add(p.piece(geo.boule(12), c, { p: [0, 0.36, 0], s: 0.05 }, 'bulle')); p.jet = g; p.anime((t, dt, q) => { const v = max(0.05, 0.55 + 0.35 * S(t * 2.2) + q.ai * 0.7); g.scale.set(0.8 + v * 0.25, v, 0.8 + v * 0.25); }); }
      queue(p, [[0, 0, 0.05], [0.26, -0.04, -0.2], [0.6, 0.16, -0.28]], 0.24, 0.08, '#3E6C9E', { y: 0.2, plus: (i, os) => os[3].add(p.piece(caudale(), '#325A86', { p: [-0.02, 0, 0], r: [-0.8, 0, 1.6], s: 1.25 }, 'corps')) });
    },
  },
  poisson: {
    matiere: 'ecailles', fond: '#F2742B', tete: { A: 0.64, H: 1.2, D: 0.74, m: 2.3, n: 2 }, cou: 0.32, jambe: 0.14,
    peindreT(t) { t.bande(0.87, 1.05, '#26222B').bande(0.9, 1.02, '#FFFFFF').bande(0.17, 0.39, '#26222B').bande(0.2, 0.36, '#FFFFFF'); },
    yeux: [[0.3, 0.59, 0.11, 0.15]], iris: '#E2A02B', bouche: { y: 0.42, l: 0.34, style: 'ouvert' },
    bras: { y: 0.42, l: 0.3, r: 0.15, r1: 0.17, plat: 0.3, batirMain(p, g, s, br) { p.chair.boule(g, '#26222B', { p: [0, 0, 0], s: [0.16, 0.08, 0.03], br, k: 0.05 }); } }, pattes: { r: 0.12, x: 0.24, batir: pieds('#F2742B', 3, 0.16, false) }, chapeau: { r: 0.62, incl: -0.04 },
    batir(p) {
      const y = p.fy(0.42), z = p.T.z(0, y); p.nez.add(p.piece(geo.tore(0.24), '#F79A62', { p: [0, y - 0.005, z - 0.005], s: [0.09, 0.085, 0.11], ombre: false }));
      const g = p.groupe(p.tete, 0, p.f.tete ? 0.7 : 1.0, -0.2); g.rotation.y = PI / 2; g.add(p.piece(dorsale(), (x, Y) => (Y > 0.2 ? '#26222B' : '#F2742B'), { s: [1.1, 0.9, 0.7] }, 'corps')); p.ballant(g, { force: 0.3 });
      queue(p, [[0, 0, 0.05], [0.16, 0, -0.16], [0.4, 0.04, -0.22]], 0.14, 0.06, '#F2742B', { y: 0.3, plus: (i, os) => os[3].add(p.piece(eventail(), (x) => (x > 0.3 ? '#26222B' : '#F2742B'), { p: [-0.04, 0, 0], r: [0, 0.2, 0], s: 1.1 }, 'corps')) });
    },
  },
  // ================= dinosaures =================
  trex: {
    matiere: 'cuir', fond: '#6F8C3C', tete: { A: 0.56, H: 1.02, D: 1.04, m: 2.5, n: 2.2, k: -0.06, bosses: [{ x: 0, y: 0.33, z: 0.36, rx: 0.44, ry: 0.27, rz: 0.42, c: '#6F8C3C', k: 0.16 }, { x: 0.27, y: 0.79, z: 0.3, rx: 0.14, ry: 0.07, rz: 0.17, c: '#55702B' }, { x: -0.27, y: 0.79, z: 0.3, rx: 0.14, ry: 0.07, rz: 0.17, c: '#55702B' }] }, tronc: { A: 0.46, H: 0.88, D: 0.95, m: 2.4, n: 2, k: -0.22 }, pivot: 0.7, cou: 0.72, jambe: 0.26,
    peindreT(t) { for (let i = 0; i < 4; i++) t.trait([[0.42 + i * 0.16, 0.98], [0.46 + i * 0.16, 0.62]], 0.09, '#55702B', { tour: true, miroir: true }); },
    peindreC(t) { for (let i = 0; i < 4; i++) t.trait([[0.5 + i * 0.14, 0.8], [0.44 + i * 0.14, 0.44]], 0.09, '#55702B', { tour: true, miroir: true }); t.ovale(0, 0.4, 0.27, 0.36, '#E6DCA2'); for (let i = 0; i < 4; i++) t.trait([[-0.2, 0.2 + i * 0.13], [0.2, 0.2 + i * 0.13]], 0.025, '#C9BC7E'); },
    yeux: [[0.27, 0.66, 0.095, 0.125]], iris: '#F2B01E', bouche: { y: 0.25, l: 0.8, style: 'large' },
    bras: { y: 0.66, l: 0.2, r: 0.09, r1: 0.075, rm: 0.08, batirMain(p, g, s, br) { p.chair.boule(g, '#6F8C3C', { p: [0, -0.01, 0], s: 0.085, br, k: 0.04 }); for (const q of [-1, 1]) g.add(p.piece(geo.cone(8), '#F1E6C4', { p: [q * 0.04, -0.1, 0.03], r: [PI * 0.95, 0, 0], s: [0.024, 0.08, 0.024], ombre: false })); } },
    pattes: { r: 0.2, x: 0.25, batir(p, g, s, br) { p.chair.boule(g, '#6F8C3C', { p: [0, 0.01, 0.07], s: [0.2, 0.12, 0.26], br, k: 0.08 }); for (let i = -1; i <= 1; i++) g.add(p.piece(geo.cone(8), '#F1E6C4', { p: [i * 0.1, -0.05, 0.31], r: [PI / 2, 0, 0], s: [0.035, 0.09, 0.035] })); } }, chapeau: { r: 0.74, incl: -0.05 },
    batir(p) { crocs(p, 0.245, [0.08, 0.2, 0.31], { r: 0.03, h: 0.08 }); narines(p, 0.45, 0.1, '#33431A', 0.024); queue(p, [[0, 0.02, 0.05], [0.24, -0.12, -0.24], [0.6, -0.16, -0.34], [0.92, 0.06, -0.26]], 0.26, 0.03, (x, y, z, s) => (S(s * 26) > 0.6 ? '#55702B' : '#6F8C3C'), { y: 0.26 }); },
  },
  tricera: {
    matiere: 'cuir', fond: '#8E8A72', tete: { A: 0.55, H: 0.9, D: 1.0, m: 2.3, n: 2.05, k: -0.04, bosses: [{ x: 0, y: 0.26, z: 0.38, rx: 0.27, ry: 0.2, rz: 0.34, c: '#A39F85', k: 0.14 }] }, tronc: { ...TRONC, A: 0.48, k: -0.18 }, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreC(t) { t.ovale(0, 0.38, 0.28, 0.32, '#D8D0AE'); for (const [d, y] of [[0.52, 0.6], [0.66, 0.34], [0.84, 0.62]]) t.ovale(d, y, 0.07, 0.07, '#75715B', { tour: true, miroir: true }); },
    yeux: [[0.32, 0.55, 0.095, 0.13]], iris: '#D98A3A', bouche: { y: 0.19, l: 0.42, style: 'sourire' },
    bras: BRAS, pattes: { r: 0.18, batir: pieds('#8E8A72', 3, 0.18, false) }, chapeau: { r: 0.6, incl: -0.02, z: 0.06 },
    batir(p) {
      const br = p.chair.branche(); p.chair.boule(p.tete, (x, y) => { const q = x * x + y * y; return ['#8E8A72', '#C4623F', pas((q - 0.36) * 6) * pas((0.9 - q) * 9)]; }, { p: [0, 0.66, -0.26], s: [0.84, 0.66, 0.12], r: [-0.12, 0, 0], br, k: 0.12 });
      for (let i = 0; i < 9; i++) { const a = PI * (-0.08 + (i / 8) * 1.16); p.tete.add(p.piece(geo.cone(10), '#F1E6C4', { p: [C(a) * 0.85, 0.66 + S(a) * 0.67, -0.26 - S(a) * 0.08], r: [0, 0, a - PI / 2], s: [0.055, 0.12, 0.055] })); }
      p.paire((s) => p.tete.add(p.piece(fuseau([[s * 0.24, 0.72, 0.3], [s * 0.3, 0.9, 0.5], [s * 0.3, 1.1, 0.6]], 0.075, 0.012, { seg: 14 }), '#F1E6C4'))); p.nez.add(p.piece(geo.cone(12), '#F1E6C4', { p: [0, 0.44, 0.66], r: [0.7, 0, 0], s: [0.06, 0.17, 0.06] })); narines(p, 0.33, 0.1, '#4A4736', 0.022);
      queue(p, [[0, 0, 0.05], [0.22, -0.12, -0.22], [0.52, -0.14, -0.28], [0.72, 0.02, -0.22]], 0.2, 0.03, '#8E8A72');
    },
  },
  diplo: {
    matiere: 'cuir', fond: '#7C93A6', tete: { A: 0.38, H: 0.62, D: 1.08, m: 2.2, n: 2.05, bosses: [{ x: 0, y: 0.2, z: 0.24, rx: 0.27, ry: 0.15, rz: 0.32, c: '#7C93A6', k: 0.14 }] }, tronc: { A: 0.54, H: 0.86, D: 0.95, m: 2.3, n: 2, k: -0.16 }, pivot: 1.18, cou: 0.78, jambe: 0.26,
    peindreC(t) { t.ovale(0, 0.36, 0.32, 0.32, '#D9E2E6'); for (const [d, y] of [[0.5, 0.66], [0.62, 0.4], [0.8, 0.64], [0.9, 0.34]]) t.ovale(d, y, 0.07, 0.07, '#5F768A', { tour: true, miroir: true }); },
    yeux: [[0.21, 0.63, 0.085, 0.12]], iris: '#7FC4A0', bouche: { y: 0.28, l: 0.4, style: 'sourire' }, joues: { x: 0.27, y: 0.38, l: 0.1, c: '#E89AA8' },
    bras: { ...BRAS, l: 0.34, y: 0.66 }, pattes: { r: 0.2, x: 0.27, batir: pieds('#7C93A6', 3, 0.2, false) }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      p.chair.tube(p.corps, [[0, 0.56, -0.04], [0, 0.86, -0.02], [0, 1.12, -0.02], [0, 1.42, 0]], 0.36, 0.2, (x, y, z, s) => (z > 0.08 ? ['#7C93A6', '#D9E2E6', pas((0.62 - s) * 4) * pas((z - 0.08) * 9)] : '#7C93A6'), { os: [p.corps, p.corps, p.tete], k: 0.14, seg: 8 });
      narines(p, 0.45, 0.06, '#3E4F5E', 0.018); for (let i = 0; i < 4; i++) p.corps.add(p.piece(geo.cone(10), '#D9A15F', { p: [0, 0.78 + i * 0.16, -0.36 + i * 0.05], r: [-1.2, 0, 0], s: [0.05, 0.1, 0.05] }));
      queue(p, [[0, 0, 0.05], [0.26, -0.12, -0.26], [0.66, -0.14, -0.36], [1.0, 0.12, -0.26], [1.06, 0.36, -0.16]], 0.22, 0.025, '#7C93A6');
    },
  },
  stego: {
    matiere: 'cuir', fond: '#B07D3E', tete: { A: 0.48, H: 0.78, D: 1.02, m: 2.3, n: 2.05, k: -0.06, bosses: [{ x: 0, y: 0.24, z: 0.32, rx: 0.27, ry: 0.18, rz: 0.34, c: '#C79A5E', k: 0.14 }] }, tronc: { A: 0.5, H: 0.9, D: 1.0, m: 2.3, n: 2, k: -0.18 }, pivot: 0.72, cou: 0.74, jambe: 0.22,
    peindreC(t) { t.ovale(0, 0.38, 0.28, 0.33, '#EBD7A8'); },
    yeux: [[0.27, 0.6, 0.09, 0.125]], iris: '#6FAE5C', bouche: { y: 0.22, l: 0.42, style: 'sourire' },
    bras: BRAS, pattes: { r: 0.18, batir: pieds('#B07D3E', 3, 0.18, false) }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      narines(p, 0.38, 0.08, '#5C3D18', 0.02); const g0 = forme1('plaque', () => relief(courbe([[0, -0.2], [-0.2, 0.06, -0.16, -0.12], [0, 0.32, -0.12, 0.22], [0.2, 0.06, 0.12, 0.22], [0, -0.2, 0.16, -0.12]]), 0.03, 0.03)), pl = (par, x, y, z, k, ry, rz) => par.add(p.piece(g0.clone(), (X, Y) => ['#D9482B', '#F2A541', 0][Y > 0.12 ? 1 : 0], { p: [x, y, z], r: [0, ry, rz], s: k }, 'corps'));
      if (!p.f.tete) { pl(p.tete, 0, 0.86, 0.02, 0.62, PI / 2, 0); } p.paire((s) => { pl(p.tete, s * 0.2, 0.74, -0.26, 0.78, s * 0.9, -s * 0.35); pl(p.gC, s * 0.3, 0.74, -0.34, 1.0, s * 0.75, -s * 0.7); pl(p.gC, s * 0.36, 0.42, -0.4, 1.05, s * 0.7, -s * 1.05); pl(p.gC, s * 0.3, 0.16, -0.42, 0.8, s * 0.7, -s * 1.3); });
      queue(p, [[0, 0, 0.05], [0.24, -0.12, -0.24], [0.6, -0.14, -0.32], [0.86, 0.06, -0.24]], 0.2, 0.05, '#B07D3E', { plus: (i, os) => { for (const [a, b] of [[0.5, 0.05], [-0.4, 0], [2.4, -0.12], [-2.6, -0.14]]) os[3].add(p.piece(geo.cone(10), '#F1E6C4', { p: [b + S(a) * 0.04, C(a) * 0.12, 0], r: [0, 0, -a], s: [0.035, 0.2, 0.035] })); } });
    },
  },
  ptero: {
    matiere: 'granule', fond: '#B5654A', tete: { A: 0.44, H: 0.78, D: 1.0, m: 2.2, n: 2.05 }, tronc: { ...TRONC, A: 0.38, H: 0.82 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    peindreC(t) { t.ovale(0, 0.4, 0.23, 0.32, '#F0D3AE'); },
    yeux: [[0.24, 0.6, 0.095, 0.13]], iris: '#F2C230', bouche: { bec: true, y: 0.36 },
    bras: { ...BRAS, r: 0.1, r1: 0.085, ...doigts('#B5654A', 3, 0.085, 0.6) }, pattes: { r: 0.11, batir: pieds('#B5654A', 3, 0.17, false) }, chapeau: { r: 0.66, incl: -0.04 },
    batir(p) {
      bec(p, 0.38, 0.13, 0.26, 0.5, '#E8B04A', '#C98B2C'); p.chair.tube(p.tete, [[0, 0.6, -0.08], [0, 0.86, -0.22], [0.02, 1.12, -0.44], [0.05, 1.28, -0.62]], 0.2, 0.04, (x, y, z, s) => ['#B5654A', '#E0493A', pas((s - 0.35) * 3)], { s: [0.6, 1, 1], br: p.chair.branche(), k: 0.14 });
      ailes(p, '#D98A62', '#9A4F38', { t: 1.15, y: 0.42, repos: 0.12 }); queue(p, [[0, 0, 0.05], [0.12, -0.08, -0.14], [0.3, -0.06, -0.2]], 0.09, 0.03, '#B5654A');
    },
  },
  // ================= la bande de la nuit =================
  punk: {
    matiere: 'fourrure', fond: '#8E8996', tete: { A: 0.56, H: 0.96, D: 0.98, m: 2.2, n: 2.05, k: -0.04, bosses: [{ x: 0, y: 0.28, z: 0.36, rx: 0.2, ry: 0.155, rz: 0.36, c: '#C9C4CE', k: 0.13 }] }, tronc: { ...TRONC, A: 0.4 }, pivot: 0.68, cou: 0.7, jambe: 0.24,
    peindreT(t) { t.forme([[0.13, 0.5], [0.28, 0.72], [0.46, 0.7], [0.4, 0.5], [0.34, 0.27], [0.24, 0.4]], NUIT, { miroir: true }); },
    peindreC(t) { t.forme([[0.24, 0.86], [0.3, 0.5], [0.26, 0.12], [1.02, 0.1], [1.02, 0.86]], NUIT, { tour: true, rond: false, miroir: true }); t.ovale(0.08, 0.4, 0.15, 0.24, '#C9C4CE').ovale(-0.08, 0.4, 0.15, 0.24, '#C9C4CE'); t.bande(0.05, 0.13, '#C2282D'); },
    yeux: [[0.27, 0.53, 0.095, 0.135]], iris: '#7FE04B', bouche: { y: 0.17, l: 0.34, style: 'sourire' },
    bras: { ...BRAS, r: 0.11, r1: 0.1, c: (s) => (s < 0.3 ? NUIT : '#8E8996'), main: '#E8A3AC' }, pattes: { r: 0.14, pied: '#C2282D', c: '#33303D' }, chapeau: { r: 0.8, incl: -0.06 },
    batir(p) {
      truffe(p, 0.36, 0.066, '#E0708C'); rondes(p, { x: 0.46, y: 0.86, rz: 0.75, r: 0.26, c: '#8E8996', dedans: '#E8A3AC', plat: 0.4, h: 0.14, ouvre: 0.1 });
      p.paire((s) => { p.nez.add(p.piece(geo.boite(0.2), '#FFF8E8', { p: [s * 0.032, p.fy(0.135), p.T.z(0, p.fy(0.14)) + 0.005], s: [0.055, 0.085, 0.02], ombre: false })); });
      const e = p.oreilles[1]; if (e) for (let i = 0; i < 3; i++) e.add(p.piece(geo.tore(0.2), '#F2D06B', { p: [0.24 - i * 0.05, 0.06 + i * 0.13, 0.03], r: [0.3, 0.5, 0], s: 0.042 }, 'metal')); p.nez.add(p.piece(geo.tore(0.18), '#DADFE8', { p: [0.045, p.fy(0.3), p.T.z(0.04, p.fy(0.31)) + 0.01], s: 0.034, ombre: false }, 'metal'));
      if (!p.f.tete) for (let i = 0; i < 8; i++) { const a = -0.75 + i * 0.3, y = 0.5 + 0.44 * C(a), z = -0.02 - 0.5 * S(a) * -1, h = 0.46 - 0.018 * abs(i - 3) ** 1.7; p.tete.add(p.piece(fuseau([[0, y - 0.05, -z], [0, y + C(a) * h * 0.55, -z - S(a) * h * 0.55], [0.01 * (i % 2 ? 1 : -1), y + C(a) * h, -z - S(a) * h - 0.03]], 0.1, 0.012, { seg: 9, cotes: 10 }), (x, Y, Z) => (Math.hypot(Y - y, Z + z) > h * 0.62 ? '#FF7AB8' : '#F0257E'), { s: [0.75, 1, 1] }, 'soyeux')); }
      if (!p.f.habit) p.paire((s) => { for (let i = 0; i < 3; i++) p.dresser(p.piece(geo.cone(8), '#DADFE8', { s: [0.026, 0.06, 0.026] }, 'metal'), p.C, 0.5 + s * (0.16 + i * 0.05), 0.68, 0.02, p.gC); }); (p.f.habit ? [] : [['#F2C230', 0.13], ['#3FB6E8', 0.17]]).forEach(([c, u], i) => { const q = p.C.P(0.5 - u, 0.5 - i * 0.13, 0.012); p.gC.add(p.piece(geo.boule(12), c, { p: q.toArray(), s: [0.05, 0.05, 0.02], r: [0, -u * 6, 0], ombre: false }, 'vernis')); });
      queue(p, [[0, 0, 0.05], [0.2, -0.12, -0.18], [0.54, -0.04, -0.22], [0.66, 0.26, -0.16], [0.86, 0.36, -0.1]], 0.055, 0.018, '#E8A3AC', { poil: 0 });
    },
  },
  gothique: {
    matiere: 'velours', fond: '#3A3247', tete: { A: 0.58, H: 0.96, D: 0.88, m: 2.2, n: 2.05 }, tronc: { ...TRONC, A: 0.38 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    peindreT(t) { t.forme([[0, 0.7], [0.14, 0.8], [0.36, 0.78], [0.47, 0.56], [0.4, 0.26], [0.2, 0.09], [0, 0.06], [-0.2, 0.09], [-0.4, 0.26], [-0.47, 0.56], [-0.36, 0.78], [-0.14, 0.8]], '#E3D8EA'); t.trait([[0.26, 0.4], [0.27, 0.3], [0.25, 0.2]], 0.05, NUIT, { miroir: true }); t.trait([[0.13, 0.68], [0.28, 0.76], [0.42, 0.72]], 0.05, NUIT, { miroir: true }); t.ovale(0.27, 0.51, 0.15, 0.18, '#9A7FB0', { miroir: true }); },
    peindreC(t) { t.bande(0, 0.62, NUIT); t.forme([[0, 0.64], [0.11, 0.6], [0.05, 0.34], [0, 0.24], [-0.05, 0.34], [-0.11, 0.6]], '#7A1E3C'); for (let i = 0; i < 3; i++) t.trait([[-0.06, 0.54 - i * 0.09], [0.06, 0.48 - i * 0.09]], 0.018, '#E3D8EA').trait([[0.06, 0.54 - i * 0.09], [-0.06, 0.48 - i * 0.09]], 0.018, '#E3D8EA'); },
    yeux: [[0.27, 0.53, 0.095, 0.14]], paupiere: '#6B4F80', iris: '#D8304F', bouche: { y: 0.23, l: 0.36, style: 'mince' },
    bras: { ...BRAS, r: 0.1, r1: 0.09, c: (s) => (s < 0.75 ? NUIT : '#3A3247'), main: '#3A3247' }, pattes: { r: 0.12, pied: NUIT }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      crocs(p, 0.235, [0.07], { r: 0.018, h: 0.055 }); p.nez.add(p.piece(geo.boule(14), '#8E5A86', { p: [0, p.fy(0.37), p.T.z(0, p.fy(0.37)) + 0.01], s: [0.045, 0.034, 0.03], ombre: false }));
      oreilles(p, { x: 0.36, y: 0.86, rz: 0.38, ouvre: 0.35, faire: (g) => pointue(p, g, { h: 0.52, r: 0.2, c: '#3A3247', dedans: '#A9688F', plat: 0.42 }) });
      if (!p.f.tete) meches(p, [[[-0.1, 0.9, 0.2], [0.12, 0.92, 0.38], [0.34, 0.76, 0.42], [0.44, 0.5, 0.36]], [[-0.12, 0.9, 0.14], [-0.3, 0.86, 0.32], [-0.42, 0.7, 0.32]], [[0.02, 0.9, 0.18], [0.24, 0.86, 0.38], [0.4, 0.66, 0.4]]], [NUIT, NUIT, '#7A1E3C'], 0.12, 0.04);
      ailes(p, '#5A4A6E', '#2A2336', { t: 0.95, y: 0.46, repos: 0.2 }); if (!p.f.cou && !p.f.habit) { p.gC.add(p.piece(p.C.anneau(0.68, 0.034, 0.03), NUIT, {}, 'velours')); const q = p.C.P(0.5, 0.66, 0.07); p.gC.add(p.piece(geo.boule(14), '#D8304F', { p: q.toArray(), s: [0.05, 0.065, 0.03], ombre: false }, 'vernis')); }
    },
  },
  grunge: {
    matiere: 'fourrure', fond: '#8D9099', tete: { ...TETE, A: 0.62, H: 0.98, bosses: [{ x: 0, y: 0.28, z: 0.38, rx: 0.21, ry: 0.16, rz: 0.3, c: '#F1F1F3', k: 0.12 }] }, tronc: { ...TRONC, A: 0.44 }, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreT(t) { t.forme([[0, 0.02], [0.3, 0.05], [0.52, 0.24], [0.6, 0.44], [0.46, 0.66], [0.2, 0.72], [0, 0.6], [-0.2, 0.72], [-0.46, 0.66], [-0.6, 0.44], [-0.52, 0.24], [-0.3, 0.05]], '#F1F1F3'); t.forme([[0.09, 0.44], [0.22, 0.62], [0.42, 0.6], [0.6, 0.34], [0.52, 0.22], [0.34, 0.3], [0.16, 0.34]], '#2C2D37', { miroir: true }); },
    peindreC(t) { t.bande(0, 0.9, '#A8322E'); for (let i = 0; i < 4; i++) t.bande(0.1 + i * 0.2, 0.17 + i * 0.2, '#5E1F26'); t.c.globalAlpha = 0.55; t.rayures(14, '#2B1C24', 0.4); t.c.globalAlpha = 1; for (let i = 0; i < 4; i++) t.bande(0.21 + i * 0.2, 0.225 + i * 0.2, '#E7B84E'); t.rayures(14, '#E7B84E', 0.06); t.forme([[0, 0.86], [0.13, 0.84], [0.08, 0.4], [0.12, 0.02], [-0.12, 0.02], [-0.08, 0.4], [-0.13, 0.84]], '#EDEDEF'); },
    yeux: [[0.3, 0.46, 0.09, 0.125]], paupiere: '#565963', iris: '#4F86B8', bouche: { y: 0.2, l: 0.36, style: 'mince' },
    bras: { ...BRAS, r: 0.14, r1: 0.12, c: (s) => (s < 0.82 ? '#A8322E' : '#8D9099'), main: '#2C2D37', poil: 0.2 }, pattes: { r: 0.17, c: '#5C7396', pied: '#2C2D37' }, chapeau: { r: 0.88, incl: -0.05 },
    batir(p) {
      truffe(p, 0.36, 0.076); rondes(p, { x: 0.44, y: 0.88, rz: 0.55, r: 0.18, c: '#8D9099', dedans: '#F1F1F3', h: 0.08 });
      const c = ['#D2A94F', '#B98B36', '#E0BD6B']; meches(p, [...(p.f.tete ? [] : [[[0.02, 0.92, 0.12], [-0.14, 0.94, 0.4], [-0.3, 0.72, 0.52]], [[0.04, 0.92, 0.12], [0.12, 0.92, 0.42], [0.1, 0.74, 0.56]], [[0.06, 0.92, 0.06], [0.32, 0.88, 0.32], [0.4, 0.68, 0.44]]]), ...[-1, 1].flatMap((s) => [[[s * 0.3, 0.88, 0], [s * 0.62, 0.66, 0.12], [s * 0.66, 0.34, 0.14], [s * 0.6, 0.06, 0.2]], [[s * 0.28, 0.86, -0.12], [s * 0.64, 0.56, -0.04], [s * 0.68, 0.24, 0], [s * 0.72, 0, 0.04]]])], c, 0.11, 0.05);
      queue(p, [[0, 0, 0.05], [0.24, -0.1, -0.18], [0.54, 0, -0.24], [0.68, 0.28, -0.18]], 0.09, 0.05, (x, y, z, s) => (S(s * 21) > 0 ? '#2C2D37' : '#8D9099'), { milieu: 0.17 });
    },
  },
  zombie: {
    matiere: 'pate', fond: '#93B67E', tete: { A: 0.56, H: 1.04, D: 0.88, m: 2.9, n: 2.3, k: 0.02 }, tronc: { ...TRONC, A: 0.4, m: 2.8 }, pivot: 0.7, cou: 0.72, jambe: 0.26,
    peindreT(t) { t.ovale(0.26, 0.5, 0.17, 0.19, '#64805C', { miroir: true }); t.trait([[-0.46, 0.86], [-0.3, 0.78], [-0.12, 0.84]], 0.03, '#5A3546'); for (let i = 0; i < 4; i++) t.trait([[-0.43 + i * 0.1, 0.89 - (i % 2) * 0.03], [-0.41 + i * 0.1, 0.77]], 0.022, '#5A3546'); t.ovale(0.42, 0.26, 0.06, 0.05, '#B4566A'); },
    peindreC(t) { t.bande(0, 0.24, '#4A3D3A'); t.forme([[0.02, 0.86], [1.02, 0.86], [1.02, 0.2], [0.8, 0.26], [0.66, 0.16], [0.5, 0.25], [0.38, 0.17], [0.24, 0.26], [0.12, 0.18], [0.02, 0.24]], '#5F7096', { tour: true, rond: false, miroir: true }); t.trait([[0, 0.8], [0, 0.22]], 0.012, '#3F4C6B'); t.forme([[0, 0.8], [0.055, 0.72], [0.045, 0.4], [0, 0.32], [-0.045, 0.4], [-0.055, 0.72]], '#8C2F3B'); t.ovale(-0.2, 0.42, 0.07, 0.08, '#93B67E'); },
    yeux: [[0.26, 0.5, 0.1, 0.125]], paupiere: '#64805C', iris: '#E9E46A', bouche: { y: 0.22, l: 0.4, style: 'dents' },
    bras: { ...BRAS, r: 0.11, r1: 0.1, c: (s) => (s < 0.5 ? '#5F7096' : '#93B67E'), ...doigts('#93B67E', 3, 0.1, 0.55) }, pattes: { r: 0.14, c: '#4A3D3A', pied: '#2F2826' }, chapeau: { r: 0.72, incl: -0.05 },
    batir(p) {
      p.nez.add(p.piece(geo.boule(14), '#7FA06C', { p: [0, p.fy(0.38), p.T.z(0, p.fy(0.38)) + 0.02], s: [0.065, 0.075, 0.06], ombre: false }, 'pate')); rondes(p, { x: 0.54, y: 0.48, rz: 1.3, r: 0.12, c: '#93B67E', dedans: '#64805C', h: 0.06 });
      if (!p.f.tete) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i); p.chair.boule(p.tete, i % 2 ? '#E58FA8' : '#D97893', { p: [0.1 + C(a) * r, 1.0 + 0.05 * C(i), 0.02 + S(a) * r], s: [0.1, 0.085, 0.1], br: 90 + i, k: 0.015 }); } meches(p, [[[-0.24, 0.96, 0.1], [-0.36, 1.1, 0.12], [-0.42, 1.06, 0.2]], [[-0.3, 0.94, -0.04], [-0.46, 1.04, 0], [-0.56, 0.94, 0.06]]], '#3B4A36', 0.05, 0.03); }
      p.nez.add(p.piece(p.C.anneau ? geo.boite(0.3) : geo.boite(0.3), '#FFF3C9', { p: [0.42, p.fy(0.255), p.T.z(0.42, p.fy(0.255)) + 0.004], s: [0.05, 0.02, 0.012], r: [0, 0.8, 0.3], ombre: false }));
    },
  },
  momie: {
    matiere: 'toile', fond: '#E8DCBE', tete: { A: 0.55, H: 1.02, D: 0.9, m: 2.4, n: 2.05 }, tronc: { ...TRONC, A: 0.41 }, pivot: 0.69, cou: 0.7, jambe: 0.24,
    peindreT(t) { t.forme([[-0.5, 0.42], [-0.2, 0.36], [0.2, 0.4], [0.5, 0.36], [0.46, 0.66], [0.16, 0.7], [-0.18, 0.66], [-0.46, 0.7]], '#2A2230'); t.fondu(0, 0.25, '#C4B288'); },
    peindreC(t) { t.fondu(0, 0.4, '#C4B288'); },
    yeux: [[0.24, 0.52, 0.095, 0.12]], iris: '#FFD23F', cerne: '#F2B92E', paupiere: '#C4B288', bouche: { y: 0.24, l: 0.34, style: 'mince' },
    bras: { ...BRAS, r: 0.12, r1: 0.11 }, pattes: { r: 0.15 }, chapeau: { r: 0.78, incl: -0.05 },
    batir(p) {
      const b = (V, par, l, e) => l.forEach(([y, a, d], i) => par.add(p.piece(V.anneau((u) => y + a * S(u * 6.283 + d), e, 0.004, { cotes: 8 }), i % 2 ? '#D6C79F' : '#F4EBD3', {}, 'toile')));
      b(p.T, p.tete, [[0.1, 0.03, 0], [0.2, 0.05, 2], [0.31, 0.03, 4], [0.74, 0.04, 1], [0.84, 0.05, 3], [0.93, 0.02, 5]], 0.026); b(p.C, p.gC, [[0.14, 0.03, 1], [0.25, 0.05, 3], [0.36, 0.04, 5], [0.47, 0.05, 2], [0.58, 0.04, 0], [0.68, 0.03, 4]], 0.024);
      const lame = (par, x, y, z, l) => { const g = p.groupe(par, x, y, z); g.add(p.piece(fuseau([[0, 0, 0], [0.05, -l * 0.4, 0.02], [-0.02, -l * 0.75, 0], [0.05, -l, 0.03]], 0.05, 0.04, { seg: 14, cotes: 8 }), '#F4EBD3', { s: [1, 1, 0.25] }, 'toile')); p.ballant(g, { raideur: 26, amorti: 2, force: 1 }); }; lame(p.tete, -0.5, 0.34, 0.12, 0.42); lame(p.gC, 0.36, 0.3, 0.16, 0.36); for (const m of p.bras) lame(m.main, 0.06, -0.02, 0, 0.3);
    },
  },
  squelette: {
    matiere: 'os', fond: '#F3ECDC', tete: { A: 0.58, H: 0.96, D: 0.92, m: 2.3, n: 2.05, k: 0.14, bosses: [{ x: 0, y: 0.15, z: 0.14, rx: 0.33, ry: 0.17, rz: 0.38, c: '#F3ECDC', k: 0.08 }] }, tronc: { ...TRONC, A: 0.33, H: 0.86 }, pivot: 0.72, cou: 0.74, jambe: 0.26,
    peindreT(t) { t.ovale(0.26, 0.5, 0.185, 0.2, '#241F30', { miroir: true }); t.forme([[0, 0.4], [0.055, 0.29], [0.02, 0.28], [0, 0.31], [-0.02, 0.28], [-0.055, 0.29]], '#241F30'); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; t.ovale(0.26 + C(a) * 0.225, 0.5 + S(a) * 0.24, 0.045, 0.045, '#F3ECDB', { miroir: true }); } t.ovale(0, 0.78, 0.05, 0.08, '#F3ECDA').ovale(0.08, 0.72, 0.05, 0.05, '#F3ECDB', { miroir: true }); },
    peindreC(t) { t.bande(0, 0.86, '#241F30'); t.trait([[0, 0.8], [0, 0.16]], 0.07, '#F3ECDC'); for (let i = 0; i < 4; i++) t.trait([[0, 0.7 - i * 0.12], [0.2 - i * 0.02, 0.67 - i * 0.12], [0.6, 0.62 - i * 0.12]], 0.055, '#F3ECDC', { tour: true, miroir: true }); t.ovale(0.12, 0.13, 0.13, 0.09, '#F3ECDC', { miroir: true }); },
    yeux: [[0.26, 0.52, 0.09, 0.115]], iris: '#5FE0C8', cerne: '#4A4260', paupiere: '#CFC6B2', bouche: { y: 0.17, l: 0.5, style: 'dents' },
    bras: { ...BRAS, r: 0.06, r1: (s) => 0.055 + 0.035 * Math.exp(-(((s - 0.5) / 0.1) ** 2)), k: 0.06, ...doigts('#F3ECDC', 4, 0.075, 0.5, 0.12) }, pattes: { r: 0.075, h: 0.09, batir(p, g, s, br) { p.chair.boule(g, '#F3ECDC', { p: [0, 0, 0.05], s: [0.13, 0.085, 0.18], br, k: 0.05 }); for (let i = -1; i <= 1; i++) p.chair.boule(g, '#F3ECDC', { p: [i * 0.08, -0.02, 0.22], s: [0.045, 0.055, 0.07], br, k: 0.03 }); } }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) { p.chair.tube(p.corps, [[0, 0.74, 0], [0, 0.9, 0]], 0.09, 0.09, '#F3ECDC', { os: [p.corps, p.tete], br: p.chair.branche(), k: 0.05 }); },
  },
  diable: {
    matiere: 'velours', fond: '#C5281F', tete: { A: 0.58, H: 0.96, D: 0.88, m: 2.2, n: 2.05, k: 0.03 }, tronc: { ...TRONC, A: 0.39 }, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreT(t) { t.forme([[0, 0.58], [0.1, 0.72], [0.28, 0.76], [0.44, 0.6], [0.4, 0.3], [0.2, 0.1], [0, 0.06], [-0.2, 0.1], [-0.4, 0.3], [-0.44, 0.6], [-0.28, 0.76], [-0.1, 0.72]], '#E4553D'); },
    peindreC(t) { t.ovale(0, 0.38, 0.24, 0.3, '#E4553D'); },
    yeux: [[0.27, 0.53, 0.1, 0.14]], paupiere: '#8E1A16', iris: '#FFC233', bouche: { y: 0.27, l: 0.46, style: 'ravi' },
    bras: { ...BRAS, r: 0.11, r1: 0.1, main: '#8E1A16' }, pattes: { r: 0.14, ...sabots('#3A2326') }, chapeau: { r: 0.76, incl: -0.05 },
    batir(p) {
      crocs(p, 0.32, [0.1], { r: 0.022, h: 0.06 }); p.nez.add(p.piece(geo.boule(14), '#A81F19', { p: [0, p.fy(0.4), p.T.z(0, p.fy(0.4)) + 0.015], s: [0.045, 0.04, 0.04], ombre: false }));
      oreilles(p, { x: 0.52, y: 0.56, rz: 1.25, ouvre: 0, faire: (g) => pointue(p, g, { h: 0.34, r: 0.11, c: '#C5281F', dedans: '#8E1A16' }) });
      p.paire((s) => { const g = p.groupe(p.tete, s * 0.28, 0.86, 0.12); g.rotation.z = p.f.tete ? -s * 0.6 : 0; g.add(p.piece(fuseau([[0, -0.06, 0], [s * 0.1, 0.14, 0.02], [s * 0.07, 0.34, 0.08]], 0.09, 0.012, { seg: 14 }), (x, y) => (y > 0.2 ? '#6B4038' : '#3A2326'), {}, 'os')); });
      meches(p, [[[0, 0.14, 0.42], [0, 0.06, 0.47], [0.02, -0.01, 0.49]]], '#3A2326', 0.055, 0.035); ailes(p, '#8E1A16', '#5E1014', { t: 0.75, y: 0.48, repos: 0.2 });
      queue(p, [[0, 0, 0.05], [0.2, -0.14, -0.18], [0.52, -0.1, -0.24], [0.62, 0.22, -0.18], [0.78, 0.42, -0.12]], 0.05, 0.025, '#C5281F', { plus: (i, os) => os[3].add(p.piece(relief(coeur(), 0.25, 0.12), '#5E1014', { p: [0.2, 0.26, 0.05], r: [0, 0, PI - 0.6], s: 0.12 }, 'corps')) });
    },
  },
  // ================= créatures de légende =================
  cyclope: {
    matiere: 'cuir', fond: '#5C93A3', tete: { A: 0.66, H: 1.02, D: 0.9, m: 2.6, n: 2.1, k: -0.12 }, tronc: { ...TRONC, A: 0.48, k: 0 }, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreT(t) { [[0.62, 0.84], [0.76, 0.66], [0.9, 0.86], [0.6, 0.4], [0.86, 0.4]].forEach(([d, y], i) => t.ovale(d, y, 0.06 + 0.02 * (i % 2), 0.05, '#457887', { tour: true, miroir: true })); },
    peindreC(t) { t.ovale(0, 0.4, 0.29, 0.32, '#BFDDD6'); t.bande(0, 0.17, '#7A5230'); },
    yeux: [[0, 0.6, 0.2, 0.225]], paupiere: '#457887', iris: '#F29F3D', bouche: { y: 0.24, l: 0.66, style: 'large' },
    bras: { ...BRAS, r: 0.14, r1: 0.14, l: 0.44, ...doigts('#5C93A3', 3, 0.13, 0.6) }, pattes: { r: 0.18, batir: pieds('#5C93A3', 3, 0.19, false) }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      p.dents = p.paire((s) => { const y = p.fy(0.235), d = p.piece(geo.cone(10), '#FFF8E8', { p: [s * 0.2, y + 0.045, p.T.z(s * 0.2, y) + 0.015], s: [0.042, 0.11, 0.03], ombre: false }); d.userData.libre = true; p.tete.add(d); return d; });
      if (!p.f.tete) p.tete.add(p.piece(fuseau([[0, 0.94, 0.1], [0, 1.12, 0.14], [0, 1.3, 0.08]], 0.1, 0.014, { seg: 16 }), (x, y) => (S(y * 60) > 0.6 ? '#C7B38A' : '#EFE0BE'), {}, 'os')); rondes(p, { x: 0.6, y: 0.5, rz: 1.2, r: 0.15, c: '#5C93A3', dedans: '#457887', h: 0.08 });
      p.tete.add(p.piece(fuseau([[-0.2, 0.9, 0.4], [0, 0.95, 0.46], [0.2, 0.9, 0.4]], 0.03, 0.03, { seg: 10, milieu: 0.05 }), '#2B2430'));
    },
  },
  minotaure: {
    matiere: 'fourrure', fond: '#6C4028', tete: { A: 0.57, H: 0.96, D: 0.98, m: 2.4, n: 2.1, k: -0.02, bosses: [{ x: 0, y: 0.26, z: 0.36, rx: 0.33, ry: 0.22, rz: 0.36, c: '#DDB692', k: 0.14 }] }, tronc: { A: 0.48, H: 0.86, D: 0.84, m: 2.5, n: 2, k: 0.12 }, pivot: 0.72, cou: 0.74, jambe: 0.24,
    peindreC(t) { t.bande(0, 0.24, '#8C2F2B').bande(0.2, 0.27, '#D9A53A'); t.trait([[0.03, 0.62], [0.16, 0.56], [0.3, 0.62]], 0.03, '#4C2A18', { miroir: true }); },
    yeux: [[0.29, 0.6, 0.085, 0.12]], paupiere: '#4C2A18', iris: '#E05A2B', bouche: { y: 0.13, l: 0.42, style: 'plat' },
    bras: { ...BRAS, r: 0.15, r1: 0.13, l: 0.42, rm: 0.14 }, pattes: { r: 0.15, ...sabots('#2E201A') }, chapeau: { r: 0.7, incl: -0.05 },
    batir(p) {
      narines(p, 0.33, 0.11, '#4C2A18', 0.036); p.nez.add(p.piece(geo.tore(0.16), '#F2C230', { p: [0, p.fy(0.225), p.T.z(0, p.fy(0.27)) + 0.012], s: [0.075, 0.08, 0.075], ombre: false }, 'metal'));
      p.paire((s) => { const g = p.groupe(p.tete, s * 0.4, 0.8, 0.02); g.add(p.piece(fuseau([[-s * 0.1, -0.04, 0], [s * 0.2, 0.04, 0.02], [s * 0.4, 0.2, 0.06], [s * 0.36, 0.46, 0.12]], 0.1, 0.014, { seg: 18, cotes: 14 }), (x, y) => (y > 0.3 ? '#4A3A30' : '#EFE0BE'), {}, 'os')); });
      oreilles(p, { x: 0.52, y: 0.64, rz: 1.5, ouvre: 0.05, faire: (g) => pointue(p, g, { h: 0.27, r: 0.1, milieu: 0.11, c: '#6C4028', dedans: '#DDB692' }) });
      if (!p.f.tete) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.07 * Math.sqrt(i); p.chair.boule(p.tete, '#3A2115', { p: [C(a) * r, 0.96 - r * 0.15, 0.1 + S(a) * r], s: 0.095, br: 80, k: 0.03 }); }
      queue(p, [[0, 0, 0.05], [0.14, -0.1, -0.16], [0.36, -0.16, -0.2], [0.5, -0.02, -0.16]], 0.05, 0.035, '#6C4028', { boule: { c: '#3A2115', r: [0.09, 0.11, 0.09] } });
    },
  },
  phenix: {
    matiere: 'plumes', fond: '#E3421B', tete: { A: 0.52, H: 0.9, D: 0.92, m: 2.2, n: 2.05 }, tronc: { A: 0.43, H: 0.88, D: 0.88, m: 2.3, k: -0.12 }, pivot: 0.7, cou: 0.7, jambe: 0.2,
    peindreT(t) { t.forme([[0.08, 0.5], [0.2, 0.72], [0.44, 0.74], [0.5, 0.5], [0.3, 0.34]], '#FF8A22', { miroir: true }); },
    peindreC(t) { t.fondu(0.2, 0.86, '#FF8A22'); t.ovale(0, 0.44, 0.24, 0.34, '#FFC23A'); },
    yeux: [[0.26, 0.58, 0.09, 0.13]], iris: '#FFE25A', bouche: { bec: true, y: 0.36 },
    bras: { y: 0.72, l: 0.46, r: 0.17, r1: 0.15, plat: 0.45, c: (s) => (s < 0.3 ? '#E3421B' : s < 0.7 ? '#FF8A22' : '#FFC23A'), batirMain(p, g, s, br) { [-0.12, 0, 0.12].forEach((x, i) => p.chair.boule(g, '#FFC23A', { p: [x, -0.1 - (i === 1 ? 0.08 : 0), 0], s: [0.066, 0.19, 0.05], r: [0, 0, x * 2.2], br, k: 0.05 })); } },
    pattes: { r: 0.08, c: '#F2B92E', x: 0.19, batir: pieds('#F2B92E') }, chapeau: { r: 0.7, incl: -0.05 },
    batir(p) {
      bec(p, 0.44, 0.1, 0.27, 0.2, '#FFD23F', '#E09A1C'); meches(p, (p.f.tete ? [] : [0, 1, 2, 3, 4]).map((i) => { const a = (i - 2) * 0.34, h = 0.46 - 0.05 * abs(i - 2); return [[S(a) * 0.12, 0.82, 0.02], [S(a) * 0.26, 0.86 + h * 0.5, -0.04], [S(a) * 0.5, 0.88 + h, -0.12]]; }), ['#FFC23A', '#FF8A22', '#FFE27A', '#FF8A22', '#FFC23A'], 0.1);
      [-1, 0, 1].forEach((i) => queue(p, [[0, 0, 0.05], [i * 0.2, 0.06, -0.24], [i * 0.5, 0.34 + 0.1 * (1 - abs(i)), -0.36], [i * 0.62, 0.78 + 0.22 * (1 - abs(i)), -0.3]], 0.09, 0.03, (x, y, z, s) => (s < 0.6 ? ['#E3421B', '#FF8A22', s * 1.6] : ['#FF8A22', '#FFE27A', (s - 0.6) * 2.5]), { x: i * 0.08, milieu: 0.14 }));
    },
  },
  gorgone: {
    matiere: 'ecailles', fond: '#A5CF93', tete: { A: 0.54, H: 0.98, D: 0.9, m: 2.2, n: 2.05 }, tronc: { ...TRONC, A: 0.37 }, pivot: 0.7, cou: 0.72, jambe: 0.22,
    peindreT(t) { t.ovale(0.25, 0.55, 0.15, 0.15, '#5FA07A', { miroir: true }); },
    peindreC(t) { t.bande(0, 0.6, '#F7F0E2'); t.forme([[-0.4, 0.5], [0.34, 0.84], [0.42, 0.7], [-0.36, 0.38]], '#F7F0E2', { rond: false }); for (let i = 0; i < 9; i++) t.trait([[-0.8 + i * 0.2, 0.02], [-0.78 + i * 0.2, 0.34]], 0.012, '#D9CDB6', { tour: true }); t.bande(0.34, 0.4, '#D9A53A'); },
    yeux: [[0.25, 0.52, 0.1, 0.14]], paupiere: '#5FA07A', iris: '#F2D33D', bouche: { y: 0.26, l: 0.36, style: 'sourire' }, joues: { x: 0.34, y: 0.36, l: 0.13, c: '#E88A8A' },
    bras: { ...BRAS, r: 0.1, r1: 0.09 }, pattes: { r: 0.12, c: '#F7F0E2', pied: '#A5CF93' }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      p.paire((s) => [0, 1].forEach((i) => p.nez.add(p.piece(fuseau([[s * (0.32 + i * 0.02), 0.6 - i * 0.05, 0.4], [s * (0.39 + i * 0.02), 0.64 - i * 0.06, 0.4], [s * (0.44 + i * 0.01), 0.7 - i * 0.07, 0.38]], 0.014, 0.004, { seg: 6, cotes: 6 }), '#22303A', { ombre: false }))));
      const N = 11; for (let i = 0; i < N; i++) { // onze serpents, onze humeurs
        const a = -1.75 + (i / (N - 1)) * 3.5, haut = abs(a) < 1.2; if (p.f.tete && haut) continue; const s = S(a), c = C(a), z = i % 2 ? 0.1 : -0.12, g = p.groupe(p.tete, s * 0.4, 0.5 + c * 0.4, z), r = p.groupe(g), v = i % 3 === 1 ? '#3F9A66' : '#2F7D4A', l = haut ? 0.9 : 1.15;
        const os = chaine(p, r, [[0, 0, 0], [s * 0.16 * l, c * 0.16 * l + 0.02, 0.04], [s * 0.3 * l + 0.05, c * 0.3 * l, 0.1], [s * 0.42 * l - 0.02, c * 0.4 * l + 0.05, 0.16]], 0.075, 0.06, (x, y, Z, q) => (S(q * 30) > 0.72 ? '#8FD06B' : v), { k: 0.09 });
        p.chair.boule(r, v, { p: os.fin.toArray(), s: [0.085, 0.072, 0.1], os: [os[3]], br: os.br, k: 0.03 }); p.paire((q) => os[3].add(p.piece(geo.boule(8), '#FFE25A', { p: [q * 0.045, 0.045, 0.07], s: 0.022, ombre: false }))); os[3].add(p.piece(geo.boite(0.2), '#E0335A', { p: [0, -0.01, 0.13], s: [0.014, 0.008, 0.08], ombre: false }));
        p.anime((t, dt, q) => { const f = 1 + 1.6 * abs(q.qu); r.rotation.z = 0.12 * S(t * 1.6 * f + i * 1.7); r.rotation.x = 0.1 * S(t * 1.3 * f + i); for (let n = 1; n < 4; n++) { os[n].rotation.z = 0.3 * S(t * 2 * f + i * 1.7 - n * 0.9); os[n].rotation.x = 0.16 * S(t * 1.5 * f + i * 2.1 - n * 0.7); } });
      }
      queue(p, [[0, 0, 0.05], [0.2, -0.16, -0.16], [0.5, -0.18, -0.2], [0.74, -0.02, -0.12]], 0.1, 0.02, '#2F7D4A');
    },
  },
};
