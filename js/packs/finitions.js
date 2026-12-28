// Les finitions des pions : une matière et sa teinte, choisies d'un seul geste. Données seules : le téléphone, les règles et les tests les lisent sans la 3D.
// La matière elle-même (veines du bois, marbre, verre teinté…) est fabriquée dans avatar/pions.js, sous le même nom.
export const MATIERES_PION = [
  { id: 'laque', nom: 'Laque' }, { id: 'bois', nom: 'Bois' }, { id: 'verre', nom: 'Verre' }, { id: 'depoli', nom: 'Verre dépoli' }, { id: 'metal', nom: 'Métal' }, { id: 'precieux', nom: 'Métaux précieux' }, { id: 'pierre', nom: 'Pierre' },
];
const F = (m, L) => L.map(([id, nom, a, b = a, o = {}]) => ({ id: `${m}-${id}`, nom, m, a, b, ...o, c: pastille(m, a, b) }));
// La pastille de couleur laisse deviner la matière : reflet pour le verre et le métal, veines pour le bois et la pierre
function pastille(m, a, b) {
  if (m === 'bois') return `repeating-linear-gradient(100deg, ${a} 0 .22em, ${b} .22em .3em, ${a} .3em .52em)`;
  if (m === 'pierre') return `linear-gradient(118deg, ${a} 38%, ${b} 42%, ${a} 47%, ${a} 66%, ${b} 69%, ${a} 72%)`;
  if (m === 'verre') return `radial-gradient(circle at 32% 26%, #fff 0 9%, transparent 26%), radial-gradient(circle at 60% 72%, ${b}, ${a} 72%)`;
  if (m === 'depoli') return `radial-gradient(circle at 40% 30%, #ffffffcc, transparent 62%), ${a}`;
  if (m === 'metal' || m === 'precieux') return `linear-gradient(135deg, ${b}, ${a} 34%, #ffffffd9 47%, ${a} 58%, ${b})`;
  return a;
}
export const FINITIONS = [
  ...F('laque', [['encre', 'Encre', '#1D2B38'], ['craie', 'Craie', '#CECBC3'], ['petrole', 'Pétrole', '#1B4E5B'], ['acier', 'Bleu acier', '#3F6088'], ['sauge', 'Sauge', '#6C8274'], ['foret', 'Forêt', '#26493C'], ['ocre', 'Ocre', '#A67A32'], ['brique', 'Brique', '#93462F'], ['bordeaux', 'Bordeaux', '#662636'], ['prune', 'Prune', '#594468']]),
  ...F('bois', [['noyer', 'Noyer', '#6B432A', '#3C2214'], ['chene', 'Chêne', '#A67E51', '#775332'], ['erable', 'Érable', '#CDB18A', '#A98860'], ['ebene', 'Ébène', '#2B211D', '#120D0B'], ['merisier', 'Merisier', '#8C4F31', '#5F2E18'], ['hetre', 'Hêtre', '#BC9069', '#946845'], ['indigo', 'Teinté indigo', '#2F4A74', '#1B2D4C'], ['pin', 'Teinté vert', '#3D6350', '#223D30'], ['garance', 'Teinté rouge', '#80332C', '#4F1B18'], ['safran', 'Teinté safran', '#AE7B2B', '#7A5017']]),
  ...F('verre', [['cristal', 'Cristal', '#E9F1F2', '#FFFFFF', { clair: true }], ['fume', 'Fumé', '#5B646C', '#A7B0B7'], ['ambre', 'Ambre', '#C9771B', '#FFC25E'], ['emeraude', 'Émeraude', '#0E7A57', '#5FE0AE'], ['saphir', 'Saphir', '#1C4FB4', '#7FB0FF'], ['rubis', 'Rubis', '#A81534', '#FF7A8E'], ['amethyste', 'Améthyste', '#6A3FA6', '#C9A6FF'], ['lagon', 'Lagon', '#1796A8', '#9DF0F2']]),
  ...F('depoli', [['neige', 'Neige', '#EEF3F4'], ['brume', 'Brume', '#A9BBC6'], ['menthe', 'Menthe', '#8FD0B4'], ['azur', 'Azur', '#7FB4E6'], ['miel', 'Miel', '#E9B565'], ['rose', 'Rose', '#E79BA6']]),
  ...F('metal', [['acier', 'Acier brossé', '#B4BBC1', '#7C848B'], ['noir', 'Acier noir', '#3C4248', '#1C2024'], ['bronze', 'Bronze', '#8C6239', '#553717'], ['cuivre', 'Cuivre', '#C77A50', '#8A4627'], ['laiton', 'Laiton', '#C6A052', '#8A6A26'], ['titane', 'Titane bleu', '#5E7FA8', '#33486A']]),
  ...F('precieux', [['or', 'Or', '#E5B84B', '#A97A16'], ['orrose', 'Or rose', '#E2A58C', '#AE6A52'], ['argent', 'Argent', '#DCDFE2', '#9BA2A9'], ['platine', 'Platine', '#C4C3BD', '#85847C']]),
  ...F('pierre', [['carrare', 'Marbre blanc', '#CFCDC8', '#7C838A'], ['marquina', 'Marbre noir', '#1D1E22', '#D9D6CF'], ['guatemala', 'Marbre vert', '#1F4A3C', '#9FC2AC'], ['bleue', 'Pierre bleue', '#5F676E', '#343A40'], ['travertin', 'Travertin', '#C6B492', '#9A8259'], ['granit', 'Granit', '#8B8784', '#2E2C2C'], ['lapis', 'Lapis-lazuli', '#1E3878', '#D8B15A'], ['jade', 'Jade', '#5E8C70', '#A9CBB2'], ['onyx', 'Onyx miel', '#BF8640', '#EBD09B']]),
];
export const finition = (id) => FINITIONS.find((f) => f.id === id) || FINITIONS[0];
