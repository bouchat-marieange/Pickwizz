// Les règles du jeu, sans écran ni réseau : phases, réponses, points, classement.
// Le grand écran est seul maître ; un GSM ne reçoit jamais la bonne réponse avant la fin du chrono.
import { identite, tempsVerdict, lectureInfo } from './identite.js';
import { valider, simple, hasard, PERSONNAGES, EMPLACEMENTS } from './avatar/catalogue.js';
import { TENUES_LIEU } from './packs/tenues-lieu.js';
import { MOODS, SUPERS } from './moods.js';
import { estSobre, PACKS_SOBRES } from './style.js';
import { DE_BASE, TOUS, pack, famille, membres, detaillable } from './packs/charger.js';
import { nettoyerFiche, nettoyerLibres, dureeLecture, plein } from './fiches/modele.js';

export const REPONSES = [
  // Une dalle est blanc cassé, avec un texte noir. c : son contour, sa lettre et sa couleur sur la piste ; o : la tranche, plus foncée
  { l: 'A', nom: 'jaune', c: '#FFC400', o: '#B98600' },
  { l: 'B', nom: 'bleu', c: '#1E63E9', o: '#123F9C' },
  { l: 'C', nom: 'rouge', c: '#E32636', o: '#941320' },
  { l: 'D', nom: 'vert', c: '#14994A', o: '#0B6230' },
];
export const MAX_JOUEURS = 100;
export const EMOTES = ['tic', 'bis', 'salut'], REPOS_MOOD = 5700; // six secondes sur le GSM, un souffle de moins ici pour les messages un peu en avance ; millisecondes entre deux moods d'une même personne : la machine du grand écran respire
export const TYPES = {
  quiz: 'Choisis une réponse', multi: 'Coche toutes les bonnes réponses', ordre: 'Remets dans l’ordre', sondage: 'Donne ton avis, sans points',
};
const COMPTEURS = { rates: 0, eclairs: 0, premiers: 0, regne: 0, rebond: false }; // pour les défis des super moods
const GRACE = 600; // une réponse partie à temps mais arrivée un poil tard compte encore
export const LETTRES = 'BCDFGHJKLMNPQRSTVWXZ';
export const nouveauCode = (r = Math.random) => Array.from({ length: 5 }, () => LETTRES[Math.floor(r() * LETTRES.length)]).join('');

// ---------- questionnaires ----------
// ---------- illustrations ----------
// Une vidéo est un fichier, une adresse directe ou un lien YouTube ; on peut n'en garder qu'un morceau (« debut » et « fin », en secondes ou en 1:23).
export const youtube = (u) => /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(String(u).trim())?.[1] || null;
export const estSon = (u) => /^data:audio\/|^[^?#]+\.(mp3|ogg|oga|opus|m4a|wav|flac)(?:[?#]|$)/i.test(u); // un extrait à écouter se règle comme une vidéo, sans image
export const estVideo = (u) => /^data:video\/|^[^?#]+\.(mp4|m4v|webm|mov|ogv)(?:[?#]|$)/i.test(u) || estSon(u) || !!youtube(u);
export function secondes(t) { if (typeof t === 'string' && /^\d+(:\d{1,2}){0,2}$/.test(t.trim())) t = t.trim().split(':').reduce((a, x) => a * 60 + +x, 0); return Number.isFinite(t) && t > 0 ? t : 0; }
// Des caches sur une image, en pour cent de sa largeur et de sa hauteur : [gauche, haut, largeur, hauteur]. Ils tombent avec la réponse.
export const caches = (l) => (Array.isArray(l) ? l : []).slice(0, 12).map((c) => (Array.isArray(c) ? c.slice(0, 4).map(Number) : [])).filter((c) => c.length === 4 && c.every((n) => Number.isFinite(n) && n >= -5 && n <= 110) && c[2] > 0 && c[3] > 0);
function illustration(x) {
  const v = x.video ?? (typeof x.image === 'string' && estVideo(x.image) ? x.image : null), src = typeof v === 'string' ? v : v?.src;
  if (typeof src !== 'string' || !src) return { image: typeof x.image === 'string' && x.image ? x.image : null, video: null, ...(x.image && caches(x.caches).length && { caches: caches(x.caches) }) };
  const debut = secondes(v.debut), fin = secondes(v.fin); return { image: null, video: { src, debut, fin: fin > debut ? fin : 0, ...((v.son === true || estSon(src)) && { son: true }), ...(v.rideau === true && { rideau: true }), ...(v.muet === true && { muet: true }) } }; // rideau : le titre d'une vidéo YouTube donnerait la réponse ; muet : c'est le son qui la donnerait
}

// ---------- personnages au choix, personnages à gagner ----------
// packs : ceux que les GSM chargent et proposent. parmi : pour un pack pris en partie, les personnages gardés. verrous : ce qui se gagne en jouant (un personnage, ou un accessoire écrit « tete:couronne »).
export const PACKS_DEPART = [...DE_BASE, 'humain'];
// Dans ces lieux, on ne croise que des humains : les packs du lieu, puis ceux du quiz qui ne comptent aucun animal ni monstre
export const DU_LIEU = { cinema: [], bibliotheque: ['ecrivains', 'lettres'] };
const GENS = ['genies', 'ecrivains', 'lettres', 'stars80', 'humain'];
// Un lieu sobre se joue avec des pions : ceux que le quiz a déjà choisis, sinon les cinq collections
export const packsDuLieu = (packs, lieu) => (estSobre(lieu) ? ((l) => (l.length ? l : [...PACKS_SOBRES]))(packs.filter((k) => PACKS_SOBRES.includes(k))) : Object.hasOwn(DU_LIEU, lieu ?? '') ? [...new Set([...DU_LIEU[lieu], ...packs.filter((k) => GENS.includes(k)), 'humain'])] : packs.some((k) => PACKS_SOBRES.includes(k)) ? ((l) => (l.length ? l : [...PACKS_DEPART]))(packs.filter((k) => !PACKS_SOBRES.includes(k))) : packs); // et les pions ne sortent pas du corporate
export const QUAND = { defi: 'À chaque question', manche: 'Au podium', deux: 'Les deux' };
export const GAGNANTS = { meilleur: 'La meilleure réponse', trois: 'Les trois meilleures', justes: 'Toutes les bonnes réponses' };
const estAccessoire = (x) => /^[a-z]+:[a-z0-9]+$/i.test(x) && EMPLACEMENTS.some((e) => x.startsWith(`${e.id}:`));
export function choixPacks(q) {
  const texte = (l) => [...new Set((Array.isArray(l) ? l : []).filter((x) => typeof x === 'string'))], packs = texte(q?.packs).filter((k) => TOUS.includes(k)); if (!packs.length) packs.push(...PACKS_DEPART);
  const parmi = {}; for (const k of packs) if (detaillable(k) && Array.isArray(q?.parmi?.[k])) { const l = membres(q, k); if (l.length && l.length < pack(k).ids.length) parmi[k] = l; }
  const ids = packs.flatMap((k) => membres({ parmi }, k)); let verrous = texte(q?.verrous).filter((x) => ids.includes(x) || estAccessoire(x)); if (ids.every((p) => verrous.includes(p))) verrous = verrous.filter((x) => !membres({ parmi }, packs[0]).includes(x)); // il reste toujours quelqu'un à jouer
  return { packs, parmi, verrous, deblocage: Object.hasOwn(QUAND, q?.deblocage) ? q.deblocage : 'deux', gagnants: Object.hasOwn(GAGNANTS, q?.gagnants) ? q.gagnants : 'meilleur' };
}

const ligne = (t, n) => (typeof t === 'string' ? t.replace(/\s+/g, ' ').trim().slice(0, n) : ''); // info : l'anecdote dite après la réponse ; credit : l'auteur et la licence de l'illustration
export function verifierQuiz(q) {
  const erreurs = [], questions = [];
  if (!q || typeof q !== 'object' || !Array.isArray(q.questions)) return { erreurs: ['Ce fichier ne contient pas de liste « questions ».'], quiz: null };
  q.questions.forEach((x, i) => {
    const ou = `Question ${i + 1} : `, lus = (Array.isArray(x.choix) ? x.choix : []).map((c) => String(c ?? '').trim()), places = lus.flatMap((c, k) => (c ? [k] : [])).slice(0, 4), choix = places.map((k) => lus[k]), type = Object.hasOwn(TYPES, x.type) ? x.type : 'quiz';
    if (!String(x.texte || '').trim()) erreurs.push(`${ou}il manque le texte.`);
    if (choix.length < 2) erreurs.push(`${ou}il faut au moins deux réponses.`);
    const bonnes = type === 'ordre' ? choix.map((_, k) => k) : places.flatMap((k, n) => (Array.isArray(x.bonnes) && x.bonnes.includes(k) ? [n] : [])); // une dalle laissée vide ne décale pas les bonnes réponses
    if (['quiz', 'multi'].includes(type) && !bonnes.length) erreurs.push(`${ou}aucune bonne réponse n’est indiquée.`);
    questions.push({ type, texte: String(x.texte || '').trim(), choix, bonnes: type === 'sondage' ? [] : bonnes, duree: Math.min(900, Math.max(5, Math.round(+x.duree) || 20)), x: type === 'sondage' ? 0 : [0, 1, 2].includes(x.x) ? x.x : 1, ...illustration(x), info: ligne(x.info, 300), credit: ligne(x.credit, 200), ...(/^[a-z0-9]{4,12}$/.test(x.k) && { k: x.k }) }); const fiche = nettoyerFiche(x.fiche, illustration); if (fiche) questions.at(-1).fiche = fiche;
  });
  if (!questions.length) erreurs.push('Ce questionnaire est vide.'); const fiches = nettoyerLibres(q.fiches, illustration);
  return { erreurs, quiz: erreurs.length ? null : { id: String(q.id || 'perso'), titre: String(q.titre || 'Mon questionnaire').slice(0, 80), sujet: String(q.sujet || '').slice(0, 140), decor: typeof q.decor === 'string' ? q.decor : null, ...(typeof q.musique === 'string' && /^[^\s<>"]{1,400}$/.test(q.musique) && { musique: q.musique }), ...(q.mien === true && { mien: true }), ...identite(q), ...choixPacks(q), questions, ...(fiches.length && { fiches }) } };
}
export function melanger(l, r = Math.random) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const vraiFaux = (q) => q.choix.length === 2 && q.choix.every((c) => /^(vrai|faux|oui|non)$/i.test(c));
// L'ordre d'affichage : mélangé, sauf pour vrai/faux. Un « remets dans l'ordre » n'apparaît jamais déjà résolu.
export function ordreAffiche(q, melange = true, r = Math.random) {
  const n = q.choix.map((_, i) => i); if (q.type !== 'ordre' && (!melange || vraiFaux(q) || q.type === 'sondage')) return n;
  let o = melanger(n, r); if (q.type === 'ordre' && o.every((v, i) => v === i)) o = [...o.slice(1), o[0]]; return o;
}

// ---------- points ----------
// part : 0 (raté) à 1 (parfait). Une réponse immédiate vaut 1000, une réponse à la dernière seconde 500.
export function juste(q, rep) {
  if (q.type === 'sondage') return null; if (!Array.isArray(rep) || !rep.length) return 0;
  if (q.type === 'quiz') return q.bonnes.includes(rep[0]) ? 1 : 0;
  if (q.type === 'multi') { const bon = rep.filter((r) => q.bonnes.includes(r)).length; return Math.max(0, bon - (rep.length - bon)) / q.bonnes.length; }
  const places = rep.filter((r, i) => r === i).length; return places === q.choix.length ? 1 : (places / q.choix.length) * 0.5;
}
export const vitesse = (delai, duree) => 1 - Math.min(1, Math.max(0, delai) / (duree * 1000)) / 2;
export function points(q, rep, delai, duree = q.duree) { const p = juste(q, rep); return p ? Math.round(1000 * p * vitesse(delai, duree)) * q.x : 0; }
export const bonusSerie = (serie) => (serie < 2 ? 0 : Math.min(500, (serie - 1) * 100));

// ---------- pseudos ----------
export function pseudo(t) { return String(t ?? '').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 15).trim(); }

export class Partie {
  constructor({ quiz, code = nouveauCode(), reglages = {}, horloge = () => Date.now(), hasard = Math.random } = {}) {
    this.quiz = quiz.packs ? quiz : Object.assign(quiz, choixPacks(quiz)); this.sortis = new Set(); this.surGain = null; this.code = code; this.t = horloge; this.r = hasard; this.joueurs = new Map(); this.exclus = new Set();
    this.reglages = { melange: true, vitesse: true, temps: 1, auto: false, verrou: false, moods: 'hors', fiches: 'toujours', ...reglages };
    this.phase = 'salon'; this.i = -1; this.ordre = []; this.depart = 0; this.fin = 0; this.pause = null; this.gel = null; this.extrait = false; this.surChange = null; this.surJoueur = null; this.historique = [];
  }
  get q() { return this.quiz.questions[this.i]; }
  get duree() { return this.q ? Math.round(this.q.duree * this.reglages.temps) : 0; }
  get derniere() { return this.i >= this.quiz.questions.length - 1; }
  // La fiche à montrer après le verdict : toujours, ou seulement si quelqu'un s'est trompé ou n'a pas répondu, ou jamais
  get fiche() { const f = this.q?.fiche, m = this.reglages.fiches; if (!plein(f?.courte).length || m === 'jamais') return null; return m !== 'erreur' || (this.q.type !== 'sondage' && this.presents.some((j) => (j.part ?? 0) < 1)) ? f : null; }
  get presents() { return [...this.joueurs.values()].filter((j) => j.present); }
  get nRepondu() { return this.presents.filter((j) => j.rep).length; }
  // Moods : toujours, seulement hors des questions, ou jamais (au choix de l'enseignant·e)
  get moodsOuverts() { const m = this.reglages.moods; return m !== 'jamais' && !(m === 'hors' && this.phase === 'question'); }
  mood(pid, q) {
    const j = this.joueurs.get(pid), t = this.t(); if (!j || !this.moodsOuverts || !(Object.hasOwn(MOODS, q) || this.aSuper(j, q)) || ['intro', 'fiche'].includes(this.phase) || (this.phase === 'question' && !j.rep) || this.gel || t - (j.mood ?? -1e9) < REPOS_MOOD) return false; // pendant une question, on répond d'abord
    j.mood = t; return true;
  }
  // Les petits gestes partagent la même pause que les moods
  souffle(pid) { const j = this.joueurs.get(pid), t = this.t(); if (!j || this.gel || t - (j.mood ?? -1e9) < REPOS_MOOD) return false; j.mood = t; return true; }
  // Un super mood se gagne : le défi vient d'être relevé, ou il l'avait été lors d'une autre partie
  get supers() { return this.reglages.supers !== false && !estSobre(this.lieu); } // pas de cabrioles dans une salle de réunion
  aSuper(j, q) { return this.supers && Object.hasOwn(SUPERS, q) && j.acquis.has(`mood:${q}`); }
  fort(pid) { const j = this.joueurs.get(pid); return !!j && j.score > 0 && (j.rang === 1 || (this.phase === 'resultat' && j.part === 1)); } // la masse du barbare n'obéit qu'à qui vient de gagner
  defier(fin = false) {
    if (!this.supers) return; const L = [...this.joueurs.values()], c = { q: this.q, fin, n: L.length, duree: this.duree * 1000, justes: L.filter((j) => j.part === 1).sort((a, b) => a.delai - b.delai) };
    // Une seule récompense par question : les autres défis réussis attendent leur tour, et tout ce qui reste tombe à la fin
    for (const j of L) {
      if (!fin && !j.rep) continue; for (const [id, s] of Object.entries(SUPERS)) if (!j.acquis.has(`mood:${id}`) && !j.promis.includes(id) && s.defi.si(j, c)) j.promis.push(id);
      for (const id of j.promis.splice(0, fin ? 99 : 1)) { j.acquis.add(`mood:${id}`); j.gagne.push(`mood:${id}`); this.surSuper?.(j, id); }
    }
  }
  // « pause » : le chrono attend (extrait, lecture à voix haute). « gel » : tout le jeu est arrêté par le bouton pause.
  fige() { return this.pause ?? this.gel ?? this.t(); }
  reste() { return this.phase === 'question' ? Math.max(0, (this.fin - this.fige()) / 1000) : 0; }
  aller(phase) { if (['salon', 'intro', 'classement'].includes(phase)) this.changerTenues(); this.phase = phase; this.quand = this.t(); this.surChange?.(phase); }

  // ---------- joueurs ----------
  // Les personnages de cette partie dont le pack est bien chargé, et ce que cette personne a le droit de porter
  get persos() { return this.quiz.packs.flatMap((k) => membres(this.quiz, k)).filter((p) => Object.hasOwn(PERSONNAGES, p)); }
  ouvert(j, x) { return !this.quiz.verrous.includes(x) || !!j?.acquis?.has(x); }
  permis(f, j) {
    const l = this.persos.filter((p) => this.ouvert(j, p)); let r = valider(f); if (f?.p !== r.p || !l.includes(r.p)) { const p = l[Math.floor(this.r() * l.length)]; r = !p ? r : f?.de ? hasard(p, (x) => this.ouvert(j, x), TENUES_LIEU[this.lieu]) : simple(p); } // « de » : les robots lancent le dé, une vraie personne part sans accessoire
    for (const { id } of EMPLACEMENTS) if (r[id] && !this.ouvert(j, `${id}:${r[id]}`)) r = { ...r, [id]: '' }; return r;
  }
  offre() { const { packs, parmi, verrous, deblocage, gagnants } = this.quiz; return { packs, parmi, verrous, deblocage, gagnants }; }
  // Hors du salon, une nouvelle tenue attend la fin du verdict : on ne se change pas au milieu d'une chute
  tenue(pid, avatar) { const j = this.joueurs.get(pid); if (!j) return false; j.tenue = this.permis(avatar, j); if (['salon', 'classement'].includes(this.phase)) this.changerTenues(); return true; }
  changerTenues() { for (const j of this.joueurs.values()) if (j.tenue) { j.avatar = j.tenue; j.tenue = null; this.surJoueur?.('change', j); } }
  // Les réglages ont changé en cours de route : chacun garde son personnage s'il est encore permis
  reviser() { for (const j of this.joueurs.values()) { const f = this.permis(j.avatar, j); if (JSON.stringify(f) !== JSON.stringify(j.avatar)) j.tenue = f; } if (['salon', 'classement'].includes(this.phase)) this.changerTenues(); }
  // Un verrou s'ouvre, tiré au sort : d'abord ce que personne n'a encore gagné aujourd'hui. « tout » donne la famille entière.
  debloquer(j, tout = false) {
    const ici = this.persos, l = melanger(this.quiz.verrous.filter((x) => !j.acquis.has(x) && (x.includes(':') || ici.includes(x))), this.r).sort((a, b) => this.sortis.has(a) - this.sortis.has(b)); let gains = l.slice(0, 1);
    if (tout) { const p = l.find((x) => !x.includes(':')); if (p) gains = [p, ...l.filter((x) => x !== p && famille(x) === famille(p))]; }
    for (const x of gains) { j.acquis.add(x); this.sortis.add(x); j.gagne.push(x); } if (gains.length) this.surGain?.(j, gains); return gains;
  }
  recompenser() {
    if (!this.quiz.verrous.length || this.quiz.deblocage === 'manche' || this.q.type === 'sondage') return;
    const l = [...this.joueurs.values()].filter((j) => j.part === 1).sort((a, b) => b.gain - a.gain || a.delai - b.delai); l.slice(0, { meilleur: 1, trois: 3, justes: l.length }[this.quiz.gagnants]).forEach((j) => this.debloquer(j));
  }
  finir() {
    for (const j of this.joueurs.values()) j.gagne = []; if (this.quiz.verrous.length && this.quiz.deblocage !== 'defi') this.classement().filter((j) => j.score > 0).slice(0, 3).forEach((j, i) => this.debloquer(j, i === 0)); this.defier(true); this.aller('podium');
  }
  rejoindre(pid, nom, avatar, acquis) {
    if (this.exclus.has(pid)) return { erreur: 'exclu' };
    const j0 = this.joueurs.get(pid); if (!j0 && this.reglages.verrou) return { erreur: 'verrou' };
    if (!j0 && this.joueurs.size >= MAX_JOUEURS) return { erreur: 'plein' };
    let n = pseudo(nom) || j0?.nom || 'Anonyme'; const pris = (x) => [...this.joueurs.values()].some((j) => j.pid !== pid && j.nom.toLocaleLowerCase('fr') === x.toLocaleLowerCase('fr'));
    if (pris(n)) { let k = 2; const base = n.slice(0, 12).trim(); while (pris(`${base} ${k}`)) k++; n = `${base} ${k}`; }
    const j = j0 || { pid, score: 0, serie: 0, meilleure: 0, rep: null, envoi: 0, delai: 0, gain: 0, bonus: 0, part: null, rang: null, avant: null, bonnes: 0, acquis: new Set(), gagne: [], tenue: null, promis: [], ...COMPTEURS };
    if (Array.isArray(acquis)) acquis.slice(0, 400).forEach((x) => typeof x === 'string' && x.length < 40 && j.acquis.add(x)); // ce que ce GSM a gagné lors d'autres parties
    const f = this.permis(avatar, j); if (j0 && !['salon', 'classement'].includes(this.phase)) { if (JSON.stringify(f) !== JSON.stringify(j.avatar)) j.tenue = f; } else Object.assign(j, { avatar: f, tenue: null }); Object.assign(j, { nom: n, present: true }); this.joueurs.set(pid, j); this.surJoueur?.(j0 ? 'change' : 'arrive', j); return { j };
  }
  presence(pid, oui) { const j = this.joueurs.get(pid); if (!j || j.present === oui) return; j.present = oui; if (!oui && this.phase === 'salon') { this.joueurs.delete(pid); this.surJoueur?.('part', j); return; } this.surJoueur?.(oui ? 'revient' : 'absent', j); this.verifierTous(); }
  exclure(pid) { const j = this.joueurs.get(pid); if (!j) return; this.exclus.add(pid); this.joueurs.delete(pid); this.surJoueur?.('part', j); this.verifierTous(); }
  classement() { return [...this.joueurs.values()].sort((a, b) => b.score - a.score || b.bonnes - a.bonnes || a.nom.localeCompare(b.nom, 'fr')); }

  // ---------- déroulé ----------
  lancer() { if (this.phase !== 'salon' || !this.joueurs.size) return false; this.question(0); return true; }
  question(i) {
    this.i = i; this.ordre = ordreAffiche(this.q, this.reglages.melange, this.r); this.pause = null; this.extrait = this.lu = false;
    for (const j of this.joueurs.values()) Object.assign(j, { rep: null, envoi: 0, delai: 0, gain: 0, bonus: 0, part: null, gagne: [] });
    // Le temps de lire, un peu plus quand il y a une image à regarder. Un extrait vidéo part tout de suite : on lit la question pendant qu'il joue.
    this.lecture = this.q.video ? 0 : Math.min(8, 2.6 + this.q.texte.length * 0.035 + (this.q.image ? 1 : 0)); this.aller('intro');
  }
  ouvrir() { if (this.phase !== 'intro') return; this.depart = this.t(); this.fin = this.depart + this.duree * 1000; this.extrait = !!this.q.video; if (this.extrait) this.pause = this.depart; this.aller('question'); }
  // Pendant un extrait vidéo, le chrono attend : personne ne perd de temps à regarder
  finExtrait() { if (!this.extrait) return; this.extrait = false; this.reprendre(); this.surChange?.('extrait'); }
  // La voix lit les réponses : le chrono attend, comme pour un extrait. « lu » le dit aux GSM.
  lire(oui) { if (this.phase !== 'question' || this.extrait || !!this.lu === oui) return; this.lu = oui; if (oui) { this.pause ??= this.t(); this.tousPrets = 0; } else this.reprendre(); this.surChange?.('pause'); }
  revoir() { if (this.phase !== 'question' || !this.q.video || this.extrait) return; this.extrait = true; this.pause ??= this.t(); this.tousPrets = 0; this.surChange?.('extrait'); }
  reprendre() { if (!this.pause) return; const d = (this.gel ?? this.t()) - this.pause; this.fin += d; this.depart += d; this.pause = null; this.verifierTous(); }
  // Les positions affichées deviennent des numéros de réponse d'origine
  traduire(rep) { if (!Array.isArray(rep)) return null; const r = [...new Set(rep.filter((x) => Number.isInteger(x) && x >= 0 && x < this.ordre.length).map((x) => this.ordre[x]))]; return r.length ? r : null; }
  // n : le numéro d'envoi du GSM. Une réponse se change tant que tout le monde n'a pas répondu et qu'il reste du temps ; un message en retard, au numéro plus petit, ne défait rien.
  repondre(pid, rep, n = 0) {
    const j = this.joueurs.get(pid); if (!j || this.phase !== 'question' || this.pause || this.gel) return false; n = Number.isInteger(n) ? n : 0; if (j.rep && (n <= j.envoi || this.tousPrets)) return false;
    const t = this.t(); if (t > this.fin + GRACE) return false;
    let r = this.traduire(rep); if (!r) return false; if (['quiz', 'sondage'].includes(this.q.type)) r = r.slice(0, 1); if (this.q.type === 'ordre' && r.length !== this.q.choix.length) return false;
    const neuve = !j.rep, pareil = !neuve && r.length === j.rep.length && r.every((k, i) => (this.q.type === 'ordre' ? k === j.rep[i] : j.rep.includes(k))); j.envoi = n; if (pareil) return true; // la même réponse renvoyée garde son temps
    j.rep = r; j.delai = Math.min(this.duree * 1000, t - this.depart); this.surJoueur?.(neuve ? 'repond' : 'corrige', j); if (neuve) this.verifierTous(); return true;
  }
  verifierTous() { if (this.phase === 'question' && !this.pause && !this.gel && this.presents.length && this.presents.every((j) => j.rep)) this.tousPrets = this.t() + 900; else this.tousPrets = 0; }
  // Le bouton pause : à tout moment après le salon. À la reprise, chaque horloge repart exactement où elle en était.
  pauser() { if (this.phase === 'salon') return; if (this.gel) { this.degeler(); return this.surChange?.('reprise'); } this.gel = this.t(); this.surChange?.('gel'); }
  degeler() { if (!this.gel) return; const d = this.t() - this.gel; this.quand += d; this.depart += d; this.fin += d; if (this.pause) this.pause += d; if (this.lisible) this.lisible += d; this.gel = null; this.verifierTous(); }
  ajouter(s) { if (this.phase !== 'question') return; this.fin = Math.max(this.fige() + 1000, this.fin + s * 1000); this.surChange?.('temps'); }
  resultat() {
    if (this.phase !== 'question') return; const q = this.q, avant = this.classement(); avant.forEach((j, i) => { j.avant = this.i ? i + 1 : null; }); this.pause = null; this.extrait = false; this.tousPrets = 0; this.lisible = null;
    for (const j of this.joueurs.values()) {
      j.part = q.type === 'sondage' ? null : juste(q, j.rep); if (j.part === null) continue;
      j.rebond = j.part === 1 && j.rates > 0; j.rates = j.part === 1 ? 0 : j.rep ? j.rates + 1 : j.rates; if (j.part === 1 && j.delai < 4000) j.eclairs++;
      if (j.part === 1) { j.serie++; j.bonnes++; } else j.serie = 0; j.meilleure = Math.max(j.meilleure, j.serie);
      j.bonus = q.x && j.part === 1 ? bonusSerie(j.serie) : 0; j.gain = points(q, j.rep, this.reglages.vitesse ? j.delai : 0, this.duree) + j.bonus; j.score += j.gain;
    }
    this.classement().forEach((j, i) => { j.rang = i + 1; j.regne = !i && j.score > 0 ? j.regne + 1 : 0; });
    const vif = [...this.joueurs.values()].filter((j) => j.part === 1).sort((a, b) => a.delai - b.delai)[0]; if (vif) vif.premiers++;
    const n = q.choix.map((_, k) => [...this.joueurs.values()].filter((j) => (q.type === 'ordre' ? false : j.rep?.includes(k))).length);
    this.historique.push({ i: this.i, compte: n, justes: [...this.joueurs.values()].filter((j) => j.part === 1).length, repondu: [...this.joueurs.values()].filter((j) => j.rep).length, reponses: [...this.joueurs.values()].map((j) => ({ pid: j.pid, rep: j.rep, part: j.part, gain: j.gain, delai: j.delai })) });
    this.recompenser(); this.defier(); this.compte = n; this.aller('resultat');
  }
  // Sur un ordinateur lent, le verdict se joue au ralenti : le grand écran dit quand l'info est vraiment affichée (« lisible »), et le temps de lecture part de là. En attendant, on patiente, une demi-minute au plus.
  attendreInfo() { this.lisible = false; }
  infoLisible() { if (this.phase === 'resultat') this.lisible = this.fige(); }
  finVerdict() { const q = this.q; return !q.info || this.lisible === null ? this.quand + tempsVerdict(q) * 1000 : this.lisible === false ? this.quand + 30000 + lectureInfo(q) * 1000 : this.lisible + lectureInfo(q) * 1000; }
  // Le bouton « suite » : un seul geste pour faire avancer la partie
  suite() {
    if (this.gel) { if (this.phase === 'podium') return this.pauser(); this.degeler(); }
    if (this.phase === 'salon') return this.lancer(); if (this.phase === 'intro') return this.ouvrir(); if (this.phase === 'question') return this.extrait ? this.finExtrait() : this.resultat();
    if (this.phase === 'resultat' && this.fiche) return this.montrerFiche();
    if (this.phase === 'resultat' || this.phase === 'fiche') { if (this.derniere) return this.finir(); return this.q.type === 'sondage' || !this.q.x ? this.question(this.i + 1) : this.aller('classement'); }
    if (this.phase === 'classement') return this.question(this.i + 1);
  }
  // La fiche s'intercale entre le verdict et le classement ; depuis le classement, on peut y revenir
  montrerFiche() { if (!['resultat', 'classement'].includes(this.phase) || !plein(this.q?.fiche?.courte).length) return false; this.tempsFiche = dureeLecture(this.q.fiche.courte); this.aller('fiche'); return true; }
  tic() {
    if (this.gel) return; const t = this.t();
    if (this.phase === 'intro' && t - this.quand > this.lecture * 1000) return this.ouvrir();
    if (this.phase === 'question' && !this.pause && (t > this.fin + (this.presents.every((j) => j.rep) ? 0 : 250) || (this.tousPrets && t > this.tousPrets))) return this.resultat();
    if (this.reglages.auto && ((this.phase === 'resultat' && t > this.finVerdict()) || (this.phase === 'fiche' && t - this.quand > this.tempsFiche * 1000) || (this.phase === 'classement' && t - this.quand > 6000))) this.suite();
  }
  recommencer(quiz = this.quiz) { this.quiz = quiz.packs ? quiz : Object.assign(quiz, choixPacks(quiz)); this.i = -1; this.gel = null; this.historique = []; for (const [pid, j] of this.joueurs) { if (!j.present) { this.joueurs.delete(pid); this.surJoueur?.('part', j); continue; } Object.assign(j, { score: 0, serie: 0, meilleure: 0, rep: null, gain: 0, bonus: 0, part: null, rang: null, avant: null, bonnes: 0, gagne: [], ...COMPTEURS }); } this.sortis.clear(); this.reviser(); this.aller('salon'); }

  // ---------- ce que chaque GSM a le droit de savoir ----------
  vue(pid) {
    const j = this.joueurs.get(pid); if (!j) return { phase: this.exclus.has(pid) ? 'exclu' : 'dehors', titre: this.quiz.titre };
    const v = { phase: this.phase, nom: j.nom, avatar: j.tenue || j.avatar, score: j.score, ...(j.gagne.length && { gagne: j.gagne }), titre: this.quiz.titre, i: this.i, n: this.quiz.questions.length, moods: this.moodsOuverts, gel: !!this.gel, supers: this.supers, fort: this.fort(pid) };
    if (this.phase === 'salon') return v; const q = this.q;
    const ill = q.image ? 'image' : q.video ? (q.video.son ? 'son' : 'video') : ''; if (this.phase === 'intro') return { ...v, texte: q.texte, type: q.type, x: q.x, ill };
    if (this.phase === 'question') return { ...v, texte: q.texte, type: q.type, x: q.x, choix: this.ordre.map((k) => q.choix[k]), reste: this.reste(), duree: this.duree, pause: !!(this.pause || this.gel), extrait: this.extrait, son: !!q.video?.son, ill, lu: !!this.lu, repondu: j.rep ? j.rep.map((k) => this.ordre.indexOf(k)) : null, envoi: j.envoi || 0 };
    if (this.phase === 'resultat') return { ...v, type: q.type, part: j.part, gain: j.gain, bonus: j.bonus, serie: j.serie, rang: j.rang, sur: this.joueurs.size, repondu: !!j.rep, bonnes: q.type === 'ordre' ? q.choix : q.bonnes.map((k) => q.choix[k]), devant: this.devant(j) };
    if (this.phase === 'fiche') return v; // la fiche se lit sur le grand écran
    if (this.phase === 'classement') return { ...v, rang: j.rang, avant: j.avant, sur: this.joueurs.size, devant: this.devant(j), table: this.table(j, 5) };
    return { ...v, rang: j.rang, sur: this.joueurs.size, table: this.table(j, 3), bonnesN: j.bonnes, notees: this.quiz.questions.filter((x) => x.type !== 'sondage').length, meilleure: j.meilleure };
  }
  // Les premiers, et soi-même : le classement de qui joue sans voir le grand écran
  table(j, n) { const l = this.classement(), x = (k) => ({ rang: k.rang, nom: k.nom, score: k.score, ...(k === j && { moi: true }) }); return [...l.slice(0, n), ...(l.indexOf(j) >= n ? [j] : [])].map(x); }
  devant(j) { const l = this.classement(), k = l.indexOf(j); return k > 0 ? { nom: l[k - 1].nom, ecart: l[k - 1].score - j.score } : null; }

  // ---------- après la partie, pour l'enseignant·e ----------
  csv() {
    const l = this.classement(), p = (x) => `"${String(x).replace(/^([=+\-@\t])/, "'$1").replace(/"/g, '""')}"`, r = [];
    r.push(['Rang', 'Pseudo', 'Points', 'Bonnes réponses', ...this.historique.map((h) => `Q${h.i + 1}`)]);
    l.forEach((j, k) => r.push([k + 1, j.nom, j.score, j.bonnes, ...this.historique.map((h) => { const x = h.reponses.find((y) => y.pid === j.pid); if (!x?.rep) return 'pas de réponse'; if (x.part === null) return this.quiz.questions[h.i].choix[x.rep[0]]; return x.part === 1 ? 'juste' : x.part > 0 ? 'en partie' : 'faux'; })]));
    r.push([], ['Question', 'Texte', 'Réponses justes', 'Réponses reçues']); this.historique.forEach((h) => r.push([h.i + 1, this.quiz.questions[h.i].texte, this.quiz.questions[h.i].type === 'sondage' ? 'sondage' : h.justes, h.repondu]));
    return '\uFEFF' + r.map((x) => x.map(p).join(';')).join('\r\n');
  }
}
