// Dans les décors, le nom du jeu se montre par son logo, sur une seule ligne : celui de la fête, ou celui de laiton dans un lieu sobre.
// vers : la proportion du dessin. milieu : où passe le milieu des lettres, de haut en bas (le point d'exclamation les dépasse).
const LOGOS = [{ src: 'logo-ligne.svg', vers: 5630 / 1620, milieu: 0.655 }, { src: 'logo-ligne-corporate.webp', vers: 1782 / 358, milieu: 0.6 }];
const NOMS = ['Pickwizz !', 'Pickwizz'], choisir = (sobre) => LOGOS[sobre ? 1 : 0];

// Va chercher le logo d'une version, une seule fois. S'il manque ou tarde, l'enseigne écrit le nom en toutes lettres
export function logoPret(sobre) {
  const G = choisir(sobre);
  G.pret ||= new Promise((ok) => { const i = new Image(); i.onload = () => { G.img = i; ok(true); }; i.onerror = () => { G.pret = null; ok(false); }; i.src = new URL(`../../img/${G.src}`, import.meta.url).href; });
  return Promise.race([G.pret, new Promise((ok) => setTimeout(ok, 4000, false))]);
}

// Pose le logo à la place d'un mot : x, y, son milieu ; l, la largeur voulue. bas et haut : les limites à ne pas dépasser
export function poserLogo(P, sobre, x, y, l, bas = -1e4, haut = 1e4) {
  const G = choisir(sobre), c = P.c; if (!G.img) return false;
  l = Math.min(l, (haut - bas) * G.vers); const h = l / G.vers; y = Math.min(haut - h * G.milieu, Math.max(bas + h * (1 - G.milieu), y));
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(G.img, x - l / 2, P.sens * y - h * G.milieu, l, h); c.restore(); return true;
}

// Peint une enseigne. Quand elle dit le nom du jeu, on note où le mot allait s'écrire, et le logo s'y pose une fois tout le reste peint
export function peindreEnseigne(E, P, titre) {
  if (!NOMS.includes(titre) || !choisir(E.sobre).img) return E.peindre(P, titre);
  P.nom = titre; P.place = null; E.peindre(P, titre); P.nom = null; const m = P.place, H = E.h || 2.25; if (m) poserLogo(P, E.sobre, m.x, m.y, m.l, ...(E.sobre ? [H * 0.13, H * 0.89] : [0.03, H - 0.03])); // un lieu sobre garde de l'air autour
}
