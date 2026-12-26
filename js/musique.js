// Les musiques d'ambiance, écrites pour réfléchir : tempo calme, pas de paroles, mélodies discrètes.
// Tout est joué en direct par le navigateur. Une « couche de tension » se pose par-dessus quand le temps file :
// elle prend ses notes dans l'accord du moment, donc elle sonne juste avec n'importe quelle piste.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const p = (x) => Math.random() < x, alea = (l) => l[Math.floor(Math.random() * l.length)];

// ================= instruments =================
// ctx : contexte audio (réel ou hors ligne pour les mesures) ; sec / mouille : sorties directe et réverbérée
export function orchestre(ctx, sec, mouille) {
  const envoi = (g, humide) => { g.connect(sec); if (humide) { const h = ctx.createGain(); h.gain.value = humide; g.connect(h).connect(mouille); } };
  const env = (t, v, att, d) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(att + 0.02, d)); return g; };
  function timbre(t, m, d, v, { ondes = [[1, 1, 'sine']], att = 0.006, humide = 0.3, coupe = null, coupeFin = null, vib = 0, vv = 5.2, tenue = null }) {
    let g; if (tenue) { g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v, t + Math.max(att, d * tenue)); g.gain.linearRampToValueAtTime(0.0001, t + d); } else g = env(t, v, att, d);
    let dest = g; if (coupe) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(coupe, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, coupeFin ?? coupe * 0.35), t + d); f.connect(g); dest = f; }
    let l; if (vib) { l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = vv; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * vib, t + Math.min(0.4, d * 0.5)); l.connect(lg); l.lg = lg; l.start(t); l.stop(t + d); }
    for (const [mult, vol, type, vie = 1] of ondes) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = hz(m) * mult; og.gain.setValueAtTime(vol, t); if (vie < 1) og.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.02, d * vie)); if (l) l.lg.connect(o.frequency); o.connect(og).connect(dest); o.start(t); o.stop(t + d + 0.05); }
    envoi(g, humide);
  }
  // Modulation de fréquence : le son des pianos électriques, vibraphones et cloches
  function fm(t, m, d, v, { r = 1, indice = 1, chuteI = 0.3, att = 0.004, humide = 0.3, r2 = 0, i2 = 0, trem = 0 }) {
    const f = hz(m), g = env(t, v, att, d), c = ctx.createOscillator(); c.frequency.value = f;
    for (const [ra, ix, ch] of [[r, indice, chuteI], [r2, i2, 0.06]]) if (ra) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = f * ra; og.gain.setValueAtTime(f * ra * ix, t); og.gain.exponentialRampToValueAtTime(f * 0.02, t + d * ch); o.connect(og).connect(c.frequency); o.start(t); o.stop(t + d); }
    let s = g; if (trem) { const a = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); a.gain.value = 1 - trem / 2; l.frequency.value = 4.6; lg.gain.value = trem / 2; l.connect(lg).connect(a.gain); l.start(t); l.stop(t + d); g.connect(a); s = a; }
    c.connect(g); c.start(t); c.stop(t + d + 0.05); envoi(s, humide);
  }
  // Corde pincée calculée échantillon par échantillon (Karplus-Strong) : guitare, ukulélé, harpe, pizzicato
  const cordes = new Map();
  function corde(m, genre) {
    const k = genre + m; if (cordes.has(k)) return cordes.get(k);
    const G = { nylon: [2.4, 0.9965, 0.42], uku: [1.3, 0.993, 0.6], harpe: [3.2, 0.9982, 0.5], pizz: [0.7, 0.972, 0.3] }[genre], sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / hz(m))), n = Math.floor(sr * G[0]), b = ctx.createBuffer(1, n, sr), x = b.getChannelData(0), l = new Float32Array(N);
    let bas = 0; for (let i = 0; i < N; i++) { bas += ((Math.random() * 2 - 1) - bas) * G[2]; l[i] = bas; } const moy = l.reduce((a, c) => a + c, 0) / N; for (let i = 0; i < N; i++) l[i] -= moy;
    const perte = G[1] ** (hz(m) < 200 ? 0.6 : 1); let i = 0, max = 0; for (let q = 0; q < n; q++) { const j = (i + 1) % N, y = l[i]; l[i] = (l[i] * 0.5 + l[j] * 0.5) * perte; x[q] = y; max = Math.max(max, Math.abs(y)); i = j; }
    for (let q = 0; q < n; q++) x[q] = (x[q] / max) * Math.min(1, (n - q) / (sr * 0.05)) * Math.min(1, q / 40); cordes.set(k, b); return b;
  }
  const pince = (genre, humide) => (t, m, d, v) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = corde(m, genre); g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d); s.connect(g); s.start(t); s.stop(t + d + 0.02); envoi(g, humide); };
  let blanc; const souffle = () => { if (!blanc) { blanc = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = blanc.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } return blanc; };
  function bruit(t, d, v, { f = 3000, vers = null, q = 0.7, type = 'bandpass', att = 0.001, humide = 0 } = {}) { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = env(t, v, att, d); s.buffer = souffle(); s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (vers) fl.frequency.exponentialRampToValueAtTime(vers, t + d); s.connect(fl).connect(g); s.start(t, Math.random()); s.stop(t + d + 0.02); envoi(g, humide); }
  return {
    ctx, bruit,
    rhodes: (t, m, d, v) => fm(t, m, d, v, { r: 1, indice: 0.55, chuteI: 0.5, r2: 14, i2: 0.05, humide: 0.35, trem: 0.18 }),
    vibra: (t, m, d, v) => fm(t, m, d, v, { r: 4, indice: 0.16, chuteI: 0.25, humide: 0.45, trem: 0.5 }),
    cloche: (t, m, d, v) => { fm(t, m, d, v, { r: 3.51, indice: 0.32, chuteI: 0.35, humide: 0.7 }); timbre(t, m - 12, d * 0.8, v * 0.3, { humide: 0.7, att: 0.01 }); },
    marimba: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [3.93, 0.24, 'sine', 0.16], [9.2, 0.07, 'sine', 0.05]], att: 0.003, humide: 0.38 }),
    boite: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2.01, 0.28, 'sine', 0.5], [5.4, 0.1, 'sine', 0.12]], att: 0.002, humide: 0.55 }),
    glock: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2.76, 0.35, 'sine', 0.3], [5.4, 0.16, 'sine', 0.12]], att: 0.002, humide: 0.45 }),
    piano: (t, m, d, v) => { timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2.002, 0.42, 'sine', 0.6], [3.006, 0.18, 'sine', 0.4], [4.012, 0.09, 'sine', 0.25], [0.999, 0.35, 'triangle', 0.8]], att: 0.005, humide: 0.4 }); bruit(t, 0.03, v * 0.12, { f: 900, q: 0.6 }); },
    nylon: pince('nylon', 0.25), uku: pince('uku', 0.22), harpe: pince('harpe', 0.65), pizz: pince('pizz', 0.4),
    flute: (t, m, d, v) => { timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2, 0.16, 'sine'], [3, 0.05, 'sine']], att: 0.07, humide: 0.5, vib: 0.006, tenue: 0.7 }); bruit(t, Math.min(d, 0.25), v * 0.08, { f: hz(m) * 3, q: 1.5, att: 0.04, humide: 0.3 }); },
    siffle: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2, 0.03, 'sine']], att: 0.05, humide: 0.5, vib: 0.012, vv: 6, tenue: 0.75 }),
    accordeon: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 0.4, 'sawtooth'], [1.007, 0.36, 'sawtooth'], [0.5, 0.28, 'square']], att: 0.05, humide: 0.35, coupe: 1500, coupeFin: 1300, tenue: 0.82 }),
    basson: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 0.6, 'sawtooth'], [1, 0.4, 'square'], [2, 0.12, 'sine']], att: 0.03, humide: 0.3, coupe: 900, coupeFin: 500, vib: 0.004, tenue: 0.6 }),
    nappe: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 0.5, 'sawtooth'], [1.004, 0.5, 'sawtooth'], [0.5, 0.4, 'sine']], att: d * 0.4, humide: 0.8, coupe: 620, coupeFin: 420, tenue: 0.55 }),
    cordesT: (t, m, d, v) => { const g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); timbre(t, m, d, v, { ondes: [[1, 0.4, 'sawtooth'], [1.006, 0.35, 'sawtooth'], [0.994, 0.35, 'sawtooth']], att: d * 0.6, humide: 0.5, coupe: 1100, coupeFin: 2600, vib: 0.012, vv: 9, tenue: 0.9 }); void g; void l; void lg; },
    basse: (t, m, d, v) => timbre(t, m, d, v, { ondes: [[1, 1, 'sine'], [2, 0.16, 'triangle', 0.6]], att: 0.012, humide: 0.03 }),
    contrebasse: (t, m, d, v) => { timbre(t, m, d, v, { ondes: [[1, 1, 'triangle'], [2, 0.3, 'sine', 0.4], [3, 0.1, 'sine', 0.2]], att: 0.008, humide: 0.08, coupe: 700 }); bruit(t, 0.025, v * 0.18, { f: 1400, q: 1 }); },
    pied: (t, v) => { const o = ctx.createOscillator(), g = env(t, v, 0.003, 0.22); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.13); o.connect(g); envoi(g, 0); o.start(t); o.stop(t + 0.25); },
    bois: (t, v, m = 84) => timbre(t, m, 0.07, v, { ondes: [[1, 1, 'sine'], [2.6, 0.4, 'sine', 0.4]], att: 0.001, humide: 0.25 }),
    balai: (t, v, f = 3200, d = 0.09) => bruit(t, d, v, { f, q: 0.6 }),
    vent: (t, d, v, f = 500) => bruit(t, d, v, { f, vers: f * 1.5, q: 0.5, att: d * 0.5, humide: 0.4 }),
  };
}

// ================= pistes =================
// pas : durée d'un pas ; temps : pas par battement ; mesure : pas par mesure ; accord(n) : [basse, ...notes]
// Un « air » est écrit note à note : par mesure, des [position, note, durée en pas].
const suite = (accords, mesure, parMesure = 1) => (n) => accords[Math.floor((n * parMesure) / mesure) % accords.length];
const chanter = (air, mesure, n, f) => { const m = air[Math.floor(n / mesure) % air.length], s = n % mesure; for (const [q, note, d] of m) if (q === s) f(note, d); };
const partie = (n, mesure, longueur, total) => Math.floor(n / (mesure * longueur)) % total; // où on en est dans la forme

export const PISTES = {
  pluie: {
    nom: 'Kot sous la pluie', style: 'Lo-fi', ambiance: 'piano électrique, pluie au carreau', pas: 60 / 72 / 4, temps: 4, mesure: 16, swing: 0.18, gain: 1.29,
    accord: suite([[44, 60, 63, 67, 70], [43, 58, 62, 65, 70], [41, 56, 60, 63, 67], [46, 56, 60, 63, 65], [39, 58, 62, 65, 67], [36, 58, 62, 63, 67], [41, 56, 60, 63, 67], [46, 56, 60, 62, 67]], 16),
    air: [[[4, 75, 3], [8, 74, 2], [10, 72, 4]], [[2, 70, 6], [12, 67, 3]], [[4, 72, 2], [6, 75, 2], [8, 79, 6]], [[4, 77, 3], [8, 75, 2], [10, 74, 5]], [[2, 74, 6], [10, 70, 5]], [[4, 75, 2], [6, 74, 2], [8, 72, 2], [10, 67, 5]], [[4, 68, 2], [6, 72, 2], [8, 75, 6]], [[6, 74, 3], [10, 72, 2], [12, 70, 4]]],
    jouer(n, t, I) {
      const s = n % 16, a = this.accord(n), q = this.pas, f = partie(n, 16, 8, 3);
      if (s === 0 || (s === 10 && p(0.6))) a.slice(1).forEach((m, i) => I.rhodes(t + i * 0.014, m, s ? 1.2 : 2.8, 0.06));
      if (s === 0 || s === 7 || (s === 14 && p(0.4))) I.basse(t, a[0], s ? 0.4 : 0.8, 0.2);
      if (s === 0 || s === 10) I.pied(t, 0.24);
      if (s === 4 || s === 12) I.balai(t, 0.055, 1800, 0.13);
      if (s % 2 === 0) I.balai(t, s % 4 ? 0.018 : 0.01, 7500, 0.04);
      if (p(0.2)) I.bruit(t + Math.random() * q, 0.006, 0.02, { f: 3500, q: 3 });      // craquement de vinyle
      if (p(0.7)) I.bruit(t + Math.random() * q, 0.03, 0.007, { f: 2200 + Math.random() * 3500, q: 5, humide: 0.4 }); // gouttes
      if (f) chanter(this.air, 16, n, (m, d) => { if (p(0.86)) (f === 1 ? I.rhodes : I.vibra)(t, m, d * q * 1.6, 0.075); });
    },
  },
  serres: {
    nom: 'Serres de Laeken', style: 'Marimba', ambiance: 'deux claviers qui se répondent', pas: 60 / 100 / 4, temps: 4, mesure: 16, swing: 0, gain: 0.84,
    accord: suite([[38, 57, 60, 62, 65, 69], [38, 57, 60, 62, 65, 69], [43, 55, 59, 62, 65, 69], [43, 55, 59, 62, 65, 69], [36, 55, 59, 60, 64, 71], [36, 55, 59, 60, 64, 71], [33, 55, 57, 60, 64, 72], [33, 55, 57, 60, 64, 72]], 16),
    jouer(n, t, I, e) {
      e.a ||= [0, 2, 4, 1, 3, null, 2, 4, 1, null, 3, 2]; e.b ||= [0, null, null, 2, null, 1, null, null, 0, null, 2, null, 1, null, null, null];
      const a = this.accord(n).slice(1), s = n % 16;
      if (n && n % 48 === 0) e.a[Math.floor(Math.random() * 12)] = p(0.25) ? null : Math.floor(Math.random() * 5);
      const x = e.a[n % 12], y = e.b[s]; // deux cycles de longueurs différentes : le motif se décale tout seul
      if (x !== null) I.marimba(t, a[x] + 12, 0.7, n % 3 ? 0.07 : 0.11); if (y !== null) I.marimba(t, a[y], 1.1, 0.13);
      if (s === 0) I.basse(t, this.accord(n)[0], 1.6, 0.17); if (s === 10) I.basse(t, this.accord(n)[0] + 7, 0.5, 0.1);
      if (s % 4 === 2) I.balai(t, 0.012, 5200, 0.1);
      if (partie(n, 16, 8, 2) && s % 8 === 4 && p(0.6)) I.harpe(t, alea(a) + 24, 2, 0.06);
    },
  },
  sablon: {
    nom: 'Valse du Sablon', style: 'Valse', ambiance: 'petit accordéon et pas feutrés', pas: 60 / 96 / 2, temps: 2, mesure: 6, swing: 0, gain: 1.82,
    accord: suite([[43, 58, 62, 67], [41, 58, 62, 67], [39, 58, 63, 67], [38, 57, 60, 66], [43, 58, 62, 67], [36, 60, 63, 67], [38, 57, 60, 66], [43, 58, 62, 67], [46, 58, 62, 65], [41, 57, 60, 63], [46, 58, 62, 65], [43, 59, 62, 65], [36, 60, 63, 67], [43, 58, 62, 67], [38, 57, 60, 66], [43, 58, 62, 67]], 6),
    air: [[[0, 74, 4], [4, 75, 1], [5, 74, 1]], [[0, 70, 4], [4, 67, 2]], [[0, 72, 4], [4, 74, 1], [5, 72, 1]], [[0, 69, 4], [4, 66, 2]], [[0, 70, 2], [2, 74, 2], [4, 79, 2]], [[0, 77, 2], [2, 75, 4]], [[0, 74, 2], [2, 72, 2], [4, 69, 2]], [[0, 67, 6]], [[0, 77, 4], [4, 74, 2]], [[0, 75, 2], [2, 72, 2], [4, 69, 2]], [[0, 70, 2], [2, 74, 2], [4, 77, 2]], [[0, 79, 4], [4, 77, 1], [5, 75, 1]], [[0, 75, 4], [4, 72, 2]], [[0, 74, 4], [4, 70, 2]], [[0, 69, 2], [2, 72, 2], [4, 66, 2]], [[0, 67, 6]]],
    jouer(n, t, I) {
      const s = n % 6, a = this.accord(n), f = partie(n, 6, 16, 3);
      if (s === 0) I.contrebasse(t, a[0], 0.8, 0.2); if (s === 2 || s === 4) { a.slice(1).forEach((m, i) => I.pizz(t + i * 0.008, m, 0.5, 0.06)); I.balai(t, 0.02, 4200, 0.07); }
      chanter(this.air, 6, n, (m, d) => { const L = d * this.pas; if (f === 0) I.accordeon(t, m, L * 1.02, 0.05); else if (f === 1) I.boite(t, m + 12, L + 0.9, 0.07); else { I.accordeon(t, m, L * 1.02, 0.038); if (d > 1) I.accordeon(t, m - (m % 12 === 7 || m % 12 === 2 ? 4 : 3), L, 0.024); } });
    },
  },
  marolles: {
    nom: 'Bossa des Marolles', style: 'Bossa', ambiance: 'guitare et flûte au soleil', pas: 60 / 116 / 2, temps: 2, mesure: 8, swing: 0, gain: 1.25,
    accord: suite([[41, 57, 60, 64, 67], [41, 57, 60, 64, 67], [43, 58, 62, 65, 69], [36, 58, 62, 64, 69], [45, 55, 60, 64, 67], [38, 54, 60, 63, 69], [43, 58, 62, 65, 69], [36, 58, 61, 64, 67]], 8),
    rythme: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    air: [[[1, 72, 2], [3, 69, 1], [4, 67, 3]], [[1, 69, 2], [3, 72, 4]], [[0, 74, 3], [3, 70, 1], [4, 69, 3]], [[1, 67, 2], [3, 64, 4]], [[1, 64, 1], [2, 67, 2], [4, 72, 3]], [[0, 75, 3], [3, 74, 1], [4, 72, 3]], [[1, 70, 2], [3, 74, 1], [4, 77, 3]], [[0, 76, 2], [2, 74, 1], [3, 70, 4]]],
    jouer(n, t, I) {
      const s = n % 16, a = this.accord(n), f = partie(n, 8, 8, 4);
      if (this.rythme[s]) a.slice(1).forEach((m, i) => I.nylon(t + i * 0.007, m, 0.7, 0.1));
      if (s % 8 === 0) I.basse(t, a[0], 0.55, 0.19); if (s % 8 === 3) I.basse(t, a[0] + 7, 0.22, 0.08); if (s % 8 === 4) I.basse(t, a[0] + 7, 0.5, 0.15);
      I.balai(t, s % 2 ? 0.01 : 0.018, 6500, 0.045); if ([0, 3, 6, 10, 12].includes(s)) I.bois(t, 0.018, 91);
      if (f === 1 || f === 2) chanter(this.air, 8, n, (m, d) => { (f === 1 ? I.flute : I.vibra)(t, m + (f === 1 ? 12 : 0), d * this.pas * (f === 1 ? 0.95 : 1.8), f === 1 ? 0.05 : 0.075); });
    },
  },
  fagnes: {
    nom: 'Brume sur les Fagnes', style: 'Ambient', ambiance: 'nappes calmes, presque rien', pas: 0.5, temps: 2, mesure: 16, swing: 0, gain: 1.3,
    accord: suite([[38, 57, 61, 64, 66], [35, 57, 62, 64, 66], [43, 59, 62, 66, 69], [45, 59, 62, 64, 69]], 16),
    air: [74, 76, 78, 81, 83, 86, 88],
    jouer(n, t, I) {
      const a = this.accord(n), s = n % 16;
      if (s === 0) { a.slice(1).forEach((m) => I.nappe(t, m, 10.5, 0.04)); I.nappe(t, a[0], 10, 0.07); I.vent(t, 8, 0.018, 380 + Math.random() * 300); }
      if (p(0.16)) I.harpe(t + Math.random() * 0.2, alea(this.air), 3, 0.09); if (s % 8 === 4 && p(0.6)) I.rhodes(t, a[1] + 12, 4, 0.06);
      if (s === 10 && p(0.7)) [0, 1, 2].forEach((i) => I.harpe(t + i * 0.33, a[2 + (i % 3)] + 12, 3, 0.07)); if (p(0.03)) I.cloche(t, alea(this.air) - 12, 5, 0.03);
    },
  },
  canal: {
    nom: 'Nuit sur le canal', style: 'Jazz feutré', ambiance: 'contrebasse, balais, vibraphone', pas: 60 / 88 / 2, temps: 2, mesure: 8, swing: 0.3, gain: 1.64,
    accord: suite([[36, 58, 62, 63, 67], [41, 57, 62, 63, 67], [46, 57, 60, 62, 65], [39, 58, 62, 65, 67], [45, 55, 60, 63, 67], [38, 54, 60, 63, 66], [43, 58, 62, 65, 69], [43, 59, 62, 65, 68]], 8),
    air: [[[1, 75, 1], [2, 74, 1], [3, 72, 3]], [[1, 69, 1], [2, 72, 1], [3, 74, 3]], [[0, 77, 2], [2, 74, 1], [3, 70, 3]], [[1, 67, 1], [2, 70, 1], [3, 74, 3]], [[0, 72, 2], [2, 75, 1], [3, 72, 3]], [[1, 66, 1], [2, 69, 1], [3, 72, 2], [5, 75, 2]], [[0, 74, 3], [4, 70, 3]], [[0, 71, 2], [2, 74, 1], [3, 77, 3]]],
    jouer(n, t, I) {
      const s = n % 8, a = this.accord(n), b = this.accord(n + 8), f = partie(n, 8, 8, 3);
      if (s % 2 === 0) { const m = [a[0], a[0] + (a[2] - a[1] > 3 ? 3 : 4), a[0] + 7, b[0] + (p(0.5) ? 1 : -1)][s / 2]; I.contrebasse(t, s === 2 ? a[0] + ((a[3] - a[0]) % 12 || 7) : m, 0.62, s ? 0.17 : 0.22); }
      I.balai(t, [0.03, 0, 0.045, 0.02][s % 4], s % 4 === 2 ? 2600 : 5200, 0.12); if (s === 0) I.balai(t, 0.018, 1500, 0.5);
      if ((s === 3 && p(0.8)) || (s === 6 && p(0.5))) a.slice(1).forEach((m, i) => I.rhodes(t + i * 0.01, m, 0.9, 0.042));
      if (f) chanter(this.air, 8, n, (m, d) => { if (p(0.9)) I.vibra(t, m + (f === 2 && p(0.2) ? 12 : 0), d * this.pas * 2 + 0.4, 0.085); });
    },
  },
  carillon: {
    nom: 'Carillon de Malines', style: 'Carillon', ambiance: 'cloches lointaines en canon', pas: 60 / 84 / 2, temps: 2, mesure: 8, swing: 0, gain: 1.57,
    accord: suite([[48, 64, 67, 72], [47, 62, 67, 71], [45, 64, 69, 72], [40, 64, 67, 71], [41, 65, 69, 72], [40, 64, 67, 72], [38, 65, 69, 74], [43, 62, 67, 71]], 8),
    air: [[[0, 79, 4], [4, 76, 4]], [[0, 74, 4], [4, 79, 4]], [[0, 84, 4], [4, 81, 4]], [[0, 79, 4], [4, 76, 4]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]], [[0, 72, 4], [4, 76, 4]], [[0, 74, 2], [2, 76, 2], [4, 77, 4]], [[0, 79, 2], [2, 77, 2], [4, 74, 4]]],
    jouer(n, t, I) {
      const s = n % 8, a = this.accord(n), f = partie(n, 8, 8, 3);
      I.harpe(t, [a[1], a[2], a[3], a[2], a[1] + 12, a[3], a[2], a[3]][s], 1.6, s % 4 ? 0.055 : 0.08); if (s === 0) I.basse(t, a[0], 2.2, 0.14);
      if (f !== 1 || s === 0) chanter(this.air, 8, n, (m, d) => I.cloche(t, m, d * this.pas + 2, 0.05)); if (f === 2 && n >= 16) chanter(this.air, 8, n - 16, (m, d) => I.cloche(t, m - 12, d * this.pas + 2, 0.032));
    },
  },
  ostende: {
    nom: 'Train pour Ostende', style: 'Piano minimaliste', ambiance: 'les rails, la plaine, la mer', pas: 60 / 104 / 4, temps: 4, mesure: 16, swing: 0, gain: 0.88,
    accord: suite([[45, 57, 60, 64, 71], [45, 57, 60, 64, 71], [41, 57, 60, 64, 69], [41, 57, 60, 64, 69], [36, 55, 60, 64, 67], [36, 55, 60, 64, 67], [43, 55, 59, 62, 69], [43, 55, 59, 62, 69]], 16),
    air: [[[0, 76, 12]], [[0, 74, 6], [6, 76, 6]], [[0, 72, 14]], [[4, 69, 4], [8, 72, 6]], [[0, 79, 12]], [[0, 76, 6], [6, 74, 6]], [[0, 71, 14]], [[4, 74, 4], [8, 71, 6]]],
    jouer(n, t, I) {
      const s = n % 16, a = this.accord(n), f = partie(n, 16, 8, 3), m = [1, 3, 2, 4, 3, 2, 1, 3, 2, 4, 3, 2, 1, 3, 4, 2][s];
      I.piano(t, a[m], 0.9, [0, 3, 6, 8, 11, 14].includes(s) ? 0.085 : 0.045); if (s === 0 || s === 8) I.piano(t, a[0], 1.8, 0.11); if (s === 0) I.basse(t, a[0] - (a[0] > 41 ? 12 : 0), 1.8, 0.1);
      if (s % 4 === 0) I.balai(t, 0.028, 1300, 0.07); if (s % 4 === 1) I.balai(t, 0.016, 2100, 0.05); // tac-tac des rails
      if (f) chanter(this.air, 16, n, (q, d) => { I.piano(t, q, d * this.pas + 1, 0.085); if (f === 2) I.nappe(t, q - 12, d * this.pas + 1.5, 0.03); });
    },
  },
  cuistax: {
    nom: 'Cuistax sur la digue', style: 'Ukulélé', ambiance: 'balade sifflotée en bord de mer', pas: 60 / 104 / 2, temps: 2, mesure: 8, swing: 0.14, gain: 1.72,
    accord: suite([[43, 62, 67, 71, 74], [40, 59, 64, 67, 71], [36, 60, 64, 67, 72], [38, 57, 62, 66, 69], [43, 62, 67, 71, 74], [47, 59, 63, 66, 69], [36, 60, 64, 67, 72], [38, 57, 62, 66, 72]], 8),
    air: [[[0, 79, 1], [1, 83, 1], [2, 86, 3], [6, 83, 1]], [[0, 79, 2], [2, 76, 3]], [[0, 76, 1], [1, 79, 1], [2, 84, 3], [6, 83, 1]], [[0, 81, 5]], [[0, 79, 1], [1, 83, 1], [2, 86, 2], [4, 88, 2], [6, 86, 1]], [[0, 87, 2], [2, 83, 3]], [[0, 84, 2], [2, 83, 1], [3, 81, 1], [4, 79, 2]], [[0, 78, 2], [2, 81, 1], [3, 79, 4]]],
    jouer(n, t, I) {
      const s = n % 8, a = this.accord(n), f = partie(n, 8, 8, 3), l = a.slice(1);
      if ([0, 2, 3, 5, 6].includes(s)) (s % 3 ? [...l].reverse() : l).forEach((m, i) => I.uku(t + i * 0.012, m, 0.45, s ? 0.07 : 0.1));
      if (s === 0 || s === 4) I.contrebasse(t, a[0] + (s ? 7 : 0), 0.5, 0.17); if (s === 2 || s === 6) I.bois(t, 0.035, 79); I.balai(t, 0.012, 6800, 0.04);
      if (f === 1) chanter(this.air, 8, n, (m, d) => I.siffle(t, m, d * this.pas * 0.95, 0.045)); if (f === 2) chanter(this.air, 8, n, (m, d) => I.glock(t, m, d * this.pas + 0.6, 0.05));
    },
  },
  toone: {
    nom: 'Marionnettes de Toone', style: 'Pizzicato', ambiance: 'pas de loup et petite enquête', pas: 60 / 96 / 2, temps: 2, mesure: 8, swing: 0.1, gain: 1.66,
    accord: suite([[38, 57, 62, 65], [38, 57, 62, 65], [45, 55, 61, 64], [45, 55, 61, 64], [43, 58, 62, 67], [38, 57, 62, 65], [40, 56, 62, 64], [45, 55, 61, 64]], 8),
    air: [[[0, 62, 1], [2, 65, 1], [4, 69, 2], [6, 68, 1]], [[0, 69, 3], [4, 65, 2]], [[0, 64, 1], [2, 67, 1], [4, 70, 2], [6, 69, 1]], [[0, 67, 3], [4, 64, 2]], [[0, 70, 2], [2, 69, 1], [3, 67, 1], [4, 74, 3]], [[0, 69, 2], [2, 68, 1], [3, 69, 1], [4, 65, 3]], [[0, 64, 1], [1, 65, 1], [2, 68, 2], [4, 71, 2]], [[0, 69, 1], [2, 67, 1], [4, 64, 1], [6, 61, 1]]],
    jouer(n, t, I) {
      const s = n % 8, a = this.accord(n), f = partie(n, 8, 8, 3);
      if (s % 2 === 0) I.pizz(t, a[0] + [0, 7, 12, 7][s / 2] - (s === 4 ? 0 : 0), 0.45, s ? 0.14 : 0.2); if (s % 4 === 3) a.slice(1).forEach((m) => I.pizz(t, m, 0.3, 0.05)); if (s === 2 || s === 6) I.bois(t, 0.026, 76 + (s === 6 ? 5 : 0));
      if (f !== 0) chanter(this.air, 8, n, (m, d) => (f === 1 ? I.basson(t, m - 12, d * this.pas * 0.8, 0.075) : I.glock(t, m + 12, d * this.pas + 0.5, 0.05))); if (f === 0 && s % 4 === 1 && p(0.4)) I.glock(t, alea(a.slice(1)) + 24, 0.8, 0.03);
    },
  },
};
export const ORDRE = Object.keys(PISTES);

// ================= la tension =================
// k va de 0 (tout va bien) à 1 (plus le temps). Les couches entrent l'une après l'autre.
export const TEMPO = (k) => 1 + 0.24 * k;
export function tendre(P, n, t, I, k) {
  if (k <= 0.01) return;
  const a = P.accord(n), s = n % P.mesure, battement = n % P.temps === 0, b = Math.floor(n / P.temps), v = (0.35 + 0.65 * k) / Math.sqrt(P.gain), demi = Math.max(1, P.temps / 2);
  if (battement) I.bois(t, 0.05 * v, b % 2 ? 80 : 87);                                                  // tic, tac
  if (k > 0.72 && n % demi === 0 && !battement) I.bois(t, 0.03 * v, 92);                                   // le tic-tac double
  if (k > 0.12 && battement && b % 2 === 0) { I.pied(t, 0.26 * v); I.pied(t + 0.2, 0.15 * v); }            // le cœur bat
  if (k > 0.32 && n % demi === 0) { const q = Math.floor(n / demi) % 4; I.pizz(t, a[0] + 12 + [0, 0, 7, 0][q], 0.4, 0.13 * v); } // cordes pincées obstinées
  if (k > 0.5 && s === 0) { const d = (P.mesure * P.pas) / TEMPO(k); I.cordesT(t, a[a.length - 1], d * 1.05, 0.055 * v); I.cordesT(t, a[1], d * 1.05, 0.045 * v); } // violons qui frémissent
  if (k > 0.78 && n % demi === 0) I.glock(t, a[2] + 24 + (Math.floor(n / demi) % 2 ? 0 : 1), 0.18, 0.018 * v); // un demi-ton qui grince, tout en haut
}
// Fenêtre de tension : les 5 dernières minutes d'un long chrono, le dernier tiers d'une question courte.
export const fenetre = (duree) => Math.min(300, Math.max(7, duree * 0.35));
export function tension(reste, duree) {
  const f = fenetre(duree); if (reste > f || reste <= 0) return 0;
  const k = 1 - reste / f; return Math.min(1, 0.12 + 0.88 * k ** 1.35);
}
