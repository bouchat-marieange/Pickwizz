// L'ouverture Corporate : un petit film (les lettres de laiton sortent d'une laque sombre, sur une mélodie au piano), puis le même logo, détouré, rejoint sa place sur l'accueil.
// Le film est calculé d'avance : ombres douces, reflets et flou de mouvement ne coûtent rien à l'ordinateur pendant qu'il prépare le décor.
import { annoncerDepart, noterFin, volume } from './signature.js';

const FILM = 'img/ouverture-corporate.mp4', LOGO = 'img/logo-corporate.webp', L = 1920, H = 1080, DUREE = 4.6, SON = 6.6;
export const CADRE = [372, 250, 1192, 616]; // où se trouve le logo dans l'image du film : gauche, haut, largeur, hauteur
let arrivee; export const precharger = () => (arrivee ||= (new Image().src = LOGO, fetch(FILM, { priority: 'low' }).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((o) => URL.createObjectURL(new Blob([o], { type: 'video/mp4' }))).catch(() => null)));
const dodo = (ms) => new Promise((r) => setTimeout(r, ms, null)), E = (nom, cls, dans) => { const e = document.createElement(nom); e.className = cls; dans.append(e); return e; };

export async function jouerCorporate({ boite, calme, pret, visible, estPret }) {
  const plateau = E('div', 'film', boite), v = E('video', 'film-v', plateau), logo = E('img', 'film-logo', plateau), passer = E('button', 'intro-passer', boite); Object.assign(v, { playsInline: true, preload: 'auto', disablePictureInPicture: true }); v.setAttribute('aria-hidden', 'true');
  Object.assign(logo, { src: LOGO, alt: 'Pickwizz' }); Object.assign(passer, { type: 'button', textContent: 'Passer' });
  // Le film remplit l'écran, sauf si le logo devait en sortir : il recule alors, et ses bords se fondent dans le noir
  const placer = () => { const plein = Math.max(innerWidth / L, innerHeight / H), s = Math.min(plein, (0.9 * innerWidth) / CADRE[2]), x = (innerWidth - L * s) / 2, y = (innerHeight - H * s) / 2; plateau.classList.toggle('borde', s < plein - 0.001); Object.assign(v.style, { left: `${x}px`, top: `${y}px`, width: `${L * s}px`, height: `${H * s}px` }); Object.assign(logo.style, { left: `${x + CADRE[0] * s}px`, top: `${y + CADRE[1] * s}px`, width: `${CADRE[2] * s}px`, height: `${CADRE[3] * s}px` }); }; placer(); addEventListener('resize', placer);
  let passe; const saut = new Promise((ok) => { passe = ok; }), t0 = performance.now(), touche = (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); passe(true); }; addEventListener('keydown', touche, true); boite.addEventListener('click', () => performance.now() - t0 > 600 && passe(true)); // un double clic sur le choix ne passe pas le film

  // ---------- le film, ou le logo seul (mouvement réduit, film introuvable) ----------
  let joue = false; if (!calme) {
    boite.classList.add('attend'); const src = await Promise.race([precharger(), dodo(9000), saut.then(() => null)]); boite.classList.remove('attend');
    if (src) { const k = volume(); v.volume = Math.min(1, k); v.muted = !k; v.src = src; try { await v.play(); joue = true; } catch { v.muted = true; try { await v.play(); joue = true; } catch { /* le logo seul fera l'affaire */ } } }
  }
  if (joue) { noterFin(performance.now() + (SON - 0.9) * 1000); await Promise.race([new Promise((ok) => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(ok) : ok())), dodo(500)]); v.style.opacity = 1; annoncerDepart(); await Promise.race([saut, (async () => { while (v.currentTime < DUREE - 0.08 && !v.ended && performance.now() - t0 < 14000) await dodo(40); })()]); }
  else { annoncerDepart(); logo.animate([{ opacity: 0, transform: calme ? 'none' : 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: calme ? 400 : 900, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' }); await Promise.race([saut, dodo(1700)]); }
  const vite = await Promise.race([saut, dodo(0)]);

  // ---------- le logo rejoint l'accueil ----------
  await Promise.race(vite ? [visible, pret] : [pret, saut.then(() => visible)]); boite.classList.add('fini'); passer.remove(); removeEventListener('keydown', touche, true); removeEventListener('resize', placer);
  if (vite && joue) { const k = v.volume, d = performance.now(), f = setInterval(() => { v.volume = Math.max(0, k * (1 - (performance.now() - d) / 350)); if (!v.volume) { clearInterval(f); v.pause(); } }, 30); noterFin(0); }
  const but = document.querySelector('.panneau-accueil .logo.noble')?.getBoundingClientRect(), r = logo.getBoundingClientRect(), d = calme ? 250 : 900, fondu = (e, ms) => e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  if (joue) await logo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, fill: 'forwards' }).finished.catch(() => {}); boite.style.background = 'none'; const nuit = E('div', 'film-nuit', boite); boite.prepend(nuit); fondu(nuit, d * 0.8); fondu(v, d * 0.6);
  if (but?.width && !calme) await logo.animate([{ transform: 'none' }, { transform: `translate(${but.left - r.left}px, ${but.top - r.top}px) scale(${but.width / r.width}, ${but.height / r.height})` }], { duration: d, easing: 'cubic-bezier(.6,0,.16,1)', fill: 'forwards' }).finished.catch(() => {}); else await fondu(logo, d).finished.catch(() => {});
  document.documentElement.classList.remove('intro-cache'); logo.remove(); nuit.remove(); boite.removeAttribute('id'); dispatchEvent(new Event('intro-finie'));
  // Les dernières notes finissent de sonner derrière l'accueil
  const ranger = () => { boite.remove(); if (v.src) { v.removeAttribute('src'); v.load(); } arrivee?.then((u) => u && URL.revokeObjectURL(u)); }; if (!joue || v.ended || v.paused) ranger(); else { v.addEventListener('ended', ranger, { once: true }); setTimeout(ranger, 4000); }
}
