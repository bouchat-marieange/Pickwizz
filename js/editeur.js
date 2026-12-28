// L'atelier des questions : on écrit un questionnaire sur la scène même où il sera joué, avec les mêmes dalles.
import { h, ico, bouton, pastille, confirmer, avis, choix, reglerDuree, pluriel, typo } from './ui.js';
import { etoiles } from './affiche.js';
import { jouer } from './son.js';
import { REPONSES, verifierQuiz, choixPacks } from './partie.js';
import { direMusique, musiqueValable } from './phonotheque.js';
import { identite, manqueIdentite, theme, publicDe, enPhrase, tempsInfos, tempsFiches } from './identite.js';
import { tiroir, emporter, illustrer, blocIllustration, retenir, recevoir, jumelle } from './medias.js';
import { ficheNue, blocNu, mediasDe, avecFiches, plein } from './fiches/modele.js';
import { hasard } from './avatar/catalogue.js';

const CASIER = 'mien:', COULEURS = ['#E8384F', '#2446B8', '#178247', '#6C3FC5', '#C98605', '#C23A86'], cle = () => Math.random().toString(36).slice(2, 10);
const VF = ['Vrai', 'Faux', '', ''], estVF = (q) => q.type === 'quiz' && q.choix[0] === 'Vrai' && q.choix[1] === 'Faux' && !q.choix[2] && !q.choix[3];
// Cinq sortes de questions. « vf » est une question à une bonne réponse, avec ses deux dalles déjà écrites.
const SORTES = {
  quiz: { t: 'Une bonne réponse', i: 'une', aide: 'Touche le rond de la bonne réponse.' }, multi: { t: 'Plusieurs bonnes réponses', i: 'plusieurs', aide: 'Coche toutes les bonnes réponses. Une mauvaise coche annule une bonne.' },
  ordre: { t: 'Remettre dans l’ordre', i: 'ordre', aide: 'Écris les dalles dans le bon ordre : l’app les mélange avant de les montrer.' }, vf: { t: 'Vrai ou faux', i: 'coche', aide: 'Touche le rond de la bonne réponse.' }, sondage: { t: 'Sondage, sans points', i: 'sondage', aide: 'Personne ne gagne de points : chacun donne son avis.' },
};
const sorte = (q) => (estVF(q) ? 'vf' : q.type), quatre = (l) => [0, 1, 2, 3].map((i) => l[i] || '');
export const vierge = (type = 'quiz') => ({ k: cle(), type, texte: '', choix: quatre([]), bonnes: [], duree: 20, x: 1, info: '', image: null, video: null });
// Ce qui manque encore à une question, en clair ; rien si elle est prête
export function manque(q) {
  const n = q.choix.filter((c) => c.trim()).length; if (!q.texte.trim()) return 'Écris la question.'; if (n < 2) return q.type === 'ordre' ? 'Écris au moins deux dalles à remettre dans l’ordre.' : 'Écris au moins deux réponses.';
  if (['quiz', 'multi'].includes(q.type) && !q.bonnes.some((b) => q.choix[b].trim())) return q.type === 'multi' ? 'Coche les bonnes réponses.' : 'Indique la bonne réponse.'; return '';
}

// ================= la réserve de cet ordinateur =================
const origine = (q) => q.origine || q, nue = (q) => ({ k: q.k, type: q.type, texte: q.texte, choix: q.choix, bonnes: q.bonnes, duree: q.duree, x: q.x, ...(q.info?.trim() && { info: q.info }), ...(q.credit && { credit: q.credit }), ...(q.caches?.length && !q.reserve && { caches: q.caches }), image: origine(q).image || null, video: origine(q).video || null, ...(ficheNue(q.fiche) && { fiche: ficheNue(q.fiche) }) }), libres = (z) => z.fiches?.length > 0 && { fiches: z.fiches.map((f) => ({ k: f.k, titre: f.titre || '', longue: (f.longue || []).map(blocNu) })) };
const fiche = (z) => ({ id: z.id, titre: z.titre, sujet: z.sujet, decor: z.decor || null, ...(z.musique && { musique: z.musique }), ...identite(z), ...choixPacks(z), couleur: z.couleur, vedette: z.vedette, mien: true, modifie: Date.now(), ...(z.relecture && { relecture: z.relecture }), questions: z.questions.map(nue), ...libres(z) });
export async function mesQuestionnaires() {
  let l; try { l = await tiroir.tout(CASIER); } catch { return []; } // navigation privée
  return l.sort((a, b) => b.modifie - a.modifie).map((z) => ({ id: z.id, mien: true, titre: z.titre || 'Sans titre', sujet: z.sujet, decor: z.decor, ...identite(z), couleur: z.couleur, vedette: z.vedette, n: z.questions.length, duree: z.questions.reduce((s, q) => s + q.duree, 0), infos: tempsInfos(z.questions), ...tempsFiches(z.questions), manque: z.questions.filter(manque).length || (z.questions.length ? 0 : 1) }));
}
export const garderMien = (z) => tiroir.poser(CASIER + z.id, fiche(z)).catch(() => {}); // navigation privée : le quiz vit le temps de la page
export const ouvrirMien = async (id) => { const z = await tiroir.lire(CASIER + id); if (!z) throw new Error('il n’est plus sur cet ordinateur'); return z; };
export async function jeterMien(id) { const z = await tiroir.lire(CASIER + id); for (const q of [...(z?.questions || []), ...mediasDe(z)]) await tiroir.oter(`${id}|#${q.k}`); await tiroir.oter(CASIER + id); }
export const neuf = () => ({ id: `q${cle()}`, mien: true, titre: '', sujet: '', couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)], vedette: hasard(), questions: [vierge()] });
// Un questionnaire du jeu ou d'un fichier ne se modifie jamais sur place : on en travaille une copie, illustrations comprises
export async function copier(quiz) {
  const z = { ...neuf(), titre: `${quiz.titre.slice(0, 64)} (ma version)`, sujet: quiz.sujet, decor: quiz.decor, ...identite(quiz), ...choixPacks(quiz), questions: quiz.questions.map((q) => ({ ...nue({ ...q, k: cle() }), choix: quatre(q.choix) })) };
  Object.assign(z, libres(quiz)); if (quiz.vedette) z.vedette = quiz.vedette; if (quiz.couleur) z.couleur = quiz.couleur; if (quiz.musique) z.musique = quiz.musique;
  for (const [i, q] of quiz.questions.entries()) if (q.reserve) try { await tiroir.poser(`${z.id}|#${z.questions[i].k}`, q.reserve); } catch { /* l'illustration d'origine reste */ }
  for (const b of mediasDe(quiz)) if (b.reserve) try { await tiroir.poser(`${z.id}|#${b.k}`, b.reserve); } catch { /* le média d'origine reste */ } return z;
}

// ================= l'atelier =================
// surFin(quiz, lancer) : quiz est prêt à jouer, ou null s'il reste incomplet
export async function atelier(z, { montrer, surFin, fiche: remplirFiche, i: debut = 0 }) {
  z.questions = z.questions.map((q) => ({ ...vierge(), ...q, k: q.k || cle(), choix: quatre(q.choix), bonnes: [...(q.bonnes || [])] })); if (!z.questions.length) z.questions.push(vierge()); await illustrer(z);
  let plus = false, i = Math.min(debut, z.questions.length - 1), attente = 0, change = false, prise = null; const Q = () => z.questions[i];
  const etat = h('p.ed-etat', { 'aria-live': 'polite' }), rail = h('ol.ed-liste'), carte = h('div.ed-carte.ticket'), dalles = h('div.ed-dalles'), aide = h('p.ed-aide', { 'aria-live': 'polite' }), cote = h('div.ed-cote');
  const enregistrer = async () => { clearTimeout(attente); attente = 0; if (!change) return; try { await tiroir.poser(CASIER + z.id, fiche(z)); change = false; etat.replaceChildren(ico('coche'), h('span', {}, 'Enregistré sur cet ordinateur')); } catch { etat.replaceChildren(h('span', {}, 'Non enregistré ici : garde le fichier')); } };
  const toucher = () => { change = true; etat.replaceChildren(h('span', {}, 'Enregistrement…')); clearTimeout(attente); attente = setTimeout(enregistrer, 500); majVignette(i); majAide(); };

  // ---------- la liste ----------
  const vignette = (q, n) => {
    const b = h('button.ed-v', { type: 'button', draggable: 'true', 'data-n': n, onclick: () => { jouer('clic'); aller(n); } }); remplir(b, q, n);
    b.addEventListener('dragstart', (e) => { prise = n; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(n + 1)); }); b.addEventListener('dragend', () => { prise = null; rail.querySelectorAll('.cible').forEach((x) => x.classList.remove('cible')); });
    const li = h('li', {}, b); li.addEventListener('dragover', (e) => { if (prise === null) return; e.preventDefault(); li.classList.add('cible'); }); li.addEventListener('dragleave', () => li.classList.remove('cible')); li.addEventListener('drop', (e) => { if (prise === null) return; e.preventDefault(); deplacer(prise, n); }); return li;
  };
  const remplir = (b, q, n) => { const m = manque(q); b.classList.toggle('manque', !!m); b.setAttribute('aria-current', String(n === i)); b.setAttribute('aria-label', `Question ${n + 1} : ${q.texte || 'à écrire'}${m ? ` (${m})` : ''}`); b.replaceChildren(h('b', {}, n + 1), h('span.ed-v-t', {}, q.texte.trim() ? typo(q.texte) : 'À écrire'), h('span.ed-v-b', {}, ico(SORTES[sorte(q)].i), (q.image || q.video) && ico(q.video?.son ? 'note' : q.video ? 'film' : 'image'), m && h('i.ed-point', {}))); };
  const majVignette = (n) => { const b = rail.children[n]?.firstChild; if (b) remplir(b, z.questions[n], n); };
  const majRail = () => { rail.replaceChildren(...z.questions.map(vignette)); rail.children[i]?.scrollIntoView({ block: 'nearest' }); };
  const aller = (n) => { const avant = i; i = Math.min(z.questions.length - 1, Math.max(0, n)); majVignette(avant); majVignette(i); rail.children[i]?.scrollIntoView({ block: 'nearest' }); dessiner(); };
  const deplacer = (a, b) => { const [q] = z.questions.splice(a, 1); z.questions.splice(b, 0, q); i = b; majRail(); toucher(); dessiner(); };
  const ajouter = (q = vierge(), n = i + 1) => { z.questions.splice(n, 0, q); i = n; majRail(); toucher(); dessiner(); carte.querySelector('textarea').focus(); };

  // ---------- la scène ----------
  const taille = (t) => (t.length < 45 ? 3 : t.length < 90 ? 2.35 : t.length < 150 ? 1.85 : 1.45);
  function dessinerCarte() {
    const q = Q(), t = h('textarea.ed-texte', { rows: 1, maxlength: 400, placeholder: 'Écris ta question ici', 'aria-label': 'Texte de la question', oninput: () => { q.texte = t.value.replace(/\n/g, ' '); regler(); toucher(); } }), regler = () => { t.style.fontSize = `${taille(t.value) * (q.image || q.video ? 0.78 : 1)}rem`; }; t.value = q.texte; regler();
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); dalles.querySelector('textarea')?.focus(); } });
    const maj = () => { carte.classList.toggle('a-media', !!(q.image || q.video)); regler(); majVignette(i); }; carte.replaceChildren(h('div.ed-texte-b', {}, t), blocIllustration(z, q, { change: () => { maj(); toucher(); } })); maj();
  }
  function dessinerDalles() {
    const q = Q(), s = sorte(q), n = s === 'vf' ? 2 : 4, points = ['quiz', 'multi'].includes(q.type);
    dalles.replaceChildren(...REPONSES.slice(0, n).map((r, k) => {
      const t = h('textarea', { rows: 1, maxlength: 140, readonly: s === 'vf', placeholder: k < 2 ? `Réponse ${q.type === 'ordre' ? k + 1 : r.l}` : `Réponse ${q.type === 'ordre' ? k + 1 : r.l}, facultative`, 'aria-label': `Réponse ${q.type === 'ordre' ? k + 1 : r.l}`, oninput: () => { q.choix[k] = t.value.replace(/\n/g, ' '); regler(); toucher(); } }), regler = () => { e.classList.toggle('vide', !q.choix[k].trim()); const c = q.choix[k], mot = Math.max(0, ...c.split(/\s+/).map((m) => m.length)); t.style.fontSize = `${Math.min(!c ? 1.3 : c.length < 36 ? 1.6 : c.length < 80 ? 1.25 : 1, 18 / Math.max(1, mot))}rem`; /* un mot long n'est jamais coupé en deux */ };
      const rond = points && h('button.ed-rond', { type: 'button', role: q.type === 'multi' ? 'checkbox' : 'radio', 'aria-checked': String(q.bonnes.includes(k)), 'aria-label': `Bonne réponse : ${r.l}`, title: 'Bonne réponse', onclick: () => { const oui = q.bonnes.includes(k); q.bonnes = q.type === 'multi' ? (oui ? q.bonnes.filter((b) => b !== k) : [...q.bonnes, k]) : [k]; jouer('pop'); [...dalles.children].forEach((d, j) => { const o = q.bonnes.includes(j); d.classList.toggle('bonne', o); d.querySelector('.ed-rond').setAttribute('aria-checked', String(o)); }); toucher(); } }, ico('coche'));
      const e = h('div.rep.ed-dalle', { class: q.bonnes.includes(k) && points ? 'bonne' : '', style: { '--c': r.c, '--o': r.o } }, h('b.rep-l', {}, q.type === 'ordre' ? k + 1 : r.l), t, rond); t.value = q.choix[k]; t.addEventListener('keydown', (x) => { if (x.key === 'Enter') { x.preventDefault(); (dalles.children[k + 1]?.querySelector('textarea') || dalles.querySelector('.ed-rond'))?.focus(); } }); regler(); return e;
    })); dalles.setAttribute('role', q.type === 'quiz' ? 'radiogroup' : 'group'); majAide();
  }
  const majAide = () => { const q = Q(), m = manque(q); aide.replaceChildren(h('span', {}, SORTES[sorte(q)].aide), m && h('b', {}, m)); };
  function changerSorte(v) {
    const q = Q(), etait = sorte(q); if (v === 'vf') Object.assign(q, { type: 'quiz', choix: [...VF], bonnes: q.bonnes.filter((b) => b < 2).slice(0, 1) }); else { if (etait === 'vf') Object.assign(q, { choix: quatre([]), bonnes: [] }); q.type = v; q.bonnes = v === 'quiz' ? q.bonnes.slice(0, 1) : v === 'multi' ? q.bonnes : []; }
    dessiner(); toucher();
  }
  function dessinerCote() {
    const q = Q(), s = sorte(q), T = [10, 20, 30, 45, 60, 90, 120], dire = (d) => (d < 60 ? `${d} s` : `${Math.floor(d / 60)} min${d % 60 ? ` ${d % 60}` : ''}`), minuteur = reglerDuree({ valeur: q.duree, nom: 'Temps pour répondre', change: (v) => { q.duree = v; modeles.definir(v); toucher(); } }), modeles = choix(T.map((v) => ({ v, t: dire(v) })), q.duree, (v) => { q.duree = v; minuteur.definir(v); toucher(); }, { nom: 'Temps courants' }), info = h('textarea.champ.ed-info', { rows: 3, maxlength: 300, placeholder: 'Une anecdote ou une explication, facultative', 'aria-label': 'Anecdote affichée après la réponse', oninput: () => { q.info = info.value.replace(/\n/g, ' '); toucher(); } }); info.value = q.info || '';
    cote.replaceChildren(h('h3', {}, 'Type de question'), h('div.ed-sortes', { role: 'radiogroup', 'aria-label': 'Type de question' }, Object.entries(SORTES).map(([v, x]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === s), onclick: () => { jouer('clic'); changerSorte(v); } }, ico(x.i), h('span', {}, x.t)))),
      h('h3', {}, 'Temps pour répondre'), minuteur, modeles,
      h('details.ed-plus', { open: plus || !!(q.info || etatFiche(q) || (s !== 'sondage' && q.x !== 1)) }, h('summary', { onclick: (e) => { plus = !e.currentTarget.parentElement.open; } }, 'Plus d’options'), ...(s === 'sondage' ? [] : [h('h3', {}, 'Points'), choix([{ v: 1, t: 'Normaux' }, { v: 2, t: 'Doublés' }, { v: 0, t: 'Aucun' }], q.x, (v) => { q.x = v; toucher(); }, { nom: 'Points' })]),
      h('h3', {}, 'Après la réponse'), info,
      h('h3', {}, 'Fiche de matière'), h('button.ed-fiche', { type: 'button', class: etatFiche(q) ? 'faite' : '', onclick: () => { jouer('clic'); fiches(); } }, ico('fiche'), h('span', {}, etatFiche(q) || 'Aucune fiche', h('small', {}, etatFiche(q) ? 'Modifier' : 'À lire après la réponse ou dans le PDF'))), avecFiches(z) && bouton('Fiches en PDF', async () => (await import('./fiches/pdf.js')).panneauFiches(z), { icone: 'pdf', classe: 'discret' })),
      h('div.ed-gestes', {}, bouton('Monter', () => deplacer(i, i - 1), { icone: 'haut', classe: 'papier', disabled: i === 0 }), bouton('Descendre', () => deplacer(i, i + 1), { icone: 'bas', classe: 'papier', disabled: i === z.questions.length - 1 }), bouton('Dupliquer', dupliquer, { icone: 'dupliquer', classe: 'papier' }), bouton('Supprimer', supprimer, { icone: 'poubelle', classe: 'papier' })));
  }
  const etatFiche = (q) => { const c = plein(q.fiche?.courte).length, l = plein(q.fiche?.longue).length; return c && l ? 'Courte et longue' : c ? 'Fiche courte' : l ? 'Fiche longue' : ''; };
  // L'atelier des fiches prend la place de l'éditeur, puis la lui rend
  async function fiches() { const { ouvrirFiches } = await import('./fiches/atelier.js'); racine.hidden = true; ouvrirFiches(z, { i, hote: racine.parentElement, toucher, surFin: (n) => { racine.hidden = false; aller(n); cote.querySelector('.ed-fiche')?.focus(); } }); }
  async function dupliquer() { const q = Q(), r = q.reserve, n = { ...nue(q), k: cle(), choix: [...q.choix], bonnes: [...q.bonnes], fiche: await jumelle(z, q.fiche) }; if (r) await retenir(z, n, r); ajouter(n); }
  async function supprimer() {
    const q = Q(); if ((q.texte.trim() || q.image || q.video) && !(await confirmer('Supprimer cette question ?', q.texte.trim() ? `« ${typo(q.texte)} » sera effacée, avec son illustration.` : 'La question et son illustration seront effacées.', 'Supprimer'))) return;
    if (q.reserve) await retenir(z, q, null); for (const b of mediasDe({ questions: [q] })) await tiroir.oter(`${z.id}|#${b.k}`).catch(() => {}); z.questions.splice(i, 1); if (!z.questions.length) z.questions.push(vierge()); i = Math.min(i, z.questions.length - 1); majRail(); toucher(); dessiner();
  }
  function dessiner() { dessinerCarte(); dessinerDalles(); dessinerCote(); }

  // ---------- sortir ----------
  const pret = () => { const f = z.questions.findIndex(manque); return f < 0 ? null : f; };
  async function finir(lancer) {
    await enregistrer(); const f = pret(); if (lancer && f !== null) { aller(f); avis(`Question ${f + 1} : ${manque(z.questions[f])}`, { icone: 'questions' }); return; }
    const { quiz } = verifierQuiz({ ...fiche(z), titre: z.titre.trim() || 'Mon questionnaire' }); if (quiz) await illustrer(quiz); removeEventListener('pagehide', enregistrer); surFin(quiz, lancer);
  }
  const champ = (nom, k, max, attrs) => { const c = h('input', { type: 'text', maxlength: max, 'aria-label': nom, placeholder: nom, ...attrs, oninput: () => { z[k] = c.value; toucher(); } }); c.value = z[k] || ''; return c; };
  // Le thème, la difficulté et le public tiennent sur une ligne ; un clic rouvre la fiche, puis l'éditeur revient où il en était
  const carteId = h('button.ed-id', { type: 'button', title: 'Modifier la fiche du quiz', onclick: async () => { jouer('clic'); await enregistrer(); if (await remplirFiche()) { change = true; await enregistrer(); } montrer('editeur', racine); racine.querySelector('.ed-titre').value = z.titre; majId(); carteId.focus(); } });
  const majId = () => { const m = manqueIdentite(z); carteId.classList.toggle('manque', m.length > 0); carteId.replaceChildren(...(m.length ? [ico('fiche'), h('span', {}, `Il manque ${enPhrase(m)}`)] : [etoiles(z.niveau), h('span', {}, `${theme(z.theme).nom}, ${publicDe(z.ages).toLowerCase()}`)]), h('u', {}, m.length ? 'Compléter' : 'Modifier')); }; majId();
  // La musique du quiz : on l'entend en la choisissant, puis elle attend la partie
  const carteMus = h('button.ed-id', { type: 'button', title: 'Choisir la musique de ce quiz', onclick: async () => { jouer('clic'); const { panneauMusique } = await import('./musique-choix.js'); panneauMusique({ quiz: z, change: () => { majMus(); change = true; enregistrer(); }, surFermer: () => carteMus.focus() }); } });
  const majMus = () => { const m = z.musique && musiqueValable(z.musique); carteMus.replaceChildren(ico('note'), h('span', {}, m ? direMusique(z.musique).nom : 'Aucune musique imposée'), h('u', {}, m ? 'Modifier' : 'Choisir')); }; majMus();
  const racine = h('div.ed', {}, h('header', {}, bouton('Terminer', () => finir(false), { icone: 'retour', classe: 'papier' }), h('div.ed-nom', {}, champ('Titre du questionnaire', 'titre', 80, { class: 'ed-titre' }), h('div.ed-sous', {}, carteId, carteMus)), etat, pastille('telecharger', 'Enregistrer le fichier', async () => { await enregistrer(); emporter({ ...z, titre: z.titre.trim() || 'Mon questionnaire', ...choixPacks(z) }); }), bouton('Jouer', () => finir(true), { icone: 'lecture', classe: 'ed-jouer' })),
    h('nav.ed-rail', { 'aria-label': 'Questions' }, rail, bouton('Ajouter', () => ajouter(), { icone: 'plus', titre: 'Ajouter une question' })), h('main.ed-scene', {}, carte, aide, dalles), cote);
  // Une image copiée se colle directement dans la question
  racine.addEventListener('paste', async (e) => { const f = [...(e.clipboardData?.files || [])][0]; if (!f || !/^(image|video|audio)\//.test(f.type)) return; e.preventDefault(); const r = await recevoir(f); if (r) { await retenir(z, Q(), r); dessinerCarte(); toucher(); } });
  addEventListener('pagehide', enregistrer); montrer('editeur', racine); majRail(); dessiner(); etat.replaceChildren(h('span', {}, pluriel(z.questions.length, 'question'))); if (!z.titre) racine.querySelector('.ed-titre').focus(); return z;
}
