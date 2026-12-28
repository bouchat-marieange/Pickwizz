// Le grand écran : accueil, salon, questions, verdict, classement, podium et chrono d'atelier.
import { h, ico, bouton, pastille, feuillet, confirmer, avis, ajuster, interrupteur, choix, curseur, compter, confettis, secouer, minutes, minuterie, pluriel, typo, calme, $ } from './ui.js';
import { icone } from './icones.js';
import { Partie, REPONSES, MAX_JOUEURS, EMOTES, DU_LIEU, verifierQuiz, nouveauCode } from './partie.js';
import { Central, LOCAL } from './reseau.js';
import { Piste, chargerDecor } from './scene.js';
import { portrait } from './avatar/studio.js';
import { PERSONNAGES, EMPLACEMENTS, hasard, vedetteSure } from './avatar/catalogue.js';
import { chargerSupers } from './avatar/perso.js';
import { Robot } from './robots.js';
import { jouer, effet, bruitages, manieres, ambiance, preparer, prechauffer, voix, reveiller, eveille, son, regler, lancerMusique, arreterMusique, tendreMusique, attenuer, silence, pisteEnCours, pisteChoisie, surReglage, imposer } from './son.js';
import { direMusique } from './phonotheque.js';
import { panneauMusique } from './musique-choix.js';
import { tension, fenetre } from './musique.js';
import { panneauSon, boutonSon } from './reglages.js';
import { rechoisir } from './intro.js';
import { resteSignature, reglerSignature, depart } from './signature.js';
import { lit, dire, taire, duree as dureeVoix, marge as margeVoix, reponse as direReponse, avancerVoix, preparerQuiz, panneauVoix } from './voix.js';
import { image, video, dessin, prevoir, illustrer, emporter, panneauIllustrations } from './medias.js';
import { NOMS_DECORS } from './decors-liste.js';
import { LIEUX_DE, DEPART, lieux, lieuDe, decorDe, versionDe, estVersion, nomVersion, versionChoisie } from './version.js';
import { panneauDecors } from './decors-choix.js';
import { chargerPacks, charge, pack, famille, nomDe } from './packs/charger.js';
import { panneauPacks, retrouver, photo as photoPerso } from './packs/panneau.js';
import { ACCESSOIRES } from './avatar/accessoires.js';
import { TENUES_LIEU } from './packs/tenues-lieu.js';
import { rendreFiche, titreDe } from './fiches/rendu.js';
import { avecFiches, plein as remplis, dit, media as estMedia } from './fiches/modele.js';
import { panneauInvitation, repondre } from './invitation.js';
import { atelier as ecrire, neuf, vierge, manque, copier, ouvrirMien, jeterMien, garderMien, mesQuestionnaires } from './editeur.js';
import { identite, tempsInfos, tempsFiches } from './identite.js';
import { ficheQuiz, lieuAffiche } from './affiche.js';
import { bibliotheque, apercu } from './bibliotheque.js';
import { enSobre, estSobre, habiller, selon, teinteDe, VERDICTS, PACKS_SOBRES } from './style.js';

const ICI = ['localhost', '127.0.0.1'].includes(location.hostname); // sur l'ordinateur même, sans publication
const params = new URLSearchParams(location.search), scene = $('#scene'), barre = $('#barre');
// Le lieu, toujours parmi ceux de la version (Fun ou Corporate). À l'accueil : celui choisi avec le bouton « Décor », sinon celui de départ. En partie : celui de l'affiche du quiz,
// sauf si on en choisit un autre pour cette partie-là (choisiIci). « surprise » en tire un nouveau à chaque partie.
let tirage = null, choisiIci = null; const version = () => versionDe(params.get('decor') ? { decor: params.get('decor') } : reglages), lieu = (quiz = jeu.partie?.quiz) => { const L = LIEUX_DE[version()], c = params.get('decor') || (quiz ? decorPartie() : reglages.decor); if (c === 'surprise') return (tirage ||= L[Math.floor(Math.random() * L.length)]); return lieuDe(version(), c, quiz && lieuAffiche(quiz, L)); }, decorPartie = () => choisiIci ?? (reglages.decor === 'surprise' ? 'surprise' : '');
// Chaque version retient son dernier décor
const prendreVersion = (v) => { if (!estVersion(reglages.version) && reglages.decor) reglages[estSobre(reglages.decor) ? 'sobre' : 'festif'] ??= reglages.decor; reglages.version = v; reglages.decor = decorDe(reglages, v); params.delete('decor'); tirage = null; };
const jeu = (window.jeu = { partie: null, central: null, robots: [], piste: null, ajouterRobots: (n) => ajouterRobots(n) });
let etape = 'accueil', liste = [], reglages = { melange: true, vitesse: true, temps: 1, auto: true }, tacDit = 0, atelier = null;
// « enchaine » : la question suivante arrive seule. Au départ, oui. L'ancien nom, « auto », était toujours gardé à faux : on ne le lit plus.
try { const g = JSON.parse(localStorage.getItem('kwizz-reglages') || '{}'); Object.assign(reglages, g, { auto: params.has('auto') || g.enchaine !== false }); } catch { /* navigation privée */ }
// Le logo s'anime : on attend qu'il soit parti avec sa signature sonore, puis le décor se prépare en coulisse, par petits bouts, sans rien dessiner
let intro3D = !!document.getElementById('intro')?.childElementCount; const souffler = (f = (r) => setTimeout(r)) => new Promise(f);
// L'écran de choix d'abord. Pendant qu'on hésite, les deux décors possibles arrivent déjà
if (intro3D) { if (!params.get('decor')) for (const v of Object.keys(DEPART)) chargerDecor(lieuDe(v, estVersion(reglages.version) ? decorDe(reglages, v) : reglages.decor)); const v = await versionChoisie; if (!params.get('decor')) prendreVersion(v); }
habiller(lieu(null)); await chargerDecor(lieu(null)) || await chargerDecor(DEPART[version()]); if (intro3D) await depart;
// Hors partie, la petite troupe se fait entendre de temps en temps, un personnage à la fois : on sait qu'ils ont une voix, sans bavardage continu
let parleur = null, repit = 0; const bavarder = (V, ...a) => { const t = performance.now(); if (!jeu.partie && !atelier) { if (t < repit && !(V === parleur && t < repit - 5000)) return; if (t >= repit) { parleur = V; repit = t + 6500 + Math.random() * 4000; } } voix(V, ...a); };
const piste = (jeu.piste = new Piste($('#piste'), $('#etiquettes'), { surSon: bavarder, surBruit: effet, decor: lieu(null) })); piste.coulisse = intro3D;
// La piste s'éveille quand le logo est posé et que le décor est prêt. Qui passe l'intro a l'accueil tout de suite : le décor le rejoint en fondu
const quand = (nom) => souffler((r) => addEventListener(nom, r, { once: true })), eveil = intro3D ? Promise.all([quand('intro-finie'), quand('accueil-pret')]).then(() => { intro3D = false; piste.coulisse = !!$('.chez-joueur'); }) : null; document.documentElement.classList.toggle('decor-attend', intro3D); addEventListener('accueil-pret', () => document.documentElement.classList.remove('decor-attend'));
const garder = () => { try { localStorage.setItem('kwizz-reglages', JSON.stringify({ ...reglages, auto: undefined, enchaine: params.has('auto') ? reglages.enchaine : reglages.auto })); } catch { /* idem */ } }; if (intro3D && estVersion(reglages.version)) garder();

const SOUS_VOILE = ['intro', 'question', 'fiche', 'editeur', 'biblio', 'identite'];
function montrer(nom, ...contenu) { etape = nom.split(' ')[0]; bDecor.hidden = bStyle.hidden = bChrono.hidden = etape !== 'accueil'; piste.voiler(SOUS_VOILE.includes(etape)); document.body.dataset.etape = etape; scene.className = nom; scene.replaceChildren(...contenu.flat().filter(Boolean)); scene.scrollTop = 0; }
const plusTard = globalThis.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 60);
// Un portrait se fabrique quand la machine respire, pour ne jamais bloquer l'écran, et jamais pendant que le logo s'anime
const logoPose = eveil?.then(() => souffler((r) => setTimeout(r, 600)));
const photo = (fiche, o = {}) => { o.hd ??= !jeu.partie || jeu.partie.joueurs.size <= 10; const i = h('img', { alt: '' }), faire = () => plusTard(() => { i.src = portrait(fiche, o); }); if (intro3D) { i.src = `img/persos/${fiche.p}.webp`; logoPose.then(faire); } else faire(); return i; };

// ================= barre d'outils =================
const bSon = boutonSon({ exemple: () => piste.lieu?.D.bruits.juste }), bVue = pastille('affichage', 'Affichage', () => menuVue.togglePopover?.()), bMaison = pastille('maison', 'Retour à l’accueil', quitter), bPause = pastille('pause', 'Mettre en pause (touche P)', () => jeu.partie?.pauser()), bQR = pastille('qr', 'Afficher le code QR (touche Q)', () => montrerCarton(carton.hidden));
const bDecor = pastille('decor', 'Choisir le décor', () => panneauDecor()), bStyle = pastille('palette', 'Version du jeu : Fun ou Corporate', () => panneauStyle()), bChrono = pastille('sablier', 'Chrono d’atelier : un compte à rebours pour la classe', () => ouvrirAtelier()); bPause.hidden = bQR.hidden = bDecor.hidden = bStyle.hidden = bChrono.hidden = true; barre.append(bPause, bQR, bMaison, bChrono, bStyle, bDecor, bSon, bVue);

// ================= affichage =================
// Deux façons de voir le jeu, en plus du plein écran : piste et GSM côte à côte, ou piste seule. Le GSM du volet est un vrai GSM : il joue avec les autres.
const racine = document.documentElement, rem = () => parseFloat(getComputedStyle(racine).fontSize), plein = () => globalThis.pleinEcran?.(); addEventListener('plein-refuse', () => avis('Ce navigateur refuse le plein écran. Essaie la touche F11.', { icone: 'plein' }));
const onglets = h('div.volet-onglets'), pile = h('div.volet-pile'), volet = h('aside.volet', { 'aria-label': 'GSM', hidden: true }, onglets, pile); document.body.append(volet); let nGsm = 0;
const montrerGsm = (i) => [...pile.children, ...onglets.children].forEach((x) => { if (x.dataset.i) x.classList.toggle('la', x.dataset.i === String(i)); });
// Un GSM s'ouvre dans le style de la version en cours, avant même de connaître la partie
const style = () => (enSobre() ? `&lieu=${lieuActuel}` : '');
function ajouterGsm() {
  if (!jeu.partie) return; const i = ++nGsm, u = new URL('joueur.html', location.href); u.search = `?reseau=integre&joueur=${i}${style()}`; u.hash = jeu.partie.code;
  pile.append(h('iframe', { 'data-i': i, title: `GSM ${i}`, src: u.href, allow: 'autoplay' })); onglets.lastChild.before(h('button', { type: 'button', 'data-i': i, onclick: () => montrerGsm(i) }, `GSM ${i}`)); montrerGsm(i);
}
function majVolet() {
  const oui = racine.classList.contains('partage'); volet.hidden = !oui; if (!oui || !jeu.partie) { nGsm = 0; pile.replaceChildren(h('p', {}, 'Lance un quiz : un GSM apparaîtra ici, prêt à rejoindre la piste.')); onglets.replaceChildren(); return; }
  if (nGsm) return; pile.replaceChildren(); onglets.replaceChildren(h('button', { type: 'button', title: 'Ajouter un GSM', 'aria-label': 'Ajouter un GSM', onclick: ajouterGsm }, ico('plus'))); ajouterGsm();
}
function partager(oui) { racine.classList.toggle('partage', oui); majVolet(); majMenu(); dispatchEvent(new Event('resize')); }
const entree = (id, i, nom, aide, touche, f) => h('button', { type: 'button', 'data-v': id, onclick: () => { jouer('clic'); f(); } }, ico(i), h('span', {}, h('b', {}, nom), h('small', {}, aide)), h('kbd', {}, touche));
const menuVue = h('div.menu-vue', { popover: 'auto', 'aria-label': 'Affichage' }, entree('partage', 'affichage', 'Piste et GSM', 'Les deux vues côte à côte', 'G', () => partager(true)), entree('seule', 'decor', 'Piste seule', 'Le décor prend toute la fenêtre', 'D', () => partager(false))); document.body.append(menuVue);
const majMenu = () => { const etat = { partage: racine.classList.contains('partage'), seule: !racine.classList.contains('partage') }; [...menuVue.children].forEach((b) => b.setAttribute('aria-pressed', String(etat[b.dataset.v]))); }; majMenu();
// En plein écran, le curseur et les boutons du haut s'effacent quand la souris se repose
let immobile; addEventListener('pointermove', () => { document.body.classList.remove('immobile'); clearTimeout(immobile); immobile = setTimeout(() => document.fullscreenElement && !menuVue.matches(':popover-open') && !$('.chez-joueur') && document.body.classList.add('immobile'), 3200); });

async function quitter() {
  if (atelier) { if (atelier.lance && !(await confirmer('Arrêter le chrono ?', 'Le temps restant sera perdu.', 'Arrêter'))) return; fermerAtelier(); return accueil(); }
  const p = jeu.partie; if (!p) return accueil(); if (p.joueurs.size && p.phase !== 'podium' && !(await confirmer('Quitter la partie ?', 'Les GSM seront déconnectés et les points effacés.', 'Quitter'))) return;
  fermerPartie(); accueil();
}
function fermerPartie() { bruitages(true); fermerFiche(); rangerMedia(); prevoir(null); jeu.robots.forEach((r) => r.fermer()); jeu.robots = []; jeu.central?.fermer(); jeu.central = jeu.partie = null; majVolet(); piste.oublier(); piste.ranger(); piste.vider(); arreterMusique(); imposer(null); piste.tendre(0); document.body.classList.remove('tendu'); montrerCarton(false); majPause(); choisiIci = null; }

// ================= accueil =================
// Sept figurants attendent sur la piste. Au cinéma et à la bibliothèque, ce sont des humains.
let casting = 0;
async function figurants() {
  const moi = ++casting, ou = lieuActuel || lieu(null), K = estSobre(ou) ? PACKS_SOBRES : DU_LIEU[ou]; if (K) await chargerPacks(K); if (moi !== casting || jeu.partie || etape !== 'accueil') return;
  piste.vider(); let i = 0; for (const p of (K ? K.flatMap((k) => pack(k).ids) : Object.keys(PERSONNAGES).filter((p) => !PERSONNAGES[p].pion)).sort(() => Math.random() - 0.5).slice(0, 7)) { if (intro3D) { await souffler(); if (moi !== casting) return; } piste.ajouter(`v${i++}`, hasard(p, undefined, TENUES_LIEU[lieuActuel])); } piste.ronde(undefined, { r: 4.9, max: 1.35 });
}
// Le premier écran : le logo et trois portes. Le reste se découvre derrière chacune.
const porte = (nom, aide, i, c, f, classe = '') => h('button.porte.ticket', { type: 'button', class: classe, style: { '--c': c }, onclick: () => { jouer('choix'); f(); } }, ico(i), h('span', {}, h('b', {}, nom), h('small', {}, aide)));
// Changer de page ferait sauter le plein écran. Dans ce cas, l'écran du joueur s'ouvre par-dessus l'accueil ; la piste et la musique se reposent en attendant.
function rejoindre() {
  const src = `joueur.html?${`${LOCAL ? '&reseau=local' : ''}${style()}`.slice(1)}`.replace(/\?$/, ''); if (!document.fullscreenElement) { location.href = src; return; }
  const dormir = (oui) => { scene.inert = barre.inert = piste.coulisse = oui; silence(oui); };
  const f = h('iframe', { src, title: 'Rejoindre une partie', allow: 'autoplay; fullscreen; encrypted-media; clipboard-write; screen-wake-lock', onload: () => {
    const w = f.contentWindow; w.document.documentElement.classList.add('chez'); w.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f' && !e.target.closest?.('input, textarea, dialog') && !e.ctrlKey && !e.metaKey && !e.altKey) plein(); }); w.focus();
  } });
  const chez = h('div.chez-joueur', {}, f, pastille('maison', 'Retour à l’accueil', () => { chez.remove(); dormir(false); $('.porte.ami')?.focus({ preventScroll: true }); })); document.body.append(chez); dormir(true);
}
async function accueil() {
  const chezSoi = lieu(null); if (lieuActuel !== chezSoi) allerAu(chezSoi); // dès l'accueil, le décor retenu a son fond sonore, ses musiques et ses manières. Après une partie, on le retrouve
  piste.oublier(); piste.vider(); piste.annoncer('Pickwizz !'); piste.chrono(1, { regime: 'fete' }); piste.feux.cible = 1; piste.noms(false); piste.vue('accueil'); bMaison.hidden = true;
  montrer('accueil', h('div.panneau-accueil', {}, h('h1', {}, h('button.vers-choix', { type: 'button', title: 'Changer de version : Fun ou Corporate', 'aria-label': 'Pickwizz. Changer de version : Fun ou Corporate', onclick: retourAuChoix }, h('img.logo.fete', { src: 'img/logo.svg', alt: '' }), h('img.logo.noble', { src: 'img/logo-corporate.webp', alt: '' }))), h('div.portes', {}, porte('Jouer', 'Choisis un quiz et lance la partie', 'lecture', 'var(--framboise)', () => biblio(), 'grande'), porte('Créer un quiz', 'Tes questions, tes images, ton décor', 'ecrire', 'var(--roi)', () => creer(accueil)),
    porte('Rejoindre une partie', 'Avec le code affiché à l’écran', 'gsm', 'var(--menthe-f)', rejoindre, 'ami'))));
  const ouverture = intro3D; if (ouverture) dispatchEvent(new Event('accueil-visible')); const pretes = figurants(); if (ouverture) pretes.then(() => piste.preparer()).catch(() => {}).then(() => dispatchEvent(new Event('accueil-pret'))); // à l'ouverture, les portes d'abord, les personnages ensuite
}

// ================= la bibliothèque =================
// « Communauté » : les quiz publiés avec le jeu. « Mes quiz » : ceux de ce navigateur et, sur l'ordinateur même, ceux du dossier « Mes questionnaires ».
// Sans accessoire ni pose, le portrait tout prêt suffit ; sinon on va chercher son pack, puis on le photographie
const CADRE_VEDETTE = { visage: 'visage_vedette', pied: 'pied_vedette' }, arrange = (f) => !!f.pose || EMPLACEMENTS.some((e) => f[e.id]) || Object.keys(f).some((k) => !['p', 'robe'].includes(k) && f[k] && !EMPLACEMENTS.some((e) => e.id === k));
const portraitDe = (f) => {
  const i = h('img', { src: `img/persos/${f.p}.webp`, alt: '' }), k = famille(f.p), faire = () => { const v = vedetteSure(f), p = v.pose || {}; delete v.pose; try { i.src = portrait(v, { taille: 320, tout: true, cadre: CADRE_VEDETTE[p.cadre] || 'vedette', mood: p.mood || '', mode: p.mood ? 'repos' : 'repondu', ...(p.angle !== undefined && { angle: p.angle * Math.PI / 180 }) }); } catch { /* le portrait tout prêt reste */ } };
  if (arrange(f) || (f.robe && charge(k))) (charge(k) ? Promise.resolve(true) : chargerPacks([k]).then(([ok]) => ok)).then((ok) => ok && PERSONNAGES[f.p] && (intro3D ? logoPose.then(() => plusTard(faire)) : plusTard(faire))); return i;
};
let dossier = []; const lireListe = async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
async function charger(encore) { if (!liste.length || encore) try { liste = await lireListe('quiz/index.json'); } catch { liste = []; } if (ICI && !dossier.length) try { dossier = await lireListe('quiz/perso.json'); } catch { /* pas de questionnaires personnels */ } }
// La fiche d'un quiz du dossier se complète ici, sans toucher au fichier
const FICHES = 'kwizz-identites', notees = () => { try { return JSON.parse(localStorage.getItem(FICHES) || '{}'); } catch { return {}; } };
async function biblio(onglet) {
  const [ici] = await Promise.all([mesQuestionnaires(), charger()]), F = notees(); bMaison.hidden = true;
  bibliotheque({ montrer, portraitDe, onglet, miens: [...ici, ...dossier.map((q) => ({ ...q, ...F[q.id] }))], communaute: liste, retour: accueil, creer: () => creer(() => biblio('miens')), importer: () => fichier.click(), convertir: () => convertir(), voir });
}
function voir(q) {
  chargerDecor(lieu(q)); // pendant qu'on lit l'affiche, son décor arrive déjà
  apercu(q, { portraitDe, lancer: () => choisir(q), questions: async () => (await lireQuiz(q)).questions, actions: q.mien ? [{ t: 'Modifier', i: 'ecrire', f: () => modifier(q) }, { t: 'Proposer à la communauté', i: 'envoyer', f: () => proposer(q) }, { t: 'Enregistrer le fichier', i: 'telecharger', f: async () => emporter(await illustrer(await ouvrirMien(q.id))) }, { t: 'Supprimer', i: 'poubelle', f: () => supprimer(q) }]
    : [{ t: 'Faire ma version', i: 'dupliquer', f: () => modifier(q) }, q.fichier && { t: 'Modifier la fiche', i: 'fiche', f: () => noter(q) }] });
}
async function supprimer(q) { if (await confirmer('Supprimer ce quiz ?', `« ${q.titre} » sera effacé de cet ordinateur, avec ses illustrations. C’est définitif, sauf si tu en as gardé le fichier.`, 'Supprimer')) { await jeterMien(q.id); biblio('miens'); } }
async function noter(q) { const z = { ...q }; if (await ficheQuiz(z, { montrer, portraitDe, fin: 'Garder la fiche' })) { try { localStorage.setItem(FICHES, JSON.stringify({ ...notees(), [q.id]: { titre: z.titre, sujet: z.sujet, vedette: z.vedette, ...identite(z) } })); } catch { avis('Ce navigateur ne garde rien en navigation privée.', { icone: 'fiche' }); } } biblio('miens'); }
async function creer(retour) { const z = neuf(); bMaison.hidden = true; if (await ficheQuiz(z, { montrer, portraitDe, nouveau: true })) { await garderMien(z); editer(z); } else retour(); }
// Avant de rejoindre la communauté, un quiz est contrôlé, puis relu par une IA
async function proposer(q) { const { panneauProposer } = await import('./proposer.js'); const z = await illustrer(await ouvrirMien(q.id)); panneauProposer(z, { ici: ICI, corriger: (i) => editer(z, i), completer: async () => { if (await ficheQuiz(z, { montrer, portraitDe, fin: 'Garder la fiche' })) await garderMien(z); await biblio('miens'); proposer(q); }, ajoute: async () => { await charger(true); biblio('communaute'); } }); }
// Un document devient un quiz : ses questions, la fiche, puis l'atelier, ouvert sur la première question à compléter
async function convertir(f) {
  const { panneauConvertir } = await import('./importer.js'); panneauConvertir({ f, pickwizz: ouvrirQuiz, suite: async (r) => {
    const z = { ...neuf(), titre: r.titre, questions: r.questions.map(({ coupee, ...q }) => ({ ...vierge(q.type), ...q, choix: [0, 1, 2, 3].map((k) => q.choix[k] || '') })) }; bMaison.hidden = true;
    if (await ficheQuiz(z, { montrer, portraitDe, nouveau: true, fin: 'Voir les questions' })) { await garderMien(z); editer(z, Math.max(0, z.questions.findIndex(manque))); } else biblio('miens');
  } });
}
const fichier = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
  const f = fichier.files[0]; fichier.value = ''; if (!f) return; if (!/\.json$/i.test(f.name)) return convertir(f); let q; try { q = JSON.parse(await f.text()); } catch { return avis('Ce fichier est abîmé : je ne peux pas lire ce quiz.', { icone: 'dossier' }); }
  if (q?.questions?.some?.((x) => Array.isArray(x?.choices)) || Array.isArray(q)) return convertir(f); ouvrirQuiz(q);
} }); document.body.append(fichier);
async function ouvrirQuiz(q) {
  choisiIci = null;   const { erreurs, quiz } = verifierQuiz(q); if (!quiz) return feuillet('Ce quiz a besoin d’un coup de main', [h('ul', {}, erreurs.slice(0, 12).map((e) => h('li', {}, e)))]); await illustrer(quiz);
  if (q.vedette?.p) await chargerPacks([famille(q.vedette.p)]); const vu = { ...quiz, vedette: q.vedette?.p && PERSONNAGES[q.vedette.p] ? vedetteSure(q.vedette) : hasard(), n: quiz.questions.length, duree: quiz.questions.reduce((s, x) => s + x.duree, 0), infos: tempsInfos(quiz.questions), ...tempsFiches(quiz.questions) };
  apercu(vu, { portraitDe, lancer: async () => demarrer(await preparerPacks(quiz)), questions: async () => quiz.questions, actions: [{ t: 'Garder dans « Mes quiz »', i: 'plus', f: async () => { const z = await copier({ ...quiz, vedette: vu.vedette }); z.titre = quiz.titre; await garderMien(z); biblio('miens'); avis('Ce quiz est rangé dans « Mes quiz ».', { icone: 'coche' }); } }] });
}
const lireQuiz = async (q) => { if (q.mien) return ouvrirMien(q.id); const r = await fetch(q.fichier ? encodeURI(q.fichier) : `quiz/${q.id}.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
const entrer = async (quiz) => { await preparerPacks(quiz); if (jeu.partie) { jeu.partie.recommencer(quiz); imposer(quiz.musique); allerAu(lieu()); offrir(); salon(); } else demarrer(quiz); };
// Écrire ou modifier un questionnaire. Depuis le salon, les GSM restent en ligne et retrouvent la version à jour.
async function editer(z, i = 0) { bMaison.hidden = true; piste.oublier(); piste.ranger(); piste.noms(false); await ecrire(z, { montrer, i, fiche: () => ficheQuiz(z, { montrer, portraitDe, fin: 'Garder la fiche' }), surFin: async (quiz, lancer) => { if (jeu.partie && !lancer) { if (quiz) return entrer(quiz); avis('Il reste des questions à compléter : la partie garde la version d’avant.', { icone: 'questions', duree: 6 }); return salon(); } if (lancer) return entrer(quiz); biblio('miens'); } }); }
async function modifier(q) {
  try { const lu = await lireQuiz(q); if (q.mien) return editer(lu); const { quiz, erreurs } = verifierQuiz(lu); if (!quiz) throw new Error(erreurs[0]); retrouver(await illustrer(quiz)); editer(await copier({ ...quiz, vedette: q.vedette, couleur: q.couleur })); avis('Tu travailles sur une copie : l’original ne change pas.', { icone: 'dupliquer', duree: 6 }); } catch (e) { avis(`Impossible d’ouvrir « ${q.titre} » : ${e.message}`, { icone: 'dossier' }); }
}
async function modifierCelui() { const { quiz } = jeu.partie; if (quiz.mien) return editer(await ouvrirMien(quiz.id)); editer(await copier(quiz)); avis('Tu travailles sur une copie : l’original ne change pas.', { icone: 'dupliquer', duree: 6 }); }
async function choisir(q) {
  if (q.manque) return modifier(q);
  try { const { quiz, erreurs } = verifierQuiz(await lireQuiz(q)); if (!quiz) throw new Error(erreurs[0]); for (const k of ['vue', 'theme']) quiz[k] ??= q[k]; /* la fiche complétée dans la bibliothèque compte aussi */ await illustrer(quiz); choisiIci = null; await entrer(quiz); } catch (e) { avis(`Impossible d’ouvrir « ${q.titre} » : ${e.message}`, { icone: 'dossier' }); }
}

// ================= partie et réseau =================
// Lancé depuis l'ordinateur, le jeu garde les questionnaires ici et envoie les GSM sur la page en ligne : le code suffit à les relier.
const EN_LIGNE = 'https://bouchat-marieange.github.io/Pickwizz/', ailleurs = !LOCAL && ICI;
const adresse = (sceau = '') => { const u = new URL('joueur.html', ailleurs ? EN_LIGNE : location.href); u.search = LOCAL ? '?reseau=local' : ''; if (enSobre()) u.searchParams.set('lieu', lieuActuel); /* le téléphone s'ouvre déjà dans le bon style */ u.hash = jeu.partie.code + sceau; return u; };
if (ICI) setInterval(() => fetch('icone.svg', { method: 'HEAD' }).catch(() => {}), 60000); // le petit serveur sait ainsi que le jeu est encore ouvert

// Seuls les packs choisis pour ce quiz sont chargés, ici comme sur les GSM
async function preparerPacks(quiz) { tirage = null; retrouver(quiz, lieu(quiz)); if (!quiz.packs.every(charge)) { const t = setTimeout(() => avis('Les personnages se préparent…', { icone: 'corps' }), 700); await chargerPacks(quiz.packs); clearTimeout(t); } return quiz; }
const offrir = (pid) => { const m = { t: 'offre', ...jeu.partie.offre(), lieu: lieuActuel }; if (pid) jeu.central?.envoyer(pid, m); else jeu.central?.tous(m); };
async function changerPacks(quiz) { await chargerPacks(quiz.packs); if (jeu.partie?.quiz !== quiz) return; jeu.partie.reviser(); offrir(); diffuser(); }
// Le décor vient de changer : les personnages proposés suivent, sauf si on les a choisis soi-même
function suivreLieu() { const q = jeu.partie?.quiz; if (!q) return figurants(); const avant = JSON.stringify([q.packs, q.parmi, q.verrous]); retrouver(q, lieuActuel); if (JSON.stringify([q.packs, q.parmi, q.verrous]) !== avant) changerPacks(q); }

function demarrer(quiz) {
  const code = params.get('code') || nouveauCode(), p = (jeu.partie = new Partie({ quiz, code, reglages })); imposer(quiz.musique); piste.vider(); allerAu(lieu());
  p.surChange = (phase) => { bruitages(!['intro', 'question', 'fiche'].includes(p.phase)); /* une question à l'écran : seule la musique reste */ if (!['pause', 'temps', 'extrait', 'gel', 'reprise'].includes(phase)) couperVoix(); majPause(phase); if (['salon', 'intro', 'classement', 'podium', 'fiche'].includes(phase)) fermerFiche(); ({ salon, intro, question, resultat, fiche: ficheEnJeu, classement, podium })[phase]?.(); if (phase !== 'question') rangerMedia(phase); if (['pause', 'temps', 'gel', 'reprise'].includes(phase)) majChrono(true); if (phase === 'extrait') majExtrait(); diffuser(); };
  p.surJoueur = (quoi, j) => {
    if (quoi === 'arrive') { piste.ajouter(j.pid, j.avatar, j.nom); preparer(j.avatar.p); regrouper(); jouer('arrive'); if (etape !== 'salon') avis(`${j.nom} ${selon('rejoint la piste', 'a rejoint la partie')}`, { icone: 'personnes' }); }
    if (quoi === 'change') piste.changer(j.pid, j.avatar, j.nom); if (quoi === 'part') { piste.retirer(j.pid); regrouper(); jouer('part'); }
    if (quoi === 'change') preparer(j.avatar.p); if (quoi === 'repond') { piste.mode(j.pid, 'repondu'); jouer('repondu', p.nRepondu); } if (quoi === 'corrige') return; majCompteurs(); majPresents();
  };
  p.surSuper = () => chargerSupers();
  p.surGain = (j, l) => { gains.push({ j, l }); };
  jeu.central = new Central(code, { surMessage: recevoir, surPresence: (pid, oui) => { p.presence(pid, oui); }, surEtat: (e) => { jeu.etat = e; majReseau(); } });
  salon(); prevoir(quiz.questions[0]); majVolet(); if (params.has('robots')) ajouterRobots(+params.get('robots') || 5);
}
function recevoir(pid, m) {
  const p = jeu.partie; if (!p) return; const j = p.joueurs.get(pid);
  if (m.t === 'coucou') { if (p.exclus.has(pid)) return jeu.central?.envoyer(pid, { t: 'non', pourquoi: 'exclu' }); if (!j && (p.reglages.verrou || p.joueurs.size >= MAX_JOUEURS)) return jeu.central?.envoyer(pid, { t: 'non', pourquoi: p.reglages.verrou ? 'verrou' : 'plein' }); return offrir(pid); }
  if (m.t === 'bonjour') { const r = p.rejoindre(pid, m.nom, m.avatar, m.acquis); if (m.acquis?.some?.((x) => String(x).startsWith('mood:'))) chargerSupers(); if (r.erreur) return jeu.central?.envoyer(pid, { t: 'non', pourquoi: r.erreur }); return envoyer(pid); }
  if (!j) return envoyer(pid); if (m.t === 'avatar') { p.tenue(pid, m.avatar); return envoyer(pid); }
  if (m.t === 'emote' && EMOTES.includes(m.q) && (['salon', 'podium'].includes(p.phase) || (p.moodsOuverts && p.phase !== 'intro' && (p.phase !== 'question' || j.rep)))) { if (p.souffle(pid)) piste.geste(pid, m.q); }
  if (m.t === 'mood' && p.mood(pid, m.q)) piste.mood(pid, m.q, p.fort(pid));
  if (m.t === 'rep') { p.repondre(pid, m.r, m.n); envoyer(pid); }
  if (m.t === 'montre' && Date.now() - (j.montre || 0) > 900) { j.montre = Date.now(); repondre(p, m, { ici: ICI && !LOCAL }).then((r) => r && jeu.partie === p && jeu.central?.envoyer(pid, r)).catch(() => {}); } // qui joue de loin réclame l'image, l'extrait ou la fiche
}
const envoyer = (pid) => jeu.central?.envoyer(pid, { t: 'vue', v: { ...jeu.partie.vue(pid), lieu: lieuActuel, ...(tenueDuLieu && { ton: tenueDuLieu }) } }); // ton : les GSM aussi se font discrets à la bibliothèque
let tour = 0; // le rappel régulier : à cent joueurs, un quart de la salle à la fois, pour ne pas inonder le relais
function diffuser(rappel = false) { const p = jeu.partie; if (!p) return; const l = p.presents, k = rappel ? Math.max(1, Math.ceil(l.length / 25)) : 1; if (rappel) tour++; l.forEach((j, i) => { if (i % k === tour % k || k === 1) envoyer(j.pid); }); jeu.robots.forEach((r) => r.voir(p)); }
setInterval(() => diffuser(true), 3000); // filet de sécurité : le relais de secours peut perdre un message
function ajouterRobots(n) { for (let i = 0; i < n; i++) setTimeout(() => { if (!jeu.partie) return; const r = new Robot(recevoir); jeu.robots.push(r); r.voir(jeu.partie); }, i * 260); }
let regroupe; function regrouper() { clearTimeout(regroupe); regroupe = setTimeout(() => { if (['salon', 'question', 'intro', 'classement'].includes(etape)) { const p = jeu.partie, l = p ? [...p.joueurs.keys()] : undefined; piste.ronde(l, { max: 1.35, mode: etape === 'question' ? 'pense' : 'repos' }); if (etape === 'question') p.joueurs.forEach((j) => j.rep && piste.mode(j.pid, 'repondu')); } }, 120); }

// ================= revenir dans la partie, et pause =================
// Le bouton « code QR » affiche un carton à la demande : qui a fermé la page par erreur rescanne et retrouve ses points.
function codeQR() {
  const qr = h('div.qr', { role: 'img', 'aria-label': 'Code QR pour rejoindre la partie' }); Promise.all([import('qrcode'), jeu.central?.sceau]).then(([{ default: Q }, sceau]) => { const q = Q(0, 'M'); q.addData(adresse(sceau).href); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }).catch(() => { qr.textContent = 'Code QR indisponible : utilise l’adresse.'; }); return qr;
}
// L'adresse à taper : /j ouvre l'entrée Fun, /c l'entrée Corporate
const raccourci = () => (enSobre() ? 'c' : 'j');
const adresseCourte = () => { const u = adresse(); return h('p.adresse', {}, h('span', {}, `${u.host}/`), h('wbr'), h('span', {}, new URL(raccourci(), u).pathname.slice(1))); }, epele = (c) => h('p.code', { 'aria-label': [...c].join(' ') }, c);
const inviter = async () => { const sceau = await jeu.central?.sceau || '', u = adresse(sceau), c = adresse(); u.searchParams.set('loin', ''); u.search = u.search.replace('loin=', 'loin'); panneauInvitation({ lien: u.href, code: jeu.partie.code, court: `${c.host}${new URL(raccourci(), c).pathname}`, local: LOCAL }); }, bInviter = () => bouton(selon('Inviter des amis', 'Partager le lien'), inviter, { icone: 'inviter', classe: 'inviter' });
const carton = h('aside.carton', { hidden: true, 'aria-label': 'Pour rejoindre la partie ou y revenir' }); document.body.append(carton);
function montrerCarton(oui) { const p = jeu.partie; oui &&= !!p && p.phase !== 'salon' && !p.gel; carton.hidden = !oui; bQR.setAttribute('aria-pressed', String(oui)); bQR.title = oui ? 'Cacher le code QR (touche Q)' : 'Afficher le code QR (touche Q)'; bQR.setAttribute('aria-label', bQR.title); if (oui) carton.replaceChildren(codeQR(), h('p', {}, selon('Scanne, ou va sur', 'Scannez, ou rendez-vous sur')), adresseCourte(), h('p', {}, selon('et tape', 'puis saisissez')), epele(p.code)); else carton.replaceChildren(); }
// En pause, le code passe en grand et tout s'arrête : chrono, piste, musique, voix, extrait et GSM
let ecranPause = null, voixCoupee = false; const patienter = minuterie(() => jeu.partie?.gel);
function majPresents() { const e = ecranPause && $('.pause-n', ecranPause); if (!e) return; const L = [...jeu.partie.joueurs.values()], A = L.filter((j) => !j.present).map((j) => j.nom); e.textContent = `${selon(pluriel(L.length - A.length, 'joueur en piste', 'joueurs en piste'), pluriel(L.length - A.length, 'personne connectée', 'personnes connectées'))}${A.length ? `. À reconnecter : ${A.slice(0, 5).join(', ')}${A.length > 5 ? ` et ${A.length - 5} de plus` : ''}` : ''}.`; }
function majPause(phase) {
  const p = jeu.partie, oui = !!p?.gel; bPause.hidden = bQR.hidden = !p || p.phase === 'salon'; if (bQR.hidden || oui) montrerCarton(false); if (oui === !!ecranPause) return;
  piste.gel = oui; document.body.classList.toggle('gel', oui); bPause.replaceChildren(ico(oui ? 'lecture' : 'pause')); bPause.title = oui ? 'Reprendre (touche P)' : 'Mettre en pause (touche P)'; bPause.setAttribute('aria-label', bPause.title);
  if (oui) {
    voixCoupee = parle; couperVoix(); ficheOuverte?.arreter(); if (p.extrait) media?.l?.arreter?.(); silence(true); const b = bouton('Reprendre', () => p.pauser(), { icone: 'lecture', classe: 'grand', son: null });
    ecranPause = h('section.pause-piste', { role: 'dialog', 'aria-label': 'Partie en pause' }, h('div.pause-c.ticket', {}, codeQR(), h('div.pause-t', {}, h('h1', {}, 'Pause'), h('p', {}, selon('Pour revenir dans la partie, scanne le code ou va sur', 'Pour revenir dans la partie, scannez le code ou rendez-vous sur')), adresseCourte(), h('p', {}, selon('et tape', 'puis saisissez')), epele(p.code), h('p.pause-n', { 'aria-live': 'polite' }), b))); document.body.append(ecranPause); majPresents(); b.focus({ preventScroll: true }); return;
  }
  ecranPause.remove(); ecranPause = null; silence(extraitParle(p)); if (phase !== 'reprise') return;
  // Ce qui a été coupé reprend : l'extrait où il en était, la lecture à voix haute depuis le début
  if (p.extrait) media?.l?.lire(); else if (p.phase === 'intro' && voixCoupee) { lireQuestion(p, p.q); p.lecture = parle ? p.lecture + (p.t() - p.quand) / 1000 : 0; } else if (p.phase === 'fiche' && voixCoupee) lireFiche(p); else if (p.phase === 'question' && p.lu) { lues = null; if (!lireReponses(p, p.q)) p.lire(false); }
}

// ================= salon =================
async function salon() {
  const p = jeu.partie; bMaison.hidden = false; piste.oublier(); piste.ranger(); piste.annoncer(p.code); piste.chrono(1, { regime: 'fete' }); piste.feux.cible = 1; piste.tendre(0); piste.vue('salon'); piste.noms(true); piste.ronde([...p.joueurs.keys()], { max: 1.35 });
  gains.length = 0;
  montrer('salon', h('div.invitation.ticket', {}, codeQR(), h('div.invitation-t', {}, h('p', {}, selon('Scanne le code, ou va sur', 'Scannez le code, ou rendez-vous sur')), adresseCourte(), h('p', {}, selon('et tape', 'puis saisissez')), epele(p.code), h('p.reseau', {}), bInviter())),
    h('div.salon-bas', {}, h('div.salon-quiz', {}, h('h2', {}, typo(p.quiz.titre)), h('p.compte', {}), h('p.voix-etat', { 'aria-live': 'polite' }), h('div.conseil-l', {}, conseilFiches())), h('div.salon-boutons', {}, bouton('Joueurs', panneauJoueurs, { icone: 'personnes', classe: 'papier' }), bouton('Préparer', panneauPreparer, { icone: 'reglages', classe: 'papier', titre: 'Personnages, décor, lecture, réglages…' }), bouton('Lancer la partie', () => suite(), { icone: 'lecture', classe: 'grand lancer', son: null }))));
  majCompteurs(); majReseau(); enregistrerVoix(); attenuer(0.8); if (eveille()) lancerMusique('cuistax');
}
// Tout ce qui se règle avant de jouer, à un seul endroit. Rien n'est obligatoire : le quiz arrive prêt.
function panneauPreparer() {
  const q = jeu.partie.quiz, n = q.questions.filter((x) => x.image || x.video).length, L = [['palette', 'Version du jeu', enSobre() ? 'Corporate : pions, lieux sobres' : 'Fun : personnages et fête', panneauStyle], ['corps', enSobre() ? 'Pions' : 'Personnages', pluriel(q.packs.length, 'pack au choix', 'packs au choix'), () => panneauPacks(q, changerPacks, lieuActuel)], ['decor', 'Décor', NOMS_DECORS[lieuActuel].nom, panneauDecor], ['note', 'Musique', direMusique(pisteChoisie()).nom, panneauMusique], ['voix', 'Lecture à voix haute', 'Qui lit les questions, et avec quelle voix', () => panneauVoix({ question: q.questions[0], questions: q.questions, surFermer: enregistrerVoix })], ['reglages', 'Règles du jeu', 'Points, temps, ordre des réponses', panneauReglages],
    ['image', 'Illustrations', n ? pluriel(n, 'image ou vidéo', 'images et vidéos') : 'Aucune pour l’instant', () => panneauIllustrations(q)], ['ecrire', 'Questions', `Relire ou modifier les ${q.questions.length}`, modifierCelui], avecFiches(q) && ['fiche', 'Fiches en PDF', 'À imprimer ou à distribuer', fichesPDF]].filter(Boolean);
  const d = feuillet('Préparer la partie', h('div.prep-l', {}, L.map(([i, nom, aide, f]) => h('button', { type: 'button', onclick: () => { jouer('clic'); d.fermer(); setTimeout(f, 170); } }, ico(i), h('span', {}, h('b', {}, nom), h('small', {}, aide))))), { classe: 'prep' });
}
// Dès le salon, les questions et les réponses s'enregistrent avec la voix choisie : en jeu, elles partent sans attendre
const enregistrerVoix = () => { const p = jeu.partie; if (p?.phase === 'salon') preparerQuiz(p.quiz.questions, (t) => { const e = $('.voix-etat'); if (e && jeu.partie === p) e.textContent = t; }); };
function majReseau() { const e = $('.reseau'); if (!e) return; const x = jeu.etat || {}, clos = jeu.partie?.reglages.verrou, ok = x.direct || x.relais || x.local; e.classList.toggle('ok', !!ok && !clos); e.textContent = clos ? selon('La piste est fermée aux nouveaux', 'Inscriptions closes') : ok ? (x.direct || x.local ? selon('La piste est ouverte', 'Connexion ouverte') : selon('La piste est ouverte (liaison de secours)', 'Connexion ouverte (liaison de secours)')) : 'Connexion en cours…'; }
function majCompteurs() {
  const p = jeu.partie; if (!p) return; const c = $('.salon .compte'), n = p.presents.length; if (c) c.textContent = n ? selon(`${pluriel(n, 'joueur')} en piste`, pluriel(n, 'personne connectée', 'personnes connectées')) : selon('La piste est vide. Les premiers GSM peuvent se connecter.', 'En attente des premières connexions.'); const b = $('.lancer'); if (b) b.disabled = !n;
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
let tenueDuLieu = null; function allerAu(id) { const pose = piste.decorer(id); ambiance(id); lieuActuel = id; tenueDuLieu = manieres(id); if (jeu.partie) jeu.partie.lieu = id; for (const f of pile.querySelectorAll('iframe')) f.contentWindow?.gsm?.habiter(id); /* un GSM du volet encore à l'entrée change d'habit aussi */ return pose; }
// Un quiz se joue du début à la fin dans le même décor : il ne change que si on en choisit un autre
let lieuActuel = ''; const gains = [];
// ================= ce qui vient d'être gagné =================
const nomGain = (x) => (x.includes(':') ? ACCESSOIRES[x.split(':')[0]][x.split(':')[1]]?.nom : nomDe(x));
function annoncerGains() {
  const l = gains.splice(0); if (!l.length) return; jouer('deblocage'); document.querySelectorAll('.gains-piste').forEach((e) => e.remove());
  const carte = ({ j, l: x }, i) => { const f = x.filter((y) => !y.includes(':')), entiere = f.length > 1; return h('div.gain-piste', { style: { '--i': i, '--c': f.length ? pack(famille(f[0])).c : 'var(--jaune)' } }, h('span.gain-vue', {}, f.length ? f.slice(0, 3).map((p) => photoPerso(p)) : ico('cadeau')), h('p', {}, h('b', {}, j.nom), entiere ? ' débloque toute la famille' : ' débloque', h('strong', {}, entiere ? typo(pack(famille(f[0])).nom) : nomGain(x[0])))); };
  const bon = [...scene.querySelectorAll('.colonnes .rep')].findIndex((r) => r.classList.contains('bon')); // du côté où personne ne fait la fête
  const T = $('.resultat .question-haut'), droite = ['multi', 'ordre'].includes(T && jeu.partie.q?.type) || (bon >= 0 && bon < 2), n = T && !droite ? 2 : 3; // à gauche, les cartes se rangent sous la question et son anecdote
  const e = h('div.gains-piste', { role: 'status', class: droite ? 'a-droite' : '', style: T && !droite ? { top: `${T.offsetTop + T.offsetHeight + 0.7 * rem()}px` } : {} }, l.slice(0, n).map(carte), l.length > n && h('p.gain-reste', {}, `et ${pluriel(l.length - n, 'autre surprise', 'autres surprises')} sur les GSM`)); scene.append(e);
}
function poserDecor(id) { reglages.version = version(); if (jeu.partie) choisiIci = id; else reglages.decor = reglages[reglages.version === 'corporate' ? 'sobre' : 'festif'] = id; params.delete('decor'); tirage = null; garder(); allerAu(lieu()); suivreLieu(); }
function poserVersion(v) { prendreVersion(v); garder(); const pose = Promise.all([allerAu(lieu()), suivreLieu()]); if (jeu.partie && etape === 'salon') salon(); /* l'invitation et son code QR changent de style aussi */ return pose; }
// Un clic sur le logo de l'accueil ramène au choix de l'ouverture. Pendant ce temps, la piste se repose et l'autre lieu arrive déjà
async function retourAuChoix() {
  const avant = version(), autre = avant === 'corporate' ? 'gamification' : 'corporate'; if (intro3D || scene.inert) return; jouer('choix'); scene.inert = barre.inert = true; chargerDecor(lieuDe(autre, decorDe(reglages, autre)));
  await rechoisir(avant, async (v) => { if (v !== avant) await poserVersion(v); piste.coulisse = false; }, () => { piste.coulisse = true; }); piste.coulisse = scene.inert = barre.inert = false; $('.vers-choix')?.focus({ preventScroll: true });
}
function panneauDecor() { const q = jeu.partie?.quiz, c = q ? decorPartie() : reglages.decor; panneauDecors({ choisi: lieux().includes(c) || c === 'surprise' ? c : q ? '' : lieuActuel, prevu: q && lieuAffiche(q), choisir: poserDecor }); }
// Fun ou Corporate : le décor, les pièces, les musiques, les sons, l'écran et les téléphones changent ensemble. C'est le même choix qu'à l'ouverture.
function panneauStyle() {
  const carte = (v, phrase, c, oui = (v === 'corporate') === enSobre(), d = decorDe(reglages, v)) => h('button.lieu', { type: 'button', role: 'radio', 'aria-checked': String(oui), style: { '--c': c }, onclick: () => { jouer('choix'); if (!oui) poserVersion(v); f.fermer(); } }, h('span.lieu-vue', {}, h('img', { src: `img/decors/${lieuDe(v, d)}.webp`, alt: '', width: 440, height: 248 })), h('b', {}, v === 'corporate' ? 'Corporate' : 'Fun'), h('small', {}, phrase));
  const f = feuillet('Version du jeu', [h('div.lieux.deux-styles', { role: 'radiogroup', 'aria-label': 'Version du jeu' }, carte('gamification', `Personnages animés, ${LIEUX_DE.gamification.length} décors pleins de surprises, toutes les musiques. Pour la classe et les amis.`, '#E8384F'), carte('corporate', `Pions de bois, de verre, de métal ou de pierre, ${LIEUX_DE.corporate.length} lieux sobres, musiques calmes. Pour une réunion, une formation ou un événement.`, '#2C3A44')), h('p.aide', {}, 'Chaque version a ses décors et ses avatars, et retient le décor de son accueil. Un quiz se joue dans le décor de son affiche.')], { classe: 'large' });
}
const aDesFiches = (z) => !!z?.questions.some((q) => remplis(q.fiche?.courte).length > 0);
// Au salon, un quiz à fiches conseille de garder la main sur la suite ; un bouton suffit pour la prendre ou la rendre
function conseilFiches() { const oui = reglages.auto; return aDesFiches(jeu.partie?.quiz) && h('p.conseil', { role: 'status' }, ico('fiche'), h('span', {}, typo(oui ? 'Ce quiz a des fiches. Pour lire et expliquer sans se presser, ' + (enSobre() ? 'coupez' : 'coupe') + ' la question suivante automatique.' : `Ce quiz a des fiches. La partie attend ${enSobre() ? 'votre clic avant chaque étape : prenez' : 'ton clic avant chaque étape : prends'} le temps d’expliquer.`)), bouton(oui ? 'La couper' : 'La remettre', () => { reglages.auto = jeu.partie.reglages.auto = !oui; garder(); majConseil(); }, { classe: 'papier' })); }
function majConseil() { const e = $('.conseil-l'); if (e) e.replaceChildren(...[conseilFiches()].filter(Boolean)); }
function panneauReglages() {
  const r = reglages, p = jeu.partie, poser = (k, v) => { r[k] = v; if (p) p.reglages[k] = v; garder(); };
  feuillet('Réglages de la partie', [h('div.ligne', {}, h('h3', {}, 'Temps de réflexion'), choix([{ v: 1, t: 'Comme prévu' }, { v: 1.5, t: 'Une fois et demie' }, { v: 2, t: 'Le double' }, { v: 3, t: 'Le triple' }], r.temps, (v) => poser('temps', v), { nom: 'Temps de réflexion' })),
    h('div.ligne', {}, h('h3', {}, 'Moods des joueurs'), choix([{ v: 'hors', t: 'Entre les questions' }, { v: 'toujours', t: 'Toujours' }, { v: 'jamais', t: 'Jamais' }], p?.reglages.moods || r.moods || 'hors', (v) => { poser('moods', v); diffuser(); }, { nom: 'Moods des joueurs' }), h('p.aide', {}, 'Avec « Toujours », on peut aussi en envoyer pendant une question, en silence, une fois sa réponse donnée. Chacun attend six secondes entre deux moods.')),
    interrupteur('Question suivante automatique', r.auto, (v) => { poser('auto', v); majConseil(); }, 'La suite arrive toute seule. Si le quiz a des fiches, mieux vaut la couper : chaque personne lit à son rythme, et « Suite » fait avancer la partie après les explications'),
    h('div.ligne', {}, h('h3', {}, 'Montrer la fiche de matière'), choix([{ v: 'toujours', t: 'Après chaque question' }, { v: 'erreur', t: 'Si quelqu’un s’est trompé' }, { v: 'jamais', t: 'À ma demande' }], p?.reglages.fiches || r.fiches || 'toujours', (v) => poser('fiches', v), { nom: 'Montrer la fiche de matière' }), h('p.aide', {}, p && !aDesFiches(p.quiz) ? 'Ce quiz n’a pas de fiche courte : ce choix servira pour les autres.' : 'Seules les questions qui ont une fiche en montrent une. « À ma demande » : le bouton « Voir la fiche » l’ouvre à tout moment.')),
    interrupteur('Super moods à débloquer', (p?.reglages || r).supers !== false, (v) => { poser('supers', v); diffuser(); }, 'De petites scènes à gagner en relevant des défis : elles restent sur le GSM de qui les a gagnées'),
    interrupteur('La vitesse rapporte des points', r.vitesse, (v) => poser('vitesse', v), 'Sinon, une bonne réponse vaut 1 000 points, rapide ou non'), interrupteur('Mélanger les réponses', r.melange, (v) => poser('melange', v), 'Vrai ou faux garde toujours le même ordre')]);
}

// ================= déroulé d'une question =================
const suite = () => { const p = jeu.partie; if (!p) return; reveiller(); if (p.phase === 'salon') jouer('lever'); p.suite(); };
const pied = (...c) => h('div.pied', {}, c); const bSuite = (t = 'Suite', i = 'suite') => bouton(t, suite, { icone: i, classe: 'suite' });
const genre = (q) => ({ quiz: 'Une seule réponse', multi: 'Plusieurs bonnes réponses', ordre: 'À remettre dans l’ordre', sondage: 'Sondage, sans points' })[q.type];
// Dès qu'une question arrive, un voile couvre la piste : seules la question et son illustration restent en lumière.
// Elles gardent la même place jusqu'au verdict ; les réponses viennent simplement se poser en dessous.
const N_AMPOULES = 24, haut = () => rem() * 45; // la hauteur utile : en vue partagée, la piste est moins large que la fenêtre
function affiche(nom, ...suite) {
  const p = jeu.partie, q = p.q, M = media, v = M && (M.l || M.creer()).el;
  montrer(`${nom} ${M ? 'avec-media' : 'sans-media'}`, h('div.entete-q', {}, h('p.chrono', { role: 'timer' }, h('b', {}, p.duree)), h('p.num', {}, `Question ${p.i + 1} sur ${p.quiz.questions.length}`), h('div.commandes')),
    h('div.lumiere.ticket', {}, h('div.cadre-texte', {}, h('h1', {}, typo(q.texte))), h('p.consigne', {}, genre(q), q.x === 2 && h('span.double', {}, 'Points doublés')), h('div.guirlande', { 'aria-hidden': 'true', style: { '--pas': `${p.lecture / N_AMPOULES}s` } }, Array.from({ length: N_AMPOULES }, (_, i) => h('i', { style: { '--i': i } })))),
    M && h('figure.media', {}, h('div.media-cadre', { class: q.image ? `a-image ${dessin(q.image) ? 'dessin' : ''}` : '', onclick: () => (p.gel ? 0 : p.extrait ? M.l.pause() : agrandir()) }, v, h('div.media-outils', {}, q.video && pastille('rejouer', 'Revoir l’extrait', (e) => { e.stopPropagation(); if (p.extrait) M.l.rejouer(); else p.revoir(); }), pastille('loupe', 'Agrandir ou réduire (touche I)', (e) => { e.stopPropagation(); agrandir(); })), q.video && h('button.btn.grand.media-lancer', { type: 'button', onclick: (e) => { e.stopPropagation(); e.target.closest('.media').classList.remove('a-lancer'); M.l.lire(); } }, ico('lecture'), h('span', {}, q.video.son ? 'Écouter l’extrait' : 'Lire l’extrait')))), ...suite);
  // En bas, il n'y a que les dalles : sur une seule rangée quand les réponses sont courtes, pour laisser toute la hauteur à l'image
  scene.style.setProperty('--dalles', `${enFile(q) ? (long(q) > 45 ? 10 : 7.2) + (M ? 0 : 1.6) : M ? 11.4 : 13.4}rem`);
  scene.style.setProperty('--part', Math.max(44, Math.min(66, 72 - q.texte.length / 7))); placerMedia(); // une longue question prend un peu de place à l'image
}
const long = (q) => Math.max(...q.choix.map((c) => c.length)), enFile = (q) => q.choix.length < 4 || (!!(q.image || q.video) && long(q) <= 24);
const dalles = (q, o, l) => h('div.reponses', { class: enFile(q) ? 'en-file' : '', 'data-n': q.choix.length, ...o }, l), reponsesVides = (q) => dalles(q, { class: `a-venir ${enFile(q) ? 'en-file' : ''}`, 'aria-hidden': 'true' }, q.choix.map(() => h('div.rep')));
const commander = (...c) => $('.commandes')?.replaceChildren(...c);
function intro() {
  gains.length = 0;
  const p = jeu.partie, q = p.q; piste.oublier(); piste.ranger(); piste.noms(false); piste.chrono(1, { regime: 'fete' }); piste.tendre(0); piste.feux.cible = 0.7; piste.vue('large'); piste.ronde([...p.joueurs.keys()], { max: 1.35, etale: 0.35 }); if ((q.video && !q.video.muet) || pisteChoisie() === 'melange') arreterMusique(0.5); if (!q.video || q.video.muet) lancerMusique(); if (!q.video) { piste.annoncer(`Question ${p.i + 1}`); jouer('question'); }
  lues = null; if (!q.video && aLire('question')) p.lecture = dureeVoix(q.texte) + 0.8; // le rythme de la guirlande
  preparerMedia(q); affiche('intro', reponsesVides(q)); commander(bSuite('Ouvrir les réponses')); lireQuestion(p, q); attenuer(parle ? 0.4 : 0.8); // la musique accompagne la question dès qu'elle s'affiche, et baisse si une voix la lit
}

// ================= lecture à voix haute =================
// La question est lue avant les réponses ; les réponses, chrono arrêté, en allumant chaque dalle à son tour
let parle = false;
const aLire = (x) => !son.muet && lit(x), couperVoix = () => { if (!parle) return; parle = false; taire(); $('.rep.lue')?.classList.remove('lue'); };
function lireQuestion(p, q) {
  if (aLire('question')) avancerVoix(q, p.quiz.questions[p.i + 1]); if (q.video || !aLire('question')) return; parle = true; p.lecture = dureeVoix(q.texte) * 2.2 + 6 + margeVoix(); // large : la fin de la phrase le ramène à la bonne durée
  dire([q.texte], { surFin: () => { parle = false; if (jeu.partie === p && p.q === q && p.phase === 'intro') p.lecture = (p.t() - p.quand) / 1000 + 0.6; } });
}
let lues = null;
function lireReponses(p, q) {
  const debut = q.video && aLire('question') ? [q.texte] : [], reps = aLire('tout') ? p.ordre.map((k, i) => [`${REPONSES[i].l}.`, direReponse(q.choix[k])]) : []; if (lues === q || !(debut.length + reps.length)) return false;
  lues = q; parle = true; p.lire(true); const n = debut.length, D = [...scene.querySelectorAll('.reponses .rep')];
  dire([...debut, ...reps], { surMorceau: (i) => D.forEach((d, k) => d.classList.toggle('lue', k === i - n)), surFin: () => { couperVoix(); if (jeu.partie === p && p.q === q) p.lire(false); } }); return true;
}
surReglage(() => { if (son.muet && parle) { couperVoix(); const p = jeu.partie; if (p?.phase === 'intro') p.lecture = 0; p?.lire(false); } });

// ================= illustration d'une question =================
let media = null;
function preparerMedia(q) {
  rangerMedia(); if (!q.video && !q.image) return; const M = (media = { q, ratio: q.video ? 16 / 9 : 1.6 }), rate = (t) => { if (media !== M) return; avis(t, { icone: q.video ? 'film' : 'image', duree: 5 }); rangerMedia(); if (!SOUS_VOILE.includes(etape)) return; $('.media')?.remove(); scene.classList.replace('avec-media', 'sans-media'); ajusterTextes(); jeu.partie?.finExtrait(); };
  const o = { surRatio: (r) => { if (media !== M) return; M.ratio = Math.min(3.2, Math.max(0.6, r)); placerMedia(); }, surRate: rate, surFin: () => media === M && jeu.partie?.finExtrait(), surGeste: () => media === M && $('.media')?.classList.add('a-lancer') };
  if (q.image) M.l = image(q.image, { ...o, caches: q.reserve ? [] : q.caches }); else M.creer = () => { M.l ||= video(q.video, o); M.ratio = M.l.ratio; return M.l; };
}
function rangerMedia(phase) { if (['extrait', 'pause', 'temps', 'gel', 'reprise'].includes(phase) || (phase === 'intro' && media?.q === jeu.partie?.q)) return; media?.l?.fermer(); media = null; silence(false); }
// L'illustration prend la forme de l'image, la question toute la place qui reste à côté
function placerMedia() { if (!SOUS_VOILE.includes(etape)) return; if (media) scene.style.setProperty('--ra', media.ratio); ajusterTextes(); }
// Toutes les réponses à la même taille : aucune n'attire l'œil plus qu'une autre
function egaliser(k) { const l = [...document.querySelectorAll('.rep-t span')]; l.forEach((t) => ajuster(t, { max: haut() * k })); const m = Math.min(...l.map((t) => parseFloat(t.style.fontSize) || 1e3)); if (m < 1e3) l.forEach((t) => { t.style.fontSize = `${m}px`; }); }
function ajusterTextes() {
  const k = { intro: 0.125, question: 0.125 }[etape] || 0.05; document.querySelectorAll('.cadre-texte h1').forEach((t) => ajuster(t, { max: haut() * k })); egaliser(etape === 'question' ? 0.066 : 0.044);
}
// Un extrait se tait ou parle : s'il parle, la musique du lieu lui laisse la place ; s'il est muet, elle l'accompagne
const extraitParle = (p = jeu.partie) => !!p?.extrait && !p.q.video?.muet;
function majExtrait() {
  const p = jeu.partie, oui = !!p?.extrait; scene.classList.toggle('extrait', oui); $('.media')?.classList.remove('a-lancer'); silence(extraitParle(p)); if (oui) media?.l?.rejouer(); else { media?.l?.arreter?.(); $('.media')?.classList.remove('grand'); attenuer(1); if (!pisteEnCours()) lancerMusique(); jouer('question'); lireReponses(p, p.q); } majSuite(); majChrono(true);
}
const majSuite = () => { const b = $('.question .suite span:last-child'); if (b) b.textContent = jeu.partie?.extrait ? 'Passer l’extrait' : 'Voir la réponse'; };
const agrandir = () => { const f = $('.media, .fi-media[data-genre=image]'); if (!f) return; f.classList.toggle('grand'); jouer('pop'); };
function question() {
  const p = jeu.partie, q = p.q, M = media; tacDit = 0; piste.feux.cible = 0.55; piste.joueursPensent = true; p.joueurs.forEach((j) => piste.mode(j.pid, 'pense'));
  const reps = p.ordre.map((k, i) => { const r = teinteDe(REPONSES[i], i), x = h('span', {}, typo(q.choix[k])); return h('div.rep', { style: { '--c': r.c, '--o': r.o } }, h('b.rep-l', {}, r.l), h('div.rep-t', {}, x)); });
  const bas = dalles(q, {}, reps);
  // La question est déjà là depuis la lecture : on n'y touche pas, une vidéo repartirait de zéro
  if (etape === 'intro' && $('.lumiere')) { scene.querySelector('.reponses')?.remove(); etape = document.body.dataset.etape = 'question'; scene.classList.replace('intro', 'question'); scene.append(bas); ajusterTextes(); } else affiche('question', bas);
  commander(h('div.recu-boite', {}, h('span.recu', {}, '0'), h('small', {}, 'ont répondu')), bouton('10 s', () => p.ajouter(10), { icone: 'plus', classe: 'papier', titre: 'Ajouter 10 secondes' }), bSuite('Voir la réponse'));
  scene.classList.toggle('extrait', p.extrait); majCompteurs(); majSuite();
  if (p.extrait) { if (extraitParle(p)) silence(true); else { attenuer(1); lancerMusique(); } M.l.lire(); majChrono(true); } else { majChrono(true); attenuer(1); lancerMusique(); lireReponses(p, q); }
}
function majChrono(force) {
  const p = jeu.partie; if (!p || p.phase !== 'question') return; const r = p.reste(), s = Math.ceil(r), arret = p.pause || p.gel, k = arret ? 0 : tension(r, p.duree), e = $('.chrono b'); if (e && (force || e.textContent !== String(s))) { e.textContent = s; $('.chrono').classList.toggle('presse', s <= 5); $('.chrono').classList.toggle('pause', !!arret); }
  if (force) attenuer(p.pause && !p.extrait ? 0.25 : 1);
  const G = $('.guirlande'), n = Math.ceil((r / p.duree) * N_AMPOULES); if (G && (force || G.n !== n)) { G.n = n; [...G.children].forEach((x, i) => x.classList.toggle('la', i < n)); G.classList.toggle('presse', s <= 5 && !arret); }
  tendreMusique(k); piste.tendre(k); piste.chrono(r / p.duree, { alerte: s <= 5 && !arret }); document.body.classList.toggle('tendu', k > 0.6);
  if (s <= 5 && s > 0 && s !== tacDit && !arret) { tacDit = s; jouer('decompte', s); }
}
function resultat() {
  const p = jeu.partie, q = p.q, J = [...p.joueurs.values()]; prevoir(p.quiz.questions[p.i + 1]); arreterMusique(0.35); piste.tendre(0); piste.chrono(0, {}); document.body.classList.remove('tendu'); jouer('gong'); piste.annoncer(q.type === 'sondage' ? 'Vos avis' : 'Verdict…');
  const cartes = (q.type === 'ordre' ? q.choix.map((_, i) => i) : p.ordre).map((k, i) => { const n = q.type === 'ordre' ? p.ordre.indexOf(k) : i, r = teinteDe(REPONSES[n], n), bon = q.type === 'ordre' ? null : q.bonnes.includes(k); return h('div.rep', { class: q.type === 'sondage' || q.type === 'ordre' ? 'neutre' : bon ? 'bon' : 'faux', style: { '--c': r.c, '--o': r.o } }, h('b.rep-l', {}, q.type === 'ordre' ? i + 1 : r.l), h('div.rep-t', {}, h('span', {}, typo(q.choix[k]))), q.type !== 'ordre' && h('p.combien', {}, pluriel(p.compte[k], 'réponse')), bon !== null && q.type !== 'sondage' && h('span.verdict', {}, ico(bon ? 'coche' : 'fermer'))); });
  const t = h('h1', {}, typo(q.texte)); let groupes, titres = null;
  if (['quiz', 'sondage'].includes(q.type)) groupes = p.ordre.map((k, i) => ({ ids: J.filter((j) => j.rep?.[0] === k).map((j) => j.pid), bon: q.type === 'sondage' ? null : q.bonnes.includes(k), c: teinteDe(REPONSES[i], i).c, marque: REPONSES[i].l }));
  else { titres = ['Tout juste', 'En partie', selon('Raté', 'À revoir')]; groupes = (enSobre() ? [[1, 1.01, VERDICTS.bon, '✓'], [0.001, 1, VERDICTS.moitie, '~'], [0, 0.001, VERDICTS.faux, '–']] : [[1, 1.01, '#2EBD6B', '!'], [0.001, 1, '#FFC233', '~'], [0, 0.001, '#6C3FC5', '?']]).map(([a, b, c, m], i) => ({ ids: J.filter((j) => j.rep && j.part >= a && j.part < b).map((j) => j.pid), bon: i === 0 ? true : i === 1 ? null : false, c, marque: m })); }
  const absents = J.filter((j) => !j.rep).map((j) => j.pid), n = groupes.length;
  montrer('resultat attend', h('div.question-haut.ticket', {}, h('p.num', {}, `${p.i + 1} sur ${p.quiz.questions.length}`), h('div.cadre-texte', {}, t), q.caches?.length > 0 && !q.reserve && h('div.devoile', {}, image(q.image, { surRatio: () => {}, surRate: () => $('.devoile')?.remove(), caches: q.caches }).el), q.info && h('p.savais', {}, h('b', {}, selon('Le savais-tu ?', 'À savoir')), ' ', typo(q.info), q.credit && !q.reserve && h('small.credit', {}, ' ', q.credit)), !q.info && q.credit && !q.reserve && h('small.credit', {}, q.credit)), titres && h('div.titres', { style: { '--n': n } }, titres.map((x, i) => h('p', { style: { '--c': groupes[i].c } }, h('b', {}, x), h('span', {}, pluriel(groupes[i].ids.length, 'joueur'))))), h('div.reponses.colonnes', { style: { '--n': cartes.length } }, cartes), pied(!p.fiche && remplis(q.fiche?.courte).length > 0 && bouton('Voir la fiche', () => p.montrerFiche(), { icone: 'fiche', classe: 'papier' }), bSuite(p.fiche ? 'Voir la fiche' : p.derniere ? 'Voir le podium' : 'Suite')));
  scene.classList.remove('attend'); ajuster(t, { max: haut() * (q.info ? 0.042 : 0.05) }); egaliser(0.044); const rem = haut() / 45, plafond = Math.min(0.16, Math.max(0, ($('.question-haut').offsetTop + $('.question-haut').offsetHeight) / rem - 7.4) / 45); scene.classList.add('attend'); // le ticket est mesuré déplié : l'anecdote n'arrive qu'avec la réponse
  if (q.type !== 'sondage') jouer('roulement', 2.4); const juste = J.filter((j) => j.part === 1).length;
  if (q.info) p.attendreInfo();
  piste.verdict(groupes, absents, {
    plafond,
    surTrappe: () => { if (groupes.some((g) => g.bon === false && g.ids.length)) jouer('trappe'); },
    surBon: () => { scene.classList.remove('attend'); p.infoLisible(); if (q.type === 'sondage') { jouer('bonne'); return; } jouer(juste ? 'bonne' : 'perdu'); piste.annoncer(juste === J.length ? 'Sans-faute !' : juste ? `${juste} sur ${J.length}` : 'Aïe !'); if (juste) { if (gains.length) patienter(() => etape === 'resultat' && annoncerGains(), 1300); confettis({ n: 40 + 100 * (juste / J.length), y: 0.5, couleurs: ['#2EBD6B', '#FFC233', '#FFF4E0'] }); if (juste >= 3) jouer('bravo'); } },
  });
}

// ================= la fiche de matière =================
// Entre le verdict et le classement : une carte bristol, un temps calme. Sa voix, ses vidéos et ses sons retiennent la question suivante automatique.
let ficheOuverte = null, ficheVue = -1; const fermerFiche = () => { ficheOuverte?.fermer(); ficheOuverte = null; }, fichesPDF = async () => (await import('./fiches/pdf.js')).panneauFiches(jeu.partie.quiz);
function ficheEnJeu() {
  const p = jeu.partie, q = p.q, depuis = () => (p.t() - p.quand) / 1000; gains.length = 0; arreterMusique(0.6); piste.oublier(); piste.annoncer('La fiche'); ficheVue = p.i;
  const F = (ficheOuverte = rendreFiche(q.fiche, { titre: titreDe(q, p.i), surLecture: (oui) => { if (oui) { couperVoix(); F.el.querySelectorAll('.lue').forEach((e) => e.classList.remove('lue')); } p.tempsFiche = oui ? 1e6 : depuis() + 3; }, surFin: () => { p.tempsFiche = depuis() + 3; } }));
  montrer('fiche', h('div.entete-q', {}, h('p.num', {}, `Question ${p.i + 1} sur ${p.quiz.questions.length}`), h('div.commandes', {}, bSuite(p.derniere ? 'Voir le podium' : 'Suite'))), h('div.fiche-zone', {}, F.el)); F.regler(); jouer('pschit'); lireFiche(p);
}
function lireFiche(p) {
  const F = ficheOuverte, L = F && p.q.fiche.courte.filter((b) => !estMedia(b) || b.image).map((b) => ({ b, t: dit(b) })).filter((x) => x.t); if (!L?.length || !aLire('question')) return; parle = true; p.tempsFiche = Math.max(p.tempsFiche, (p.t() - p.quand) / 1000 + margeVoix() + 6 + 1.6 * dureeVoix(L.map((x) => x.t).join(' '))); const eteindre = () => F.el.querySelectorAll('.lue').forEach((e) => e.classList.remove('lue')); // large : la fin de la lecture le ramène à la bonne durée
  dire([titreDe(p.q, p.i), ...L.map((x) => x.t)], { surMorceau: (i) => { eteindre(); F.blocs.get(L[i - 1]?.b)?.classList.add('lue'); }, surFin: () => { parle = false; eteindre(); if (jeu.partie === p && ficheOuverte === F) p.tempsFiche = Math.min(p.tempsFiche, (p.t() - p.quand) / 1000 + 2.5); } });
}

// ================= classement et podium =================
function classement() {
  gains.length = 0;
  const p = jeu.partie, L = p.classement(), haut = L.slice(0, 7); piste.oublier(); piste.ranger(); piste.annoncer('Classement'); piste.vue('classement'); piste.noms(p.joueurs.size <= 24); piste.chrono(1, { regime: 'veille' }); piste.feux.cible = 0.9; piste.ronde(L.map((j) => j.pid), { max: 1.3, etale: 0.7 }); piste.apres(1.8, () => L.slice(0, 3).forEach((j) => piste.mode(j.pid, 'joie')));
  const li = haut.map((j, i) => { const s = h('b.pts', {}, ''), d = j.avant ? j.avant - (i + 1) : 0; const e = h('li', { style: { '--i': i } }, h('span.rang-n', {}, i + 1), photo(j.avatar, { taille: 128, cadre: 'tete' }), h('span.qui', {}, h('b', {}, j.nom), j.serie > 1 && h('small', {}, ico('flamme'), `${j.serie} de suite`)), d !== 0 && h('span.delta', { class: d > 0 ? 'monte' : 'descend' }, ico(d > 0 ? 'haut' : 'bas'), Math.abs(d)), s); setTimeout(() => compter(s, j.score - j.gain, j.score, 1.1), 350 + i * 60); return e; });
  montrer('classement', h('div.classement-l.ticket', {}, h('h1', {}, 'Classement'), h('ol', {}, li), L.length > 7 && h('p.reste', {}, `Et ${pluriel(L.length - 7, 'autre joueur', 'autres joueurs')} : chacun voit sa place sur son GSM.`)), pied(remplis(p.q.fiche?.courte).length > 0 && bouton(ficheVue === p.i ? 'Revoir la fiche' : 'Voir la fiche', () => p.montrerFiche(), { icone: 'fiche', classe: 'papier' }), bSuite('Question suivante')));
  if (!calme()) { const avant = new Map(haut.map((j) => [j.pid, j.avant ? Math.min(8, j.avant - 1) : 8])); li.forEach((e, i) => { const de = avant.get(haut[i].pid) - i; if (de) e.animate([{ transform: `translateY(${de * 100}%)`, opacity: de > 6 ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 850, delay: 250, easing: 'cubic-bezier(.3,1.25,.5,1)', fill: 'backwards' }); }); }
  haut.forEach((_, i) => setTimeout(() => etape === 'classement' && jouer('rang', haut.length - i), 250 + i * 70)); attenuer(0.45); lancerMusique('marolles');
}
function podium() {
  const p = jeu.partie, L = p.classement(), trois = L.slice(0, 3).filter((j) => j.score > 0 || L.length <= 3); arreterMusique(0.4); piste.annoncer('Et sur le podium…'); piste.chrono(1, { regime: 'veille' }); jouer('roulement', 1.2);
  const titre = h('h1.cache-visuel', { 'aria-live': 'polite' }, selon('Et sur le podium…', 'Classement final')); montrer('podium attend', titre, h('div.podium-noms', {}, [1, 0, 2].map((i) => { const j = trois[i]; return j ? h('div.marche', { 'data-i': i }, h('b', {}, j.nom), h('span', {}, pluriel(j.score, 'point')), h('small', {}, `${pluriel(j.bonnes, 'bonne réponse', 'bonnes réponses')} sur ${p.quiz.questions.filter((q) => q.type !== 'sondage').length}`)) : h('div.marche'); })), pied(avecFiches(p.quiz) && bouton('Fiches en PDF', fichesPDF, { icone: 'fiche', classe: 'papier' }), bouton('Télécharger les résultats', telecharger, { icone: 'telecharger', classe: 'papier' }), bouton('Rejouer', () => p.recommencer(), { icone: 'annuler', classe: 'papier' }), bouton('Autre questionnaire', autre, { icone: 'suite' })));
  piste.podium(trois.map((j) => j.pid), L.filter((j) => !trois.includes(j)).map((j) => j.pid), {
    surMontee: (i) => { jouer('roulement', 1); patienter(() => { if (etape !== 'podium') return; jouer('cymbale'); $(`.marche[data-i="${i}"]`)?.classList.add('la'); }, 1450); },
    surFin: () => { titre.textContent = selon(`Bravo ${trois[0]?.nom || 'à tout le monde'} !`, trois[0] ? `Félicitations, ${trois[0].nom}` : 'Merci à toutes et à tous'); scene.classList.remove('attend'); piste.annoncer(titre.textContent); piste.chrono(1, { regime: 'fete' }); jouer('podium'); jouer('canon'); confettis({ n: 220, x: 0.12, y: 0.95, force: 1.15 }); confettis({ n: 220, x: 0.88, y: 0.95, force: 1.15 }); patienter(() => { if (etape === 'podium') { attenuer(0.8); lancerMusique('cuistax'); } }, 4200); if (gains.length) patienter(() => etape === 'podium' && annoncerGains(), 2600); },
  });
  if (!trois.length) scene.classList.remove('attend');
}
function autre() { const L = h('div.affiches.petites', {}, liste.map((q) => h('button.affiche', { type: 'button', style: { '--c': q.couleur }, onclick: () => { f.fermer(); choisir(q); } }, h('span.affiche-t', {}, h('b', {}, typo(q.titre)), h('small', {}, pluriel(q.n, 'question')))))); const f = feuillet(selon('Les joueurs restent en piste', 'Les personnes connectées restent en jeu'), [L]); }
function telecharger() { const p = jeu.partie, a = h('a', { href: URL.createObjectURL(new Blob([p.csv()], { type: 'text/csv;charset=utf-8' })), download: `pickwizz-${p.quiz.id}-${new Date().toISOString().slice(0, 10)}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

// ================= chrono d'atelier =================
function ouvrirAtelier() {
  bMaison.hidden = false; atelier = { duree: 20 * 60, reste: 20 * 60, lance: false, pause: false }; piste.oublier(); piste.annoncer('Au travail !'); piste.vue('accueil'); piste.chrono(1, { regime: 'veille' }); piste.ronde(undefined, { max: 1.25 });
  const v = h('p.atelier-duree', {}, '20 min'), c = curseur({ min: 1, max: 120, valeur: 20, nom: 'Durée en minutes', format: (x) => `${x} min`, change: (x) => poser(x, false) }), ch = choix([5, 10, 15, 20, 30, 45, 60, 90].map((x) => ({ v: x, t: `${x} min` })), 20, (x) => poser(x), { nom: 'Durées courantes' }), a = h('p.aide'), poser = (x, maj = true) => { atelier.duree = atelier.reste = x * 60; v.textContent = `${x} min`; ch.definir(x); if (maj) c.definir(x); a.textContent = texte(); };
  const texte = () => (atelier.duree >= 860 ? 'La musique se tend pendant les 5 dernières minutes.' : `La musique se tend quand il reste ${duree(Math.round(fenetre(atelier.duree)))}.`); a.textContent = texte();
  const but = h('input.champ', { type: 'text', maxlength: 90, placeholder: 'Par exemple : terminer la feuille 2 par groupes', 'aria-label': 'Consigne à afficher' }), m = h('button.btn.papier', { type: 'button', onclick: () => { jouer('clic'); panneauMusique(); } }), majM = () => m.replaceChildren(ico('note'), h('span', {}, pisteChoisie() === 'aucune' ? 'Sans musique' : `Musique : ${direMusique(pisteChoisie()).nom}`)); majM(); atelier.fin = surReglage(majM);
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
  if (etape === 'editeur' || e.target.closest?.('input, textarea, dialog') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if ([' ', 'arrowright', 'enter', 'pagedown'].includes(k)) { if (e.target.closest?.('button') && k !== 'arrowright' && k !== 'pagedown') return; e.preventDefault(); if (jeu.partie) { if (!e.repeat) (jeu.partie.gel ? jeu.partie.pauser() : suite()); } else if (atelier?.lance && k === ' ') pauseAtelier(); }
  if (k === 'm') { regler({ muet: !son.muet }); avis(son.muet ? 'Son coupé' : 'Son rétabli', { icone: son.muet ? 'muet' : 'son', duree: 1.6 }); } if (k === 'f') plein(); if (k === 'g') partager(!racine.classList.contains('partage')); if (k === 'd') partager(false); if ((k === 'q' && jeu.partie) || (k === 'escape' && !carton.hidden)) montrerCarton(k === 'q' && carton.hidden); if (k === 'i' || (k === 'escape' && $('.media.grand, .fi-media.grand'))) agrandir(); if (k === 'p') { if (jeu.partie) jeu.partie.pauser(); else pauseAtelier(); }
});
// Les navigateurs exigent un geste avant de laisser sortir le moindre son
// La musique et la rumeur du lieu attendent la fin de l'intro et de sa signature, puis montent en douceur
const premier = () => {
  reveiller(); prechauffer(); const ouvre = !!$('#intro'), musique = () => setTimeout(() => { if (ouvre) attenuer(1); if (['accueil', 'biblio', 'salon'].includes(etape) && !pisteEnCours()) lancerMusique('cuistax', 5); }, Math.max(120, resteSignature()));
  if (ouvre) { attenuer(0); addEventListener('intro-finie', musique, { once: true }); } else if (!pisteEnCours()) musique();
};
addEventListener('pointerdown', premier, { once: true }); addEventListener('keydown', premier, { once: true }); if (navigator.userActivation?.hasBeenActive) premier(); // le clic qui a lancé l'intro est arrivé avant ce script
addEventListener('beforeunload', (e) => { if ((jeu.partie?.joueurs.size && jeu.partie.phase !== 'podium' && !params.has('auto')) || atelier?.lance) e.preventDefault(); });
let taille; addEventListener('resize', () => { clearTimeout(taille); taille = setTimeout(() => { ajusterTextes(); }, 120); });
document.fonts?.ready.then(() => dispatchEvent(new Event('resize')));

const direct = params.get('quiz'); await accueil(); if (direct) { await charger(); const q = [...liste, ...dossier].find((x) => x.id === direct); if (q) choisir(q); } if (params.has('atelier')) ouvrirAtelier();
