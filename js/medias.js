// Images et extraits vidéo des questions : le lecteur du grand écran, la réserve de cet ordinateur et le panneau pour les choisir.
import { h, ico, bouton, pastille, feuillet, avis, typo, pluriel } from './ui.js';
import { son, surReglage } from './son.js';
import { youtube, estVideo, estSon, secondes } from './partie.js';

const lien = (s) => (/^(https?:|data:|blob:)/.test(s) ? s : `quiz/images/${encodeURIComponent(s)}`);

// ================= lecteurs =================
// Tous parlent la même langue : { el, ratio, lire(), pause(), rejouer(), arreter(), fermer() }. surRatio donne la vraie forme de l'image, une fois connue.
export function image(src, { surRatio, surRate }) {
  const el = h('img', { src: lien(src), alt: '', draggable: 'false', onload: () => surRatio(el.naturalWidth / el.naturalHeight || 1.5), onerror: () => surRate('Cette image est introuvable.') }); return { el, ratio: 1.6, fermer() {} };
}
export function video(v, o) { return youtube(v.src) ? lecteurYoutube(v, o) : v.son ? lecteurSon(v, o) : lecteurFichier(v, o); }
// Un extrait à écouter : le même lecteur, caché derrière un disque qui tourne tant que ça joue
function lecteurSon(v, o) {
  const l = lecteurFichier(v, { ...o, surRatio: () => {} }), el = h('div.ecoute', {}, h('div.disque', {}, h('i')), h('div.ondes', {}, Array.from({ length: 13 }, (_, i) => h('i', { style: { '--i': i } }))), h('p', {}, 'Ouvre grand tes oreilles'), l.el), joue = () => el.classList.toggle('joue', !l.el.paused);
  ['play', 'playing', 'pause', 'ended'].forEach((e) => l.el.addEventListener(e, joue)); return { ...l, el, ratio: 1.5 };
}
// L'illustration de la question suivante se charge pendant la réponse et le classement, déjà calée au bon passage : la classe n'attend pas devant un écran noir
let avance = null;
export function prevoir(q) {
  const v = q?.video; if (avance && avance.v === v) return; if (avance) { avance.el.removeAttribute('src'); avance.el.load(); avance = null; } if (q?.image) new Image().src = lien(q.image); if (!v || youtube(v.src)) return;
  const el = h('video', { src: lien(v.src), playsinline: true, preload: 'auto' }); el.addEventListener('loadedmetadata', () => { if (v.debut) el.currentTime = v.debut; }); veiller(el); avance = { v, el };
}
// Il arrive que le navigateur attende pour rien au milieu d'un long film : après 3 secondes sans rien recevoir, on redemande. Un film de Wikimedia existe en plusieurs tailles, la deuxième relance prend la plus légère.
function veiller(el) {
  let n = 0; el.addEventListener('stalled', () => { if (el.readyState >= 3 || ++n > 5) return; const leger = el.src.replace(/\.(480|360)p\.vp9\.webm$/, '.240p.vp9.webm'), joue = !el.paused; if (n > 1 && leger !== el.src) el.src = leger; else el.load(); if (joue) el.play().catch(() => {}); });
}
function lecteurFichier(v, { surRatio, surRate, surFin, surGeste }) {
  const pret = avance?.v === v ? avance.el : null; if (pret) avance = null; if (pret?.readyState) queueMicrotask(() => pret.videoWidth && surRatio(pret.videoWidth / pret.videoHeight)); if (pret?.error) queueMicrotask(() => surRate('Cet extrait est illisible : le format MP4 passe partout.'));
  let actif = false; const el = pret || h('video', { src: lien(v.src), playsinline: true, preload: 'auto' }); if (!pret) veiller(el); const finir = () => { if (actif) { actif = false; surFin(); } }, muet = () => { el.muted = son.muet; };
  el.addEventListener('loadedmetadata', () => { if (el.videoWidth) surRatio(el.videoWidth / el.videoHeight); if (v.debut && el.currentTime < v.debut) el.currentTime = v.debut; });
  el.addEventListener('timeupdate', () => { if (actif && v.fin && el.currentTime >= v.fin) { el.pause(); finir(); } }); el.addEventListener('ended', finir); el.addEventListener('error', () => { if (el.getAttribute('src')) surRate('Cet extrait est illisible : le format MP4 passe partout.'); });
  for (const [e, oui] of [['waiting', true], ['playing', false], ['pause', false]]) el.addEventListener(e, () => el.closest('.media')?.classList.toggle('charge', oui && actif)); // réseau lent : on le dit
  muet(); const libre = surReglage(muet), lire = () => { actif = true; el.play().catch((e) => { if (e.name === 'NotAllowedError') surGeste(); }); };
  return { el, ratio: 16 / 9, lire, pause: () => (el.paused ? lire() : el.pause()), rejouer: () => { el.currentTime = v.debut || 0; lire(); }, arreter: () => { actif = false; el.pause(); }, fermer: () => { actif = false; libre(); el.pause(); el.removeAttribute('src'); el.load(); } };
}
// YouTube : le cadre officiel, sans cookies avant la lecture, commandé par messages
function lecteurYoutube(v, { surRate, surFin, surGeste }) {
  const HOTE = 'https://www.youtube-nocookie.com', q = new URLSearchParams({ autoplay: 1, enablejsapi: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin }); if (v.debut) q.set('start', Math.floor(v.debut));
  let actif = true, vu = false, joue = false; const finir = () => { if (actif) { actif = false; surFin(); } }, dire = (m) => el.contentWindow?.postMessage(JSON.stringify(m), HOTE), ordre = (func, ...args) => dire({ event: 'command', func, args });
  const el = h('iframe', { src: `${HOTE}/embed/${youtube(v.src)}?${q}`, allow: 'autoplay; encrypted-media; fullscreen', referrerpolicy: 'strict-origin-when-cross-origin', title: 'Extrait vidéo', onload: () => { dire({ event: 'listening', id: 1, channel: 'widget' }); ordre(son.muet ? 'mute' : 'unMute'); } });
  const ecouter = (e) => {
    if (e.source !== el.contentWindow || e.origin !== HOTE) return; let m; try { m = JSON.parse(e.data); } catch { return; } const etat = m.event === 'onStateChange' ? m.info : m.info?.playerState, t = m.info?.currentTime;
    if (m.event === 'onError') return surRate('YouTube refuse de lire cette vidéo ici.'); if (typeof etat === 'number') { joue = etat === 1; if (joue) vu = true; if (etat === 0 && vu) finir(); } if (actif && vu && v.fin && t >= v.fin) { ordre('pauseVideo'); finir(); }
  };
  addEventListener('message', ecouter); const attente = setTimeout(() => { if (!vu && actif) surGeste(); }, 6000);
  return { el, ratio: 16 / 9, lire: () => { actif = true; ordre('playVideo'); }, pause: () => ordre(joue ? 'pauseVideo' : 'playVideo'), rejouer: () => { actif = true; vu = false; ordre('seekTo', v.debut || 0, true); ordre('playVideo'); }, arreter: () => { actif = false; ordre('pauseVideo'); }, fermer: () => { actif = false; clearTimeout(attente); removeEventListener('message', ecouter); el.remove(); } };
}

// ================= la réserve =================
// Les fichiers choisis restent dans ce navigateur, sur cet ordinateur : rien ne part en ligne.
let ouverture; const base = () => (ouverture ||= new Promise((r, j) => { const d = indexedDB.open('kwizz-illustrations', 1); d.onupgradeneeded = () => d.result.createObjectStore('m'); d.onsuccess = () => r(d.result); d.onerror = () => { ouverture = null; j(d.error); }; }));
const agir = async (mode, f) => { const b = await base(); return new Promise((r, j) => { const t = b.transaction('m', mode), q = f(t.objectStore('m')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => j(t.error); }); };
// Une question écrite ici a sa propre clé : son illustration la suit même si le texte change
const cle = (quiz, q) => (q.k ? `${quiz.id}|#${q.k}` : `${quiz.id}|${q.texte.slice(0, 160)}`);
export const tiroir = { lire: (k) => agir('readonly', (m) => m.get(k)), poser: (k, v) => agir('readwrite', (m) => m.put(v, k)), oter: (k) => agir('readwrite', (m) => m.delete(k)), tout: (debut) => agir('readonly', (m) => m.getAll(IDBKeyRange.bound(debut, `${debut}\uffff`))) };
function poser(q, r) {
  q.origine ||= { image: q.image, video: q.video }; if (q.adresse) { URL.revokeObjectURL(q.adresse); q.adresse = null; } q.reserve = r || null;
  if (!r) return Object.assign(q, q.origine); const src = r.fichier ? (q.adresse = URL.createObjectURL(r.fichier)) : r.src;
  if (r.genre === 'video') Object.assign(q, { image: null, video: { src, debut: r.debut || 0, fin: r.fin || 0, ...((r.son || estSon(src)) && { son: true }) } }); else Object.assign(q, { image: src || null, video: null });
}
// À l'ouverture d'un questionnaire, chaque question retrouve l'illustration choisie sur cet ordinateur
export async function illustrer(quiz) { try { for (const q of quiz.questions) { const r = await agir('readonly', (m) => m.get(cle(quiz, q))); if (r) poser(q, r); } } catch { /* navigation privée : seules les illustrations du fichier restent */ } return quiz; }
export async function retenir(quiz, q, r) { poser(q, r); try { await agir('readwrite', (m) => (r ? m.put(r, cle(quiz, q)) : m.delete(cle(quiz, q)))); navigator.storage?.persist?.().catch(() => {}); } catch { avis('Pas assez de place pour retenir ce fichier : il ne servira que pour cette partie.', { icone: 'dossier', duree: 6 }); } }

// Une photo de téléphone est bien plus grande que l'écran : on la ramène à 1920 points
async function alleger(f) {
  if (!/^image\/(jpeg|png|webp|bmp|avif)$/.test(f.type)) return f; const b = await createImageBitmap(f), k = Math.min(1, 1920 / Math.max(b.width, b.height)); if (k === 1 && f.size < 1.5e6) return f;
  const c = h('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) }); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); return new Promise((r) => c.toBlob((x) => r(x || f), 'image/webp', 0.88));
}
const lisible = (f) => new Promise((r) => { const v = h('video', { preload: 'metadata', muted: true, src: URL.createObjectURL(f) }), fin = (x) => { URL.revokeObjectURL(v.src); r(x); }; v.onloadedmetadata = () => fin(v.duration || 1); v.onerror = () => fin(0); });
export async function recevoir(f) {
  if (f.type.startsWith('image/')) { try { return { genre: 'image', fichier: await alleger(f), nom: f.name }; } catch { avis('Cette image est illisible. Essaie en JPG ou en PNG.', { icone: 'image' }); return null; } }
  const d = /^(video|audio)\//.test(f.type) || estVideo(f.name) ? await lisible(f) : 0; if (!d) { avis('Ce fichier est illisible ici. Le format MP4 passe partout pour une vidéo, le MP3 pour un son.', { icone: 'film', duree: 6 }); return null; }
  if (d > 90) avis('Cet extrait est long. Indique le début et la fin du passage utile, la classe n’attendra pas.', { icone: 'film', duree: 7 }); return { genre: 'video', fichier: f, nom: f.name, ...((f.type.startsWith('audio/') || estSon(f.name)) && { son: true }) };
}

// ================= le panneau =================
const minute = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '');
function apercu(q) {
  if (q.video?.son) return ico('note'); if (q.video) { const id = youtube(q.video.src); return id ? h('img', { alt: '', src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }) : h('video', { src: `${lien(q.video.src)}${q.video.debut ? `#t=${q.video.debut}` : ''}`, muted: true, preload: 'metadata', playsinline: true }); }
  return q.image ? h('img', { alt: '', src: lien(q.image) }) : ico('image');
}
// L'image ou l'extrait d'une question, avec de quoi le choisir, le remplacer ou l'enlever
export function blocIllustration(quiz, q, { titre = '', change, forme = 'div' } = {}) {
    const e = h(`${forme}.illustration`), fichier = h('input', { type: 'file', accept: 'image/*,video/*,audio/*', hidden: true, onchange: () => { const f = fichier.files[0]; fichier.value = ''; if (f) prendre(f); } });
    const prendre = async (f) => { e.classList.add('charge'); const r = await recevoir(f); if (r) await retenir(quiz, q, r); e.classList.remove('charge'); dessiner(); if (r) change?.(); };
    const garder = async (r) => { await retenir(quiz, q, r); dessiner(); change?.(); }, coller = () => {
      const champ = h('input.champ', { type: 'url', placeholder: 'https://… (YouTube, image, vidéo ou son)', 'aria-label': 'Adresse de l’image, de la vidéo ou du son' }), ok = () => { const u = champ.value.trim(); if (!/^https?:\/\/\S+$/.test(u)) return champ.focus(); garder(estVideo(u) ? { genre: 'video', src: u } : { genre: 'image', src: u }); };
      champ.addEventListener('keydown', (x) => { if (x.key === 'Enter') { x.preventDefault(); ok(); } }); e.querySelector('.il-actions').replaceChildren(champ, bouton('Ajouter', ok, { classe: 'papier' })); champ.focus();
    };
    const bornes = () => { const v = q.video, r = () => ({ ...(q.reserve || { genre: 'video', src: v.src }), debut: secondes(a.value), fin: secondes(b.value) }), c = (nom, val) => h('input.champ.court', { type: 'text', inputmode: 'numeric', value: minute(val), placeholder: '0:00', 'aria-label': nom, onchange: () => garder(r()) }), a = c('Début de l’extrait', v.debut), b = c('Fin de l’extrait', v.fin); return h('p.bornes', {}, 'De ', a, ' à ', b, h('small', {}, 'laisse vide pour tout montrer')); };
    const dessiner = () => {
      const a = q.image || q.video, o = q.origine && (q.origine.image || q.origine.video), d = q.origine ? o : a; e.replaceChildren(h('div.il-vue', { class: a ? '' : 'vide' }, apercu(q), q.video && !q.video.son && h('span.il-film', {}, ico('film'))), h('div.il-t', {}, titre && h('b', {}, titre), q.video && bornes(),
        h('div.il-actions', {}, bouton(a ? 'Changer' : 'Image, vidéo ou son', () => fichier.click(), { icone: 'dossier', classe: 'papier' }), bouton('Lien', coller, { icone: 'lien', classe: 'papier' }), a && bouton('Retirer', () => garder(d ? { genre: 'rien' } : null), { classe: 'discret' }), o && q.reserve && bouton('Remettre celle d’origine', () => garder(null), { classe: 'discret' }))), fichier);
    };
    e.addEventListener('dragover', (x) => { x.preventDefault(); e.classList.add('survol'); }); e.addEventListener('dragleave', () => e.classList.remove('survol')); e.addEventListener('drop', (x) => { x.preventDefault(); e.classList.remove('survol'); const f = x.dataTransfer.files[0]; if (f) prendre(f); });
    dessiner(); return e;
}
export function panneauIllustrations(quiz) {
  feuillet('Illustrations', [h('p', {}, 'L’image s’affiche en grand, avec les réponses juste en dessous. Pour une vidéo ou un son, la musique s’efface et le chrono attend la fin de l’extrait. Tu peux aussi glisser un fichier sur une question.'), h('ol.illustrations', {}, quiz.questions.map((q, i) => blocIllustration(quiz, q, { titre: `${i + 1}. ${typo(q.texte)}`, forme: 'li' }))),
    h('p.aide', {}, 'Tes fichiers restent dans ce navigateur, sur cet ordinateur. Pour les emporter ailleurs, enregistre le questionnaire complet, puis ouvre-le avec « Ouvrir un fichier ».'), h('div.rang', {}, bouton('Enregistrer le questionnaire complet', () => emporter(quiz), { icone: 'telecharger', classe: 'papier' }))], { classe: 'large' });
}
const enTexte = (f) => new Promise((r, j) => { const l = new FileReader(); l.onload = () => r(l.result); l.onerror = () => j(l.error); l.readAsDataURL(f); });
export async function emporter(quiz) {
  try {
    const questions = []; for (const q of quiz.questions) {
      const s = q.reserve?.fichier ? await enTexte(q.reserve.fichier) : q.video?.src || q.image, x = { type: q.type, texte: q.texte, choix: q.choix, bonnes: q.bonnes, duree: q.duree, x: q.x, ...(q.info && { info: q.info }), ...(q.credit && !q.reserve && { credit: q.credit }) };
      questions.push(!s ? x : q.video ? { ...x, video: { src: s, ...(q.video.debut && { debut: q.video.debut }), ...(q.video.fin && { fin: q.video.fin }), ...(q.video.son && { son: true }) } } : { ...x, image: s });
    }
    const b = new Blob([JSON.stringify({ id: quiz.id, titre: quiz.titre, sujet: quiz.sujet, ...(quiz.decor && { decor: quiz.decor }), packs: quiz.packs, ...(Object.keys(quiz.parmi || {}).length && { parmi: quiz.parmi }), verrous: quiz.verrous, deblocage: quiz.deblocage, gagnants: quiz.gagnants, questions }, null, 1)], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(b), download: `${quiz.titre.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Questionnaire'}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    avis(`${pluriel(questions.filter((x) => x.image || x.video).length, 'illustration')} dans le fichier enregistré`, { icone: 'telecharger' });
  } catch { avis('Le fichier est trop lourd pour être enregistré d’un seul bloc. Raccourcis ou allège les vidéos.', { icone: 'dossier', duree: 6 }); }
}
