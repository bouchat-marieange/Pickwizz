// Pack « Maths » : la racine carrée, le compas géant, la calculatrice, Sophie Germain et un dé qui n'a jamais de chance.
import { geo, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, prise, panneau, escarpins, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, HAUT, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor, abs } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('ma_racine', 'robe=p6 taille=t3 corpulence=moyenne coupe=carre cheveux=noir regard=amande iris=brun sourcils=epais fard=levres habit=carreaux bas=pinces pieds=derby yeux=ecaille main=equerre', {
  f: 215, v: 'aeia', vit: 1.1, repos: REPOS.raide(), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.poing('g', 'etoile'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.main('g', 1.6),
  tic: geste(3, (e, p, x, k, s) => { const P = [[0.75, 0.62], [0.62, 0.45], [0.42, 1.2], [-0.05, 1.2]], n = Math.min(2.999, k * 3.4), i = floor(n), f = n - i, a = P[i], b = P[i + 1]; p.g = va(p.g, devant(x, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.55, -0.4), e); p.gx = -0.6 + 0.4 * f; p.gy = 0.3; p.yeux = k > 0.8 ? 'joie' : 'ouvert'; x.une('t', k > 0.12, () => x.dire('tapote')); x.une('s', k > 0.36, () => x.dire('pschit')); x.une('c', k > 0.84, () => { x.dire('clic'); x.emettre('etoile', 3, { x: -0.3, y: x.hauteur }); }); void s; }), // elle trace une racine dans l'air
});
D.gens('ma_theo', 'robe=p8 taille=t2 corpulence=menue coupe=raie cheveux=noir regard=ronds iris=noir pilosite=moustache habit=polo bas=beige pieds=mocassins yeux=sansmonture main=compas', {
  f: 170, v: 'eoie', vit: 1.05, repos: REPOS.curieux(0.9), pense: PENSE.tempe('g'), repondu: ATTEND.fier(), joie: JOIE.tourne('eclat', 3), peine: PEINE.epaules(), bis: TIC.ecrit('g', 2.4), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { p.ry = TAU * Math.min(1, max(0, (k - 0.2) / 0.55)) ; p.d = va(p.d, devant(x, 0.5, 0.3, 0.6, -0.3), e); p.g = va(p.g, [1.2, 0.2, 0, 1], e); p.pz = 0.12 * e; p.yeux = 'mi'; p.gy = -0.8; x.une('r', k > 0.2, () => x.dire('couic')); x.une('v', k > 0.78, () => x.dire('clic')); void s; }), // un cercle parfait, dont il est le centre
});
D.gens('ma_addie', 'robe=p2 taille=t0 corpulence=moyenne coupe=macarons cheveux=rose regard=grands iris=bleu habit=losanges bas=tutu pieds=toile yeux=papillon main=calculatrice', {
  f: 360, v: 'ieio', vit: 1.3, repos: REPOS.presse(3.6), pense: PENSE.marche(1.5, 0.28), repondu: ATTEND.danse(5), joie: JOIE.saute('etoile', 5.8), peine: PEINE.larmes(), tic: TIC.tape('g', 2.6), bis: TIC.compte('g'), salut: SALUT.main('g', 1.5),
});
// ================= Sophie Germain : la robe taille haute, les boucles, et la plaque où le sable dessine des figures =================
D.fiche('ma_germain', (v) => ({
  peau: '#F6D3BC', corpulence: 'menue', taille: 2.5, coupe: 'chignon', cheveux: v.poil || '#5A3A28', regard: 'grands', iris: 'brun', cils: 'naturels', sourcils: 'fins', nez: 'petit', levres: '#C96A66', bouche: { l: 0.26, style: 'sourire' },
  vetements: [['robe', { c: v.c, c2: v.c2 || '#FFFFFF', long: 0.74, evase: 0.16, plis: 11 }]], porte: { cou: 'rasdecou' },
  plus(p) {
    escarpins(p, v.c2 || '#FFFFFF'); const g = prise(p, 0.02, 0.16, 0.08); g.rotation.set(-0.5, -0.1, 0); let ph = 0, n = 1; const N = [[1, 2], [2, 3], [3, 4], [1, 4], [2, 5]];
    const mo = (a, b, x, y) => C(a * PI * x) * C(b * PI * y) - C(b * PI * x) * C(a * PI * y), grains = tour(p.fin < 1 ? 24 : 60, (u, i) => { const m = p.piece(geo.boule(6), '#FFF1C8', { s: 0.0105, ombre: false }); m.userData.libre = true; m.userData.q = [((i * 0.618) % 1) * 2 - 1, ((i * 0.414 + 0.13) % 1) * 2 - 1]; g.add(m); return m; });
    panneau(p, g, 0.42, 0.42, (q, W, Q) => { q.fillStyle = '#3E4A66'; q.fillRect(0, 0, W, Q); }, { cadre: '#C9973E', ep: 0.02, bord: 0.012, mat: 'metal' }); g.add(p.piece(geo.cyl(1, 1, 10), '#8A5A34', { p: [0, -0.02, -0.08], r: [PI / 2, 0, 0], s: [0.02, 0.15, 0.02] }));
    p.anime((t, dt, q) => { ph += dt * (0.1 + 0.3 * max(0, q.ai || 0)); if (ph > 1) { ph = 0; n = (n + 1) % N.length; } const [a, b] = N[n]; for (const m of grains) { const P = m.userData.q; for (let j = 0; j < 2; j++) { const f = mo(a, b, P[0], P[1]), h = 0.02, dx = (mo(a, b, P[0] + h, P[1]) - f) / h, dy = (mo(a, b, P[0], P[1] + h) - f) / h, l = dx * dx + dy * dy + 0.6, pas = Math.min(1, dt * 16) * f / l; P[0] = max(-1, Math.min(1, P[0] - dx * pas)); P[1] = max(-1, Math.min(1, P[1] - dy * pas)); } m.position.set(P[0] * 0.195, P[1] * 0.195, 0.022 + 0.004 * abs(S(t * 40 + P[0] * 9)) * max(0.1, q.ai || 0)); } }); // les grains glissent vers les lignes qui ne vibrent pas
  },
}), 'Bleu pâle #A9C6E8 | Rose thé #EDB8B0 c2=#FFF4E0 | Vert d’eau #A9D6BE poil=#2E2420', {
  f: 270, v: 'ieoe', vit: 1, repos: REPOS.timide(), pense: PENSE.menton('g'), repondu: ATTEND.fier(), joie: JOIE.applaudit('eclat'), peine: PEINE.larmes(), bis: TIC.ecrit('g', 2.6), salut: SALUT.reverence('g'),
  tic: geste(3.2, (e, p, x, k, s) => { p.ai = 2.2 * e; p.d = va(p.d, devant(x, 0.16, 0.7, 0.6, -0.8), e); p.g = va(p.g, devant(x, 0.1 + 0.12 * S(s * 7), 0.76, 0.72, -0.9), e); p.tx = 0.15 * e; p.gy = -0.8; p.gx = 0.4; p.yeux = k > 0.75 ? 'joie' : 'ouvert'; p.bouche = k > 0.7 ? 'rire' : 'oh'; x.une('v', k > 0.14, () => x.dire('gong')); x.une('w', k > 0.72, () => x.dire('wahou')); }), // elle fait chanter la plaque
});
// ================= Dédé : six faces, vingt et un points, et une peur bleue de tomber sur le un =================
D.chose('ma_de', (v) => ({
  fond: v.c, tete: { A: 0.6, H: 1.08, D: 1, m: 7, n: 7 }, yeux: [[0.22, 0.5, 0.1, 0.14]], paupiere: eclat(v.c, 0.86), bouche: { y: 0.32, l: 0.42 }, joues: { x: 0.37, y: 0.35, l: 0.16, c: '#FF9A86' }, bras: { c: v.c, main: v.p }, pattes: { c: v.p },
  peindreT(t) { for (const [x, y] of [[-0.4, 0.88], [0.4, 0.88], [-0.4, 0.13], [0.4, 0.13]]) t.ovale(x, y, 0.085, 0.085, v.p); },
  batir(p) {
    const H = p.T.H, q = (x, y, z, r) => p.tete.add(p.piece(geo.boule(16), v.p, { p: [x, y, z], r, s: [0.092, 0.018, 0.092] }, 'vernis')); for (const [x, z] of [[-0.27, 0.27], [0, 0], [0.27, -0.27]]) q(x, H - 0.003, z, [0, 0, 0]);
    for (const [y, z] of [[0.28, 0.24], [0.8, -0.24]]) q(0.595, y, z, [0, 0, PI / 2]); for (const y of [0.24, 0.54, 0.84]) for (const z of [-0.25, 0.25]) q(-0.595, y, z, [0, 0, PI / 2]); q(0, H / 2, -0.595, [PI / 2, 0, 0]);
    const l = p.groupe(p.tete, 0.3, H + 0.13, 0.05); [0, 1, 2, 3].forEach((i) => l.add(p.piece(geo.boule(12), '#4FB36A', { p: [0.052 * C((i * TAU) / 4 + 0.78), 0.052 * S((i * TAU) / 4 + 0.78), 0], s: [0.052, 0.052, 0.018] }, 'feuille'))); l.add(p.piece(geo.cyl(1, 1, 8), '#4FB36A', { p: [0, -0.09, 0], s: [0.011, 0.13, 0.011] })); p.ballant(l, { force: 0.8 }); // un trèfle, au cas où
  },
}), 'Ivoire #FFFAF0 p=#22223B | Rouge casino #E8384F p=#FFFFFF | Violet #6C3FC5 p=#FFC233', {
  f: 225, v: 'eouo', vit: 1.2, repos: MR.trottine(4), pense: MP.tremble(), repondu: MA.danse(4.6), peine: MT.tombe('clac'), salut: MS.saut('clac'),
  joie: (t, p, x) => { const T = t % 2.4, k = Math.min(1, T / 1.1), s = k * k * (3 - 2 * k); p.rz = -TAU * s; p.dy = 0.75 * S(k * PI); p.px = 0; p.yeux = T > 1.1 ? 'etoile' : 'joie'; p.bouche = 'rire'; if (T > 1.1) { p.dy = 0.1 * bat(T * 7); deux(p, HAUT); } else deux(p, [1, 0, 0, 1]); const n = floor(t / 2.4); x.une('l' + n, true, () => x.dire('clac')); x.une('r' + n, T > 1.1, () => { x.dire('cri', 'content'); jailli(x, 'etoile', 6); }); }, // il se lance lui-même : six !
  tic: manie(2.8, (e, p, x, k, s) => { p.dx = 0.05 * S(s * 26) * e * (k < 0.6 ? 1 : 0); p.rz = 0.1 * S(s * 22) * e * (k < 0.6 ? 1 : 0); p.d = va(p.d, surSoi(x, 0.14, 0.22, 0.1, -1), e); p.g = va(p.g, surSoi(x, 0.14, 0.22, 0.1, -1), e); p.yeux = k < 0.6 ? 'ferme' : k < 0.8 ? 'mi' : 'joie'; p.bouche = k < 0.6 ? 'grimace' : 'rire'; chaque(x, s, 0.18, () => k < 0.6 && x.dire('tapote')); x.une('o', k > 0.78, () => x.dire('content')); }), // pas le un, pas le un…
});
void TON;
