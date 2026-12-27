// Pack « Néerlandais » : le vélo, les tulipes, l'imperméable, Hendrik Conscience et un petit moulin bavard.
import { geo, relief, forme, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, souliers, basques, image, COSTUME, MR, MP, MA, MJ, MT, MS, manie, surSoi, suivre, jailli, HAUT, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max } = Math, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('nl_fiets', 'robe=p2 taille=t4 corpulence=menue coupe=herisse cheveux=blond regard=etires iris=bleu pilosite=bouc sourcils=naturels habit=carreaux bas=retrousse pieds=espadrilles tete=casquevelo main=velomini equipe=orange', {
  f: 150, v: 'uiea', vit: 1.1, repos: REPOS.presse(3.2), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.poing('g', 'confetti'), peine: PEINE.front('g'), bis: TIC.pouce('g'), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const a = s * 9; p.jg = [0.1, 0.4 * S(a) * e, 0.5 * (1 + C(a)) * e, 1]; p.jd = [0.1, -0.4 * S(a) * e, 0.5 * (1 - C(a)) * e, 1]; p.g = va(p.g, devant(x, 0.3, 0.72, 0.5, -0.6), e); p.d = va(p.d, devant(x, 0.3, 0.72, 0.5, -0.6), e); p.pz = 0.16 * e; p.dy = 0.08 * e; p.gx = S(s * 2); p.yeux = 'joie'; chaque(x, s, 0.5, () => x.dire('clic')); x.une('s', k > 0.5, () => x.dire('eclat')); }), // il pédale, même à pied
});
D.gens('nl_fleur', 'robe=p4 taille=t1 corpulence=sablier coupe=couronne cheveux=brunclair regard=grands iris=vert fard=nude habit=pois bas=longue pieds=sabots tete=fleurs main=tulipe', {
  f: 320, v: 'eoie', vit: 1.1, repos: REPOS.calme(1.2, 1.4), pense: PENSE.doigt('g'), repondu: ATTEND.danse(4.2, 0.9), joie: JOIE.tourne('petale'), peine: PEINE.larmes(), tic: TIC.objet('renifle', 'petale'), bis: TIC.coeur(), salut: SALUT.bisou('g'),
});
D.gens('nl_sander', 'robe=p8 taille=t2 corpulence=ronde coupe=afro cheveux=noir regard=ronds iris=brun habit=cire bas=jogging pieds=bottesjaunes cou=echarpe main=parapluie aura=drache equipe=sapin', {
  f: 175, v: 'aoie', vit: 1, repos: REPOS.timide(), pense: PENSE.ciel('g'), repondu: ATTEND.bras(), joie: JOIE.saute('goutte', 4.8), peine: PEINE.epaules(), bis: TIC.etire(), salut: SALUT.main('g'),
  tic: geste(2.4, (e, p, x, k, s) => { const v = S(s * 26); p.tz = 0.2 * v * e; p.ry = 0.15 * v * e; p.dx = 0.03 * v * e; p.yeux = 'ferme'; p.bouche = 'grimace'; p.g = va(p.g, [0.9, 0.3 * v, 0.2, 1], e); x.une('s', k > 0.12, () => x.dire('froufrou')); chaque(x, s, 0.22, () => x.emettre('goutte', 3, { y: x.hauteur * 0.9, large: 0.5 })); }), // il s'ébroue
});
// ================= Hendrik Conscience : la crinière en arrière, la redingote, et un livre qu'il tend à tout le monde =================
D.fiche('nl_conscience', (v) => ({
  peau: '#F0C8AC', corpulence: 'moyenne', taille: 2.8, coupe: 'raie', cheveux: v.poil || '#6A4E3A', pilosite: 'collier', regard: 'amande', iris: 'bleu', sourcils: 'epais', nez: 'long', bouche: { l: 0.3, style: 'sourire' }, vetements: COSTUME(v.c, { gilet: v.gilet || '#8E2F3A', noeud: '#23222B', long: true, pantalon: '#5A5660' }), porte: { main: 'livre' },
  plus(p) { souliers(p, { c: '#241E22', sem: '#14101A' }); basques(p, v.c, { long: 0.42 }); },
}), 'Noir d’encre #33323E | Bleu d’Anvers #2F4A78 gilet=#C9A24A | Vert de Campine #3E5E4C gilet=#B9543E poil=#8A8078', {
  f: 135, v: 'oeio', vit: 0.95, repos: REPOS.calme(), pense: PENSE.marche(1), repondu: ATTEND.fier(), joie: JOIE.brandit('coeur', 'bravo'), peine: PEINE.front('g'), bis: TIC.barbe('g'), salut: SALUT.reverence('g'),
  tic: geste(3, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.12, 0.86, 0.62, -0.7), e); p.g = va(p.g, devant(x, 0.16, 0.8, 0.56, -0.9), e); p.tx = 0.14 * e; p.gy = -0.7; p.gx = 0.8 * S(s * 5); p.yeux = 'mi'; p.bouche = S(s * 8) > 0 ? 'parle' : 'repos'; x.une('p', k > 0.12, () => x.dire('froufrou')); x.une('q', k > 0.4, () => x.dire('parle', 5)); }), // il lit à voix haute
});
// ================= Wiekje : quatre ailes, une calotte de chaume, et des tulipes à ses pieds =================
D.chose('nl_moulin', (v) => ({
  fond: v.c, matiere: 'toile', tete: { A: 0.56, H: 1.16, D: 1, m: 7, n: 2, k: -0.2 }, yeux: [[0.2, 0.42, 0.094, 0.134]], paupiere: eclat(v.c, 0.75), bouche: { y: 0.265, l: 0.38 }, joues: { x: 0.34, y: 0.29, l: 0.16, c: '#F0705E' }, bras: { y: 0.28, c: '#FFF4E0', main: v.toit || '#8A4E32' }, pattes: { c: v.toit || '#8A4E32', x: 0.22 },
  peindreT(t) { const j = eclat(v.c, 0.86); for (let r = 0; r < 9; r++) for (let i = 0; i < 18; i++) if ((i * 5 + r * 7) % 6 < 2) { const d = ((i + (r % 2) * 0.5) / 18) * 2 - 1, y = 0.08 + r * 0.12; t.trait([[d, y], [d + 0.065, y]], 0.05, j, { tour: true, rond: false }); } t.bande(0, 0.07, '#FFF4E0').bande(1.0, 1.04, '#FFF4E0'); t.ovale(0, 0.42, 0.36, 0.27, '#FFF4E0'); },
  batir(p) {
    const H = p.T.H, tc = v.toit || '#8A4E32'; p.tete.add(p.piece(geo.boule(30), tc, { p: [0, H - 0.02, -0.02], s: [0.5, 0.36, 0.5] }, 'laine'), p.piece(geo.tore(0.1), '#FFF4E0', { p: [0, H - 0.05, 0], r: [PI / 2, 0, 0], s: [0.5, 0.5, 0.4] }, 'vernis'), p.piece(geo.cyl(1, 1, 16), '#7A5236', { p: [0, H + 0.1, 0.52], r: [PI / 2, 0, 0], s: [0.05, 0.2, 0.05] }, 'cuir'));
    const a = p.groupe(p.tete, 0, H + 0.1, 0.63); a.add(p.piece(geo.boule(16), TON.jaune, { p: [0, 0, 0.02], s: [0.075, 0.075, 0.05] }, 'vernis')); for (let i = 0; i < 4; i++) { const g = p.groupe(a); g.rotation.z = (i * PI) / 2; g.add(p.piece(geo.boite(0.1), '#7A5236', { p: [0, 0.3, 0], s: [0.035, 0.6, 0.03] }, 'cuir'), p.piece(geo.boite(0.06), i % 2 ? (v.voile || '#E8384F') : '#FFFDF6', { p: [0.085, 0.35, 0], s: [0.14, 0.44, 0.012] }, 'toile')); for (let j = 0; j < 4; j++) g.add(p.piece(geo.boite(0.1), '#7A5236', { p: [0.07, 0.17 + j * 0.12, 0.01], s: [0.17, 0.014, 0.014], ombre: false })); }
    let r = 0.6; suivre(p, 'ai', (k, t, dt) => { r += dt * (0.5 + 7 * k); a.rotation.z = -r; }, 4);
    [[-0.5, 0.5, TON.rouge], [0.6, 0.42, TON.jaune], [0.4, 0.6, TON.rose]].forEach(([x, z, c], i) => { const g = p.groupe(p.tete, x, 0.02, z); g.add(p.piece(geo.boule(12), '#7A5236', { p: [0, -0.02, 0], s: [0.075, 0.04, 0.06] }, 'laine')); g.add(p.piece(geo.cyl(1, 1, 8), '#4FA35A', { p: [0, 0.06, 0], s: [0.012, 0.16, 0.012] }), ...tour(3, (u) => p.piece(geo.boule(10), eclat(c, 1 - u * 0.12), { p: [0.024 * S(u * 6.28), 0.17, 0.024 * C(u * 6.28)], s: [0.034, 0.055, 0.03] }, 'vernis'))); p.ballant(g, { force: 0.3 + i * 0.1 }); });
  },
}), 'Brique #C9654A | Bleu de Delft #4F7FC4 toit=#2F4A8E voile=#2F6EC8 | Vert polder #6FAE72 toit=#5A3E2E voile=#F2A23A', {
  f: 210, v: 'uoie', vit: 1, vib: 0.03, repos: MR.balance(0.9, 0.7), pense: MP.gratte(7), repondu: MA.sifflote(), joie: MJ.toupie('souffle', 'petale'), peine: MT.boude(), salut: MS.main(),
  tic: manie(3.2, (e, p, x, k, s) => { p.ai = 2.2 * e; p.e = 1 + 0.06 * e; p.dx = 0.02 * S(s * 24) * e; p.rz = 0.08 * S(s * 5) * e; p.yeux = k > 0.75 ? 'croix' : 'ouvert'; p.o = 1.2; p.bouche = 'oh'; p.g = va(p.g, HAUT, e); p.d = va(p.d, HAUT, e); x.une('v', k > 0.1, () => x.dire('souffle')); chaque(x, s, 0.5, () => x.emettre('fumee', 1, { x: -0.6, y: x.hauteur * 0.8 })); }), // un coup de vent, tout s'emballe
  bis: manie(2, (e, p, x, k) => { p.pz = 0.3 * e; p.d = va(p.d, surSoi(x, 0.3, 0.05, 0.22, -0.5), e); p.gx = 0.6; p.gy = -1; p.yeux = 'mi'; x.une('r', k > 0.3, () => x.dire('renifle')); x.une('c', k > 0.62, () => { x.dire('content'); jailli(x, 'petale', 3, { y: 0.4 }); }); }), // il sent ses tulipes
});
void relief; void forme; void bat; void enLair; void image; void max;
