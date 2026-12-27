// La lecture à voix haute du grand écran : la question, avec ou sans les réponses, et le panneau pour choisir la voix.
// Les voix sont celles du navigateur. Edge apporte des voix dites naturelles, en ligne ; Chrome et Windows en ont d'autres, plus ou moins réussies.
import { h, ico, bouton, feuillet, choix, curseur } from './ui.js';

const synthese = globalThis.speechSynthesis;
export const lecture = { quoi: 'rien', voix: '', vitesse: 1, volume: 1 };
export const QUOI = { rien: 'Ne rien lire', question: 'Lire la question', tout: 'Lire la question et les réponses' };
try { Object.assign(lecture, JSON.parse(localStorage.getItem('kwizz-voix') || '{}')); } catch { /* navigation privée */ }
if (!Object.hasOwn(QUOI, lecture.quoi)) lecture.quoi = 'rien';
const retenir = (m) => { Object.assign(lecture, m); try { localStorage.setItem('kwizz-voix', JSON.stringify(lecture)); } catch { /* idem */ } };

// ---------- les voix disponibles ----------
// Le navigateur ne dit pas si une voix est féminine ou masculine : on le sait par le prénom que son éditeur lui a donné.
const FEMMES = /\b(denise|eloise|éloise|vivienne|charline|ariane|sylvie|hortense|julie|caroline|am[eé]lie|audrey|aur[eé]lie|marie|virginie|brigitte|c[eé]line|coralie|jacqueline|jos[eé]phine|yvette|chantal|sandy|shelley|flo|grandma|google)\b/i;
const HOMMES = /\b(henri|r[eé]my|g[eé]rard|fabrice|antoine|jean|thierry|paul|claude|guillaume|thomas|nicolas|alain|j[eé]r[oô]me|maurice|yves|lucien|daniel|jacques|eddy|reed|rocko|grandpa)\b/i;
const NATURELLE = /natural|naturel|neural|premium|enhanced|am[eé]lior|siri/i, ACCENTS = { BE: 'Belgique', FR: 'France', CA: 'Québec', CH: 'Suisse', LU: 'Luxembourg' };
function decrire(v) {
  const pays = v.lang.replace('_', '-').split('-')[1]?.toUpperCase() || 'FR', prenom = v.name.replace(/^(microsoft|google|apple)\s+/i, '').replace(/multiling(ual|ue)/i, '').replace(/\s+(online|desktop|mobile)\b.*$/i, '').replace(/\s*[-(].*$/, '').trim();
  return { v, id: v.voiceURI || v.name, prenom: /^google/i.test(v.name) ? 'Google' : prenom || v.name, pays, genre: HOMMES.test(v.name) ? 'h' : FEMMES.test(v.name) ? 'f' : '?', note: NATURELLE.test(v.name) ? 2 : /^google/i.test(v.name) ? 1 : 0, enLigne: !v.localService };
}
const RANG = { BE: 0, FR: 1, CH: 2, CA: 3 };
export function voixFrancaises() {
  const l = (synthese?.getVoices() || []).filter((v) => /^fr\b/i.test(v.lang)).map(decrire), vues = new Set();
  return l.sort((a, b) => b.note - a.note || (RANG[a.pays] ?? 9) - (RANG[b.pays] ?? 9) || a.prenom.localeCompare(b.prenom)).filter((x) => !vues.has(x.id) && vues.add(x.id));
}
const laVoix = () => { const l = voixFrancaises(); return l.find((x) => x.id === lecture.voix) || l[0] || null; };
// La liste arrive souvent après la page
const abonnes = new Set(); synthese?.addEventListener?.('voiceschanged', () => abonnes.forEach((f) => f())); synthese?.getVoices();

export const lit = (quoi) => !!synthese && (quoi === 'question' ? lecture.quoi !== 'rien' : lecture.quoi === 'tout') && !!laVoix();
export const duree = (t) => 0.7 + t.length / (13.5 * lecture.vitesse); // secondes, à la louche : sert à l'attente et au filet de sécurité

// ---------- dire ----------
let tour = 0, tenue = null; // « tenue » : sans elle, certains navigateurs oublient la phrase en cours de route
export function taire() { tour++; tenue = null; try { synthese?.cancel(); } catch { /* rien à couper */ } }
const phrases = (t) => { const l = t.replace(/\s+/g, ' ').trim().match(/[^.!?…;:]+[.!?…;:]*\s*/g) || [], s = []; for (const x of l) if (s.length && (s.at(-1) + x).length < 170) s[s.length - 1] += x; else s.push(x); return s; }; // une phrase trop longue se fait couper par Chrome
export function dire(morceaux, { surMorceau, surFin } = {}) {
  taire(); const moi = tour, choisie = laVoix(), file = morceaux.flatMap((t, i) => phrases(String(t)).map((p) => ({ i, p }))); let n = -1, garde, dernier = -1;
  const suivant = (rate) => {
    if (moi !== tour) return; clearTimeout(garde); const x = file[++n]; if (!x) { tenue = null; surFin?.(); return; } if (x.i !== dernier) surMorceau?.((dernier = x.i));
    const u = (tenue = new SpeechSynthesisUtterance(x.p.trim())); if (choisie) { u.voice = rate ? voixFrancaises().find((y) => !y.enLigne)?.v || choisie.v : choisie.v; u.lang = choisie.v.lang; } else u.lang = 'fr-BE'; u.rate = lecture.vitesse; u.volume = lecture.volume;
    let fait = false; const fini = (e) => { if (fait || moi !== tour) return; fait = true; if (e?.type === 'error' && !rate && !['canceled', 'interrupted'].includes(e.error)) { n--; suivant(true); } else setTimeout(() => suivant(rate), 90); }; // une voix en ligne sans réseau : on finit avec une voix de l'ordinateur
    u.onend = u.onerror = fini; const veiller = (s) => { clearTimeout(garde); garde = setTimeout(() => { try { synthese.cancel(); } catch { /* idem */ } fini(); }, s * 1000); }, long = duree(x.p) * 2.2 + 4; veiller(long + (u.voice && !u.voice.localService ? 9 : 0)); u.onstart = () => veiller(long); /* une voix en ligne met parfois plusieurs secondes à prononcer sa première phrase */ synthese.speak(u); synthese.resume?.();
  };
  setTimeout(() => suivant(false), 60); // laisser le temps à l'annulation
}

// ---------- le panneau ----------
const EDGE = /Edg\//.test(navigator.userAgent), WINDOWS = /Windows/.test(navigator.userAgent);
const EXEMPLE = ['Quelle est la capitale de la Belgique ?', 'A. Bruxelles.', 'B. Namur.'];
export function panneauVoix(surChange) {
  const L = h('div.voix-l'), aide = h('div.voix-aide');
  const essayer = () => dire(lecture.quoi === 'question' ? EXEMPLE.slice(0, 1) : EXEMPLE);
  const carte = (x) => h('button.voix-c', { type: 'button', role: 'radio', 'aria-checked': String(x.id === laVoix()?.id), onclick: () => { retenir({ voix: x.id }); dessiner(); dire([`Bonjour, moi c’est ${x.prenom}.`, EXEMPLE[0]]); } }, ico('voix'), h('span', {}, h('b', {}, x.prenom), h('small', {}, `${ACCENTS[x.pays] || x.pays}, ${x.note === 2 ? 'voix naturelle' : x.note ? 'voix fluide' : 'voix simple'}`)));
  function dessiner() {
    const l = voixFrancaises(), groupe = (t, g) => { const s = l.filter((x) => x.genre === g); return s.length ? h('section', {}, h('h3', {}, t), h('div.voix-g', { role: 'radiogroup', 'aria-label': t }, s.map(carte))) : null; };
    L.replaceChildren(...[groupe('Voix de femmes', 'f'), groupe('Voix d’hommes', 'h'), groupe('Autres voix', '?')].filter(Boolean));
    const naturelles = l.filter((x) => x.note === 2).length;
    aide.replaceChildren(...(naturelles ? [] : [h('p', {}, l.length ? 'Ce navigateur n’a pas de voix vraiment naturelle. ' : 'Ce navigateur n’a aucune voix en français. ', WINDOWS && !EDGE ? 'Microsoft Edge, déjà installé avec Windows, en propose plusieurs, de femmes et d’hommes, dont des voix belges.' : 'Vérifie la connexion internet : les voix naturelles se chargent en ligne.'), WINDOWS && !EDGE && h('a.btn', { href: `microsoft-edge:${location.href}` }, ico('voix'), h('span', {}, 'Ouvrir le jeu dans Edge'))].filter(Boolean)));
  }
  dessiner(); abonnes.add(dessiner);
  return feuillet('Lecture à voix haute', [
    h('div.ligne', {}, h('h3', {}, 'Ce que le jeu lit'), choix(Object.entries(QUOI).map(([v, t]) => ({ v, t })), lecture.quoi, (v) => { retenir({ quoi: v }); if (v === 'rien') taire(); else essayer(); surChange?.(); }, { nom: 'Ce que le jeu lit' }), h('p.aide', {}, 'Le chrono attend la fin de la lecture. Le bouton Lecture, en haut de l’écran, permet de passer tout de suite aux réponses.')),
    aide, L,
    h('div.ligne', {}, h('h3', {}, 'Vitesse'), curseur({ min: 70, max: 130, pas: 5, valeur: Math.round(lecture.vitesse * 100), nom: 'Vitesse de la voix', format: (v) => (v === 100 ? 'Normale' : `${v} %`), change: (v) => retenir({ vitesse: v / 100 }), fini: essayer })),
    h('div.ligne', {}, h('h3', {}, 'Volume'), curseur({ min: 20, max: 100, pas: 5, valeur: Math.round(lecture.volume * 100), nom: 'Volume de la voix', format: (v) => `${v} %`, change: (v) => retenir({ volume: v / 100 }), fini: essayer })),
    h('div.rang', {}, bouton('Écouter un exemple', essayer, { icone: 'voix', classe: 'papier', son: null })),
  ], { classe: 'voix', surFermer: () => { abonnes.delete(dessiner); taire(); } });
}
