// La fabrique des terrains : stade, gymnase, bord de mer ou club. Un sport ne donne que ses couleurs, ses lignes, ses objets et ses blagues.
// Aucun club, aucune marque, aucun symbole olympique : les équipes et les slogans des panneaux sont inventés.
import { THREE, geo, piece, porte, mot, ronde, groupe, bandeau, disque, visage, FORMES, AMPOULES, BANCS, PI, TAU, S, C, abs, max, floor, teinte, voile, MARINE, BLANC, NUIT, ALU, enseigne } from './lycee.js';
export * from './lycee.js';

// ---------------------------------------------------------------- pinceaux
const PEAUX = ['#F2C9A0', '#C98F5E', '#8A5A3A', '#F6D8BC', '#5E3D28'];
// Une tribune peinte : des rangs de têtes, des écharpes et quelques bras levés
export function tribune(P, x0, x1, y0, n, A, B, { f = '#5A6484', t = 0.36, pas = 1.02 } = {}) {
  const r = P.r; for (let j = n - 1; j >= 0; j--) { const y = y0 + j * pas; P.rect(x0, y - pas * 0.62, x1 - x0, pas, ['v', teinte(f, 0.05 + j * 0.008), teinte(f, -0.05)]); for (let x = x0 + t; x < x1 - t * 0.6; x += t * 1.95) { const X = x + (r() - 0.5) * t * 0.4, Y = y + (r() - 0.5) * 0.12, c = [A, B, BLANC, A, teinte(A, -0.08)][floor(r() * 5)], p = PEAUX[floor(r() * 5)], h = r(); if (r() < 0.06) continue; if (h < 0.16) for (const s of [-1, 1]) P.trait([[X + s * t * 0.5, Y - t * 0.3], [X + s * t * 0.85, Y + t * 1.35]], p, t * 0.26, true); P.rond(X, Y - t * 0.55, t * 0.78, c, t * 0.85); P.rond(X, Y + t * 0.45, t * 0.52, p, t * 0.56); P.rond(X, Y + t * 0.72, t * 0.55, h > 0.8 ? B : ['#2A1C16', '#5A3420', '#C9923E', '#3A3A48'][floor(r() * 4)], t * 0.34); if (h > 0.6 && h < 0.75) P.rect(X - t * 0.6, Y - t * 0.12, t * 1.2, t * 0.24, B, 0.04); } }
}
// Un tableau d'affichage à points lumineux
export function score(P, x, y, l, h, titre, [a, na], [b, nb], bas, { A = '#FFC233', f = '#141A30' } = {}) {
  P.rect(x - l / 2 - 0.2, y - 0.2, l + 0.4, h + 0.4, ['v', '#7F89A4', '#4A5470'], 0.14); P.rect(x - l / 2, y, l, h, f, 0.06); mot(P, titre, x, y + h * 0.88, h * 0.12, BLANC, { large: l * 0.9 });
  for (const [k, n, v] of [[-1, a, na], [1, b, nb]]) { mot(P, n, x + k * l * 0.27, y + h * 0.7, h * 0.13, '#BFD0F6', { large: l * 0.42 }); P.rect(x + k * l * 0.27 - l * 0.17, y + h * 0.25, l * 0.34, h * 0.36, '#0A0E1E', 0.08); mot(P, v, x + k * l * 0.27, y + h * 0.43, h * 0.3, A, { large: l * 0.3 }); } mot(P, ':', x, y + h * 0.43, h * 0.28, A); mot(P, bas, x, y + h * 0.11, h * 0.11, '#7FE0A0', { large: l * 0.9 });
}
export const banderole = (P, x, y, l, t, f, e, a = 0) => P.tourne(x, y, a, () => { P.poly([[-l / 2, -0.55], [0, -0.68], [l / 2, -0.55], [l / 2, 0.55], [0, 0.42], [-l / 2, 0.55]], f, true); mot(P, t, 0, -0.08, 0.56, e, { large: l * 0.9 }); });
const pylone = (P, x, h) => { P.poly([[x - 0.28, 6], [x + 0.28, 6], [x + 0.13, h], [x - 0.13, h]], '#8A95AE'); P.rect(x - 1.7, h, 3.4, 1.9, '#5F6A86', 0.1); for (let i = 0; i < 12; i++) { const X = x - 1.28 + (i % 4) * 0.85, Y = h + 0.32 + floor(i / 4) * 0.62; P.halo(X, Y, 0.75, '#FFF6D2', 0.55); P.rond(X, Y, 0.24, '#FFFBE8'); } };

// ---------------------------------------------------------------- les fonds
const FONDS = {
  stade(P, c) {
    const { accent: A, accent2: B } = c, soir = c.soir; P.rect(-38, 0, 76, 18, soir ? ['v', '#1C2660', [0.6, '#4A4F9A'], '#E89A8A'] : ['v', '#4FA3E6', [0.55, '#9BD0F4'], '#E4F4FC']); if (soir) P.semis(90, (r) => P.rond(-38 + r() * 76, 11 + r() * 7, 0.03 + r() * 0.04, BLANC)); else for (const [x, y, l] of [[-28, 14.6, 6], [-9, 15.8, 5], [11, 14.8, 6.5], [29, 15.6, 5]]) P.nuage(x, y, l, 1.5, BLANC, '#CFE4F6', 7);
    for (const x of [-32, -20.4, 20.4, 32]) pylone(P, x, 14); tribune(P, -38, 38, 2.9, 8, A, B, { f: c.gradins }); for (const x of [-26, -17.3, -3.9, 3.9, 17.3, 26]) P.rect(x - 0.28, 2.2, 0.56, 8.3, '#DDE3EE');
    P.rect(-38, 0, 76, 2.3, ['v', teinte(A, 0.03), teinte(A, -0.08)]); P.rect(-38, 2.2, 76, 0.16, BLANC);
    // le toit de la tribune et ses fanions
    P.poly([[-38, 11.2], [38, 11.2], [38, 12.4], [-38, 12.4]], ['v', '#F4F6FB', '#B9C2D6']); for (let x = -38; x < 38; x += 1.9) P.rect(x, 11.2, 0.09, 1.2, 'rgba(60,75,120,.25)'); for (let i = 0; i < 26; i++) { const x = -37 + i * 3; P.rect(x, 12.4, 0.07, 1.2, '#8A95AE'); P.poly([[x + 0.07, 13.6], [x + 1.25, 13.3], [x + 0.07, 12.95]], i % 2 ? A : B, true); }
  },
  gymnase(P, c) {
    const { accent: A, accent2: B } = c; P.rect(-38, 0, 76, 18, ['v', '#F3EEE2', [0.6, '#E6DCC6'], '#CFC0A2']); P.rect(-38, 9.7, 76, 0.5, A); P.rect(-38, 9.2, 76, 0.22, B); for (let i = 0; i < 13; i++) { const x = -36 + i * 6; P.rect(x - 2.3, 10.7, 4.6, 2.3, '#B9C4D4', 0.06); P.rect(x - 2.15, 10.85, 4.3, 2, ['v', '#BFE4F8', '#EFF9FE']); P.rect(x - 0.05, 10.85, 0.1, 2, '#B9C4D4'); P.poly([[x - 2.15, 12.85], [x - 1.3, 12.85], [x - 2.15, 11.4]], 'rgba(255,255,255,.6)'); }
    P.rect(-38, 13.3, 76, 4.7, ['v', '#8F9AB2', '#C3CBDA']); for (let x = -38; x < 38; x += 5.4) { P.poly([[x, 13.3], [x + 0.35, 13.3], [x + 2.9, 18], [x + 2.4, 18]], '#5F6A84'); P.poly([[x + 5.4, 13.3], [x + 5.05, 13.3], [x + 2.4, 18], [x + 2.9, 18]], '#5F6A84'); } P.rect(-38, 13.2, 76, 0.32, '#5F6A84'); for (const x of [-27, -14, 0, 14, 27]) { P.halo(x, 13.3, 3.4, '#FFFBE6', 0.55, 1.7); P.rect(x - 1.4, 13.15, 2.8, 0.26, '#FFFDF0', 0.1); }
    if (c.gradins !== null) { tribune(P, -38, -4.2, 2.7, 4, A, B, { f: c.gradins || '#B98A58', t: 0.38, pas: 1.08 }); tribune(P, 4.2, 38, 2.7, 4, A, B, { f: c.gradins || '#B98A58', t: 0.38, pas: 1.08 }); } P.rect(-38, 0, 76, 1.9, ['v', teinte(A, 0.02), teinte(A, -0.08)]); P.rect(-38, 1.82, 76, 0.14, BLANC);
  },
  mer(P, c) {
    const M = c.eau || ['#3FB4D8', '#1F7FB8']; P.rect(-38, 0, 76, 18, c.ciel || ['v', '#3F9FE6', [0.55, '#8FD0F6'], '#FFF0CC']); P.halo(20, 13.6, 7, '#FFF6CC', 0.75); P.rond(20, 13.6, 1.55, '#FFFBE0'); for (const [x, y, l] of [[-30, 13.4, 6.5], [-12, 14.8, 5], [5, 13.9, 6], [31, 12.6, 6]]) P.nuage(x, y, l, 1.5, BLANC, '#CFE6F8', 7);
    P.rect(-38, 1, 76, 6.4, ['v', M[1], M[0]]); P.rect(-38, 7.34, 76, 0.09, 'rgba(255,255,255,.7)'); P.semis(190, (r) => { const y = 1.4 + r() * 5.7, l = 0.35 + (7.4 - y) * 0.22 * (0.4 + r()); P.rect(-38 + r() * 76, y, l, 0.05 + (7.4 - y) * 0.008, 'rgba(255,255,255,.42)', 0.03); }); for (const [x, y] of [[-23, 11.2], [-21.8, 11.6], [-3, 12.6], [10, 11], [26, 10.6]]) P.trait([[x - 0.55, y + 0.24], [x - 0.2, y + 0.3], [x, y], [x + 0.2, y + 0.3], [x + 0.55, y + 0.24]], '#4A5A7A', 0.09, true);
  },
  club(P, c) { P.rect(-38, 0, 76, 18, ['v', ...(c.mur || ['#3A4468', '#262E4C'])]); },
};
// ---------------------------------------------------------------- les surfaces
export const SURFACE = {
  pelouse: (a = '#5FB850', b = '#54A946') => (P) => { for (let i = 0; i < 13; i++) P.rect(-19.5 + i * 3, -19.2, 3, 38.4, i % 2 ? a : b); P.semis(500, (r) => { const a0 = r() * TAU, d = Math.sqrt(r()) * 19; P.tourne(d * C(a0), d * S(a0), r() * 6, () => P.rond(0, 0, 0.03, 'rgba(255,255,200,.18)', 0.18)); }); },
  synthe: (a, b = teinte(a, -0.03)) => (P) => { P.rond(0, 0, 19.2, a); P.semis(900, (r) => { const a0 = r() * TAU, d = Math.sqrt(r()) * 19; P.rond(d * C(a0), d * S(a0), 0.03 + r() * 0.05, r() > 0.5 ? b : teinte(a, 0.04)); }); },
  glace: (P) => { P.rond(0, 0, 19.2, ['r', '#F4FBFF', [0.7, '#DCEEFA'], '#BCDCF0']); P.semis(150, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * 18, x = d * C(a), y = d * S(a), b = r() * TAU, l = 0.8 + r() * 3; P.trait([[x, y], [x + l * 0.5 * C(b) + 0.3, y + l * 0.5 * S(b)], [x + l * C(b), y + l * S(b)]], 'rgba(255,255,255,.85)', 0.03, true); }); },
  sable: (P) => { P.rond(0, 0, 19.2, ['r', '#F9E3AE', [0.7, '#F0D296'], '#DDB878']); P.semis(900, (r) => { const a = r() * TAU, d = Math.sqrt(r()) * 19; P.rond(d * C(a), d * S(a), 0.03 + r() * 0.05, r() > 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(170,120,60,.28)'); }); P.semis(26, (r) => { const a = r() * TAU, d = 7.5 + r() * 10; P.tourne(d * C(a), d * S(a), r() * 6, () => P.trait([[-1.2, 0], [-0.4, 0.2], [0.4, 0], [1.2, 0.2]], 'rgba(190,140,80,.3)', 0.09, true)); }); },
  neige: (P) => { P.rond(0, 0, 19.2, ['r', '#FFFFFF', [0.7, '#EDF5FC'], '#CFE0F0']); P.semis(60, (r) => { const a = r() * TAU, d = 6.6 + r() * 12; P.rond(d * C(a), d * S(a), 0.8 + r() * 1.5, 'rgba(170,200,230,.17)', 0.4 + r() * 0.5); }); },
  asphalte: (a = '#565C6C') => (P) => { P.rond(0, 0, 19.2, a); P.semis(1500, (r) => { const a0 = r() * TAU, d = Math.sqrt(r()) * 19; P.rond(d * C(a0), d * S(a0), 0.03 + r() * 0.04, r() > 0.5 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.18)'); }); },
  terre: (a = '#D0703C') => (P) => { P.rond(0, 0, 19.2, ['r', teinte(a, 0.04), a]); P.semis(1100, (r) => { const a0 = r() * TAU, d = Math.sqrt(r()) * 19; P.rond(d * C(a0), d * S(a0), 0.03 + r() * 0.07, r() > 0.5 ? 'rgba(255,230,200,.2)' : 'rgba(110,40,10,.18)'); }); },
  gym: (a = '#E0A868', b = '#D69C5C') => (P) => { P.rond(0, 0, 19.2, a); for (let i = 0; i < 40; i++) { const x = -19.2 + i * 0.96; P.rect(x, -19.2, 0.94, 38.4, i % 3 === 1 ? b : i % 3 ? teinte(a, 0.02) : a); for (let j = 0; j < 10; j++) P.rect(x, -19 + j * 4 + (i % 4), 0.94, 0.035, 'rgba(110,65,25,.32)'); } },
};

// ---------------------------------------------------------------- en volume
// Des ballons, cousus à la main
export function ballon(g, sorte, x, y, z, r, c) {
  if (sorte === 'foot') { g(geo.boule(24), BLANC, x, y, z, r); const f = 1.618, n = Math.hypot(1, f), d = r * 0.77; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [u, v, w] of [[0, a, b * f], [a, b * f, 0], [b * f, 0, a]]) g(geo.boule(10), c || NUIT, x + (u / n) * d, y + (v / n) * d, z + (w / n) * d, r * 0.3); }
  else if (sorte === 'basket') { g(geo.boule(24), c || '#E8792E', x, y, z, r); for (const e of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) g(geo.tore(0.03, TAU, 30), '#3A2016', x, y, z, r * 1.0, e); for (const s of [-1, 1]) g(geo.tore(0.035, TAU, 24), '#3A2016', x + s * r * 0.55, y, z, r * 0.84, [0, PI / 2, 0]); }
  else if (sorte === 'volley') { g(geo.boule(24), '#FFF6DC', x, y, z, r); for (const [e, k] of [[[0.5, 0, 0], '#2F6FD8'], [[0, 0.6, 1.2], '#FFC233'], [[1.3, 0.5, 0.4], '#2F6FD8']]) for (const s of [-0.18, 0.18]) g(geo.tore(0.07, TAU, 26), k, x, y + s * r, z, r * 0.97, e); }
  else if (sorte === 'tennis') { g(geo.boule(18), c || '#D8F04A', x, y, z, r); for (const s of [-1, 1]) g(geo.tore(0.06, TAU, 22), BLANC, x + s * r * 0.62, y, z, r * 0.8, [0, PI / 2 + s * 0.3, 0]); }
  else if (sorte === 'rugby') { g(geo.boule(24), c || '#B8623A', x, y, z, [r * 1.5, r, r]); for (const s of [-1, 1]) g(geo.tore(0.05, TAU, 24), BLANC, x + s * r * 0.85, y, z, r * 0.83, [0, PI / 2, 0]); for (let i = 0; i < 5; i++) g(geo.boite(0.2), BLANC, x - r * 0.36 + i * r * 0.18, y + r * 0.98, z, [r * 0.05, r * 0.06, r * 0.3]); g(geo.boite(0.2), BLANC, x, y + r * 0.99, z, [r * 0.85, r * 0.05, r * 0.05]); }
  else { g(geo.boule(22), c || RO_, x, y, z, r); }
}
const RO_ = '#E8384F';
// Un petit figurant articulé : tronc, tête, bras et jambes qui pivotent
export function pion(K, p, { c = '#2F6FD8', b = BLANC, peau = '#F2C9A0', coiffe = '#5A3420', s = 1, r = [0, 0, 0], parent, chapeau = null, bouche } = {}) {
  const g = groupe(K, p, () => {}, { parent, r }), t = groupe(K, [0, 0.72, 0], (q) => { q(geo.capsule(0.27, 0.34), c, 0, 0.3, 0); q(geo.boite(0.2), b, 0, 0.02, 0, [0.5, 0.2, 0.4]); }, { parent: g }), te = groupe(K, [0, 0.78, 0], (q) => { q(geo.boule(20), peau, 0, 0.3, 0, [0.36, 0.35, 0.34]); q(geo.dome(18), coiffe, 0, 0.36, -0.02, [0.385, 0.33, 0.37]); visage(q, 0, 0.27, 0.33, 0.3, bouche ? { bouche } : {}); chapeau?.(q); }, { parent: t }), br = [-1, 1].map((k) => groupe(K, [k * 0.3, 0.5, 0], (q) => { q(geo.capsule(0.085, 0.34), c, 0, -0.17, 0); q(geo.boule(10), peau, 0, -0.42, 0, 0.11); }, { parent: t })), ja = [-1, 1].map((k) => groupe(K, [k * 0.14, 0.72, 0], (q) => { q(geo.capsule(0.1, 0.36), peau, 0, -0.32, 0); q(geo.boule(12), NUIT, 0, -0.64, 0.06, [0.13, 0.1, 0.2]); }, { parent: g })); g.scale.setScalar(s); return { g, t, te, br, ja };
}
// Les bandeaux lumineux qui défilent autour du terrain, et le public qui fait la ola
function ambianceStade(K, tic, c) {
  const { accent: A, accent2: B } = c, R0 = 15.6, a0 = 0.27, a1 = 1.45, h = 1.05, l = R0 * (a1 - a0), M = c.pancartes || ['Allez !', 'Bonne réponse', 'Fair-play', 'Encore une'], w = M.length * 4.4;
  const T = K.toile(w, h, 1536 / w, (P) => { M.forEach((t, i) => { const f = [A, NUIT, B, BLANC][i % 4], e = i % 4 === 3 || (i % 4 === 2 && c.sombre2 !== true) ? MARINE : BLANC; P.rect(i * 4.4, 0, 4.4, h, f); mot(P, t, i * 4.4 + 2.2, h * 0.5, h * 0.52, e, { large: 4 }); }); }, { centre: false, repete: [1, 1] });
  for (const k of [-1, 1]) { const G = new THREE.CylinderGeometry(R0, R0, h, 40, 1, true, k < 0 ? PI + a0 : PI - a1, a1 - a0), u = G.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, ((1 - u.getX(i)) * l) / w + (k > 0 ? 0.37 : 0)); K.maille(G, new THREE.MeshBasicMaterial({ map: T, side: THREE.BackSide, toneMapped: false }), { p: [0, h / 2 + 0.05, 0] }); }
  tic((dt, t, E) => (T.offset.x = (T.offset.x + dt * (0.018 + 0.09 * E.k)) % 1));
  if (c.public === false) return; const n = 34, X = []; for (let i = 0; i < n; i++) { const k = i < n / 2 ? -1 : 1, j = i % (n / 2), a = k * (a0 + 0.06 + (j / (n / 2 - 1)) * (a1 - a0 - 0.12)); X.push([S(a) * 16.5, -C(a) * 16.5, -a, i * 0.42]); }
  const CO = K.essaim(geo.capsule(0.34, 0.5), 'vinyle', n, [A, B, BLANC, A, teinte(A, 0.08)]), TE = K.essaim(geo.boule(14), 'vinyle', n, PEAUX), CH = K.essaim(geo.dome(12), 'vinyle', n, ['#2A1C16', B, '#5A3420', A, '#C9923E']), BR = K.essaim(geo.capsule(0.1, 0.55), 'vinyle', n * 2, PEAUX.flatMap((x) => [x, x]));
  tic((dt, t, E) => { X.forEach(([x, z, a, p], i) => { const o = max(0, S(t * 2.1 - p)) ** 6, f = max(o * (0.5 + 0.5 * E.k), E.fete ? 0.55 + 0.45 * S(t * 13 + i * 2.1) : 0, E.k * 0.5 * (0.5 + 0.5 * S(t * 9 + i * 1.7))), y = 1.25 + 0.5 * f; CO.poser(i, x, y, z, 1, 0, a, 0); TE.poser(i, x, y + 0.85, z, 0.38, 0, a, 0); CH.poser(i, x, y + 0.93, z, [0.41, 0.36, 0.41], 0, a, 0); for (const s of [-1, 1]) BR.poser(i * 2 + (s > 0 ? 1 : 0), x + s * 0.44 * C(a), y + 0.1 + 0.55 * f, z - s * 0.44 * S(a), 1, 0, a, s * (0.35 - 0.7 * f)); }); CO.maj(); TE.maj(); CH.maj(); BR.maj(); });
}
// Un petit bâtiment autour de la porte : cabine rayée ou club-house
export function cabine(K, L, { c, cadre = BLANC, a = BLANC, b = '#E8384F', toit = b, ...o }) {
  const M = K.montage(), z = -10.6; for (let i = 0; i < 9; i++) if (abs(i - 4) > 2) M.add(geo.boite(0.05), i % 2 ? a : b, { p: [(i - 4) * 0.95, 2.85, z], s: [0.95, 5.7, 1] }); M.add(geo.boite(0.05), a, { p: [0, 5.75, z], s: [8.6, 0.5, 1] }); for (const k of [-1, 1]) for (let j = 0; j < 4; j++) M.add(geo.boite(0.06), j % 2 ? teinte(toit, -0.05) : toit, { p: [k * (0.62 + j * 1.13), 7.95 - j * 0.52, z + 0.1], s: [1.32, 0.16, 1.9], r: [0, 0, -k * 0.43] }); for (let j = 0; j < 4; j++) M.add(geo.boite(0.03), a, { p: [0, 6.2 + j * 0.42, z], s: [7.6 - j * 1.9, 0.44, 0.9] }); M.fin(K.g, { ombre: true }); return porte(K, L, { c, cadre, bruit: 'ecole_porte', ...o });
}

// ---------------------------------------------------------------- la fabrique
const LUM = { stade: { soleil: ['#FFF6E0', 1.85, 3], ciel: '#EAF5FF', sol: '#6FA060', env: [0.22, 0.48] }, gymnase: { soleil: ['#FFF4E2', 1.75, 2.8], ciel: '#FFFFFF', sol: '#C99A62', env: [0.22, 0.46] }, mer: { soleil: ['#FFF3D0', 1.9, 3], ciel: '#EAF7FF', sol: '#D8C08A', env: [0.24, 0.5] }, club: { soleil: ['#FFE6C0', 1.65, 2.6], ciel: '#E6EAFF', sol: '#5A5270', env: [0.18, 0.42] } };
const BRUME = { stade: '#BFE0C8', gymnase: '#E2D2B2', mer: '#CFE8F4', club: '#3A4468' };
export function terrain(c) {
  const { accent: A, accent2: B, lieu = 'stade' } = c, ballonP = c.ballon || ((P, r) => { P.rond(0, 0, r, BLANC); P.rond(0, 0, r * 0.4, B); }), arene = c.arene ?? (lieu === 'stade' || lieu === 'gymnase');
  return piece({
    id: c.id, brume: c.brume || (c.soir ? '#5A5A9A' : BRUME[lieu]), lumiere: { ...LUM[lieu], ...c.lumiere },
    fond(P) { FONDS[lieu](P, c); c.fond?.(P); P.grain(0.022); }, sol: c.sol, solPlus: c.lignes,
    piste(P) { P.rond(0, 0, 6.2, c.sombre || NUIT); P.rond(0, 0, 6, B); P.rond(0, 0, 5.86, A); P.rond(0, 0, 4.66, B); P.rond(0, 0, 4.5, c.tapis || ['r', '#FFFFFF', '#EAEEF6']); ronde(P, [...c.tour], 5.25, 0.5, c.encreTour || BLANC, { police: 'Gabarito, sans-serif', gras: '800' }); c.embleme(P); P.rond(0, 0, 6.2, ['r', 'rgba(255,255,255,.1)', 'rgba(255,255,255,0)', 'rgba(10,10,40,.2)']); },
    banc: c.banc || BANCS.bande(A, B, (P, l, h) => { for (let i = 0; i < 6; i++) { P.rect((i + 0.5) * l / 6 - 0.03, 0, 0.06, h, voile(B, 0.8)); P.tourne((i + 0.5) * l / 6 + l / 12, h * 0.52, i * 0.7, () => ballonP(P, h * 0.27)); } }),
    ampoule: c.ampoule || AMPOULES.bulbe([BLANC, B, '#FFF3C8']), enseigne: { ...enseigne({ f: c.fEnseigne || A, bord: c.bEnseigne || BLANC, encre: c.eEnseigne || BLANC, h: 1.12 }), ...(c.entree || lieu === 'mer' ? { z: -9.05 } : {}) },
    porte: { c: c.cPorte || A, cadre: c.cadre || '#EEF1F7', local: c.local || 'Vestiaires', mots: c.mots, casiers: [A, B, ALU], couloir: c.couloir || ['#F3F5FA', '#BCC5D6'] }, entree: c.entree || (lieu === 'mer' ? (K, L) => cabine(K, L, { c: c.cPorte || B, a: BLANC, b: A, toit: c.toit || A, local: c.local || 'Cabine', mots: c.mots, casiers: [A, B, ALU] }) : undefined),
    objets(K, L, q) { if (arene) ambianceStade(K, q.tic, c); c.objets(K, L, q); },
    socle: { faux: c.faux, flanc: c.flanc || bandeau(c.slogans, c.sombre || NUIT), dessus: disque(c.pions), ...c.socle }, confettis: { g: c.confetti || FORMES.papier, coul: c.confettis || [A, B, BLANC, '#FFC233'], s: 0.28 }, fumeeF: c.fumeeF,
    mini(P) { c.mini?.(P); },
  });
}
