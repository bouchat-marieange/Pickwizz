// Le modèle des fiches de matière : ce qu'une question peut porter, ce qu'on en garde quand un questionnaire s'ouvre, et l'écriture légère des textes.
// Rien ici ne touche à l'écran : le jeu, l'éditeur, le PDF et les tests partagent ces règles.
//   question.fiche = { titre, courte: [blocs], longue: [blocs], sources }     quiz.fiches = [{ k, titre, longue: [blocs], sources }] pour la matière sans question
// Une source, c'est { texte, lien } : « sources » pour les textes consultés ; « credit » et « lien » sur une image, une vidéo ou un son. La bibliographie du PDF se compose toute seule à partir d'elles.
// La fiche courte passe à l'écran après la réponse. La fiche longue ne passe jamais pendant le jeu : elle ne sert qu'au PDF.
import { direFormule } from './formules.js';
import { nettoyerPortee, porteeVierge, dureePortee } from './portee.js';

export const BLOCS = {
  texte: { nom: 'Texte', icone: 'texte' }, titre: { nom: 'Sous-titre', icone: 'titre' }, retenir: { nom: 'À retenir', icone: 'retenir' }, formule: { nom: 'Formule', icone: 'formule' }, tableau: { nom: 'Tableau', icone: 'tableau' },
  image: { nom: 'Image', icone: 'image' }, schema: { nom: 'Schéma', icone: 'schema' }, portee: { nom: 'Portée', icone: 'portee' }, video: { nom: 'Vidéo', icone: 'film' }, son: { nom: 'Son', icone: 'note' },
};
export const MEDIAS = ['image', 'schema', 'video', 'son'], REPERES = 20, COULEURS = { rouge: 'rouge', bleu: 'bleu', vert: 'vert', violet: 'violet', orange: 'orange' };
export const LIMITES = { courte: { blocs: 12, texte: 1500 }, longue: { blocs: 80, texte: 8000 }, fiches: 60, sources: 20, titre: 90, colonnes: 8, lignes: 60, cellule: 300 };
export const nouvelleCle = () => `f${Math.random().toString(36).slice(2, 10).padEnd(8, '0')}`;

// ---------- ouvrir un questionnaire ----------
const propre = (t, max) => (typeof t === 'string' ? t.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : ''), uneLigne = (t, max) => propre(t, max * 2).replace(/\s+/g, ' ').slice(0, max);
const cleSure = (k) => (typeof k === 'string' && /^[a-z0-9]{4,12}$/.test(k) ? k : nouvelleCle());
// ---------- les sources ----------
// Une source s'écrit d'une traite : « OpenStax, Biology 2e, 2018, https://… ». L'adresse s'en détache, elle devient un lien.
export const lienSur = (u) => (typeof u === 'string' && /^https?:\/\/[^\s<>"]{3,500}$/.test(u.trim()) ? u.trim() : '');
export function lireSource(s) { const t = uneLigne(String(s ?? ''), 900), u = /https?:\/\/[^\s<>"]+/.exec(t)?.[0].replace(/[.,;)]+$/, '') || ''; return { texte: (u ? t.replace(u, '') : t).replace(/\s+([.,])/g, '$1').replace(/[\s,;:(–-]+[).\s]*$/, '').trim().slice(0, 300), lien: lienSur(u) }; }
export const ecrireSource = (x) => [x?.texte ?? x?.credit, x?.lien].filter(Boolean).join(', ');
const nettoyerSource = (x) => { if (typeof x === 'string') x = lireSource(x); const texte = uneLigne(x?.texte, 300), lien = lienSur(x?.lien); return texte || lien ? { texte, ...(lien && { lien }) } : null; };
export const nettoyerSources = (l) => (Array.isArray(l) ? l : []).slice(0, LIMITES.sources).map(nettoyerSource).filter(Boolean);
const credite = (b) => { const credit = uneLigne(b.credit, 200), lien = lienSur(b.lien); return { ...(credit && { credit }), ...(lien && { lien }) }; };
// Les sources d'un lot de fiches, sans doublon, numérotées : d'abord les textes, puis les images, les vidéos et les sons. « ou » : les rangs des fiches qui s'en servent
export function bibliographie(fiches) {
  const T = new Map(), I = new Map(), ranger = (D, texte, lien, i, cle = '') => { if (!texte && !lien) return; const k = lien || cle || texte.toLowerCase(), x = D.get(k) || D.set(k, { texte: texte || '', lien: lien || '', ou: [] }).get(k); x.texte ||= texte; if (!x.ou.includes(i)) x.ou.push(i); };
  fiches.forEach((f, i) => { (f.sources || []).forEach((s) => ranger(T, s.texte, s.lien, i)); [...(f.courte || []), ...(f.longue || [])].filter((b) => media(b) && !vide(b)).forEach((b) => ranger(I, b.credit && [b.legende && nu(b.legende), b.credit].filter(Boolean).join('. '), b.lien, i, b.image || b.video?.src)); });
  let n = 0; const suite = (D) => [...D.values()].map((x) => ({ n: ++n, ...x })); return { textes: suite(T), medias: suite(I) };
}
const nu = (t) => t.replace(/[*=$]|\{(?:rouge|bleu|vert|violet|orange)\||\}/g, '').replace(/[.\s]+$/, '');
// Un schéma est une image avec des repères numérotés, posés en pourcentage de l'image. Un repère sans nom reste : c'est un schéma muet, à compléter.
const place = (x) => Math.round(Math.min(100, Math.max(0, +x || 0)) * 10) / 10;
export const nettoyerReperes = (l) => (Array.isArray(l) ? l : []).filter((r) => r && Number.isFinite(+r.x) && Number.isFinite(+r.y)).slice(0, REPERES).map((r) => ({ x: place(r.x), y: place(r.y), t: uneLigne(r.t, 120) }));
// « illustration » vient de partie.js : une image ou un extrait se décrit comme pour une question
export function nettoyerBloc(b, illustration, max) {
  if (typeof b === 'string') b = { t: 'texte', texte: b }; if (!b || typeof b !== 'object') return null; const t = Object.hasOwn(BLOCS, b.t) ? b.t : 'texte';
  if (MEDIAS.includes(t)) {
    const x = illustration({ image: b.image ?? (t === 'image' || t === 'schema' ? b.src : null), video: t === 'schema' ? null : b.video ?? (t === 'image' || !b.src ? null : { src: b.src, debut: b.debut, fin: b.fin, son: t === 'son' }) }); if (!x.image && !x.video && !b.k) return null; // un fichier choisi sur cet ordinateur n'a que sa clé
    const schema = t === 'schema' && !x.video; return { t: schema ? t : x.video ? (x.video.son ? 'son' : 'video') : x.image ? 'image' : t, k: cleSure(b.k), ...x, legende: uneLigne(b.legende, 200), alt: uneLigne(b.alt, 250), ...credite(b), ...(schema && { reperes: nettoyerReperes(b.reperes) }) };
  }
  if (t === 'tableau') { const L = (Array.isArray(b.lignes) ? b.lignes : []).filter(Array.isArray).slice(0, LIMITES.lignes).map((l) => l.slice(0, LIMITES.colonnes).map((c) => uneLigne(String(c ?? ''), LIMITES.cellule))), n = Math.max(0, ...L.map((l) => l.length)); return !n || L.every((l) => l.every((c) => !c)) ? null : { t, lignes: L.map((l) => [...l, ...Array(n - l.length).fill('')]), entete: b.entete !== false }; }
  if (t === 'portee') { const p = nettoyerPortee(b), legende = uneLigne(b.legende, 200); return p.notes.length ? { ...p, ...(legende && { legende }) } : null; }
  const texte = t === 'texte' || t === 'retenir' ? propre(b.texte, max) : uneLigne(b.texte, t === 'formule' ? 600 : 160); if (!texte) return null; const legende = t === 'formule' ? uneLigne(b.legende, 200) : ''; return { t, texte, ...(legende && { legende }) };
}
const nettoyerBlocs = (l, illustration, { blocs, texte }) => (Array.isArray(l) ? l : []).slice(0, blocs * 2).map((b) => nettoyerBloc(b, illustration, texte)).filter(Boolean).slice(0, blocs);
export function nettoyerFiche(f, illustration) {
  if (!f || typeof f !== 'object') return null; const courte = nettoyerBlocs(f.courte, illustration, LIMITES.courte), longue = nettoyerBlocs(f.longue, illustration, LIMITES.longue), sources = nettoyerSources(f.sources); return courte.length || longue.length ? { titre: uneLigne(f.titre, LIMITES.titre), courte, longue, ...(sources.length && { sources }) } : null;
}
export const nettoyerLibres = (l, illustration) => (Array.isArray(l) ? l : []).slice(0, LIMITES.fiches).map((f) => { const x = nettoyerFiche({ titre: f?.titre, longue: f?.longue, sources: f?.sources }, illustration); return x && { k: cleSure(f.k), titre: x.titre, longue: x.longue, ...(x.sources && { sources: x.sources }) }; }).filter(Boolean);

// ---------- ce qu'un questionnaire contient ----------
export const media = (b) => MEDIAS.includes(b?.t);
export const blocsDe = (quiz) => [...(quiz?.questions || []).flatMap((q) => [...(q.fiche?.courte || []), ...(q.fiche?.longue || [])]), ...(quiz?.fiches || []).flatMap((f) => f.longue || [])];
export const mediasDe = (quiz) => blocsDe(quiz).filter(media);
export const avecFiches = (quiz) => blocsDe(quiz).some((b) => !vide(b));
// Pour garder une fiche : les blocs vides restent (on peut être en train de les écrire), les adresses fabriquées par le navigateur, non
export const blocNu = (b) => { if (!media(b)) return b.t === 'tableau' ? { t: b.t, lignes: b.lignes.map((l) => [...l]), entete: b.entete !== false } : b.t === 'portee' ? { ...nettoyerPortee(b), ...(b.legende && { legende: b.legende }) } : { t: b.t, texte: b.texte || '', ...(b.legende && { legende: b.legende }) }; const o = b.origine || b; return { t: b.t, k: b.k, image: o.image || null, video: o.video || null, ...(b.legende && { legende: b.legende }), ...(b.alt && { alt: b.alt }), ...credite(b), ...(b.t === 'schema' && { reperes: nettoyerReperes(b.reperes) }) }; };
export const ficheNue = (f) => (f && (f.titre?.trim() || f.courte?.length || f.longue?.length) ? { ...(f.titre?.trim() && { titre: f.titre }), courte: (f.courte || []).map(blocNu), longue: (f.longue || []).map(blocNu), ...(f.sources?.length && { sources: nettoyerSources(f.sources) }) } : null);
export const vide = (b) => (media(b) ? !b.image && !b.video : b.t === 'portee' ? !b.notes?.length : b.t === 'tableau' ? (b.entete !== false && b.lignes.length > 1 ? b.lignes.slice(1) : b.lignes).every((l) => l.every((c) => !c.trim())) : !b.texte?.trim());
export { porteeVierge };
export const plein = (l) => (l || []).filter((b) => !vide(b));

// ---------- l'écriture légère ----------
// **gras**, *italique*, ==surligné==, {rouge|mot}, m^2, H_2O, $formule$, [fɔnetik], et des listes qui commencent par « - » ou « 1. »
export const PHONETIQUE = /[\u0250-\u02AF\u02C8\u02CC\u02D0\u02D1\u0303\u0306\u030A\u031A\u0325\u0329\u032F\u0361\u203Fθβχðøœæɡŋ]/u;
const SUITE_API = /(?:[\p{Ll}\p{M}ˈˌːˑ.‿]*[\u0250-\u02AF\u02C8\u02CC\u02D0\u02D1\u0361][\p{Ll}\p{M}ˈˌːˑ.‿]*)+/uy;
const PUISSANCE = /\^(?:\{([^{}\n]{1,60})\}|\(([^()\n]{1,60})\)|([+\-−]?\d+[+\-−]?|[+\-−](?!\d)|(?:ers?|res?|ères?|es?|nds?|ndes?|os?|a)(?!\p{L})|\p{L}(?!\p{L})))/uy, INDICE = /_(?:\{([^{}\n]{1,60})\}|(\d+|\p{L}(?!\p{L})))/uy;
const PAIRES = [['**', 'gras'], ['==', 'marque'], ['*', 'italique']];
// Une ligne devient une suite de textes et de morceaux { g: genre, c: [suite] } ou { g: 'formule' | 'api', t }
export function enLigne(s, prof = 0) {
  const L = []; let i = 0, mot = ''; const vider = () => { if (mot) L.push(mot); mot = ''; }, mettre = (x, long) => { vider(); L.push(x); i += long; };
  while (i < s.length) {
    const c = s[i], r = s.slice(i); let m;
    if (c === '\\' && /[\\*=$^_{}|[\]/-]/.test(s[i + 1] || '')) { mot += s[i + 1]; i += 2; continue; }
    if (c === '$' && (m = /^\$(?=\S)([^$\n]*[^$\s])\$(?!\d)/.exec(r))) { mettre({ g: 'formule', t: m[1] }, m[0].length); continue; }
    if (prof < 6) {
      const paire = PAIRES.find(([p]) => r.startsWith(p)); if (paire) { const [p, g] = paire, a = i + p.length; let b = a; if (s[a] && !/\s/.test(s[a]) && !(p === '*' && s[a] === '*')) { do { b = s.indexOf(p, b + 1); } while (b > 0 && (/\s/.test(s[b - 1]) || (p === '*' && (s[b + 1] === '*' || s[b - 1] === '*')))); if (b > a) { while (p === '**' && s[b + 2] === '*') b++; mettre({ g, c: enLigne(s.slice(a, b), prof + 1) }, b + p.length - i); continue; } } mot += p; i += p.length; continue; }
      if (c === '{' && (m = /^\{(rouge|bleu|vert|violet|orange)\|/.exec(r))) { let n = 1, k = i + m[0].length; const a = k; for (; k < s.length && n; k++) { if (s[k] === '{') n++; if (s[k] === '}') n--; } if (!n) { mettre({ g: 'couleur', teinte: m[1], c: enLigne(s.slice(a, k - 1), prof + 1) }, k - i); continue; } }
    }
    if (i && (c === '^' || c === '_') && /[\p{L}\p{N})\]°'’]/u.test(s[i - 1])) { const E = c === '^' ? PUISSANCE : INDICE; E.lastIndex = i; if ((m = E.exec(s))) { mettre({ g: c === '^' ? 'haut' : 'bas', c: [(m[1] ?? m[2] ?? m[3]).replace(/-/g, '−')] }, m[0].length); continue; } }
    if ((m = /^\[([^[\]\n]{1,80})\]/.exec(r) || /^\/([^/\n\s](?:[^/\n]{0,78}[^/\n\s])?)\/(?![\p{L}\d])/u.exec(r)) && PHONETIQUE.test(m[1])) { mettre({ g: 'api', t: m[0] }, m[0].length); continue; }
    if (!i || !/[\p{L}\p{M}]/u.test(s[i - 1])) { SUITE_API.lastIndex = i; if ((m = SUITE_API.exec(s))) { mettre({ g: 'api', t: m[0] }, m[0].length); continue; } }
    mot += c; i++;
  }
  vider(); return L;
}
// Un texte devient des paragraphes et des listes : { p: [lignes] } ou { l: 'ul' | 'ol', debut, items: [ligne] }
export function enBlocs(texte) {
  const L = []; let p = null; for (const brut of String(texte ?? '').split('\n')) {
    const s = brut.trim(), m = /^(?:([-•–])\s+|(\d{1,3})[.)]\s+)(.+)$/.exec(s); if (!s) { p = null; continue; }
    if (m) { const l = m[1] ? 'ul' : 'ol'; if (p?.l !== l) L.push((p = { l, debut: m[2] ? +m[2] : 1, items: [] })); p.items.push(enLigne(m[3])); } else { if (!p?.p) L.push((p = { p: [] })); p.p.push(enLigne(s)); }
  } return L;
}

// ---------- lire à voix haute ----------
const direLigne = (l) => l.map((x) => (typeof x === 'string' ? x : x.g === 'formule' ? ` ${direFormule(x.t)} ` : x.g === 'api' ? '' : x.g === 'haut' ? ({ 2: ' au carré', 3: ' au cube' }[x.c[0]] || (/^\p{L}+$/u.test(x.c[0]) ? x.c[0] : ` exposant ${x.c[0]}`)) : direLigne(x.c))).join('').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim(); // la phonétique ne se prononce pas : la voix dirait n'importe quoi
const phrase = (t) => (t && !/[.!?…:;]$/.test(t) ? `${t}.` : t);
export function dit(b) {
  if (media(b)) return [phrase(direLigne(enLigne(b.legende || ''))), ...(b.reperes || []).map((r, i) => r.t && `${i + 1}, ${phrase(direLigne(enLigne(r.t)))}`)].filter(Boolean).join(' '); if (b.t === 'portee') return phrase(direLigne(enLigne(b.legende || ''))); if (b.t === 'formule') return phrase(direFormule(b.texte)) + (b.legende ? ` ${phrase(direLigne(enLigne(b.legende)))}` : ''); if (b.t === 'tableau') return b.lignes.slice(b.entete === false ? 0 : 1).map((l) => phrase(l.map((c) => direLigne(enLigne(c))).filter(Boolean).join(', '))).join(' ');
  return (b.t === 'retenir' ? 'À retenir. ' : '') + enBlocs(b.texte).flatMap((x) => (x.p ? [x.p.map(direLigne).join(' ')] : x.items.map(direLigne))).map(phrase).join(' ');
}
export const direBlocs = (l) => plein(l).map(dit);

// ---------- le temps de lire ----------
// Une classe lit à peu près quinze signes par seconde sur un écran ; une formule, un tableau ou une image demandent un temps d'arrêt
export function dureeLecture(l) { let s = 3; for (const b of plein(l)) s += b.t === 'video' || b.t === 'son' ? Math.min(90, b.video.fin ? b.video.fin - (b.video.debut || 0) + 3 : 25) : b.t === 'image' ? 4 : b.t === 'schema' ? 5 + dit(b).length / 15 : b.t === 'portee' ? 4 + Math.min(40, dureePortee(nettoyerPortee(b))) + dit(b).length / 15 : b.t === 'formule' ? 5 : dit(b).length / 15 + (b.t === 'tableau' ? 2 : 0.4); return Math.min(120, Math.max(7, s)); }

// ---------- la place ----------
// Le surplus d'une fiche courte passe dans la longue : « n » blocs entiers, ou la fin du dernier texte quand il est seul à déborder
export function couperTexte(texte) { const l = texte.split('\n').filter((x) => x.trim()); if (l.length > 1) return [l.slice(0, -1).join('\n'), l.at(-1)]; const p = texte.match(/[^.!?…]+[.!?…]+\s*|[^.!?…]+$/g) || []; return p.length > 1 ? [p.slice(0, -1).join('').trim(), p.at(-1).trim()] : null; }
