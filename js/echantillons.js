// Les vrais sons : cris des personnages et bruitages enregistrés. Chaque fichier est lu une seule fois ; on n'en garde que les passages
// utiles (quelques secondes), déjà adoucis, réglés et fondus aux deux bouts. Tant qu'un son n'est pas prêt, entendre() répond faux.
import { CRIS, VOIX, BRUITAGES } from './cris.js';
import { adresses } from './musique.js';

const HUMEURS = ['appel', 'content', 'triste', 'rire', 'surpris'], reserve = new Map(), file = [], dernier = new Map(); let decodeur = null, enCours = 0, frein = 0;
export const brancher = (ctx) => { decodeur = ctx; avancer(); };
// Une clé : un personnage du catalogue, une famille de cris (« rire », « clochette »…) ou, avec un #, un bruitage
export const connu = (cle) => (cle[0] === '#' ? cle.slice(1) in BRUITAGES : !!CRIS[VOIX[cle] ?? cle]);
const fiches = (cle) => { if (cle[0] === '#') { const b = BRUITAGES[cle.slice(1)]; return b ? [{ ...b, appel: [b.d] }] : []; } return [CRIS[VOIX[cle] ?? cle]].flat().filter(Boolean); };
export const humaine = (id) => /^voix_/.test(VOIX[id] || '');
export const aHumeur = (cle, h) => fiches(cle).some((f) => f[h]);
// Combien de personnages partagent cette voix : ceux-là prennent chacun leur hauteur
const partage = {}; for (const v of Object.values(VOIX)) partage[v] = (partage[v] || 0) + 1; export const partagee = (id) => partage[VOIX[id]] > 1;

// Le navigateur garde les fichiers d'une partie à l'autre : on ne redemande rien à Wikimedia
async function lire(f) {
  const C = await globalThis.caches?.open('kwizz-sons').catch(() => null);
  for (const u of adresses(f)) try {
    let r = await C?.match(u); if (!r) { r = await fetch(u); if (r.status === 429) { frein = Date.now() + 20000; return null; } if (!r.ok) continue; C?.put(u, r.clone()).catch(() => {}); } return await r.arrayBuffer();
  } catch { /* adresse suivante */ }
  return null;
}
function decouper(b, F) {
  const sr = b.sampleRate, X = Array.from({ length: Math.min(2, b.numberOfChannels) }, (_, i) => b.getChannelData(i)), g = 1 / X.length, P = {};
  // filtre passe-bas du deuxième ordre, pour les enregistrements trop vifs
  let k = null; if (F.doux && F.doux < sr * 0.45) { const w = (2 * Math.PI * F.doux) / sr, a = Math.sin(w) / 1.414, c = Math.cos(w), n = 1 + a; k = [(1 - c) / 2 / n, (1 - c) / n, (-2 * c) / n, (1 - a) / n]; }
  for (const h of HUMEURS) if (F[h]) P[h] = F[h].flatMap(([d, l]) => {
    const i0 = Math.floor(d * sr), n = Math.min(Math.floor(l * sr), b.length - i0); if (n < sr * 0.03) return []; const q = decodeur.createBuffer(1, n, sr), y = q.getChannelData(0), e = sr * 0.008, s = Math.min(n * 0.4, sr * 0.1); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { let x = 0; for (const c of X) x += c[i0 + i]; x *= g; if (k) { const o = k[0] * (x + x2) + k[1] * x1 - k[2] * y1 - k[3] * y2; x2 = x1; x1 = x; y2 = y1; y1 = o; x = o; } y[i] = x * Math.min(1, i / e, (n - 1 - i) / s); }
    // Tous les cris au même volume : on vise le passage le plus fort (un dixième de seconde), sans jamais saturer
    const w = Math.floor(sr * 0.12); let m = 0, c = 0, som = 0; for (let i = 0; i < n; i++) { som += y[i] * y[i] - (i >= w ? y[i - w] * y[i - w] : 0); m = Math.max(m, som / w); c = Math.max(c, Math.abs(y[i])); } const G = Math.min(0.1 / Math.sqrt(m + 1e-9), 0.85 / (c + 1e-6)); for (let i = 0; i < n; i++) y[i] *= G;
    return [q];
  });
  return P;
}
async function charger(cle, E) {
  E.etat = 'lit'; const L = await Promise.all(fiches(cle).map(async (F) => { const a = await lire(F.f); if (!a) return null; try { return { F, P: decouper(await decodeur.decodeAudioData(a), F) }; } catch { return null; } }));
  E.L = L.filter(Boolean); E.etat = E.L.length === L.length ? 'pret' : 'rate'; E.essais++; E.date = Date.now(); const d = E.demande; E.demande = null; if (d && Date.now() - d.date < 2000) entendre(cle, ...d.quoi); // un cri demandé juste avant, encore de circonstance
}
function avancer() {
  if (!decodeur) return; if (frein > Date.now()) { setTimeout(avancer, frein - Date.now() + 50); return; }
  while (enCours < 2 && file.length) { const c = file.shift(), E = reserve.get(c); enCours++; charger(c, E).finally(() => { enCours--; setTimeout(avancer, 60); }); }
}
// Demander des sons à l'avance ; vite : ils passent devant
export function preparer(cles, vite = false) {
  for (const c of [cles].flat()) {
    if (!connu(c)) continue; const E = reserve.get(c); if (E && !(E.etat === 'rate' && E.essais < 4 && Date.now() - E.date > 15000)) { if (vite && E.etat === 'attend') { file.splice(file.indexOf(c), 1); file.unshift(c); } continue; }
    reserve.set(c, { etat: 'attend', L: E?.L || [], essais: E?.essais || 0, date: 0 }); vite ? file.unshift(c) : file.push(c);
  }
  avancer();
}
export const etats = () => Object.fromEntries([...reserve].map(([c, E]) => [c, E.etat]));
// Joue un passage dans la bonne humeur. S'il n'existe pas pour cette espèce, c'est le cri ordinaire.
export function entendre(cle, humeur, ctx, sortie, { ton = 1, v = 1, t = 0, attendre = false } = {}) {
  const E = reserve.get(cle); if (!E?.L.length) { preparer(cle, true); if (attendre && reserve.has(cle)) reserve.get(cle).demande = { date: Date.now(), quoi: [humeur, ctx, sortie, { ton, v }] }; return false; }
  let L = E.L.filter((x) => x.P[humeur]?.length); if (!L.length) { humeur = 'appel'; L = E.L.filter((x) => x.P.appel?.length); } if (!L.length) L = E.L;
  const choix = L.flatMap((x) => (x.P[humeur] || Object.values(x.P)[0]).map((b) => ({ b, F: x.F }))), frais = choix.filter((c) => c.b !== dernier.get(cle)), c = (frais.length ? frais : choix)[Math.floor(Math.random() * (frais.length || choix.length))]; if (!c) return false; dernier.set(cle, c.b);
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = c.b; s.playbackRate.value = (c.F.ton || 1) * ton; g.gain.value = v; s.connect(g).connect(sortie); s.start(ctx.currentTime + t); return true;
}
