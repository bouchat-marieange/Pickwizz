// Pack « Espagnol » : l'éventail, le subjonctif, « vamos », Cervantès et une tasse de chocolat pleine de churros.
import { geo, relief, etoile, eclat, va, bat, saut, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, vise, devant, hanche, chaque, souliers, basques, cylindre, droit, mainG, MR, MP, MA, MJ, MT, MS, manie, deux, suivre, vapeur, jailli, HAUT, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('es_ramona', 'robe=p4 taille=t2 corpulence=sablier coupe=danseuse cheveux=noir regard=felins iris=noir fard=levres cils=longs sourcils=arques habit=flamenca bas=volants pieds=talons main=eventailrouge', {
  f: 270, v: 'oaeo', vit: 1.2, g: 'hanche', repos: REPOS.digne(), pense: PENSE.tempe('g'), repondu: ATTEND.fier(), joie: JOIE.danse(5.4, 'coeur'), peine: PEINE.colere(), bis: TIC.cheveux('g'), salut: SALUT.bisou('g'),
  tic: geste(3.2, (e, p, x, k, s) => { const v = bat(s * 9); p.g = va(p.g, [2.5, 0.2 + 0.2 * S(s * 3), 0.1, 1.15], e); p.d = va(p.d, va(hanche(x), devant(x, 0.2, 0.9, 0.5, -0.9), bat(s * 1.5)), e); p.jd = [0.08, 0, 0.35 * v * e, 1]; p.jg = [0.08, 0, 0.35 * (1 - v) * e, 1]; p.ry = 0.5 * S(k * TAU) * e; p.tx = -0.12 * e; p.yeux = 'mi'; p.bouche = 'repos'; chaque(x, s, 0.36, () => x.dire('castagnette')); x.une('o', k > 0.76, () => x.dire('cri', 'content')); }), // talons, talons, et le menton haut
});
D.gens('es_diego', 'robe=p3 taille=t3 corpulence=menue coupe=milieu cheveux=brunfonce regard=endormis iris=brun sourcils=epais pilosite=moustache habit=chemisejean bas=beige pieds=mocassins main=castagnettes', {
  f: 160, v: 'eoea', vit: 0.95, repos: REPOS.zen(), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('note'), peine: PEINE.epaules(), tic: TIC.etire(3), bis: TIC.objet('castagnette', 'note'), salut: SALUT.main('g', 2.2),
});
D.gens('es_lola', 'robe=p5 taille=t1 corpulence=athletique coupe=queue cheveux=brunfonce regard=ronds iris=vert signe=grain habit=survetement pieds=baskets cou=echarpesport main=ballonfoot equipe=orange motif=eclair', {
  f: 310, v: 'aoia', vit: 1.45, repos: REPOS.presse(5), pense: PENSE.marche(1.6, 0.34), repondu: ATTEND.danse(6), joie: JOIE.saute('confetti', 6.4), peine: PEINE.front('g', 'grommelle'), bis: TIC.montre('g'), salut: SALUT.main('g', 1.6),
  tic: geste(2.6, (e, p, x, k, s) => { const q = floor(s * 3) % 2; p.g = va(p.g, q ? [2.2, 0.3, 0.7, 1.15] : devant(x, 0.4, 0.8, 0.5, -0.8), e); p.px = 0.1 * (q ? 1 : -1) * e; p.dy = 0.09 * bat(s * 9) * e; p.pz = 0.1 * e; p.yeux = 'joie'; p.bouche = q ? 'rire' : 'oh'; x.une('v', k > 0.12, () => x.dire('cri', 'appel')); chaque(x, s, 0.35, () => x.dire('tapote')); }), // vamos, vamos !
});
// ================= Miguel de Cervantès : la fraise, la barbiche, la plume, et un moulin qui lui fait de l'œil =================
D.fiche('es_cervantes', (v) => ({
  peau: '#E9BD9C', corpulence: 'menue', taille: 3, coupe: 'degarni', cheveux: '#8A6A4E', pilosite: 'bouc', poil: '#9A7A5E', regard: 'amande', iris: 'brun', sourcils: 'fins', nez: 'long', bouche: { l: 0.28 }, rides: true, jambes: '#3A3540',
  vetements: [['culotte', { c: eclat(v.c, 0.8), c2: v.or || '#D9A84A' }], ['tunique', { c: v.c, c2: v.or || '#D9A84A', manche: 0.94, long: 0.16 }]], porte: { main: 'plumeencrier', cou: 'fraise' },
  plus(p) {
    souliers(p, { c: '#2A2024', sem: '#17121A' }); const m = droit(p, mainG(p, 0, 0, 0.03)); m.scale.x = -1; cylindre(p, m, '#D9C08E', 0, 0.1, 0, 0.055, 0.2, { k: 1.25 }, 'toile'); m.add(p.piece(geo.cone(16), '#B5543E', { p: [0, 0.255, 0], s: [0.075, 0.12, 0.075] }, 'vernis'));
    const a = p.groupe(m, 0, 0.21, 0.075); for (let i = 0; i < 4; i++) a.add(p.piece(geo.boite(0.1), i % 2 ? '#FFFFFF' : '#F4DFA8', { p: [0.085 * C((i * PI) / 2), 0.085 * S((i * PI) / 2), 0], r: [0, 0, (i * PI) / 2], s: [0.15, 0.045, 0.01] })); p.anime((t, dt, q) => { a.rotation.z -= dt * (0.8 + 6 * max(0, q.ai)); }); // le géant, en petit
  },
}), 'Velours noir #3A3540 | Rouge de Castille #8E2F3A | Bleu d’Alcalá #2F4A72 or=#E8C46A', {
  f: 145, w: 'sawtooth', v: 'oieo', vit: 1.05, g: 'montre', repos: REPOS.curieux(1), pense: PENSE.ciel('d'), repondu: ATTEND.bras(), joie: JOIE.brandit('etoile', 'galop'), peine: PEINE.epaules(), bis: TIC.barbe('g'), salut: SALUT.reverence('g'),
  tic: geste(3, (e, p, x, k, s) => { const c = k > 0.4; p.d = va(p.d, c ? devant(x, 0.2, 0.9, 0.9, -0.2) : devant(x, 0.4, 0.7, 0.2, -0.9), e); p.g = va(p.g, [1.5, 0.2, 0.2, 1.1], e); p.ai = 1.5 * e; p.yeux = c ? 'fache' : 'ouvert'; p.o = c ? 1 : 1.25; p.bouche = c ? 'rire' : 'oh'; p.pz = c ? 0.2 * e : -0.1 * e; p.dz = c ? 0.14 * e : 0; p.jd = [0.1, 0, 0.3 * bat(s * 9) * e, 1]; x.une('g', k > 0.1, () => x.dire('oh')); x.une('c', c, () => { x.dire('galop'); x.dire('cri', 'surpris'); }); }), // un géant ! À la charge !
});
// ================= Don Churro : une tasse en céramique, du chocolat chaud, quatre churros qui dansent =================
D.chose('es_churro', (v) => ({
  fond: v.c, tete: { A: 0.58, H: 0.88, D: 1, m: 8, n: 2, k: 0.1 }, yeux: [[0.22, 0.52, 0.1, 0.142]], paupiere: eclat(v.c, 0.85), bouche: { y: 0.33, l: 0.42, style: 'ravi' }, joues: { x: 0.37, y: 0.37, l: 0.16, c: '#F79A7E' }, bras: { y: 0.36, c: v.c, main: '#D9924A' }, pattes: { c: '#8A4E2A' },
  peindreT(t) { const a = v.bleu || '#2F6EC8', b = v.or || '#F2B33A'; t.bande(0.0, 0.04, a).bande(0.055, 0.075, b).bande(0.76, 0.8, a).bande(0.72, 0.735, b); for (let i = 0; i < 12; i++) { const d = ((i + 0.5) / 12) * 2 - 1; t.trait([[d - 0.05, 0.13], [d, 0.19], [d + 0.05, 0.13], [d, 0.09], [d - 0.05, 0.13]], 0.016, a, { tour: true, rond: false }); t.trait([[d - 0.001, 0.139], [d + 0.001, 0.139]], 0.036, b, { tour: true }); } },
  batir(p) {
    const H = p.T.H; p.tete.add(p.piece(geo.tore(0.09), v.bleu || '#2F6EC8', { p: [0, H - 0.02, 0], r: [PI / 2, 0, 0], s: [0.585, 0.585, 0.5] }, 'vernis'), p.piece(geo.boule(30), '#5A2E1C', { p: [0, H - 0.035, 0], s: [0.55, 0.05, 0.55] }, 'mouille'));
    p.tete.add(p.piece(geo.tore(0.22, PI, 26), v.c, { p: [-0.56, 0.42, -0.2], r: [0, 0.5, PI / 2], s: [0.22, 0.2, 0.24] }, 'vernis'));
    const E = tour(4, (u, i) => { const g = p.groupe(p.tete, [-0.3, -0.08, 0.16, 0.34][i], H - 0.06, [0.02, -0.2, 0.1, -0.12][i]), c = p.groupe(g); g.rotation.set(-0.1 + 0.1 * (i % 2), 0, [0.3, 0.1, -0.08, -0.34][i]); c.add(p.piece(relief(etoile(7, 0.088, 0.062), 0.62 - 0.05 * i, 0.012), (x, y, z) => (z < -0.1 ? '#5A2E1C' : S(x * 90) * S(y * 80 + z * 50) > 0.62 ? '#FFF1D2' : '#D9924A'), { p: [0, 0.3 - 0.025 * i, 0], r: [-PI / 2, 0, 0.3 * i] }, 'pate')); return c; });
    suivre(p, 'ai', (k, t) => E.forEach((c, i) => { c.position.y = 0.14 * max(0, k) * bat(t * 7 + i * 1.3) - 0.1 * max(0, -k); c.rotation.z = 0.07 * S(t * 2 + i) + 0.16 * S(t * 9 + i * 2) * max(0, k); })); vapeur(p, p.groupe(p.tete, 0.05, H + 0.02, 0.3), '#FFF4EA', { n: 4, r: 0.06, h: 0.44, large: 0.14 });
  },
}), 'Faïence #FFF9EC | Terre cuite #D9714A bleu=#FFF4E0 or=#F2C14A | Vert olive #9DB868 bleu=#4A5E2A or=#FFF4E0', {
  f: 235, v: 'uoao', vit: 1.15, chute: -0.15, repos: MR.balance(1.8), pense: MP.marche(1.2), repondu: MA.danse(5.2), joie: MJ.danse('coeur', 6), peine: MT.tombe('splotch'), salut: MS.saut('castagnette'),
  tic: manie(2.8, (e, p, x, k, s) => { p.d = va(p.d, va([2.1, -1.8, 0.4, 1.15], vise(x, 0.1, x.T.H * 0.36, x.T.z(0, x.T.H * 0.36) + 0.12, -1), saut(max(0, (k - 0.35) / 0.8)) > 0.3 ? 1 : 0), e); p.yeux = k > 0.5 ? 'joie' : 'malin'; p.bouche = k > 0.45 && k < 0.7 ? 'oh' : 'rire'; p.ai = 0.4 * e; void s; x.une('p', k > 0.25, () => x.dire('pop')); x.une('c', k > 0.55, () => x.dire('croustille')); x.une('m', k > 0.8, () => x.dire('content')); }), // il se goûte lui-même
  bis: manie(2, (e, p, x, k, s) => { p.ai = 1.6 * e; deux(p, HAUT, HAUT); p.g = va([0.5, -0.4, 0.2, 1], HAUT, e); p.d = va([0.5, -0.4, 0.2, 1], [2.35, 0.3 * S(s * 14), 0.1, 1.15], e); p.ry = 0.5 * S(s * 6) * e; p.yeux = 'joie'; chaque(x, s, 0.28, () => x.dire('castagnette')); x.une('o', k > 0.6, () => jailli(x, 'note', 3)); }),
});
void TON;
