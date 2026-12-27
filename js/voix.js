// La lecture à voix haute du grand écran : la question, avec ou sans les réponses, et le panneau pour choisir la voix.
// Trois familles de voix : Microsoft et Gemini, enregistrées à l'avance par studio.js, et celles du navigateur, qui prennent le relais quand les autres manquent.
import { h, ico, bouton, feuillet, choix, curseur, avis, pluriel } from './ui.js';
import { MICROSOFT, GEMINI, MODELES, TONS, propre, obtenir, preparer, arreterPreparation, verifierCle, estimer } from './studio.js';

const synthese = globalThis.speechSynthesis;
export const lecture = { quoi: 'rien', source: '', voix: '', microsoft: MICROSOFT[0].id, gemini: 'Sulafat', modele: Object.keys(MODELES)[0], ton: 'jeu', consigne: '', vitesse: 1, volume: 1 };
export const QUOI = { rien: 'Ne rien lire', question: 'Lire la question', tout: 'Lire la question et les réponses' };
try { Object.assign(lecture, JSON.parse(localStorage.getItem('kwizz-voix') || '{}')); } catch { /* navigation privée */ }
if (!Object.hasOwn(QUOI, lecture.quoi)) lecture.quoi = 'rien'; if (!Object.hasOwn(MODELES, lecture.modele)) lecture.modele = Object.keys(MODELES)[0]; for (const [k, l] of [['microsoft', MICROSOFT], ['gemini', GEMINI]]) if (!l.some((x) => x.id === lecture[k])) lecture[k] = l[0].id;
const retenir = (m) => { Object.assign(lecture, m); try { localStorage.setItem('kwizz-voix', JSON.stringify(lecture)); } catch { /* idem */ } };

// La clé Google reste dans ce navigateur : elle n'entre ni dans un questionnaire exporté, ni dans les réglages partagés avec les GSM
const CLE = 'kwizz-cle-google'; let cle = ''; try { cle = localStorage.getItem(CLE) || ''; } catch { /* idem */ }
const retenirCle = (c) => { cle = c; try { if (c) localStorage.setItem(CLE, c); else localStorage.removeItem(CLE); } catch { /* idem */ } };
// Les voix Microsoft passent par le serveur du jeu : elles n'existent que quand Pickwizz est lancé depuis cet ordinateur
let serveur = false; const chercheServeur = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname) ? fetch('voix-ms').then((r) => r.json()).then((d) => { serveur = !!d.ok; }).catch(() => { /* un autre serveur : sans ces voix */ }) : Promise.resolve();
const laSource = () => (lecture.source === 'gemini' && cle ? 'gemini' : lecture.source !== 'navigateur' && lecture.source !== 'gemini' && serveur ? 'microsoft' : 'navigateur');
// Ce qu'il faut savoir pour enregistrer une phrase ; null si c'est le navigateur qui parle
const reglage = () => { const s = laSource(); return s === 'gemini' ? { source: s, cle, modele: lecture.modele, voix: lecture.gemini, ton: lecture.ton, consigne: lecture.consigne } : s === 'microsoft' ? { source: s, voix: lecture.microsoft } : null; };

// ---------- les voix du navigateur ----------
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

export const lit = (quoi) => (quoi === 'question' ? lecture.quoi !== 'rien' : lecture.quoi === 'tout') && (!!reglage() || !!laVoix());
export const duree = (t) => 0.7 + t.length / (13.5 * lecture.vitesse); // secondes, à la louche : sert à l'attente et au filet de sécurité

// ---------- dire ----------
// Un morceau est un texte, ou plusieurs enregistrés à part : « A. » et « Bruxelles. », parce que l'ordre des réponses change à chaque partie
const PATIENCE = 7; export const marge = () => (reglage() ? PATIENCE + 1 : 0); // secondes laissées à une voix qui n'est pas encore prête, avant que le navigateur prenne le relais
let tour = 0, tenue = null, lecteur = null; // « tenue » : sans elle, certains navigateurs oublient la phrase en cours de route
export function taire() { tour++; tenue = null; if (lecteur) { lecteur.pause(); URL.revokeObjectURL(lecteur.src); lecteur = null; } try { synthese?.cancel(); } catch { /* rien à couper */ } }
export function dire(morceaux, { surMorceau, surFin, surDebut, surSouci } = {}) {
  taire(); const moi = tour, r = reglage(); if (!r) { surDebut?.(); return parNavigateur(morceaux, { surMorceau, surFin }); }
  const L = morceaux.flatMap((m, i) => [m].flat().map((t) => ({ i, t }))); let garde, parti = false;
  const relais = () => { if (parti || moi !== tour) return; parti = true; clearTimeout(garde); parNavigateur(morceaux, { surMorceau, surFin }); }; if (!surSouci) garde = setTimeout(relais, PATIENCE * 1000);
  obtenir(r, L.map((x) => x.t), true).then((clips) => { if (parti || moi !== tour) return; parti = true; clearTimeout(garde); surDebut?.(); enchainer(L.map((x, k) => ({ i: x.i, clip: clips[k] })), { surMorceau, surFin }); }, (e) => { if (moi !== tour) return; if (surSouci) surSouci(e); else { signaler(e); relais(); } });
}
let dernierSouci = ''; const signaler = (e) => { if (e.message === dernierSouci) return; dernierSouci = e.message; avis(`${e.message} La voix du navigateur prend le relais.`, { icone: 'voix', duree: 8 }); };
function enchainer(L, { surMorceau, surFin }) {
  const moi = tour; let n = -1, dernier = -1;
  const suivant = () => {
    if (moi !== tour) return; if (lecteur) { URL.revokeObjectURL(lecteur.src); lecteur = null; } const x = L[++n]; if (!x) { surFin?.(); return; } if (x.i !== dernier) surMorceau?.((dernier = x.i));
    const a = (lecteur = new Audio(URL.createObjectURL(x.clip))); let fait = false, garde; a.volume = Math.min(1, lecture.volume); a.playbackRate = lecture.vitesse;
    const fini = () => { if (fait || moi !== tour) return; fait = true; clearTimeout(garde); setTimeout(suivant, L[n + 1]?.i === x.i ? 40 : 320); }; a.onended = a.onerror = fini; garde = setTimeout(fini, ((x.clip.size / 48000) * 1500) / lecture.vitesse + 3000); a.play().catch(fini);
  };
  suivant();
}

// ---------- enregistrer un quiz à l'avance ----------
const LETTRES = ['A.', 'B.', 'C.', 'D.']; export const reponse = (c) => (/[.!?…]$/.test(c.trim()) ? c.trim() : `${c.trim()}.`);
const groupe = (q) => (lecture.quoi === 'tout' ? [q.texte, ...q.choix.map(reponse)] : [q.texte]);
export const avancerVoix = (...questions) => { const r = reglage(); if (r && lecture.quoi !== 'rien') for (const q of questions) if (q) obtenir(r, groupe(q), true).catch(() => { /* dire() le signalera */ }); };
// surEtat(texte) dit où on en est ; une chaîne vide quand il n'y a rien à préparer
export async function preparerQuiz(questions, surEtat) {
  arreterPreparation(); await chercheServeur; const r = reglage(); if (!r || lecture.quoi === 'rien') return surEtat('');
  const G = [...(lecture.quoi === 'tout' ? [LETTRES] : []), ...questions.map(groupe)], b = await preparer(r, G, (n, t) => { if (n < t) surEtat(`Les voix se préparent : ${n} sur ${t}`); }); if (!b.arrete) surEtat(b.souci ? b.souci.message : 'Les voix sont prêtes');
}

const phrases = (t) => { const l = t.replace(/\s+/g, ' ').trim().match(/[^.!?…;:]+[.!?…;:]*\s*/g) || [], s = []; for (const x of l) if (s.length && (s.at(-1) + x).length < 170) s[s.length - 1] += x; else s.push(x); return s; }; // une phrase trop longue se fait couper par Chrome
function parNavigateur(morceaux, { surMorceau, surFin }) {
  if (!synthese) { setTimeout(() => surFin?.(), 0); return; } const moi = tour, choisie = laVoix(), file = morceaux.flatMap((t, i) => phrases(propre([t].flat().join(' '))).map((p) => ({ i, p }))); let n = -1, garde, dernier = -1;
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
const SOURCES = { microsoft: 'Microsoft, gratuites', gemini: 'Google Gemini, payantes', navigateur: 'Navigateur, gratuites' };
const lienCle = (t, classe) => h('a', { class: classe, href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener' }, ico('lien'), h('span', {}, t));
const EXEMPLE = { texte: 'Quelle est la capitale de la Belgique ?', choix: ['Bruxelles', 'Namur'] };
// question : celle qu'on fait lire en exemple ; surFermer : au retour dans le salon, le quiz s'enregistre avec la voix choisie
export function panneauVoix({ question, questions, surFermer } = {}) {
  const q = question || EXEMPLE, zone = h('div.voix-l'), souci = h('p.voix-souci', { role: 'alert' }); let vue = '';
  const essayer = (b) => { souci.textContent = ''; zone.querySelectorAll('.occupe').forEach((x) => x.classList.remove('occupe')); b?.classList.add('occupe'); const fin = () => b?.classList.remove('occupe'); dire([q.texte, ...(lecture.quoi === 'tout' && !b ? q.choix.slice(0, 2).map((c, i) => [LETTRES[i], reponse(c)]) : [])], { surDebut: fin, surSouci: (e) => { fin(); souci.textContent = e.message; } }); };
  const carte = (x, k, note) => { const b = h('button.voix-c', { type: 'button', role: 'radio', 'data-v': x.id, onclick: () => { retenir({ [k]: x.id }); cocher(); essayer(b); } }, h('span.voix-i', {}, ico('voix'), ico('sablier')), h('span', {}, h('b', {}, x.prenom), h('small', {}, note))); return b; };
  const cocher = () => { const v = vue === 'navigateur' ? laVoix()?.id : lecture[vue]; zone.querySelectorAll('.voix-c').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v))); };
  const cartes = (l, k, note) => [['Voix de femmes', 'f'], ['Voix d’hommes', 'h'], ['Autres voix', '?']].map(([t, g]) => { const s = l.filter((x) => x.genre === g); return s.length && h('section', {}, h('h3', {}, t), h('div.voix-g', { role: 'radiogroup', 'aria-label': t }, s.map((x) => carte(x, k, note(x))))); }).filter(Boolean);
  // Ce que coûte la lecture par Google, pour le quiz ouvert, au tarif du jour
  const Q = questions?.length ? questions : null, dollars = (v) => (v < 0.01 ? 'moins de 0,01 $' : `environ ${(Math.ceil(v * 100) / 100).toLocaleString('fr-BE', { minimumFractionDigits: 2 })} $`);
  const cout = (tout) => dollars(estimer(lecture.modele, Q ? Q.flatMap((x) => (tout ? [x.texte, ...x.choix.map(reponse)] : [x.texte])) : Array(tout ? 50 : 10).fill('x'.repeat(tout ? 26 : 58))).prix);
  const prix = () => h('div.voix-prix', {}, h('p', {}, h('b', {}, 'Voix payantes. '), `${Q ? `Pour ce quiz de ${pluriel(Q.length, 'question')}` : 'Pour dix questions'} : ${cout(false)} si le jeu lit les questions, ${cout(true)} s’il lit aussi les réponses.`), h('p.aide', {}, 'C’est une estimation, en dollars. Le quiz est enregistré une fois, puis rejoué sans rien payer. Changer de voix, de façon de lire ou de modèle l’enregistre à nouveau, et le fait payer à nouveau. ', Date.now() < Date.UTC(2027, 0, 1) && 'Google double ses tarifs le 1er janvier 2027 : l’estimation suit la date du jour. ', h('a.lien', { href: 'https://ai.google.dev/gemini-api/docs/pricing', target: '_blank', rel: 'noopener' }, 'Tarif officiel de Google')));
  function demanderCle() { // le prix d'abord, la clé ensuite
    const c = h('input.champ', { type: 'password', autocomplete: 'off', spellcheck: false, placeholder: 'Colle ta clé ici', 'aria-label': 'Clé API Google' }), b = bouton('Enregistrer la clé', null, { classe: 'framboise' }), f = h('form.voix-cle', { onsubmit: async (e) => { e.preventDefault(); const v = c.value.trim(); if (!v) return c.focus(); souci.textContent = ''; b.disabled = true; try { await verifierCle(v); retenirCle(v); choisirSource(); dessiner(); } catch (x) { souci.textContent = x.message; c.focus(); } b.disabled = false; } }, c, b); b.type = 'submit';
    return [prix(), h('div.voix-aide', {}, h('p', {}, `${GEMINI.length} voix qui jouent vraiment le texte. Il faut une clé Google, à créer une seule fois dans Google AI Studio, puis à coller ici.`), lienCle('Créer une clé API Google', 'btn'), f, h('p.aide', {}, 'La clé reste dans ce navigateur ; le texte des questions part chez Google pour être lu. L’abonnement Google AI Pro ne couvre pas cet usage. Google prévoit aussi un accès gratuit, limité : Google AI Studio indique si ton compte y a droit.'))];
  }
  function gemini() {
    if (!cle) return demanderCle(); const libre = h('input.champ', { type: 'text', maxlength: 200, value: lecture.consigne, placeholder: 'Ou décris-la avec tes mots : voix de conteuse, un peu mystérieuse…', 'aria-label': 'Façon de lire, avec tes mots', onchange: () => { retenir({ consigne: libre.value.trim() }); essayer(); } });
    return [prix(), h('div.ligne', {}, h('h3', {}, 'Façon de lire'), choix(Object.entries(TONS).map(([v, [t]]) => ({ v, t })), lecture.consigne ? '' : lecture.ton, (v) => { libre.value = ''; retenir({ ton: v, consigne: '' }); essayer(); }, { nom: 'Façon de lire' }), libre), ...cartes(GEMINI, 'gemini', (x) => x.note),
      h('div.ligne', {}, h('h3', {}, 'Modèle'), choix(Object.entries(MODELES).map(([v, t]) => ({ v, t })), lecture.modele, (v) => { retenir({ modele: v }); choisirSource(); dessiner(); essayer(); }, { nom: 'Modèle' })), h('div.voix-cle', {}, bouton('Retirer la clé', () => { taire(); retenirCle(''); choisirSource(); dessiner(); }, { icone: 'poubelle', classe: 'discret' }))];
  }
  function navigateur() {
    const l = voixFrancaises(), naturelles = l.some((x) => x.note === 2), edge = WINDOWS && !EDGE;
    return [!naturelles && h('div.voix-aide', {}, h('p', {}, l.length ? 'Ce navigateur n’a pas de voix vraiment naturelle. ' : 'Ce navigateur n’a aucune voix en français. ', edge ? 'Microsoft Edge, déjà installé avec Windows, en propose plusieurs, de femmes et d’hommes, dont des voix belges.' : 'Vérifie la connexion internet : les voix naturelles se chargent en ligne.'), edge && h('a.btn', { href: `microsoft-edge:${location.href}` }, ico('voix'), h('span', {}, 'Ouvrir le jeu dans Edge'))), ...cartes(l, 'voix', (x) => `${ACCENTS[x.pays] || x.pays}, ${x.note === 2 ? 'voix naturelle' : x.note ? 'voix fluide' : 'voix simple'}`)].filter(Boolean);
  }
  function dessiner() {
    vue = lecture.source === 'gemini' ? 'gemini' : laSource(); souci.textContent = ''; const l = lienCle(cle ? 'Gérer mes clés Google' : 'Créer une clé API Google', 'lien'); // le lien vers la clé et le prix se voient toujours, quelle que soit la famille choisie
    lien.replaceChildren(...(vue !== 'gemini' ? [h('b', {}, 'Les voix de Google sont payantes'), ` : ${cout(true)} pour ${Q ? 'lire ce quiz' : 'dix questions'}, réponses comprises. ${cle ? 'Ta clé est enregistrée ici.' : 'Il faut une clé API, à créer une seule fois.'} `, l] : cle ? ['Ta clé Google est enregistrée dans ce navigateur. ', l] : []));
    zone.replaceChildren(...(vue === 'gemini' ? gemini() : vue === 'microsoft' ? cartes(MICROSOFT, 'microsoft', (x) => x.note) : navigateur())); cocher(); }
  const sources = h('div.ligne'), lien = h('p.voix-lien'), choisirSource = () => { sources.replaceChildren(h('h3', {}, 'Les voix'), choix(Object.entries(SOURCES).filter(([v]) => v !== 'microsoft' || serveur).map(([v, t]) => ({ v, t })), lecture.source === 'gemini' ? 'gemini' : laSource(), (v) => { taire(); retenir({ source: v }); dessiner(); }, { nom: 'Les voix' }), lien); };
  const rafraichir = () => { if (vue === 'navigateur') dessiner(); }; choisirSource(); dessiner(); abonnes.add(rafraichir); chercheServeur.then(() => { if (serveur && !sources.querySelector('[data-v=microsoft]')) { choisirSource(); dessiner(); } });
  return feuillet('Lecture à voix haute', [
    h('div.ligne', {}, h('h3', {}, 'Ce que le jeu lit'), choix(Object.entries(QUOI).map(([v, t]) => ({ v, t })), lecture.quoi, (v) => { retenir({ quoi: v }); if (v === 'rien') taire(); else if (lecture.source !== 'gemini' || cle) essayer(); }, { nom: 'Ce que le jeu lit' }), h('p.aide', {}, 'Le chrono attend la fin de la lecture. Le bouton Lecture, en haut de l’écran, permet de passer tout de suite aux réponses.')),
    sources, souci, zone,
    h('div.ligne', {}, h('h3', {}, 'Vitesse'), curseur({ min: 70, max: 130, pas: 5, valeur: Math.round(lecture.vitesse * 100), nom: 'Vitesse de la voix', format: (v) => (v === 100 ? 'Normale' : `${v} %`), change: (v) => retenir({ vitesse: v / 100 }), fini: () => essayer() })),
    h('div.ligne', {}, h('h3', {}, 'Volume'), curseur({ min: 20, max: 100, pas: 5, valeur: Math.round(lecture.volume * 100), nom: 'Volume de la voix', format: (v) => `${v} %`, change: (v) => retenir({ volume: v / 100 }), fini: () => essayer() })),
    h('div.rang', {}, bouton('Écouter un exemple', () => essayer(), { icone: 'voix', classe: 'papier', son: null })),
  ], { classe: 'voix', surFermer: () => { abonnes.delete(rafraichir); taire(); surFermer?.(); } });
}
