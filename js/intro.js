// L'intro du logo, avant la page d'accueil. Une balle rebondit : à chaque bond une lettre sort de terre, elle laisse un point sur le premier i,
// repart se poser sur le second, et l'équilibriste arrive en roulant. Un clic ou une touche, et on passe. Le décor se charge pendant ce temps.
import { VUE, MORCEAUX } from './logo-morceaux.js';

const boite = document.getElementById('intro'), q = new URLSearchParams(location.search), [VX, VY, VL, VH] = VUE;
// Pas d'intro quand on arrive droit sur un quiz, ni dans un cadre ; en mouvement réduit, le logo se montre simplement
const directe = q.has('quiz') || q.has('sansintro') || self !== top, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let pretAccueil = document.body.dataset.etape === 'accueil', son = null;
const pret = new Promise((ok) => { if (pretAccueil) ok(); addEventListener('accueil-pret', () => { pretAccueil = true; ok(); }, { once: true }); setTimeout(ok, 15000); });
const bruit = (nom, ...a) => { if (son?.eveille()) son.jouer(nom, ...a); };

if (boite && !directe) jouer(); else boite?.remove();

async function jouer() {
  document.documentElement.classList.add('intro-cache');
  const E = (cls, dans, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; dans.append(e); return e; };
  E('intro-ciel', boite); E('intro-rayons', boite); const logo = E('intro-logo', boite); logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', 'Pickwizz !');
  const pc = (v, t) => `${((v / t) * 100).toFixed(3)}%`, placer = (e, [x, y, l, h]) => { Object.assign(e.style, { left: pc(x - VX, VL), top: pc(y - VY, VH), width: pc(l, VL), height: pc(h, VH) }); return e; };
  const svg = (m, cls, dans = logo) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', m.b.join(' ')); e.setAttribute('class', cls); e.innerHTML = m.s; dans.append(e); return placer(e, m.b); };
  const de = (id) => MORCEAUX.filter((m) => m.id === id), blanc = svg(de('blanc')[0], 'fond'), marine = svg(de('marine')[0], 'fond'), lettres = MORCEAUX.filter((m) => m.l !== undefined).map((m) => ({ ...m, e: svg(m, 'lettre') }));
  const [, haut] = de('point'), [bas] = de('point'), pointHaut = svg(haut, 'point'), balle = document.createElement('div'), saute = document.createElement('div'); // la balle : un étage avance, l'autre saute
  balle.style.cssText = saute.style.cssText = 'position:absolute;inset:0;will-change:transform'; balle.append(saute); const rond = svg(bas, 'point', saute); logo.append(balle);
  const troupe = E('troupe', logo), ballon = svg(de('ballon')[0], 'ballon', troupe), corps = svg(de('corps')[0], 'corps', troupe), chapeau = svg(de('chapeau')[0], 'chapeau', troupe); ballon.style.transformOrigin = '50% 50%'; corps.style.transformOrigin = '38% 100%';
  const passer = document.createElement('button'); passer.type = 'button'; passer.className = 'intro-passer'; passer.textContent = 'Passer'; boite.append(passer);

  let fini = false; const anim = [], va = (e, k, o) => { const a = e.animate(k, { fill: 'both', ...o }); anim.push(a); return a; }, dodo = (ms) => new Promise((r) => setTimeout(r, ms));
  const sortir = async (vite) => {
    if (fini) return; fini = true; boite.classList.add('fini'); removeEventListener('keydown', touche, true); if (vite) anim.forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
    if (!pretAccueil) { va(troupe, [{ transform: 'rotate(-2.4deg)' }, { transform: 'rotate(2.4deg)' }], { duration: 700, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', fill: 'none' }); await pret; } // l'équilibriste patiente tant que le décor n'est pas là
    const but = document.querySelector('.panneau-accueil .logo')?.getBoundingClientRect(), r = logo.getBoundingClientRect(), d = calme ? 250 : 620; for (const x of ['.intro-ciel', '.intro-rayons']) va(boite.querySelector(x), [{ opacity: 1 }, { opacity: 0 }], { duration: d, easing: 'ease-in' }); boite.style.background = 'none';
    if (but?.width && !calme) { await va(logo, [{ transform: 'none' }, { transform: `translate(${but.left - r.left}px, ${but.top - r.top}px) scale(${but.width / r.width}, ${but.height / r.height})` }], { duration: d, easing: 'cubic-bezier(.6,-.12,.2,1)' }).finished.catch(() => {}); } else await va(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: d }).finished.catch(() => {});
    document.documentElement.classList.remove('intro-cache'); boite.remove();
  };
  const touche = (e) => { if (['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); sortir(true); }; addEventListener('keydown', touche, true); boite.addEventListener('click', () => sortir(true));
  import('./son.js').then((m) => { son = m; }).catch(() => {});
  if (calme) { va(logo, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); await dodo(1500); return sortir(); }

  // ---------- la partition (en millisecondes) ----------
  const L = logo.getBoundingClientRect(), px = (v) => `${((v / VL) * L.width).toFixed(1)}px`, cx = bas.b[0] + bas.b[2] / 2, cy = bas.b[1] + bas.b[3] / 2, R = bas.b[2] / 2 - 58;
  const bond = 165, sol = (l) => (l ? -R : -806 - R), centre = (m) => m.b[0] + m.b[2] * 0.47, arrets = [{ x: -420, y: -1700, t: 0 }]; let t = 230;
  lettres.forEach((m, i) => { arrets.push({ x: centre(m), y: sol(m.l), t, m, h: m.l ? 330 : 420 }); t += i === 3 ? 300 : bond; }); const T0 = t + 150; arrets.push({ x: cx, y: cy, t: T0, h: 760, fin: true });
  const total = T0, KX = [], KY = []; arrets.forEach((a, i) => { // en x tout droit, en y une parabole par bond
    KX.push({ transform: `translateX(${px(a.x - cx)})`, offset: a.t / total }); const p = arrets[i - 1]; if (p) { const s = Math.min(p.y, a.y) - (a.h || 380); if (i > 1) KY.push({ transform: `translateY(${px(s - cy)})`, offset: (p.t + (a.t - p.t) * (a.y > p.y ? 0.42 : a.y < p.y ? 0.6 : 0.5)) / total, easing: 'cubic-bezier(.55,0,1,.6)' }); }
    KY.push({ transform: `translateY(${px(a.y - cy)})`, offset: a.t / total, easing: i ? 'cubic-bezier(0,.4,.45,1)' : 'cubic-bezier(.4,0,1,.5)' });
  });
  va(balle, KX, { duration: total }); va(saute, KY, { duration: total });
  // chaque lettre s'écrase, s'étire puis se pose
  arrets.forEach((a) => { if (!a.m) return; va(a.m.e, [{ transform: 'translateY(30%) scale(1.25,0)', opacity: 0 }, { transform: 'translateY(0) scale(.78,1.28)', opacity: 1, offset: 0.34 }, { transform: 'scale(1.13,.86)', offset: 0.58 }, { transform: 'scale(.96,1.05)', offset: 0.8 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: a.t - 30, easing: 'ease-out' }); setTimeout(() => { if (!fini) bruit('pop', arrets.indexOf(a) - 1); }, a.t); });
  va(pointHaut, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.55 }, { transform: 'none' }], { duration: 380, delay: arrets[2].t + 190, easing: 'ease-out' });
  // l'équilibriste arrive de la droite, freine, et le chapeau suit en retard
  const T1 = T0 - 760, w = L.width; va(troupe, [{ transform: `translateX(${(innerWidth - L.left - w * 0.6).toFixed(0)}px) rotate(-13deg)` }, { transform: 'translateX(-3.4%) rotate(-15deg)', offset: 0.6, easing: 'ease-in-out' }, { transform: 'translateX(1%) rotate(8deg)', offset: 0.78, easing: 'ease-in-out' }, { transform: 'translateX(0) rotate(-3deg)', offset: 0.9, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1150, delay: T1, easing: 'cubic-bezier(.25,.6,.4,1)' });
  va(ballon, [{ transform: 'rotate(900deg)' }, { transform: 'rotate(-14deg)', offset: 0.6, easing: 'ease-in-out' }, { transform: 'rotate(5deg)', offset: 0.8, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 1150, delay: T1, easing: 'cubic-bezier(.25,.6,.4,1)' });
  const T2 = T1 + 780; va(chapeau, [{ transform: 'translateY(-170%) rotate(-260deg)', opacity: 0 }, { transform: 'translateY(-150%) rotate(-220deg)', opacity: 1, offset: 0.08 }, { transform: 'translateY(0) rotate(0)', offset: 0.62, easing: 'ease-out' }, { transform: 'translateY(-17%) rotate(9deg)', offset: 0.8, easing: 'ease-in' }, { transform: 'none', opacity: 1 }], { duration: 640, delay: T2, easing: 'cubic-bezier(.5,0,1,.7)' });
  // l'accord final : le contour claque, les étoiles partent, tout le logo tressaute
  const T3 = T2 + 400; for (const f of [marine, blanc]) va(f, [{ opacity: 0, transform: 'scale(.93)' }, { opacity: 1, transform: 'scale(1.03)', offset: 0.45 }, { opacity: 1, transform: 'none' }], { duration: 300, delay: T3 - (f === marine ? 130 : 60), easing: 'ease-out' });
  va(logo, [{ transform: 'none' }, { transform: 'translate(-2.5%, -2.5%) scale(1.05)', offset: 0.3 }, { transform: 'translate(.6%, .6%) scale(.988)', offset: 0.65 }, { transform: 'none' }], { duration: 480, delay: T3, easing: 'ease-out', fill: 'none' });
  const C = ['#FFC400', '#1E63E9', '#E32636', '#14994A', '#FFFDF8']; for (let i = 0; i < 26; i++) { const e = document.createElement('i'), a = (i / 26) * Math.PI * 2 + (i % 2) * 0.12, d = 0.5 + (i % 3) * 0.13; e.className = 'etincelle'; Object.assign(e.style, { left: '50%', top: '52%', background: C[i % 5] }); logo.prepend(e); const X = Math.cos(a) * d * w, Y = Math.sin(a) * d * L.height; va(e, [{ transform: `translate(${X * 0.55}px, ${Y * 0.55}px) scale(.3)`, opacity: 0 }, { transform: `translate(${X}px, ${Y}px) scale(1.5) rotate(${160 + i * 20}deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${X * 1.18}px, ${Y * 1.1 + L.height * 0.2}px) scale(.2) rotate(${420 + i * 20}deg)`, opacity: 0 }], { duration: 1000, delay: T3, easing: 'cubic-bezier(.15,.7,.4,1)' }); }
  setTimeout(() => { if (!fini) bruit('boing'); }, T1 + 640); setTimeout(() => { if (!fini) bruit('cymbale'); }, T3); await dodo(T3 + 1050); sortir();
}
