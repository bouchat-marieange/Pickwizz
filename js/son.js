// Bruitages, voix babillées et chef d'orchestre : tout est fabriqué en direct, aucun fichier audio.
import { orchestre, PISTES, ORDRE, TEMPO, tendre } from './musique.js';

const CLE = 'kwizz-son';
export const son = { musique: 0.5, bruitages: 0.75, piste: 'melange', muet: false };
try { Object.assign(son, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch { /* navigation privée */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(son)); } catch { /* idem */ } };
const douceur = (v) => v * v; // l'oreille n'entend pas le volume de façon linéaire
const alea = (l) => l[Math.floor(Math.random() * l.length)], R = Math.random;

let ctx, sortie, busFx, busMus, sourdine, reverb, blanc, versFx;
const FORCE = { froufrou: 1.62, ronron: 4.2, lape: 1.1, clic: 4.1, boing: 3.1, gloup: 1.23, pouf: 3.7, flamme: 2.1, pschit: 3.8, inspire: 2.6, glou: 1.26, splotch: 2.1, plouf: 1.58, pop: 2.8, badaboum: 1.22, boum: 3.7, eclat: 2.5, gargouille: 2.6, tapote: 2.4, bisou: 4, teleporte: 2.2, friture: 2.2, tonnerre: 6, clac: 5.1, castagnette: 2.7, ronfle: 4, bzz: 2.7, maracas: 1.19, croustille: 1.88, croque: 2.2, toupie: 3.7, galop: 3.2, renifle: 2.1, fond: 3, arrive: 1.36, part: 1.91, lever: 2.1, question: 2.1, choix: 2.1, repondu: 3.5, decompte: 4.1, gong: 1.51, trappe: 2.3, bonne: 1.22, perdu: 1.6, serie: 1.53, rang: 2.4, roulement: 4.1, cymbale: 2.3, bravo: 3, podium: 1.27, canon: 3.5, couic: 5.3, halete: 1.7, chuchote: 2.3, bip: 4.2, panne: 2.2 }; // mesuré avec outils/sons.html
// Chaque bruitage passe par son propre bouton de volume, réglé une fois pour toutes
function regle(nom, k = 1) { const f = (FORCE[nom] ?? 1) * k; if (f === 1) { versFx = busFx; return; } versFx = ctx.createGain(); versFx.gain.value = f; versFx.connect(busFx); }
function monter(c) {
  ctx = c; sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -14; sortie.ratio.value = 6; sortie.connect(ctx.destination);
  busFx = ctx.createGain(); busFx.connect(sortie); busMus = ctx.createGain(); sourdine = ctx.createGain(); busMus.connect(sourdine).connect(sortie);
  const n = Math.floor(ctx.sampleRate * 2.4), b = ctx.createBuffer(2, n, ctx.sampleRate); // petite réverbération de salle
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * (1 - i / n) ** 3.2; }
  reverb = ctx.createConvolver(); reverb.buffer = b; const g = ctx.createGain(); g.gain.value = 0.35; reverb.connect(g).connect(busMus); blanc = null;
}
export function reveiller() {
  if (!ctx) { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return; monter(new C()); appliquer(); }
  if (ctx.state === 'suspended') ctx.resume?.();
}
export const eveille = () => ctx?.state === 'running';
function appliquer() {
  if (!ctx) return; const t = ctx.currentTime;
  busFx.gain.setTargetAtTime(son.muet ? 0 : douceur(son.bruitages) * 0.9, t, 0.04); busMus.gain.setTargetAtTime(son.muet ? 0 : douceur(son.musique) * 3, t, 0.08);
}
const abonnes = new Set(); export const surReglage = (f) => { abonnes.add(f); return () => abonnes.delete(f); };
export function regler(modif) {
  const avant = son.piste; Object.assign(son, modif); garder(); appliquer(); abonnes.forEach((f) => f(son));
  if (son.piste !== avant && voulue) { arreterPiste(0.25); demarrerPiste(); }
}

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
const pret = () => ctx && ctx.state !== 'suspended' && !son.muet && son.bruitages > 0;
export function jouer(nom, ...a) { if (!pret()) return; try { regle(nom); sons[nom]?.(...a); } catch { /* audio indisponible */ } }
// Un personnage dit ou fait quelque chose. Trop de monde à la fois : on en laisse passer quelques-uns.
let recents = [];
export function voix(V, quoi, ...a) {
  if (!pret()) return; const t = performance.now(); recents = recents.filter((x) => t - x < 260); if (recents.length > 3) return; recents.push(t);
  try { regle(quoi, VOCAL[quoi] ? V.g || 1 : 1); if (VOCAL[quoi]) VOCAL[quoi](V, ...a); else sons[quoi]?.(...a); } catch { /* idem */ }
}

// ================= chef d'orchestre =================
let voulue = false, piste = null, tendu = 0, derniere = null;
export const pisteEnCours = () => piste?.id || null;
const choisir = () => { if (son.piste !== 'melange') return PISTES[son.piste] ? son.piste : ORDRE[0]; let id; do id = alea(ORDRE); while (id === derniere); return id; };
function demarrerPiste(id = choisir(), fondu = 1.2) {
  if (!ctx || piste || son.piste === 'aucune') return; derniere = id;
  const P = PISTES[id], g = ctx.createGain(), m = ctx.createGain(), T = ctx.currentTime; for (const x of [g, m]) { x.gain.setValueAtTime(0.0001, T); x.gain.exponentialRampToValueAtTime(P.gain, T + fondu); }
  g.connect(busMus); m.connect(reverb); const I = orchestre(ctx, g, m), e = {}; let n = 0, t = T + 0.08;
  const avancer = () => {
    if (ctx.state !== 'running') { t = ctx.currentTime + 0.1; return; } if (t < ctx.currentTime - 0.3) t = ctx.currentTime + 0.05; // onglet endormi : on ne rattrape pas
    const loin = globalThis.document?.hidden ? 1.6 : 0.45;
    while (t < ctx.currentTime + loin) { if (!son.muet && son.musique) { P.jouer(n, t + (n % 2 ? P.pas * P.swing : 0), I, e); tendre(P, n, t, I, tendu); } n++; t += P.pas / TEMPO(tendu); }
  };
  avancer(); piste = { id, g, m, minuteur: setInterval(avancer, 110) }; abonnes.forEach((f) => f(son));
}
function arreterPiste(fondu = 0.5) {
  if (!piste) return; const { g, m, minuteur } = piste; piste = null; clearInterval(minuteur); const t = ctx.currentTime;
  for (const x of [g, m]) { x.gain.cancelScheduledValues(t); x.gain.setTargetAtTime(0, t, fondu / 3); } setTimeout(() => { g.disconnect(); m.disconnect(); }, fondu * 1000 + 2500);
}
export function lancerMusique(id) { voulue = true; tendu = 0; reveiller(); if (piste && id && piste.id !== id && son.piste === 'melange') arreterPiste(0.4); demarrerPiste(son.piste === 'melange' && id ? id : undefined); }
export function arreterMusique(fondu) { voulue = false; tendu = 0; arreterPiste(fondu); }
export function musiqueSuivante() { if (!voulue || son.piste !== 'melange') return; arreterPiste(0.8); demarrerPiste(); }
export function tendreMusique(k) { tendu = k; }
export const tensionActuelle = () => tendu;
export function attenuer(k = 1) { if (ctx) sourdine.gain.setTargetAtTime(k, ctx.currentTime, 0.2); }
export { PISTES, ORDRE };

// ================= mesures (développement) =================
// Rend un extrait hors ligne et en donne le niveau moyen et la crête : c'est ainsi qu'on équilibre les volumes.
export async function mesurer(quoi, { duree = 20, k = 0, args = [], V = {} } = {}) {
  const garde = [ctx, sortie, busFx, busMus, sourdine, reverb, blanc], sr = 32000, c = new OfflineAudioContext(2, sr * duree, sr); monter(c); busFx.gain.value = douceur(0.75) * 0.9; busMus.gain.value = douceur(0.5) * 3;
  if (PISTES[quoi]) { const P = PISTES[quoi], g = c.createGain(), m = c.createGain(); g.gain.value = m.gain.value = P.gain; g.connect(busMus); m.connect(reverb); const I = orchestre(c, g, m), e = {}; let n = 0; for (let t = 0.05; t < duree; t += P.pas / TEMPO(k)) { P.jouer(n, t + (n % 2 ? P.pas * P.swing : 0), I, e); tendre(P, n, t, I, k); n++; } } else { regle(quoi, VOCAL[quoi] ? V.g || 1 : 1); if (VOCAL[quoi]) VOCAL[quoi](V, ...args); else sons[quoi](...args); versFx = null; }
  const b = await c.startRendering(); [ctx, sortie, busFx, busMus, sourdine, reverb, blanc] = garde; const x = b.getChannelData(0); let s = 0, max = 0, nf = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; const a = Math.abs(x[i]); if (a > max) max = a; if (!Number.isFinite(x[i])) nf++; }
  return { quoi, k, rms: +(10 * Math.log10(s / x.length + 1e-12)).toFixed(1), crete: +(20 * Math.log10(max + 1e-9)).toFixed(1), nf, tampon: b };
}
