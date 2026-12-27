// Pack « Biologie » : la double hélice, le microscope, le squelette de poche, les petits pois de Mendel et une cellule.
import { THREE, geo, fuseau, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, prise, souliers, besicles, enMainG, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, libre, HAUT } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('bi_helice', 'robe=p4 taille=t3 corpulence=athletique coupe=court cheveux=gris regard=amande iris=vert pilosite=courte sourcils=epais habit=labo bas=cargo pieds=chelsea yeux=ecaille main=adn', {
  f: 145, v: 'eiao', vit: 1, repos: REPOS.calme(1.1), pense: PENSE.ciel('g'), repondu: ATTEND.fier(), joie: JOIE.tourne('eclat'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const a = s * 5; p.g = va(p.g, enLair(x, 0.4 + 0.25 * S(a), 1.35), e); p.d = va(p.d, enLair(x, 0.4 - 0.25 * S(a), 1.35), e); p.px = 0.12 * S(a) * e; p.tz = -0.1 * S(a) * e; p.ry = 0.35 * C(a) * e; p.yeux = 'joie'; p.bouche = 'rire'; chaque(x, s, 0.6, () => { x.dire('pop'); x.emettre('eclat', 1, { y: x.hauteur }); }); }), // la danse de la double hélice
});
D.gens('bi_chloe', 'robe=p2 taille=t1 corpulence=moyenne coupe=bol cheveux=vert regard=grands iris=vert signe=rousseur habit=tshirtraye bas=salocourte pieds=bottesjaunes tete=fleurs main=loupe aura=feuilles', {
  f: 325, v: 'oieo', vit: 1.1, repos: REPOS.curieux(1.2), pense: PENSE.marche(1.2, 0.3), repondu: ATTEND.siffle('g'), joie: JOIE.saute('petale', 5.2), peine: PEINE.larmes(), bis: TIC.coeur(), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.12, 1.05, 0.62, -0.8), e); p.pz = 0.16 * e; p.dx = 0.1 * S(s * 1.7) * e; p.gx = 0.7 * S(s * 1.7); p.gy = -0.7; p.o = 1.3; p.yeux = k > 0.72 ? 'coeur' : 'ouvert'; p.bouche = k > 0.72 ? 'rire' : 'oh'; x.une('h', k > 0.15, () => x.dire('hum')); x.une('t', k > 0.72, () => { x.dire('oh'); x.emettre('petale', 3, { y: 0.5 }); }); }), // oh, un cloporte !
});
D.gens('bi_oscar', 'robe=p1 taille=t2 corpulence=menue coupe=undercut cheveux=noir regard=tombants iris=gris fard=gothique sourcils=fins habit=os bas=noir pieds=rangers cou=chaine main=squelettemini', {
  f: 155, v: 'aouo', vit: 0.95, repos: REPOS.zen(), pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.danse(4.6, 'coeur'), peine: PEINE.dos(), bis: TIC.hausse(), salut: SALUT.doigts('g'),
  tic: geste(2.8, (e, p, x, k, s) => { const q = S(s * 11); p.d = va(p.d, devant(x, 0.24, 0.92 + 0.06 * q, 0.6, -0.6), e); p.gx = 0.7; p.gy = -0.1; p.tz = -0.1 * e; p.bouche = S(s * 9) > 0 ? 'parle' : 'repos'; p.yeux = 'mi'; p.g = va(p.g, devant(x, 0.4, 0.7, 0.4, -0.9), e); chaque(x, s, 0.24, () => x.dire('castagnette')); }), // il fait parler son squelette
});
// ================= Gregor Mendel : la robe de moine, les petites lunettes, le panier de pois lisses et ridés =================
D.fiche('bi_mendel', (v) => ({
  peau: '#F1C9AE', corpulence: 'ronde', taille: 2.7, coupe: 'court', cheveux: '#5A463A', regard: 'ronds', iris: 'bleu', sourcils: 'naturels', nez: 'rond', bouche: { l: 0.32, style: 'sourire' }, joues: '#E98F7A',
  vetements: [['tunique', { c: v.c, c2: eclat(v.c, 1.3), manche: 0.94, long: 0.78 }]],
  plus(p) {
    souliers(p, { c: '#2A2430', sem: '#171219' }); besicles(p, '#B9A46A', { metal: true, ep: 0.1, k: 1.15 }); const y = p.C.H; p.corps.add(p.piece(geo.boule(20), v.c, { p: [0, y * 0.86, -p.C.z(0, y * 0.86) - 0.02], s: [0.3, 0.17, 0.14] }, 'tissu')); const cx = p.groupe(p.corps, 0, y * 0.6, p.C.z(0, y * 0.6) + 0.055); cx.add(p.piece(geo.boite(0.2), '#E0B04A', { s: [0.022, 0.13, 0.016] }, 'metal'), p.piece(geo.boite(0.2), '#E0B04A', { p: [0, 0.02, 0], s: [0.08, 0.022, 0.016] }, 'metal'));
    const g = prise(p, 0.02, 0.24, 0.07); g.rotation.z = -0.35; const M = '#5FB04A'; g.add(p.piece(geo.boule(24), M, { p: [0, 0, -0.012], s: [0.075, 0.24, 0.05] }, 'feuille'), p.piece(geo.boule(24), eclat(M, 1.25), { p: [0, 0, 0.012], s: [0.055, 0.21, 0.04] }, 'feuille'), p.piece(fuseau([[0, 0.23, 0], [0.02, 0.29, 0], [0.06, 0.31, 0]], 0.012, 0.008, { seg: 8, cotes: 6 }), M)); // la gousse
    const pois = tour(5, (u, i) => { const m = p.piece(i % 4 === 3 ? new THREE.IcosahedronGeometry(1, 1) : geo.boule(16), i % 4 === 3 ? '#F2CE4A' : '#8FD05A', { p: [0, -0.15 + i * 0.075, 0.045], s: 0.043 }, 'vernis'); g.add(m); return m; }); // trois pour un : trois verts, un jaune
    suivre(p, 'ai', (k, t) => pois.forEach((m, i) => { m.position.z = 0.045 + 0.09 * max(0, k) * bat(t * 6 + i * 0.7); }));
  },
}), 'Bure noire #35323E | Bure brune #6A4A38 | Bure grise #7E828E', {
  f: 150, v: 'eoie', vit: 0.95, repos: REPOS.timide(), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.applaudit('graine'), peine: PEINE.epaules(), bis: TIC.lunettes('g'), salut: SALUT.main('g', 2.1),
  tic: geste(3.4, (e, p, x, k, s) => { const n = Math.min(3, floor(k * 4.6)); p.ai = 1.1 * e; p.d = va(p.d, devant(x, 0.18, 0.78, 0.6, -0.7), e); p.g = va(p.g, devant(x, 0.02, 0.86 - 0.05 * n + 0.04 * bat(s * 8), 0.7, -0.9), e); p.gy = -0.6; p.gx = 0.4; p.tx = 0.12 * e; p.yeux = n > 2 ? 'joie' : 'ouvert'; p.bouche = n > 2 ? 'rire' : S(s * 10) > 0 ? 'parle' : 'repos'; chaque(x, s, 0.68, (i) => x.dire(i < 3 ? 'tapote' : 'content'), 0.3); }), // lisse, lisse, lisse… ridé !
});
// ================= Cellula : une membrane qui tremble, un noyau à la mèche rebelle, des mitochondries qui nagent =================
D.chose('bi_cellule', (v) => ({
  fond: v.c, matiere: 'mouille', tete: { A: 0.66, H: 1.02, D: 0.88, m: 2.1, n: 2 }, yeux: [[0.21, 0.5, 0.1, 0.142]], paupiere: eclat(v.c, 0.82), bouche: { y: 0.32, l: 0.42 }, joues: { x: 0.36, y: 0.36, l: 0.16, c: '#FF8FB0' }, bras: { y: 0.36, c: v.c, main: eclat(v.c, 0.88) }, pattes: { c: eclat(v.c, 0.88) },
  peindreT(t) { t.ovale(0, 0.44, 0.44, 0.33, eclat(v.c, 1.16)); for (const [x, y] of [[-0.5, 0.74], [0.48, 0.2], [-0.42, 0.16], [0.2, 0.92]]) for (let i = 0; i < 4; i++) t.ovale(x + 0.04 * C(i * 1.7), y + 0.035 * S(i * 2.3), 0.012, 0.012, eclat(v.c, 0.62)); },
  batir(p) {
    const H = p.T.H, E = '#8FD6FF'; p.tete.add(p.piece(geo.boule(40), eclat(v.c, 1.12), { p: [0, H * 0.5, 0], s: [0.8, 0.66, 0.72], ombre: false }, 'verre')); // la membrane
    const n = p.groupe(p.tete, -0.02, H * 0.94, 0.12); n.add(p.piece(geo.boule(24), v.noyau, { s: [0.21, 0.19, 0.19] }, 'vernis'), p.piece(geo.boule(14), eclat(v.noyau, 0.72), { p: [0.05, 0.05, 0.13], s: 0.075 }, 'vernis')); p.ballant(n, { force: 0.5 });
    const N = tour(4, (u, i) => { const g = p.groupe(p.tete), c = ['#F2784A', '#FFC233', '#F2784A', E][i]; g.add(p.piece(geo.capsule(0.05, 0.09), c, {}, 'vernis'), ...tour(3, (q) => p.piece(geo.tore(0.2, PI), eclat(c, 0.75), { p: [0, -0.05 + q * 0.15, 0.036], r: [0, 0, q % 0.6 ? PI : 0], s: [0.03, 0.02, 0.03], ombre: false }))); return g; });
    const cils = tour(16, (u) => { const a = u * TAU, g = p.groupe(p.tete, 0.8 * C(a), H * 0.5 + 0.66 * S(a), 0); g.rotation.z = a - PI / 2; g.add(p.piece(geo.capsule(0.014, 0.07), eclat(v.c, 0.85), { p: [0, 0.04, 0] })); return g; });
    let q = 0; suivre(p, 'ai', (k, t, dt) => { q += dt * (0.4 + 2.4 * max(0, k)); N.forEach((g, i) => { const a = q + i * 1.62; g.position.set(0.55 * C(a), H * (0.5 + 0.33 * S(a * 1.3 + i)), 0.42 * S(a) + 0.12); g.rotation.set(0, 0.4 * S(q + i), a * 0.7 + i); }); cils.forEach((g, i) => { g.rotation.z = (i / 16) * TAU - PI / 2 + 0.35 * S(t * 4 - i * 0.8); }); });
  },
}), 'Rose #FF9EC4 noyau=#8E4FD0 | Verte #A6E08A noyau=#2E8F6A | Bleue #9ED0FF noyau=#F2784A', {
  f: 340, v: 'oiou', vit: 1.1, vib: 0.03, repos: MR.respire(1.7, 0.045), pense: MP.menton(), repondu: MA.danse(4), peine: MT.fond(), salut: MS.main(),
  joie: (t, p, x) => { const T = t % 2.6, k = Math.min(1, T / 1), d = T < 1.3 ? S(k * PI) : 0; p.e = 1 - 0.14 * d; p.dx = 0.05 * S(t * 22) * d; p.dy = T > 1.3 ? 0.35 * bat((T - 1.3) * 5) : 0; deux(p, T > 1.3 ? HAUT : [1.4, 0, 0, 1.2]); p.yeux = T > 1.3 ? 'joie' : 'ferme'; p.bouche = T > 1.3 ? 'rire' : 'grimace'; p.ai = 1.2; const n = floor(t / 2.6); x.une('g' + n, T > 0.1, () => x.dire('gargouille')); x.une('p' + n, T > 1.3, () => { x.dire('pop'); x.dire('cri', 'content'); jailli(x, 'bulle', 8); }); }, // elle essaie de se diviser… et y renonce en sautant
  tic: manie(2.6, (e, p, x, k, s) => { p.e = 1 + 0.07 * S(s * 9) * e; p.rz = 0.07 * S(s * 7) * e; p.ai = 1.3 * e; deux(p, [0.9 + 0.3 * S(s * 9), 0.2, 0.1, 1.05]); p.yeux = 'joie'; p.bouche = 'rire'; x.une('g', k > 0.12, () => x.dire('rire')); chaque(x, s, 0.5, () => { x.dire('glou'); x.emettre('bulle', 1, { y: x.hauteur }); }); }), // ça chatouille, les mitochondries
  bis: manie(2.2, (e, p, x, k) => { p.d = va(p.d, [2.25, -1.6, 0.5, 1.2], e); p.gy = 0.9; p.tx = -0.08 * e; p.yeux = 'mi'; p.ai = 0.3; x.une('n', k > 0.3, () => x.dire('bisou')); x.une('c', k > 0.55, () => x.emettre('coeur', 2, { y: x.hauteur })); }), // elle recoiffe son noyau
});
void besicles; void enMainG; void libre;
