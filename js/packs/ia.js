// Pack « Les visages de l'IA » : les pionnières et pionniers. Des figurines affectueuses ; les répliques sont des clins d'œil, pas des citations.
// Les personnes d'aujourd'hui sont à part, dans ia-vivants.js : si ce fichier manque, le pack marche sans elles.
import { THREE, geo, fuseau, relief, forme, eclat, cloche, va, bat, saut, tour, vise, hanche, devant, luit, surHabit, coupe, souliers, escarpins, poli, chaque, pas, PENSE, ATTEND, PEINE, SALUT, image, parts, verre, droit, mainG, registre, jeu, REPOS, JOIE, TIC, geste, prise, panneau, ardoise, livre, papiers, besicles, cylindre, boiteA, bouleA, cuir, cotes, OR, NUIT, COSTUME, TOILES, texte, fond, MONO, SERIF, arriere, hautFront, crans, crop, doux } from './vedettes.js';
import { CORPS as G, ROBES as RG, CARACTERES as CG } from './genies.js';

const { sin: S, cos: C, PI, abs, max, min, floor } = Math, TAU = PI * 2;
export const { CORPS, ROBES, CARACTERES, fiche } = registre();
// Un neurone : le noyau, ses dendrites, et le long axone ; l'influx passe
export function neurone(p, g, c = '#F28AA0', c2 = '#FFE27A', k = 1) {
  const G0 = p.groupe(g); G0.scale.setScalar(k); G0.add(p.piece(geo.boule(18), c, { s: [0.085, 0.08, 0.075] }, 'vernis'), p.piece(geo.boule(12), eclat(c, 0.7), { p: [0.02, 0.01, 0.055], s: 0.035 }, 'vernis'));
  for (let i = 0; i < 6; i++) { const a = 0.5 + i * 0.75, l = 0.17 + 0.03 * (i % 2); G0.add(p.piece(fuseau([[0, 0, 0], [C(a) * l * 0.6, S(a) * l * 0.6, 0.02], [C(a + 0.25) * l, S(a + 0.25) * l, 0]], 0.036, 0.008), c, {}, 'vernis'), p.piece(geo.boule(8), c2, { p: [C(a + 0.25) * l, S(a + 0.25) * l, 0], s: 0.018, ombre: false }, 'vernis')); }
  const A = [[0, -0.05, 0], [0.03, -0.16, 0], [-0.02, -0.28, 0], [0.02, -0.38, 0]]; G0.add(p.piece(fuseau(A, 0.03, 0.016), c, {}, 'vernis')); const e = luit(p, G0, geo.boule(10), c2, { s: 0.03 }), L = new THREE.CatmullRomCurve3(A.map((q) => new THREE.Vector3(...q))); p.anime((t, dt, q) => { L.getPoint((t * (0.7 + max(0, q.ai))) % 1, e.position); }); return G0;
}

// ================= Alan Turing : le ruban infini, la course de fond, et la tasse attachée au radiateur =================
fiche('turing', (v) => ({
  peau: '#F3CDB4', corpulence: 'athletique', taille: 2.7, coupe: 'raie', cheveux: '#33241E', regard: 'amande', iris: 'bleu', sourcils: 'epais', nez: 'rond', bouche: { l: 0.28 }, vetements: COSTUME(v.c, { cravate: v.cravate || '#2F4A6E', pantalon: v.pantalon || '#5A5A62', motif: 'pied' }),
  plus(p) {
    cuir(p, '#4A3426'); const g = prise(p, 0, 0.14, 0.07); g.rotation.y = -0.1; g.add(p.piece(geo.boite(0.2), '#8A5A32', { s: [0.24, 0.24, 0.12] }, 'cuir'), p.piece(geo.boite(0.2), '#2E2A33', { p: [0, 0.03, 0.05], s: [0.15, 0.12, 0.05] }, 'metal')); const n = '0110100110010110'; const r = image(p, g, 0.72, 0.09, (q, W, Q) => { fond('#FFFBEF')(q, W, Q); q.strokeStyle = '#8A8494'; q.lineWidth = 4; for (let i = 0; i < 16; i++) { q.strokeRect((i * W) / 16, 3, W / 16, Q - 6); texte(q, n[i], (i + 0.5) * (W / 16), Q * 0.54, Q * 0.66, NUIT, { police: MONO }); } }, { p: [0, 0.03, 0.084] }, { res: 1024 }); r.userData.libre = true; p.anime((t, dt, q) => { r.position.x = 0.09 * S(t * 0.9) + 0.14 * S(t * 5) * max(0, q.ai); }); g.add(p.piece(geo.cone(8), '#D3324A', { p: [0, 0.095, 0.095], r: [PI, 0, 0], s: [0.02, 0.05, 0.012] }, 'vernis')); // la machine lit, écrit, recule
  },
}), 'Tweed brun #7A6550 | Bleu de Bletchley #46597A cravate=#8E3A3E | Vert d’Oxford #55705E cravate=#D9A53A pantalon=#4A4438', {
  f: 150, v: 'aeia', vit: 1.15, d: 'porte', repos: REPOS.curieux(0.9), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.poing('g'), peine: PEINE.epaules(), tic: TIC.objet('clic', 'eclat'), salut: SALUT.main('g'),
  bis: geste(3, (e, p, x, k, s) => { pas(p, s, 13, e); const a = S(s * 13); p.g = va(p.g, [0.5, -1.4, 0.9 * a, 0.95], e); p.d = va(p.d, [0.5, -1.4, -0.9 * a, 0.95], e); p.tx = 0.08 * e; p.dx = 0.3 * S(k * TAU) * e; p.ry = 0.9 * C(k * TAU) * e; p.yeux = 'ouvert'; p.bouche = 'oh'; p.b = 0.6; chaque(x, s, 0.24, () => x.dire('tapote')); x.une('h', k > 0.5, () => x.emettre('goutte', 3, { y: x.hauteur * 0.9, large: 0.3 })); }), // il courait le marathon
});

// ================= Ada Lovelace : la même que dans « Génies », prêtée par le pack =================
CORPS.ada = G.lovelace; ROBES.ada = RG.lovelace; CARACTERES.ada = { ...CG.lovelace, gestes: { ...CG.lovelace.gestes } };

// ================= Warren McCulloch : la grande barbe, le premier neurone de papier (1943) =================
fiche('mcculloch', (v) => ({
  peau: '#EFC6AA', corpulence: 'moyenne', taille: 2.8, coupe: arriere, cheveux: v.poil || '#D8D3CC', pilosite: 'longue', regard: 'etires', iris: 'gris', sourcils: 'broussailleux', nez: 'long', rides: true, bouche: { l: 0.26 }, vetements: COSTUME(v.c, { gilet: true, noeud: '#7A2E3A', motif: 'raiesfines' }),
  plus(p) { cuir(p, '#2E2220'); const g = prise(p, 0, 0.3, 0.08); neurone(p, g, v.n || '#F28AA0'); },
}), 'Gris de Yale #6A6E7C | Brun logique #7A5A42 n=#7FC8E8 | Bleu cybernétique #3E5478 poil=#8A6A4E n=#A8E07A', {
  f: 110, w: 'sawtooth', v: 'oaeo', grave: true, vit: 0.9, d: 'porte', repos: REPOS.digne(), pense: PENSE.ciel('g'), repondu: ATTEND.bras(), joie: JOIE.brandit('eclair', 'eclat'), peine: PEINE.front('g'), tic: TIC.barbe('g'), salut: SALUT.main('g'),
  bis: geste(2.8, (e, p, x, k, s) => { const q = floor(s * 3.4) % 2; p.d = va(p.d, devant(x, 0.36, 1.0, 0.5, -0.8), e); p.g = va(p.g, devant(x, 0.3, 0.95 + 0.1 * q, 0.5, -0.7), e); p.ai = 2 * e; p.yeux = q ? 'ouvert' : 'mi'; p.bouche = q ? 'oh' : 'repos'; chaque(x, s, 0.3, (n) => x.dire('bip', n % 2)); chaque(x, s, 0.6, () => x.emettre('eclair', 1, { x: 0.35, y: x.hauteur * 0.75, z: 0.4, large: 0.2 })); }), // tout ou rien : il s'allume, il s'éteint
});

// ================= Walter Pitts : à douze ans, trois jours enfermé dans une bibliothèque avec les Principia =================
fiche('pitts', (v) => ({
  peau: '#F6D4BE', corpulence: 'menue', taille: 2.6, coupe: hautFront, cheveux: '#2A211F', regard: 'grands', iris: 'brun', sourcils: 'epais', nez: 'long', bouche: { l: 0.24 }, vetements: COSTUME(v.c, { cravate: v.cravate || '#3E5478', pantalon: '#4A4A54' }),
  plus(p) { cuir(p, '#3A2A22'); besicles(p, '#2A2430', { k: 1.12 }); livre(p, ['PRINCIPIA', 'MATHE-', 'MATICA'], v.livre || '#7A2E3A', { t: 40, h: 0.44 }); const m = mainG(p, 0, -0.02, 0.08); for (let i = 0; i < 2; i++) m.add(p.piece(geo.boite(0.08), i ? '#3E5A78' : '#8A6A3A', { p: [0, 0.05 + i * 0.075, 0], r: [0, 0.2 * i, 0], s: [0.32, 0.07, 0.22] }, 'cuir')); },
}), 'Ardoise #56607A | Sable #B09A78 cravate=#7A2E3A livre=#3E5478 | Aubergine #5E4A6A cravate=#D9A53A livre=#4E7A5A', {
  f: 180, v: 'eieo', vit: 1.1, d: 'porte', g: (x) => devant(x, 0.36, 0.56, 0.24, -1), repos: REPOS.timide(), pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.saute('etoile'), peine: PEINE.dos(), tic: TIC.lunettes('g'), bis: TIC.ecrit('g'), salut: SALUT.main('g', 1.8),
});

// ================= Frank Rosenblatt : le perceptron, ses quatre cents cellules et son bouquet de fils (1957) =================
fiche('rosenblatt', (v) => ({
  peau: '#F1C9AC', corpulence: 'moyenne', taille: 2.7, coupe: 'raie', cheveux: '#241C1C', regard: 'ronds', iris: 'brun', sourcils: 'epais', nez: 'rond', bouche: { l: 0.32, style: 'sourire' }, vetements: [['pantalon', { c: '#4A4A54', ceinture: '#1C1A22' }], ['chemise', { c: '#FFFFFF', cravate: v.cravate || '#7A2E3A', manche: 0.6 }]],
  plus(p) {
    cuir(p); besicles(p, '#2A2430', { f: 'rect', k: 1.15, ep: 0.2 }); const g = prise(p, 0, 0.22, 0.06); g.rotation.y = -0.12; panneau(p, g, 0.42, 0.42, (q, W, Q) => { fond('#3A4356')(q, W, Q); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const A = abs(i - 3.5) < 4 - j * 0.02 && (j === 1 || j === 6 ? i > 1 && i < 6 : (i === 1 || i === 6) && j > 1 && j < 6); q.fillStyle = A ? '#FFD25E' : '#5E6A86'; q.beginPath(); q.arc(W * (0.12 + i * 0.109), Q * (0.12 + j * 0.109), 10, 0, 7); q.fill(); } }, { cadre: '#8E95A6', mat: 'metal', ep: 0.06 });
    const K = ['#E8384F', '#FFC233', '#4FA0E0', '#6FC86A', '#F59AC0', '#FFFFFF']; for (let i = 0; i < 9; i++) { const a = -0.2 + i * 0.05, b = -0.18 + ((i * 5) % 9) * 0.045; g.add(p.piece(fuseau([[a, 0.17, 0.03], [a * 0.8, 0.02, 0.12 + 0.01 * (i % 3)], [b, -0.24, 0.05], [b * 0.7, -0.32, 0.02]], 0.008, 0.008, { seg: 18, cotes: 6 }), K[i % 6], { ombre: false }, 'vernis')); } // le Mark I
  },
}), 'Chemise de Cornell #8E3A4A | Cravate marine #3E5A8E cravate=#3E5A8E | Cravate olive #7A8A4A cravate=#7A8A4A', {
  f: 170, v: 'aoei', vit: 1.05, d: 'porte', repos: REPOS.curieux(1), pense: PENSE.doigt('g'), repondu: ATTEND.fier(), joie: JOIE.brandit('eclat', 'bip'), peine: PEINE.epaules(), bis: TIC.lunettes('g'), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const q = floor(k * 3.2); p.d = va(p.d, devant(x, 0.3, 0.8, 0.5, -0.9), e); p.g = va(p.g, vise(x, -0.06 + 0.06 * S(s * 9), x.c.pivot - 0.06, 0.8, -0.9), e); p.tx = 0.1 * e; p.gx = 0.5; p.gy = -0.4; p.yeux = q >= 2 ? 'joie' : 'mi'; p.bouche = q >= 2 ? 'rire' : 'plat'; p.tz = q === 1 ? -0.08 : 0.08; x.une('a', k > 0.2, () => x.dire('panne')); x.une('b', k > 0.62, () => { x.dire('bip', 3); x.emettre('etoile', 3, { x: 0.3, y: x.hauteur * 0.7, z: 0.4, large: 0.2 }); }); }), // il se trompe, il corrige les poids, il a juste
});

// ================= Claude Shannon : le jongleur sur monocycle, sa souris Thésée et son labyrinthe =================
fiche('shannon', (v) => ({
  peau: '#F2CDB6', corpulence: 'menue', taille: 2.9, coupe: arriere, cheveux: v.cheveux || '#B9B6BA', regard: 'amande', iris: 'bleu', sourcils: 'naturels', nez: 'long', rides: true, bouche: { l: 0.32, style: 'sourire' }, vetements: COSTUME(v.c, { cravate: v.cravate || '#C8503E', pantalon: '#4E4A56' }),
  plus(p) {
    cuir(p, '#3A2A22'); const g = prise(p, 0, 0.04, 0.1); g.add(p.piece(geo.boite(0.15), '#E9DFC8', { p: [0, -0.02, 0], s: [0.3, 0.03, 0.22] }), p.piece(geo.boule(18), '#B9C0CE', { p: [0, 0.05, 0], s: [0.06, 0.055, 0.1] }, 'metal'), p.piece(fuseau([[0, 0.04, -0.09], [0.05, 0.05, -0.17], [0, 0.09, -0.24]], 0.01, 0.006), '#C98F4A', {}, 'metal')); cotes((s) => { g.add(p.piece(geo.boule(10), '#8E95A6', { p: [s * 0.045, 0.1, 0.05], s: [0.03, 0.03, 0.01] }, 'metal'), p.piece(geo.boule(6), NUIT, { p: [s * 0.022, 0.07, 0.09], s: 0.009, ombre: false }), p.piece(fuseau([[0, 0.05, 0.1], [s * 0.05, 0.05, 0.12], [s * 0.09, 0.07, 0.11]], 0.003, 0.002), '#C98F4A', { ombre: false }), p.piece(geo.boite(0.1), '#D9A53A', { p: [s * 0.12, 0.04, 0], s: [0.012, 0.09, 0.2] })); }); // Thésée, la souris de cuivre
    // les trois balles : elles s'envolent avec le canal « qu »
    const B = ['#E8384F', '#FFC233', '#4FA0E0'].map((c) => { const m = p.piece(geo.boule(14), c, { s: 0.055 }, 'vernis'); m.userData.libre = true; p.objet.add(m); return m; }); p.anime((t, dt, q) => { const k = max(0, q.qu); B.forEach((m, i) => { m.visible = k > 0.1; const u = (t * 0.8 + i / 3) % 1, h = p.hauteur; m.position.set(0.34 * C(u * TAU), h * 0.42 + (h * 0.78) * (u < 0.5 ? 4 * u * 2 * (1 - u * 2) * 0.5 : 0.04), 0.62); }); });
  },
}), 'Gris bit #7A8090 | Bleu signal #46648E cravate=#F2C24A | Vert bruit blanc #5E7A66 cravate=#8E3A4A cheveux=#4A3A32', {
  f: 155, v: 'aeoe', vit: 1, d: 'porte', repos: REPOS.calme(1.3, 1.4), pense: PENSE.tempe('g'), repondu: (t, p, x) => { p.qu = 1; p.g = devant(x, 0.24, 0.62 + 0.12 * bat(t * 5), 0.4, -0.8); p.d = devant(x, 0.24, 0.62 + 0.12 * bat(t * 5 + 1.5), 0.4, -0.8); p.gy = 0.8; p.gx = S(t * 5) * 0.6; p.tx = -0.12; p.dx = 0.05 * S(t * 1.7); p.rz = 0.04 * S(t * 1.7); }, joie: JOIE.danse(5, 'confetti'), peine: PEINE.epaules(), tic: TIC.jongle(null, 3.4), bis: TIC.objet('bip', 'hein'), salut: SALUT.main('g'),
});

// ================= Allen Newell : la première machine qui démontre un théorème, et une architecture de l'esprit =================
fiche('newell', (v) => ({
  peau: '#EFC4A6', corpulence: 'ronde', taille: 2.8, coupe: 'degarni', cheveux: v.cheveux || '#5A463A', regard: 'ronds', iris: 'brun', sourcils: 'broussailleux', nez: 'large', rides: true, bouche: { l: 0.38, style: 'sourire' }, vetements: [['pantalon', { c: '#4E5262', ceinture: '#1C1A22' }], ['chemise', { c: v.c, manche: 0.55 }]],
  plus(p) { cuir(p); besicles(p, '#33262A', { f: 'rect', k: 1.2, ep: 0.2 }); ardoise(p, (q, W, Q) => { fond('#2E5A48')(q, W, Q); q.strokeStyle = '#EAF6EC'; q.lineWidth = 7; const P = [[0.5, 0.18], [0.26, 0.48], [0.74, 0.48], [0.14, 0.8], [0.38, 0.8], [0.62, 0.8], [0.86, 0.8]]; for (const [a, b] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]) { q.beginPath(); q.moveTo(W * P[a][0], Q * P[a][1]); q.lineTo(W * P[b][0], Q * P[b][1]); q.stroke(); } P.forEach(([x, y], i) => { q.fillStyle = i === 5 ? '#FFC233' : '#EAF6EC'; q.beginPath(); q.arc(W * x, Q * y, 17, 0, 7); q.fill(); }); }); }, // l'arbre de recherche
}), 'Chemise bleue #8FB0D8 | Chemise jaune #F2D27A | Chemise brique #C8785A cheveux=#B8B2AE', {
  f: 125, w: 'sawtooth', v: 'oaoe', vit: 1.05, grave: true, d: 'porte', repos: REPOS.presse(3), pense: PENSE.marche(1), repondu: ATTEND.fier(), joie: JOIE.poing('g'), peine: PEINE.front('g'), tic: TIC.mains(2.8), bis: TIC.compte('g'), salut: SALUT.main('g'),
});

// ================= Herbert Simon : prix Nobel de la décision « assez bonne », joueur d'échecs =================
fiche('simon', (v) => ({
  peau: '#F1CBB0', corpulence: 'moyenne', taille: 2.6, coupe: 'raie', cheveux: v.cheveux || '#A9A6AA', regard: 'etires', iris: 'gris', sourcils: 'epais', nez: 'large', rides: true, bouche: { l: 0.32, style: 'sourire' }, vetements: COSTUME(v.c, { cravate: v.cravate || '#D9A53A', pantalon: '#4A4A54' }),
  plus(p) {
    cuir(p); besicles(p, '#5A4A46', { f: 'rect', k: 1.12 }); const g = prise(p, 0, 0.0, 0.1), B = p.groupe(g); B.rotation.set(0.42, 0.5, 0); B.add(p.piece(geo.boite(0.1), '#6E4426', { s: [0.42, 0.035, 0.42] }, 'cuir')); image(p, B, 0.38, 0.38, (q, W) => { for (let i = 0; i < 64; i++) { q.fillStyle = (i + floor(i / 8)) % 2 ? '#8A5A32' : '#F6E7C8'; q.fillRect(((i % 8) * W) / 8, (floor(i / 8) * W) / 8, W / 8, W / 8); } }, { p: [0, 0.02, 0], r: [-PI / 2, 0, 0] });
    for (const [x, z, h, c] of [[-0.1, -0.05, 0.12, '#FFF8EA'], [0.02, 0.07, 0.08, '#FFF8EA'], [0.12, -0.1, 0.13, '#33262A'], [-0.02, -0.14, 0.08, '#33262A'], [0.14, 0.06, 0.08, '#33262A']]) B.add(p.piece(geo.cone(12), c, { p: [x, 0.02 + h * 0.45, z], s: [0.03, h, 0.03] }, 'vernis'), p.piece(geo.boule(10), c, { p: [x, 0.02 + h * 0.95, z], s: 0.024 }, 'vernis'));
  },
}), 'Gris Carnegie #6E7486 | Brun Nobel #7E604A cravate=#3E5A8E | Bleu décision #3E5A82 cravate=#C8503E cheveux=#5A463A', {
  f: 145, v: 'eaeo', vit: 1, d: 'porte', repos: REPOS.calme(1, 0.9), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.applaudit('etoile'), peine: PEINE.epaules(), tic: TIC.hausse(2.2), bis: TIC.doigt('g'), salut: SALUT.main('g'),
});

// ================= Margaret Masterman : le sens des mots, un thésaurus sur fiches perforées, une école dans un cottage =================
fiche('masterman', (v) => ({
  peau: '#F4D2BE', corpulence: 'moyenne', taille: 2.3, coupe: crop, cheveux: v.cheveux || '#C9C4C2', regard: 'amande', iris: 'vert', cils: 'naturels', sourcils: 'arques', nez: 'long', rides: true, levres: '#B85A62', bouche: { l: 0.32, style: 'sourire' }, vetements: [['jupe', { c: '#5A5468', long: 0.34, evase: 0.12, plis: 7 }], ['chemise', { c: '#FFF8EC' }], ['cardigan', { c: v.c, c2: eclat(v.c, 0.8) }]],
  plus(p) {
    cuir(p, '#6E4A3A'); const F = p.groupe(p.gC); F.add(p.piece(p.C.anneau(p.C.H * 0.86, 0.06, 0.03), v.foulard || '#E0A83A', {}, 'soyeux')); // le foulard
    const g = prise(p, 0, 0.2, 0.06); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.2; g.add(p.piece(geo.boite(0.04), i % 2 ? '#FFF3D6' : '#F6E0B0', { p: [S(a) * 0.12, 0.02 + 0.03 * C(a), i * 0.012], r: [0, 0, -a], s: [0.17, 0.38, 0.007] })); } image(p, g, 0.15, 0.35, (q, W, Q) => { fond('#FFF6DE')(q, W, Q); ['arbre', 'bois', 'forêt', 'feuille'].forEach((m, i) => texte(q, m, W / 2, Q * (0.14 + i * 0.13), 54, i === 1 ? '#C8503E' : NUIT, { police: SERIF, l: W * 0.86 })); q.fillStyle = NUIT; for (let i = 0; i < 20; i++) if ((i * 7) % 3) q.fillRect(W * (0.12 + (i % 5) * 0.17), Q * (0.68 + floor(i / 5) * 0.075), W * 0.08, Q * 0.045); }, { p: [S(0.4) * 0.12, 0.05, 0.056], r: [0, 0, -0.4] });
  },
}), 'Cardigan bruyère #8A6A9A | Cardigan mousse #6E8A62 foulard=#C8503E | Cardigan rouille #B8683E foulard=#4E8A8A cheveux=#7A5A46', {
  f: 240, v: 'oeae', vit: 0.95, d: 'porte', repos: REPOS.digne(), pense: PENSE.ciel('g'), repondu: ATTEND.bras(), joie: JOIE.applaudit('etoile'), peine: PEINE.front('g'), tic: TIC.objet('froufrou', 'hein', 2.6), bis: TIC.doigt('g'), salut: SALUT.main('g'),
});

poli(Object.fromEntries(Object.entries(CARACTERES).filter(([k]) => k !== 'ada')));
