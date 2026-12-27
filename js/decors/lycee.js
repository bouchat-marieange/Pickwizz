// Le secondaire : la fabrique commune aux classes des grands. Murs sobres, un pan de couleur par matière, vitrage en bandeau, casiers,
// tableau de vrai cours et mobilier à l'échelle : l'humour est dans les détails, pas dans la frise.
//
// lycee({ id, accent, accent2, tableau, affiches: [{ t, d(q), f, e }], billets: [[f, lignes]], local, mots, embleme(P), tour, objets, socle, … })
import { piece, tableau, fenetre, affichette, billet, mot, ronde, horloge, poseur, SOLS, BANCS, AMPOULES, VUES, enseigne, geo, PI, TAU, S, C, abs, min, teinte, voile, MARINE, BLANC, TEXTE } from './ecole.js';
export * from './ecole.js';

export const NUIT = '#232842', ALU = '#C3C9D4', RANG = { '#FFC400': 0, '#1E63E9': 1, '#E32636': 2, '#14994A': 3 };
// Un tableau de cours : titre souligné, puis des lignes [texte, x, y, hauteur, encre] placées en fractions
export const cours = (titre, L, dessin, { encre = '#1F2A55', titreC = '#C2263A', police = TEXTE, h0 = 0.5 } = {}) => (P, w, h) => { P.txt(titre, -w * 0.46, h * 0.89, h0, titreC, { police, gras: '800', a: 'left', large: w * 0.8 }); P.rect(-w * 0.46, h * 0.81, w * 0.5, 0.05, titreC); L.forEach(([t, x, y, k = 0.34, f = encre, o = {}]) => P.txt(t, w * x, h * y, k, f, { police, gras: '700', a: 'left', ...o })); dessin?.(P, w, h); };
// Des axes fléchés et une courbe y = f(x) dans un cadre de l × h, à partir de (x, y)
export function axes(P, x, y, l, h, courbes = [], e = '#1F2A55') { P.trait([[x, y + h], [x, y], [x + l, y]], e, 0.06); P.poly([[x - 0.11, y + h - 0.06], [x + 0.11, y + h - 0.06], [x, y + h + 0.2]], e); P.poly([[x + l - 0.06, y - 0.11], [x + l - 0.06, y + 0.11], [x + l + 0.2, y]], e); for (const [f, c, ep = 0.08] of courbes) { const L = []; for (let i = 0; i <= 40; i++) L.push([x + (i / 40) * l, y + f(i / 40) * h]); P.trait(L, c, ep, true); } }
// Le flanc d'un socle : une bande de couleur, des mots de la matière qui en font le tour
export const bandeau = (T, bas = NUIT) => (P, l, h, c) => { P.rect(-l / 2, 0, l, h, ['v', teinte(bas, 0.06), bas]); P.rect(-l / 2, h * 0.76, l, h * 0.24, c); P.rect(-l / 2, 0, l, h * 0.09, c); const n = 10; for (let i = 0; i < n; i++) { const x = -l / 2 + ((i + 0.5) * l) / n; if (abs(x) > 0.8) P.txt(T[i % T.length], x, h * 0.43, h * 0.27, 'rgba(255,255,255,.85)', { police: TEXTE, gras: '800', large: l / n - 0.12 }); } };
// Le dessus d'un socle : un disque clair, un anneau de couleur, et le dessin de la matière (i : 0 à 3, selon la couleur)
export const disque = (dessin, fond = ['r', '#FFFFFF', '#E8ECF4']) => (P, r, c) => { P.rond(0, 0, r, c); P.rond(0, 0, r * 0.88, fond); P.anneau(0, 0, r * 0.8, voile(c, 0.35), r * 0.03); dessin?.(P, r, c, RANG[c] ?? 0); };
// Le rond de piste : un disque sobre, un tour de mots, un emblème
export const rondeau = (a, b, tour, embleme, or = '#FFFFFF') => (P) => { P.rond(0, 0, 6.2, teinte(a, -0.12)); P.rond(0, 0, 6.02, or); P.rond(0, 0, 5.92, a); P.rond(0, 0, 4.6, or); P.rond(0, 0, 4.5, ['r', teinte(b, 0.04), b]); if (tour) ronde(P, [...tour], 5.25, 0.5, '#FFFFFF', { police: TEXTE, gras: '800' }); embleme?.(P); P.rond(0, 0, 6.2, ['r', 'rgba(255,255,255,.1)', 'rgba(255,255,255,0)', 'rgba(10,10,40,.18)']); };
// Une petite image dont l'origine est au centre (pour les écrans et les étiquettes)
export const milieu = (K, l, h, u, d) => K.toile(l, h, u, (P) => P.tourne(0, h / 2, 0, () => d(P)));
export const carton = (K, l, h, d, o = {}, u = 130) => K.panneau(l, h, milieu(K, l, h, u, d), o);
// Un pupitre double et ses deux chaises
export function table(q, c = '#D8B58A', s = '#3E5C9A') { q(geo.boite(0.04), c, 0, 1.2, 0, [2.6, 0.1, 1]); for (const x of [-1.15, 1.15]) for (const z of [-0.38, 0.38]) q(geo.cyl(1, 1, 8), ALU, x, 0.58, z, [0.045, 1.16, 0.045], [0, 0, 0], 'metal'); for (const x of [-0.62, 0.62]) { q(geo.boite(0.12), s, x, 0.72, 1, [0.78, 0.09, 0.72]); q(geo.boite(0.14), s, x, 1.28, 1.36, [0.78, 0.44, 0.08], [0.14, 0, 0]); for (const k of [-0.3, 0.3]) { q(geo.cyl(1, 1, 6), ALU, x + k, 0.36, 0.76, [0.03, 0.72, 0.03], [0, 0, 0], 'metal'); q(geo.cyl(1, 1, 6), ALU, x + k, 0.62, 1.34, [0.03, 1.24, 0.03], [0, 0, 0], 'metal'); } } }
// Un plan de travail de prof, plus grand et plus net que celui des petits
export function paillasse(q, { l = 4.8, p = 1.7, h = 1.6, c = '#3B4566', dessus = '#EDEFF4' } = {}) { q(geo.boite(0.04), dessus, 0, h, 0, [l, 0.14, p]); q(geo.boite(0.03), c, 0, h * 0.5, 0.05, [l - 0.3, h - 0.12, p - 0.35]); for (let i = 0; i < 4; i++) { q(geo.boite(0.04), teinte(c, 0.07), -l * 0.36 + i * l * 0.24, h * 0.52, p / 2 - 0.12, [l * 0.22, h * 0.74, 0.05]); q(geo.boite(0.4), ALU, -l * 0.36 + i * l * 0.24, h * 0.78, p / 2 - 0.07, [l * 0.1, 0.05, 0.06], [0, 0, 0], 'metal'); } }
// Un ordinateur portable ouvert ; un écran sur pied
export function portable(q, x, y, z, c = '#59627C', e = '#BFE4FF') { q(geo.boite(0.06), c, x, y + 0.04, z, [1.05, 0.06, 0.72]); q(geo.boite(0.05), c, x, y + 0.42, z - 0.4, [1.05, 0.74, 0.06], [-0.18, 0, 0]); q(geo.boite(0.04), e, x, y + 0.43, z - 0.36, [0.94, 0.62, 0.02], [-0.18, 0, 0], 'lueur'); }
export function ecranPied(q, x, y, z, l, h, c = '#2B3148', e = '#10162E') { q(geo.boite(0.1), c, x, y + h / 2 + 0.4, z, [l, h, 0.14]); q(geo.boite(0.04), e, x, y + h / 2 + 0.4, z + 0.075, [l - 0.16, h - 0.16, 0.02]); q(geo.cyl(1, 1, 12), ALU, x, y + 0.22, z - 0.05, [0.07, 0.44, 0.07], [0, 0, 0], 'metal'); q(geo.cyl(1, 1.1, 20), c, x, y + 0.04, z, [0.42, 0.07, 0.3]); }

// Les murs, de la plinthe au plafond technique
function murs(P, D) {
  const [a, b] = D.mur, A = D.accent, B = D.accent2;
  P.rect(-38, 0, 76, 18, ['v', teinte(a, 0.03), a, b]);
  // le pan de couleur, avec ses grandes diagonales
  P.decoupe(-17.4, 0, 34.8, 12.6, () => { P.rect(-17.4, 0, 34.8, 12.6, ['v', teinte(A, 0.07), A, teinte(A, -0.05)]); P.poly([[-17.4, 0], [-9, 0], [1.6, 12.6], [-17.4, 12.6]], voile(BLANC, 0.07)); P.poly([[17.4, 12.6], [17.4, 2], [8.4, 12.6]], voile(B, 0.5)); P.poly([[-17.4, 6], [-17.4, 0], [-12.4, 0]], voile(B, 0.5)); D.motif?.(P); });
  for (const x of [-17.55, 17.35]) P.rect(x, 0, 0.2, 12.6, ['h', '#FFFFFF', ALU]);
  // le plafond : dalles, gaine, tubes, projecteur
  P.rect(-38, 12.6, 76, 5.4, ['v', '#FBFCFE', '#D5DAE3']); for (let x = -38; x < 38; x += 1.9) P.rect(x, 12.6, 0.04, 5.4, 'rgba(50,60,90,.14)'); for (const y of [13.7, 14.9, 16.2]) P.rect(-38, y, 76, 0.04, 'rgba(50,60,90,.14)'); P.rect(-38, 12.45, 76, 0.2, ['v', '#FFFFFF', '#B9C0CD']); P.rect(-38, 13.95, 76, 0.55, ['v', '#E3E7EE', '#AEB6C5', '#C9D0DB']); for (let x = -36; x < 38; x += 4) P.rect(x, 13.9, 0.14, 0.65, '#98A1B3');
  for (const x of [-26, -14, 0, 14, 26]) { P.halo(x, 12.2, 4.6, '#F4F8FF', 0.55, 1.8); P.rect(x - 2.6, 12.0, 5.2, 0.3, ['v', '#C9D0DB', '#FFFFFF'], 0.08); P.rect(x - 2.5, 11.93, 5, 0.14, '#FFFFFF', 0.06); for (const k of [-1.9, 1.9]) P.rect(x + k, 12.3, 0.05, 0.4, '#8891A5'); }
  if (D.projecteur !== false) { P.rect(9.94, 10.9, 0.12, 1.6, '#8891A5'); P.rect(9.1, 10.3, 1.8, 0.7, ['v', '#FFFFFF', '#CBD2DE'], 0.12); P.rond(9.5, 10.62, 0.2, '#2B3148'); P.rond(9.46, 10.66, 0.08, '#8FD0FF'); P.rond(10.6, 10.8, 0.05, '#5BE08A'); P.poly([[9.4, 10.4], [9.7, 10.4], [14.4, 8.9], [5.8, 8.9]], 'rgba(255,255,240,.13)'); }
  // le soubassement et la goulotte électrique
  P.rect(-38, 0, 76, 1.55, ['v', '#5D6780', '#474F66']); P.rect(-38, 1.5, 76, 0.24, ['v', '#F3F5F9', '#B4BBC9']); for (let x = -36.4; x < 38; x += 5.2) { P.rect(x, 1.53, 0.62, 0.18, '#FFFFFF', 0.03); P.rond(x + 0.18, 1.62, 0.045, '#59627C'); P.rond(x + 0.44, 1.62, 0.045, '#59627C'); } P.rect(-38, 0, 76, 0.26, '#343B50');
  // le vitrage en bandeau, de chaque côté
  for (const k of [-1, 1]) { fenetre(P, k * 22.2, 3.3, 8.2, 6.6, D.fenetre || VUES.toits, { cadre: '#E9EDF3' }); P.rect(k * 22.2 - 4.3, 8.4, 8.6, 1.6, ['v', voile('#EDF1F7', 0.95), voile('#D3DAE6', 0.85)]); for (let y = 8.5; y < 10; y += 0.17) P.rect(k * 22.2 - 4.3, y, 8.6, 0.03, 'rgba(80,95,125,.3)'); P.rect(k * 22.2 - 3.9, 0.3, 7.8, 1.1, ['v', '#F2F4F8', '#C6CDDA'], 0.06); for (let i = 0; i < 24; i++) P.rect(k * 22.2 - 3.75 + i * 0.32, 0.42, 0.07, 0.86, 'rgba(70,80,110,.28)'); }
  // les casiers
  for (const k of [-1, 1]) for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const x = k * 32.4 - 4.55 + i * 1.3, y = 0.3 + j * 3.9, f = (i * 3 + j) % 7 === 2 ? B : A; P.rect(x, y, 1.24, 3.8, ['h', teinte(f, 0.04), teinte(f, -0.05)], 0.05); for (let n = 0; n < 4; n++) P.rect(x + 0.32, y + 3.1 + n * 0.12, 0.6, 0.05, 'rgba(10,15,40,.35)', 0.02); P.rect(x + 0.98, y + 1.8, 0.1, 0.36, '#E3E7EE', 0.03); if ((i * 5 + j * 3) % 8 === 1) P.rond(x + 0.5, y + 2.3, 0.2, ['#FFC233', '#FFFFFF', '#F06AB5'][i % 3]); }
  // l'horloge de gare, la sortie de secours, le GSM rangé
  horloge(P, 3.55, 9.2, 0.72, { c: '#59627C' }); P.rect(-3.95, 8.9, 1.5, 0.62, '#1E9E5A', 0.06); P.poly([[-3.75, 9.21], [-3.4, 9.43], [-3.4, 9.31], [-3.0, 9.31], [-3.0, 9.11], [-3.4, 9.11], [-3.4, 8.99]], '#FFFFFF'); P.rect(-2.86, 8.99, 0.3, 0.44, '#FFFFFF', 0.03);
  P.rond(3.55, 7.5, 0.5, '#FFFFFF'); P.anneau(3.55, 7.5, 0.46, '#D8323F', 0.1); P.rect(3.41, 7.22, 0.28, 0.56, '#2B3148', 0.06); P.rect(3.45, 7.32, 0.2, 0.36, '#BFE4FF'); P.trait([[3.22, 7.83], [3.88, 7.17]], '#D8323F', 0.1);
}
// Le panneau d'affichage : trois affiches de cours et deux mots des élèves
function valves(P, D) {
  P.ombre(-10, 6.1, 6.6, 0.3, 4); P.rect(-15.5, 3.05, 11, 6.2, ['v', '#E9EDF3', ALU], 0.06); P.rect(-15.32, 3.23, 10.64, 5.84, D.fondValves || ['v', '#F8F9FB', '#E6EAF1']);
  D.affiches?.forEach((A, i) => affichette(P, [-13.45, -9.95, -6.5][i], [7.05, 7, 7.05][i], [3.1, 3.2, 2.8][i], [3.3, 3.2, 3.3][i], { rot: [0.012, -0.016, 0.02][i], f: A.f || '#FFFFFF', encre: A.e || MARINE, titre: A.t, dessin: A.d, ruban: D.accent2 }));
  D.billets?.forEach(([f, L], i) => billet(P, [-12.2, -7.15][i], 4.32, [5.6, 4.1][i], 1.7, f, [-0.012, 0.018][i], L));
}
export function lycee(cfg) {
  const D = { mur: ['#F1F2F5', '#DADEE6'], accent2: '#FFC233', ...cfg }, A = D.accent, k = cfg.socle;
  return piece({
    sol: SOLS.lino('#AEB6C4', '#9BA4B5'), porte: { c: A, cadre: '#E9EDF3', local: D.local || 'Local 214', mots: D.mots || [], casiers: [A, D.accent2, '#59627C'], couloir: ['#EDF1F7', '#C6CDDA'] },
    piste: rondeau(A, '#F3F5FA', D.tour, D.embleme, D.accent2), banc: D.bancs || BANCS.bande(A, D.accent2, (P, l, h) => { for (let i = 0; i < 4; i++) P.rect((i + 0.2) * (l / 4), h * 0.5, l / 4 - l * 0.1, h * 0.2, voile(BLANC, i % 2 ? 0.9 : 0.35), 0.04); }),
    ampoule: AMPOULES.bulbe(['#FFFFFF', D.accent2, '#BFE4FF']), enseigne: enseigne({ f: A, bord: '#E9EDF3', h: 1.12 }), lumiere: { soleil: ['#FFFAF0', 1.7, 2.7], sol: '#A9B2C2' },
    confettis: { coul: [A, D.accent2, '#FFFFFF', '#59627C', '#5BB8E8'] },
    mini(P) { P.rect(-15.2, 0, 2.6, 1.3, '#D8B58A', 0.05); P.rect(12.8, 0, 2.6, 1.3, '#D8B58A', 0.05); P.rect(7.3, 0, 4.8, 1.65, '#3B4566', 0.05); P.rect(7.2, 1.55, 5, 0.16, '#EDEFF4'); D.croquis?.(P); },
    ...D, socle: { ...k, flanc: k.flanc || bandeau(k.mots || ['?', '!']), dessus: k.dessus || disque(k.dessin, k.fondD) },
    fond(P) { murs(P, D); valves(P, D); tableau(P, 10, 3.35, 10.6, 5.6, { type: 'blanc', ...D.tableau }); D.murs?.(P); P.rect(-38, 0, 76, 12.6, ['v', 'rgba(235,242,255,0)', [0.65, 'rgba(235,242,255,.05)'], 'rgba(20,20,60,.2)']); P.grain(0.03); },
    objets(K, L, U) { for (const s of [-1, 1]) table(U.sur(s * 14.4, -5.9, -s * 0.5), '#D8B58A', A); D.objets?.(K, L, U); },
  });
}
