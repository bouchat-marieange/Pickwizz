// Pack « Français » : la virgule, la rime, la dictée, Molière et le gros dictionnaire.
import { THREE, geo, fuseau, relief, forme, eclat, doux, cloche, va, bat, tour, discipline, dentelle, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, vise, devant, enLair, chaque, souliers, MR, MP, MA, MJ, MT, MS, manie, deux, suivre, libre, mot, jailli, image, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('fr_virgule', 'robe=p2 taille=t3 corpulence=menue coupe=chignon cheveux=gris regard=amande iris=vert sourcils=fins fard=nude cils=naturels habit=cardigan bas=longue pieds=babies yeux=demilunes cou=foulard main=livre', {
  f: 225, v: 'aieo', vit: 0.9, repos: REPOS.digne(), pense: PENSE.ciel('g'), repondu: ATTEND.fier(), joie: JOIE.applaudit('petale'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const q = k < 0.4 ? 1 : k < 0.55 ? 0 : -1; p.e = 1 + 0.06 * q * e; p.tx = -0.14 * q * e; p.g = va(p.g, devant(x, 0.3, 0.7 + 0.25 * q, 0.4, -0.8), e); p.yeux = q ? 'ferme' : 'ouvert'; p.bouche = q > 0 ? 'oh' : 'parle'; void s; x.une('i', k > 0.12, () => x.dire('inspire')); x.une('v', k > 0.42, () => x.dire('clic')); x.une('s', k > 0.58, () => x.dire('souffle')); }), // inspire, virgule, expire
});
D.gens('fr_slimane', 'robe=p5 taille=t2 corpulence=athletique coupe=degrade cheveux=noir regard=ronds iris=brun pilosite=courte sourcils=epais habit=bomber bas=large pieds=skateshoes tete=casquettesport cou=chaine main=micro equipe=nuit', {
  f: 165, v: 'aoae', vit: 1.3, repos: (t, p) => { const s = S(t * 4.4); p.dy = 0.03 * bat(t * 4.4); p.tz = 0.1 * s; p.tx = 0.06 * bat(t * 4.4); p.g = [0.6, -0.9, 0.6 + 0.2 * s, 1]; p.gx = 0.4 * s; }, pense: PENSE.doigt('g'), repondu: ATTEND.danse(4.4), joie: JOIE.danse(4.6), peine: PEINE.dos(), bis: TIC.pouce('g'), salut: SALUT.doigts('g'),
  tic: geste(3.2, (e, p, x, k, s) => { const b = bat(s * 4.4); p.d = va(p.d, vise(x, 0.14, x.c.pivot + x.yb - 0.16, 0.66, -1.1), e); p.g = va(p.g, [1.5 + 0.35 * S(s * 8.8), -0.5, 0.9, 1.1], e); p.bouche = S(s * 13) > 0 ? 'parle' : 'oh'; p.dy = 0.06 * b * e; p.px = 0.08 * S(s * 4.4) * e; p.yeux = 'mi'; chaque(x, s, 0.72, () => { x.dire('parle', 3); x.emettre('note', 1, { x: 0.3, y: x.hauteur }); }, 0.3); }), // trois rimes sans respirer
});
D.gens('fr_zoe', 'robe=p1 taille=t0 corpulence=moyenne coupe=couettes cheveux=roux regard=grands iris=bleu signe=rousseur habit=tshirtraye bas=salocourte pieds=babies main=crayongeant', {
  f: 380, v: 'ieia', vit: 1.35, repos: REPOS.presse(3.4), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.saute('etoile', 5.6), peine: PEINE.larmes(), tic: TIC.ecrit('d', 2.6), bis: TIC.compte('g'), salut: SALUT.main('g', 1.7),
});
// ================= Molière : la grande perruque brune, les deux masques, une toux entre deux scènes =================
D.fiche('fr_moliere', (v) => ({
  peau: '#F1CBB0', corpulence: 'moyenne', taille: 2.7, coupe: 'boucleslongues', cheveux: v.poil || '#3A241A', pilosite: 'moustache', regard: 'amande', iris: 'brun', sourcils: 'arques', nez: 'long', bouche: { l: 0.32, style: 'sourire' }, joues: '#E79A86', jambes: '#F4ECDF',
  vetements: [['culotte', { c: v.bas || eclat(v.c, 0.72) }], ['chemise', { c: '#FFFFFF' }], ['redingote', { c: v.c, c2: v.or || '#E8B23A' }]], porte: { main: 'masques' },
  plus(p) { dentelle(p); souliers(p, { c: '#2A1E24', sem: '#8E2336', lacet: v.or || '#E8B23A' }); },
}), 'Velours prune #7A3558 | Vert de scène #3F6E58 or=#F2D06B | Bleu du roi #34509A or=#F4D27A poil=#5A3A24', {
  f: 170, w: 'sawtooth', v: 'aeoi', vit: 1.15, repos: REPOS.curieux(0.9), pense: PENSE.marche(1.2), repondu: ATTEND.siffle('g'), joie: JOIE.brandit('petale', 'bravo'), peine: PEINE.larmes(), bis: TIC.doigt('g'), salut: SALUT.reverence('g'),
  tic: geste(2.8, (e, p, x, k, s) => { const a = k < 0.5; p.g = va(p.g, a ? [2.3, 0.2, 0.3, 1.15] : vise(x, 0.05, x.c.pivot + x.yb - 0.1, 0.6, -1.2), e); p.tx = a ? -0.2 * e : 0.18 * e * bat(s * 7); p.yeux = a ? 'joie' : 'ferme'; p.bouche = a ? 'parle' : 'oh'; p.ry = a ? 0.4 * e : 0; x.une('p', k > 0.12, () => x.dire('parle', 5)); x.une('t', k > 0.54, () => x.dire('couac')); x.une('u', k > 0.7, () => x.dire('couac')); }), // la tirade… et la toux
});
// ================= Gros Dico : des onglets, un marque-page, et trois lettres qui lui tournent autour =================
D.chose('fr_dico', (v) => ({
  matiere: 'cuir', fond: v.c, tete: { A: 0.6, H: 1.14, D: 0.44, m: 9, n: 7 }, yeux: [[0.21, 0.5, 0.1, 0.14]], paupiere: eclat(v.c, 0.7), bouche: { y: 0.33, l: 0.42 }, joues: { x: 0.37, y: 0.36, l: 0.16, c: '#FFB0A0' },
  bras: { c: v.c, main: '#FFF4E0' }, pattes: { c: eclat(v.c, 0.7) },
  peindreT(t) { const o = '#F2CF7A'; for (const [y, h] of [[0.06, 0.022], [1.05, 0.022]]) t.bande(y, y + h, o); t.trait([[-0.44, 0.13], [0.44, 0.13], [0.44, 1.0], [-0.44, 1.0], [-0.44, 0.13]], 0.014, o, { rond: false }); },
  batir(p) {
    const H = p.T.H, P = '#FFF3D8'; p.tete.add(p.piece(geo.boite(0.05), P, { p: [0.03, H + 0.002, 0], s: [1.06, 0.05, 0.36] }), p.piece(geo.boite(0.05), P, { p: [0.03, -0.002, 0], s: [1.06, 0.05, 0.36] }), p.piece(geo.boite(0.05), P, { p: [0.592, H / 2, 0], s: [0.05, H * 0.94, 0.36] })); for (let i = 0; i < 4; i++) p.tete.add(p.piece(geo.boite(0.1), '#E3D2AC', { p: [0.619, H / 2, -0.12 + i * 0.08], s: [0.006, H * 0.92, 0.008], ombre: false }));
    p.tete.add(p.piece(geo.capsule(0.21, 0.72), eclat(v.c, 0.82), { p: [-0.55, H / 2, 0], s: [0.55, 1.03, 1] }, 'cuir')); for (const y of [0.2, 0.42, 0.72, 0.94]) p.tete.add(p.piece(geo.tore(0.12), '#F2CF7A', { p: [-0.55, y, 0], r: [PI / 2, 0, 0], s: [0.122, 0.222, 0.13] }, 'metal'));
    [TON.rouge, TON.jaune, TON.menthe, '#3E8FE0', TON.prune].forEach((c, i) => p.tete.add(p.piece(geo.cyl(1, 1, 18), c, { p: [0.61, 0.95 - i * 0.17, 0.1], r: [PI / 2, 0, 0], s: [0.066, 0.05, 0.066] }, 'vernis')));
    mot(p, 'DICO', 0, H * 0.77, 0.52, 0.18, '#F2CF7A', { police: 'Shrikhand, Georgia, serif', gras: 400, off: 0.03 });
    const r = p.groupe(p.tete, 0.16, 0.0, 0.2); r.add(p.piece(relief(forme([[-0.05, 0.05], [0.05, 0.05], [0.05, -0.26], [0, -0.2], [-0.05, -0.26]]), 0.012, 0.004), '#E8384F', {}, 'soyeux')); p.ballant(r, { force: 0.8 });
    const L = ['A', 'B', 'Z'].map((s, i) => { const g = p.groupe(p.tete), k = [TON.rouge, TON.jaune, '#3E8FE0'][i]; g.add(p.piece(geo.boite(0.2), k, { s: [0.19, 0.19, 0.06] }, 'vernis')); for (const z of [1, -1]) image(p, g, 0.17, 0.17, (q, W, Q) => { q.fillStyle = k; q.fillRect(0, 0, W, Q); q.fillStyle = '#FFFFFF'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 ${Q * 0.86}px Gabarito, system-ui, sans-serif`; q.fillText(s, W / 2, Q * 0.55); }, { p: [0, 0, z * 0.034], r: [0, z > 0 ? 0 : PI, 0] }, { res: 96 }); return g; });
    let tr = 0; suivre(p, 'ai', (k, t, dt) => { tr += dt * (0.5 + 4 * max(0, k)); L.forEach((g, i) => { const a = tr + (i * TAU) / 3; g.position.set(0.46 * S(a), H + 0.24 + 0.06 * S(t * 2 + i * 2) + 0.18 * max(0, k), 0.3 * C(a)); g.rotation.set(0.1 * S(t + i), 0.35 * S(t * 1.3 + i), 0.12 * S(t * 1.7 + i)); }); });
  },
}), 'Rouge cuir #B8323E | Bleu nuit #2E4A8E | Vert bouteille #2F7058', {
  f: 130, w: 'sawtooth', v: 'oeao', vit: 0.85, chute: 0.1, repos: MR.poings(1.3), pense: MP.gratte(6), repondu: MA.sifflote(), joie: MJ.bondit('pouf', 'etoile', 0.62), peine: MT.tombe('badaboum'), salut: MS.courbette(),
  tic: manie(3, (e, p, x, k, s) => { p.d = va(p.d, vise(x, 0.5, x.T.H * (0.4 + 0.12 * S(s * 9)), 0.34, -0.9), e); p.pz = 0.12 * e; p.gx = 0.9 * S(s * 5); p.gy = -0.5; p.yeux = k > 0.7 ? 'joie' : 'mi'; p.ai = e * 1.2; chaque(x, s, 0.42, () => x.dire('froufrou')); x.une('t', k > 0.72, () => { x.dire('eclat'); jailli(x, 'hop', 1); }); }), // il se feuillette… trouvé !
  bis: manie(2.2, (e, p, x, k, s) => { p.e = 1 + 0.05 * e; p.g = va(p.g, [2.2, -0.4, 0.5, 1.15], e); p.tz = 0.1 * e; p.bouche = S(s * 11) > 0 ? 'parle' : 'repos'; p.yeux = 'malin'; p.ai = 0.4 * e; x.une('p', k > 0.12, () => x.dire('parle', 5)); }),
});
void THREE; void fuseau; void doux; void cloche; void tour; void enLair; void floor; void deux; void libre;
