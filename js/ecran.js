// Le grand écran : accueil, salon, questions, verdict, classement, podium et chrono d'atelier.
import { h, ico, bouton, pastille, feuillet, confirmer, avis, ajuster, interrupteur, choix, curseur, compter, confettis, secouer, minutes, pluriel, typo, calme, $ } from './ui.js';
import { icone } from './icones.js';
import { Partie, REPONSES, EMOTES, verifierQuiz, nouveauCode } from './partie.js';
import { Central, LOCAL } from './reseau.js';
import { Piste } from './scene.js';
import { portrait } from './avatar/studio.js';
import { PERSONNAGES, hasard, valider } from './avatar/catalogue.js';
import { Robot } from './robots.js';
import { jouer, effet, ambiance, preparer, prechauffer, voix, reveiller, eveille, son, regler, lancerMusique, arreterMusique, tendreMusique, attenuer, silence, pisteEnCours, surReglage, PISTES } from './son.js';
import { tension, fenetre } from './musique.js';
import { panneauSon, boutonSon } from './reglages.js';
import { image, video, illustrer, panneauIllustrations } from './medias.js';
import { LIEUX, NOMS_DECORS } from './decors-liste.js';

const ICI = ['localhost', '127.0.0.1'].includes(location.hostname); // sur l'ordinateur même, sans publication
const params = new URLSearchParams(location.search), scene = $('#scene'), barre = $('#barre');
// Le lieu : celui choisi avec le bouton « Décor », sinon celui du questionnaire, sinon le chapiteau. « surprise » en tire un nouveau à chaque partie.
let tirage = null; const lieu = (quiz = jeu.partie?.quiz) => { const c = params.get('decor') || reglages.decor; if (c === 'surprise') return (tirage ||= LIEUX[Math.floor(Math.random() * LIEUX.length)]); return [c, quiz?.decor].find((x) => LIEUX.includes(x)) || 'chapiteau'; };
const jeu = (window.jeu = { partie: null, central: null, robots: [], piste: null, ajouterRobots: (n) => ajouterRobots(n) });
let etape = 'accueil', liste = [], reglages = { melange: true, vitesse: true, temps: 1, auto: params.has('auto') }, tacDit = 0, atelier = null;
try { Object.assign(reglages, JSON.parse(localStorage.getItem('kwizz-reglages') || '{}'), params.has('auto') ? { auto: true } : {}); } catch { /* navigation privée */ }
const piste = (jeu.piste = new Piste($('#piste'), $('#etiquettes'), { surSon: voix, surBruit: effet, decor: lieu(null) }));
const garder = () => { try { localStorage.setItem('kwizz-reglages', JSON.stringify({ ...reglages, auto: false })); } catch { /* idem */ } };

function montrer(nom, ...contenu) { etape = nom.split(' ')[0]; document.body.dataset.etape = etape; scene.className = nom; scene.replaceChildren(...contenu.flat().filter(Boolean)); scene.scrollTop = 0; }
const plusTard = globalThis.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 60);
// Un portrait se fabrique quand la machine respire, pour ne jamais bloquer l'écran
const photo = (fiche, o = {}) => { o.hd ??= !jeu.partie || jeu.partie.joueurs.size <= 10; const i = h('img', { alt: '' }); plusTard(() => { i.src = portrait(fiche, o); }); return i; };

// ================= barre d'outils =================
const bSon = boutonSon(), bVue = pastille('affichage', 'Affichage', () => menuVue.togglePopover?.()), bMaison = pastille('maison', 'Retour à l’accueil', quitter);
barre.append(bMaison, bSon, bVue);

// ================= affichage =================
// Trois façons de voir le jeu : plein écran, piste et GSM côte à côte, piste seule. Le GSM du volet est un vrai GSM : il joue avec les autres.
const racine = document.documentElement, rem = () => parseFloat(getComputedStyle(racine).fontSize), plein = () => (document.fullscreenElement ? document.exitFullscreen() : racine.requestFullscreen?.().catch(() => avis('Ce navigateur refuse le plein écran. Essaie la touche F11.', { icone: 'plein' })));
const onglets = h('div.volet-onglets'), pile = h('div.volet-pile'), volet = h('aside.volet', { 'aria-label': 'GSM', hidden: true }, onglets, pile); document.body.append(volet); let nGsm = 0;
const montrerGsm = (i) => [...pile.children, ...onglets.children].forEach((x) => { if (x.dataset.i) x.classList.toggle('la', x.dataset.i === String(i)); });
function ajouterGsm() {
  if (!jeu.partie) return; const i = ++nGsm, u = new URL('joueur.html', location.href); u.search = `?reseau=integre&joueur=${i}`; u.hash = jeu.partie.code;
  pile.append(h('iframe', { 'data-i': i, title: `GSM ${i}`, src: u.href, allow: 'autoplay' })); onglets.lastChild.before(h('button', { type: 'button', 'data-i': i, onclick: () => montrerGsm(i) }, `GSM ${i}`)); montrerGsm(i);
}
function majVolet() {
  const oui = racine.classList.contains('partage'); volet.hidden = !oui; if (!oui || !jeu.partie) { nGsm = 0; pile.replaceChildren(h('p', {}, 'Choisis un questionnaire : un GSM apparaîtra ici, prêt à rejoindre la piste.')); onglets.replaceChildren(); return; }
  if (nGsm) return; pile.replaceChildren(); onglets.replaceChildren(h('button', { type: 'button', title: 'Ajouter un GSM', 'aria-label': 'Ajouter un GSM', onclick: ajouterGsm }, ico('plus'))); ajouterGsm();
}
function partager(oui) { racine.classList.toggle('partage', oui); majVolet(); majMenu(); dispatchEvent(new Event('resize')); }
const entree = (id, i, nom, aide, touche, f) => h('button', { type: 'button', 'data-v': id, onclick: () => { jouer('clic'); f(); } }, ico(i), h('span', {}, h('b', {}, nom), h('small', {}, aide)), h('kbd', {}, touche));
const menuVue = h('div.menu-vue', { popover: 'auto', 'aria-label': 'Affichage' }, entree('plein', 'plein', 'Plein écran', 'Les menus du navigateur disparaissent', 'F', plein), entree('partage', 'affichage', 'Piste et GSM', 'Les deux vues côte à côte', 'G', () => partager(true)), entree('seule', 'decor', 'Piste seule', 'Le décor prend toute la fenêtre', 'D', () => partager(false))); document.body.append(menuVue);
const majMenu = () => { const etat = { plein: !!document.fullscreenElement, partage: racine.classList.contains('partage'), seule: !racine.classList.contains('partage') }; [...menuVue.children].forEach((b) => b.setAttribute('aria-pressed', String(etat[b.dataset.v]))); }; document.addEventListener('fullscreenchange', majMenu); majMenu();
// En plein écran, le curseur et les boutons du haut s'effacent quand la souris se repose
let immobile; addEventListener('pointermove', () => { document.body.classList.remove('immobile'); clearTimeout(immobile); immobile = setTimeout(() => document.fullscreenElement && !menuVue.matches(':popover-open') && document.body.classList.add('immobile'), 3200); });

async function quitter() {
  if (atelier) { if (atelier.lance && !(await confirmer('Arrêter le chrono ?', 'Le temps restant sera perdu.', 'Arrêter'))) return; fermerAtelier(); return accueil(); }
  const p = jeu.partie; if (!p) return accueil(); if (p.joueurs.size && p.phase !== 'podium' && !(await confirmer('Quitter la partie ?', 'Les GSM seront déconnectés et les points effacés.', 'Quitter'))) return;
  fermerPartie(); accueil();
}
function fermerPartie() { rangerMedia(); jeu.robots.forEach((r) => r.fermer()); jeu.robots = []; jeu.central?.fermer(); jeu.central = jeu.partie = null; majVolet(); piste.oublier(); piste.ranger(); piste.vider(); arreterMusique(); piste.tendre(0); document.body.classList.remove('tendu'); }

// ================= accueil =================
async function accueil() {
  piste.oublier(); piste.vider(); piste.annoncer('Kwizz en piste !'); piste.chrono(1, { regime: 'fete' }); piste.feux.cible = 1; piste.noms(false); piste.vue('accueil'); bMaison.hidden = true;
  const tri = Object.keys(PERSONNAGES).sort(() => Math.random() - 0.5).slice(0, 7); tri.forEach((p, i) => { piste.ajouter(`v${i}`, hasard(p)); }); piste.ronde(undefined, { r: 4.9, max: 1.35 });
  const L = h('div.affiches'), dessiner = () => L.replaceChildren(...liste.map((q) => h('button.affiche', { type: 'button', style: { '--c': q.couleur }, onclick: () => choisir(q) }, h('span.affiche-p', {}, photo(q.vedette || hasard(), { taille: 200, cadre: 'buste', mode: 'repondu' })), h('span.affiche-t', {}, h('b', {}, typo(q.titre)), h('small', {}, typo(q.sujet || 'Questionnaire ouvert depuis un fichier')), h('small.affiche-n', {}, `${pluriel(q.n, 'question')}, ${Math.max(1, Math.round((q.duree + q.n * 17) / 60))} min`)))));
  montrer('accueil', h('div.panneau-accueil', {}, h('header', {}, h('h1', {}, 'Choisis un questionnaire'), h('p', {}, 'Les joueurs rejoignent la piste avec leur GSM, sans compte ni application.')), L, h('footer', {}, bouton('Chrono d’atelier', ouvrirAtelier, { icone: 'sablier', classe: 'papier' }), bouton('Décor', panneauDecor, { icone: 'decor', classe: 'papier' }), bouton('Ouvrir un fichier', () => fichier.click(), { icone: 'dossier', classe: 'discret clair' }))));
  if (!liste.length) { try { const r = await fetch('quiz/index.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); liste = await r.json(); if (ICI) try { const m = await fetch('quiz/perso.json', { cache: 'no-cache' }); if (m.ok) liste.push(...await m.json()); } catch { /* pas de questionnaires personnels */ } } catch { L.replaceChildren(h('p.vide', {}, 'La liste des questionnaires est introuvable. Vérifie que le dossier « quiz » accompagne bien cette page, ou ouvre un fichier.')); return; } } dessiner();
}
const fichier = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
  const f = fichier.files[0]; fichier.value = ''; if (!f) return; let q; try { q = JSON.parse(await f.text()); } catch { return avis('Ce fichier n’est pas un questionnaire lisible (format JSON attendu).', { icone: 'dossier' }); }
  const { erreurs, quiz } = verifierQuiz(q); if (!quiz) return feuillet('Ce questionnaire a besoin d’un coup de main', [h('ul', {}, erreurs.slice(0, 12).map((e) => h('li', {}, e)))]); demarrer(await illustrer(quiz));
} }); document.body.append(fichier);
async function choisir(q) {
  try { const r = await fetch(q.fichier ? encodeURI(q.fichier) : `quiz/${q.id}.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); const { quiz, erreurs } = verifierQuiz(await r.json()); if (!quiz) throw new Error(erreurs[0]); await illustrer(quiz); if (jeu.partie) { jeu.partie.recommencer(quiz); tirage = null; allerAu(lieu()); salon(); } else demarrer(quiz); } catch (e) { avis(`Impossible d’ouvrir « ${q.titre} » : ${e.message}`, { icone: 'dossier' }); }
}

// ================= partie et réseau =================
// Lancé depuis l'ordinateur, le jeu garde les questionnaires ici et envoie les GSM sur la page en ligne : le code suffit à les relier.
const EN_LIGNE = 'https://bouchat-marieange.github.io/kwizz-en-piste/', ailleurs = !LOCAL && ICI;
const adresse = (sceau = '') => { const u = new URL('joueur.html', ailleurs ? EN_LIGNE : location.href); u.search = LOCAL ? '?reseau=local' : ''; u.hash = jeu.partie.code + sceau; return u; };
if (ICI) setInterval(() => fetch('icone.svg', { method: 'HEAD' }).catch(() => {}), 60000); // le petit serveur sait ainsi que le jeu est encore ouvert

function demarrer(quiz) {
  const code = params.get('code') || nouveauCode(), p = (jeu.partie = new Partie({ quiz, code, reglages })); piste.vider(); tirage = null; allerAu(lieu());
  p.surChange = (phase) => { ({ salon, intro, question, resultat, classement, podium })[phase]?.(); if (phase !== 'question') rangerMedia(phase); if (['pause', 'temps'].includes(phase)) majChrono(true); if (phase === 'extrait') majExtrait(); diffuser(); };
  p.surJoueur = (quoi, j) => {
    if (quoi === 'arrive') { piste.ajouter(j.pid, j.avatar, j.nom); preparer(j.avatar.p); regrouper(); jouer('arrive'); if (etape !== 'salon') avis(`${j.nom} rejoint la piste`, { icone: 'personnes' }); }
    if (quoi === 'change') piste.changer(j.pid, j.avatar, j.nom); if (quoi === 'part') { piste.retirer(j.pid); regrouper(); jouer('part'); }
    if (quoi === 'repond') { piste.mode(j.pid, 'repondu'); jouer('repondu', p.nRepondu); } majCompteurs();
  };
  jeu.central = new Central(code, { surMessage: recevoir, surPresence: (pid, oui) => { p.presence(pid, oui); }, surEtat: (e) => { jeu.etat = e; majReseau(); } });
  salon(); majVolet(); if (params.has('robots')) ajouterRobots(+params.get('robots') || 5);
}
const dernieres = new Map();
function recevoir(pid, m) {
  const p = jeu.partie; if (!p) return; const j = p.joueurs.get(pid);
  if (m.t === 'bonjour') { const r = p.rejoindre(pid, m.nom, m.avatar); if (r.erreur) return jeu.central?.envoyer(pid, { t: 'non', pourquoi: r.erreur }); return envoyer(pid); }
  if (!j) return envoyer(pid); if (m.t === 'avatar' && p.phase === 'salon') { p.rejoindre(pid, m.nom ?? j.nom, m.avatar); return envoyer(pid); }
  if (m.t === 'emote' && EMOTES.includes(m.q) && ['salon', 'podium', 'classement'].includes(p.phase)) { const t = Date.now(); if (t - (dernieres.get(pid) || 0) < 700) return; dernieres.set(pid, t); piste.geste(pid, m.q); }
  if (m.t === 'mood' && p.mood(pid, m.q)) piste.mood(pid, m.q);
  if (m.t === 'rep') { p.repondre(pid, m.r); envoyer(pid); }
}
const envoyer = (pid) => jeu.central?.envoyer(pid, { t: 'vue', v: jeu.partie.vue(pid) });
function diffuser() { const p = jeu.partie; if (!p) return; for (const j of p.presents) envoyer(j.pid); jeu.robots.forEach((r) => r.voir(p)); }
setInterval(diffuser, 3000); // filet de sécurité : le relais de secours peut perdre un message
function ajouterRobots(n) { for (let i = 0; i < n; i++) setTimeout(() => { if (!jeu.partie) return; const r = new Robot(recevoir); jeu.robots.push(r); r.voir(jeu.partie); }, i * 260); }
let regroupe; function regrouper() { clearTimeout(regroupe); regroupe = setTimeout(() => { if (['salon', 'question', 'intro', 'classement'].includes(etape)) { const p = jeu.partie, l = p ? [...p.joueurs.keys()] : undefined; piste.ronde(l, { max: 1.35, mode: etape === 'question' ? 'pense' : 'repos' }); if (etape === 'question') { if (media) placerMedia(); p.joueurs.forEach((j) => j.rep && piste.mode(j.pid, 'repondu')); } } }, 120); }

// ================= salon =================
async function salon() {
  const p = jeu.partie, u = adresse(); bMaison.hidden = false; piste.oublier(); piste.ranger(); piste.annoncer(p.code); piste.chrono(1, { regime: 'fete' }); piste.feux.cible = 1; piste.tendre(0); piste.vue('salon'); piste.noms(true); piste.ronde([...p.joueurs.keys()], { max: 1.35 });
  const qr = h('div.qr', { role: 'img', 'aria-label': 'Code QR pour rejoindre la partie' }); Promise.all([import('qrcode'), jeu.central?.sceau]).then(([{ default: Q }, sceau]) => { const q = Q(0, 'M'); q.addData(adresse(sceau).href); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }).catch(() => { qr.textContent = 'Code QR indisponible : utilise l’adresse.'; });
  montrer('salon', h('div.invitation.ticket', {}, qr, h('div.invitation-t', {}, h('p', {}, 'Scanne le code, ou va sur'), h('p.adresse', {}, h('span', {}, `${u.host}/`), h('wbr'), h('span', {}, new URL('j', u).pathname.slice(1))), h('p', {}, 'et tape'), h('p.code', { 'aria-label': [...p.code].join(' ') }, p.code), h('p.reseau', {}))),
    h('div.salon-bas', {}, h('div.salon-quiz', {}, h('h2', {}, typo(p.quiz.titre)), h('p.compte', {})), h('div.salon-boutons', {}, h('div.salon-outils', {}, bouton('Joueurs', panneauJoueurs, { icone: 'personnes', classe: 'papier' }), bouton('Illustrations', () => panneauIllustrations(p.quiz), { icone: 'image', classe: 'papier' }), bouton('Décor', panneauDecor, { icone: 'decor', classe: 'papier' }), bouton('Réglages', panneauReglages, { icone: 'reglages', classe: 'papier' })), bouton('Lancer la partie', () => suite(), { icone: 'lecture', classe: 'grand lancer', son: null }))));
  majCompteurs(); majReseau(); attenuer(0.8); if (eveille()) lancerMusique('cuistax');
}
function majReseau() { const e = $('.reseau'); if (!e) return; const x = jeu.etat || {}, clos = jeu.partie?.reglages.verrou, ok = x.direct || x.relais || x.local; e.classList.toggle('ok', !!ok && !clos); e.textContent = clos ? 'La piste est fermée aux nouveaux' : ok ? (x.direct || x.local ? 'La piste est ouverte' : 'La piste est ouverte (liaison de secours)') : 'Connexion en cours…'; }
function majCompteurs() {
  const p = jeu.partie; if (!p) return; const c = $('.salon .compte'), n = p.presents.length; if (c) c.textContent = n ? `${pluriel(n, 'joueur')} en piste` : 'La piste est vide. Les premiers GSM peuvent se connecter.'; const b = $('.lancer'); if (b) b.disabled = !n;
  const r = $('.recu'); if (r) { r.textContent = `${p.nRepondu} sur ${n}`; r.parentElement.classList.toggle('plein', n > 0 && p.nRepondu === n); }
}
function panneauJoueurs() {
  // Sans compte, rien n'empêche une personne retirée de revenir avec un navigateur vidé : seule la piste fermée l'arrête.
  const fermerPiste = (v) => { p.reglages.verrou = v; majReseau(); }, verrou = interrupteur('Fermer la piste', jeu.partie.reglages.verrou, fermerPiste, 'Plus personne ne peut entrer, sauf un GSM qui se reconnecte');
  const retirer = async (j) => {
    const robot = jeu.robots.some((r) => r.pid === j.pid); jeu.central?.envoyer(j.pid, { t: 'non', pourquoi: 'exclu' }); jeu.robots = jeu.robots.filter((r) => r.pid !== j.pid || r.fermer()); p.exclure(j.pid); maj();
    if (robot || p.reglages.verrou) return;
    if (await confirmer(`${j.nom} est hors piste`, 'Cette personne pourrait revenir sous un autre surnom. Si tu fermes la piste, plus personne ne peut entrer ; les GSM déjà en jeu gardent leur place.', 'Fermer la piste', 'Laisser ouverte')) { fermerPiste(true); verrou.definir(true); }
  };
  const p = jeu.partie, L = h('div.joueurs'), maj = () => L.replaceChildren(...(p.joueurs.size ? [...p.joueurs.values()].map((j) => h('div.joueur', {}, photo(j.avatar, { taille: 96, cadre: 'tete' }), h('b', {}, j.nom), h('small', {}, PERSONNAGES[j.avatar.p].nom), pastille('fermer', `Retirer ${j.nom}`, () => retirer(j), 'plate'))) : [h('p', {}, 'Personne pour l’instant.')]));
  maj(); feuillet('Joueurs', [L, verrou, h('div.rang', {}, bouton('Ajouter 5 robots', () => { ajouterRobots(5); setTimeout(maj, 1700); }, { icone: 'plus', classe: 'papier' })), h('p.aide', {}, 'Les robots servent à répéter seul·e : ils répondent plus ou moins bien, comme une vraie classe.')]);
}
// ================= décor =================
function allerAu(id) { piste.decorer(id); ambiance(id); }
function panneauDecor() {
  const choisi = LIEUX.includes(reglages.decor) || reglages.decor === 'surprise' ? reglages.decor : '', prevu = jeu.partie?.quiz.decor;
  const carte = (id, nom, phrase, vue) => h('button.lieu', { type: 'button', role: 'radio', 'aria-checked': String(id === choisi), style: { '--c': NOMS_DECORS[id]?.c || 'var(--roi)' }, onclick: () => { jouer('choix'); reglages.decor = id; params.delete('decor'); tirage = null; garder(); allerAu(lieu()); f.fermer(); } }, h('span.lieu-vue', {}, vue), h('b', {}, nom), h('small', {}, phrase));
  const f = feuillet('Décor', [h('div.lieux', { role: 'radiogroup', 'aria-label': 'Décor' }, LIEUX.map((id) => carte(id, NOMS_DECORS[id].nom, NOMS_DECORS[id].phrase, h('img', { src: `img/decors/${id}.webp`, alt: '', loading: 'lazy' }))), carte('surprise', 'Surprise', 'Un lieu tiré au sort à chaque partie', ico('de')), LIEUX.includes(prevu) && carte('', 'Celui du questionnaire', NOMS_DECORS[prevu].nom, h('img', { src: `img/decors/${prevu}.webp`, alt: '' })))], { classe: 'large' });
}
function panneauReglages() {
  const r = reglages, p = jeu.partie, poser = (k, v) => { r[k] = v; if (p) p.reglages[k] = v; garder(); };
  feuillet('Réglages de la partie', [h('div.ligne', {}, h('h3', {}, 'Temps de réflexion'), choix([{ v: 1, t: 'Comme prévu' }, { v: 1.5, t: 'Une fois et demie' }, { v: 2, t: 'Le double' }, { v: 3, t: 'Le triple' }], r.temps, (v) => poser('temps', v), { nom: 'Temps de réflexion' })),
    h('div.ligne', {}, h('h3', {}, 'Moods des joueurs'), choix([{ v: 'toujours', t: 'Toujours' }, { v: 'hors', t: 'Entre les questions' }, { v: 'jamais', t: 'Jamais' }], p?.reglages.moods || r.moods || 'toujours', (v) => { poser('moods', v); diffuser(); }, { nom: 'Moods des joueurs' }), h('p.aide', {}, 'Pendant une question, seules les personnes qui ont déjà répondu peuvent en envoyer.')),
    interrupteur('La vitesse rapporte des points', r.vitesse, (v) => poser('vitesse', v), 'Sinon, une bonne réponse vaut 1 000 points, rapide ou non'), interrupteur('Mélanger les réponses', r.melange, (v) => poser('melange', v), 'Vrai ou faux garde toujours le même ordre'), interrupteur('Enchaîner tout seul', r.auto, (v) => poser('auto', v), 'La suite arrive sans appuyer sur le bouton')]);
}

// ================= déroulé d'une question =================
const suite = () => { const p = jeu.partie; if (!p) return; reveiller(); if (p.phase === 'salon') jouer('lever'); p.suite(); };
const pied = (...c) => h('div.pied', {}, c); const bSuite = (t = 'Suite', i = 'suite') => bouton(t, suite, { icone: i, classe: 'suite' });
const genre = (q) => ({ quiz: 'Une seule réponse', multi: 'Plusieurs bonnes réponses', ordre: 'À remettre dans l’ordre', sondage: 'Sondage, sans points' })[q.type];
function intro() {
  const p = jeu.partie, q = p.q; piste.oublier(); piste.ranger(); piste.noms(false); piste.annoncer(`Question ${p.i + 1}`); piste.chrono(1, { regime: 'fete' }); piste.tendre(0); piste.feux.cible = 0.7; piste.vue('intro'); piste.ronde([...p.joueurs.keys()], { max: 1.35, etale: 0.35 }); arreterMusique(0.5); jouer('question');
  const t = h('h1', {}, typo(q.texte)); montrer('intro', h('div.intro-ticket.ticket', {}, h('p.intro-n', {}, h('span', {}, `Question ${p.i + 1} sur ${p.quiz.questions.length}`), h('span', {}, genre(q)), q.x === 2 && h('span.double', {}, 'Points doublés')), h('div.cadre-texte', {}, t), h('div.lecture', {}, h('i', { style: { 'animation-duration': `${p.lecture}s` } }))), pied(bSuite('Ouvrir les réponses')));
  ajuster(t, { max: haut() * 0.095 }); preparerMedia(q);
}
const haut = () => rem() * 45; // la hauteur utile : en vue partagée, la piste est moins large que la fenêtre

// ================= illustration d'une question =================
// L'image ou l'extrait prend le centre de l'écran, les réponses juste en dessous ; les personnages regardent depuis les côtés.
let media = null;
function preparerMedia(q) {
  rangerMedia(); if (!q.video && !q.image) return; const M = (media = { q, ratio: 1.6 }), rate = (t) => { if (media !== M) return; avis(t, { icone: q.video ? 'film' : 'image', duree: 5 }); rangerMedia(); if (etape !== 'question') return; $('.media')?.remove(); scene.classList.remove('avec-media'); piste.vue('large'); jeu.partie?.finExtrait(); regrouper(); };
  const o = { surRatio: (r) => { if (media !== M) return; M.ratio = Math.min(3.2, Math.max(0.6, r)); placerMedia(); }, surRate: rate, surFin: () => media === M && jeu.partie?.finExtrait(), surGeste: () => media === M && $('.media')?.classList.add('a-lancer') };
  if (q.image) M.l = image(q.image, o); else M.creer = () => { M.l ||= video(q.video, o); M.ratio = M.l.ratio; return M.l; };
}
function rangerMedia(phase) { if (['extrait', 'pause', 'temps'].includes(phase) || (phase === 'intro' && media?.q === jeu.partie?.q)) return; media?.l?.fermer(); media = null; silence(false); }
function placerMedia() {
  const f = $('.media'); if (!f || !media || etape !== 'question') return; f.style.setProperty('--ra', media.ratio); const l = $('.media-cadre', f).offsetWidth, W = piste.canvas.clientWidth; if (l && W && !f.classList.contains('grand')) piste.coulisses ? piste.coulisses([...jeu.partie.joueurs.keys()], Math.min(0.8, l / W + 0.03)) : piste.vue('question');
}
function majExtrait() {
  const p = jeu.partie, oui = !!p?.extrait; scene.classList.toggle('extrait', oui); $('.media')?.classList.remove('a-lancer'); silence(oui); if (oui) media?.l?.rejouer(); else { media?.l?.arreter?.(); $('.media')?.classList.remove('grand'); attenuer(1); if (!pisteEnCours()) lancerMusique(); jouer('question'); } majSuite(); majChrono(true);
}
const majSuite = () => { const b = $('.question .suite span:last-child'); if (b) b.textContent = jeu.partie?.extrait ? 'Passer l’extrait' : 'Voir la réponse'; };
const agrandir = () => { const f = $('.media'); if (!f) return; f.classList.toggle('grand'); jouer('pop'); };
function question() {
  const p = jeu.partie, q = p.q, M = media; tacDit = 0; if (!M) piste.vue('large'); piste.feux.cible = 0.55; piste.joueursPensent = true; p.joueurs.forEach((j) => piste.mode(j.pid, 'pense'));
  const t = h('h1', {}, typo(q.texte)), reps = p.ordre.map((k, i) => { const r = REPONSES[i], x = h('span', {}, typo(q.choix[k])); return h('div.rep', { style: { '--c': r.c, '--e': r.encre } }, h('span.rep-i', { html: icone(r.icone) }), h('b.rep-l', {}, r.l), h('div.rep-t', {}, x)); });
  montrer(`question ${M ? 'avec-media' : ''} ${p.extrait ? 'extrait' : ''}`, h('div.question-haut.ticket', {}, h('p.num', {}, `${p.i + 1} sur ${p.quiz.questions.length}`), h('div.cadre-texte', {}, t), h('p.chrono', { role: 'timer' }, h('b', {}, p.duree))),
    M && h('figure.media', {}, h('div.media-cadre', { onclick: () => (p.extrait ? M.l.pause() : agrandir()) }, (M.l || M.creer()).el, h('div.media-outils', {}, q.video && pastille('rejouer', 'Revoir l’extrait', (e) => { e.stopPropagation(); if (p.extrait) M.l.rejouer(); else p.revoir(); }), pastille('loupe', 'Agrandir ou réduire (touche I)', (e) => { e.stopPropagation(); agrandir(); })), q.video && h('button.btn.grand.media-lancer', { type: 'button', onclick: (e) => { e.stopPropagation(); e.target.closest('.media').classList.remove('a-lancer'); M.l.lire(); } }, ico('lecture'), h('span', {}, 'Lire l’extrait')))), h('p.consigne', {}, genre(q), q.x === 2 && ', points doublés'), h('div.recu-boite', {}, h('span.recu', {}, '0'), h('small', {}, 'ont répondu')), h('div.reponses', { 'data-n': reps.length }, reps),
    pied(pastille('pause', 'Mettre en pause', () => p.pauser(), 'p-pause'), bouton('10 s', () => p.ajouter(10), { icone: 'plus', classe: 'papier', titre: 'Ajouter 10 secondes' }), bSuite('Voir la réponse')));
  ajuster(t, { max: haut() * 0.06 }); reps.forEach((r) => ajuster($('.rep-t span', r), { max: haut() * 0.05 })); majCompteurs(); if (M) placerMedia(); majSuite();
  if (p.extrait) { silence(true); M.l.lire(); majChrono(true); } else { majChrono(true); attenuer(1); lancerMusique(); }
}
function majChrono(force) {
  const p = jeu.partie; if (!p || p.phase !== 'question') return; const r = p.reste(), s = Math.ceil(r), k = p.pause ? 0 : tension(r, p.duree), e = $('.chrono b'); if (e && (force || e.textContent !== String(s))) { e.textContent = s; $('.chrono').classList.toggle('presse', s <= 5); $('.chrono').classList.toggle('pause', !!p.pause); }
  if (force) { const b = $('.p-pause'); b?.replaceChildren(ico(p.pause ? 'lecture' : 'pause')); b?.setAttribute('aria-label', p.pause ? 'Reprendre' : 'Mettre en pause'); if (b) b.disabled = p.extrait; attenuer(p.pause && !p.extrait ? 0.25 : 1); }
  tendreMusique(k); piste.tendre(k); piste.chrono(r / p.duree, { alerte: s <= 5 && !p.pause }); document.body.classList.toggle('tendu', k > 0.6);
  if (s <= 5 && s > 0 && s !== tacDit && !p.pause) { tacDit = s; jouer('decompte', s); }
}
function resultat() {
  const p = jeu.partie, q = p.q, J = [...p.joueurs.values()]; arreterMusique(0.35); piste.tendre(0); piste.chrono(0, {}); document.body.classList.remove('tendu'); jouer('gong'); piste.annoncer(q.type === 'sondage' ? 'Vos avis' : 'Verdict…');
  const cartes = (q.type === 'ordre' ? q.choix.map((_, i) => i) : p.ordre).map((k, i) => { const r = REPONSES[q.type === 'ordre' ? p.ordre.indexOf(k) : i], bon = q.type === 'ordre' ? null : q.bonnes.includes(k); return h('div.rep', { class: q.type === 'sondage' || q.type === 'ordre' ? 'neutre' : bon ? 'bon' : 'faux', style: { '--c': r.c, '--e': r.encre } }, q.type === 'ordre' ? h('b.rep-l', {}, `${i + 1}.`) : [h('span.rep-i', { html: icone(r.icone) }), h('b.rep-l', {}, r.l)], h('div.rep-t', {}, h('span', {}, typo(q.choix[k]))), q.type !== 'ordre' && h('p.combien', {}, pluriel(p.compte[k], 'réponse')), bon !== null && q.type !== 'sondage' && h('span.verdict', {}, ico(bon ? 'coche' : 'fermer'))); });
  const t = h('h1', {}, typo(q.texte)); let groupes, titres = null;
  if (['quiz', 'sondage'].includes(q.type)) groupes = p.ordre.map((k, i) => ({ ids: J.filter((j) => j.rep?.[0] === k).map((j) => j.pid), bon: q.type === 'sondage' ? null : q.bonnes.includes(k), c: REPONSES[i].c, marque: REPONSES[i].l }));
  else { titres = ['Tout juste', 'En partie', 'Raté']; groupes = [[1, 1.01, '#2EBD6B', '!'], [0.001, 1, '#FFC233', '~'], [0, 0.001, '#6C3FC5', '?']].map(([a, b, c, m], i) => ({ ids: J.filter((j) => j.rep && j.part >= a && j.part < b).map((j) => j.pid), bon: i === 0 ? true : i === 1 ? null : false, c, marque: m })); }
  const absents = J.filter((j) => !j.rep).map((j) => j.pid), n = groupes.length;
  montrer('resultat attend', h('div.question-haut.ticket', {}, h('p.num', {}, `${p.i + 1} sur ${p.quiz.questions.length}`), h('div.cadre-texte', {}, t)), titres && h('div.titres', { style: { '--n': n } }, titres.map((x, i) => h('p', { style: { '--c': groupes[i].c } }, h('b', {}, x), h('span', {}, pluriel(groupes[i].ids.length, 'joueur'))))), h('div.reponses.colonnes', { style: { '--n': cartes.length } }, cartes), pied(bSuite(p.derniere ? 'Voir le podium' : 'Suite')));
  ajuster(t, { max: haut() * 0.05 }); cartes.forEach((r) => ajuster($('.rep-t span', r), { max: haut() * 0.034 }));
  if (q.type !== 'sondage') jouer('roulement', 2.4); const juste = J.filter((j) => j.part === 1).length;
  piste.verdict(groupes, absents, {
    surTrappe: () => { if (groupes.some((g) => g.bon === false && g.ids.length)) jouer('trappe'); },
    surBon: () => { scene.classList.remove('attend'); if (q.type === 'sondage') { jouer('bonne'); return; } jouer(juste ? 'bonne' : 'perdu'); piste.annoncer(juste === J.length ? 'Sans-faute !' : juste ? `${juste} sur ${J.length}` : 'Aïe !'); if (juste) { confettis({ n: 40 + 100 * (juste / J.length), y: 0.5, couleurs: ['#2EBD6B', '#FFC233', '#FFF4E0'] }); if (juste >= 3) jouer('bravo'); } },
  });
}

// ================= classement et podium =================
function classement() {
  const p = jeu.partie, L = p.classement(), haut = L.slice(0, 7); piste.oublier(); piste.ranger(); piste.annoncer('Classement'); piste.vue('classement'); piste.noms(p.joueurs.size <= 24); piste.chrono(1, { regime: 'veille' }); piste.feux.cible = 0.9; piste.ronde(L.map((j) => j.pid), { max: 1.3, etale: 0.7 }); piste.apres(1.8, () => L.slice(0, 3).forEach((j) => piste.mode(j.pid, 'joie')));
  const li = haut.map((j, i) => { const s = h('b.pts', {}, ''), d = j.avant ? j.avant - (i + 1) : 0; const e = h('li', { style: { '--i': i } }, h('span.rang-n', {}, i + 1), photo(j.avatar, { taille: 128, cadre: 'tete' }), h('span.qui', {}, h('b', {}, j.nom), j.serie > 1 && h('small', {}, ico('flamme'), `${j.serie} de suite`)), d !== 0 && h('span.delta', { class: d > 0 ? 'monte' : 'descend' }, ico(d > 0 ? 'haut' : 'bas'), Math.abs(d)), s); setTimeout(() => compter(s, j.score - j.gain, j.score, 1.1), 350 + i * 60); return e; });
  montrer('classement', h('div.classement-l.ticket', {}, h('h1', {}, 'Classement'), h('ol', {}, li), L.length > 7 && h('p.reste', {}, `Et ${pluriel(L.length - 7, 'autre joueur', 'autres joueurs')} : chacun voit sa place sur son GSM.`)), pied(bSuite('Question suivante')));
  if (!calme()) { const avant = new Map(haut.map((j) => [j.pid, j.avant ? Math.min(8, j.avant - 1) : 8])); li.forEach((e, i) => { const de = avant.get(haut[i].pid) - i; if (de) e.animate([{ transform: `translateY(${de * 100}%)`, opacity: de > 6 ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 850, delay: 250, easing: 'cubic-bezier(.3,1.25,.5,1)', fill: 'backwards' }); }); }
  haut.forEach((_, i) => setTimeout(() => etape === 'classement' && jouer('rang', haut.length - i), 250 + i * 70)); attenuer(0.45); lancerMusique('marolles');
}
function podium() {
  const p = jeu.partie, L = p.classement(), trois = L.slice(0, 3).filter((j) => j.score > 0 || L.length <= 3); arreterMusique(0.4); piste.annoncer('Et sur le podium…'); piste.chrono(1, { regime: 'veille' }); jouer('roulement', 1.2);
  const titre = h('h1.cache-visuel', { 'aria-live': 'polite' }, 'Et sur le podium…'); montrer('podium attend', titre, h('div.podium-noms', {}, [1, 0, 2].map((i) => { const j = trois[i]; return j ? h('div.marche', { 'data-i': i }, h('b', {}, j.nom), h('span', {}, pluriel(j.score, 'point')), h('small', {}, `${pluriel(j.bonnes, 'bonne réponse', 'bonnes réponses')} sur ${p.quiz.questions.filter((q) => q.type !== 'sondage').length}`)) : h('div.marche'); })), pied(bouton('Télécharger les résultats', telecharger, { icone: 'telecharger', classe: 'papier' }), bouton('Rejouer', () => p.recommencer(), { icone: 'annuler', classe: 'papier' }), bouton('Autre questionnaire', autre, { icone: 'suite' })));
  piste.podium(trois.map((j) => j.pid), L.filter((j) => !trois.includes(j)).map((j) => j.pid), {
    surMontee: (i) => { jouer('roulement', 1); setTimeout(() => { if (etape !== 'podium') return; jouer('cymbale'); $(`.marche[data-i="${i}"]`)?.classList.add('la'); }, 1450); },
    surFin: () => { titre.textContent = `Bravo ${trois[0]?.nom || 'à tout le monde'} !`; scene.classList.remove('attend'); piste.annoncer(titre.textContent); piste.chrono(1, { regime: 'fete' }); jouer('podium'); jouer('canon'); confettis({ n: 220, x: 0.12, y: 0.95, force: 1.15 }); confettis({ n: 220, x: 0.88, y: 0.95, force: 1.15 }); setTimeout(() => { if (etape === 'podium') { attenuer(0.8); lancerMusique('cuistax'); } }, 4200); },
  });
  if (!trois.length) scene.classList.remove('attend');
}
function autre() { const L = h('div.affiches.petites', {}, liste.map((q) => h('button.affiche', { type: 'button', style: { '--c': q.couleur }, onclick: () => { f.fermer(); choisir(q); } }, h('span.affiche-t', {}, h('b', {}, typo(q.titre)), h('small', {}, pluriel(q.n, 'question')))))); const f = feuillet('Les joueurs restent en piste', [L]); }
function telecharger() { const p = jeu.partie, a = h('a', { href: URL.createObjectURL(new Blob([p.csv()], { type: 'text/csv;charset=utf-8' })), download: `kwizz-${p.quiz.id}-${new Date().toISOString().slice(0, 10)}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

// ================= chrono d'atelier =================
function ouvrirAtelier() {
  bMaison.hidden = false; atelier = { duree: 20 * 60, reste: 20 * 60, lance: false, pause: false }; piste.oublier(); piste.annoncer('Au travail !'); piste.vue('accueil'); piste.chrono(1, { regime: 'veille' }); piste.ronde(undefined, { max: 1.25 });
  const v = h('p.atelier-duree', {}, '20 min'), c = curseur({ min: 1, max: 120, valeur: 20, nom: 'Durée en minutes', format: (x) => `${x} min`, change: (x) => poser(x, false) }), ch = choix([5, 10, 15, 20, 30, 45, 60, 90].map((x) => ({ v: x, t: `${x} min` })), 20, (x) => poser(x), { nom: 'Durées courantes' }), a = h('p.aide'), poser = (x, maj = true) => { atelier.duree = atelier.reste = x * 60; v.textContent = `${x} min`; ch.definir(x); if (maj) c.definir(x); a.textContent = texte(); };
  const texte = () => (atelier.duree >= 860 ? 'La musique se tend pendant les 5 dernières minutes.' : `La musique se tend quand il reste ${duree(Math.round(fenetre(atelier.duree)))}.`); a.textContent = texte();
  const but = h('input.champ', { type: 'text', maxlength: 90, placeholder: 'Par exemple : terminer la feuille 2 par groupes', 'aria-label': 'Consigne à afficher' }), m = h('button.btn.papier', { type: 'button', onclick: () => { jouer('clic'); panneauSon(); } }), majM = () => m.replaceChildren(ico('note'), h('span', {}, son.piste === 'melange' ? 'Musique : au choix du jeu' : son.piste === 'aucune' ? 'Sans musique' : `Musique : ${PISTES[son.piste].nom}`)); majM(); atelier.fin = surReglage(majM);
  montrer('atelier-prepare', h('div.panneau-atelier.ticket', {}, h('h1', {}, 'Chrono d’atelier'), h('p', {}, 'Une musique pour réfléchir, et la guirlande de la piste qui s’éteint au fil du temps.'), v, c, ch, a, h('label.etiquette', {}, 'Consigne affichée', but), h('div.rang', {}, m, bouton('Lancer le chrono', () => lancerAtelier(but.value.trim()), { icone: 'lecture', classe: 'grand', son: null }))));
}
const duree = (s) => (s >= 60 ? `${pluriel(Math.floor(s / 60), 'minute')}${s % 60 ? ` ${Math.round(s % 60)} s` : ''}` : `${Math.round(s)} secondes`);
function lancerAtelier(but) {
  const A = atelier; A.lance = true; A.fini = false; A.t = Date.now(); A.dit = 0; A.averti = tension(A.reste, A.duree) > 0; reveiller(); jouer('lever'); piste.vue('atelier'); piste.feux.cible = 0.55; piste.ronde(undefined, { mode: 'pense', max: 1.25 }); attenuer(1); lancerMusique();
  montrer('atelier', h('p.atelier-but', { hidden: !but }, typo(but)), h('p.atelier-temps', { role: 'timer' }, minutes(A.reste)), pied()); boutonsAtelier(); majAtelier();
}
function boutonsAtelier() {
  const plus = bouton('1 min', () => bouger(60), { icone: 'plus', classe: 'papier', titre: 'Ajouter une minute' });
  $('.pied').replaceChildren(...(atelier.fini ? [plus, bouton('Nouveau chrono', () => { fermerAtelier(); ouvrirAtelier(); }, { icone: 'sablier' })] : [bouton('1 min', () => bouger(-60), { icone: 'moins', classe: 'papier', titre: 'Retirer une minute' }), plus, bouton('Pause', pauseAtelier, { icone: 'pause', classe: 'b-pause' })]));
}
const bouger = (s) => { const A = atelier; if (!A?.lance) return; if (A.fini) { if (s < 0) return; A.fini = false; A.averti = false; A.duree = s; A.reste = 0; boutonsAtelier(); piste.tous((a) => a.p.passer('pense')); piste.annoncer('Au travail !'); piste.vue('atelier'); scene.classList.remove('fini'); piste.feux.cible = 0.55; lancerMusique(); } A.reste = Math.max(1, A.reste + s); A.duree = Math.max(A.duree, A.reste); if (tension(A.reste, A.duree) === 0) A.averti = false; A.dit = 0; majAtelier(); };
function pauseAtelier() { const A = atelier; if (!A?.lance || A.fini) return; A.pause = !A.pause; attenuer(A.pause ? 0.25 : 1); const b = $('.b-pause'); b.replaceChildren(ico(A.pause ? 'lecture' : 'pause'), h('span', {}, A.pause ? 'Reprendre' : 'Pause')); scene.classList.toggle('en-pause', A.pause); }
function majAtelier() {
  const A = atelier; if (!A?.lance || A.fini) return; const t = Date.now(); if (!A.pause && !A.fini) A.reste = Math.max(0, A.reste - (t - A.t) / 1000); A.t = t; const s = Math.ceil(A.reste), k = A.pause || A.fini ? 0 : tension(A.reste, A.duree), e = $('.atelier-temps'); if (e) { const x = minutes(A.reste); if (e.textContent !== x) e.textContent = x; }
  tendreMusique(k); piste.tendre(k); piste.chrono(A.reste / A.duree, { alerte: s <= 10 && !A.pause && !A.fini }); document.body.classList.toggle('tendu', k > 0.6 && !A.fini);
  if (k > 0 && !A.averti) { A.averti = true; jouer('question'); avis(A.duree >= 860 ? 'Plus que 5 minutes' : `Plus que ${duree(s)}`, { icone: 'sablier', duree: 6 }); piste.tous((a) => Math.random() < 0.6 && a.p.faire('touche')); }
  if (s <= 10 && s > 0 && s !== A.dit && !A.pause) { A.dit = s; jouer('decompte', Math.min(5, s)); }
  if (A.reste <= 0 && !A.fini) { A.fini = true; arreterMusique(0.4); jouer('gong'); jouer('podium'); piste.tendre(0); document.body.classList.remove('tendu'); boutonsAtelier(); piste.chrono(1, { regime: 'fete' }); piste.feux.cible = 1.1; piste.tous((a) => a.p.passer('joie')); e.textContent = 'C’est fini !'; scene.classList.add('fini'); confettis({ n: 220, y: 0.7 }); secouer(scene); }
}
function fermerAtelier() { atelier?.fin?.(); atelier = null; arreterMusique(); piste.tendre(0); document.body.classList.remove('tendu'); }

// ================= battement du jeu =================
let avant = Date.now(); function battre() { const t = Date.now(); if (t - avant < 45) return; avant = t; if (jeu.partie) { jeu.partie.tic(); majChrono(); } if (atelier) majAtelier(); }
setInterval(battre, 60);
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, dialog') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if ([' ', 'arrowright', 'enter', 'pagedown'].includes(k)) { if (e.target.closest?.('button') && k !== 'arrowright' && k !== 'pagedown') return; e.preventDefault(); if (jeu.partie) { if (!e.repeat) suite(); } else if (atelier?.lance && k === ' ') pauseAtelier(); }
  if (k === 'm') { regler({ muet: !son.muet }); avis(son.muet ? 'Son coupé' : 'Son rétabli', { icone: son.muet ? 'muet' : 'son', duree: 1.6 }); } if (k === 'f') plein(); if (k === 'g') partager(!racine.classList.contains('partage')); if (k === 'd') partager(false); if (k === 'i' || (k === 'escape' && $('.media.grand'))) agrandir(); if (k === 'p') { if (jeu.partie?.extrait) media?.l?.pause(); else if (jeu.partie) jeu.partie.pauser(); else pauseAtelier(); }
});
// Les navigateurs exigent un geste avant de laisser sortir le moindre son
const premier = () => { reveiller(); prechauffer(); if (!eveille()) setTimeout(() => (etape === 'accueil' || etape === 'salon') && !pisteEnCours() && lancerMusique('cuistax'), 120); else if (['accueil', 'salon'].includes(etape) && !pisteEnCours()) lancerMusique('cuistax'); };
addEventListener('pointerdown', premier, { once: true }); addEventListener('keydown', premier, { once: true });
addEventListener('beforeunload', (e) => { if ((jeu.partie?.joueurs.size && jeu.partie.phase !== 'podium' && !params.has('auto')) || atelier?.lance) e.preventDefault(); });
let taille; addEventListener('resize', () => { clearTimeout(taille); taille = setTimeout(() => { document.querySelectorAll('.cadre-texte h1').forEach((t) => ajuster(t, { max: haut() * (etape === 'intro' ? 0.095 : etape === 'question' ? 0.06 : 0.05) })); document.querySelectorAll('.rep-t span').forEach((t) => ajuster(t, { max: haut() * (etape === 'question' ? 0.05 : 0.034) })); placerMedia(); }, 120); });
document.fonts?.ready.then(() => dispatchEvent(new Event('resize')));

const direct = params.get('quiz'); await accueil(); if (direct) { const q = liste.find((x) => x.id === direct); if (q) choisir(q); } if (params.has('atelier')) ouvrirAtelier();
