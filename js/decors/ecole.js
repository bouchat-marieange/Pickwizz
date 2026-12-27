// L'école : la fabrique commune aux salles de classe et aux ateliers.
// Un lieu décrit ce qui le rend unique (tableau, vedette, socles, gags) ; la fabrique monte les murs, la porte, le sol, les bancs et fait vivre les socles.
//
// classe({ mur, tableau, panneau, fenetre, frise, sol, piste, banc, ampoule, enseigne, porte, objets(K, L, A), socle, confettis, fumee, mini })
// piece({ … }) : la même chose, avec un fond entièrement à soi (studio, musée, labo).
import { THREE, geo, fuseau, relief, etoile, coeur, lisse, PI, TAU, S, C, R, abs, max, min, floor, sign, borne, lerp, TITRE, TEXTE, CRAIE, teinte, voile, pastille, plat, matrice, tour, Montage, flanc, dessus, eclats, cuire, CLAIR, charniere, chevrons, parfois, plante } from './outils.js';

export const MARINE = '#1B1F4B', BLANC = '#FFFDF6', OR = '#F0B94A', VIFS = ['#E8384F', '#FFC233', '#2EBD6B', '#2F7FE0', '#F06AB5', '#7A4FD8'];
const LIVRES = ['#C8433A', '#2F7FB8', '#E8A83A', '#2F8F64', '#7A4FA8', '#E0763A', '#D85A8A', '#3FA6A0', '#F0D9A8', '#4A5AA8'];

// ---------------------------------------------------------------- peinture
export const craie = (P, t, x, y, h, f = '#FFFFFF', o = {}) => P.avec(0.94, () => P.txt(t, x, y, h, f, { police: CRAIE, gras: '700', ...o }));
export const mot = (P, t, x, y, h, f = MARINE, o = {}) => P.txt(t, x, y, h, f, { police: TEXTE, gras: '800', ...o });
// Des mots, des lettres ou des chiffres en rond sur le tapis
export const ronde = (P, L, r, h, f, o = {}) => L.forEach((t, i) => { const a = ((i - (L.length - 1) / 2) / L.length) * TAU; P.txt(t, S(a) * r, C(a) * r, h, typeof f === 'function' ? f(i) : f, { rot: -a, ...o }); });
const SURFACES = { vert: ['#3B7F60', '#2A6148', '#8A5A30'], noir: ['#3A4150', '#262B36', '#7A5230'], bleu: ['#2F5F95', '#1F4270', '#C98650'], blanc: ['#FFFFFF', '#EEF3FA', '#AEB8CC'], liege: ['#E3B87C', '#CF9C5C', '#9A6432'], ecran: ['#1B2450', '#0E1430', '#2B2F45'], parchemin: ['#FFF1CC', '#F0D79C', '#8A5A30'], ardoise: ['#4A5668', '#333D4D', '#B98A54'] };
// Un tableau, avec son cadre, sa poussière et sa rigole. dessin(P, l, h) : x centré, y depuis le bas.
export function tableau(P, x, y, w, h, { type = 'vert', dessin, rigole = true } = {}) {
  const [a, b, c] = SURFACES[type], lisseT = ['blanc', 'ecran'].includes(type); P.ombre(x + 0.15, y + h / 2 - 0.2, w * 0.62, 0.38, h * 0.72); P.rect(x - w / 2 - 0.24, y - 0.24, w + 0.48, h + 0.48, ['v', teinte(c, 0.12), c, teinte(c, -0.1)], 0.1); P.rect(x - w / 2, y, w, h, ['v', a, b], 0.04);
  P.decoupe(x - w / 2, y, w, h, () => { if (!lisseT && !['liege', 'parchemin'].includes(type)) P.semis(16, (r) => { const X = x + (r() - 0.5) * w, Y = y + r() * h; P.avec(0.055, () => P.tourne(X, Y, (r() - 0.5) * 0.9, () => P.rect(-1.5, -0.24, 3, 0.48, '#FFFFFF', 0.24))); }); if (type === 'liege') P.semis(420, (r) => P.rond(x + (r() - 0.5) * w, y + r() * h, 0.03 + r() * 0.03, r() > 0.5 ? 'rgba(110,60,20,.25)' : 'rgba(255,240,200,.3)')); P.tourne(x, y, 0, () => dessin?.(P, w, h)); if (lisseT) P.poly([[x - w * 0.5, y + h], [x - w * 0.24, y + h], [x - w * 0.46, y], [x - w * 0.5, y]], 'rgba(255,255,255,.12)'); });
  if (rigole && !['liege', 'ecran', 'parchemin'].includes(type)) { P.rect(x - w / 2, y - 0.36, w, 0.2, ['v', teinte(c, 0.14), teinte(c, -0.06)], 0.05); [['#FFFFFF', -0.3], ['#FFD24A', -0.24], ['#FF8FB0', -0.19]].forEach(([f, k]) => P.rect(x + w * k, y - 0.17, 0.42, 0.13, type === 'blanc' ? teinte(f, -0.2) : f, 0.06)); P.rect(x + w * 0.24, y - 0.17, 0.86, 0.3, ['v', '#F5CE74', '#C98A3A'], 0.05); P.rect(x + w * 0.24, y - 0.17, 0.86, 0.11, '#5A4A3A', 0.03); }
}
// Une fenêtre et ce qu'on voit dehors. vue(P, l, h) : x centré, y depuis l'appui.
export function fenetre(P, x, y, w, h, vue, { cadre = '#FFFDF4', rideau = null } = {}) {
  P.ombre(x, y + h / 2, w * 0.72, 0.28, h * 0.72); P.rect(x - w / 2 - 0.24, y - 0.24, w + 0.48, h + 0.48, ['v', cadre, teinte(cadre, -0.12)], 0.08); P.decoupe(x - w / 2, y, w, h, () => P.tourne(x, y, 0, () => vue(P, w, h))); P.rect(x - 0.07, y, 0.14, h, cadre); P.rect(x - w / 2, y + h * 0.64, w, 0.12, cadre);
  for (const k of [0, 0.5]) P.poly([[x + w * (k - 0.42), y], [x + w * (k - 0.3), y], [x + w * (k - 0.12), y + h], [x + w * (k - 0.24), y + h]], 'rgba(255,255,255,.14)'); P.rect(x - w / 2 - 0.45, y - 0.42, w + 0.9, 0.26, ['v', '#FFFFFF', teinte(cadre, -0.16)], 0.06);
  if (rideau) { P.rect(x - w / 2 - 0.9, y + h + 0.36, w + 1.8, 0.14, OR, 0.07); for (const k of [-1, 1]) { const X = x + k * (w / 2 + 0.75); P.poly([[X, y + h + 0.42], [X - k * 1.7, y + h + 0.42], [X - k * 1.1, y + h * 0.5], [X - k * 0.35, y + h * 0.36], [X - k * 0.8, y - 0.5], [X, y - 0.5]], ['h', teinte(rideau, k > 0 ? 0.05 : -0.06), rideau, teinte(rideau, k > 0 ? -0.06 : 0.05)], true); P.rect(X - k * 0.35 - 0.35, y + h * 0.34, 0.7, 0.16, OR, 0.06); } }
}
// Une feuille punaisée au mur. dessin(P, l, h) : origine au centre.
export function affichette(P, x, y, w, h, { f = '#FFFDF4', rot = 0, dessin, titre = '', encre = MARINE, ruban = '#FFD24A' } = {}) {
  P.tourne(x, y, rot, () => { P.ombre(0.08, -0.1, w * 0.66, 0.32, h * 0.66); P.rect(-w / 2, -h / 2, w, h, Array.isArray(f) ? f : ['v', teinte(f, 0.02), f], 0.04); P.decoupe(-w / 2, -h / 2, w, h, () => { P.tourne(0, titre ? h * 0.09 : 0, 0, () => dessin?.(P, w, titre ? h * 0.78 : h)); if (titre) mot(P, titre, 0, -h * 0.39, h * 0.13, encre, { large: w * 0.88 }); }); P.tourne(0, h / 2, 0.06, () => P.rect(-0.32, -0.11, 0.64, 0.22, voile(ruban, 0.85))); });
}
export function horloge(P, x, y, r, { c = '#E8384F', mots = null } = {}) { P.ombre(x + 0.08, y - 0.1, r * 1.25, 0.4); P.rond(x, y, r, ['v', teinte(c, 0.1), teinte(c, -0.08)]); P.rond(x, y, r * 0.84, BLANC); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; P.rond(x + S(a) * r * 0.7, y + C(a) * r * 0.7, i % 3 ? r * 0.035 : r * 0.07, MARINE); } if (mots) mots.forEach((t, i) => mot(P, t, x, y + (i ? -0.32 : 0.32) * r, r * 0.25, i ? c : MARINE, { large: r * 1.1 })); else { P.trait([[x, y], [x + r * 0.34, y + r * 0.26]], MARINE, r * 0.1); P.trait([[x, y], [x - r * 0.1, y + r * 0.6]], MARINE, r * 0.07); P.rond(x, y, r * 0.09, c); } }
// Une étagère de livres, avec un trou et un livre penché de temps en temps
export function rayon(P, x, y, w, h, coul = LIVRES) { P.rect(x, y, w, h, 'rgba(40,20,20,.28)'); let X = x + 0.06; while (X < x + w - 0.14) { const l = 0.14 + P.r() * 0.17, H = h * (0.58 + P.r() * 0.3), f = coul[floor(P.r() * coul.length)], q = P.r(); if (q < 0.07) { X += 0.3; continue; } P.rect(X, y, min(l, x + w - X), H, ['h', teinte(f, 0.08), f, teinte(f, -0.1)], 0.02); if (q > 0.4) P.rect(X, y + H * 0.74, min(l, x + w - X), 0.045, q > 0.7 ? OR : BLANC); X += l + 0.015; } P.rect(x - 0.08, y - 0.13, w + 0.16, 0.16, ['v', '#C98650', '#8A5228'], 0.04); }
export const SOLS = {
  parquet: (tons = ['#C99A66', '#D2A571', '#BE8E5A'], fente = '#96693E') => (P) => chevrons(P, 19.4, { l: 1.6, e: 0.5, pente: 0.5, tons, fente }),
  carreaux: (a = '#F2E9D8', b = '#D9C7A6', t = 1.6) => (P) => { P.rect(-19.4, -19.4, 38.8, 38.8, a); for (let i = -13; i < 13; i++) for (let j = -13; j < 13; j++) { if ((i + j) % 2) P.rect(i * t, j * t, t, t, b); P.rect(i * t + 0.05, j * t + 0.05, t - 0.1, 0.05, 'rgba(255,255,255,.25)'); } for (let i = -13; i <= 13; i++) { P.rect(i * t - 0.02, -19.4, 0.04, 38.8, 'rgba(60,40,30,.2)'); P.rect(-19.4, i * t - 0.02, 38.8, 0.04, 'rgba(60,40,30,.2)'); } },
  lino: (a = '#8FC1B5', b = '#7FB3A6') => (P) => { P.rect(-19.4, -19.4, 38.8, 38.8, a); P.semis(2600, (r) => P.tourne((r() - 0.5) * 38, (r() - 0.5) * 38, r() * 6, () => P.rect(-0.12, -0.03, 0.24, 0.06, r() > 0.5 ? b : voile('#FFFFFF', 0.35), 0.03))); },
  moquette: (a = '#3A4468', b = '#323B5C') => (P) => { P.rect(-19.4, -19.4, 38.8, 38.8, a); for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) if ((i + j) % 2) P.rect(i * 2.2, j * 2.2, 2.2, 2.2, b); P.semis(5000, (r) => P.rond((r() - 0.5) * 38, (r() - 0.5) * 38, 0.03, r() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,20,.16)')); },
};
// Un tapis rond : bord, liserés, puis le motif de la matière au milieu
export const tapis = (a, b, c, motif) => (P) => { P.rond(0, 0, 6.2, teinte(a, -0.12)); P.rond(0, 0, 6.02, c); P.rond(0, 0, 5.88, a); P.rond(0, 0, 4.66, c); P.rond(0, 0, 4.54, ['r', teinte(b, 0.05), b]); motif?.(P); P.semis(1300, (r) => { const q = r() * TAU, d = Math.sqrt(r()) * 6.1; P.rond(C(q) * d, S(q) * d, 0.025, r() > 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(20,0,20,.12)'); }); P.rond(0, 0, 6.2, ['r', 'rgba(255,250,230,.12)', 'rgba(255,250,230,0)', 'rgba(20,6,30,.2)']); };
// Bancs de piste : une rangée de crayons, une règle, des livres, ou une bande de couleur à motifs
export const BANCS = {
  crayons: (L = VIFS) => ({ tuiles: 12, mini: [L[0], L[1]], rug: 0.42, peindre(P, l, h) { const n = 6, w = l / n; P.rect(0, 0, l, h, '#5A3A28'); for (let i = 0; i < n; i++) { const f = L[i % L.length], x = i * w; P.rect(x + 0.02, 0, w - 0.04, h, ['h', teinte(f, 0.1), f, teinte(f, -0.1)], 0.05); P.rect(x + 0.02, h * 0.29, w - 0.04, h * 0.05, OR); P.rect(x + w * 0.42, 0.04, w * 0.1, h * 0.24, 'rgba(255,255,255,.35)', 0.03); } } }),
  regle: (a = '#FFD24A', b = '#F2B230', e = MARINE) => ({ tuiles: 10, mini: [a, b], rug: 0.4, peindre(P, l, h) { P.rect(0, 0, l, h, ['v', teinte(a, 0.06), a, b]); for (let i = 0; i < 20; i++) P.rect((i / 20) * l, h * 0.34 - (i % 5 ? 0.12 : 0.24), 0.028, i % 5 ? 0.12 : 0.24, e); for (let i = 0; i < 4; i++) mot(P, String(i * 5), (i / 4) * l + l * 0.125, 0.14, 0.2, e); } }),
  bande: (a, b, motif, n = 10) => ({ tuiles: n, mini: [a, b], rug: 0.45, peindre(P, l, h) { P.rect(0, 0, l, h, ['v', teinte(a, 0.05), a]); P.rect(0, 0, l, 0.07, b); P.rect(0, h * 0.31, l, 0.06, b); motif?.(P, l, h); } }),
};
// ---------------------------------------------------------------- petites formes
const M0 = () => new Montage(null);
export const FORMES = {
  papier: () => M0().add(new THREE.BoxGeometry(1, 0.03, 0.72), '#FFFFFF', { bas: 0 }).geometrie(),
  rond: () => M0().add(geo.cyl(1, 1, 12), '#FFFFFF', { s: [0.55, 0.08, 0.55], bas: 0 }).geometrie(),
  bille: () => M0().add(geo.boule(8), '#FFFFFF', { s: 0.5 }).geometrie(),
  etoile: () => M0().add(relief(etoile(), 0.24, 0.05), '#FFFFFF', { s: 0.6, bas: 0 }).geometrie(),
  coeur: () => M0().add(relief(coeur(), 0.24, 0.05), '#FFFFFF', { s: 0.55, bas: 0 }).geometrie(),
  cube: () => M0().add(geo.brique(0.12), '#FFFFFF', { s: 0.72 }).geometrie(),
  avion: () => { const g = new THREE.BufferGeometry(), v = [0, 0, 1, -0.7, 0.12, -0.7, -0.08, 0, -0.7, 0, 0, 1, 0.08, 0, -0.7, 0.7, 0.12, -0.7, 0, 0, 1, -0.08, 0, -0.7, 0, -0.34, -0.7, 0, 0, 1, 0, -0.34, -0.7, 0.08, 0, -0.7]; g.setAttribute('position', new THREE.Float32BufferAttribute([...v, ...Array.from({ length: 12 }, (_, i) => { const t = floor(i / 3) * 9, k = [0, 2, 1][i % 3] * 3; return [v[t + k], v[t + k + 1] - 0.004, v[t + k + 2]]; }).flat()], 3)); g.computeVertexNormals(); return M0().add(g, '#FFFFFF', { bas: 0 }).geometrie(); },
  note: () => M0().add(geo.boule(10), '#FFFFFF', { p: [-0.22, -0.55, 0], r: [0, 0, 0.4], s: [0.34, 0.24, 0.16], bas: 0 }).add(geo.brique(0.1), '#FFFFFF', { p: [0.08, 0.1, 0], s: [0.1, 1.3, 0.1], bas: 0 }).add(geo.boule(8), '#FFFFFF', { p: [0.28, 0.56, 0], r: [0, 0, -0.7], s: [0.34, 0.12, 0.08], bas: 0 }).geometrie(),
  feuille: () => M0().add(geo.boule(8), '#FFFFFF', { s: [0.34, 0.06, 0.62], bas: 0 }).geometrie(),
  goutte: () => M0().add(tour([[0, -0.5], [0.42, -0.3], [0.46, 0], [0.24, 0.42], [0, 0.85]], 12), '#FFFFFF', { bas: 0 }).geometrie(),
  piece: () => M0().add(geo.cyl(1, 1, 16), '#FFFFFF', { r: [PI / 2, 0, 0], s: [0.6, 0.13, 0.6], bas: 0 }).geometrie(),
  crayon: () => M0().add(geo.cyl(1, 1, 6), '#FFFFFF', { s: [0.12, 1.1, 0.12], bas: 0 }).add(geo.cone(6), '#F7D9A8', { p: [0, 0.68, 0], s: [0.12, 0.26, 0.12], bas: 0 }).geometrie(),
};
// Lumières du chrono
export const AMPOULES = {
  pomme: () => ({ g: () => cuire([[geo.boule(14), '#FFFFFF', { s: [0.17, 0.15, 0.17] }], [geo.boule(8), CLAIR, { p: [-0.06, 0.06, 0.12], s: 0.035 }], [geo.capsule(0.015, 0.08, 3, 6), '#8A5A30', { p: [0, 0.18, 0] }], [geo.boule(8), '#BFF2B0', { p: [0.07, 0.2, 0], r: [0, 0, 0.5], s: [0.08, 0.02, 0.045] }]]), y: 0.15, couleurs: ['#FF4A55', '#7BE07A', '#FFD24A'], eteinte: '#7A3A48', halo: 0.8 }),
  boule: (couleurs = VIFS, eteinte = '#5B5F7A') => ({ g: () => cuire([[geo.boule(16), '#FFFFFF', { s: 0.155 }], [geo.boule(8), CLAIR, { p: [-0.05, 0.06, 0.11], s: 0.035 }], [geo.cyl(1, 1.1, 12), '#E8D9B0', { p: [0, -0.14, 0], s: [0.09, 0.05, 0.09] }]]), y: 0.16, couleurs, eteinte }),
  bulbe: (couleurs = ['#FFE27A', '#FFF3C0', '#FFC95E'], eteinte = '#7A7258') => ({ g: () => cuire([[geo.boule(16), '#FFFFFF', { p: [0, 0.06, 0], s: [0.15, 0.17, 0.15] }], [geo.boule(8), CLAIR, { p: [0, 0.05, 0.05], s: 0.06 }], [geo.cyl(1, 0.9, 12), '#C9CEDA', { p: [0, -0.1, 0], s: [0.075, 0.12, 0.075] }]]), y: 0.16, couleurs, eteinte }),
  dessin: (piecesL, couleurs, eteinte = '#5B5F7A', y = 0.16) => ({ g: () => cuire(piecesL), y, couleurs, eteinte }),
};
// ---------------------------------------------------------------- atelier
// Pose un meuble dans son propre repère, en (x, z), tourné de a
export const poseur = (M, x, z, a = 0, y = 0) => (g, c, X = 0, Y = 0, Z = 0, s = 1, r = [0, 0, 0], m) => M.add(plat(g).applyMatrix4(matrice([X, Y, Z], r, s)), c, { p: [x, y, z], r: [0, a, 0] }, m);
// Un objet qui bougera : son groupe, et de quoi le garnir
export function groupe(K, p, faire, { r, s, parent = K.g, ombre = true } = {}) { const g = new THREE.Group(); g.position.set(...p); if (r) g.rotation.set(...r); if (s) g.scale.setScalar(s); parent.add(g); if (faire) { const M = K.montage(); faire((G, c, X = 0, Y = 0, Z = 0, e = 1, q = [0, 0, 0], m) => M.add(G, c, { p: [X, Y, Z], r: q, s: e }, m), M); M.fin(g, { ombre }); } return g; }
// Un petit panneau peint, posé dans la scène
export const carton = (K, l, h, peindre, o = {}, u = 130) => K.panneau(l, h, K.toile(l, h, u, peindre), o);
// Un gag de temps en temps : rend son avancée (0 à 1) pendant qu'il se joue, -1 le reste du temps
export function gag(L, bruit, duree = 1.6, a = 9, b = 21) { const p = parfois(L, bruit, a, b); let q = -1; return (dt) => { if (p(dt)) q = 0; if (q < 0) return -1; q += dt / duree; if (q >= 1) q = -1; return q; }; }
export const cloche = (k) => (k < 0 ? 0 : S(borne(k) * PI));
// Deux yeux ronds et un sourire : de quoi rendre n'importe quel objet sympathique
export function visage(q, x, y, z, t, { bouche = true, encre = MARINE, joues = '#FF9DB0' } = {}) { for (const k of [-1, 1]) { q(geo.boule(12), '#FFFFFF', x + k * 0.36 * t, y, z, [0.24 * t, 0.29 * t, 0.12 * t]); q(geo.boule(10), encre, x + k * 0.33 * t, y - 0.02 * t, z + 0.09 * t, [0.13 * t, 0.17 * t, 0.07 * t]); q(geo.boule(6), '#FFFFFF', x + k * 0.33 * t - 0.04 * t, y + 0.07 * t, z + 0.155 * t, 0.04 * t); if (joues) q(geo.boule(8), joues, x + k * 0.62 * t, y - 0.3 * t, z, [0.14 * t, 0.09 * t, 0.05 * t]); } if (bouche) q(new THREE.TorusGeometry(0.17 * t, 0.045 * t, 6, 14, PI), encre, x, y - 0.24 * t, z + 0.06 * t, 1, [0, 0, PI]); }
// Le bureau de l'enseignant et le pupitre
export function bureau(q, { l = 4, p = 1.7, h = 1.55, bois = '#C98650', c = '#2F7FB8' } = {}) { q(geo.boite(0.06), bois, 0, h, 0, [l, 0.2, p]); for (const k of [-1, 1]) q(geo.boite(0.05), teinte(bois, -0.1), k * (l / 2 - 0.5), h / 2 - 0.05, 0, [0.85, h - 0.1, p * 0.86]); q(geo.boite(0.04), c, 0, h * 0.58, p * 0.36, [l - 1.7, h * 0.72, 0.1]); for (const k of [-1, 1]) for (const y of [0.3, 0.62]) { q(geo.brique(0.08), teinte(bois, 0.06), k * (l / 2 - 0.5), h * y, p * 0.43, [0.7, h * 0.26, 0.07]); q(geo.boule(7), OR, k * (l / 2 - 0.5), h * y, p * 0.43 + 0.07, 0.055, [0, 0, 0], 'metal'); } }
export function pupitre(q, c = '#2EBD6B', bois = '#D9A066') { q(geo.boite(0.08), bois, 0, 1.12, 0, [1.7, 0.14, 1.05], [0.06, 0, 0]); for (const k of [-1, 1]) for (const z of [-0.4, 0.4]) q(geo.capsule(0.045, 0.95, 4, 8), '#8E97AB', k * 0.72, 0.53, z, 1, [0, 0, 0], 'metal'); q(geo.boite(0.1), c, 0, 0.72, 1.12, [1, 0.12, 0.85]); q(geo.boite(0.12), c, 0, 1.3, 1.52, [1, 0.62, 0.1], [0.12, 0, 0]); for (const k of [-1, 1]) q(geo.capsule(0.04, 0.6, 4, 8), '#8E97AB', k * 0.4, 0.34, 1.1, 1, [0, 0, 0], 'metal'); }
export const pile = (q, x, y, z, L, l = 0.9, p = 0.7) => L.forEach((f, i) => { const e = 0.16; q(geo.brique(0.06), f, x + 0.04 * S(i * 2.3), y + e * (i + 0.5), z, [l * (1 - i * 0.05), e * 0.94, p * (1 - i * 0.04)], [0, 0.25 * S(i * 1.7), 0]); q(geo.brique(0.03), '#FFF3D6', x + 0.04 * S(i * 2.3) + 0.03, y + e * (i + 0.5), z + 0.03, [l * (1 - i * 0.05) * 0.97, e * 0.62, p * (1 - i * 0.04)], [0, 0.25 * S(i * 1.7), 0]); });

// La porte : deux battants à hublot, et le couloir derrière
export function porte(K, L, { c = '#2F7FB8', cadre = '#F6E7C8', local = 'Local 12', mots = [], couloir = ['#FFE9B8', '#F2C37A'], casiers = VIFS, fond = null, bruit = null } = {}) {
  const M = K.montage(), z = -10; for (const k of [-1, 1]) { M.add(geo.boite(0.1), cadre, { p: [k * 2.3, 2.6, z], s: [0.55, 5.2, 0.9] }); M.add(geo.boite(0.1), teinte(cadre, -0.12), { p: [k * 2.3, 0.22, z], s: [0.7, 0.44, 1.05] }); } M.add(geo.boite(0.1), cadre, { p: [0, 5.16, z], s: [5.3, 0.46, 1] }); M.add(geo.brique(0.06), teinte(cadre, -0.25), { p: [0, 0.04, z + 0.5], s: [4.3, 0.08, 1.1] }); M.fin(K.g, { ombre: true });
  K.maille(new THREE.PlaneGeometry(4.6, 5.3), new THREE.MeshBasicMaterial({ map: K.toile(4.6, 5.3, 60, (P, l, h) => { if (fond) return fond(P, l, h); P.rect(-2.3, 0, 4.6, 5.3, ['v', ...couloir]); P.poly([[-2.3, 0], [2.3, 0], [1.1, 1.3], [-1.1, 1.3]], ['v', '#D9B98A', '#B98F5C']); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = 2.3 - i * 0.42, x1 = x0 - 0.4, y = (X) => 1.3 - (X - 1.1) * 1.08, H = (X) => 2.2 + (X - 1.1) * 1.1; P.poly([[k * x0, y(x0)], [k * x1, y(x1)], [k * x1, y(x1) + H(x1)], [k * x0, y(x0) + H(x0)]], casiers[(i + (k > 0 ? 2 : 0)) % casiers.length]); P.trait([[k * (x1 + 0.12), y(x1) + 1], [k * (x1 + 0.12), y(x1) + 1.3]], 'rgba(255,255,255,.8)', 0.05); } P.rect(-1.1, 1.3, 2.2, 2.4, teinte(couloir[0], 0.04)); P.rect(-0.5, 1.3, 1, 1.9, '#9ADBF0', 0.04); P.rond(0, 4.7, 0.6, '#FFFFFF', 0.12); P.halo(0, 4.6, 2.4, '#FFF6D0', 0.8); }), toneMapped: false }), { p: [0, 2.6, z - 0.85] });
  const lb = 1.98, hb = 4.86, T = K.toile(lb * 2, hb, 120, (P) => { for (const k of [-1, 1]) { const x = (k * lb) / 2; P.rect(x - lb / 2, 0, lb, hb, ['h', teinte(c, 0.07), c, teinte(c, -0.07)]); P.bord(x - lb / 2 + 0.1, 0.1, lb - 0.2, hb - 0.2, 'rgba(255,255,255,.22)', 0.05, 0.08); P.rect(x - lb / 2, 0, lb, 0.62, ['v', '#E9EDF5', '#AEB7C9']); P.rond(x, 3.45, 0.56, '#E9EDF5'); P.rond(x, 3.45, 0.45, ['v', '#DDF6FF', '#8CCBE6']); P.poly([[x - 0.25, 3.15], [x - 0.08, 3.1], [x + 0.2, 3.78], [x + 0.04, 3.85]], 'rgba(255,255,255,.6)'); P.rect(x - k * 0.78 - 0.07, 1.85, 0.14, 0.95, ['h', '#FFE9A8', '#C98A2E'], 0.06); } P.rect(0.3, 2.3, 1.05, 0.42, BLANC, 0.06); mot(P, local, 0.82, 2.51, 0.24, MARINE, { large: 0.95 }); mots.forEach((t, i) => mot(P, t, -0.95, 2.6 - i * 0.34, 0.25, '#FFFFFF', { large: 1.5 })); P.rect(-0.02, 0, 0.04, hb, 'rgba(10,10,40,.5)'); }), m = new THREE.MeshStandardMaterial({ map: T, roughness: 0.5 });
  const B = [-1, 1].map((k) => { const h = charniere(K, k * 1, z + 0.05, lb, k), G = new THREE.BoxGeometry(lb, hb, 0.2), u = G.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (k > 0 ? 0.5 : 0) + u.getX(i) * 0.5); K.maille(G, m, { p: [0, hb / 2 + 0.05, 0], parent: h.g, ombre: true }); return h; });
  let q = 8 + R() * 12; return (o, dt, t, E) => { if ((q -= dt) < -0.9) { q = 14 + R() * 18; } else if (q < 0 && q + dt >= 0 && bruit) L.surBruit?.(bruit); const e = q < 0 ? cloche(-q / 0.9) : 0; B.forEach((b, i) => b.ouvrir(max(o, i ? 0.22 * e : 0.1 * e) + 0.04 * E.sursaut * abs(S(t * 13)), 1.5)); };
}
// Enseignes : une plaque aux couleurs du lieu, ou une ardoise écrite à la craie
export const enseigne = ({ f = '#2A6148', bord = '#C98650', encre = '#FFFFFF', contour = 'rgba(0,0,0,.45)', police = TITRE, deco = null, h = 1.12, large = 6 } = {}) => ({ peindre(P, t) { P.rect(-3.94, 0.14, 7.88, 1.96, ['v', teinte(bord, 0.12), bord, teinte(bord, -0.12)], 0.26); P.rect(-3.72, 0.34, 7.44, 1.56, ['v', teinte(f, 0.05), f, teinte(f, -0.06)], 0.16); deco?.(P); P.txt(t, 0, 1.1, h, encre, { large, contour, ep: 0.13, police }); } });

// ---------------------------------------------------------------- socles de réponse
const spiraleT = (K, r, c) => K.toile(2 * r, 2 * r, 300 / (2 * r), (P) => { P.rond(0, 0, r, teinte(c, -0.3)); for (let b = 0; b < 4; b++) { const L = [], I = []; for (let i = 0; i <= 30; i++) { const k = i / 30, a = (b / 4) * TAU + k * 5.2; L.push([C(a) * r * k, S(a) * r * k]); I.unshift([C(a + 0.62) * r * k, S(a + 0.62) * r * k]); } P.poly([...L, ...I], b % 2 ? '#FFFFFF' : teinte(c, 0.12)); } P.rond(0, 0, r * 0.1, MARINE); }, { sens: 1, garder: false });
// Ce qui arrive au socle d'une mauvaise réponse, et comment les personnages le quittent
export const zBalai = (t, r) => lerp(r + 3.2, -r - 1.7, lisse((t - 0.12) / 0.62));
const BALAYE = { init(d) { d.vy = 0.5; }, pas(a, d, dt, o) { const z = zBalai(d.t, o.r) - 0.5; if (a.z > z) { a.z = z; a.rx = -0.22; a.rz = 0.14 * S(d.t * 30 + d.i); } if (a.z < -o.r * 1.04) { d.vy -= 24 * dt; a.y += d.vy * dt; a.rx -= dt * 7; if (a.y < 0.5) a.s = max(0.001, a.s - dt * 5); } return a.y < -1.2; } };
const DEPART = { avale: 'avale', trappe: 'trappe', ressort: 'ressort', manege: 'manege', bascule: 'bascule', derobe: 'derobe', spirale: 'spirale', fond: 'gateau', geyser: 'geyser', pouf: 'pouf', balaye: BALAYE, vague: 'vague', rembobine: 'rembobine' };
const helice = () => { const L = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU * 5; L.push([C(a), i / 60, S(a)]); } return L; };
// socle({ profil, flanc(P, l, h, c, r), dessus(P, r, c), faux, trou, plus(q, ctx) → tic, eclat: { g, coul, n, s }, colonne, outil(q, l), fumee, gerbeFaux })
export function socle(D) {
  const profil = D.profil || [[0.97, 0], [1.02, 0.04], [1.02, 0.13], [0.985, 0.17], [0.985, 0.85], [1.02, 0.89], [1.02, 0.97], [0.99, 1]], sorte = D.faux || 'avale', rd = D.rd ?? 0.985;
  return function support(K, o) {
    const { x, r, h, c, marque, g, haut, L } = o, piv = new THREE.Group(), q = new THREE.Group(); g.add(piv); piv.add(q); if (sorte === 'bascule') { piv.position.z = -r; q.position.z = r; }
    const f = flanc(K, { r, h, g: q, profil, matiere: D.matiere, peindre: (P, l) => { D.flanc(P, l, h, c, r); if (marque) pastille(P, 0, h * 0.5, h * 0.78, marque, c); } }), ds = dessus(K, { r: r * rd, y: h, g: q, rug: D.rug ?? 0.6, peindre: (P) => D.dessus(P, r, c) }), ctx = { K, L, x, r, h, c, haut, bas: o.bas }, tp = D.plus?.(q, ctx); if (!haut) return { tic: tp };
    let fait = 0, ang = 0; const une = (n, fn) => { if (fait < n) { fait = n; fn(); } }, souffle = (n, y = h) => L.fumee?.lancer(floor(n * (D.fumee ?? 1)), { x, y, z: 0, r: r * 0.8 });
    let T = null; const mat = (p) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, ...p });
    if (sorte === 'avale' || sorte === 'trappe') { T = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 40), new THREE.MeshBasicMaterial({ map: K.toile(2 * r, 2 * r, 150 / r, (P) => { P.rond(0, 0, r, D.trou || '#1A1030'); P.rond(0, 0, r, ['r', '#0A0518', [0.6, voile('#0A0518', 0.6)], voile(teinte(c, -0.2), 0.7)]); D.fond?.(P, r, c); }, { sens: 1, garder: false }) })); T.rotation.set(-PI / 2, 0, K.cap || 0); T.position.y = h + 0.014; T.visible = false; q.add(T); }
    if (sorte === 'ressort') { T = new THREE.Mesh(fuseau(helice(), 0.09, 0.09, { seg: 90, cotes: 6 }), new THREE.MeshStandardMaterial({ color: '#C9CFDD', roughness: 0.3, metalness: 0.5 })); T.scale.set(r * 0.42, 0.01, r * 0.42); T.position.y = h; T.visible = false; q.add(T); const v = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 40), new THREE.MeshBasicMaterial({ color: '#241634' })); v.rotation.x = -PI / 2; v.position.y = h - 0.03; q.add(v); }
    if (sorte === 'spirale') { T = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 44), new THREE.MeshBasicMaterial({ map: spiraleT(K, r, c), toneMapped: false })); T.rotation.x = -PI / 2; T.position.y = h + 0.014; T.visible = false; q.add(T); }
    if (sorte === 'geyser') { const co = D.colonne || {}; T = new THREE.Mesh(new THREE.CylinderGeometry(r * (co.r ?? 0.94), r * (co.r ?? 0.94), 1, 36, 1, true), mat({ side: THREE.DoubleSide, opacity: co.op ?? 0.85, blending: co.plein ? THREE.NormalBlending : THREE.AdditiveBlending, map: K.toile(6, 3, 60, (P, l, H) => (co.peindre || ((p) => { p.rect(-3, 0, 6, 3, ['v', voile(teinte(c, 0.2), 0.15), voile(teinte(c, 0.1), 0.75)]); for (let i = 0; i < 26; i++) p.rect(-3 + p.r() * 6, p.r() * 2, 0.05, 0.4 + p.r(), 'rgba(255,255,255,.7)', 0.02); }))(P, l, H, c), { garder: false }) })); T.visible = false; q.add(T); }
    if (sorte === 'pouf') T = eclats(K, q, (D.eclat?.g || FORMES.cube)(), { n: D.eclat?.n || 34, coul: D.eclat?.coul || [c, teinte(c, 0.14), teinte(c, -0.12), BLANC], r, h, s: D.eclat?.s || 0.3, v: 6.5 });
    if (sorte === 'balaye') { T = new THREE.Group(); const N = K.montage(); D.outil((G, f2, X = 0, Y = 0, Z = 0, s = 1, R4 = [0, 0, 0], m) => N.add(G, f2, { p: [X, Y, Z], r: R4, s }, m), 2 * r + 0.7); N.fin(T, { ombre: true }); T.visible = false; q.add(T); }
    if (sorte === 'vague') { T = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r * (1 + i * 0.16), 0.16, 8, 40, PI), mat({ color: [c, '#FFFFFF', teinte(c, 0.2)][i], opacity: 0.8 })); m.visible = false; g.add(m); return m; }); }
    return {
      get angle() { return ang; }, juste(t) { D.juste?.(q, ctx, t); },
      tic(dt, t, s) {
        tp?.(dt, t, s); if (s.tf === undefined) return; const a = s.tf;
        if (T?.tic) T.tic(dt); une(1, () => { D.rate?.(q, ctx); if (['pouf', 'geyser', 'balaye'].includes(sorte)) souffle(sorte === 'pouf' ? 26 : 10); });
        if (sorte === 'avale') { const k = a < 0.85 ? S(borne(a / 0.85) * PI) : 0; T.visible = k > 0.02; T.scale.setScalar(max(0.01, min(1, k * 1.8))); const e = a < 0.8 ? 1 - 0.3 * S(borne(a / 0.8) * PI) : 1 + 0.16 * Math.exp(-(a - 0.8) * 3) * S((a - 0.8) * 15); q.scale.set(1 + (1 - e) * 0.4, e, 1 + (1 - e) * 0.4); if (a > 0.95) une(2, () => { souffle(8); L.surBruit?.('hoquet'); }); }
        else if (sorte === 'trappe') { const k = a < 1.5 ? lisse(a / 0.22) : 1 - lisse((a - 1.5) / 0.4); T.visible = k > 0.01; T.scale.setScalar(max(0.01, k)); }
        else if (sorte === 'ressort') { const k = a < 0.2 ? -0.05 * lisse(a / 0.2) : 1 + 0.45 * Math.exp(-(a - 0.2) * 2.6) * C((a - 0.2) * 13) * lisse((a - 0.2) / 0.08) - (1 - lisse((a - 0.2) / 0.08)), y = 2 * max(-0.03, a > 2.2 ? k * (1 - lisse((a - 2.2) / 0.4)) : k); T.visible = y > 0.03; T.scale.y = max(0.01, y); ds.position.y = h + y; ds.rotation.y = 0; ds.material.side = THREE.DoubleSide; if (a > 0.2) une(2, () => souffle(12)); }
        else if (sorte === 'manege') q.rotation.y = a < 0.85 ? 11 * a * a : 25.13 - 17.18 * Math.exp(-(a - 0.85) * 1.088);
        else if (sorte === 'rembobine') q.rotation.y = -(a < 0.6 ? 16 * a * a : 25.13 - 19.37 * Math.exp(-(a - 0.6) * 0.99));
        else if (sorte === 'bascule') { ang = a < 1.6 ? 1.3 * lisse(a / 0.5) : 1.3 * (1 - lisse((a - 1.6) / 0.7)); piv.rotation.x = -ang; if (a > 0.45) une(2, () => souffle(10, 0.4)); }
        else if (sorte === 'derobe') { const d = sign(x) || 1; q.position.x = d * 18 * a * a; q.rotation.z = -d * 0.12 * min(1, a * 3); q.visible = a < 1; }
        else if (sorte === 'spirale') { const k = a < 1.35 ? lisse(a / 0.18) : 1 - lisse((a - 1.35) / 0.35); T.visible = k > 0.01; T.scale.setScalar(max(0.01, k)); T.rotation.z = a * 9; q.position.y = 0.05 * S(a * 20) * k; if (a > 1.2) une(2, () => souffle(12, h + 1.3)); }
        else if (sorte === 'fond') { const k = lisse(a / 0.55); q.scale.set(1 + 0.22 * k, max(0.05, 1 - 0.95 * k), 1 + 0.22 * k); if (a > 0.4) une(2, () => souffle(14, 0.4)); }
        else if (sorte === 'geyser') { const k = lisse((a - 0.05) / 0.36), e = max(0, a - 1.12), H = 2.95 * k + 9 * e + 13 * e * e; T.visible = k > 0.01 && e < 0.8; T.scale.y = max(0.01, H); T.position.y = h + H / 2; T.rotation.y = a * 3; T.material.opacity = (D.colonne?.op ?? 0.85) * (1 - borne(e / 0.8)); T.material.map.offset.y = -a * 1.5; T.material.map.wrapT = THREE.RepeatWrapping; if (e > 0) une(2, () => souffle(14, h + 3)); }
        else if (sorte === 'pouf') { une(2, () => { T.partir(); q.children.forEach((m) => { if (!m.isInstancedMesh) m.visible = false; }); }); }
        else if (sorte === 'balaye') { const z = zBalai(a, r), fin = lisse((a - 0.8) / 0.3); T.visible = a > 0.05 && fin < 1; T.position.set(0.12 * S(a * 26), h + fin * 2.5, z); T.rotation.x = -0.5 * fin; T.scale.setScalar(max(0.01, min(1, a * 8) * (1 - fin))); if (a > 0.3 && a < 0.72 && R() < dt * 26) L.fumee?.lancer(3, { x, y: h + 0.1, z, r: r * 0.8 }); }
        else if (sorte === 'vague') { q.position.y = -h * 1.15 * lisse((a - 0.2) / 0.45); T.forEach((m, i) => { const k = (a - 0.05 - i * 0.12) / 1.2; m.visible = k > 0 && k < 1; m.position.set(0, 0, lerp(5, -11, k)); m.scale.setScalar(0.7 + 0.9 * S(k * PI)); m.material.opacity = 0.85 * S(borne(k) * PI); }); }
        D.tic?.(q, ctx, a, dt, t);
      },
    };
  };
}
// Quelques flancs et dessus tout prêts
export const cercles = (P, r, c, a = 0.1) => { P.rond(0, 0, r, ['r', teinte(c, 0.06), teinte(c, -0.03)]); P.anneau(0, 0, r * 0.93, voile('#FFFFFF', 0.55), r * 0.035); P.anneau(0, 0, r * 0.6, voile(teinte(c, -0.2), a * 2), r * 0.02); };

// ---------------------------------------------------------------- le lieu
export function piece(cfg) {
  const D = {
    brume: [cfg.brume || cfg.mur?.[1] || '#E8D9B8', 44, 105], lisiere: 0.5, lumiere: { soleil: ['#FFF1D8', 1.65, 2.6], ciel: '#FFFFFF', sol: '#C9B08A', env: [0.22, 0.46], ...cfg.lumiere }, bruits: { faux: `${cfg.id}_faux`, juste: `${cfg.id}_juste` }, depart: DEPART[cfg.socle.faux || 'avale'],
    fond: cfg.fond, sol(P) { cfg.sol(P); cfg.solPlus?.(P); P.rond(0, 0, 19.2, ['r', 'rgba(255,248,225,.2)', [0.55, 'rgba(255,248,225,0)'], 'rgba(40,20,40,.34)']); }, piste: cfg.piste, banc: cfg.banc, ampoule: cfg.ampoule || AMPOULES.pomme(), enseigne: cfg.enseigne || enseigne(),
    entree: (K, L) => (cfg.entree ? cfg.entree(K, L) : porte(K, L, { bruit: 'ecole_porte', ...cfg.porte })),
    batir(K, L) {
      const C0 = cfg.confettis || {}, F0 = cfg.fumeeF || {}; L.gerbe = K.gerbe((C0.g || FORMES.etoile)(), { n: 150, coul: C0.coul || VIFS, s: C0.s ?? 0.2, pes: C0.pes ?? 5, d: C0.d ?? 2.1, air: C0.air ?? 0.7, v: C0.v || [3.2, 7, 2.6], lum: C0.lum, droit: C0.droit }); L.fumee = K.gerbe((F0.g || FORMES.bille)(), { n: 110, coul: F0.coul || ['#FFFFFF', '#F3F0FF', '#E6EAF7'], s: F0.s ?? 0.42, pes: F0.pes ?? -0.6, d: F0.d ?? 1.1, air: F0.air ?? 2.4, v: F0.v || [2.6, 3, 2.2], lum: F0.lum });
      const M = K.montage(), T = [], A = { M, tic: (f) => T.push(f), sur: (x, z, a, y) => poseur(M, x, z, a, y) }; cfg.objets?.(K, L, A); M.fin(K.g, { ombre: true }); return (dt, t, E) => T.forEach((f) => f(dt, t, E));
    },
    support: socle(cfg.socle), fete(L, x, y, z, f) { L.gerbe.lancer(floor(34 * f), { x, y, z, r: 1.2 }); },
    mini(P) { const c = cfg.porte?.c || '#2F7FB8', q = cfg.porte?.cadre || '#F6E7C8'; if (!cfg.entree) { P.rect(-2.6, 0, 5.2, 5.4, q, 0.1); for (const k of [-1, 1]) { P.rect(k > 0 ? 0.03 : -1.95, 0, 1.92, 4.8, ['h', teinte(c, 0.07), teinte(c, -0.07)]); P.rond(k * 0.98, 3.4, 0.56, '#E9EDF5'); P.rond(k * 0.98, 3.4, 0.45, '#AEE0F2'); P.rect(k > 0 ? 0.03 : -1.95, 0, 1.92, 0.6, '#C9D0DE'); } } cfg.mini?.(P); },
  };
  return D;
}
// Des drapeaux simples, pour les cours de langues et les stades
const BANDES = { fr: ['v', '#2A4FB0', '#FFFFFF', '#E23B45'], be: ['v', '#22202A', '#FFD23F', '#E23B45'], it: ['v', '#2E9B57', '#FFFFFF', '#E23B45'], ie: ['v', '#2E9B57', '#FFFFFF', '#F28C38'], nl: ['h', '#D8323F', '#FFFFFF', '#2A4FB0'], de: ['h', '#22202A', '#D8323F', '#FFC93A'], es: ['h', '#D8323F', '#FFC93A', '#FFC93A', '#D8323F'], lu: ['h', '#E23B45', '#FFFFFF', '#5BB8E8'] };
export function drapeau(P, x, y, l, h, id) {
  P.decoupe(x - l / 2, y - h / 2, l, h, () => {
    if (id === 'gb') { P.rect(x - l / 2, y - h / 2, l, h, '#23408F'); for (const [e, f] of [[0.2, '#FFFFFF'], [0.07, '#D8323F']]) for (const k of [-1, 1]) P.trait([[x - l / 2, y - (k * h) / 2], [x + l / 2, y + (k * h) / 2]], f, h * e); for (const [e, f] of [[0.34, '#FFFFFF'], [0.2, '#D8323F']]) { P.rect(x - l / 2, y - (h * e) / 2, l, h * e, f); P.rect(x - (h * e) / 2, y - h / 2, h * e, h, f); } }
    else if (id === 'eu') { P.rect(x - l / 2, y - h / 2, l, h, '#23408F'); for (let i = 0; i < 12; i++) P.rond(x + S((i / 12) * TAU) * h * 0.32, y + C((i / 12) * TAU) * h * 0.32, h * 0.055, '#FFD23F'); }
    else { const [d, ...L] = BANDES[id]; L.forEach((f, i) => (d === 'v' ? P.rect(x - l / 2 + (i * l) / L.length, y - h / 2, l / L.length + 0.02, h, f) : P.rect(x - l / 2, y + h / 2 - ((i + 1) * h) / L.length, l, h / L.length + 0.02, f))); }
  });
}
// Un fond de liège bordé de bois, à garnir d'affichettes
export const liege = (P, f = ['#E9C48C', '#D9AC6C'], bois = '#9A6432') => { P.ombre(-10, 6.1, 6.6, 0.3, 4); P.rect(-15.5, 3.05, 11, 6.2, ['v', teinte(bois, 0.08), teinte(bois, -0.06)], 0.1); P.rect(-15.25, 3.3, 10.5, 5.7, ['v', ...f], 0.05); P.semis(360, (r) => P.rond(-15.2 + r() * 10.4, 3.35 + r() * 5.6, 0.035, r() > 0.5 ? 'rgba(80,40,20,.22)' : 'rgba(255,250,230,.3)')); };
// Ce qu'on voit par la fenêtre, quand le cours n'emmène pas ailleurs
const ciel = (P, l, h, a = '#8FD0F5', b = '#E3F5FF') => { P.rect(-l / 2, 0, l, h, ['v', a, b]); P.nuage(-l * 0.22, h * 0.72, l * 0.3, h * 0.14, '#FFFFFF', '#E4F1FB', 5); P.nuage(l * 0.28, h * 0.86, l * 0.24, h * 0.1, '#FFFFFF', '#E4F1FB', 4); };
export const VUES = {
  cour(P, l, h) { ciel(P, l, h); P.rect(-l / 2, 0, l, h * 0.24, '#C9A98A'); P.colline([[-l / 2, h * 0.26], [0, h * 0.34], [l / 2, h * 0.25]], '#7FBF6A'); P.rect(-l * 0.28, 0, 0.34, h * 0.5, '#8A5A30'); for (const [x, y, r] of [[-0.28, 0.6, 1.05], [-0.4, 0.52, 0.8], [-0.16, 0.52, 0.8]]) P.rond(l * x, h * y, r, ['r', '#8ED174', '#4FA05A']); for (const x of [0.16, 0.4]) P.rect(l * x, h * 0.12, 0.12, h * 0.4, '#E8384F'); P.rect(l * 0.16, h * 0.5, l * 0.24 + 0.12, 0.12, '#E8384F'); P.trait([[l * 0.24, h * 0.5], [l * 0.24, h * 0.22]], '#5A5F78', 0.05); P.trait([[l * 0.33, h * 0.5], [l * 0.33, h * 0.22]], '#5A5F78', 0.05); P.rect(l * 0.22, h * 0.19, l * 0.13, 0.12, '#FFC233', 0.04); P.trait([[-l / 2, h * 0.1], [l / 2, h * 0.1]], 'rgba(255,255,255,.7)', 0.08); },
  toits(P, l, h) { ciel(P, l, h, '#9CCBEE', '#FFF0DA'); const T = ['#C8674A', '#E0A25A', '#B8543F', '#D9C0A0', '#A85A4A', '#E8C98A']; for (let i = 0; i < 6; i++) { const w = l / 6, x = -l / 2 + i * w, H = h * (0.3 + ((i * 37) % 11) / 38); P.rect(x, 0, w + 0.02, H, T[i]); P.poly([[x, H], [x + w * 0.18, H + 0.3], [x + w * 0.3, H + 0.3], [x + w * 0.34, H + 0.65], [x + w * 0.66, H + 0.65], [x + w * 0.7, H + 0.3], [x + w * 0.82, H + 0.3], [x + w, H]], teinte(T[i], -0.05)); for (let j = 0; j < 3; j++) for (const k of [0.2, 0.6]) P.rect(x + w * k, H - 0.7 - j * 0.85, w * 0.2, 0.5, (i + j) % 3 ? '#FFF3C8' : '#7FA9C9', 0.03); } },
};
// Une salle de classe : le mur, la frise, la plinthe, deux grandes fenêtres, le tableau à droite et le panneau du cours à gauche
export function classe(cfg) {
  const [a, b] = cfg.mur, bas = cfg.bas || teinte(b, -0.16), lis = cfg.lisere || BLANC;
  return piece({ sol: SOLS.parquet(), banc: BANCS.crayons(), ...cfg, fond(P) {
    P.rect(-38, 0, 76, 18, ['v', teinte(a, 0.05), a, b]); cfg.motif?.(P);
    // le plafond, ses dalles et ses lampes suspendues
    P.rect(-38, 13, 76, 5, ['v', '#FFFFFF', teinte(a, 0.1)]); for (let x = -38; x < 38; x += 2.4) P.rect(x, 13, 0.05, 5, 'rgba(60,50,80,.12)'); for (const y of [14.4, 15.8]) P.rect(-38, y, 76, 0.05, 'rgba(60,50,80,.12)'); P.rect(-38, 12.8, 76, 0.28, ['v', lis, teinte(lis, -0.14)]);
    for (const x of [-27, -16.5, -5.6, 5.6, 16.5, 27]) { P.rect(x - 0.03, 11.6, 0.06, 1.4, '#6A6F88'); P.halo(x, 11.1, 3.4, '#FFF4C8', 0.5, 2.2); P.rect(x - 1.7, 11.32, 3.4, 0.3, ['v', '#FFFFFF', '#C9CFDD'], 0.12); P.rect(x - 1.6, 11.22, 3.2, 0.14, '#FFFBE6', 0.06); }
    if (cfg.frise) { P.rect(-38, 9.55, 76, 1.12, voile('#FFFFFF', 0.35)); P.rect(-38, 9.5, 76, 0.07, lis); P.rect(-38, 10.66, 76, 0.07, lis); for (let i = 0; i < 51; i++) P.tourne(-37.5 + i * 1.5, 10.11, 0, () => cfg.frise(P, i)); }
    // la boiserie du bas
    P.rect(-38, 0, 76, 2.3, ['v', teinte(bas, 0.06), bas, teinte(bas, -0.08)]); for (let x = -37.6; x < 38; x += 1.55) { P.bord(x, 0.55, 1.2, 1.45, voile('#FFFFFF', 0.22), 0.05, 0.06); P.bord(x + 0.04, 0.51, 1.2, 1.45, 'rgba(20,10,30,.12)', 0.05, 0.06); } P.rect(-38, 2.24, 76, 0.2, ['v', lis, teinte(lis, -0.16)]); P.rect(-38, 0, 76, 0.36, teinte(bas, -0.14));
    for (const k of [-1, 1]) if (cfg.fenetre) fenetre(P, k * 21.4, 3.1, 7.4, 5.9, cfg.fenetre, { rideau: cfg.rideau });
    cfg.murs?.(P); if (cfg.panneau) cfg.panneau(P); if (cfg.tableau) tableau(P, 10, 3.35, 10.6, 5.6, cfg.tableau);
    for (const k of [-1, 1]) { const x = k * 30.5; for (let j = 0; j < 4; j++) rayon(P, x - 3, 2.6 + j * 1.55, 6, 1.35); P.bord(x - 3.15, 2.45, 6.3, 6.4, '#8A5228', 0.2, 0.05); }
    P.rect(-38, 0, 76, 13, ['v', 'rgba(255,240,200,0)', [0.6, 'rgba(255,240,200,.06)'], 'rgba(40,20,50,.22)']); P.grain(0.035);
  } });
}
export { THREE, geo, fuseau, relief, etoile, coeur, lisse, PI, TAU, S, C, R, abs, max, min, floor, sign, borne, lerp, TITRE, TEXTE, CRAIE, teinte, voile, pastille, tour, Montage, eclats, cuire, CLAIR, charniere, chevrons, parfois, plante };
// Un petit papier de texte, épinglé : des lignes [texte, encre, hauteur]
export const billet = (P, x, y, w, h, f, rot, lignes) => affichette(P, x, y, w, h, { rot, f, dessin(q) { const n = lignes.length, e = min(0.56, (h - 0.45) / n); lignes.forEach(([t, c = MARINE, k = 0.3], i) => mot(q, t, 0, ((n - 1) / 2 - i) * e, k, c, { large: w - 0.4 })); } });
