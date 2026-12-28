// Le son du jeu : les vrais cris et bruitages (echantillons.js), quelques petits effets fabriqués en direct, la voix du robot ; et le chef d'orchestre, qui lance les enregistrements de musique.js.
import { enSobre, estSobre, habiller } from './style.js';
import { PISTES, ORDRE, TEMPO, BRUITS, adresses, gainDe } from './musique.js';
import { AMBIANCES } from './ambiances.js';
import { morceauxDe, musiqueValable, airDe, permis } from './phonotheque.js';
import { entendre, preparer, brancher, connu, aHumeur, partagee, humaine } from './echantillons.js';

const CLE = 'kwizz-son';
// Quatre volumes indépendants. musique ; joueurs : cris, gestes, moods, arrivées ; decor : fond sonore du lieu et ses bruitages ; jeu : gong, roulement, boutons.
// piste : « lieu » = les musiques du décor ; « melange » = le jeu varie ; sinon une ambiance de PISTES, un rayon ou un morceau de phonotheque.js, ou « aucune »
const FAMILLES = ['joueurs', 'decor', 'jeu'];
// Au départ : une guitare paisible, et des personnages qu'on devine sans qu'ils couvrent la musique. v : la version de ces choix de départ
export const PISTE_DEPART = 'serres'; const VERSION = 3;
export const son = { v: VERSION, musique: 0.4, joueurs: 0.2, decor: 0.2, jeu: 0.75, piste: PISTE_DEPART, pisteSobre: 'lieu', fond: true, muet: false };
// Des réglages gardés d'une ancienne version repartent une seule fois sur la musique calme et les bruits à 20 %. Une musique calme déjà choisie, un volume plus bas ou coupé restent
const paisible = (id) => id === 'aucune' || !!morceauxDe(id, false)?.every((m) => permis(m[0], true));
export function rajeunir(x) { if (x.v === VERSION) return x; const y = { ...x, v: VERSION }; if (!paisible(y.piste)) delete y.piste; if (y.musique === 0.5) delete y.musique; for (const k of ['joueurs', 'decor']) if (y[k] > 0.2) delete y[k]; return y; }
try { const x = JSON.parse(localStorage.getItem(CLE) || '{}'); if (!('fond' in x) && x.piste === 'melange') delete x.piste; if ('bruitages' in x) { for (const k of FAMILLES) x[k] ??= x.bruitages; delete x.bruitages; } /* l'ancien volume unique vaut pour les trois */ Object.assign(son, rajeunir(x)); } catch { /* navigation privée */ }
// Un lieu sobre a ses propres musiques : le choix fait pour la fête attend son retour, et inversement
const rayonMusique = () => (enSobre() ? 'pisteSobre' : 'piste'); const imposable = () => imposee && musiqueValable(imposee); /* la musique d'un quiz se tait si la version ne l'accepte pas */ export const pisteChoisie = () => (imposable() ? imposee : son[rayonMusique()]), choisirPiste = (id) => (imposable() ? imposer(id) : regler({ [rayonMusique()]: id }));
// Un questionnaire peut avoir sa musique : elle passe devant le réglage de l'appareil le temps de la partie, et ce qu'on choisit alors ne vaut que pour cette partie
let imposee = null; export const musiqueImposee = () => imposee;
export function imposer(id) { const avant = pisteChoisie(); imposee = id && musiqueValable(id, false) ? id : null; if (pisteChoisie() !== avant && voulue) { arreterPiste(0.25); demarrerPiste(); } prevenir(); }
if (!musiqueValable(son.pisteSobre, true)) son.pisteSobre = 'lieu';
if (!musiqueValable(son.piste)) son.piste = PISTE_DEPART; // un ancien choix qui n'existe plus
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(son)); } catch { /* idem */ } };
const douceur = (v) => v * v; // l'oreille n'entend pas le volume de façon linéaire
const force = (k) => (k === 'jeu' ? douceur(son[k]) : son[k]) * 0.9; // les joueurs et le décor descendent moins vite : à 20 %, on les entend encore, loin derrière la musique
const alea = (l) => l[Math.floor(Math.random() * l.length)], R = Math.random;

let ctx, sortie, bus = {}, busFx, busMus, busFond, sourdine, blanc, versFx, rideau, muette = false, coupe = false; // busFx : la famille du bruitage en train de partir
const FORCE = { froufrou: 1.62, ronron: 4.2, lape: 1.1, clic: 4.1, boing: 3.1, gloup: 1.23, pouf: 3.7, flamme: 2.1, pschit: 3.8, inspire: 2.6, glou: 1.26, splotch: 2.1, plouf: 1.58, pop: 2.8, badaboum: 1.22, boum: 3.7, eclat: 2.5, gargouille: 2.6, tapote: 2.4, bisou: 4, teleporte: 2.2, friture: 2.2, tonnerre: 6, clac: 5.1, castagnette: 2.7, ronfle: 4, bzz: 2.7, maracas: 1.19, croustille: 1.88, croque: 2.2, toupie: 3.7, galop: 3.2, renifle: 2.1, fond: 3, arrive: 1.36, part: 1.91, lever: 2.1, question: 2.1, choix: 2.1, repondu: 3.5, decompte: 4.1, gong: 1.51, trappe: 2.3, bonne: 1.22, perdu: 1.6, serie: 1.53, rang: 2.4, roulement: 4.1, cymbale: 2.3, bravo: 3, podium: 1.27, canon: 3.5, couic: 5.3, halete: 1.7, chuchote: 2.3, bip: 4.2, panne: 2.2 }; // mesuré avec outils/sons.html
// Chaque bruitage passe par son propre bouton de volume, réglé une fois pour toutes
function regle(nom, k = 1) { const f = (FORCE[nom] ?? 1) * k; if (f === 1) { versFx = busFx; return; } versFx = ctx.createGain(); versFx.gain.value = f; versFx.connect(busFx); }
function monter(c) {
  ctx = c; rideau = ctx.createGain(); rideau.gain.value = muette ? 0 : 1; rideau.connect(ctx.destination);
  sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -14; sortie.ratio.value = 6; sortie.connect(rideau);
  bus = Object.fromEntries(FAMILLES.map((k) => { const g = ctx.createGain(); g.connect(sortie); return [k, g]; })); busFx = bus.jeu;
  busMus = ctx.createGain(); busFond = ctx.createGain(); sourdine = ctx.createGain(); busMus.connect(sourdine); busFond.connect(sourdine);
  // La musique a son propre chemin : passer par le compresseur des bruitages écraserait ses nuances. Ici, on n'arrête que les pointes.
  const l = ctx.createDynamicsCompressor(); l.threshold.value = -3; l.knee.value = 3; l.ratio.value = 20; l.attack.value = 0.002; l.release.value = 0.2; sourdine.connect(l).connect(rideau);
  blanc = null;
}
export function reveiller() {
  if (!ctx) { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; monter(new C()); appliquer(); brancher(ctx); poserFond(); }
  if (ctx.state === 'suspended') ctx.resume?.();
}
export const eveille = () => ctx?.state === 'running';
function appliquer() {
  if (!ctx) return; const t = ctx.currentTime;
  const v = (k) => (son.muet || coupe ? 0 : force(k)); for (const k of FAMILLES) bus[k].gain.setTargetAtTime(v(k), t, 0.04); busFond.gain.setTargetAtTime(v('decor') * 1.23, t, coupe ? 0.12 : 0.4); busMus.gain.setTargetAtTime(son.muet ? 0 : douceur(son.musique) * 2.5, t, 0.08);
}
const abonnes = new Set(); export const surReglage = (f) => { abonnes.add(f); return () => abonnes.delete(f); };
export function regler(modif) {
  const avant = pisteChoisie(); Object.assign(son, modif); garder(); appliquer(); suivreReglage(); abonnes.forEach((f) => f(son));
  if (pisteChoisie() !== avant && voulue) { arreterPiste(0.25); demarrerPiste(); }
}

// Tant qu'une question est à l'écran, seule la musique reste : ni cris, ni bruitages, ni fond du lieu, ni horloge. Tout revient avec le verdict.
export function bruitages(oui) { if (coupe === !oui) return; coupe = !oui; appliquer(); }
const par = (k, f) => { const a = busFx; busFx = bus[k]; try { return f(); } finally { busFx = a; } };

// ================= briques =================
function note(f, t = 0, d = 0.15, { type = 'triangle', v = 0.3, vers = null, att = 0.01 } = {}) {
  const a = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, a); if (vers) o.frequency.exponentialRampToValueAtTime(vers, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v, a + att); g.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(g).connect(versFx); o.start(a); o.stop(a + d + 0.02);
}
function bruit(t = 0, d = 0.2, { f = 1200, q = 1, v = 0.3, vers = null, type = 'bandpass', att = 0.001 } = {}) {
  if (!blanc) { blanc = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = blanc.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = R() * 2 - 1; }
  const a = ctx.currentTime + t, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = blanc; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, a); if (vers) fl.frequency.exponentialRampToValueAtTime(vers, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v, a + att); g.gain.exponentialRampToValueAtTime(0.0001, a + d); s.connect(fl).connect(g).connect(versFx); s.start(a, R()); s.stop(a + d + 0.02);
}
// Ressort de matelas : la note tremble de moins en moins
function boing(f = 170, d = 0.7, v = 0.4, t = 0) {
  const a = ctx.currentTime + t, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.9, a); o.frequency.exponentialRampToValueAtTime(f, a + 0.09);
  l.frequency.setValueAtTime(26, a); l.frequency.linearRampToValueAtTime(12, a + d); lg.gain.setValueAtTime(f * 0.7, a); lg.gain.exponentialRampToValueAtTime(1, a + d); l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(g).connect(versFx); o.start(a); l.start(a); o.stop(a + d); l.stop(a + d);
}
const gamme = (l, pas, opt, d = 0.22) => l.forEach((f, i) => note(f, i * pas, d, opt));

// ================= voix =================
// Une voix = une onde passée dans deux « bouches » (formants) qui glissent d'une voyelle à l'autre.
const VOY = { a: [780, 1250], o: [450, 850], i: [300, 2300], e: [470, 1850], u: [320, 760], m: [260, 1000], z: [280, 2700] };
const NEUTRE = { f: 260, w: 'sawtooth', v: 'aeiou', vit: 1, chute: 0 };
// syllabes : [voyelle, hauteur relative, début, durée, hauteur finale relative, voyelle finale]
function chanter(V, syll, v = 0.5) {
  const W = { ...NEUTRE, ...V }, fort = { sine: 2.2, triangle: 1.7, square: 0.8, sawtooth: 1 }[W.w] * v;
  for (const [voy, h, t, d, h2 = h, voy2 = voy] of syll) {
    const a = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = W.w; o.frequency.setValueAtTime(W.f * h, a);
    if (W.robot) { o.frequency.setValueAtTime(W.f * h2, a + d * 0.5); } else o.frequency.exponentialRampToValueAtTime(Math.max(30, W.f * h2), a + d);
    if (W.vib || W.robot) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.type = W.robot ? 'square' : 'sine'; l.frequency.value = W.robot ? 38 : 6.5; lg.gain.value = W.f * h * (W.vib || 0.05); l.connect(lg).connect(o.frequency); l.start(a); l.stop(a + d); }
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(fort, a + Math.min(0.03, d * 0.3)); g.gain.setValueAtTime(fort, a + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
    const taille = 0.72 + Math.min(1.1, W.f / 420) * 0.42, F = VOY[voy] || VOY.a, F2 = VOY[voy2] || F; // petite créature, petite bouche
    F.forEach((x, i) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 6; b.frequency.setValueAtTime(VOY.m[i] * taille, a); b.frequency.exponentialRampToValueAtTime(x * taille, a + Math.min(0.05, d * 0.35)); b.frequency.exponentialRampToValueAtTime(F2[i] * taille, a + d); o.connect(b).connect(g); });
    if (W.nez) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 9; b.frequency.value = 1050; const k = ctx.createGain(); k.gain.value = 1.2; o.connect(b).connect(k).connect(g); }
    if (W.w === 'sine') { const k = ctx.createGain(); k.gain.value = 0.35; o.connect(k).connect(g); }
    if (W.grave) { const s = ctx.createOscillator(), k = ctx.createGain(); s.type = 'triangle'; s.frequency.setValueAtTime(W.f * h, a); s.frequency.exponentialRampToValueAtTime(Math.max(30, W.f * h2), a + d); k.gain.value = 0.5; s.connect(k).connect(g); s.start(a); s.stop(a + d + 0.03); }
    g.connect(versFx); o.start(a); o.stop(a + d + 0.03);
  }
}
export const VOCAL = {
  parle(V, n = 3) { const v = V.v || 'aeiou', q = 0.13 / (V.vit || 1); chanter(V, Array.from({ length: n }, (_, i) => { const fin = i === n - 1, h = 1 + (R() - 0.5) * 0.35 + (V.chute || 0) * (i / n); return [v[i % v.length], h, i * q * 1.12, fin ? q * 1.8 : q * 0.92, h * (fin ? 1 + (V.chute || 0) : 1.04)]; }), 0.42); },
  rire(V, k = 0) { const q = 0.13 / Math.sqrt(V.vit || 1), v = alea(['a', 'i', 'o']); chanter(V, Array.from({ length: 5 + k * 2 }, (_, i) => [v, 1.45 - i * 0.07, i * q, q * 0.7, 1.15 - i * 0.06]), 0.46); },
  ricane(V, k = 0) { const q = (k ? 0.2 : 0.11) / Math.sqrt(V.vit || 1); chanter(V, Array.from({ length: k ? 5 : 4 }, (_, i) => [k ? 'a' : 'e', (k ? 1.3 : 1.15) - i * 0.03, i * q, q * 0.72, (k ? 0.95 : 0.98) - i * 0.03]), k ? 0.62 : 0.34); },
  content(V) { chanter(V, [['u', 1.1, 0, 0.12, 1.3], ['i', 1.35, 0.14, 0.32, 1.75, 'a']], 0.44); },
  wahou(V) { chanter(V, [['u', 0.95, 0, 0.62, 1.7, 'a'], ['u', 1.7, 0.6, 0.3, 1.1]], 0.44); },
  oh(V) { chanter(V, [['o', 1.25, 0, 0.3, 0.9]], 0.46); },
  soupir(V) { chanter(V, [['a', 1.1, 0, 0.85, 0.66, 'o']], 0.32); bruit(0.05, 0.8, { f: 1100, vers: 420, v: 0.06, q: 0.7, att: 0.2 }); },
  snif(V) { [0, 0.24].forEach((t) => bruit(t, 0.12, { f: 2400, vers: 4200, v: 0.13, q: 1.4, att: 0.05 })); chanter(V, [['u', 1.25, 0.5, 0.18, 1.1], ['u', 1.15, 0.72, 0.4, 0.8]], 0.36); },
  baille(V) { chanter(V, [['a', 0.8, 0, 0.6, 1.4, 'a'], ['a', 1.4, 0.58, 0.8, 0.62, 'm']], 0.36); },
  grogne(V) { chanter({ ...V, vib: 0.22 }, [['a', 0.8, 0, 0.6, 0.55, 'o']], 0.6); },
  grommelle(V) { chanter(V, [0, 1, 2, 3, 4].map((i) => ['meueo'[i], 0.8 + (i % 2) * 0.12, i * 0.12, 0.1, 0.72]), 0.42); },
  hou(V) { chanter(V, [['u', 1, 0, 0.2, 1.05], ['u', 0.92, 0.32, 0.5, 0.82]], 0.5); },
  ouhou(V) { chanter({ ...V, vib: 0.07 }, [['u', 0.9, 0, 0.9, 1.35, 'o'], ['u', 1.35, 0.85, 0.5, 0.8]], 0.36); },
  bouh(V) { chanter(V, [['u', 1.5, 0.02, 0.45, 0.8, 'u']], 0.62); bruit(0, 0.05, { f: 300, v: 0.4, type: 'lowpass' }); },
  miaou(V, k = 0) { chanter(V, [['i', k < 0 ? 1.05 : 1.2, 0, 0.18, 1.5, 'a'], ['a', k < 0 ? 1.4 : 1.5, 0.16, 0.45, k < 0 ? 0.75 : 1.02, 'u']], 0.42); },
  croa(V, k = 0) { chanter({ ...V, vib: 0.3 }, k < 0 ? [['o', 0.7, 0, 0.55, 0.45, 'a']] : [['o', 0.75, 0, 0.16, 0.85, 'a'], ['a', 0.8, 0.22, 0.26, 0.6]], 0.55); },
  couac(V) { chanter({ ...V, nez: true, w: 'sawtooth' }, [['a', 1.7, 0, 0.11, 1.25], ['a', 1.6, 0.15, 0.15, 1.1]], 0.4); },
  groin(V) { [0, 0.2].forEach((t, i) => { bruit(t, 0.13, { f: 420, vers: 900, v: 0.5, q: 3 }); chanter({ ...V, vib: 0.35 }, [['o', 0.55 + i * 0.08, t, 0.14, 0.75, 'i']], 0.42); }); },
  couic(V, k = 0) { chanter(V, [['i', k < 0 ? 1.4 : 2, 0, 0.16, k < 0 ? 2 : 3]], 0.34); },
  halete(V) { [0, 1, 2, 3, 4, 5].forEach((i) => bruit(i * 0.16, 0.11, { f: i % 2 ? 1300 : 900, v: 0.13, q: 1.2, att: 0.04 })); chanter(V, [['a', 0.9, 1, 0.3, 0.7]], 0.2); },
  chuchote() { for (let i = 0; i < 11; i++) bruit(i * 0.1, 0.075, { f: alea([1500, 2300, 3200, 4600]), v: 0.13, q: 2.2, att: 0.02 }); },
  bip(V, k = 0) { (k === 1 ? [880, 1320] : k === 2 ? [660, 880] : k === 3 ? [660, 990, 1320, 1760] : [740, 740 + 220 * Math.floor(R() * 4)]).forEach((f, i) => note(f, i * 0.09, 0.075, { type: 'square', v: 0.075 })); },
  panne() { for (let i = 0; i < 7; i++) note(200 + R() * 1400, i * 0.045, 0.04, { type: 'square', v: 0.07 }); note(420, 0.33, 0.4, { type: 'sawtooth', v: 0.12, vers: 60 }); },
  fanfare(V, k = 1) { [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, k < 1 ? 0.3 : 0.45]].forEach(([f, t, d]) => { note(f, t, d, { type: 'sawtooth', v: 0.08 }); note(f * 1.005, t, d, { type: 'square', v: 0.04 }); }); chanter(V, [['a', 1.2, 0.26, 0.4, 1.5]], 0.32); },
};

// ================= bruitages =================
export const sons = {
  // --- corps et matières
  froufrou: () => { for (let i = 0; i < 6; i++) bruit(i * 0.05, 0.07, { f: 1800 + R() * 1500, v: 0.14, q: 0.8, att: 0.02 }); },
  ronron: () => { for (let i = 0; i < 26; i++) bruit(i * 0.045, 0.04, { f: 170 + 40 * Math.sin(i / 4), v: 0.4, q: 2, type: 'lowpass' }); },
  lape: () => [0, 0.24, 0.48].forEach((t) => note(420, t, 0.08, { type: 'sine', v: 0.16, vers: 900 })),
  clic: () => note(520, 0, 0.06, { v: 0.18, vers: 760 }),
  boing: (k = 1) => boing((150 + R() * 70) / Math.max(0.4, k), 0.45, 0.3 * k + 0.05),
  gloup: () => { note(420, 0, 0.1, { type: 'sine', v: 0.35, vers: 170 }); note(200, 0.1, 0.1, { type: 'sine', v: 0.25, vers: 480 }); },
  pouf: () => { bruit(0, 0.35, { f: 700, vers: 200, v: 0.42, q: 0.5, type: 'lowpass' }); note(300, 0, 0.16, { type: 'sine', v: 0.18, vers: 120 }); },
  flamme: () => { bruit(0, 0.7, { f: 300, vers: 2200, v: 0.4, q: 0.5, att: 0.08 }); bruit(0.1, 0.5, { f: 120, v: 0.4, type: 'lowpass', att: 0.05 }); },
  pschit: () => bruit(0, 0.4, { f: 5200, vers: 1400, v: 0.17, q: 0.8, att: 0.01 }),
  inspire: () => bruit(0, 0.7, { f: 500, vers: 2100, v: 0.13, q: 0.9, att: 0.4 }),
  glou: () => { for (let i = 0; i < 5; i++) note(260 + R() * 260, i * 0.09, 0.09, { type: 'sine', v: 0.2, vers: 500 + R() * 400 }); },
  splotch: () => { bruit(0, 0.25, { f: 900, vers: 200, v: 0.6, q: 0.7 }); note(180, 0, 0.18, { type: 'sine', v: 0.35, vers: 60 }); },
  plouf: () => { bruit(0, 0.4, { f: 600, vers: 1800, v: 0.35, q: 0.6 }); note(260, 0.05, 0.18, { type: 'sine', v: 0.25, vers: 700 }); },
  pop: (i = 0) => note(300 * (1 + i * 0.22), 0, 0.12, { type: 'sine', v: 0.36, vers: 950 * (1 + i * 0.15) }),
  badaboum: () => { [0, 0.13, 0.3].forEach((t, i) => { bruit(t, 0.12, { f: 170 - i * 20, v: 0.7, type: 'lowpass' }); note(130 - i * 18, t, 0.14, { type: 'sine', v: 0.35, vers: 55 }); }); bruit(0.32, 0.3, { f: 5200, v: 0.09, q: 0.5 }); },
  boum: () => { bruit(0, 0.12, { f: 140, v: 0.75, type: 'lowpass' }); note(95, 0, 0.22, { type: 'sine', v: 0.45, vers: 42 }); },
  eclat: () => [1568, 1976, 2349, 2637, 3136].forEach((f, i) => note(f * (1 + R() * 0.01), i * 0.045, 0.3, { type: 'sine', v: 0.07 })),
  gargouille: () => { for (let i = 0; i < 7; i++) note(90 + R() * 70, i * 0.1, 0.12, { type: 'sawtooth', v: 0.1, vers: 70 + R() * 90 }); },
  tapote: () => { for (let i = 0; i < 6; i++) bruit(i * 0.075, 0.035, { f: 320, v: 0.35, q: 1.5 }); },
  bisou: () => { note(900, 0, 0.09, { type: 'sine', v: 0.2, vers: 2100 }); bruit(0.08, 0.03, { f: 3000, v: 0.2, q: 2 }); },
  teleporte: (k = 1) => { const d = 0.6 * k + 0.1; for (let i = 0; i < 8; i++) note(500 + 160 * i, i * d / 8, 0.09, { type: 'sine', v: 0.11, vers: 1400 + 130 * i }); },
  friture: () => { for (let i = 0; i < 12; i++) bruit(i * 0.03 + R() * 0.02, 0.03, { f: 3000 + R() * 3000, v: 0.16, q: 1.5 }); note(330, 0, 0.14, { type: 'sine', v: 0.22, vers: 900 }); },
  tonnerre: () => { bruit(0, 1.1, { f: 160, vers: 60, v: 0.75, q: 0.6, type: 'lowpass', att: 0.03 }); bruit(0, 0.09, { f: 2400, v: 0.24, q: 0.6 }); },
  clac: () => { bruit(0, 0.04, { f: 1700, v: 0.5, q: 2 }); note(420, 0, 0.05, { type: 'square', v: 0.12, vers: 240 }); },
  castagnette: () => [0, 0.06, 0.12].forEach((t, i) => { bruit(t, 0.03, { f: 1900 + i * 150, v: 0.36, q: 4 }); }),
  ronfle: () => { bruit(0, 0.75, { f: 190, vers: 420, v: 0.4, q: 2.6, att: 0.3 }); note(900, 0.95, 0.5, { type: 'sine', v: 0.06, vers: 480 }); },
  bzz: (k = 0) => { const a = ctx.currentTime, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter(), d = k ? 0.9 : 0.6; o.type = 'sawtooth'; o.frequency.setValueAtTime(210, a); o.frequency.linearRampToValueAtTime(290, a + d * 0.4); o.frequency.linearRampToValueAtTime(190, a + d); l.frequency.value = 27; lg.gain.value = 24; l.connect(lg).connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 1900; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(0.1, a + 0.08); g.gain.linearRampToValueAtTime(0.0001, a + d); o.connect(f).connect(g).connect(versFx); o.start(a); l.start(a); o.stop(a + d); l.stop(a + d); },
  maracas: () => [0, 0.09, 0.18, 0.27].forEach((t, i) => bruit(t, 0.05, { f: 6200, v: i % 2 ? 0.1 : 0.18, q: 0.8 })),
  croustille: () => { for (let i = 0; i < 9; i++) bruit(i * 0.025 + R() * 0.015, 0.02, { f: 1800 + R() * 3500, v: 0.28, q: 2 }); },
  croque: () => [0, 0.2, 0.4].forEach((t) => { for (let i = 0; i < 4; i++) bruit(t + i * 0.02, 0.02, { f: 1200 + R() * 1800, v: 0.26, q: 2 }); }),
  toupie: () => { bruit(0, 0.8, { f: 500, vers: 1700, v: 0.2, q: 2, att: 0.1 }); note(240, 0, 0.8, { type: 'triangle', v: 0.1, vers: 620 }); },
  galop: () => { for (let i = 0; i < 14; i++) bruit(i * 0.075, 0.035, { f: i % 2 ? 620 : 420, v: 0.35, q: 3 }); },
  renifle: () => [0, 0.17, 0.34].forEach((t) => bruit(t, 0.11, { f: 1300, vers: 2600, v: 0.18, q: 1.6, att: 0.04 })),
  fond: () => { note(420, 0, 0.9, { type: 'sine', v: 0.2, vers: 110 }); bruit(0.1, 0.8, { f: 500, vers: 160, v: 0.12, q: 1.5, att: 0.2 }); },
  laser: () => { bruit(0, 0.3, { f: 900, vers: 3200, v: 0.2, q: 1.2, att: 0.04 }); [82, 123.5, 164].forEach((f, i) => note(f, 0.05, 2.6, { type: 'sine', v: 0.16 / (i + 1), vers: f * 1.02 })); },
  // --- le jeu
  arrive: () => { boing(260, 0.4, 0.2); gamme([523, 659, 784], 0.07, { v: 0.2 }); },
  part: () => gamme([659, 494], 0.1, { v: 0.16 }),
  lever: () => { bruit(0, 0.9, { f: 400, vers: 2600, v: 0.14, q: 0.5, att: 0.5 }); [392, 523, 659, 784, 1047].forEach((f, i) => note(f, 0.1 + i * 0.09, 0.4, { type: 'triangle', v: 0.16 })); },
  question: () => { bruit(0, 0.25, { f: 700, vers: 3400, v: 0.13, q: 0.7, att: 0.12 }); note(587, 0.14, 0.18, { v: 0.2 }); note(880, 0.26, 0.4, { v: 0.2 }); },
  choix: () => { note(440, 0, 0.09, { type: 'sine', v: 0.26, vers: 660 }); note(880, 0.07, 0.14, { type: 'sine', v: 0.16 }); },
  repondu: (n = 0) => { const f = 330 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + (Math.floor(n / 5) % 3)); note(f, 0, 0.14, { type: 'sine', v: 0.2, vers: f * 1.5 }); },
  decompte: (n = 5) => { bruit(0, 0.1, { f: 160, v: 0.6, type: 'lowpass' }); note(98, 0, 0.2, { type: 'sine', v: 0.4, vers: 60 }); note(523 * 2 ** ((5 - n) / 12), 0, 0.16, { type: 'square', v: 0.07 }); },
  gong: () => { [98, 147, 233, 311, 392].forEach((f, i) => note(f * (1 + R() * 0.01), 0, 1.7 - i * 0.2, { type: 'sine', v: 0.24 / (1 + i * 0.6), att: 0.006 })); bruit(0, 0.8, { f: 4200, v: 0.12, q: 0.4, vers: 1600 }); },
  trappe: () => { bruit(0, 0.05, { f: 900, v: 0.5, q: 2 }); note(140, 0, 0.12, { type: 'square', v: 0.14, vers: 90 }); note(1700, 0.12, 0.85, { type: 'sine', v: 0.2, vers: 240 }); bruit(1, 0.16, { f: 150, v: 0.6, type: 'lowpass' }); bruit(1.02, 0.3, { f: 700, vers: 200, v: 0.2, q: 0.6 }); },
  bonne: () => { [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.27]].forEach(([f, t], i) => { note(f, t, i === 3 ? 0.5 : 0.16, { type: 'sawtooth', v: 0.07 }); note(f / 2, t, 0.25, { v: 0.2 }); }); sons.eclat(); },
  perdu: () => [[233, 0], [220, 0.28], [208, 0.56], [196, 0.84]].forEach(([f, t], i) => chanter({ f, w: 'sawtooth', vib: i === 3 ? 0.03 : 0 }, [[i % 2 ? 'o' : 'a', 1, t, i === 3 ? 0.85 : 0.25, i === 3 ? 0.84 : 0.97]], 0.44)),
  serie: (n = 2) => gamme([523, 659, 784, 1047, 1319, 1568].slice(0, Math.min(6, n + 1)), 0.06, { type: 'triangle', v: 0.18 }),
  rang: (i = 0) => { const f = 392 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i % 8] / 12); note(f, 0, 0.25, { type: 'sine', v: 0.24 }); note(f * 3.93, 0, 0.06, { type: 'sine', v: 0.06 }); },
  roulement: (d = 1.6) => { for (let t = 0; t < d; t += 0.05) bruit(t, 0.05, { f: 260, v: 0.12 + 0.3 * (t / d), type: 'lowpass' }); },
  cymbale: () => { bruit(0, 1.1, { f: 6800, v: 0.3, q: 0.4, vers: 3800 }); sons.boum(); },
  bravo: (t0 = 0, d = 1.4) => { for (let i = 0; i < 24 * d; i++) bruit(t0 + R() * d, 0.03, { f: 1100 + R() * 900, v: 0.18, q: 1.5 }); },
  podium: () => { [[523, 0, 0.2], [659, 0.2, 0.2], [784, 0.4, 0.2], [1047, 0.6, 0.5], [784, 1.1, 0.2], [1047, 1.3, 1.1]].forEach(([f, t, d]) => { note(f, t, d, { type: 'sawtooth', v: 0.09 }); note(f * 1.26, t, d, { type: 'sawtooth', v: 0.05 }); note(f / 2, t, d, { v: 0.22 }); }); sons.bravo(1.1, 2.6); },
  canon: () => { bruit(0, 0.2, { f: 220, v: 0.8, type: 'lowpass' }); note(160, 0, 0.2, { type: 'sine', v: 0.45, vers: 50 }); bruit(0.05, 0.7, { f: 3800, v: 0.09, q: 0.5 }); },
};
const pret = (k) => ctx && ctx.state !== 'suspended' && !coupe && !son.muet && son[k] > 0;
// Un bruitage : le vrai enregistrement s'il est prêt, sinon l'effet fabriqué. L'argument règle la hauteur (nombre de réponses, taille du ressort…).
const TON = { repondu: (n = 0) => 0.9 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + (Math.floor(n / 5) % 2) * 0.5), pop: (i = 0) => 1 + i * 0.12, boing: (k = 1) => 1 / Math.sqrt(Math.max(0.4, k)) };
const COMME = { tonnerre: 'tonnerre', flamme: 'feu', eclat: 'clochette', gargouille: 'bulles', ronfle: 'ronflement', halete: 'chien' }; // des sons communs aux personnages
function bruiter(nom, ...a) {
  const c = COMME[nom] || `#${nom}`; if (connu(c) && entendre(c, nom === 'halete' ? 'content' : 'appel', ctx, busFx, { ton: (TON[nom]?.(...a) ?? 1) * (0.97 + R() * 0.06), v: NIVEAU[nom] ?? 1 })) return;
  regle(nom); (sons[nom] || VOCAL[nom])?.(...(sons[nom] ? a : [NEUTRE, ...a]));
}
const NIVEAU = { arrive: 0.5, part: 0.45, trappe: 0.7, clic: 0.5, choix: 0.7, repondu: 0.8, roulement: 0.55, boing: 0.7, pop: 0.8, perdu: 0.8, clochette: 0.7, eclat: 0.5, flamme: 0.6, gargouille: 0.7, tonnerre: 0.9 };
const DES_JOUEURS = new Set(['arrive', 'part', 'repondu']);
export function jouer(nom, ...a) { const k = DES_JOUEURS.has(nom) ? 'joueurs' : 'jeu', S = sobre(nom, ...a); if (!pret(k)) return; if (S) return derouler(S, k); try { par(k, () => bruiter(nom, ...a)); } catch { /* audio indisponible */ } }
export const prechauffer = (noms) => preparer(noms || ['clic', 'choix', 'repondu', 'arrive', 'pop', 'boing', 'trappe', 'bonne', 'roulement', 'cymbale', 'gong', 'bravo', 'part', 'deblocage'].map((n) => `#${n}`));
export { preparer };
// Un personnage dit ou fait quelque chose. Trop de monde à la fois : on en laisse passer quelques-uns.
let recents = [];
const AUSSI = { hum: 'parle', hop: 'content' }; // un « hum » ou un « hop » se dit avec la voix du personnage
const BETES = { ronron: 'content', lape: 'content', bzz: 'surpris' }; // et un humain ne ronronne pas : il est content, avec sa voix d'humain
// On passe à autre chose sans attendre : ce que les personnages disaient encore s'efface
export function couperVoix() { if (!ctx) return; const a = bus.joueurs, b = (bus.joueurs = ctx.createGain()); b.gain.value = a.gain.value; b.connect(sortie); recents = []; appliquer(); a.gain.cancelScheduledValues(ctx.currentTime); a.gain.setTargetAtTime(0, ctx.currentTime, 0.03); setTimeout(() => a.disconnect(), 400); }
export const voix = (V, quoi, ...a) => { if (pret('joueurs')) par('joueurs', () => parler(V, quoi, ...a)); };
function parler(V, quoi, ...a) {
  quoi = AUSSI[quoi] || quoi; if (BETES[quoi] && humaine(V.id)) { a = [BETES[quoi]]; quoi = 'cri'; }
  if (quoi === 'bruit') return effet(`mood_${a[0]}`, 'joueurs'); const t = performance.now(); recents = recents.filter((x) => t - x < 260); if (recents.length > 3) return; recents.push(t);
  try {
    if (quoi === 'riff') return riff(); if (LIEU[quoi] && !VOCAL[quoi] && !sons[quoi]) return effet(quoi, 'joueurs'); if (!VOCAL[quoi] && quoi !== 'cri') return bruiter(quoi, ...a);
    if (V.id !== 'robot' && quoi in HUMEUR) return crier(V, quoi === 'cri' ? a[0] || 'appel' : a[0] < 0 ? 'triste' : HUMEUR[quoi], quoi);
    if (quoi === 'cri') { [quoi, a] = { content: ['bip', [3]], triste: ['panne', []], rire: ['rire', []], surpris: ['bip', [1]] }[a[0]] || ['parle', []]; } regle(quoi, V.g || 1); VOCAL[quoi](V, ...a);
  } catch { /* idem */ }
}
// Chaque espèce a son vrai cri, choisi selon l'humeur ; s'il n'est pas encore chargé, elle se tait plutôt que de parler comme une machine.
const HUMEUR = { cri: 'appel', parle: 'appel', hou: 'appel', ouhou: 'appel', miaou: 'appel', croa: 'appel', couac: 'appel', groin: 'appel', couic: 'appel', grogne: 'appel', grommelle: 'triste', soupir: 'triste', snif: 'triste', baille: 'triste', content: 'content', wahou: 'content', fanfare: 'content', rire: 'rire', ricane: 'rire', oh: 'surpris', bouh: 'surpris', halete: 'content' };
const PRETE = { baille: 'baillement', soupir: 'soupir', snif: 'soupir' }; // un bâillement ou un soupir de bébé, si l'espèce n'a pas de cri triste à elle
function crier(V, h, quoi) {
  const cle = !V.id || (PRETE[quoi] && (quoi === 'baille' || !aHumeur(V.id, 'triste'))) ? PRETE[quoi] || 'rire' : V.id;
  entendre(cle, h, ctx, busFx, { ton: (cle === V.id && partagee(V.id) ? Math.min(1.25, Math.max(0.82, (V.f / 230) ** 0.3)) : 1) * (0.95 + R() * 0.1), v: CRI, attendre: true });
}
const CRI = 1;
// Trois cordes de guitare pincées : un petit bruit qui tourne en rond et s'éteint, comme une vraie corde
function corde(f, t, d, v) {
  const sr = ctx.sampleRate, n = Math.floor(sr * d), p = Math.round(sr / f), b = ctx.createBuffer(1, n, sr), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = i < p ? (R() * 2 - 1) * 0.8 : (x[i - p] * 0.5 + x[i - p + (i - p > 0 ? -1 : 0)] * 0.5) * 0.996;
  const s = ctx.createBufferSource(), g = ctx.createGain(), l = ctx.createBiquadFilter(), T = ctx.currentTime + t; l.type = 'lowpass'; l.frequency.value = 2600; s.buffer = b; g.gain.setValueAtTime(v, T); g.gain.setTargetAtTime(0, T + d * 0.75, d * 0.08); s.connect(l).connect(g).connect(busFx); s.start(T); s.stop(T + d);
}
function riff() { const b = alea([82.4, 98, 110]); [[1, 0, 0.3], [1.5, 0, 0.3], [1.189, 0.17, 0.24], [1.335, 0.34, 0.24], [1, 0.52, 1], [1.5, 0.52, 1], [2, 0.54, 1]].forEach(([k, t, d]) => corde(b * 2 * k, t, d, 0.34)); }

// ================= le lieu =================
// Les bruits des supports, de l'entrée et des décors, à partir des vrais sons ci-dessus : [son, hauteur, niveau, retard]
const LIEU = {
  sobre_faux: [], sobre_juste: [],
  entree: [['#arrive', 0.85, 0.5]], support: [['#boing', 0.8, 0.5]], changement: [['clochette', 1, 0.8]], trappe: [['#trappe', 1, 1]], fanfare: [['#hourra', 1, 0.8]], ressort: [['#boing', 1.15, 1]], grelots: [['clochette', 1.5, 1], ['clochette', 1.7, 0.7, 0.25]],
  coquille: [['=croque', 1, 1], ['poule', 1.3, 0.7, 0.35]], poussins: [['perroquet', 1.35, 0.8], ['merle', 1.3, 0.7, 0.4]], pouf: [['=pouf', 1, 1]], chauvesouris: [['chauvesouris', 1, 0.8], ['#hourra', 1, 0.6]], splatch: [['=splotch', 1, 1]], bougies: [['sifflet_fete', 1, 0.9], ['petard_confettis', 1, 0.6, 0.5]],
  roulettes: [['#blague', 1, 1]], rires: [['foule_rit', 1, 1]], bobine: [['=badaboum', 1, 0.8], ['flash_photo', 1, 1, 0.2]], popcorn: [['#pop', 1, 1], ['#pop', 1.3, 1, 0.12], ['#pop', 0.9, 1, 0.21], ['#pop', 1.5, 1, 0.36]], crochet: [['#part', 0.8, 1]], bravos: [['applaudissements', 1, 1]],
  gloups: [['rot', 1, 0.9, 0.5]], chat: [['#ronron', 1, 1]], tonneau: [['=badaboum', 1, 1]], tchin: [['#repondu', 1, 1], ['#repondu', 1.35, 1, 0.12]], rembobine: [['#trappe', 1.8, 0.8]], synthe: [['=serie', 1, 1]],
  vague: [['eclaboussure', 0.9, 1]], mouettes: [['oie', 1.5, 0.6]], mouette: [['oie', 1.6, 0.25]], geyser: [['#plouf', 1.1, 1], ['bulles', 1, 0.7]], volcan: [['feu', 1, 1], ['#hourra', 1, 0.6, 0.3]], dino: [['dinosaure', 0.8, 0.3]], trounoir: [['#trappe', 0.7, 1]], soucoupe: [['=teleporte', 1, 1]], bip: [['=clic', 1, 0.5]], rot: [['rot', 1, 0.8]],
  sifflote: [['voix_siffleuse', 1, 1]], souffle: [['souffle', 1.1, 0.8]],
  // les super moods
  mood_laser: [['=laser', 1, 1]], mood_fouet: [['souffle', 1.9, 0.7]], mood_epee: [['metal', 1.25, 0.8]], mood_gloire: [['clochette', 1, 0.8], ['fanfare', 1.1, 0.7, 0.1]], mood_masse: [['tonnerre', 1.5, 0.7], ['chute_objets', 0.75, 0.9]], mood_pouf: [['=pouf', 1, 1]], mood_effort: [['voix_heroique', 1, 0.8]],
  mood_explosion: [['petard_confettis', 0.7, 1], ['tonnerre', 1.6, 0.6], ['feu', 1.1, 0.7, 0.15]], mood_teleport: [['clochette', 1.7, 0.7], ['souffle', 1.3, 0.8, 0.05]], mood_sifflet: [['vapeur', 1.1, 1], ['sifflet', 1.1, 0.6, 0.25]], mood_croque: [['machouille', 1.1, 1]], mood_rot: [['rot', 1, 0.9]], mood_ronfle: [['ronflement', 1, 0.8]],
  mood_charge: [['vapeur', 0.75, 0.7], ['#roulement', 1.2, 0.7, 0.4]], mood_snob: [['voix_moqueuse', 1, 0.8]], mood_fond: [['bulles', 0.7, 0.9], ['#glou', 0.75, 0.8, 0.4]], mood_ressort: [['#boing', 1.1, 1]], mood_retrecit: [['#pop', 1.3, 0.9], ['#pop', 1.7, 0.8, 0.1], ['#pop', 2.1, 0.7, 0.2]], mood_grandit: [['#pop', 1.2, 0.8], ['#pop', 0.9, 0.9, 0.12], ['#pop', 0.6, 1, 0.26]],
  mood_magie: [['clochette', 0.85, 0.7], ['clochette', 1.27, 0.6, 0.35], ['bulles', 1, 0.5, 0.5]], mood_flash: [['flash_photo', 1, 0.9]], mood_supporters: [['voix_supporter', 1, 1], ['applaudissements', 1, 0.8, 0.2]], mood_course: [['galop', 1.5, 0.9]], mood_tonnerre: [['tonnerre', 1.2, 0.8]],
  mood_groove: [0, 1, 2, 3].flatMap((i) => [['doop', i % 2 ? 1.25 : 1, 0.8, i * 0.8], ['graines', 1.3, 0.35, i * 0.8 + 0.2], ['tapotis', 1.2, 0.45, i * 0.8 + 0.4], ['graines', 1.45, 0.35, i * 0.8 + 0.6]]), mood_disco: [['sifflet_fete', 1.1, 0.7], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [['doop', 0.8, 0.9, 0.3 + i * 0.58], ['grelot', 1.2, 0.35, 0.59 + i * 0.58]])], mood_agent: [1, 1.06, 1.12, 1.06].map((k, i) => ['doop', 0.75 * k, 0.85, i * 0.42]),
  mood_robotise: [['cliquetis', 1.1, 0.7]], mood_popcorn: [['#pop', 1.4, 0.6], ['croustille', 1.1, 0.7, 0.1]], mood_claque: [['rebond', 1.1, 1]], mood_envol: [['souffle', 0.8, 1], ['feu', 1.2, 0.8, 0.1]], mood_compte: [['ding', 1, 0.6]], mood_micro: [['rebond', 0.8, 1], ['chute_objets', 1.3, 0.6, 0.12]],
  // les vingt-deux nouveaux lieux : le support se dérobe (_faux), ou fait la fête (_juste)
  lunapark_faux: [['#boing', 1, 0.9], ['#boing', 1.15, 0.8, 0.32], ['#boing', 1.3, 0.7, 0.6], ['#trappe', 1.4, 0.6, 0.9]], lunapark_juste: [['sifflet_fete', 1, 0.8], ['pieces', 1, 0.6, 0.25], ['#hourra', 1.1, 0.6, 0.4]],
  arcade_faux: [['cliquetis', 0.8, 1], ['#trappe', 0.8, 0.8, 0.3], ['chute_objets', 0.9, 0.6, 1.3]], arcade_juste: [['pieces', 1, 1], ['piano_jouet', 1.15, 0.8, 0.25]],
  skatepark_faux: [['graines', 0.85, 1], ['chute_objets', 1, 0.9, 0.7]], skatepark_juste: [['voix_supporter', 1, 0.9], ['graines', 1.1, 0.4]],
  piscine_faux: [['gonfleur', 0.8, 0.9], ['#plouf', 1, 1, 0.7], ['#glou', 0.9, 0.9, 1.3]], piscine_juste: [['eclaboussure', 1.1, 0.9], ['rire', 1.1, 0.7, 0.3]],
  aquaparc_faux: [['#trappe', 1.1, 0.8], ['#plouf', 0.85, 1, 0.9], ['eclaboussure', 1, 0.7, 1.3]], aquaparc_juste: [['eclaboussure', 0.9, 1], ['#hourra', 1.1, 0.7, 0.3]],
  campagne_faux: [['feuillage', 0.75, 1], ['chute_objets', 0.8, 0.7, 0.45], ['poule', 1.1, 0.8, 0.8]], campagne_juste: [['coq', 1, 0.9], ['clochette', 0.8, 0.5, 0.4]],
  coffeeshop_faux: [['tasses', 0.9, 0.7], ['#glou', 0.75, 1, 0.3], ['gorgee', 0.8, 0.9, 1.4]], coffeeshop_juste: [['vapeur', 1, 0.7], ['tasses', 1.15, 0.8, 0.35]],
  cabane_faux: [['grincement', 1, 1], ['#trappe', 0.9, 0.5, 0.5], ['hibou', 1, 0.8, 1]], cabane_juste: [['merle', 1.1, 0.9], ['hibou', 1.25, 0.7, 0.6]],
  absurdie_faux: [['#pop', 0.8, 1], ['tapotis', 1.2, 0.9, 0.2], ['tapotis', 1.35, 0.8, 0.55], ['pouet', 1.1, 0.7, 0.9]], absurdie_juste: [['oie', 1.4, 0.6], ['pouet', 1.2, 0.8, 0.3], ['piano_jouet', 1.3, 0.6, 0.4]],
  recif_faux: [['bulles', 0.8, 1], ['#pop', 0.6, 0.8, 0.5], ['baleine', 1.3, 0.5, 0.8]], recif_juste: [['dauphin', 1, 0.8], ['bulles', 1.2, 0.8, 0.2]],
  ruines_faux: [['feuillage', 0.9, 1], ['#part', 0.7, 0.6, 0.5], ['perroquet', 1, 0.7, 1]], ruines_juste: [['merle', 1, 0.9], ['feuillage', 1.2, 0.6], ['cerf', 1.1, 0.5, 0.5]],
  serre_faux: [['croque', 0.75, 1], ['machouille', 0.8, 0.9, 0.7], ['rot', 1, 0.8, 1.7]], serre_juste: [['perroquet', 1.1, 0.8], ['gouttes', 1.1, 0.7, 0.25]],
  bonbons_faux: [['#glou', 0.7, 1], ['gorgee', 0.75, 0.8, 0.7]], bonbons_juste: [['#pop', 1.2, 0.9], ['#pop', 1.5, 0.8, 0.15], ['piano_jouet', 1.25, 0.7, 0.25]],
  olympe_faux: [['tonnerre', 1.2, 0.9], ['chevre', 1, 1, 0.55], ['chevre', 1.2, 0.8, 1.3]], olympe_juste: [['#gong', 1.3, 0.5], ['#bravo', 1, 0.7, 0.2]],
  labo_faux: [['bulles', 1, 1], ['petard_confettis', 0.8, 0.8, 0.62], ['voix_enrhumee', 1, 0.8, 1.5]], labo_juste: [['bulles', 1.3, 0.9], ['ding', 1, 0.8, 0.3]],
  friterie_faux: [['gonfleur', 1.2, 1], ['#trappe', 1.3, 0.8, 0.45], ['chute_objets', 1.1, 0.6, 1.4]], friterie_juste: [['klaxon', 1, 0.6], ['fanfare', 1, 1, 0.35]],
  marche_faux: [['cliquetis', 1.1, 0.8], ['gorgee', 0.9, 1, 0.4], ['tasses', 0.8, 0.7, 1.1]], marche_juste: [['vapeur', 1, 0.8], ['ding', 0.9, 0.8, 0.2], ['metal', 1.2, 0.6, 0.3]],
  merveilles_faux: [['tasses', 1, 0.7], ['#plouf', 1.3, 0.8, 0.35], ['#glou', 1.2, 0.8, 0.9]], merveilles_juste: [['tasses', 1.2, 0.9], ['#repondu', 1.4, 0.7, 0.3], ['rire', 1.1, 0.6, 0.45]],
  bibliotheque_faux: [['pages', 0.9, 1], ['chute_livres', 1, 0.8, 0.5], ['voix_timide', 1, 0.8, 1.3]], bibliotheque_juste: [['pages', 1.2, 0.9], ['machine_ecrire', 1, 0.7, 0.3], ['applaudissements', 1.1, 0.4, 0.5]],
  gala_faux: [['fanfare', 1.15, 0.7], ['#part', 0.9, 0.7, 0.3], ['chute_objets', 0.9, 0.7, 1]], gala_juste: [['applaudissements', 1, 1], ['appareils', 1, 0.7, 0.1], ['flash_photo', 1, 0.8, 0.6]],
  hoquet: [['#pop', 0.75, 0.5]], ecole_porte: [['grincement', 1.5, 0.12], ['tapotis', 1.1, 0.14, 0.3]],
  concert_faux: [['vapeur', 1.8, 0.7], ['petard_confettis', 0.7, 1, 0.5], ['tonnerre', 1.5, 0.5, 0.52], ['voix_supporter', 1, 0.7, 1.2]], concert_juste: [['voix_supporter', 1, 0.9], ['metal', 1.15, 0.5], ['applaudissements', 1, 0.8, 0.3]],
  // les petits bruits qui passent de temps en temps, tout bas : ils accompagnent un détail animé du lieu
  lunapark_manege: [['#hourra', 1.15, 0.22], ['clochette', 0.9, 0.2, 0.3]], arcade_borne: [['pieces', 1.1, 0.3], ['piano_jouet', 1.4, 0.16, 0.2]], skatepark_train: [['sifflet', 0.75, 0.16], ['graines', 0.7, 0.3, 0.2]],
  piscine_sifflet: [['sifflet', 1, 0.22]], aquaparc_cris: [['eclaboussure', 0.9, 0.32], ['#hourra', 1.2, 0.18, 0.15]], campagne_vache: [['taureau', 1.12, 0.3], ['clochette', 0.6, 0.2, 0.5]],
  bulles: [['bulles', 1, 0.3]], goutte: [['gouttes', 1, 0.35]], ploc: [['#pop', 0.7, 0.35], ['#glou', 0.9, 0.2, 0.12]], foudre: [['tonnerre', 1.25, 0.26]], chouette: [['hibou', 1.2, 0.28]], canard: [['canards', 0.75, 0.3]],
  cabane_gresille: [['cliquetis', 1.7, 0.16]], cabane_hibou: [['hibou', 1, 0.3]], cabane_toc: [['tapotis', 0.7, 0.35]], ruines_canards: [['canards', 1, 0.3]],
  bibliotheque_tiroirs: [['grincement', 1.4, 0.18], ['tapotis', 0.9, 0.24, 0.35]], bibliotheque_lecteur: [['pages', 1.15, 0.3], ['voix_savante', 1, 0.16, 0.5]], bibliotheque_chut: [['souffle', 1.6, 0.26]],
  eclair: [['petard_confettis', 1.4, 0.14], ['feu', 1.6, 0.2]], os: [['noix', 0.9, 0.28], ['cliquetis', 0.8, 0.2, 0.1]], pigeon: [['colombe', 0.95, 0.3]], miaou: [['chat', 1.1, 0.28]], wok: [['feu', 1.1, 0.28], ['metal', 1.3, 0.16, 0.15]],
  sourire: [['#ronron', 1, 0.3]], coffeeshop_vapeur: [['vapeur', 1.1, 0.24], ['tasses', 1, 0.2, 0.4]], lapin: [['tapotis', 1.4, 0.3]], loir: [['ronflement', 1.35, 0.24]], klaxon: [['klaxon', 1, 0.18]], flash: [['flash_photo', 1, 0.28]], concert_batterie: [['#roulement', 1.25, 0.2], ['#cymbale', 1, 0.2, 1.6]], concert_foule: [['voix_supporter', 1.1, 0.18]],
  classe_faux: [['souffle', 1.2, 0.9], ['graines', 0.8, 0.6, 0.15], ['#boing', 0.8, 0.7, 0.5]],
  classe_juste: [['sonnette', 1.2, 0.45], ['applaudissements', 1.1, 0.7, 0.2]],
  classe_avion: [['souffle', 1.6, 0.16], ['voix_moqueuse', 1.2, 0.14, 1.2]],
  anglais_faux: [['#glou', 0.8, 1], ['tasses', 1.1, 0.8, 0.1], ['eclaboussure', 1.2, 0.6, 0.7]],
  anglais_juste: [['clochette', 0.7, 0.9], ['clochette', 0.55, 0.9, 0.5], ['tasses', 1.3, 0.5, 0.9]],
  anglais_bus: [['klaxon', 1.25, 0.16], ['klaxon', 1.25, 0.14, 0.35]],
  neerlandais_faux: [['rebond', 0.7, 0.9], ['#roulement', 1.1, 0.7, 0.1], ['rebond', 0.6, 0.6, 0.8]],
  neerlandais_juste: [['sonnette', 1.4, 0.5], ['sonnette', 1.6, 0.5, 0.25], ['applaudissements', 1.1, 0.6, 0.4]],
  neerlandais_velo: [['sonnette', 1.7, 0.14], ['sonnette', 1.7, 0.14, 0.3], ['cliquetis', 1.4, 0.14, 0.8]],
  espagnol_faux: [['chute_objets', 1.3, 0.8], ['graines', 1.2, 1, 0.1], ['graines', 0.9, 0.8, 0.35], ['foule_rit', 1, 0.5, 0.6]],
  espagnol_juste: [['graines', 1.4, 0.9], ['graines', 1.4, 0.9, 0.22], ['fanfare', 1.15, 0.6, 0.3]],
  espagnol_maracas: [['graines', 1.5, 0.2], ['graines', 1.5, 0.2, 0.4], ['graines', 1.3, 0.22, 0.8], ['graines', 1.5, 0.2, 1.2], ['graines', 1.3, 0.22, 1.6]],
  allemand_faux: [['machouille', 0.8, 1], ['#part', 0.8, 0.7, 0.2], ['machouille', 0.65, 0.8, 0.7]],
  allemand_juste: [['doop', 1.5, 0.9], ['doop', 1.2, 0.9, 0.25], ['clochette', 1, 0.6, 0.5]],
  allemand_coucou: [['doop', 1.5, 0.24], ['doop', 1.2, 0.24, 0.28], ['doop', 1.5, 0.22, 1], ['doop', 1.2, 0.22, 1.28]],
  latin_faux: [['chute_objets', 0.6, 1], ['tonnerre', 1.7, 0.5, 0.1], ['graines', 0.6, 0.7, 0.6]],
  latin_juste: [['fanfare', 0.85, 0.9], ['voix_heroique', 1, 0.4, 0.6]],
  latin_atchoum: [['voix_enrhumee', 0.85, 0.3, 0.4]],
  francais_faux: [['#plouf', 0.75, 1], ['bulles', 0.7, 0.8, 0.3], ['pages', 1, 0.7, 0.9]],
  francais_juste: [['machine_ecrire', 1.1, 0.8], ['ding', 1.1, 0.7, 0.8]],
  francais_plume: [['pages', 1.3, 0.22], ['tapotis', 1.5, 0.16, 0.5]],
  maths_faux: [['#boing', 1, 1], ['cliquetis', 1.2, 0.6, 0.1], ['#boing', 1.3, 0.6, 0.5]],
  maths_juste: [['ding', 1, 0.8], ['ding', 1.25, 0.8, 0.18], ['ding', 1.5, 0.8, 0.36]],
  maths_boulier: [['cliquetis', 1.4, 0.22], ['tapotis', 1.5, 0.2, 0.4], ['cliquetis', 1.6, 0.18, 0.9]],
  maths_solides: [['clochette', 1.5, 0.16]],
  physique_faux: [['#roulement', 1.3, 0.8], ['souffle', 1.4, 0.8, 0.2], ['etonnement', 1, 0.5, 0.7]],
  physique_juste: [['clochette', 0.9, 0.9], ['#cymbale', 1.2, 0.5, 0.2]],
  physique_billes: [['tapotis', 1.6, 0.22], ['tapotis', 1.6, 0.22, 0.92], ['tapotis', 1.6, 0.2, 1.85], ['tapotis', 1.6, 0.18, 2.77]],
  physique_pomme: [['souffle', 1.8, 0.12], ['tapotis', 0.8, 0.24, 0.5], ['tapotis', 0.9, 0.18, 1]],
  chimie_faux: [['bulles', 0.8, 1], ['#plouf', 1.2, 0.7, 0.2], ['vapeur', 1.1, 0.7, 0.5]],
  chimie_juste: [['#pop', 1.2, 1], ['bulles', 1.3, 0.7, 0.1], ['clochette', 1.2, 0.7, 0.35]],
  chimie_pchit: [['bulles', 1.1, 0.24], ['vapeur', 1.3, 0.16, 0.5]],
  biologie_faux: [['#glou', 0.7, 1], ['machouille', 0.7, 0.8, 0.25], ['rot', 1.1, 0.5, 1.1]],
  biologie_juste: [['merle', 1.1, 0.8], ['clochette', 1.3, 0.6, 0.3]],
  biologie_os: [['cliquetis', 0.8, 0.22], ['graines', 0.7, 0.2, 0.4], ['cliquetis', 0.9, 0.22, 0.8], ['graines', 0.7, 0.2, 1.2], ['cliquetis', 0.8, 0.2, 1.6]],
  geographie_faux: [['#roulement', 0.7, 1], ['feu', 1, 0.7, 0.2], ['vapeur', 0.8, 0.8, 0.4], ['#plouf', 0.6, 0.5, 0.7]],
  geographie_juste: [['#arrive', 1, 0.8], ['clochette', 1.1, 0.6, 0.25]],
  geographie_ballon: [['feu', 1.2, 0.2], ['souffle', 0.8, 0.14, 0.6], ['feu', 1.2, 0.16, 3.2]],
  histoire_faux: [['grincement', 0.8, 0.9], ['#trappe', 1, 1, 0.25], ['chute_objets', 0.9, 0.6, 0.7]],
  histoire_juste: [['fanfare', 1.1, 0.8]],
  histoire_armure: [['grincement', 1.3, 0.2], ['metal', 1.2, 0.16, 0.5], ['cliquetis', 0.8, 0.2, 1.8]],
  scienceseco_faux: [['pieces', 0.8, 1], ['chute_objets', 1.3, 0.6, 0.2], ['etonnement', 0.9, 0.4, 0.6]],
  scienceseco_juste: [['pieces', 1.2, 0.9], ['ding', 1.4, 0.7, 0.2]],
  scienceseco_pieces: [['pieces', 1.3, 0.2], ['pieces', 1.5, 0.16, 0.7], ['pieces', 1.4, 0.18, 1.4]],
  economie_faux: [['grincement', 1.1, 0.9], ['#boing', 0.8, 0.7, 0.2], ['chute_objets', 1.2, 0.6, 0.6]],
  economie_juste: [['ding', 1.2, 0.9], ['pieces', 1.2, 0.7, 0.15]],
  economie_balance: [['grincement', 1.5, 0.16], ['cliquetis', 1.1, 0.18, 0.5]],
  sociologie_faux: [['voix_moqueuse', 1.1, 0.6], ['#boing', 0.9, 0.8, 0.1], ['souffle', 1.2, 0.6, 0.4]],
  sociologie_juste: [['applaudissements', 1.1, 0.8], ['#pop', 1.2, 0.6]],
  sociologie_rumeur: [['voix_timide', 1.4, 0.14], ['voix_timide', 1.6, 0.14, 0.9], ['etonnement', 1.3, 0.16, 2.2]],
  sociologie_vote: [['pages', 1.4, 0.2], ['#pop', 1.1, 0.2, 1]],
  psychologie_faux: [['soupir', 1, 0.8], ['#boing', 0.7, 0.8, 0.1], ['souffle', 0.8, 0.6, 0.4]],
  psychologie_juste: [['clochette', 0.8, 0.8], ['soupir', 1.4, 0.4, 0.4]],
  psychologie_soupir: [['soupir', 0.8, 0.26], ['grincement', 1.4, 0.12, 1.2]],
  psychologie_cubes: [['tapotis', 1.2, 0.2], ['tapotis', 1.4, 0.18, 0.3]],
  philosophie_faux: [['cassette', 0.8, 0.9], ['#boing', 0.6, 0.6, 0.3], ['etonnement', 0.8, 0.5, 0.7]],
  philosophie_juste: [['ding', 0.8, 0.9], ['clochette', 1.3, 0.6, 0.25]],
  philosophie_idee: [['etonnement', 1.2, 0.16], ['ding', 1.5, 0.22, 0.5], ['soupir', 1.1, 0.18, 2.2]],
  philosophie_sablier: [['graines', 1.2, 0.2], ['graines', 1.4, 0.16, 0.6]],
  morale_faux: [['souffle', 1, 0.8], ['#boing', 1, 0.7, 0.1], ['soupir', 1.2, 0.5, 0.5]],
  morale_juste: [['applaudissements', 1.1, 0.8], ['clochette', 1.2, 0.6, 0.2]],
  morale_coucou: [['voix_timide', 1.3, 0.16], ['#pop', 1.4, 0.16, 0.4], ['#pop', 1.6, 0.14, 0.8]],
  religion_faux: [['souffle', 0.8, 0.7], ['clochette', 0.6, 0.6, 0.2], ['soupir', 1, 0.4, 0.6]],
  religion_juste: [['clochette', 0.9, 0.8], ['clochette', 1.35, 0.7, 0.25]],
  religion_colombe: [['colombe', 1, 0.2], ['souffle', 1.6, 0.1, 0.8], ['colombe', 1.2, 0.16, 4.6]],
  musique_faux: [['#boing', 0.8, 1], ['#cymbale', 0.7, 0.6, 0.1], ['grincement', 1.2, 0.4, 0.5]],
  musique_juste: [['piano_jouet', 1, 0.9], ['#cymbale', 1.3, 0.4, 0.3]],
  musique_piano: [['piano_jouet', 1, 0.24], ['piano_jouet', 1.2, 0.2, 1.4]],
  arts_faux: [['#plouf', 0.9, 1], ['#glou', 1.1, 0.8, 0.3], ['bulles', 0.9, 0.6, 0.6]],
  arts_juste: [['#pop', 1.2, 0.9], ['clochette', 1.4, 0.7, 0.15]],
  arts_pinceau: [['pages', 1.6, 0.14], ['pages', 1.8, 0.12, 0.7], ['pages', 1.7, 0.12, 1.4]],
  medias_faux: [['cassette', 1.2, 0.8], ['souffle', 1.6, 0.8, 0.1], ['etonnement', 1.1, 0.5, 0.5]],
  medias_juste: [['ding', 1.2, 0.8], ['appareils', 1.1, 0.6, 0.2]],
  medias_zap: [['cassette', 1.7, 0.14]],
  informatique_faux: [['cassette', 0.7, 0.8], ['souffle', 0.8, 0.7, 0.2], ['soupir', 0.9, 0.5, 0.6]],
  informatique_juste: [['doop', 1.2, 0.8], ['ding', 1.5, 0.7, 0.2]],
  informatique_bip: [['doop', 1.5, 0.16], ['machine_ecrire', 1.4, 0.12, 0.5]],
  ia_faux: [['doop', 0.6, 0.8], ['souffle', 1.3, 0.9, 0.2], ['etonnement', 1.4, 0.5, 0.6]],
  ia_juste: [['doop', 1.3, 0.8], ['clochette', 1.5, 0.6, 0.2]],
  ia_robot: [['doop', 1.6, 0.16], ['doop', 1.9, 0.14, 0.35], ['cliquetis', 1.4, 0.14, 1]],
  video_faux: [['cassette', 0.8, 1], ['cassette', 1.1, 0.7, 0.4], ['foule_rit', 1, 0.35, 0.8]],
  video_juste: [['applaudissements', 1, 0.8], ['ding', 1.1, 0.6]],
  video_travelling: [['cliquetis', 1.2, 0.16], ['cliquetis', 1.3, 0.12, 1.3], ['cliquetis', 1.2, 0.12, 2.6]],
  video_clap: [['tapotis', 0.6, 0.35, 0.7]],
  audio_faux: [['#gong', 0.7, 0.7], ['#boing', 0.7, 1, 0.05], ['souffle', 0.7, 0.6, 0.2]],
  audio_juste: [['#cymbale', 1.1, 0.7], ['ding', 1.3, 0.7, 0.2]],
  audio_basse: [['#gong', 0.5, 0.14], ['tapotis', 0.5, 0.3, 0.4], ['tapotis', 0.5, 0.3, 0.8]],
  ecriture_faux: [['#boing', 1.1, 0.8], ['souffle', 1.2, 0.7, 0.1], ['soupir', 1.5, 0.4, 0.5]],
  ecriture_juste: [['ding', 1.3, 0.8], ['pages', 1.3, 0.6, 0.15]],
  ecriture_cubes: [['tapotis', 1.3, 0.2], ['tapotis', 1.5, 0.2, 0.3], ['tapotis', 1.7, 0.2, 0.6]],
  secondaire_faux: [['#trappe', 1, 0.9], ['voix_moqueuse', 1, 0.4, 0.5]],
  secondaire_juste: [['sonnette', 1.1, 0.5], ['#hourra', 1, 0.35, 0.3]],
  sec_distributeur: [['cliquetis', 0.8, 0.22], ['rebond', 0.8, 0.28, 0.9]],
  sec_copies: [['pages', 1, 0.3], ['pages', 1.2, 0.25, 0.4]],
  sec_francais_faux: [['tapotis', 0.9, 0.7], ['pages', 1.2, 0.8, 0.25], ['soupir', 1, 0.4, 0.7]],
  sec_francais_juste: [['machine_ecrire', 1.1, 0.8], ['ding', 1.4, 0.8, 0.6]],
  secf_machine: [['machine_ecrire', 1, 0.3], ['ding', 1.5, 0.18, 1.1]],
  sec_anglais_faux: [['#trappe', 1, 0.9], ['voix_ancienne', 1.1, 0.45, 0.5]],
  sec_anglais_juste: [['clochette', 0.9, 0.8], ['clochette', 1.2, 0.8, 0.25], ['applaudissements', 1.1, 0.35, 0.4]],
  seca_cabine: [['sonnette', 1.25, 0.25], ['sonnette', 1.25, 0.25, 0.5]],
  sec_neerlandais_faux: [['grincement', 1.1, 0.6], ['#boing', 0.9, 0.8, 0.35]],
  sec_neerlandais_juste: [['sonnette', 1.5, 0.6], ['sonnette', 1.5, 0.6, 0.2], ['#hourra', 1.1, 0.35, 0.35]],
  secn_lampes: [['#clic', 1, 0.2], ['#clic', 1.2, 0.2, 0.2], ['#clic', 1.4, 0.2, 0.4]],
  sec_allemand_faux: [['cliquetis', 0.9, 0.6], ['#boing', 0.8, 0.8, 0.5]],
  sec_allemand_juste: [['piano_jouet', 1, 0.8], ['piano_jouet', 1.25, 0.8, 0.2], ['applaudissements', 1, 0.35, 0.4]],
  seca2_tour: [['doop', 1.3, 0.2], ['doop', 1.6, 0.2, 0.25]],
  seca2_ludwig: [['piano_jouet', 0.75, 0.3], ['voix_chantante', 0.8, 0.2, 0.4]],
  sec_espagnol_faux: [['graines', 1, 0.7], ['#boing', 0.7, 0.9, 0.3]],
  sec_espagnol_juste: [['graines', 1.2, 0.8], ['voix_supporter', 1.1, 0.5, 0.25], ['#hourra', 1, 0.4, 0.4]],
  sece_crane: [['rire', 0.8, 0.25], ['graines', 0.9, 0.25, 0.1]],
  sec_latin_faux: [['grincement', 0.6, 0.8], ['#gong', 0.8, 0.6, 0.4]],
  sec_latin_juste: [['fanfare', 0.95, 0.7], ['applaudissements', 1, 0.35, 0.5]],
  secl_bouche: [['grincement', 0.5, 0.25], ['voix_ancienne', 0.75, 0.3, 0.4]],
  sec_maths_faux: [['#boing', 0.7, 1], ['cliquetis', 1.1, 0.5, 0.2]],
  sec_maths_juste: [['ding', 1, 0.8], ['ding', 1.25, 0.8, 0.18], ['ding', 1.5, 0.8, 0.36]],
  secm_courbe: [['doop', 0.8, 0.18], ['doop', 1.1, 0.18, 0.25], ['doop', 1.4, 0.18, 0.5]],
  sec_sciences_faux: [['bulles', 0.8, 0.8], ['eclaboussure', 1.1, 0.7, 0.3]],
  sec_sciences_juste: [['doop', 1, 0.6], ['doop', 1.3, 0.6, 0.15], ['ding', 1.4, 0.8, 0.3]],
  secs_eclair: [['tonnerre', 1.9, 0.14], ['cliquetis', 1.8, 0.2]],
  secs_micro: [['doop', 1.5, 0.16], ['etonnement', 1.2, 0.2, 0.3]],
  sec_physique_faux: [['souffle', 0.8, 0.7], ['#boing', 0.8, 0.9, 0.35]],
  sec_physique_juste: [['souffle', 1.3, 0.6], ['#hourra', 1.1, 0.4, 0.35]],
  secp_fusee: [['vapeur', 1.2, 0.25], ['eclaboussure', 1.3, 0.22, 0.3]],
  secp_onde: [['voix_siffleuse', 1, 0.12]],
  sec_chimie_faux: [['petard_confettis', 0.8, 0.7], ['vapeur', 0.8, 0.6, 0.15], ['voix_enrhumee', 1, 0.35, 0.7]],
  sec_chimie_juste: [['bulles', 1.3, 0.7], ['ding', 1.3, 0.8, 0.25], ['ding', 1.6, 0.8, 0.42]],
  secc_goutte: [['gouttes', 1.1, 0.22], ['doop', 1.6, 0.14, 0.9]],
  secc_flamme: [['feu', 1.1, 0.2]],
  sec_biologie_faux: [['bulles', 0.7, 0.7], ['machouille', 0.8, 0.6, 0.3], ['rot', 1.1, 0.4, 0.9]],
  sec_biologie_juste: [['grenouille', 1.2, 0.6], ['ding', 1.3, 0.8, 0.25], ['ding', 1.6, 0.8, 0.42]],
  secb_coeur: [['tapotis', 0.5, 0.35], ['tapotis', 0.45, 0.35, 0.5]],
  secb_grenouille: [['grenouille', 1, 0.25]],
  sec_geographie_faux: [['grincement', 0.7, 0.7], ['tonnerre', 1.2, 0.5, 0.3]],
  sec_geographie_juste: [['souffle', 1.2, 0.5], ['merle', 1, 0.6, 0.2], ['#hourra', 1, 0.35, 0.4]],
  secg_pluie: [['gouttes', 1, 0.22], ['tonnerre', 0.8, 0.14, 0.8]],
  secg_satellite: [['doop', 1.8, 0.12], ['doop', 1.8, 0.12, 0.4]],
  sec_histoire_faux: [['cassette', 0.9, 0.8], ['voix_ancienne', 0.9, 0.4, 0.6]],
  sec_histoire_juste: [['fanfare', 1, 0.7], ['pages', 1.1, 0.4, 0.5]],
  sech_presse: [['grincement', 0.8, 0.25], ['tapotis', 0.6, 0.3, 0.7], ['pages', 1, 0.25, 1.3]],
  sech_radio: [['voix_siffleuse', 0.8, 0.12], ['voix_savante', 1.2, 0.18, 0.6]],
  sec_scienceseco_faux: [['pieces', 0.8, 0.8], ['#boing', 0.7, 0.8, 0.4]],
  sec_scienceseco_juste: [['pieces', 1.2, 0.8], ['ding', 1.5, 0.8, 0.25], ['#hourra', 1, 0.3, 0.4]],
  secse_bourse: [['doop', 1, 0.18], ['doop', 1.2, 0.18, 0.15], ['doop', 0.8, 0.18, 0.3]],
  secse_ticket: [['cliquetis', 1.5, 0.22], ['cliquetis', 1.6, 0.2, 0.6]],
  sec_economie_faux: [['cliquetis', 0.7, 0.6], ['#trappe', 1.2, 0.7, 0.3]],
  sec_economie_juste: [['pieces', 1.1, 0.7], ['ding', 1.7, 0.9, 0.2]],
  secec_colis: [['tapotis', 0.8, 0.25], ['etonnement', 1.4, 0.2, 0.4]],
  secec_caisse: [['ding', 1.8, 0.22], ['pieces', 1.2, 0.22, 0.15]],
  sec_sociologie_faux: [['foule_rit', 1, 0.5], ['#pop', 0.7, 0.9, 0.15]],
  sec_sociologie_juste: [['applaudissements', 1.1, 0.6], ['#hourra', 1, 0.4, 0.2]],
  secso_foule: [['tapotis', 1.3, 0.22], ['tapotis', 1.5, 0.2, 0.3]],
  secso_micro: [['voix_timide', 1.1, 0.2], ['voix_savante', 1.3, 0.18, 0.6]],
  sec_psychologie_faux: [['machouille', 0.8, 0.7], ['etonnement', 0.8, 0.4, 0.6]],
  sec_psychologie_juste: [['ding', 1.2, 0.8], ['etonnement', 1.3, 0.45, 0.25]],
  secpsy_idee: [['ding', 1.6, 0.16], ['doop', 1.4, 0.16, 0.2]],
  secpsy_cloche: [['clochette', 1, 0.28], ['voix_timide', 0.8, 0.2, 0.7]],
  sec_philosophie_faux: [['grincement', 0.8, 0.7], ['eclaboussure', 1, 0.6, 0.5]],
  sec_philosophie_juste: [['etonnement', 1, 0.5], ['applaudissements', 0.9, 0.4, 0.35]],
  secphi_planche: [['tapotis', 0.7, 0.22], ['#clic', 0.7, 0.2, 0.9]],
  secphi_sablier: [['graines', 0.8, 0.2]],
  sec_morale_faux: [['#trappe', 1, 0.9], ['voix_moqueuse', 0.9, 0.35, 0.5]],
  sec_morale_juste: [['applaudissements', 1, 0.7], ['voix_supporter', 1, 0.35, 0.3]],
  secmo_urne: [['pages', 1.3, 0.22], ['machouille', 1.2, 0.2, 0.9]],
  secmo_megaphone: [['voix_supporter', 1.2, 0.2]],
  sec_religion_faux: [['souffle', 0.9, 0.6], ['clochette', 0.6, 0.5, 0.3]],
  sec_religion_juste: [['clochette', 1, 0.8], ['clochette', 1.25, 0.8, 0.25], ['clochette', 1.5, 0.7, 0.5]],
  secre_roue: [['cliquetis', 1.1, 0.2], ['clochette', 1.1, 0.22, 1.5]],
  secre_souffle: [['souffle', 1.2, 0.18]],
  sec_musique_faux: [['#roulement', 1, 0.7], ['#cymbale', 0.9, 0.6, 0.5], ['#boing', 1, 0.7, 0.55]],
  sec_musique_juste: [['piano_jouet', 1, 0.8], ['piano_jouet', 1.25, 0.8, 0.15], ['piano_jouet', 1.5, 0.8, 0.3], ['#cymbale', 1.1, 0.5, 0.45]],
  secmu_batterie: [['#blague', 1, 0.22], ['#roulement', 1.1, 0.16, 1.4]],
  secmu_synthe: [['piano_jouet', 1, 0.2], ['piano_jouet', 1.2, 0.2, 0.2], ['piano_jouet', 1.5, 0.2, 0.4]],
  sec_arts_faux: [['#plouf', 0.8, 0.8], ['machouille', 0.7, 0.5, 0.3]],
  sec_arts_juste: [['etonnement', 1.2, 0.5], ['applaudissements', 1.1, 0.5, 0.3]],
  secar_pose: [['cliquetis', 1.3, 0.2], ['tapotis', 1.2, 0.2, 0.3]],
  secar_potier: [['machouille', 0.7, 0.16]],
  sec_medias_faux: [['cassette', 1.2, 0.8], ['voix_enrhumee', 1, 0.35, 0.5]],
  sec_medias_juste: [['flash_photo', 1, 0.7], ['fanfare', 1.2, 0.6, 0.25]],
  secme_antenne: [['voix_siffleuse', 1.2, 0.12], ['doop', 1.4, 0.18, 0.5]],
  secme_zap: [['cassette', 1.4, 0.18], ['#clic', 1.3, 0.2, 0.2]],
  sec_informatique_faux: [['doop', 0.5, 0.7], ['cassette', 0.8, 0.6, 0.2], ['doop', 0.4, 0.6, 0.5]],
  sec_informatique_juste: [['doop', 1, 0.6], ['doop', 1.33, 0.6, 0.12], ['doop', 1.67, 0.6, 0.24], ['ding', 1.5, 0.7, 0.4]],
  secin_bras: [['metal', 1.4, 0.14], ['grincement', 1.6, 0.16, 0.3]],
  secin_code: [['tapotis', 1.6, 0.24], ['tapotis', 1.7, 0.22, 0.35]],
  sec_ia_faux: [['doop', 0.6, 0.6], ['souffle', 0.8, 0.6, 0.2], ['doop', 0.45, 0.6, 0.5]],
  sec_ia_juste: [['doop', 1, 0.55], ['doop', 1.25, 0.55, 0.1], ['doop', 1.5, 0.55, 0.2], ['doop', 2, 0.55, 0.3]],
  secia_pensee: [['doop', 1.3, 0.16], ['doop', 1.6, 0.16, 0.15], ['ding', 1.7, 0.14, 0.4]],
  secia_chat: [['chat', 1.1, 0.25], ['doop', 1.5, 0.16, 0.7]],
  sec_technologie_faux: [['metal', 0.7, 0.6], ['cliquetis', 0.7, 0.6, 0.25], ['#boing', 0.8, 0.7, 0.5]],
  sec_technologie_juste: [['metal', 1.3, 0.5], ['ding', 1.4, 0.8, 0.2], ['ding', 1.7, 0.8, 0.36]],
  secte_imprime: [['cliquetis', 1.7, 0.16], ['voix_siffleuse', 1.4, 0.08, 0.3]],
  secte_engrenage: [['cliquetis', 0.9, 0.2], ['grincement', 1.3, 0.14, 0.5]],
  sec_video_faux: [['cassette', 0.8, 0.9], ['cliquetis', 1.4, 0.5, 0.4]],
  sec_video_juste: [['tapotis', 0.7, 0.9], ['applaudissements', 1, 0.5, 0.25]],
  secvi_grue: [['grincement', 1.4, 0.15]],
  secvi_drone: [['ronflement', 2, 0.12], ['doop', 1.6, 0.14, 0.6]],
  sec_audio_faux: [['cassette', 0.7, 0.8], ['voix_enrhumee', 0.9, 0.4, 0.4]],
  sec_audio_juste: [['#roulement', 1.2, 0.5], ['#cymbale', 1.1, 0.7, 0.4]],
  secau_fader: [['doop', 0.9, 0.16], ['doop', 1.2, 0.16, 0.2]],
  secau_coco: [['galop', 1, 0.3]],
  amphi_faux: [['pages', 0.8, 0.7], ['foule_rit', 0.9, 0.4, 0.4]],
  amphi_juste: [['applaudissements', 1, 0.7], ['tapotis', 0.8, 0.5, 0.1]],
  amphi_tableau: [['grincement', 0.9, 0.2], ['tapotis', 0.6, 0.2, 0.8]],
  amphi_avion: [['souffle', 1.5, 0.2], ['foule_rit', 1.1, 0.14, 1.2]],
  radio_faux: [['grincement', 1.1, 0.35, 0], ['souffle', 0.8, 0.4, 0.25]],
  radio_juste: [['ding', 1.2, 0.5, 0], ['applaudissements', 1, 0.4, 0.2]],
  radio_micro: [['metal', 1.6, 0.12, 0], ['#clic', 1, 0.2, 0.5]],
  radio_disque: [['cassette', 1.3, 0.2, 0]],
  plateau_faux: [['cassette', 1, 0.45, 0], ['#boing', 0.8, 0.3, 0.6]],
  plateau_juste: [['applaudissements', 1.05, 0.5, 0], ['sifflet_fete', 1, 0.25, 0.3]],
  plateau_monde: [['doop', 1.1, 0.2, 0]],
  plateau_clap: [['tapotis', 0.7, 0.35, 0.45]],
  montage_faux: [['doop', 0.7, 0.45, 0], ['cassette', 0.8, 0.35, 0.15]],
  montage_juste: [['ding', 1.3, 0.5, 0], ['clochette', 1.2, 0.35, 0.15]],
  montage_coupe: [['metal', 1.8, 0.16, 0.1], ['metal', 2, 0.16, 0.5], ['metal', 1.8, 0.14, 0.9]],
  montage_chat: [['chat', 1.1, 0.22, 0]],
  labophoto_faux: [['flash_photo', 0.8, 0.5, 0], ['souffle', 0.9, 0.4, 0.2]],
  labophoto_juste: [['flash_photo', 1.1, 0.5, 0], ['ding', 1.2, 0.45, 0.25]],
  labophoto_bain: [['gouttes', 1, 0.22, 0], ['eclaboussure', 1.4, 0.12, 0.3]],
  labophoto_flash: [['flash_photo', 1.2, 0.18, 0]],
  galerie_faux: [['grincement', 0.8, 0.3, 0], ['machouille', 0.8, 0.45, 0.3]],
  galerie_juste: [['etonnement', 1.1, 0.4, 0], ['applaudissements', 1.15, 0.35, 0.3]],
  galerie_mobile: [['clochette', 0.8, 0.14, 0], ['clochette', 1.1, 0.12, 0.5]],
  galerie_regard: [['#boing', 1.4, 0.16, 0]],
  museeart_faux: [['#trappe', 1, 0.5, 0], ['chute_objets', 0.9, 0.3, 0.5]],
  museeart_juste: [['fanfare', 1.05, 0.45, 0], ['applaudissements', 1.1, 0.35, 0.3]],
  museeart_statue: [['grincement', 0.6, 0.18, 0]],
  museeart_portrait: [['grenouille', 1.1, 0.22, 0.1]],
  museenature_faux: [['dinosaure', 1.1, 0.4, 0], ['machouille', 0.7, 0.4, 0.4]],
  museenature_juste: [['dinosaure', 1.5, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.35]],
  museenature_dino: [['dinosaure', 0.8, 0.16, 0.1], ['grincement', 0.7, 0.12, 0]],
  museenature_oeuf: [['croque', 1.2, 0.24, 0], ['canards', 1.6, 0.18, 0.9]],
  coffeeshop_barista: [['vapeur', 1, 0.2, 0], ['tasses', 1.1, 0.16, 0.7]],
  coffeeshop_chat: [['chat', 1, 0.18, 0]],
  fashionweek_faux: [['#boing', 0.8, 0.3, 0], ['souffle', 1.1, 0.4, 0.25]], fashionweek_juste: [['appareils', 1, 0.45, 0], ['flash_photo', 1.1, 0.4, 0.2], ['applaudissements', 1.15, 0.35, 0.4]], fashionweek_flash: [['flash_photo', 1.2, 0.16, 0]], fashionweek_couture: [['tapotis', 1.5, 0.16, 0], ['cliquetis', 1.4, 0.12, 0.3]],
  atelierarchi_faux: [['chute_objets', 1.1, 0.4, 0], ['pages', 0.9, 0.4, 0.3]], atelierarchi_juste: [['ding', 1.1, 0.45, 0], ['tapotis', 1.2, 0.3, 0.15]], atelierarchi_maquette: [['tapotis', 1.3, 0.16, 0], ['#pop', 1.3, 0.12, 0.35]], atelierarchi_lampe: [['grincement', 1.5, 0.12, 0]],
  architecture_faux: [['chute_objets', 1, 0.45, 0], ['#boing', 0.7, 0.3, 0.3]],
  architecture_juste: [['ding', 1.1, 0.5, 0], ['tapotis', 1.2, 0.3, 0.15]],
  architecture_ville: [['tapotis', 1.3, 0.2, 0], ['#pop', 1.2, 0.16, 0.4], ['#pop', 1.5, 0.16, 0.7]],
  architecture_lampe: [['grincement', 1.5, 0.16, 0]],
  foret_faux: [['#boing', 0.9, 0.5, 0], ['feuillage', 1, 0.4, 0.2]],
  foret_juste: [['clochette', 1.3, 0.45, 0], ['clochette', 1.6, 0.35, 0.15], ['merle', 1.1, 0.3, 0.35]],
  foret_loup: [['ronflement', 0.9, 0.16, 0], ['machouille', 0.8, 0.14, 0.9]],
  foret_grenouille: [['grenouille', 1.2, 0.22, 0], ['eclaboussure', 1.3, 0.16, 0.75]],
  chateau_faux: [['souffle', 1, 0.45, 0], ['soupir', 1, 0.35, 0.35]],
  chateau_juste: [['clochette', 1.5, 0.45, 0], ['fanfare', 1.2, 0.35, 0.15]],
  chateau_carrosse: [['clochette', 1.8, 0.2, 0], ['clochette', 1.4, 0.16, 0.2]],
  chateau_miroir: [['voix_ancienne', 1.2, 0.2, 0]],
  geants_faux: [['souffle', 1.1, 0.45, 0], ['etonnement', 1, 0.35, 0.3]],
  geants_juste: [['pieces', 1.2, 0.45, 0], ['oie', 1.2, 0.35, 0.3]],
  geants_oeil: [['grincement', 0.6, 0.16, 0]],
  geants_haricot: [['gonfleur', 1.2, 0.14, 0], ['feuillage', 1.1, 0.18, 0.5]],
  geants_oie: [['oie', 1.1, 0.2, 0], ['#pop', 1, 0.22, 1.0]],
  football_faux: [['sifflet', 1, 0.4, 0], ['foule_rit', 1, 0.35, 0.3]],
  football_juste: [['applaudissements', 1, 0.45, 0], ['klaxon', 1.2, 0.2, 0.3]],
  football_but: [['#pop', 0.7, 0.25, 0], ['applaudissements', 1.1, 0.18, 0.8]],
  football_carton: [['sifflet', 1.1, 0.18, 0]],
  basket_faux: [['rebond', 0.8, 0.5, 0], ['etonnement', 1, 0.35, 0.25]],
  basket_juste: [['applaudissements', 1.1, 0.4, 0], ['rebond', 1.2, 0.35, 0.1]],
  basket_panier: [['rebond', 1, 0.22, 0], ['rebond', 1.1, 0.16, 1.5]],
  basket_tourne: [['souffle', 1.4, 0.14, 0]],
  volley_faux: [['#boing', 0.9, 0.45, 0], ['sifflet', 1, 0.3, 0.3]],
  volley_juste: [['applaudissements', 1.1, 0.4, 0], ['sifflet', 1.3, 0.2, 0.1]],
  volley_smash: [['rebond', 1.4, 0.2, 0]],
  volley_sifflet: [['sifflet', 1.2, 0.16, 0]],
  rugby_faux: [['chute_objets', 0.9, 0.4, 0], ['voix_supporter', 1, 0.3, 0.4]],
  rugby_juste: [['applaudissements', 0.95, 0.45, 0], ['voix_supporter', 1.1, 0.3, 0.3]],
  rugby_tir: [['#pop', 0.6, 0.25, 0.3], ['voix_supporter', 1, 0.14, 1.5]],
  rugby_sac: [['rebond', 0.7, 0.2, 0]],
  hockey_faux: [['metal', 1, 0.3, 0], ['etonnement', 1, 0.35, 0.3]],
  hockey_juste: [['klaxon', 0.8, 0.3, 0], ['applaudissements', 1, 0.4, 0.15]],
  hockey_tir: [['metal', 1.4, 0.14, 0.2]],
  hockey_surfaceuse: [['klaxon', 1.1, 0.16, 0]],
  tennis_faux: [['rebond', 0.8, 0.35, 0], ['soupir', 1, 0.4, 0.25]],
  tennis_juste: [['applaudissements', 1.2, 0.4, 0], ['rebond', 1.5, 0.3, 0]],
  tennis_machine: [['#pop', 1.2, 0.18, 0], ['#pop', 1.3, 0.16, 0.4], ['#pop', 1.4, 0.14, 0.8]],
  tennis_arbitre: [['etonnement', 0.9, 0.14, 0]],
  pingpong_faux: [['rebond', 1.6, 0.35, 0], ['rebond', 1.8, 0.25, 0.12], ['soupir', 1, 0.35, 0.3]],
  pingpong_juste: [['applaudissements', 1.2, 0.4, 0], ['#pop', 1.6, 0.3, 0]],
  pingpong_folie: [['#pop', 1.8, 0.14, 0], ['#pop', 1.6, 0.14, 0.18], ['#pop', 1.8, 0.12, 0.36], ['#pop', 1.6, 0.12, 0.54]],
  pingpong_panier: [['graines', 1.2, 0.16, 0]],
  athletisme_faux: [['sifflet', 1, 0.35, 0], ['chute_objets', 1.1, 0.25, 0.3]],
  athletisme_juste: [['applaudissements', 1, 0.45, 0], ['fanfare', 1.2, 0.25, 0.25]],
  athletisme_perche: [['#boing', 0.8, 0.22, 1.0], ['applaudissements', 1.2, 0.14, 2.4]],
  athletisme_podium: [['fanfare', 1.1, 0.14, 0]],
  gymnastique_faux: [['#boing', 1.1, 0.45, 0], ['etonnement', 1.1, 0.35, 0.35]],
  gymnastique_juste: [['applaudissements', 1.1, 0.45, 0], ['clochette', 1.4, 0.3, 0.1]],
  gymnastique_soleil: [['souffle', 1.3, 0.14, 0], ['souffle', 1.4, 0.14, 0.8]],
  gymnastique_ruban: [['clochette', 1.6, 0.14, 0]],
  natation_faux: [['eclaboussure', 0.8, 0.5, 0], ['bulles', 1, 0.35, 0.35]],
  natation_juste: [['eclaboussure', 1.2, 0.35, 0], ['applaudissements', 1.1, 0.4, 0.15]],
  natation_plouf: [['eclaboussure', 1.4, 0.12, 0]],
  natation_plongeon: [['#boing', 0.9, 0.18, 0.1], ['eclaboussure', 0.8, 0.25, 1.6]],
  judo_faux: [['chute_objets', 0.8, 0.3, 0], ['soupir', 1, 0.35, 0.3]],
  judo_juste: [['voix_heroique', 1.2, 0.35, 0], ['ding', 0.7, 0.35, 0.1]],
  judo_prise: [['souffle', 1.2, 0.16, 0.5], ['rebond', 0.6, 0.25, 1.6]],
  judo_panda: [['ronflement', 1.2, 0.12, 0]],
  boxe_faux: [['rebond', 0.6, 0.5, 0], ['etonnement', 0.9, 0.35, 0.3]],
  boxe_juste: [['#gong', 1.1, 0.35, 0], ['applaudissements', 1, 0.4, 0.15]],
  boxe_sac: [['#boing', 0.8, 0.2, 0]],
  boxe_gong: [['#gong', 1, 0.14, 0.15]],
  escrime_faux: [['metal', 1.3, 0.3, 0], ['soupir', 1, 0.35, 0.3]],
  escrime_juste: [['metal', 1.7, 0.25, 0], ['ding', 1.2, 0.4, 0.1], ['applaudissements', 1.2, 0.3, 0.25]],
  escrime_touche: [['cliquetis', 1.4, 0.14, 0], ['ding', 1.1, 0.14, 0.3]],
  escrime_armure: [['grincement', 1.2, 0.14, 0], ['voix_ancienne', 0.8, 0.12, 0.6]],
  equitation_faux: [['galop', 0.8, 0.4, 0], ['souffle', 1, 0.3, 0.4]],
  equitation_juste: [['galop', 1.2, 0.35, 0], ['applaudissements', 1.1, 0.4, 0.2]],
  equitation_saut: [['galop', 1, 0.18, 0]],
  equitation_box: [['souffle', 0.8, 0.16, 0], ['machouille', 0.9, 0.12, 0.6]],
  tiralarc_faux: [['souffle', 1.6, 0.35, 0], ['etonnement', 1, 0.35, 0.3]],
  tiralarc_juste: [['#pop', 0.8, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  tiralarc_fleche: [['souffle', 1.9, 0.16, 0], ['#pop', 0.7, 0.22, 0.5]],
  tiralarc_pomme: [['souffle', 1.9, 0.14, 0], ['croque', 1.1, 0.18, 0.45]],
  aviron_faux: [['eclaboussure', 0.8, 0.45, 0], ['canards', 1, 0.25, 0.4]],
  aviron_juste: [['eclaboussure', 1.2, 0.3, 0], ['applaudissements', 1.1, 0.4, 0.15]],
  aviron_cadence: [['voix_heroique', 1.5, 0.1, 0], ['eclaboussure', 1.3, 0.12, 0.4]],
  aviron_canards: [['canards', 1.1, 0.18, 0]],
  cyclisme_faux: [['sonnette', 0.7, 0.35, 0], ['souffle', 0.8, 0.35, 0.3]],
  cyclisme_juste: [['sonnette', 1.2, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  cyclisme_sprint: [['cliquetis', 1.5, 0.14, 0], ['sonnette', 1.2, 0.14, 0.8]],
  cyclisme_vache: [['grelot', 0.7, 0.18, 0]],
  escalade_faux: [['souffle', 0.8, 0.4, 0], ['etonnement', 1, 0.35, 0.3]],
  escalade_juste: [['ding', 1.2, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  escalade_chute: [['etonnement', 1.2, 0.14, 0], ['souffle', 0.7, 0.2, 0.7]],
  escalade_magnesie: [['voix_enrhumee', 1.1, 0.16, 0.3]],
  ski_faux: [['souffle', 0.9, 0.45, 0], ['#boing', 1, 0.3, 0.25]],
  ski_juste: [['grelot', 1.2, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  ski_bonhomme: [['#pop', 0.9, 0.2, 0], ['rire', 1.3, 0.12, 0.9]],
  ski_chocolat: [['bulles', 0.9, 0.16, 0]],
  patinage_faux: [['souffle', 1.3, 0.4, 0], ['etonnement', 1.1, 0.35, 0.3]],
  patinage_juste: [['clochette', 1.5, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  patinage_porte: [['clochette', 1.7, 0.14, 0]],
  patinage_manchot: [['voix_siffleuse', 1.4, 0.12, 0]],
  bowling_faux: [['#roulement', 1, 0.4, 0], ['#trappe', 0.9, 0.35, 0.5]],
  bowling_juste: [['chute_objets', 1.3, 0.4, 0], ['#hourra', 1, 0.35, 0.3]],
  bowling_strike: [['rebond', 0.7, 0.12, 0.2], ['chute_objets', 1.4, 0.2, 0.95]],
  bowling_retour: [['cliquetis', 0.8, 0.12, 0]],
  billard_faux: [['#trappe', 0.8, 0.4, 0], ['soupir', 1, 0.3, 0.4]],
  billard_juste: [['cliquetis', 1.4, 0.4, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  billard_casse: [['#clic', 0.8, 0.25, 0.3], ['chute_objets', 1.8, 0.14, 0.45]],
  billard_juke: [['doop', 1, 0.14, 0]],
  snooker_faux: [['#trappe', 0.8, 0.35, 0], ['etonnement', 0.9, 0.3, 0.4]],
  snooker_juste: [['#clic', 0.9, 0.4, 0], ['applaudissements', 1, 0.35, 0.2]],
  snooker_coup: [['#clic', 0.9, 0.22, 0.2], ['#pop', 0.6, 0.18, 4.2]],
  snooker_theiere: [['voix_savante', 1.3, 0.12, 0], ['vapeur', 1.4, 0.12, 0.9]],
  flechettes_faux: [['souffle', 1.5, 0.35, 0], ['etonnement', 1, 0.35, 0.3]],
  flechettes_juste: [['#pop', 0.8, 0.4, 0], ['foule_rit', 1.1, 0.3, 0.2]],
  flechettes_tir: [['#pop', 0.9, 0.16, 0.6], ['#pop', 0.8, 0.16, 1.35], ['#pop', 1, 0.18, 2.1]],
  flechettes_chat: [['chat', 1.1, 0.18, 0], ['tasses', 0.9, 0.16, 1.7]],
  petanque_faux: [['#boing', 0.8, 0.35, 0], ['soupir', 1, 0.3, 0.35]],
  petanque_juste: [['metal', 1.5, 0.35, 0], ['applaudissements', 1.1, 0.35, 0.15]],
  petanque_tir: [['metal', 1.7, 0.16, 1.1]],
  petanque_cigale: [['graines', 1.7, 0.18, 0], ['graines', 1.7, 0.16, 0.9]],
  golf_faux: [['#plouf', 1.1, 0.4, 0], ['soupir', 1, 0.3, 0.4]],
  golf_juste: [['#pop', 0.7, 0.4, 0], ['applaudissements', 1.1, 0.4, 0.2]],
  golf_putt: [['#clic', 1.1, 0.2, 0.5], ['#pop', 0.6, 0.18, 3]],
  golf_taupe: [['#pop', 1.3, 0.2, 0], ['voix_moqueuse', 1.2, 0.12, 0.3]],
  kitesurf_faux: [['#plouf', 0.9, 0.45, 0], ['eclaboussure', 1, 0.3, 0.2]],
  kitesurf_juste: [['souffle', 1.6, 0.3, 0], ['#hourra', 1.1, 0.35, 0.2]],
  kitesurf_saut: [['souffle', 1.4, 0.16, 0], ['eclaboussure', 1.1, 0.16, 2.7]],
  kitesurf_crabe: [['sifflet', 1.3, 0.12, 0]],
  planche_faux: [['#plouf', 0.9, 0.45, 0], ['dauphin', 1, 0.25, 0.4]],
  planche_juste: [['dauphin', 1.2, 0.35, 0], ['#hourra', 1.1, 0.35, 0.2]],
  planche_plouf: [['eclaboussure', 0.9, 0.18, 0.8]],
  planche_dauphin: [['dauphin', 1.1, 0.18, 0], ['eclaboussure', 1.2, 0.14, 1.6]],
  voile_faux: [['eclaboussure', 0.8, 0.45, 0], ['grincement', 0.8, 0.25, 0.3]],
  voile_juste: [['klaxon', 0.6, 0.25, 0], ['#hourra', 1.1, 0.35, 0.3]],
  voile_gite: [['grincement', 0.9, 0.14, 0], ['eclaboussure', 1, 0.14, 0.9]],
  voile_goeland: [['pouet', 1.3, 0.12, 0], ['canards', 0.8, 0.12, 0.4]],
  courseauto_faux: [['grincement', 1.5, 0.35, 0], ['souffle', 0.8, 0.35, 0.4]],
  courseauto_juste: [['klaxon', 1.2, 0.3, 0], ['#hourra', 1.1, 0.35, 0.25]],
  courseauto_vroum: [['ronflement', 2, 0.14, 0]],
  courseauto_stand: [['cliquetis', 1.6, 0.16, 0.3], ['souffle', 1.6, 0.12, 1.4]],
  courseauto_drapeau: [['sifflet', 1, 0.12, 0]],
};
// Certains lieux ont de la tenue : les bruitages comiques du jeu y deviennent des bruits de papier, de machine à écrire et de clochette
const SOBRE = {
  bibliotheque: {
    arrive: [['pages', 1.1, 0.7]], part: [['pages', 0.85, 0.7]], entree: [['pages', 0.95, 0.5]], support: [['pages', 0.8, 0.6]], trappe: [], boing: [['pages', 1.2, 0.6]], pop: [['#clic', 1, 0.5]],
    roulement: (d = 1.6) => Array.from({ length: Math.max(2, Math.round(d / 0.55)) }, (_, i) => ['machine_ecrire', 1, 0.5, i * 0.52]), cymbale: [['ding', 1, 0.9]],
    bonne: [['ding', 1, 0.7], ['clochette', 1, 0.6, 0.25]], perdu: [['soupir', 0.95, 0.9]], bravo: [['applaudissements', 1, 0.6]], podium: [['clochette', 0.9, 0.8], ['applaudissements', 1, 0.8, 0.5]], canon: [['pages', 1.15, 0.8], ['pages', 0.9, 0.7, 0.35]],
  },
  // Les lieux « Corporate » : quelques notes de vibraphone feutré, et le silence. ~ : [note en hertz, niveau, retard]
  corporate: {
    clic: [['~', 1175, 0.1]], choix: [['~', 784, 0.22]], arrive: [['~', 659, 0.2], ['~', 988, 0.14, 0.09]], part: [['~', 587, 0.14]], lever: [['~', 523, 0.24], ['~', 784, 0.22, 0.14]], question: [['~', 392, 0.24], ['~', 587, 0.24, 0.16]], pop: [['~', 880, 0.14]], boing: [['~', 740, 0.14]], pschit: [['~', 494, 0.14]],
    repondu: (n = 0) => [['~', [523, 587, 659, 784, 880][n % 5], 0.16]], rang: (n = 0) => [['~', [392, 440, 523, 587, 659, 784, 880][n % 7], 0.16]], decompte: (s) => [['~', s === 1 ? 880 : 587, 0.24]], gong: [['~', 262, 0.36], ['~', 392, 0.24, 0.02]], roulement: [], trappe: [], canon: [], bravo: [], support: [], entree: [], changement: [['~', 523, 0.16], ['~', 698, 0.14, 0.12]], serie: [['~', 988, 0.2]], cymbale: [['~', 523, 0.24], ['~', 1047, 0.18, 0.05]],
    bonne: [['~', 523, 0.3], ['~', 659, 0.26, 0.12], ['~', 988, 0.24, 0.24]], perdu: [['~', 440, 0.24], ['~', 349, 0.24, 0.2]], deblocage: [['~', 659, 0.24], ['~', 988, 0.22, 0.1]], podium: [['~', 262, 0.32], ['~', 392, 0.28, 0.16], ['~', 523, 0.26, 0.32], ['~', 659, 0.24, 0.48], ['~', 988, 0.24, 0.66], ['applaudissements', 1, 0.4, 0.9]],
  },
};
let tenue = null; const sobre = (nom, ...a) => { const S = SOBRE[tenue]?.[nom]; return typeof S === 'function' ? S(...a) : S; };
export const manieres = (id) => { tenue = estSobre(id) ? 'corporate' : Object.hasOwn(SOBRE, id ?? '') ? id : null; return tenue; };
// Une lame de vibraphone frappée d'une mailloche de feutre : une note ronde, deux harmoniques qui s'éteignent vite
function feutre(f = 523, v = 0.25, t = 0) {
  const a = ctx.currentTime + t, l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 3400; l.connect(busFx); const long = Math.min(1.6, 900 / f + 0.35);
  for (const [k, g0, d] of [[1, 1, long], [2.002, 0.16, long * 0.5], [3.98, 0.09, long * 0.16]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v * g0, a + 0.007); g.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(g).connect(l); o.start(a); o.stop(a + d + 0.03); }
}
// Une pièce que l'on pose : le bruit dépend de sa matière
const POSE = { bois: [340, 0.1, 900, 0.5], laque: [420, 0.08, 1300, 0.46], pierre: [620, 0.06, 2300, 0.44], verre: [2090, 0.34, 0, 0.17], depoli: [1560, 0.16, 0, 0.22], metal: [1180, 0.3, 2600, 0.17], precieux: [1480, 0.42, 0, 0.17] };
sons.feutre = feutre; sons.toc = (m = 'bois') => { const [f, d, b, v] = POSE[m] || POSE.bois, k = 0.95 + R() * 0.1; note(f * k, 0, d, { type: 'sine', v, att: 0.002 }); note(f * 2.7 * k, 0, d * 0.45, { type: 'sine', v: v * 0.35, att: 0.002 }); if (b) bruit(0, 0.03, { f: b, q: 0.8, v: v * 0.8 }); };
export function effet(nom, k = 'decor') { if (pret(k)) derouler(sobre(nom) || LIEU[nom] || [], k); }
function derouler(L, k) {
  for (const [cle, ton, v, t = 0] of L) try { if (cle === '~') { par(k, () => feutre(ton, v, t)); continue; } const f = () => pret(k) && par(k, () => bruiter(cle.slice(1))); if (cle[0] !== '=') entendre(cle, 'appel', ctx, bus[k], { ton: ton * (0.96 + R() * 0.08), v, t }); else if (t) setTimeout(f, t * 1000); else f(); } catch { /* audio indisponible */ }
}
// Un petit exemple de chaque famille, pour régler son volume à l'oreille
export function essayer(k, nom) { if (k === 'joueurs') voix({ id: 'watson', f: 230 }, 'cri', 'content'); else if (k === 'decor') effet(nom || 'entree'); else jouer('bonne'); }


// ================= chef d'orchestre =================
// Chaque morceau a sa platine : un lecteur et son bouton de volume. Un morceau interrompu reprend plus tard là où il s'était arrêté.
let voulue = false, piste = null, tendu = 0, derniere = null, prochaine = null, rates = 0, enPanne = false;
const platines = new Map(), positions = new Map(), rangs = {}; // rangs : le morceau en cours de chaque ambiance
const prevenir = () => abonnes.forEach((f) => f(son));
const audible = () => !son.muet && son.musique > 0 && !muette;
// Un rayon entier se joue dans le désordre, le même jusqu'à la fin de la séance : deux morceaux voisins ne se suivent pas à chaque fois
const battus = new Map(), battreCartes = (L) => { const l = [...L]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const listeDe = (id) => (id[0] === '@' ? AMBIANCES[id.slice(1)].musiques.morceaux : id.startsWith('liste:') ? battus.get(`${enSobre()}${id}`) || battus.set(`${enSobre()}${id}`, battreCartes(morceauxDe(id))).get(`${enSobre()}${id}`) : morceauxDe(id)), rang = (id, d = 0) => ((rangs[id] || 0) + d) % listeDe(id).length;
export const pisteEnCours = () => (piste?.id[0] === '@' ? 'lieu' : piste?.id || null);
export const musiqueEnPanne = () => enPanne;
export const morceauEnCours = () => { if (!piste) return null; const m = piste.p.m, a = airDe(m[0]); return { f: m[0], titre: a?.titre || m[1], qui: a?.qui || m[4] }; };

function platine(m) {
  let p = platines.get(m[0]); if (p) { platines.delete(m[0]); platines.set(m[0], p); return p; } // la plus récente en dernier
  const a = new Audio(), g = ctx.createGain(), A = adresses(m[0]); p = { a, g, m, essai: 0, fin: 0, veille: 0 }; g.gain.value = 0;
  a.crossOrigin = 'anonymous'; a.preload = 'auto'; a.preservesPitch = false; a.src = A[0]; ctx.createMediaElementSource(a).connect(g).connect(busMus);
  const enCours = () => piste?.p === p;
  p.rate = () => {
    clearTimeout(p.veille); if (++p.essai < A.length) { a.src = A[p.essai]; if (enCours() && audible()) lire(p); return; }
    const mien = enCours(); ranger(p); if (!mien) return; if (++rates >= 3) { piste = null; enPanne = true; rates = 0; prevenir(); } else morceauSuivant(0.2);
  };
  a.addEventListener('error', () => { if (platines.get(m[0]) === p) p.rate(); });
  a.addEventListener('playing', () => { clearTimeout(p.veille); rates = 0; if (enPanne) { enPanne = false; prevenir(); } });
  a.addEventListener('ended', () => { positions.delete(m[0]); if (enCours()) enchainer(0.1); });
  a.addEventListener('timeupdate', () => {
    if (!enCours() || !a.duration) return; const reste = a.duration - a.currentTime, L = listeDe(piste.id); if (L.length < 2) return;
    if (reste < 25) platine(L[rang(piste.id, 1)]); if (reste < 3) { p.finie = true; enchainer(3); }
  });
  platines.set(m[0], p); for (const v of platines.values()) { if (platines.size <= 6) break; if (v !== p && piste?.p !== v && v.a.paused) ranger(v); }
  return p;
}
function ranger(p) { noter(p); platines.delete(p.m[0]); clearTimeout(p.fin); clearTimeout(p.veille); p.a.pause(); p.a.removeAttribute('src'); p.a.load(); p.g.disconnect(); }
function noter(p) { const t = p.a.currentTime, d = p.a.duration; if (p.finie || (d && t > d - 20)) positions.delete(p.m[0]); else if (t > 1) positions.set(p.m[0], t); }
function lire(p) {
  const t = positions.get(p.m[0]) ?? p.m[3]; if (Math.abs(p.a.currentTime - t) > 0.5) p.a.currentTime = t; p.finie = false; p.a.playbackRate = TEMPO(enSobre() ? 0 : tendu);
  p.a.play()?.catch(() => { /* interrompu, ou page pas encore touchée */ }); clearTimeout(p.veille); p.veille = setTimeout(() => { if (piste?.p === p && !p.a.paused && p.a.readyState < 3) p.rate(); }, 9000);
}
function monterSon(p, fondu) { clearTimeout(p.fin); const T = ctx.currentTime; p.g.gain.cancelScheduledValues(T); p.g.gain.setTargetAtTime(gainDe(p.m), T, fondu / 3); if (audible()) lire(p); }
function baisserSon(p, fondu) {
  const T = ctx.currentTime; p.g.gain.cancelScheduledValues(T); p.g.gain.setTargetAtTime(0, T, fondu / 4); clearTimeout(p.fin); clearTimeout(p.veille);
  p.fin = setTimeout(() => { noter(p); p.a.pause(); }, fondu * 1000 + 150);
}
const auChoix = () => ORDRE.filter((id) => morceauxDe(id)); // en version Corporate, les ambiances calmes seulement
const choisir = () => {
  const voulu = pisteChoisie(); if (voulu === 'lieu') return AMBIANCES[decor] ? `@${decor}` : auChoix()[0];
  if (voulu !== 'melange') return morceauxDe(voulu) ? voulu : auChoix()[0];
  let id = prochaine; prochaine = null; while (!id || id === derniere || !morceauxDe(id)) id = alea(auChoix()); return id;
};
function demarrerPiste(id = choisir(), fondu = 1.2) {
  if (!ctx || piste || pisteChoisie() === 'aucune') return; derniere = id; if (prochaine === id) prochaine = null;
  piste = { id, joues: 0, p: platine(listeDe(id)[rang(id)]) }; monterSon(piste.p, fondu); battre(); prevenir();
  if (pisteChoisie() === 'melange' && audible()) setTimeout(() => { if (!piste || prochaine || pisteChoisie() !== 'melange') return; do prochaine = alea(auChoix()); while (prochaine === derniere); platine(listeDe(prochaine)[rang(prochaine)]); }, 3500); // la suivante se prépare en coulisse
}
function arreterPiste(fondu = 0.5) { if (!piste) return; const { p } = piste; piste = null; baisserSon(p, fondu); }
export function morceauSuivant(fondu = 0.6) {
  if (!piste) return; const { id, p } = piste; rangs[id] = rang(id, 1); const q = platine(listeDe(id)[rang(id)]);
  if (q !== p) { if (platines.get(p.m[0]) === p) baisserSon(p, fondu); } else positions.delete(p.m[0]);
  piste.p = q; monterSon(q, Math.max(0.6, fondu)); prevenir();
}
// À la fin d'un morceau : le suivant de la même ambiance, ou une autre ambiance quand le jeu choisit et que tout a été joué
function enchainer(fondu) { if (pisteChoisie() === 'melange' && ++piste.joues >= listeDe(piste.id).length) { rangs[piste.id] = rang(piste.id, 1); arreterPiste(fondu); demarrerPiste(undefined, fondu); } else morceauSuivant(fondu); }
export function lancerMusique(id, fondu) { if (id && !morceauxDe(id)) id = undefined; voulue = true; tendu = 0; reveiller(); if (piste && id && piste.id !== id && pisteChoisie() === 'melange') arreterPiste(0.8); if (piste) piste.p.a.playbackRate = 1; demarrerPiste(pisteChoisie() === 'melange' && id ? id : undefined, fondu); }
export function arreterMusique(fondu) { voulue = false; tendu = 0; arreterPiste(fondu); }
export function tendreMusique(k) { tendu = k; if (!piste) return; const { a } = piste.p, v = TEMPO(enSobre() ? 0 : k); if (Math.abs(a.playbackRate - v) > 0.002) a.playbackRate = v; }
export function attenuer(k = 1) { if (ctx) sourdine.gain.setTargetAtTime(k, ctx.currentTime, 0.2); }
// Pendant un extrait vidéo, musique et bruitages s'effacent vite, puis reviennent en douceur là où ils s'étaient arrêtés.
let relache = 0;
export function silence(oui, d = oui ? 0.5 : 1.6) {
  if (muette === oui) return; muette = oui; clearTimeout(relache); if (!ctx) return; const t = ctx.currentTime, g = rideau.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(oui ? 0 : 1, t + d);
  if (oui) relache = setTimeout(() => { if (muette && piste && !piste.p.a.paused) { noter(piste.p); piste.p.a.pause(); } }, d * 1000 + 60); else suivreReglage();
}
// Couper le son met aussi le lecteur en pause : rien ne se télécharge pour rien
function suivreReglage() { if (!son.fond && fond) { const d = decor; decor = null; poserFond(); decor = d; } else poserFond(); if (!piste) return; const { p } = piste; if (!audible()) { if (!p.a.paused) { noter(p); p.a.pause(); } } else if (p.a.paused) lire(p); }

// ---- le fond sonore du lieu : une rumeur, un feu, des vagues… Deux lecteurs se relaient en fondu pour qu'on n'entende pas la boucle ----
let decor = null, fond = null; const RELAIS = 2;
function lecteur(F) {
  const a = new Audio(), g = ctx.createGain(), A = adresses(F.f); let n = 0; g.gain.value = 0; a.crossOrigin = 'anonymous'; a.preload = 'auto'; a.addEventListener('error', () => { if (++n < A.length && !x.fini) { a.src = A[n]; if (x.joue) x.lancer(); } });
  const x = { a, F, joue: false, lancer(d = RELAIS) { x.joue = true; if (Math.abs(a.currentTime - F.debut) > 0.3) a.currentTime = F.debut; x.vers(10 ** (F.db / 20), d); a.play()?.catch(() => {}); }, vers(v, d) { const T = ctx.currentTime; g.gain.cancelScheduledValues(T); g.gain.setTargetAtTime(v, T, d / 3); }, arreter(d = RELAIS) { x.joue = false; x.vers(0, d); setTimeout(() => { if (!x.joue) a.pause(); }, d * 1300); }, fermer() { x.fini = true; x.arreter(1); setTimeout(() => { a.removeAttribute('src'); a.load(); g.disconnect(); }, 1600); } };
  a.src = A[0]; ctx.createMediaElementSource(a).connect(g).connect(busFond); return x;
}
function poserFond() {
  if (fond && fond.id !== decor) { clearInterval(fond.minuteur); [...fond.L, fond.touche].forEach((x) => x?.fermer()); fond = null; } const A = AMBIANCES[decor]; if (!ctx || !A || !son.fond || fond) return;
  fond = { id: decor, L: [lecteur(A.fond)], i: 0, touche: null, dans: 12 + R() * 15, arret: true, muet: 0 }; const f = fond;
  f.minuteur = setInterval(() => {
    const oui = pret('decor') && son.fond && !muette && ctx.state === 'running'; let x = f.L[f.i]; if (!oui) { if (!f.arret && ++f.muet > 3) { f.arret = true; [...f.L, f.touche].forEach((y) => y?.a.pause()); } return; }
    f.muet = 0; if (f.arret) { f.arret = false; if (x.joue) x.a.play()?.catch(() => {}); else x.lancer(3); }
    if (x.a.currentTime > x.F.fin - RELAIS || x.a.ended) { x.arreter(); f.i = 1 - f.i; f.L[f.i] ||= lecteur(A.fond); f.L[f.i].lancer(); }
    if (!A.fond2) return; const y = f.touche; if (y?.joue) { if (y.a.currentTime > y.F.fin - 1 || y.a.ended) { y.arreter(1); f.dans = 30 + R() * 30; } } else if ((f.dans -= 0.25) < 0) (f.touche ||= lecteur(A.fond2)).lancer(0.8);
  }, 250);
}
// Le décor change : son fond sonore, les bruits de ses supports (demandés d'avance) et, si on les a choisies, ses musiques
export function ambiance(id) { if (id === decor) return; const avant = pisteChoisie(), style = enSobre(); decor = id; habiller(id); manieres(id); preparer([...['faux', 'juste'].flatMap((q) => LIEU[`${id}_${q}`] || []), ...Object.keys(SOBRE[tenue] || {}).flatMap((n) => sobre(n))].map(([c]) => c).filter((c) => !'=~'.includes(c[0]))); poserFond(); if ((pisteChoisie() === 'lieu' || pisteChoisie() !== avant || enSobre() !== style) && piste) { arreterPiste(0.9); demarrerPiste(); } }

// ---- la couche de tension : une horloge, puis un cœur, enregistrés pour de vrai ----
const echantillons = {}; let demandes = false, minuteur = 0, tTic = 0, tCoeur = 0;
function charger() {
  if (demandes) return; demandes = true;
  for (const [nom, B] of Object.entries(BRUITS)) (async () => { for (const u of adresses(B.fichier)) try { const r = await fetch(u); if (!r.ok) continue; echantillons[nom] = await ctx.decodeAudioData(await r.arrayBuffer()); return; } catch { /* adresse suivante */ } demandes = false; })();
}
function coup(nom, t, v, vitesse = 1) {
  const b = echantillons[nom], B = BRUITS[nom]; if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(), d = B.duree / vitesse; s.buffer = b; s.playbackRate.value = vitesse * (0.985 + R() * 0.03);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (0.9 + R() * 0.2), t + 0.006); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(busMus); s.start(t, alea(B.departs), B.duree + 0.05); s.stop(t + d + 0.02);
}
export const battement = (k) => 60 / (62 + 50 * k); // le cœur va de 62 à 112 battements par minute
function battre() {
  charger(); if (minuteur) return;
  minuteur = setInterval(() => {
    if (!piste) { clearInterval(minuteur); minuteur = 0; return; } const T = ctx.currentTime; if (tendu <= 0.01 || coupe || !audible() || ctx.state !== 'running') { tTic = tCoeur = 0; return; }
    const loin = T + (globalThis.document?.hidden ? 1.6 : 0.4); if (tTic < T) tTic = T + 0.05; if (tCoeur < T) tCoeur = T + 0.55;
    while (tTic < loin) { coup('tic', tTic, (0.16 + 0.42 * tendu) * (enSobre() ? 0.4 : 1)); tTic += tendu > 0.75 ? 0.5 : 1; }
    while (tCoeur < loin) { if (tendu > 0.3 && !enSobre()) coup('coeur', tCoeur, 0.42 * tendu, 1 + 0.25 * tendu); tCoeur += battement(tendu); }
  }, 110);
}
export { PISTES, ORDRE };

// ================= mesures (développement) =================
// Rend un bruitage hors ligne et en donne le niveau moyen et la crête : c'est ainsi qu'on équilibre les volumes.
export async function mesurer(quoi, { duree = 20, args = [], V = {} } = {}) {
  const garde = [ctx, sortie, bus, busFx, busMus, busFond, sourdine, blanc, rideau], sr = 32000, c = new OfflineAudioContext(2, sr * duree, sr); monter(c); busFx.gain.value = douceur(0.75) * 0.9;
  regle(quoi, VOCAL[quoi] ? V.g || 1 : 1); if (VOCAL[quoi]) VOCAL[quoi](V, ...args); else sons[quoi](...args); versFx = null;
  const b = await c.startRendering(); [ctx, sortie, bus, busFx, busMus, busFond, sourdine, blanc, rideau] = garde; const x = b.getChannelData(0); let s = 0, max = 0, nf = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; const a = Math.abs(x[i]); if (a > max) max = a; if (!Number.isFinite(x[i])) nf++; }
  return { quoi, rms: +(10 * Math.log10(s / x.length + 1e-12)).toFixed(1), crete: +(20 * Math.log10(max + 1e-9)).toFixed(1), nf, tampon: b };
}
