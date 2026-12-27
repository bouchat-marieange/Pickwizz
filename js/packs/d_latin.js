// Pack « Latin » : rosa la rose, la toge sur le survêt, la tablette, Cicéron et une colonne qui se tient droite.
import { geo, fuseau, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, livre, enMainG, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, HAUT, HANCHES } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('la_rosa', 'robe=p2 taille=t3 corpulence=sablier coupe=boucleslongues cheveux=brunfonce regard=felins iris=brun fard=liner sourcils=arques cils=longs habit=drape bas=longue pieds=sandales tete=laurier main=parchemin', {
  f: 235, v: 'oaei', vit: 0.95, repos: REPOS.digne(), pense: PENSE.ciel('g'), repondu: ATTEND.fier(), joie: JOIE.tourne('petale'), peine: PEINE.front('g'), bis: TIC.cheveux('g'), salut: SALUT.reverence('g'),
  tic: geste(3.4, (e, p, x, k, s) => { const n = floor(s * 2) % 2; p.g = va(p.g, devant(x, n ? 0.6 : 0.25, 0.9, 0.62, -0.5), e); p.px = 0.07 * (n ? 1 : -1) * e; p.tz = 0.1 * (n ? 1 : -1) * e; p.yeux = 'mi'; p.bouche = S(s * 11) > 0 ? 'parle' : 'oh'; chaque(x, s, 0.5, (i) => { x.dire('parle', 1); if (i % 2) x.emettre('petale', 1, { x: -0.4, y: x.hauteur * 0.8 }); }, 0.3); }), // rosa, rosa, rosam…
});
D.gens('la_marius', 'robe=p3 taille=t2 corpulence=athletique coupe=frange cheveux=brunclair regard=etires iris=vert habit=survetement pieds=sandales tete=laurier cou=medaille main=gobelet equipe=bordeaux', {
  f: 170, v: 'auie', vit: 1.15, repos: REPOS.calme(1.3, 1.5), pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.poing('g', 'confetti'), peine: PEINE.dos(), bis: TIC.boit('d', 2.4), salut: SALUT.doigts('g'),
  tic: geste(2.6, (e, p, x, k, s) => { p.g = va(p.g, [1.75, -0.05, 0.6, 1.18], e); p.tx = -0.1 * e; p.e = 1 + 0.05 * e; p.yeux = k > 0.7 ? 'ouvert' : 'mi'; p.gx = k > 0.7 ? 0.9 * S(s * 9) : 0; p.bouche = k > 0.7 ? 'grimace' : 'repos'; x.une('f', k > 0.14, () => x.dire('fanfare')); x.une('o', k > 0.72, () => x.dire('hum')); }), // Ave ! … euh, et après ?
});
D.gens('la_flavia', 'robe=p5 taille=t0 corpulence=moyenne coupe=puffs cheveux=noir regard=grands iris=brun habit=drape pieds=sandales tete=fleurcheveux main=ardoise', {
  f: 370, v: 'iaia', vit: 1.25, repos: REPOS.curieux(1.1), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.saute('etoile', 5.6), peine: PEINE.larmes(), tic: TIC.ecrit('d', 2.6), bis: TIC.compte('g'), salut: SALUT.main('g', 1.6),
});
// ================= Cicéron : la toge à bande pourpre, le front dégagé, un rouleau dans chaque main =================
D.fiche('la_ciceron', (v) => ({
  peau: '#E8BD9A', corpulence: 'ronde', taille: 2.8, coupe: 'degarni', cheveux: v.poil || '#9A948C', regard: 'amande', iris: 'brun', sourcils: 'epais', nez: 'large', rides: true, bouche: { l: 0.3 },
  vetements: [['toge', { c: v.c, c2: v.bande || '#8E2F5A' }]], chaussures: 'sandales', porte: { main: 'parchemin' },
  plus(p) { const g = enMainG(p, 0, 0.06, 0.05); g.add(p.piece(geo.cyl(1, 1, 18), '#F2DFB2', { r: [0, 0, PI / 2], s: [0.052, 0.3, 0.052] }, 'toile'), ...[-1, 1].map((s) => p.piece(geo.boule(12), '#B9793E', { p: [s * 0.17, 0, 0], s: 0.034 }, 'vernis')), p.piece(geo.tore(0.16), '#C8323E', { r: [0, PI / 2, 0], s: 0.056 }, 'soyeux')); },
}), 'Toge blanche #FBF7EC | Toge sable #E9D8B4 bande=#3F5F8E | Toge grise #D5D8DE bande=#B8323E poil=#5A4636', {
  f: 128, w: 'sawtooth', v: 'oaue', vit: 0.95, repos: REPOS.digne(), pense: PENSE.marche(0.95), repondu: ATTEND.fier(), joie: JOIE.brandit('confetti', 'bravo'), peine: PEINE.colere(), bis: TIC.doigt('g'), salut: SALUT.main('g', 2.2),
  tic: geste(3.4, (e, p, x, k, s) => { const n = floor(k * 4); p.g = va(p.g, [enLair(x, 0.5, 1.45), devant(x, 0.7, 0.8, 0.5, -0.4), enLair(x, 0.35, 1.6), devant(x, 0.1, 0.72, 0.4, -1.1)][n] || p.g, e); p.tx = n === 2 ? -0.18 * e : 0; p.bouche = n < 3 ? (S(s * 12) > 0 ? 'parle' : 'rire') : 'repos'; p.yeux = n < 3 ? 'fache' : 'ferme'; p.dy = n === 2 ? 0.04 * e : 0; x.une('p', k > 0.1, () => x.dire('parle', 6)); x.une('q', k > 0.52, () => x.dire('parle', 4)); x.une('b', k > 0.78, () => x.dire('bravo')); }), // une plaidoirie en trois temps
});
// ================= Columna : fût cannelé, chapiteau à volutes, lierre sur l'épaule =================
D.chose('la_colonne', (v) => ({
  matiere: 'os', fond: v.c, tete: { A: 0.42, H: 1.1, D: 1, m: 9, n: 2.2 }, yeux: [[0.185, 0.55, 0.09, 0.13]], paupiere: eclat(v.c, 0.86), bouche: { y: 0.38, l: 0.34 }, joues: { x: 0.28, y: 0.41, l: 0.14, c: '#F2A48E' }, bras: { y: 0.46, c: v.c, main: eclat(v.c, 0.94) }, pattes: { c: eclat(v.c, 0.88), x: 0.19 },
  peindreT(t) { const b = eclat(v.c, 0.85); for (let i = 0; i < 16; i++) { const d = ((i + 0.5) / 16) * 2 - 1, l = Math.abs(d) < 0.24; for (const [a, z] of l ? [[0.1, 0.27], [0.76, 0.98]] : [[0.1, 0.98]]) t.trait([[d, a], [d, z]], 0.034, b, { tour: true }); } },
  batir(p) {
    const H = p.T.H, m = eclat(v.c, 1.02), M = 'os'; for (const [y, r, h] of [[0.03, 0.49, 0.09], [0.11, 0.455, 0.05]]) p.tete.add(p.piece(geo.tore(0.12, TAU, 40), m, { p: [0, y, 0], r: [PI / 2, 0, 0], s: [r, r, h * 5] }, M)); p.tete.add(p.piece(geo.boite(0.1), m, { p: [0, -0.01, 0], s: [1.02, 0.07, 0.98] }, M), p.piece(geo.boite(0.1), m, { p: [0, H + 0.17, 0], s: [1.12, 0.08, 0.9] }, M), p.piece(geo.cyl(1, 0.92, 30), m, { p: [0, H + 0.03, 0], s: [0.44, 0.16, 0.42] }, M));
    p.paire((s) => { const g = p.groupe(p.tete, s * 0.44, H + 0.03, 0); for (const z of [0.36, -0.36]) g.add(p.piece(fuseau(tour(26, (u) => { const a = u * TAU * 2.1, r = 0.15 * (1 - u * 0.86); return [-s * r * S(a), r * C(a), 0]; }), 0.034, 0.022, { seg: 46, cotes: 8 }), m, { p: [0, 0, z] }, M), p.piece(geo.boule(12), v.or || '#E8C46A', { p: [0, 0, z], s: [0.032, 0.032, 0.036] }, 'metal')); g.add(p.piece(geo.cyl(1, 1, 20), eclat(v.c, 0.95), { r: [PI / 2, 0, 0], s: [0.12, 0.7, 0.12] }, M)); return g; });
    const l = p.groupe(p.tete, 0.2, H - 0.02, 0.38); [[0, 0], [0.06, -0.1], [0.12, -0.2], [0.1, -0.32], [0.16, -0.42]].forEach(([x, y], i) => l.add(p.piece(geo.boule(12), i % 2 ? '#5FA85E' : '#7BC46A', { p: [x, y, 0.035 - i * 0.012], r: [0.3, 0.3, i % 2 ? 0.7 : -0.7], s: [0.05, 0.062, 0.016] }, 'feuille'))); p.ballant(l, { force: 0.25 });
    const oiseau = p.groupe(p.tete, -0.22, H + 0.21, 0.1); oiseau.add(p.piece(geo.boule(18), '#8FB6E8', { p: [0, 0.07, 0], s: [0.085, 0.08, 0.11] }, 'velours'), p.piece(geo.boule(14), '#8FB6E8', { p: [0, 0.14, 0.07], s: 0.058 }, 'velours'), p.piece(geo.cone(10), '#F2A23A', { p: [0, 0.135, 0.135], r: [PI / 2, 0, 0], s: [0.018, 0.045, 0.014] })); p.paire((s) => { const q = p.piece(geo.boule(8), '#221A2A', { p: [s * 0.026, 0.155, 0.117], s: 0.011 }, 'vernis'); oiseau.add(q); return q; });
    suivre(p, 'ai', (k, t) => { const u = max(0, k); oiseau.position.y = H + 0.21 + 0.3 * u * bat(t * 7); oiseau.rotation.y = 0.8 * S(t * 0.7) + 2 * u * S(t * 5); });
  },
}), 'Marbre blanc #F6F1E8 | Marbre rose #F2CFC6 | Marbre vert #CFE0CF or=#D98A4A', {
  f: 190, v: 'oeua', vit: 0.85, chute: 0.08, repos: MR.digne(), pense: MP.menton(0.7), repondu: MA.croise(), joie: MJ.danse('petale', 4.8), peine: MT.tombe('boum'), salut: MS.courbette(),
  tic: manie(2.8, (e, p, x, k, s) => { p.e = 1 + 0.09 * e; deux(p, va([0.3, 0, 0, 1], HANCHES, e)); p.yeux = 'mi'; p.ty = 0.5 * S(s * 1.6) * e; p.gy = 0.6; x.une('i', k > 0.12, () => x.dire('inspire')); x.une('c', k > 0.7, () => { x.dire('fanfare'); jailli(x, 'eclat', 4); }); }), // deux mille ans, et toujours droite
  bis: manie(2.4, (e, p, x, k, s) => { p.gy = 1; p.gx = -0.6; p.g = va(p.g, HAUT, e * bat(s * 2)); p.d = va(p.d, surSoi(x, 0.06, 0.24, 0.1, -1), e); p.ai = 0.9 * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('r', k > 0.15, () => x.dire('sifflote')); }), // un oiseau s'est posé dessus
});
void livre;
