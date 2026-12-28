// Deux versions du même jeu, choisies à l'ouverture. « Fun » (gamification dans le code) : des personnages, la fête, tous les décors hauts en couleur, toutes les musiques.
// « Corporate » : des pions, onze lieux sobres, des musiques calmes. Aucun décor ni aucun avatar ne passe de l'une à l'autre.
import { LIEUX, CATEGORIES } from './decors-liste.js';
import { estSobre, enSobre, DECORS_SOBRES, PACKS_SOBRES } from './style.js';

export const LIEUX_DE = { gamification: LIEUX.filter((id) => !estSobre(id)), corporate: DECORS_SOBRES }, DEPART = { gamification: 'chapiteau', corporate: 'conseil' };
export const nomVersion = (sobre) => (sobre ? 'corporate' : 'gamification'), estVersion = (v) => Object.hasOwn(LIEUX_DE, v ?? '');
// Ce que montre la version en cours
export const lieux = () => LIEUX_DE[nomVersion(enSobre())], categories = () => CATEGORIES.map((c) => ({ ...c, lieux: c.lieux.filter((id) => estSobre(id) === enSobre()) })).filter((c) => c.lieux.length);
export const packsDe = (tous, sobre = enSobre()) => tous.filter((k) => PACKS_SOBRES.includes(k) === sobre);
// Les réglages gardés par une ancienne page n'ont pas de version : le dernier décor la donne
export const versionDe = (r) => (estVersion(r?.version) ? r.version : nomVersion(estSobre(r?.decor)));
// Le décor retenu pour une version : le dernier qu'on y a choisi. '' : celui de chaque questionnaire
export const decorDe = (r, v) => { const d = v === 'corporate' ? r?.sobre : r?.festif; return d === 'surprise' || d === '' || LIEUX_DE[v].includes(d) ? d : v === 'corporate' ? DEPART.corporate : ''; };
// Le lieu où l'on joue. voulu : le réglage ; prevu : celui du questionnaire, s'il existe dans cette version
export const lieuDe = (v, voulu, prevu) => [voulu, prevu].find((x) => LIEUX_DE[v].includes(x)) || DEPART[v];

// ---------- le choix de l'ouverture : l'intro et le grand écran l'attendent tous les deux ----------
let dire; export const versionChoisie = new Promise((ok) => { dire = ok; }), choisirVersion = (v) => dire(v);
