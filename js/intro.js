// L'ouverture : deux boutons, « Fun » et « Corporate ». Chacun lance son animation, puis son accueil. Celle du Corporate est dans intro-corporate.js.
// Ici, celle de la fête. Une balle rebondit : à chaque bond une lettre sort de terre, elle laisse un point sur le premier i,
// repart se poser sur le second, et l'équilibriste arrive en roulant. Un clic ou une touche, et on passe. Avant elle, un petit chargeur attend la signature sonore ; le décor se prépare après le départ.
//
// Ce qui la garde fluide : chaque mouvement est calculé d'avance avec de vraies lois (gravité, ressorts, roulement), puis confié en une fois à la
// carte graphique. Elle le joue seule, même quand la page est occupée à fabriquer le décor. À deux conditions : on anime une boîte, jamais un <svg>
// (d'où l'emballage de chaque morceau), et une seule animation à la fois par boîte et par propriété.
import { VUE, MORCEAUX } from './logo-morceaux.js';
import { RETARD, attendre, ouvrir, latence, signature, depart, annoncerDepart } from './signature.js';
import { versionDe, choisirVersion } from './version.js';
import { jouerCorporate, precharger } from './intro-corporate.js';

const boite = document.getElementById('intro'), q = new URLSearchParams(location.search), [VX, VY, VL, VH] = VUE, { PI, min, max, exp, sin, cos, sqrt, hypot } = Math;
// Pas d'intro quand on arrive droit sur un quiz, ni dans un cadre ; en mouvement réduit, le logo se montre simplement
const directe = q.has('quiz') || q.has('sansintro') || self !== top, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pretAccueil = document.body.dataset.etape === 'accueil';
const pret = new Promise((ok) => { if (pretAccueil) ok(); addEventListener('accueil-pret', () => { pretAccueil = true; ok(); }, { once: true }); depart.then(() => setTimeout(ok, 15000)); });
const visible = new Promise((ok) => { addEventListener('accueil-visible', ok, { once: true }); pret.then(ok); }); let presser; const presse = new Promise((ok) => { presser = ok; }); // « Passer » n'attend que les questionnaires, pas le décor

// ---------- la partition (en millisecondes) : quand la balle touche chaque lettre, quand elle se pose, quand le chapeau tombe, quand tout éclate ----------
export const PARTITION = { lettres: [260, 430, 600, 770, 1110, 1280, 1450, 1620], point: 1960, roule: 1310, chapeau: 2300, eclat: 2470, fin: 3450 };

const dodo = (ms) => new Promise((r) => setTimeout(r, ms));
const modele = boite?.querySelector('.versions')?.cloneNode(true); let rouvert = false;
if (boite && !directe) debut().catch((e) => { console.error(e); choisirVersion(globalThis.versionVoulue || 'gamification'); annoncerDepart(); document.documentElement.classList.remove('intro-cache'); boite.remove(); dispatchEvent(new Event('intro-finie')); }); else { boite?.remove(); annoncerDepart(); }

// ---------- le choix : l'univers cliqué balaie l'écran, puis laisse la place à son animation ----------
async function demander(choix, film = true) {
  const V = [...choix.children], libre = (globalThis.requestIdleCallback || setTimeout); if (film) libre(() => precharger()); // le film du Corporate arrive pendant qu'on choisit
  const fleche = (e) => { const i = { ArrowLeft: 0, ArrowUp: 0, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (i === undefined) return; e.preventDefault(); V[i].focus(); }; addEventListener('keydown', fleche);
  if (!globalThis.versionVoulue) await new Promise((ok) => addEventListener('version-voulue', ok, { once: true })); removeEventListener('keydown', fleche);
  const v = globalThis.versionVoulue; choix.classList.add('pris'); choix.dataset.pris = v; V.forEach((b) => { b.disabled = true; }); return v;
}
// Le logo de l'accueil ramène au même choix, sans recharger la page : le plein écran et la musique restent. prendre(version) prépare l'accueil derrière l'image choisie. Échap : on garde la version en cours
export async function rechoisir(actuelle, prendre, couvert = () => {}) {
  if (!modele || rouvert) return; rouvert = true; document.documentElement.classList.remove('direct'); globalThis.versionVoulue = undefined;
  const voile = document.createElement('div'), choix = modele.cloneNode(true), dire = (v) => { if (globalThis.versionVoulue) return; globalThis.versionVoulue = v; dispatchEvent(new Event('version-voulue')); }, echap = (e) => { if (e.key !== 'Escape') return; e.preventDefault(); dire(actuelle); };
  voile.className = 'intro retour'; voile.append(choix); document.body.append(voile); choix.addEventListener('click', (e) => { const b = e.target.closest('[data-version]'); if (b) dire(b.dataset.version); }); addEventListener('keydown', echap);
  const fondu = (de, a, ms) => voile.animate([{ opacity: de }, { opacity: a }], { duration: calme ? 1 : ms, easing: 'ease', fill: 'both' }).finished.catch(() => {}), attendu = demander(choix, false);
  await fondu(0, 1, 280); couvert(); if (!globalThis.versionVoulue) choix.querySelector(`[data-version=${actuelle}]`).focus({ preventScroll: true });
  const v = await attendu; removeEventListener('keydown', echap); await dodo(calme ? 60 : 640); const lent = setTimeout(() => { const s = document.createElement('span'); s.className = `retour-attente ${v}`; s.setAttribute('role', 'status'); s.textContent = 'Chargement…'; voile.append(s); }, 900); try { await Promise.race([prendre(v), dodo(9000)]); } catch (e) { console.error(e); } clearTimeout(lent);
  await fondu(1, 0, 380); voile.remove(); rouvert = false;
}
async function debut() {
  document.documentElement.classList.add('intro-cache'); const choix = boite.querySelector('.versions'), decor = q.get('decor'), v = decor || !choix ? versionDe({ decor }) : await demander(choix);
  if (choix && !decor) await dodo(calme ? 60 : 640); choisirVersion(v); // le décor ne commence à se préparer qu'une fois l'écran balayé : le mouvement reste fluide
  if (choix) {
    boite.dataset.version = v;
    // Le même clic rend parfois le plein écran : on attend que la page ait sa vraie taille pour mesurer le logo
    if (globalThis.pleinEnCours) { await Promise.race([globalThis.pleinEnCours, dodo(1500)]); for (let a = 0; a !== innerWidth * innerHeight;) { a = innerWidth * innerHeight; await dodo(80); } }
    if (!decor && !calme) choix.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => choix.remove(), () => choix.remove()); else choix.remove();
  }
  return v === 'corporate' ? jouerCorporate({ boite, calme, pret, visible, estPret: () => pretAccueil }) : jouer();
}

async function jouer() {
  const E = (cls, dans) => { const e = document.createElement('div'); e.className = cls; dans.append(e); return e; };
  const ciel = E('intro-ciel', boite), rayons = E('intro-rayons', boite), nuit = E('intro-nuit', boite), logo = E('intro-logo', boite), coeur = E('etage', logo); logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', 'Pickwizz !');
  const pc = (v, t) => `${((v / t) * 100).toFixed(3)}%`, placer = (e, [x, y, l, h]) => { Object.assign(e.style, { left: pc(x - VX, VL), top: pc(y - VY, VH), width: pc(l, VL), height: pc(h, VH) }); return e; };
  const svg = (m, cls, dans = coeur) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', m.b.join(' ')); e.innerHTML = m.s; const b = E(`morceau ${cls}`, dans); b.append(e); return placer(b, m.b); };
  const de = (id) => MORCEAUX.filter((m) => m.id === id), pivot = (e, x, y) => { e.style.transformOrigin = `${pc(x - VX, VL)} ${pc(y - VY, VH)}`; return e; };
  const blanc = svg(de('blanc')[0], 'fond'), marine = svg(de('marine')[0], 'fond'), lettres = MORCEAUX.filter((m) => m.l !== undefined).map((m) => ({ ...m, e: svg(m, 'lettre') })), [bas, haut] = de('point'), pointHaut = svg(haut, 'point');
  const traine = [0, 1, 2].map(() => placer(E('traine', coeur), [bas.b[0] + 58, bas.b[1] + 58, bas.b[2] - 116, bas.b[3] - 116])), balle = svg(bas, 'point');
  const AX = 2921, AY = -250, troupe = E('etage', coeur), ballon = svg(de('ballon')[0], 'ballon', troupe), berce = pivot(E('etage', troupe), AX, AY), buste = pivot(E('etage', berce), AX, AY); svg(de('corps')[0], 'corps', buste); const chapeau = svg(de('chapeau')[0], 'chapeau', buste);
  logo.style.visibility = 'hidden'; // il attend le départ : d'ici là, on ne voit que le chargeur

  let fini = false; const anim = [], va = (e, k, o) => { const a = e.animate(k, { fill: 'both', ...o }); anim.push(a); return a; };
  const P = PARTITION, n2 = (v) => +v.toFixed(2), n4 = (v) => +v.toFixed(4);
  // Un film : l'état du mouvement tous les soixantièmes de seconde, joué tel quel par la carte graphique
  const film = (e, debut, fin, f) => { const n = max(1, Math.round((fin - debut) * 0.06)), K = []; for (let i = 0; i <= n; i++) K.push(f(debut + i / 0.06)); return va(e, K, { delay: debut, duration: n / 0.06, easing: 'linear' }); };
  // Un ressort : il rejoint sa cible, dépasse un peu, revient. hz : sa vitesse, z : son amortissement. chocs : [instant, élan]
  const ressort = (hz, z, { x = 0, v = 0, cible = 0, debut = 0, chocs = [] } = {}) => { const w = 2 * PI * hz; let t = debut, i = 0; chocs = [...chocs].sort((a, b) => a[0] - b[0]); return (T, force = 0) => { while (t < T) { const d = min(4, T - t) / 1000; while (i < chocs.length && chocs[i][0] <= t) v += chocs[i++][1]; v += (-w * w * (x - cible) - 2 * z * w * v + force) * d; x += v * d; t += d * 1000; } return x; }; };
  const doux = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };

  // Le chargeur est déjà dans la page. lance : l'instant du départ ; avant lui, un geste lance l'intro, après lui, il la passe
  const attente = boite.querySelector('.intro-attente'), balleAttente = attente?.querySelector('button'); let lance = 0, partir; const geste = new Promise((ok) => { partir = ok; });

  // En attendant le décor, l'équilibriste se balance ; le balancement s'installe peu à peu et s'arrête en douceur
  const bercer = () => va(berce, Array.from({ length: 481 }, (_, i) => ({ transform: `rotate(${n2(2.6 * doux(i / 50) * sin((2 * PI * i) / 51))}deg)` })), { duration: 16000 });
  const sortir = async (vite) => {
    if (vite) { boite.classList.add('fini'); visible.then(presser); } if (fini) return; fini = true; annoncerDepart(); attente?.remove(); logo.style.visibility = ''; if (vite) anim.forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
    if (!pretAccueil) { if (!calme) bercer(); await Promise.race([pret, presse]); }
    boite.classList.add('fini'); removeEventListener('keydown', touche, true);
    const but = document.querySelector('.panneau-accueil .logo.fete')?.getBoundingClientRect(), r = logo.getBoundingClientRect(), d = calme ? 250 : 780;
    const pose = getComputedStyle(berce).transform; berce.getAnimations().forEach((a) => a.cancel()); if (pose !== 'none') va(berce, [{ transform: pose }, { transform: 'none' }], { duration: d * 0.7, easing: 'ease-out' });
    boite.style.background = 'none'; for (const x of [ciel, rayons, nuit]) va(x, [{ opacity: 1 }, { opacity: 0 }], { duration: d * 0.8, easing: 'cubic-bezier(.4,0,.6,1)' });
    if (but?.width && !calme) await va(logo, [{ transform: 'none' }, { transform: `translate(${n2(but.left - r.left)}px, ${n2(but.top - r.top)}px) scale(${n4(but.width / r.width)}, ${n4(but.height / r.height)})` }], { duration: d, easing: 'cubic-bezier(.6,0,.16,1)' }).finished.catch(() => {}); else await va(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: d }).finished.catch(() => {});
    document.documentElement.classList.remove('intro-cache'); boite.remove(); dispatchEvent(new Event('intro-finie'));
  };
  const touche = (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; if (!lance && e.key !== 'Escape') return partir(); e.preventDefault(); e.stopPropagation(); sortir(true); }; addEventListener('keydown', touche, true); addEventListener('click', () => lance || partir(), true); boite.addEventListener('click', () => lance && performance.now() - lance > 600 && sortir(true)); // un double clic sur « Commencer » ne passe pas l'intro
  if (calme) { lance = 1; annoncerDepart(); attente?.remove(); logo.style.visibility = ''; traine.forEach((e) => e.remove()); va(logo, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); await dodo(1500); return sortir(); }

  // ---------- le départ : la signature d'abord. Si le navigateur exige un geste, la balle du chargeur devient le bouton qui lance l'image et le son ensemble ----------
  let sonore = await attendre(); if (fini) return;
  if (sonore === 'geste' && attente) {
    await Promise.race([new Promise((ok) => balleAttente.addEventListener('animationiteration', ok, { once: true })), dodo(800)]); if (fini) return; // elle se pose avant de grandir
    attente.classList.add('pret'); balleAttente.disabled = false; balleAttente.setAttribute('aria-label', 'Commencer'); attente.querySelector('.intro-mot').textContent = 'Commencer'; balleAttente.focus({ preventScroll: true });
    await geste; await dodo(0); sonore = (await ouvrir()) ? 'oui' : 'non';
    if (globalThis.pleinEnCours) { await Promise.race([globalThis.pleinEnCours, dodo(1500)]); for (let a = 0; a !== innerWidth * innerHeight;) { a = innerWidth * innerHeight; await dodo(80); } }
    if (fini) return;
  }
  lance = performance.now(); logo.style.visibility = ''; const L = logo.getBoundingClientRect(), u = L.width / VL;
  if (attente) va(attente, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 180, easing: 'ease-in' }).finished.then(() => attente.remove(), () => attente.remove()); anim.length = 0;
  const passer = document.createElement('button'); passer.type = 'button'; passer.className = 'intro-passer'; passer.textContent = 'Passer'; boite.append(passer);

  // ---------- la balle : une vraie parabole par bond, une course sans à-coup, elle s'étire en vol et s'écrase au sol ----------
  const cx = bas.b[0] + bas.b[2] / 2, cy = bas.b[1] + bas.b[3] / 2, R = bas.b[2] / 2 - 58, sol = (l) => (l ? -R : -806 - R);
  const saut = (d) => 0.0098 * d * d; // la même gravité pour tous les bonds : plus il dure, plus il monte
  const A = [{ t: 0, x: -760, y: VY - L.top / u - 320, h: 0 }, ...lettres.map((m, i) => ({ t: P.lettres[i], x: m.b[0] + m.b[2] * 0.47, y: sol(m.l), h: i ? saut(P.lettres[i] - P.lettres[i - 1]) : 120 })), { t: P.point, x: cx, y: cy, h: saut(P.point - P.lettres[7]) }, { t: P.point + 105, x: cx, y: cy, h: saut(105) }, { t: P.point + 160, x: cx, y: cy, h: saut(55) }];
  const allant = (i) => (A[i + 1].x - A[i].x) / (A[i + 1].t - A[i].t), pente = A.map((_, i) => (!i ? allant(0) : i > 8 || allant(i - 1) * allant(i) <= 0 ? 0 : (allant(i - 1) + allant(i)) / 2)); // la vitesse au passage de chaque bond : c'est elle qui lie les bonds entre eux
  const ou = (t) => { t = min(A.at(-1).t, max(0, t)); let i = 1; while (i < A.length - 1 && t > A[i].t) i++; const a = A[i - 1], b = A[i], d = b.t - a.t, k = (t - a.t) / d, k2 = k * k, k3 = k2 * k; return [(2 * k3 - 3 * k2 + 1) * a.x + (k3 - 2 * k2 + k) * d * pente[i - 1] + (3 * k2 - 2 * k3) * b.x + (k3 - k2) * d * pente[i], a.y + (b.y - a.y) * k - 4 * b.h * k * (1 - k)]; };
  const appui = (t) => A.reduce((s, a, i) => max(s, i ? [1, 0.45, 0.2][max(0, i - 9)] * exp(-(((t - a.t) / 26) ** 2)) : 0), 0), allure = (t) => { const [a, b] = ou(t - 5), [c, d] = ou(t + 5); return [(c - a) / 10, (d - b) / 10]; };
  const forme = (t, k = 1) => { const [x, y] = ou(t), [vx, vy] = allure(t), v = hypot(vx, vy) || 1e-6, p = appui(t), s = min(0.34, v * 0.05) * (1 - p), e = 1 + s, m = 1 / sqrt(e), c = vx / v, z = vy / v, ex = (1 + 0.26 * p) * k, ey = (1 - 0.32 * p) * k; return `matrix(${n4((e * c * c + m * z * z) * ex)},${n4((e - m) * c * z * ey)},${n4((e - m) * c * z * ex)},${n4((e * z * z + m * c * c) * ey)},${n2((x - cx) * u)},${n2((y - cy + R * 0.32 * p) * u)})`; };
  const Tb = A.at(-1).t; film(balle, 0, Tb, (t) => ({ transform: forme(t) }));
  traine.forEach((e, i) => film(e, 0, Tb + 100, (t) => { const r = t - 26 * (i + 1), v = hypot(...allure(max(0, r))); return { transform: forme(max(0, r), 0.92 - i * 0.13), opacity: n2(r <= 0 || r > P.point ? 0 : min(1, v / 5) * [0.42, 0.26, 0.13][i]) }; }));

  // ---------- les lettres : chacune est un ressort. Elle sent aussi ses voisines arriver, et toutes frémissent à l'éclat final ----------
  const rang = (i) => (i < 4 ? 0 : 1); lettres.forEach((m, i) => {
    const t0 = P.lettres[i] - 12, voisines = P.lettres.map((t, j) => [t + 30 * (j - i), -2.1 * exp(-(j - i - 1) * 0.8), j]).filter(([, , j]) => j > i && rang(j) === rang(i)), eclat = P.eclat + 24 * (i % 4) + 30 * rang(i);
    const H = ressort(3.1, 0.36, { cible: 1, debut: t0, chocs: [[t0, 10], ...voisines, [eclat, -4.6]] }), B = ressort(2.6, 0.24, { debut: t0, chocs: [[t0, 62], ...voisines.map(([t, v]) => [t, v * -14]), [eclat, i % 2 ? 46 : -46]] });
    film(m.e, t0, P.fin, (t) => { const h = max(0, H(t)); return { transform: `rotate(${n2(B(t))}deg) scale(${n4(min(1.35, 1 / sqrt(max(0.4, h))))},${n4(h)})` }; });
  });
  const tp = P.lettres[1] + 150, G = ressort(3.4, 0.32, { cible: 1, debut: tp, chocs: [[tp, 9], [P.eclat + 40, 5]] }); film(pointHaut, tp, P.fin, (t) => ({ transform: `scale(${n4(max(0, G(t)))})` }));

  // ---------- l'équilibriste : le ballon roule vraiment (il tourne d'autant qu'il avance) et le corps compense chaque accélération ----------
  const D = innerWidth - L.left - L.width * 0.6, X = ressort(1.12, 0.74, { x: D, v: -D * 2.6, debut: P.roule }), route = []; for (let t = P.roule; t <= P.fin + 20; t += 5) route.push(X(t)); const x = (t) => { const k = min(route.length - 1.001, max(0, (t - P.roule) / 5)), i = Math.floor(k); return route[i] + (route[i + 1] - route[i]) * (k - i); };
  film(troupe, P.roule, P.fin, (t) => ({ transform: `translateX(${n2(x(t))}px)` })); film(ballon, P.roule, P.fin, (t) => ({ transform: `rotate(${n2((x(t) / (242 * u)) * (180 / PI))}deg)` }));
  const elan = (t) => (x(t + 12) - 2 * x(t) + x(t - 12)) / 0.000144 / D, F = ressort(1.55, 0.3, { x: 6, debut: P.roule, chocs: [[P.chapeau, 34], [P.eclat, -30]] }), Y = ressort(3.6, 0.3, { cible: 1, x: 1, debut: P.roule, chocs: [[P.chapeau, -3.6], [P.eclat, 2.4]] });
  film(buste, P.roule, P.fin, (t) => { const f = F(t, t > P.roule + 15 ? -62 * elan(t) : 0), y = Y(t); return { transform: `rotate(${n2(max(-24, min(24, f)))}deg) scale(${n4(1 / sqrt(y))},${n4(y)})` }; });
  // Le chapeau tombe d'en haut, rebondit deux fois sur la tête et se cale
  const chute = 430, haut0 = max(1900, L.top / u + 1300), g = (2 * haut0) / chute ** 2, v1 = 1.75, d1 = (2 * v1) / g, v2 = v1 * 0.34, d2 = (2 * v2) / g, haute = (t) => { t -= P.chapeau; if (t < 0) return -haut0 + 0.5 * g * max(0, t + chute) ** 2; for (const [v, d] of [[v1, d1], [v2, d2]]) { if (t < d) return -(v * t - 0.5 * g * t * t); t -= d; } return 0; };
  const C = ressort(2.7, 0.22, { debut: P.chapeau, chocs: [[P.chapeau, 150], [P.eclat + 60, -110]] }); film(chapeau, P.chapeau - chute, P.fin, (t) => ({ transform: `translateY(${n2(haute(t) * u)}px) rotate(${n2(t < P.chapeau ? -250 * (1 - doux((t - P.chapeau + chute) / chute)) : C(t))}deg)` }));

  // ---------- l'éclat : le contour s'épanouit, tout le logo respire, les étoiles partent et retombent ----------
  [[marine, -70], [blanc, 0]].forEach(([e, d]) => { const t0 = P.eclat + d, S = ressort(2.7, 0.36, { x: 0.8, cible: 1, debut: t0, chocs: [[t0, 2.4]] }); film(e, t0, P.fin, (t) => ({ transform: `scale(${n4(S(t))})`, opacity: n2(doux((t - t0) / 70)) })); });
  const Z = ressort(2.1, 0.34, { x: 1, cible: 1, debut: P.eclat, chocs: [[P.eclat, 1.05]] }); film(coeur, P.eclat, P.fin, (t) => ({ transform: `scale(${n4(Z(t))})` }));
  const COULEURS = ['#FFC400', '#1E63E9', '#E32636', '#14994A', '#FFFDF8']; for (let i = 0; i < 26; i++) {
    const e = document.createElement('i'), a = (i / 26) * PI * 2 + (i % 2) * 0.12, f = 0.95 + (i % 3) * 0.24, VX0 = cos(a) * f * L.width, VY0 = sin(a) * f * L.height * 1.05 - L.height * 0.25, tour = (i % 2 ? 1 : -1) * (260 + i * 9), ge = L.height * 1.5; e.className = 'etincelle'; e.style.background = COULEURS[i % 5]; coeur.prepend(e);
    film(e, P.eclat - 20, P.eclat + 1080, (t) => { const s = (t - P.eclat + 20) / 1000, k = (1 - exp(-3.1 * s)) / 3.1 * 1.75; return { transform: `translate(${n2(cos(a) * L.width * 0.2 + VX0 * k)}px, ${n2(sin(a) * L.height * 0.2 + VY0 * k + ge * 0.5 * s * s)}px) rotate(${n2(tour * s)}deg) scale(${n4(1.5 * doux(s / 0.16) * (1 - doux((s - 0.55) / 0.55)))})` }; });
  }
  // Un seul top départ, un peu dans le futur, pour toutes les animations et pour le son. Le décor ne commence qu'une fois l'image confiée à la carte graphique
  const top = performance.now() + 120 + (sonore === 'oui' ? latence() : 0); anim.forEach((a) => { a.startTime = top; }); if (sonore === 'oui') signature(top + RETARD);
  Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r)))), dodo(600)]).then(annoncerDepart); await dodo(top + P.fin - performance.now()); sortir();
}
