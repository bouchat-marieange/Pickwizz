// Pack « Économie » : le bilan, la tirelire, la limonade, la main invisible et une pièce qui roule.
import { geo, relief, etoile, eclat, va, bat, tour, discipline, dentelle, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, souliers, basques, COSTUME, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, libre, mot, HAUT, HANCHES } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('ec_bilan', 'robe=p5 taille=t3 corpulence=sablier coupe=volume cheveux=brunfonce regard=amande iris=brun fard=levres cils=naturels habit=tailleur bas=crayon pieds=talonsnoirs yeux=sansmonture main=balance', {
  f: 220, v: 'eiao', vit: 1.1, repos: REPOS.raide(), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.applaudit('etoile'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.main('g', 1.6),
  tic: geste(3, (e, p, x, k, s) => { const q = S(s * 4) * (1 - k); p.d = va(p.d, devant(x, 0.26, 0.92, 0.56, -0.6), e); p.g = va(p.g, [1.4 + 0.5 * q, 0.1, 0.2, 1.05], e); p.tz = 0.16 * q * e; p.px = 0.08 * q * e; p.gx = q; p.yeux = k > 0.8 ? 'joie' : 'mi'; p.bouche = k > 0.8 ? 'rire' : 'plat'; chaque(x, s, 0.6, () => x.dire('clic')); x.une('o', k > 0.82, () => x.dire('eclat')); }), // actif, passif… équilibre !
});
D.gens('ec_enzo', 'robe=p3 taille=t2 corpulence=ronde coupe=raie cheveux=brunclair regard=ronds iris=vert habit=polo bas=beige pieds=mocassins main=tirelire', {
  f: 175, v: 'eoea', vit: 0.95, repos: REPOS.calme(1), pense: PENSE.tempe('g'), repondu: ATTEND.fier(), joie: JOIE.tourne('coeur'), peine: PEINE.larmes(), bis: TIC.coeur(), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const b = k < 0.6; p.d = va(p.d, devant(x, 0.2, b ? 0.9 + 0.07 * S(s * 20) : 0.8, 0.6, -0.7), e); p.g = va(p.g, devant(x, 0.02, b ? 0.7 : 1.05, 0.7, -0.9), e); p.gx = 0.5; p.yeux = b ? 'ouvert' : 'joie'; p.bouche = b ? 'plat' : 'rire'; p.tz = b ? -0.14 * e : 0; x.une('s', k > 0.1, () => x.dire('maracas')); x.une('p', !b, () => x.dire('eclat')); x.une('g', k > 0.75, () => x.dire('groin')); }), // il écoute… encore une petite pièce
});
D.gens('ec_ines', 'robe=p4 taille=t0 corpulence=moyenne coupe=queue cheveux=noir regard=grands iris=brun signe=grain habit=topsport bas=volants pieds=toile tete=visiere main=gobelet', {
  f: 345, v: 'iaei', vit: 1.35, repos: REPOS.presse(3.2), pense: PENSE.doigt('g'), repondu: ATTEND.danse(4.6), joie: JOIE.poing('g', 'confetti', 5.4), peine: PEINE.epaules(), bis: TIC.compte('g'), salut: SALUT.main('g', 1.5),
  tic: geste(2.8, (e, p, x, k, s) => { const q = bat(s * 4); p.g = va(p.g, devant(x, 0.35, 1.05, 0.5, -0.4), e); p.d = va(p.d, enLair(x, 0.45, 1.1 + 0.12 * q), e); p.dy = 0.08 * q * e; p.bouche = S(s * 12) > 0 ? 'parle' : 'rire'; p.yeux = 'joie'; x.une('a', k > 0.12, () => x.dire('cri', 'appel')); x.une('p', k > 0.45, () => x.dire('parle', 4)); }), // limonade ! Deux pour le prix de deux !
});
// ================= Adam Smith : la perruque, l'habit… et la fameuse main invisible, qui se voit un peu =================
D.fiche('ec_smith', (v) => ({
  peau: '#F1CBB0', corpulence: 'ronde', taille: 2.7, coupe: 'court', cheveux: '#9A9088', regard: 'tombants', iris: 'bleu', sourcils: 'naturels', nez: 'long', bouche: { l: 0.28 }, jambes: '#F2EADA',
  vetements: [['culotte', { c: eclat(v.c, 0.78) }], ['chemise', { c: '#FBF8EF' }], ['gilet', { c: v.gilet || '#D9C08E' }], ['veste', { c: v.c, c2: eclat(v.c, 0.8) }]], porte: { tete: 'perruque', main: 'livre' },
  plus(p) {
    dentelle(p); souliers(p, { c: '#2A2024', sem: '#17121A', lacet: '#E0B04A' }); basques(p, v.c, { long: 0.36 }); const g = p.groupe(p.corps, -0.62, 0.95, 0.18), m = '#FFFFFF', B = 'bulle'; g.add(p.piece(geo.boule(18), m, { s: [0.1, 0.11, 0.055], ombre: false }, B)); [-0.075, -0.026, 0.026, 0.075].forEach((x, i) => g.add(p.piece(geo.capsule(0.026, [0.07, 0.1, 0.09, 0.06][i]), m, { p: [x, 0.145, 0], r: [0, 0, -x * 2], ombre: false }, B))); g.add(p.piece(geo.capsule(0.028, 0.06), m, { p: [0.115, 0.03, 0], r: [0, 0, -0.95], ombre: false }, B), p.piece(geo.tore(0.25), v.gilet || '#D9C08E', { p: [0, -0.105, 0], r: [PI / 2, 0, 0], s: [0.075, 0.05, 0.075] }, 'soyeux'));
    suivre(p, 'ai', (k, t) => { const u = max(0, k); g.position.set(-0.62 + 0.24 * u + 0.03 * S(t * 1.3), 0.9 + 0.08 * S(t * 1.9) + 0.12 * u, 0.2); g.rotation.set(0, 0.3 * S(t), 0.35 * S(t * 1.6) - 0.5 * u + 0.4 * u * S(t * 12)); });
  },
}), 'Bleu d’Édimbourg #3F5A8E | Brun tabac #7A5A40 gilet=#C9D6B0 | Lie-de-vin #7A3550 gilet=#F2E2C0', {
  f: 138, v: 'aoei', vit: 0.95, repos: REPOS.digne(), pense: PENSE.ciel('d'), repondu: ATTEND.fier(), joie: JOIE.brandit('etoile', 'bravo'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.reverence('g'),
  tic: geste(3.2, (e, p, x, k) => { p.ai = 1.2 * e; p.ry = k > 0.3 && k < 0.8 ? -0.6 * e : 0; p.gx = k < 0.3 ? 0.6 : k < 0.8 ? -0.9 : 0; p.yeux = k > 0.35 && k < 0.8 ? 'ouvert' : 'mi'; p.o = 1.2; p.bouche = k > 0.35 && k < 0.8 ? 'oh' : 'sourire'; p.dy = k > 0.3 && k < 0.36 ? 0.06 : 0; x.une('t', k > 0.18, () => { x.dire('tapote'); x.dire('tapote'); }); x.une('h', k > 0.34, () => x.dire('oh')); x.une('q', k > 0.72, () => x.dire('chuchote')); }), // quelqu'un m'a touché l'épaule ? Personne.
});
// ================= Centime : une pièce dodue, des étoiles frappées, un bord strié =================
D.chose('ec_piece', (v) => ({
  fond: v.c, matiere: 'metal', tete: { A: 0.63, H: 1.26, D: 0.3, m: 2, n: 2.2 }, yeux: [[0.21, 0.68, 0.1, 0.142]], paupiere: eclat(v.c, 0.82), bouche: { y: 0.5, l: 0.42 }, joues: { x: 0.36, y: 0.54, l: 0.16, c: '#FF9A5A' }, bras: { y: 0.46, c: eclat(v.c, 0.92), main: '#FFF4E0' }, pattes: { c: eclat(v.c, 0.8), x: 0.2 },
  batir(p) {
    const H = p.T.H, b = eclat(v.c, 0.86), y = H / 2; p.tete.add(p.piece(geo.tore(0.13, TAU, 48), eclat(v.c, 1.08), { p: [0, y, 0.0], s: [0.63, 0.63, 0.9] }, 'metal')); for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; p.tete.add(p.piece(geo.boite(0.2), b, { p: [0.708 * C(a), y + 0.708 * S(a), 0], r: [0, 0, a], s: [0.018, 0.04, 0.12], ombre: false }, 'metal')); }
    for (let i = 0; i < 8; i++) { const a = PI / 2 + (i - 3.5) * 0.34; p.tete.add(p.piece(relief(etoile(5, 0.05, 0.022), 0.02, 0.006), b, { p: [0.49 * C(a), y + 0.49 * S(a), p.T.z(0.49 * C(a), y + 0.49 * S(a)) + 0.014] }, 'metal')); }
    mot(p, '1', 0, 0.24, 0.25, 0.25, eclat(v.c, 0.5), { police: 'Shrikhand, Georgia, serif', gras: 400, off: 0.016 });
    const E = tour(3, () => { const g = libre(p.piece(relief(etoile(4, 0.07, 0.018), 0.01, 0.003), '#FFFFFF', { ombre: false }, 'lueur')); p.tete.add(g); return g; }); p.anime((t) => E.forEach((g, i) => { const u = (t * 0.45 + i / 3) % 1; g.position.set([0.4, -0.42, 0.18][i], y + [0.34, 0.12, -0.42][i], 0.2); g.scale.setScalar(max(0.001, S(u * PI) ** 6)); g.rotation.z = u * 2; }));
  },
}), 'Or #F2B93A | Cuivre #D98452 | Argent #C9D0DE', {
  f: 300, v: 'iiei', vit: 1.15, chute: -0.15, repos: MR.balance(1.5), pense: MP.marche(1.2), repondu: MA.danse(5), peine: MT.tombe('eclat'), salut: MS.saut('eclat'),
  joie: (t, p, x) => { const T = t % 2.8, k = Math.min(1, T / 1.5); p.ry = TAU * 4 * k * (2 - k); p.dy = 0.7 * S(k * PI); p.yeux = 'joie'; p.bouche = 'rire'; deux(p, T < 1.5 ? [0.3, 0.1, 0, 1] : HAUT); const n = floor(t / 2.8); x.une('p' + n, true, () => x.dire('eclat')); x.une('c' + n, T > 1.5, () => { x.dire('cri', 'content'); jailli(x, 'etoile', 6); }); }, // pile ou face… face !
  tic: manie(3, (e, p, x, k, s) => { const q = S(k * TAU); p.dx = 0.34 * q * e; p.rz = -0.6 * q * e; p.jg = [0.2, 0, 0.2, 0.6]; p.jd = [0.2, 0, 0.2, 0.6]; deux(p, [1.4, 0.2 * S(s * 5), 0, 1]); p.yeux = 'joie'; p.bouche = 'oh'; x.une('r', k > 0.1, () => x.dire('roulement')); x.une('c', k > 0.88, () => x.dire('clac')); }), // elle roule, un peu à gauche, un peu à droite
  bis: manie(2.2, (e, p, x, k, s) => { deux(p, va([0.3, 0, 0, 1], HANCHES, e)); p.ry = 0.35 * S(s * 3) * e; p.yeux = 'mi'; p.e = 1 + 0.05 * e; x.une('e', k > 0.3, () => { x.dire('eclat'); jailli(x, 'eclat', 4); }); }),
});
void COSTUME; void MJ; void surSoi;
