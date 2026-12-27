// Pack « Anglais » : le parapluie, les chansons, la météo, le premier grand dictionnaire et une théière très polie.
import { geo, fuseau, eclat, cloche, va, bat, saut, tour, discipline, dentelle, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, vise, devant, enLair, chaque, souliers, basques, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, vapeur, jailli, HAUT, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('en_lovely', 'robe=p1 taille=t3 corpulence=moyenne coupe=carre cheveux=roux regard=amande iris=vert signe=rousseur fard=levres cils=naturels habit=trench bas=ecossais pieds=bottesjaunes tete=melon main=parapluie', {
  f: 260, v: 'oaie', vit: 1.05, repos: REPOS.calme(1, 1.3), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.tourne('coeur'), peine: PEINE.epaules(), bis: TIC.coeur(), salut: SALUT.main('g'),
  tic: geste(2.8, (e, p, x, k) => { p.g = va(p.g, devant(x, 0.5, 0.95, 0.5, -0.4), e); p.gx = -0.7; p.gy = k < 0.5 ? 0.9 : -0.2; p.tx = k < 0.5 ? -0.16 * e : 0; p.yeux = k < 0.5 ? 'ouvert' : 'joie'; p.bouche = k < 0.5 ? 'plat' : 'rire'; x.une('g', k > 0.2, () => x.emettre('goutte', 3, { x: -0.5, y: x.hauteur, large: 0.2 })); x.une('l', k > 0.55, () => x.dire('cri', 'content')); }), // il pleut ? Lovely!
});
D.gens('en_jordan', 'robe=p7 taille=t2 corpulence=menue coupe=locks cheveux=noir regard=ronds iris=noir sourcils=naturels habit=teddy bas=retrousse pieds=toile tete=casquestudio main=guitare', {
  f: 185, v: 'eaeo', vit: 1.2, repos: (t, p) => { const s = S(t * 3.6); p.tx = 0.1 * bat(t * 3.6); p.rz = 0.03 * s; p.g = [0.7, -1.3, 0.8 + 0.12 * s, 1]; p.yeux = t % 7 > 4 ? 'ferme' : 'mi'; p.gx = 0.3; }, pense: PENSE.tempe('g'), repondu: ATTEND.danse(3.6), joie: JOIE.danse(5.2, 'note'), peine: PEINE.dos(), bis: TIC.cheveux('g'), salut: SALUT.doigts('g'),
  tic: geste(3.2, (e, p, x, k, s) => { const v = S(s * 14); p.g = va(p.g, devant(x, 0.12, 0.62 + 0.08 * v, 0.4, -1), e); p.d = va(p.d, devant(x, 0.42, 0.8, 0.36, -0.8), e); p.tx = -0.18 * e * bat(s * 3.5); p.yeux = 'ferme'; p.bouche = S(s * 7) > 0 ? 'oh' : 'parle'; p.dy = 0.04 * bat(s * 7) * e; x.une('r', k > 0.14, () => x.dire('riff')); chaque(x, s, 0.7, () => x.emettre('note', 2, { x: 0.2, y: x.hauteur * 0.8, large: 0.4 }), 0.4); }), // il connaît toutes les paroles, surtout les la-la-la
});
D.gens('en_wendy', 'robe=p3 taille=t0 corpulence=ronde coupe=tresses cheveux=blond regard=grands iris=bleu habit=cire bas=jean pieds=bottesjaunes main=theanglais aura=drache', {
  f: 350, v: 'uieo', vit: 1.1, repos: REPOS.curieux(1), pense: PENSE.marche(1.3, 0.28), repondu: ATTEND.bras(), joie: JOIE.saute('goutte', 5.4), peine: PEINE.larmes(), tic: TIC.repere('g', 2.4), bis: TIC.boit('d', 2.6), salut: SALUT.main('g', 1.7),
});
// ================= Samuel Johnson : la perruque de travers, le gilet qui tire et un dictionnaire en deux volumes (1755) =================
D.fiche('en_johnson', (v) => ({
  peau: '#EFC2A6', corpulence: 'tresronde', taille: 2.7, coupe: 'court', cheveux: '#8E8478', regard: 'tombants', iris: 'gris', sourcils: 'broussailleux', nez: 'large', bouche: { l: 0.28 }, joues: '#E4846E', jambes: '#EFE7DA', rides: true,
  vetements: [['culotte', { c: eclat(v.c, 0.8) }], ['chemise', { c: '#FBF8EF' }], ['gilet', { c: v.gilet || '#B98A4E', gousset: true }], ['veste', { c: v.c, c2: eclat(v.c, 0.78) }]], porte: { tete: 'perruque', main: 'plumeencrier' },
  plus(p) { dentelle(p); souliers(p, { c: '#2A2024', sem: '#17121A', bout: '#D9B04A' }); basques(p, v.c, { long: 0.4 }); },
}), 'Brun de Lichfield #6A4A38 | Vert de Fleet Street #4A6650 gilet=#D9B46A | Bleu de Londres #3E5078 gilet=#C9785A', {
  f: 105, w: 'sawtooth', v: 'oaou', vit: 0.85, grave: true, repos: REPOS.digne(), pense: PENSE.tempe('g'), repondu: ATTEND.fier(), joie: JOIE.brandit('encre', 'eclat'), peine: PEINE.colere(), tic: TIC.ecrit('g', 3), bis: TIC.hoche(), salut: SALUT.reverence('g'),
});
// ================= Lady Théodora : anse, bec, roses peintes, et un couvercle qui saute quand elle rit =================
D.chose('en_theiere', (v) => ({
  fond: v.c, tete: { A: 0.64, H: 0.86, D: 1, m: 2.3, n: 2 }, yeux: [[0.22, 0.52, 0.1, 0.142]], paupiere: '#D9C6D2', bouche: { y: 0.33, l: 0.4 }, joues: { x: 0.36, y: 0.36, l: 0.17, c: '#F79AB0' },
  bras: { y: 0.34, z: 0.26, c: v.c, main: v.or || '#F2CF7A', rentre: 0.12 }, pattes: { c: v.or || '#F2CF7A', x: 0.2 }, jambe: 0.24,
  peindreT(t) { const o = v.or || '#F2CF7A'; t.bande(0.0, 0.05, o).bande(0.72, 0.745, o); for (const [x, y, r] of [[-0.44, 0.24, 0.07], [0.43, 0.22, 0.075], [0.3, 0.12, 0.05], [-0.3, 0.13, 0.055], [-0.47, 0.6, 0.05], [0.47, 0.6, 0.05]]) { t.ovale(x - r * 1.2, y - r * 0.5, r * 0.8, r * 0.36, '#7DBE6A'); t.ovale(x + r * 1.1, y - r * 0.4, r * 0.7, r * 0.34, '#6BAE5E'); t.ovale(x, y, r, r, v.rose || '#EE7E9C'); t.ovale(x, y, r * 0.62, r * 0.62, eclat(v.rose || '#EE7E9C', 1.25)); t.ovale(x, y, r * 0.28, r * 0.28, eclat(v.rose || '#EE7E9C', 0.8)); } },
  batir(p) {
    const H = p.T.H, o = v.or || '#F2CF7A'; p.tete.add(p.piece(fuseau([[0.52, 0.24, -0.02], [0.72, 0.3, -0.04], [0.83, 0.52, -0.05], [0.98, 0.72, -0.05]], 0.15, 0.062, { seg: 24, cotes: 14 }), v.c, {}, 'vernis'), p.piece(geo.tore(0.3), o, { p: [0.985, 0.725, -0.05], r: [PI / 2, -0.55, 0], s: 0.062 }, 'metal'));
    p.tete.add(p.piece(fuseau([[-0.55, 0.64, -0.05], [-0.8, 0.72, -0.08], [-0.95, 0.52, -0.1], [-0.82, 0.28, -0.08], [-0.58, 0.24, -0.05]], 0.05, 0.05, { seg: 30, cotes: 12 }), v.c, {}, 'vernis'), p.piece(geo.tore(0.12), o, { p: [0, H * 0.965, 0], r: [PI / 2, 0, 0], s: [0.27, 0.27, 0.2] }, 'metal'));
    const g = p.groupe(p.tete, 0, H * 0.96, 0); g.add(p.piece(geo.dome(30), v.c, { s: [0.27, 0.13, 0.27] }, 'vernis'), p.piece(geo.boule(18), o, { p: [0, 0.17, 0], s: 0.06 }, 'metal'), p.piece(geo.cyl(1, 1, 24), '#8A4E2A', { p: [0, 0.003, 0], s: [0.25, 0.012, 0.25] })); suivre(p, 'ai', (k, t) => { const u = max(0, k); g.position.y = H * 0.96 + 0.16 * u + 0.012 * bat(t * 13) * u; g.rotation.z = 0.18 * S(t * 11) * u; });
    vapeur(p, p.groupe(p.tete, 1.0, 0.78, -0.05), '#FFFFFF', { n: 5, r: 0.07, h: 0.42 });
  },
}), 'Porcelaine #FFFBF4 | Bleu pâle #CFE4F6 rose=#F08A5E | Menthe à l’eau #CDEEDD rose=#D9578E', {
  f: 330, v: 'eoie', vit: 0.95, chute: -0.1, repos: MR.digne(), pense: MP.menton(), repondu: MA.sifflote(), joie: MJ.toupie('eclat', 'coeur'), peine: MT.fond(), salut: MS.courbette(),
  tic: manie(3, (e, p, x, k) => { p.rz = -0.5 * e; p.tz = 0; p.dx = -0.08 * e; p.g = va(p.g, HAUT, e); p.d = va(p.d, [1.6, -0.6, 0.3, 1.1], e); p.yeux = 'mi'; p.bouche = 'repos'; p.ai = 0.5 * e; x.une('v', k > 0.25, () => x.dire('glou')); x.une('g', k > 0.4, () => x.emettre('goutte', 6, { x: 0.95, y: x.hauteur * 0.55, large: 0.05 })); x.une('t', k > 0.82, () => x.dire('eclat')); }), // elle sert, petit bras levé
  bis: manie(2.2, (e, p, x, k, s) => { p.ai = 1.4 * bat(s * 7) * e; p.dx = 0.012 * S(s * 40) * e; p.yeux = 'joie'; p.bouche = 'rire'; p.d = va(p.d, surSoi(x, 0.06, 0.3, 0.12, -1), e); x.une('r', k > 0.15, () => x.dire('rire')); chaque(x, s, 0.4, () => x.dire('clic')); }), // le couvercle claque de rire
});
void cloche; void saut; void tour; void vise; void enLair; void deux; void jailli; void TON; void C; void floor; void TAU;
