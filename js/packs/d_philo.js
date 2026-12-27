// Pack « Philo, morale, religions » : la question sous la question, l'avocat du contraire, l'écoute, Socrate et une petite flamme.
import { geo, fuseau, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, canne, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, libre, HAUT } from './disciplines.js';
const { sin: S, cos: C, PI, max, min, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('pi_pourquoi', 'robe=p1 taille=t4 corpulence=menue coupe=boucleslongues cheveux=gris regard=endormis iris=gris pilosite=guidon sourcils=broussailleux habit=colroule bas=velours pieds=chaussons cou=foulard main=bougie', {
  f: 128, v: 'uoia', vit: 0.85, repos: REPOS.calme(0.8, 0.8), pense: PENSE.marche(0.8), repondu: ATTEND.siffle('g'), joie: JOIE.tourne('eclat', 3), peine: PEINE.epaules(), bis: TIC.barbe('g'), salut: SALUT.main('g', 2.3),
  tic: geste(3.4, (e, p, x, k, s) => { const n = floor(k * 3.2); p.g = va(p.g, enLair(x, 0.4 + 0.12 * n, 1.35 + 0.08 * bat(s * 4)), e); p.gy = 0.8; p.gx = [-0.7, 0.7, 0, 0][n]; p.tz = [0.12, -0.12, 0, 0][n] * e; p.yeux = n > 1 ? 'ouvert' : 'mi'; p.bouche = 'oh'; chaque(x, s, 1.05, () => { x.dire('hum'); x.dire('parle', 2); }, 0.3); }), // pourquoi ? Et pourquoi « pourquoi » ?
});
D.gens('pi_paul', 'robe=p3 taille=t2 corpulence=moyenne coupe=banane cheveux=brunfonce regard=felins iris=vert sourcils=arques habit=cuir bas=ecossais pieds=rangers cou=chaine main=micro', {
  f: 180, v: 'oaei', vit: 1.3, repos: REPOS.raide(), pense: PENSE.tempe('g'), repondu: ATTEND.bras(), joie: JOIE.poing('g', 'eclair'), peine: PEINE.colere(), bis: TIC.hausse(), salut: SALUT.doigts('g'),
  tic: geste(3, (e, p, x, k, s) => { const q = floor(s * 1.6) % 2; p.g = va(p.g, q ? devant(x, 0.6, 1, 0.6, -0.4) : [2.1, 0.5, 0.3, 1.1], e); p.d = va(p.d, q ? [0.6, -1.2, 0.5, 1] : devant(x, 0.4, 0.95, 0.5, -0.6), e); p.ry = 0.35 * (q ? 1 : -1) * e; p.yeux = q ? 'fache' : 'malin'; p.bouche = S(s * 12) > 0 ? 'parle' : 'dents'; chaque(x, s, 0.62, () => x.dire('parle', 3), 0.2); void k; }), // d'accord… mais pas du tout
});
D.gens('pi_salma', 'robe=p5 taille=t1 corpulence=moyenne coupe=hijab cheveux=bleu regard=grands iris=brun cils=naturels sourcils=naturels habit=manteau bas=pattes pieds=chelsea yeux=rondes main=livre', {
  f: 290, v: 'aeia', vit: 1, repos: REPOS.timide(), pense: PENSE.ciel('g'), repondu: ATTEND.fier(), joie: JOIE.applaudit('coeur'), peine: PEINE.epaules(), bis: TIC.lunettes('g'), salut: SALUT.main('g'),
  tic: geste(3.2, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.16, 0.8, 0.6, -0.8), e); p.g = va(p.g, k > 0.6 ? enLair(x, 0.42, 1.35) : devant(x, 0.16, 0.76, 0.56, -1), e); p.gy = k > 0.6 ? 0.5 : -0.7; p.gx = k > 0.6 ? 0 : 0.8 * S(s * 5); p.yeux = k > 0.6 ? 'joie' : 'mi'; p.bouche = k > 0.6 ? 'rire' : 'repos'; x.une('f', k > 0.14, () => x.dire('froufrou')); x.une('o', k > 0.62, () => { x.dire('oh'); x.emettre('eclat', 3, { y: x.hauteur }); }); }), // elle lit entre les lignes, et trouve
});
// ================= Socrate : le nez retroussé, la grande barbe, le drap posé à la va-vite, et une question pour toute réponse =================
D.fiche('pi_socrate', (v) => ({
  peau: '#E3B08A', corpulence: 'tresronde', taille: 2.5, coupe: 'degarni', cheveux: v.poil || '#D9D2C6', pilosite: 'longue', poil: v.poil || '#E2DCD0', regard: 'ronds', iris: 'brun', sourcils: 'broussailleux', nez: 'rond', rides: true, bouche: { l: 0.3 }, joues: '#D98A6E',
  vetements: [['toge', { c: v.c, c2: v.bande || '#B98A4E' }]], chaussures: 'sandales', plus(p) { canne(p, { c: '#8A5A34' }); },
}), 'Lin écru #F0E4CC | Laine bleue #8FA8C8 bande=#F2E2C0 | Terre d’Athènes #C98A5E bande=#5E3E2E poil=#8A8078', {
  f: 116, w: 'sawtooth', v: 'oeao', vit: 0.95, repos: REPOS.calme(0.9, 1.3), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.danse(4.4, 'eclat'), peine: PEINE.epaules(), bis: TIC.barbe('g'), salut: SALUT.main('g', 2.1),
  tic: geste(3.2, (e, p, x, k, s) => { p.g = va(p.g, k > 0.55 ? devant(x, 0.55, 0.95, 0.62, -0.3) : enLair(x, 0.42, 1.4), e); p.px = 0.08 * e; p.gx = -0.5; p.tz = 0.14 * e; p.yeux = k > 0.55 ? 'malin' : 'mi'; p.bouche = k < 0.7 ? (S(s * 10) > 0 ? 'parle' : 'oh') : 'sourire'; x.une('p', k > 0.12, () => x.dire('parle', 4)); x.une('q', k > 0.56, () => x.dire('parle', 2)); x.une('r', k > 0.8, () => x.dire('ricane')); }), // et toi, tu en es sûr·e ?
});
// ================= Lueur : une bougie, sa cire qui coule, une flamme qui penche quand on souffle =================
D.chose('pi_bougie', (v) => ({
  fond: v.c, tete: { A: 0.44, H: 1.08, D: 1, m: 6, n: 2 }, yeux: [[0.19, 0.5, 0.094, 0.134]], paupiere: eclat(v.c, 0.88), bouche: { y: 0.33, l: 0.36 }, joues: { x: 0.31, y: 0.37, l: 0.14, c: '#FFA07A' }, bras: { y: 0.36, c: v.c, main: eclat(v.c, 0.94) }, pattes: { c: v.or || '#E0B04A', x: 0.17 }, jambe: 0.28,
  peindreT(t) { t.bande(0.92, 1.1, eclat(v.c, 1.08)); t.bande(0, 0.07, v.or || '#E0B04A'); },
  batir(p) {
    const H = p.T.H, c = eclat(v.c, 1.06), o = v.or || '#E0B04A'; p.tete.add(p.piece(geo.tore(0.2, TAU, 34), c, { p: [0, H - 0.05, 0], r: [PI / 2, 0, 0], s: [0.4, 0.4, 0.44] }, 'vernis'), p.piece(geo.cyl(1, 0.86, 36), o, { p: [0, -0.01, 0], s: [0.66, 0.05, 0.66] }, 'metal'), p.piece(geo.tore(0.07, TAU, 40), o, { p: [0, 0.015, 0], r: [PI / 2, 0, 0], s: [0.66, 0.66, 0.5] }, 'metal'), p.piece(geo.tore(0.2), o, { p: [-0.75, 0.02, 0], s: [0.1, 0.1, 0.12] }, 'metal'));
    for (const [a, l] of [[-0.95, 0.2], [0.75, 0.3], [1.5, 0.16], [2.6, 0.26], [-2.1, 0.32], [-0.5, 0.1]]) { const x = 0.445 * S(a), z = 0.445 * C(a); p.tete.add(p.piece(fuseau([[x, H - 0.04, z], [x * 1.02, H - 0.04 - l * 0.6, z * 1.02], [x * 1.01, H - 0.04 - l, z * 1.01]], 0.045, 0.058, { seg: 12, cotes: 10 }), c, {}, 'vernis')); }
    p.tete.add(p.piece(fuseau([[0, H - 0.02, 0], [0.01, H + 0.06, 0], [0.03, H + 0.11, 0]], 0.016, 0.012, { seg: 8, cotes: 6 }), '#3A2E2A')); const f = p.groupe(p.tete, 0.02, H + 0.1, 0), F = [['#FF8A2A', 0.12, 0.24, 'lueur'], ['#FFD23A', 0.082, 0.17, 'lueur'], ['#FFF6D0', 0.045, 0.095, 'lueur']].map(([k, r, h], i) => { const m = libre(p.piece(geo.meche(), k, { p: [0, h * 0.55, i * 0.045], ombre: false }, 'lueur')); m.userData.q = [r, h]; f.add(m); return m; }), ha = libre(p.piece(geo.boule(20), '#FFD88A', { p: [0, 0.14, -0.2], ombre: false }, 'halo')); f.add(ha);
    suivre(p, 'ai', (k, t) => { const u = max(-0.85, min(1.4, k)), n = 1 + 0.09 * S(t * 13) + 0.06 * S(t * 21); F.forEach((m, i) => { const [r, h] = m.userData.q, g = max(0.12, 1 + 0.55 * u) * (n + 0.03 * S(t * 17 + i)); m.scale.set(r * (0.9 + 0.2 * u), h * g, r * 0.7); m.position.y = h * 0.62 * g; }); f.rotation.z = 0.12 * S(t * 2.3) + (p.vent || 0); const r = 0.26 * max(0.2, 1 + 0.5 * u) * (0.95 + 0.05 * S(t * 9)); ha.scale.set(r, r, 0.02); });
  },
}), 'Cire d’abeille #F7D98A | Ivoire #FFF3DC | Prune #A98AE0', {
  f: 280, v: 'oueo', vit: 0.95, repos: MR.respire(1.1), pense: MP.gratte(6), repondu: MA.sifflote(), joie: MJ.applaudit('eclat'), peine: MT.fond(), salut: MS.courbette(),
  tic: manie(3, (e, p, x, k, s) => { const c = k < 0.45; p.ai = c ? -0.8 * e : 1.1 * e; deux(p, c ? surSoi(x, 0.12, 0.28, 0.12, -1) : HAUT); p.gy = 0.9; p.yeux = c ? 'triste' : 'joie'; p.bouche = c ? 'oh' : 'rire'; p.dx = c ? 0.012 * S(s * 30) * e : 0; x.une('v', k > 0.08, () => x.dire('souffle')); x.une('f', !c, () => { x.dire('flamme'); jailli(x, 'eclat', 4); }); }), // un courant d'air… ouf, elle tient
  bis: manie(2.6, (e, p, x, k, s) => { p.ry = 0.5 * S(s * 1.8) * e; p.ai = 0.5 * e; p.g = va(p.g, HAUT, e * 0.8); p.yeux = 'mi'; p.gy = 0.5; x.une('h', k > 0.2, () => x.dire('hum')); }), // elle éclaire un peu partout
});
void floor;
