// Les fiches en PDF, sans le quiz : de vraies pages A4 composées ici, que le navigateur enregistre lui-même.
// Le texte reste du texte, les formules restent des formules. Chaque page porte le logo, le nom du quiz et son numéro : on les pose nous-mêmes, pour ne dépendre d'aucun réglage d'impression.
import { h, ico, bouton, feuillet, choix, interrupteur, avis, typo, pluriel } from '../ui.js';
import { youtube } from '../partie.js';
import { selon } from '../style.js';
import { media, plein, bibliographie } from './modele.js';
import { rendreBloc, texteCourt, titreDe, vignette, adresse, adresseLisible, provenance } from './rendu.js';

const RANGEE = 'kwizz-fiches', reglages = { contenu: 'deux', pages: 'suite', sens: 'portrait', question: true, sources: 'fin' };
try { const r = JSON.parse(localStorage.getItem(RANGEE) || '{}'); for (const [k, l] of [['contenu', ['courte', 'longue', 'deux']], ['pages', ['suite', 'une']], ['sens', ['portrait', 'paysage']], ['question', [true, false]], ['sources', ['fin', 'fiche', 'sans']]]) if (l.includes(r[k])) reglages[k] = r[k]; } catch { /* navigation privée */ }

// ---------- quelles fiches ----------
const majuscule = (t) => t.replace(/^./, (c) => c.toLocaleUpperCase('fr'));
const reponse = (q) => (q.type === 'sondage' ? '' : q.type === 'ordre' ? q.choix.filter((c) => c.trim()).map((c, i) => `${i + 1}. ${c}`).join('   ') : (q.bonnes || []).map((k) => q.choix[k]).filter(Boolean).map(majuscule).join(' ; '));
export function fichesDe(quiz) {
  const L = quiz.questions.map((q, i) => ({ id: `q${i}`, n: `Question ${i + 1}`, titre: titreDe(q, i), question: q.texte, reponse: reponse(q), courte: plein(q.fiche?.courte), longue: plein(q.fiche?.longue), sources: q.fiche?.sources || [] }));
  return [...L, ...(quiz.fiches || []).map((f, i) => ({ id: `l${i}`, n: '', titre: f.titre || `Fiche ${i + 1}`, courte: [], longue: plein(f.longue), sources: f.sources || [] }))].filter((f) => f.courte.length || f.longue.length);
}
const garde = (f, r) => ({ ...f, courte: r.contenu === 'longue' ? [] : f.courte, longue: r.contenu === 'courte' ? [] : f.longue });

// ---------- vidéos et sons : une vignette, un titre, et un code QR quand le fichier est en ligne ----------
const minute = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function lienPublic(v, ici = location.href) { // un fichier resté sur cet ordinateur n'a pas d'adresse à donner
  const id = youtube(v.src), d = Math.floor(v.debut || 0); if (id) return `https://youtu.be/${id}${d ? `?t=${d}` : ''}`; if (/^(data|blob):/.test(v.src)) return ''; let u; try { u = new URL(adresse(v.src), ici); } catch { return ''; }
  return /^https?:$/.test(u.protocol) && !/^(localhost|127\.|\[::1\]|0\.0\.0\.0|192\.168\.|10\.)|\.(localhost|local|test)$/.test(u.hostname) ? `${u.href.split('#')[0]}${v.debut || v.fin ? `#t=${v.debut || 0}${v.fin ? `,${v.fin}` : ''}` : ''}` : '';
}
const photos = new Map(), instantane = async (v) => { const k = `${v.src} ${v.debut || 0}`, i = photos.get(k) || await photographier(v); if (i) photos.set(k, i); return i?.cloneNode() || null; }; // une seule fois par vidéo, même si on change la mise en page
async function photographier(v) { // une image de la vidéo, prise au début de l'extrait
  return new Promise((r) => { const e = h('video', { src: adresse(v.src), muted: true, preload: 'auto', playsinline: true, ...(/^https?:/.test(v.src) && { crossorigin: 'anonymous' }) }), fin = (x) => { clearTimeout(garde); e.removeAttribute('src'); e.load(); r(x); }, garde = setTimeout(() => fin(null), 5000); e.muted = true; e.onerror = () => fin(null); e.onloadeddata = () => { e.currentTime = Math.min((v.debut || 0) + 0.6, (e.duration || 1) / 2 + (v.debut || 0)); }; e.onseeked = () => { try { const c = h('canvas', { width: 480, height: Math.round((480 * e.videoHeight) / e.videoWidth) || 270 }); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); fin(h('img', { src: c.toDataURL('image/jpeg', 0.86), alt: '' })); } catch { fin(null); } }; });
}
async function codeQR(u) { try { const { default: Q } = await import('qrcode'), q = Q(0, 'M'); q.addData(u); q.make(); const e = h('div.p-qr'); e.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); return e; } catch { return null; } }
async function extrait(b) {
  const v = b.video, u = lienPublic(v), img = v.son ? null : vignette(b) || await instantane(v), genre = v.son ? 'Son' : 'Vidéo', nom = /^(data|blob):/.test(v.src) || youtube(v.src) ? '' : decodeURIComponent(v.src.split(/[?#]/)[0].split('/').pop());
  return h('div.p-extrait', {}, h('div.p-vignette', {}, img || ico(v.son ? 'note' : 'film'), h('span', {}, ico('lecture'))), h('div', {}, h('b', {}, b.legende ? texteCourt(b.legende) : b.nom || nom || `${genre} de la fiche`), h('p', {}, `${genre}${v.fin ? `, de ${minute(v.debut || 0)} à ${minute(v.fin)}` : v.debut ? `, à partir de ${minute(v.debut)}` : ''}`), u ? h('p.p-lien', {}, h('a', { href: u }, adresseLisible(u).replace(/^(.{60}).{12,}(.{24})$/, '$1…$2'))) : h('p.p-lien', {}, 'À revoir dans le quiz : ce fichier n’est pas en ligne.'), provenance(b, 'p')), u && await codeQR(u));
}

// ---------- des blocs aux morceaux ----------
// Un morceau ne se coupe pas : un paragraphe, une ligne de liste, une image. « tenir » : il ne reste jamais seul en bas de page.
async function morceaux(b, paysage) {
  if (media(b)) { if (b.video) return [{ el: await extrait(b) }]; const e = rendreBloc(b, { lecteurs: false, F: { lecteurs: [] } }); return [{ el: e }]; }
  const e = rendreBloc(b, { lecteurs: false, F: { lecteurs: [] }, large: paysage ? 62 : 86 }); if (b.t === 'titre') return [{ el: e, tenir: true }]; if (b.t === 'formule' || b.t === 'portee') return [{ el: e }]; if (b.t === 'tableau') return [{ el: e, tableau: true }];
  const L = []; for (const x of [...e.children]) { const boite = (c, premier) => { const d = h(`div.fi-b.${b.t === 'retenir' ? 'fi-retenir' : 'fi-texte'}`, { class: premier ? '' : 'suite' }); d.append(c); return d; }; if (x.matches('.fi-etiquette')) L.push({ el: boite(x, true), tenir: true }); else if (x.matches('ul, ol')) { let n = +(x.getAttribute('start') || 1); [...x.children].forEach((li, i) => { const l = h(x.tagName.toLowerCase(), x.tagName === 'OL' ? { start: n++ } : {}); l.append(li); L.push({ el: boite(l, !L.length), tenir: i === 0 && x.children.length > 1 }); }); } else L.push({ el: boite(x, !L.length), long: true }); } return L;
}
const reference = (x) => [x.texte && `${typo(x.texte).replace(/\.$/, '')}.`, x.texte && x.lien && ' ', x.lien && h('a', { href: x.lien }, adresseLisible(x.lien).replace(/^(.{70}).{12,}(.{20})$/, '$1…$2'))].filter(Boolean);
async function composer(quiz, fiches, r) {
  const B = bibliographie(fiches), toutes = [...B.textes, ...B.medias], fin = r.sources === 'fin' && toutes.length > 0; // la bibliographie ne cite que les fiches imprimées
  const L = [], deux = r.contenu === 'deux'; L.push({ el: h('header.p-une', {}, h('h1', {}, typo(quiz.titre || 'Mes fiches')), quiz.sujet && h('p', {}, typo(quiz.sujet))) });
  if (fiches.length > 5) L.push({ el: h('nav.p-sommaire', {}, h('h2', {}, 'Sommaire')), tenir: true }, ...fiches.map((f, i) => ({ el: h('p.p-entree', {}, h('a', { href: `#fiche-${i}` }, h('span', {}, texteCourt(f.titre)), h('i'), h('b', { 'data-page': i }))) })), ...(fin ? [{ el: h('p.p-entree', {}, h('a', { href: '#bibliographie' }, h('span', {}, 'Bibliographie'), h('i'), h('b', { 'data-page': 'fin' }))) }] : []));
  for (const [i, f] of fiches.entries()) {
    const g = [{ el: h('header.p-fiche', { id: `fiche-${i}`, 'data-fiche': i }, h('h2', {}, texteCourt(f.titre)), f.n && h('span', {}, f.n)), tenir: true }]; if (r.question && f.question) g.push({ el: h('div.p-question', {}, h('p', {}, h('b', {}, 'Question'), typo(f.question)), f.reponse && h('p', {}, h('b', {}, 'Réponse'), typo(f.reponse))), tenir: true });
    for (const [nom, blocs] of [['L’essentiel', f.courte], ['Pour aller plus loin', f.longue]]) { if (!blocs.length) continue; if (deux && f.courte.length && f.longue.length) g.push({ el: h('h3.p-partie', {}, nom), tenir: true }); for (const b of blocs) g.push(...await morceaux(b, r.sens === 'paysage')); }
    // Sous la fiche : ses sources en toutes lettres, ou seulement leurs numéros si la bibliographie est à la fin
    const N = fin ? toutes.filter((x) => x.ou.includes(i)) : []; if (r.sources === 'fiche' ? f.sources?.length : N.length) g.at(-1).tenir = true; if (r.sources === 'fiche' && f.sources?.length) g.push({ el: h('h3.p-sources', {}, f.sources.length > 1 ? 'Sources' : 'Source'), tenir: true }, ...f.sources.map((s, k, T) => ({ el: h('p.p-source', {}, reference(s)), tenir: k < T.length - 1 }))); else if (N.length) g.push({ el: h('p.p-renvoi', {}, N.length > 1 ? 'Sources : ' : 'Source : ', N.flatMap((x, k) => [k > 0 && ', ', h('a', { href: `#source-${x.n}` }, `[${x.n}]`)]).filter(Boolean)) });
    g[0].saut = r.pages === 'une' && (i > 0 || fiches.length > 5); g.forEach((x) => { x.f = i; }); L.push(...g);
  }
  if (fin) { L.push({ el: h('header.p-fiche', { id: 'bibliographie', 'data-fiche': 'fin' }, h('h2', {}, 'Bibliographie')), tenir: true, saut: r.pages === 'une' }); for (const [nom, S] of [['Textes', B.textes], ['Images, vidéos et sons', B.medias]]) if (S.length) L.push({ el: h('h3.p-partie', {}, nom), tenir: true }, ...S.map((x) => ({ el: h('p.p-source.numero', { id: `source-${x.n}` }, h('b', {}, `[${x.n}]`), h('span', {}, reference(x), ' ', h('small', {}, `${x.ou.length > 1 ? 'Fiches' : 'Fiche'} : ${x.ou.map((k) => fiches[k].n.replace('Question ', '') || `« ${typo(fiches[k].titre)} »`).join(', ')}`))) }))); }
  return L;
}

// ---------- des morceaux aux pages ----------
function mettreEnPages(doc, quiz, L, r) {
  const pages = [], cols = []; let col = null;
  const page = () => { const C = Array.from({ length: r.sens === 'paysage' ? 2 : 1 }, () => h('div.p-col')), p = h('section.page', { class: r.sens }, h('header.p-tete', {}, h('img.p-logo', { src: selon('img/logo.svg', 'img/logo-corporate.webp'), alt: 'Pickwizz' }), h('p', {}, typo(quiz.titre || 'Mes fiches'))), h('div.p-corps', {}, C), h('footer.p-pied', {}, h('span', {}, 'Fiches créées avec Pickwizz'), h('b'))); doc.body.append(p); pages.push(p); cols.push(...C); return C; };
  const suivante = () => { const i = cols.indexOf(col); col = cols[i + 1] || page()[0]; return col; }, neuve = () => { if (pages.at(-1).querySelector('.p-col > *')) col = page()[0]; }; col = page()[0];
  const bas = (e) => e.offsetTop + e.offsetHeight + 4 + 0.35 * e.querySelectorAll('tr').length, // à l'impression, les traits d'un tableau s'arrondissent un peu plus haut qu'à l'écran
    tient = (c = col) => !c.lastElementChild || bas(c.lastElementChild) <= c.clientHeight + 1;
  for (const m of L) {
    if (m.saut) neuve(); m.el.classList.toggle('tenir', !!m.tenir); if (m.f !== undefined) m.el.dataset.f = m.f; col.append(m.el); if (tient()) continue;
    if (m.tableau && couperTableau(m.el, col, bas)) { let reste = m.el.suite; while (reste) { suivante().append(reste); if (tient() || !couperTableau(reste, col, bas, 3)) break; reste = reste.suite; } if (tient()) continue; }
    // La fiche commencée plus haut suit en entier si elle n'a presque rien pris ; sinon, seuls les titres accompagnent ce morceau
    const enfants = [...col.children], tete = enfants.findIndex((e) => e.dataset.f === String(m.f)), part = tete > 0 ? 1 - enfants[tete].offsetTop / col.clientHeight : 1; let k = enfants.length - 1; if (tete > 0 && part < 0.45 && m.f !== undefined) k = tete; else while (k > 0 && enfants[k - 1].classList.contains('tenir')) k--;
    if (k > 0) { suivante().append(...enfants.slice(k)); if (tient()) continue; if (m.tableau && couperTableau(m.el, col, bas, 3)) { let reste = m.el.suite; while (reste) { suivante().append(reste); if (tient() || !couperTableau(reste, col, bas, 3)) break; reste = reste.suite; } if (tient()) continue; } }
    const e = col.lastElementChild; if (!tient()) e.style.zoom = String(Math.max(0.3, ((col.clientHeight - e.offsetTop) / e.offsetHeight) * 0.98)); // plus haut qu'une page entière : il se réduit
  }
  cols.filter((c) => !c.children.length).forEach((c) => c.classList.add('vide')); pages.forEach((p, i) => { p.querySelector('.p-pied b').textContent = `${i + 1} / ${pages.length}`; });
  doc.querySelectorAll('[data-page]').forEach((e) => { const p = pages.findIndex((x) => x.querySelector(`[data-fiche="${e.dataset.page}"]`)); e.textContent = p < 0 ? '' : p + 1; }); return pages.length;
}
// Un tableau trop long passe à la page suivante ligne par ligne, avec sa première ligne répétée et les mêmes colonnes
function couperTableau(e, col, bas, mini = 7) { // un petit tableau change de page en entier
  const t = e.querySelector('table'), R = [...t.tBodies[0].rows]; if (R.length < mini) return false; if (!t.querySelector('colgroup')) { const W = [...t.rows[0].cells].map((c) => c.offsetWidth), s = W.reduce((a, b) => a + b, 0); t.prepend(h('colgroup', {}, W.map((w) => h('col', { style: { width: `${(w / s) * 100}%` } })))); t.style.tableLayout = 'fixed'; }
  const autres = []; while (t.tBodies[0].rows.length > 2 && bas(e) > col.clientHeight + 1) { const r = [...t.tBodies[0].rows].at(-1); r.remove(); autres.unshift(r); } if (bas(e) > col.clientHeight + 1) { t.tBodies[0].append(...autres); return false; } if (!autres.length) return false;
  const c = e.cloneNode(true); c.querySelector('tbody').replaceChildren(...autres); c.classList.add('suite'); e.suite = c; return true;
}

// ---------- fabriquer le document ----------
export const ENTETE = (titre) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><base href="${new URL('.', location.href).href}"><title>${titre.replace(/[<&>]/g, ' ')}</title><link rel="stylesheet" href="css/commun.css"><link rel="stylesheet" href="css/fiches.css"></head><body class="fiches-doc"></body></html>`;
const nomFichier = (quiz) => `Fiches ${(quiz.titre || 'Pickwizz').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim()}`;
// Remplit un cadre avec les pages ; rend leur nombre. « choisies » : les identifiants des fiches à garder, toutes si rien n'est dit
export async function composerPages(cadre, quiz, r, choisies) {
  const doc = await new Promise((ok) => { cadre.onload = () => ok(cadre.contentDocument); cadre.srcdoc = ENTETE(nomFichier(quiz)); }); doc.body.classList.add(r.sens); doc.head.append(h('style', {}, `@page { size: A4 ${r.sens === 'paysage' ? 'landscape' : 'portrait'}; margin: 0; }`));
  const fiches = fichesDe(quiz).filter((f) => !choisies || choisies.has(f.id)).map((f) => garde(f, r)).filter((f) => f.courte.length || f.longue.length); if (!fiches.length) return 0;
  const L = await composer(quiz, fiches, r); if (!cadre.isConnected) return 0; // la fenêtre a été fermée entre-temps
  const attente = h('div.p-attente', {}, L.map((m) => m.el)); doc.body.append(attente); await Promise.all(['400 16px Gabarito', '800 16px Gabarito', '400 16px Shrikhand'].map((f) => doc.fonts.load(f).catch(() => {}))); await doc.fonts.ready;
  await Promise.all([...doc.images].map((i) => (i.complete ? 0 : new Promise((ok) => { i.addEventListener('load', ok); i.addEventListener('error', ok); setTimeout(ok, 6000); })))); doc.querySelectorAll('.fi-media img').forEach((i) => i.naturalWidth && i.closest('.fi-media').style.setProperty('--ra', i.naturalWidth / i.naturalHeight)); // une page se compose une fois les images connues
  const n = mettreEnPages(doc, quiz, L, r); attente.remove(); return n;
}

// ---------- la fenêtre ----------
export function panneauFiches(quiz, { seule } = {}) {
  const toutes = fichesDe(quiz); if (!toutes.length) return avis('Ce questionnaire n’a pas encore de fiche.', { icone: 'fiche' });
  const sourcees = ((B) => B.textes.length + B.medias.length > 0)(bibliographie(toutes)), r = reglages, prises = new Set(seule ? toutes.filter((f) => f.id === seule).map((f) => f.id) : toutes.map((f) => f.id)); if (!prises.size) toutes.forEach((f) => prises.add(f.id)); let cadre = null, tour = 0, attente = 0, pret = false;
  const vue = h('div.pdf-vue', { 'aria-busy': 'true' }), etat = h('p.pdf-etat', { 'aria-live': 'polite' }), lancer = bouton('Enregistrer en PDF', imprimer, { icone: 'pdf', classe: 'grand' });
  const poser = (k, v) => { r[k] = v; try { localStorage.setItem(RANGEE, JSON.stringify(r)); } catch { /* navigation privée */ } bientot(); }, bientot = () => { clearTimeout(attente); lancer.disabled = true; vue.setAttribute('aria-busy', 'true'); attente = setTimeout(faire, 120); };
  const cases = toutes.map((f) => { const c = h('input', { type: 'checkbox', onchange: () => { if (c.checked) prises.add(f.id); else prises.delete(f.id); maj(); bientot(); } }); c.checked = prises.has(f.id); return h('label', {}, c, h('span', {}, f.n && h('small', {}, f.n), texteCourt(f.titre), h('small', {}, [f.courte.length && 'courte', f.longue.length && 'longue'].filter(Boolean).join(' et ')))); }), tout = bouton('', () => { const oui = prises.size < toutes.length; prises.clear(); if (oui) toutes.forEach((f) => prises.add(f.id)); cases.forEach((c) => { c.firstChild.checked = oui; }); maj(); bientot(); }, { classe: 'discret' });
  const maj = () => { tout.replaceChildren(h('span', {}, prises.size < toutes.length ? 'Tout cocher' : 'Tout décocher')); }; maj();
  const taille = () => { if (!cadre) return; const w = r.sens === 'paysage' ? 1163 : 834, k = Math.min(1, vue.clientWidth / w); Object.assign(cadre.style, { width: `${w}px`, height: `${vue.clientHeight / k}px`, transform: `scale(${k})`, left: `${(vue.clientWidth - w * k) / 2}px` }); }, guet = new ResizeObserver(taille); guet.observe(vue);
  async function faire() {
    const moi = ++tour; if (!prises.size) { vue.replaceChildren(h('p', {}, 'Coche au moins une fiche.')); etat.textContent = ''; cadre = null; vue.setAttribute('aria-busy', 'false'); return; }
    lancer.disabled = true; if (!cadre) { vue.replaceChildren(h('p', {}, 'Mise en page des fiches…')); etat.textContent = ''; } const c = h('iframe', { title: 'Aperçu des pages', class: 'arrive' }); vue.append(c); const ancien = cadre; cadre = c; taille(); let n = 0; try { n = await composerPages(c, quiz, r, prises); } catch (e) { console.error(e); } if (moi !== tour) return c.remove(); [...vue.children].forEach((x) => x !== c && x.remove()); ancien?.remove(); c.classList.remove('arrive'); vue.setAttribute('aria-busy', 'false');
    if (!n) { c.remove(); cadre = null; vue.replaceChildren(h('p', {}, r.contenu === 'longue' ? 'Aucune des fiches cochées n’a de version longue.' : 'Aucune des fiches cochées n’a de version courte.')); etat.textContent = ''; return; } etat.textContent = pluriel(n, 'page'); lancer.disabled = false; pret = true;
  }
  function imprimer() { if (!cadre || !pret) return; const w = cadre.contentWindow, avant = document.title; document.title = nomFichier(quiz); const remettre = () => { document.title = avant; }; w.addEventListener('afterprint', remettre, { once: true }); setTimeout(remettre, 60000); w.focus(); w.print(); }
  feuillet('Fiches en PDF', [h('div.pdf-choix', {}, h('div.ligne', {}, h('h3', {}, 'Contenu'), choix([{ v: 'courte', t: 'Fiches courtes' }, { v: 'longue', t: 'Fiches longues' }, { v: 'deux', t: 'Les deux' }], r.contenu, (v) => poser('contenu', v), { nom: 'Contenu' })), h('div.ligne', {}, h('h3', {}, 'Mise en page'), choix([{ v: 'suite', t: 'À la suite' }, { v: 'une', t: 'Une fiche par page' }], r.pages, (v) => poser('pages', v), { nom: 'Mise en page' }), choix([{ v: 'portrait', t: 'A4 portrait' }, { v: 'paysage', t: 'A4 paysage, deux colonnes' }], r.sens, (v) => poser('sens', v), { nom: 'Sens de la page' })), interrupteur('Question et bonne réponse', r.question, (v) => poser('question', v), 'Rappelées au-dessus de chaque fiche'), sourcees && h('div.ligne', {}, h('h3', {}, 'Sources des textes et des images'), choix([{ v: 'fin', t: 'Bibliographie à la fin' }, { v: 'fiche', t: 'Sous chaque fiche' }, { v: 'sans', t: 'Images seulement' }], r.sources, (v) => poser('sources', v), { nom: 'Sources' })), h('div.pdf-liste', {}, h('div', {}, h('h3', {}, 'Fiches'), tout), h('div.pdf-cases', {}, cases)), h('div.pdf-fin', {}, h('div', {}, lancer, etat), h('p.aide', {}, 'La fenêtre d’impression s’ouvre : comme imprimante, choisis « Enregistrer au format PDF ».'))), vue], { classe: 'pdf-fen', surFermer: () => { tour++; guet.disconnect(); clearTimeout(attente); } }); faire();
}
