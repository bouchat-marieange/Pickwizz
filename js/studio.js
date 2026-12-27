// Les voix enregistrées : Microsoft (par le serveur du jeu) et Gemini (avec une clé Google).
// Chaque phrase est fabriquée une seule fois, gardée dans ce navigateur, puis rejouée sans attente ni connexion.
const HZ = 24000, API = 'https://generativelanguage.googleapis.com/v1beta';

// Les quinze voix françaises de Microsoft, les mêmes que dans Edge
export const MICROSOFT = [['fr-FR-VivienneMultilingualNeural', 'Vivienne', 'f', 'France, très naturelle'], ['fr-FR-DeniseNeural', 'Denise', 'f', 'France'], ['fr-FR-EloiseNeural', 'Éloïse', 'f', 'France, voix jeune'], ['fr-FR-YvetteNeural', 'Yvette', 'f', 'France'], ['fr-BE-CharlineNeural', 'Charline', 'f', 'Belgique'], ['fr-CH-ArianeNeural', 'Ariane', 'f', 'Suisse'], ['fr-CA-SylvieNeural', 'Sylvie', 'f', 'Québec'],
  ['fr-FR-RemyMultilingualNeural', 'Rémy', 'h', 'France, très naturel'], ['fr-FR-HenriNeural', 'Henri', 'h', 'France'], ['fr-FR-YvesNeural', 'Yves', 'h', 'France'], ['fr-BE-GerardNeural', 'Gérard', 'h', 'Belgique'], ['fr-CH-FabriceNeural', 'Fabrice', 'h', 'Suisse'], ['fr-CA-AntoineNeural', 'Antoine', 'h', 'Québec'], ['fr-CA-ThierryNeural', 'Thierry', 'h', 'Québec'], ['fr-CA-JeanNeural', 'Jean', 'h', 'Québec']].map(([id, prenom, genre, note]) => ({ id, prenom, genre, note }));
// Les trente voix de Gemini, avec le caractère que Google leur donne
export const GEMINI = Object.entries({ f: { Zephyr: 'lumineuse', Kore: 'ferme', Leda: 'juvénile', Aoede: 'légère', Callirrhoe: 'détendue', Autonoe: 'lumineuse', Despina: 'veloutée', Erinome: 'claire', Laomedeia: 'enjouée', Achernar: 'douce', Gacrux: 'mûre', Pulcherrima: 'directe', Vindemiatrix: 'délicate', Sulafat: 'chaleureuse' },
  h: { Puck: 'enjoué', Charon: 'didactique', Fenrir: 'exalté', Orus: 'ferme', Enceladus: 'soufflé', Iapetus: 'clair', Umbriel: 'détendu', Algieba: 'velouté', Algenib: 'rocailleux', Rasalgethi: 'didactique', Alnilam: 'ferme', Schedar: 'posé', Achird: 'amical', Zubenelgenubi: 'décontracté', Sadachbia: 'vif', Sadaltager: 'savant' } }).flatMap(([genre, l]) => Object.entries(l).map(([id, note]) => ({ id, prenom: id, genre, note })));
export const MODELES = { 'gemini-3.8-flash-tts': 'Flash, la plus expressive', 'gemini-3.8-flash-lite-tts': 'Flash-Lite, plus rapide' };
// Le tarif de Google, relevé le 27/12/2026 sur ai.google.dev/gemini-api/docs/pricing : dollars pour dix secondes de voix, jusqu'au 31/12/2026 puis à partir du 01/01/2027. Le texte envoyé compte pour presque rien.
const TARIFS = { 'gemini-3.8-flash-tts': [0.00225, 0.0045], 'gemini-3.8-flash-lite-tts': [0.0015, 0.003] };
// Des morceaux à lire → { s: secondes de voix, prix: dollars }, silences compris et un peu large
export function estimer(modele, morceaux, quand = Date.now()) { const s = morceaux.reduce((n, t) => n + 1.6 + t.length / 12.5, 0); return { s, prix: (s / 10) * TARIFS[modele][quand < Date.UTC(2027, 0, 1) ? 0 : 1] }; }
// La façon de lire, en anglais : c'est la langue des exemples de Google
export const TONS = { jeu: ['Jeu télé', 'enthusiastic TV quiz show host, playful and lively, clear articulation'], chaleur: ['Chaleureux', 'warm, friendly and encouraging, relaxed natural pace'], conte: ['Conte', 'captivating storyteller, expressive and full of wonder'], suspense: ['Suspense', 'mysterious and suspenseful, low voice, dramatic but clear'], pince: ['Pince-sans-rire', 'deadpan and dry, subtly ironic'], pose: ['Posé', 'calm, neutral and precise, like a radio newsreader'] };
const style = (r) => `${r.consigne?.trim().slice(0, 200) || TONS[r.ton]?.[1] || TONS.jeu[1]}. The text is in French: native French pronunciation and intonation.`;

// Ce qui a raté, dit simplement
const SOUCIS = { cle: 'Google refuse cette clé. Vérifie-la dans Google AI Studio.', argent: 'Google demande d’activer la facturation, ou de recharger le crédit de cette clé.', jour: 'Le nombre de lectures permis aujourd’hui par Google est atteint.', reseau: 'Pas de réponse. Vérifie la connexion internet.', refus: 'Google n’a pas voulu lire ce texte.', microsoft: 'Les voix Microsoft ne répondent pas pour le moment.' };
export class Souci extends Error { constructor(quoi, detail = '') { super(SOUCIS[quoi] + (detail ? ` (${detail.slice(0, 140)})` : '')); this.quoi = quoi; } }

// ---------- le son, échantillon par échantillon ----------
const octets = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
// Google rend un WAV, ou du son brut sans en-tête : dans les deux cas, on garde les échantillons (16 bits, 24 kHz, une voie)
export function lireWav(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength), mot = (i) => String.fromCharCode(...o.subarray(i, i + 4)); let debut = 0, fin = o.byteLength;
  if (o.byteLength > 12 && mot(0) === 'RIFF') for (let i = 12; i + 8 <= o.byteLength;) { const n = v.getUint32(i + 4, true); if (mot(i) === 'data') { debut = i + 8; fin = Math.min(o.byteLength, debut + n); break; } i += 8 + n + (n & 1); }
  const s = new Int16Array((fin - debut) >> 1); for (let i = 0; i < s.length; i++) s[i] = v.getInt16(debut + 2 * i, true); return s;
}
export function ecrireWav(s) {
  const b = new ArrayBuffer(44 + 2 * s.length), v = new DataView(b), mot = (i, t) => [...t].forEach((c, k) => v.setUint8(i + k, c.charCodeAt(0)));
  mot(0, 'RIFF'); v.setUint32(4, 36 + 2 * s.length, true); mot(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, HZ, true); v.setUint32(28, 2 * HZ, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); mot(36, 'data'); v.setUint32(40, 2 * s.length, true); new Int16Array(b, 44).set(s); return b;
}
// Le volume, par tranches de 10 ms, et le seuil au-dessous duquel on considère que la voix se tait
const PAS = HZ / 100;
function tranches(s) { const n = Math.floor(s.length / PAS), e = new Float32Array(n); for (let i = 0; i < n; i++) { let c = 0; for (let k = i * PAS; k < (i + 1) * PAS; k++) c += s[k] * s[k]; e[i] = Math.sqrt(c / PAS); } const fort = [...e].sort((a, b) => a - b)[Math.floor(n * 0.92)] || 0; return { e, fort, seuil: Math.max(50, fort * 0.045) }; }
// Un extrait sans silence autour, toujours au même volume d'une voix à l'autre
export function soigner(s, de = 0, a = Infinity) {
  const { e, fort, seuil } = tranches(s); a = Math.min(a, e.length); let i = de, j = a - 1; while (i < a && e[i] < seuil) i++; while (j > i && e[j] < seuil) j--; if (i >= a) return s.slice(0, 0);
  const r = s.slice(Math.max(0, i - 5) * PAS, Math.min(s.length, (j + 12) * PAS)); let pic = 1; for (const x of r) pic = Math.max(pic, Math.abs(x)); const g = Math.min(4200 / (fort || 1), 31000 / pic); for (let k = 0; k < r.length; k++) r[k] = Math.round(r[k] * g); return r;
}
// Une seule lecture contient la question et ses réponses, séparées par de longs silences : on la découpe là. Au moindre doute, null.
export function decouper(s, textes) {
  const n = textes.length; if (n === 1) return [soigner(s)]; const { e, seuil } = tranches(s), trous = []; let d = -1, i0 = e.findIndex((x) => x >= seuil), i1 = e.length - 1; if (i0 < 0) return null; while (e[i1] < seuil) i1--;
  for (let i = i0; i <= i1; i++) { if (e[i] < seuil) { if (d < 0) d = i; } else if (d >= 0) { if (i - d >= 12) trous.push([d, i]); d = -1; } }
  trous.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); const l = (t) => (t ? t[1] - t[0] : 0); if (trous.length < n - 1 || l(trous[n - 2]) < 35 || l(trous[n - 2]) < 1.25 * l(trous[n - 1])) return null;
  const c = trous.slice(0, n - 1).sort((a, b) => a[0] - b[0]), bornes = [i0, ...c.map((t) => (t[0] + t[1]) >> 1), i1 + 1], m = textes.map((t, k) => soigner(s, bornes[k], bornes[k + 1]));
  const rythme = m.map((x, k) => x.length / HZ / (0.35 + textes[k].length / 14)), milieu = [...rythme].sort((a, b) => a - b)[n >> 1]; return rythme.every((x) => x > milieu * 0.4 && x < milieu * 2.6) ? m : null; // un morceau bien trop court ou trop long pour son texte : la découpe est tombée à côté
}

// ---------- fabriquer ----------
const attendre = (s) => new Promise((r) => setTimeout(r, s * 1000));
const erreurDe = async (rep) => { const d = await rep.json().catch(() => null); return (Array.isArray(d) ? d[0] : d)?.error || {}; };
export async function verifierCle(cle) { let r; try { r = await fetch(`${API}/models?pageSize=1`, { headers: { 'x-goog-api-key': cle } }); } catch { throw new Souci('reseau'); } if (!r.ok) throw new Souci('cle'); }
async function gemini(r, texte, essai = 0) {
  let rep; try {
    rep = await fetch(`${API}/interactions`, { method: 'POST', headers: { 'x-goog-api-key': r.cle, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60000), body: JSON.stringify({ model: r.modele, input: [{ type: 'user_input', content: [{ type: 'text', text: texte, annotations: [{ type: 'speech_metadata', style: style(r) }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: r.voix }] }, store: false }) });
  } catch { if (essai < 1) return gemini(r, texte, essai + 1); throw new Souci('reseau'); }
  if (rep.ok) { const d = await rep.json().catch(() => ({})), a = (d.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data).at(-1); if (a) return lireWav(octets(a.data)); if (essai < 1) return gemini(r, texte, essai + 1); throw new Souci('refus'); }
  const x = await erreurDe(rep), t = `${x.code} ${x.status} ${x.message} ${JSON.stringify(x.details || '')}`;
  if (rep.status === 401 || /API_KEY_INVALID|API key/i.test(t)) throw new Souci('cle'); if (rep.status === 402 || /failed_precondition|billing/i.test(t)) throw new Souci('argent'); if (rep.status === 403) throw new Souci('cle');
  if (rep.status === 429) { if (/quota_exceeded|PerDay/i.test(t)) throw new Souci('jour'); if (essai < 5) { const s = +(/(?:retryDelay\W+|retry in )(\d+(?:\.\d+)?)/i.exec(t)?.[1] || 12 * (essai + 1)); await attendre(Math.min(65, s + 1)); return gemini(r, texte, essai + 1); } throw new Souci('jour'); }
  if (rep.status >= 500 && essai < 3) { await attendre(2 * (essai + 1)); return gemini(r, texte, essai + 1); } throw new Souci('refus', x.message || String(rep.status));
}
async function microsoft(r, texte, essai = 0) {
  let rep; try { rep = await fetch(`voix-ms?${new URLSearchParams({ v: r.voix, t: texte })}`); } catch { throw new Souci('microsoft'); } if (!rep.ok) { if (rep.status === 502 && essai < 2) { await attendre(1 + essai); return microsoft(r, texte, essai + 1); } throw new Souci('microsoft'); }
  const b = await new OfflineAudioContext(1, 1, HZ).decodeAudioData(await rep.arrayBuffer()), f = b.getChannelData(0), s = new Int16Array(f.length); for (let i = 0; i < s.length; i++) s[i] = Math.max(-1, Math.min(1, f[i])) * 32767; return s;
}
// Quelques demandes à la fois, pas plus : ni l'ordinateur ni le service ne doivent s'essouffler
const file = [], enCours = { microsoft: 0, gemini: 0 }, MAX = { microsoft: 3, gemini: 2 };
// « cles » : les phrases qu'une demande va livrer ; celles qu'on attend tout de suite passent devant
const aSonTour = (source, cles, vite, travail) => new Promise((ok, non) => { file[vite ? 'unshift' : 'push']({ source, cles, travail, ok, non }); servir(); });
const presser = (cles) => { const l = file.filter((x) => x.cles.some((c) => cles.includes(c))); if (l.length) file.splice(0, file.length, ...l, ...file.filter((x) => !l.includes(x))); };
function servir() { for (let i = 0; i < file.length; i++) { const { source, travail, ok, non } = file[i]; if (enCours[source] >= MAX[source]) continue; file.splice(i--, 1); enCours[source]++; travail().then(ok, non).finally(() => { enCours[source]--; servir(); }); } }

// ---------- garder ----------
let ouverture; const base = () => (ouverture ||= new Promise((r, j) => { const d = indexedDB.open('kwizz-voix', 1); d.onupgradeneeded = () => d.result.createObjectStore('m'); d.onsuccess = () => r(d.result); d.onerror = () => { ouverture = null; j(d.error); }; }));
const demander = async (mode, f) => { const b = await base(); return new Promise((r, j) => { const q = f(b.transaction('m', mode).objectStore('m')); q.onsuccess = () => r(q.result); q.onerror = () => j(q.error); }); };
const relire = (c) => demander('readonly', (m) => m.get(c)).catch(() => null), garder = (c, b) => demander('readwrite', (m) => m.put(b, c)).catch(() => null);
// Au-delà d'un millier de phrases (une centaine de Mo), on repart à neuf
demander('readonly', (m) => m.count()).then((n) => n > 1200 && demander('readwrite', (m) => m.clear())).catch(() => null);
export const cleDe = (r, t) => (r.source === 'gemini' ? ['g', r.modele, r.voix, style(r), t] : ['m', r.voix, t]).join('|');
const memoire = new Map(); // clé → promesse d'un extrait

// « propre » : les chevrons sont des indications de jeu pour Gemini, un texte de quiz n'en contient pas
// Un émoji se regarde : lu à voix haute, il devient « cœur brisé », et une énigme en émojis perd son charme
const EMOJIS = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu;
export const propre = (t) => { const s = String(t).replace(/[<>]/g, ' '), sans = s.replace(EMOJIS, ' '); return (/[\p{L}\p{N}]/u.test(sans) ? sans : s).replace(/\s+/g, ' ').trim(); };
// Rend un extrait par texte. Ce qui manque part en une seule demande chez Gemini, texte par texte chez Microsoft.
export async function obtenir(r, textes, vite = false) {
  const t = textes.map(propre), manque = []; if (vite) presser(t.map((x) => cleDe(r, x)));
  const attendus = t.map((x) => { const c = cleDe(r, x); if (!memoire.has(c)) { let ok, non; const p = new Promise((a, b) => { ok = a; non = b; }); p.catch(() => memoire.delete(c)); memoire.set(c, p); manque.push({ c, t: x, ok, non }); } return memoire.get(c); });
  (async () => {
    const gardes = await Promise.all(manque.map((m) => relire(m.c))), reste = manque.filter((m, i) => { if (gardes[i]) m.ok(gardes[i]); return !gardes[i]; }), livrer = (m, s) => { const b = new Blob([ecrireWav(s)], { type: 'audio/wav' }); m.ok(b); garder(m.c, b); };
    const un = (m) => aSonTour(r.source, [m.c], vite, () => (r.source === 'gemini' ? gemini : microsoft)(r, m.t)).then((s) => livrer(m, soigner(s))).catch(m.non); if (!reste.length) return;
    if (r.source !== 'gemini' || reste.length === 1) return void (vite ? reste.reverse() : reste).forEach(un);
    try { const s = await aSonTour('gemini', reste.map((m) => m.c), vite, () => gemini(r, reste.map((m) => m.t).join(' <long pause> '))), l = decouper(s, reste.map((m) => m.t)); if (l) reste.forEach((m, i) => livrer(m, l[i])); else reste.forEach(un); } catch (e) { reste.forEach((m) => m.non(e)); }
  })();
  return Promise.all(attendus);
}
// Prépare une liste de groupes (une question et ses réponses) ; s'arrête au premier souci qui toucherait aussi les suivants
let chantier = 0; export const arreterPreparation = () => { chantier++; };
export async function preparer(r, groupes, surProgres) {
  const moi = ++chantier; let faits = 0, souci = null, i = 0; surProgres?.(0, groupes.length);
  const ouvrier = async () => { while (i < groupes.length && moi === chantier && !(souci && souci.quoi !== 'refus')) { const g = groupes[i++]; try { await obtenir(r, g); faits++; } catch (e) { souci = e; } if (moi === chantier) surProgres?.(faits, groupes.length); } };
  await Promise.all([ouvrier(), ouvrier()]); return { faits, total: groupes.length, souci, arrete: moi !== chantier };
}
