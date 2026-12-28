// Pack « Stars des années 80 », suite : les personnes vivantes, ou disparues depuis moins de vingt ans. FICHIERS À PART :
// si on les retire (celui-ci, stars80-a.js à stars80-d.js, et prives.js), le pack marche avec les seules figures historiques de stars80.js.
// Des figurines affectueuses, dessinées par nos soins ; les répliques sont des clins d'œil, jamais des citations.
const L = (await Promise.all(['a', 'b', 'c', 'd'].map((k) => import(`./stars80-${k}.js`).catch((e) => { console.warn(`stars80-${k}`, e); return {}; })))), tout = (cle) => Object.assign({}, ...L.map((m) => m[cle]));
export const CORPS = tout('CORPS'), ROBES = tout('ROBES'), CARACTERES = tout('CARACTERES');
