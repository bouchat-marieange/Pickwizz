// Les règles du jeu, sans écran ni réseau : phases, réponses, points, classement.
// Le grand écran est seul maître ; un GSM ne reçoit jamais la bonne réponse avant la fin du chrono.
import { valider } from './avatar/catalogue.js';
import { MOODS } from './moods.js';

export const REPONSES = [
  { l: 'A', nom: 'Frite', icone: 'frite', c: '#FFC233', encre: '#22223B' },
  { l: 'B', nom: 'Moule', icone: 'moule', c: '#6C3FC5', encre: '#FFFFFF' },
  { l: 'C', nom: 'Praline', icone: 'praline', c: '#F06AB5', encre: '#22223B' },
  { l: 'D', nom: 'Chou', icone: 'chou', c: '#2EBD6B', encre: '#22223B' },
];
export const EMOTES = ['tic', 'bis', 'salut'], REPOS_MOOD = 2200; // millisecondes entre deux moods d'une même personne
export const TYPES = {
  quiz: 'Choisis une réponse', multi: 'Coche toutes les bonnes réponses', ordre: 'Remets dans l’ordre', sondage: 'Donne ton avis, sans points',
};
const GRACE = 600; // une réponse partie à temps mais arrivée un poil tard compte encore
export const LETTRES = 'BCDFGHJKLMNPQRSTVWXZ';
export const nouveauCode = (r = Math.random) => Array.from({ length: 5 }, () => LETTRES[Math.floor(r() * LETTRES.length)]).join('');

// ---------- questionnaires ----------
// ---------- illustrations ----------
// Une vidéo est un fichier, une adresse directe ou un lien YouTube ; on peut n'en garder qu'un morceau (« debut » et « fin », en secondes ou en 1:23).
export const youtube = (u) => /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(String(u).trim())?.[1] || null;
export const estVideo = (u) => /^data:video\/|^[^?#]+\.(mp4|m4v|webm|mov|ogv)(?:[?#]|$)/i.test(u) || !!youtube(u);
export function secondes(t) { if (typeof t === 'string' && /^\d+(:\d{1,2}){0,2}$/.test(t.trim())) t = t.trim().split(':').reduce((a, x) => a * 60 + +x, 0); return Number.isFinite(t) && t > 0 ? t : 0; }
function illustration(x) {
  const v = x.video ?? (typeof x.image === 'string' && estVideo(x.image) ? x.image : null), src = typeof v === 'string' ? v : v?.src;
  if (typeof src !== 'string' || !src) return { image: typeof x.image === 'string' && x.image ? x.image : null, video: null };
  const debut = secondes(v.debut), fin = secondes(v.fin); return { image: null, video: { src, debut, fin: fin > debut ? fin : 0 } };
}

export function verifierQuiz(q) {
  const erreurs = [], questions = [];
  if (!q || typeof q !== 'object' || !Array.isArray(q.questions)) return { erreurs: ['Ce fichier ne contient pas de liste « questions ».'], quiz: null };
  q.questions.forEach((x, i) => {
    const ou = `Question ${i + 1} : `, choix = Array.isArray(x.choix) ? x.choix.map((c) => String(c).trim()).filter(Boolean).slice(0, 4) : [], type = Object.hasOwn(TYPES, x.type) ? x.type : 'quiz';
    if (!String(x.texte || '').trim()) erreurs.push(`${ou}il manque le texte.`);
    if (choix.length < 2) erreurs.push(`${ou}il faut au moins deux réponses.`);
    const bonnes = type === 'ordre' ? choix.map((_, k) => k) : [...new Set((x.bonnes || []).filter((b) => Number.isInteger(b) && b >= 0 && b < choix.length))];
    if (['quiz', 'multi'].includes(type) && !bonnes.length) erreurs.push(`${ou}aucune bonne réponse n’est indiquée.`);
    questions.push({ type, texte: String(x.texte || '').trim(), choix, bonnes: type === 'sondage' ? [] : bonnes, duree: Math.min(900, Math.max(5, Math.round(+x.duree) || 20)), x: type === 'sondage' ? 0 : [0, 1, 2].includes(x.x) ? x.x : 1, ...illustration(x) });
  });
  if (!questions.length) erreurs.push('Ce questionnaire est vide.');
  return { erreurs, quiz: erreurs.length ? null : { id: String(q.id || 'perso'), titre: String(q.titre || 'Mon questionnaire').slice(0, 80), sujet: String(q.sujet || '').slice(0, 140), decor: typeof q.decor === 'string' ? q.decor : null, questions } };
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
    this.quiz = quiz; this.code = code; this.t = horloge; this.r = hasard; this.joueurs = new Map(); this.exclus = new Set();
    this.reglages = { melange: true, vitesse: true, temps: 1, auto: false, verrou: false, moods: 'toujours', ...reglages };
    this.phase = 'salon'; this.i = -1; this.ordre = []; this.depart = 0; this.fin = 0; this.pause = null; this.extrait = false; this.surChange = null; this.surJoueur = null; this.historique = [];
  }
  get q() { return this.quiz.questions[this.i]; }
  get duree() { return this.q ? Math.round(this.q.duree * this.reglages.temps) : 0; }
  get derniere() { return this.i >= this.quiz.questions.length - 1; }
  get presents() { return [...this.joueurs.values()].filter((j) => j.present); }
  get nRepondu() { return this.presents.filter((j) => j.rep).length; }
  // Moods : toujours, seulement hors des questions, ou jamais (au choix de l'enseignant·e)
  get moodsOuverts() { const m = this.reglages.moods; return m !== 'jamais' && !(m === 'hors' && this.phase === 'question'); }
  mood(pid, q) {
    const j = this.joueurs.get(pid), t = this.t(); if (!j || !this.moodsOuverts || !Object.hasOwn(MOODS, q) || this.phase === 'intro' || (this.phase === 'question' && !j.rep) || t - (j.mood ?? -1e9) < REPOS_MOOD) return false; // pendant une question, on répond d'abord
    j.mood = t; return true;
  }
  reste(t = this.t()) { if (this.phase !== 'question') return 0; return Math.max(0, (this.fin - (this.pause ?? t)) / 1000); }
  aller(phase) { this.phase = phase; this.quand = this.t(); this.surChange?.(phase); }

  // ---------- joueurs ----------
  rejoindre(pid, nom, avatar) {
    if (this.exclus.has(pid)) return { erreur: 'exclu' };
    const j0 = this.joueurs.get(pid); if (!j0 && this.reglages.verrou) return { erreur: 'verrou' };
    if (!j0 && this.joueurs.size >= 60) return { erreur: 'plein' };
    let n = pseudo(nom) || j0?.nom || 'Anonyme'; const pris = (x) => [...this.joueurs.values()].some((j) => j.pid !== pid && j.nom.toLocaleLowerCase('fr') === x.toLocaleLowerCase('fr'));
    if (pris(n)) { let k = 2; const base = n.slice(0, 12).trim(); while (pris(`${base} ${k}`)) k++; n = `${base} ${k}`; }
    const j = j0 || { pid, score: 0, serie: 0, meilleure: 0, rep: null, delai: 0, gain: 0, bonus: 0, part: null, rang: null, avant: null, bonnes: 0 };
    Object.assign(j, { nom: n, avatar: valider(avatar), present: true }); this.joueurs.set(pid, j); this.surJoueur?.(j0 ? 'change' : 'arrive', j); return { j };
  }
  presence(pid, oui) { const j = this.joueurs.get(pid); if (!j || j.present === oui) return; j.present = oui; if (!oui && this.phase === 'salon') { this.joueurs.delete(pid); this.surJoueur?.('part', j); return; } this.surJoueur?.(oui ? 'revient' : 'absent', j); this.verifierTous(); }
  exclure(pid) { const j = this.joueurs.get(pid); if (!j) return; this.exclus.add(pid); this.joueurs.delete(pid); this.surJoueur?.('part', j); this.verifierTous(); }
  classement() { return [...this.joueurs.values()].sort((a, b) => b.score - a.score || b.bonnes - a.bonnes || a.nom.localeCompare(b.nom, 'fr')); }

  // ---------- déroulé ----------
  lancer() { if (this.phase !== 'salon' || !this.joueurs.size) return false; this.question(0); return true; }
  question(i) {
    this.i = i; this.ordre = ordreAffiche(this.q, this.reglages.melange, this.r); this.pause = null; this.extrait = false;
    for (const j of this.joueurs.values()) Object.assign(j, { rep: null, delai: 0, gain: 0, bonus: 0, part: null });
    this.lecture = Math.min(7, 2.6 + this.q.texte.length * 0.035); this.aller('intro');
  }
  ouvrir() { if (this.phase !== 'intro') return; this.depart = this.t(); this.fin = this.depart + this.duree * 1000; this.extrait = !!this.q.video; if (this.extrait) this.pause = this.depart; this.aller('question'); }
  // Pendant un extrait vidéo, le chrono attend : personne ne perd de temps à regarder
  finExtrait() { if (!this.extrait) return; this.extrait = false; this.reprendre(); this.surChange?.('extrait'); }
  revoir() { if (this.phase !== 'question' || !this.q.video || this.extrait) return; this.extrait = true; this.pause ??= this.t(); this.tousPrets = 0; this.surChange?.('extrait'); }
  reprendre() { if (!this.pause) return; const d = this.t() - this.pause; this.fin += d; this.depart += d; this.pause = null; this.verifierTous(); }
  // Les positions affichées deviennent des numéros de réponse d'origine
  traduire(rep) { if (!Array.isArray(rep)) return null; const r = [...new Set(rep.filter((x) => Number.isInteger(x) && x >= 0 && x < this.ordre.length).map((x) => this.ordre[x]))]; return r.length ? r : null; }
  repondre(pid, rep) {
    const j = this.joueurs.get(pid); if (!j || this.phase !== 'question' || j.rep || this.pause) return false;
    const t = this.t(); if (t > this.fin + GRACE) return false;
    let r = this.traduire(rep); if (!r) return false; if (['quiz', 'sondage'].includes(this.q.type)) r = r.slice(0, 1); if (this.q.type === 'ordre' && r.length !== this.q.choix.length) return false;
    j.rep = r; j.delai = Math.min(this.duree * 1000, t - this.depart); this.surJoueur?.('repond', j); this.verifierTous(); return true;
  }
  verifierTous() { if (this.phase === 'question' && !this.pause && this.presents.length && this.presents.every((j) => j.rep)) this.tousPrets = this.t() + 900; else this.tousPrets = 0; }
  pauser() { if (this.phase !== 'question' || this.extrait) return; if (this.pause) this.reprendre(); else { this.pause = this.t(); this.tousPrets = 0; } this.surChange?.('pause'); }
  ajouter(s) { if (this.phase !== 'question') return; this.fin = Math.max(this.t() + 1000, this.fin + s * 1000); this.surChange?.('temps'); }
  resultat() {
    if (this.phase !== 'question') return; const q = this.q, avant = this.classement(); avant.forEach((j, i) => { j.avant = this.i ? i + 1 : null; }); this.pause = null; this.extrait = false; this.tousPrets = 0;
    for (const j of this.joueurs.values()) {
      j.part = q.type === 'sondage' ? null : juste(q, j.rep); if (j.part === null) continue;
      if (j.part === 1) { j.serie++; j.bonnes++; } else j.serie = 0; j.meilleure = Math.max(j.meilleure, j.serie);
      j.bonus = q.x && j.part === 1 ? bonusSerie(j.serie) : 0; j.gain = points(q, j.rep, this.reglages.vitesse ? j.delai : 0, this.duree) + j.bonus; j.score += j.gain;
    }
    this.classement().forEach((j, i) => { j.rang = i + 1; });
    const n = q.choix.map((_, k) => [...this.joueurs.values()].filter((j) => (q.type === 'ordre' ? false : j.rep?.includes(k))).length);
    this.historique.push({ i: this.i, compte: n, justes: [...this.joueurs.values()].filter((j) => j.part === 1).length, repondu: [...this.joueurs.values()].filter((j) => j.rep).length, reponses: [...this.joueurs.values()].map((j) => ({ pid: j.pid, rep: j.rep, part: j.part, gain: j.gain, delai: j.delai })) });
    this.compte = n; this.aller('resultat');
  }
  // Le bouton « suite » : un seul geste pour faire avancer la partie
  suite() {
    if (this.phase === 'salon') return this.lancer(); if (this.phase === 'intro') return this.ouvrir(); if (this.phase === 'question') return this.extrait ? this.finExtrait() : this.resultat();
    if (this.phase === 'resultat') { if (this.derniere) return this.aller('podium'); return this.q.type === 'sondage' || !this.q.x ? this.question(this.i + 1) : this.aller('classement'); }
    if (this.phase === 'classement') return this.question(this.i + 1);
  }
  tic() {
    const t = this.t();
    if (this.phase === 'intro' && t - this.quand > this.lecture * 1000) return this.ouvrir();
    if (this.phase === 'question' && !this.pause && (t > this.fin + (this.presents.every((j) => j.rep) ? 0 : 250) || (this.tousPrets && t > this.tousPrets))) return this.resultat();
    if (this.reglages.auto && ((this.phase === 'resultat' && t - this.quand > 8500) || (this.phase === 'classement' && t - this.quand > 6000))) this.suite();
  }
  recommencer(quiz = this.quiz) { this.quiz = quiz; this.i = -1; this.historique = []; for (const [pid, j] of this.joueurs) { if (!j.present) { this.joueurs.delete(pid); this.surJoueur?.('part', j); continue; } Object.assign(j, { score: 0, serie: 0, meilleure: 0, rep: null, gain: 0, bonus: 0, part: null, rang: null, avant: null, bonnes: 0 }); } this.aller('salon'); }

  // ---------- ce que chaque GSM a le droit de savoir ----------
  vue(pid) {
    const j = this.joueurs.get(pid); if (!j) return { phase: this.exclus.has(pid) ? 'exclu' : 'dehors', titre: this.quiz.titre };
    const v = { phase: this.phase, nom: j.nom, avatar: j.avatar, score: j.score, titre: this.quiz.titre, i: this.i, n: this.quiz.questions.length, moods: this.moodsOuverts };
    if (this.phase === 'salon') return v; const q = this.q;
    if (this.phase === 'intro') return { ...v, texte: q.texte, type: q.type, x: q.x };
    if (this.phase === 'question') return { ...v, texte: q.texte, type: q.type, x: q.x, choix: this.ordre.map((k) => q.choix[k]), reste: this.reste(), duree: this.duree, pause: !!this.pause, extrait: this.extrait, repondu: j.rep ? j.rep.map((k) => this.ordre.indexOf(k)) : null };
    if (this.phase === 'resultat') return { ...v, type: q.type, part: j.part, gain: j.gain, bonus: j.bonus, serie: j.serie, rang: j.rang, sur: this.joueurs.size, repondu: !!j.rep, bonnes: q.type === 'ordre' ? q.choix : q.bonnes.map((k) => q.choix[k]), devant: this.devant(j) };
    if (this.phase === 'classement') return { ...v, rang: j.rang, avant: j.avant, sur: this.joueurs.size, devant: this.devant(j) };
    return { ...v, rang: j.rang, sur: this.joueurs.size, bonnesN: j.bonnes, notees: this.quiz.questions.filter((x) => x.type !== 'sondage').length, meilleure: j.meilleure };
  }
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
