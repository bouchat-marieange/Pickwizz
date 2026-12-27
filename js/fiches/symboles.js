// La palette des fiches : des signes rangés par matière, avec leur nom en clair pour les retrouver.
// Un signe : [ce qu'on voit, son nom, ce qu'on insère]. Sans troisième valeur, on insère le signe lui-même. « ¦ » : là où le curseur se pose.
// « $…$ » : une formule. Dans un texte, elle garde ses dollars ; dans un bloc Formule, on les retire.
const L = (t) => t.trim().split(/\s*\n\s*/).map((x) => x.split(/\s*\|\s*/)); // une ligne par signe : signe | nom | insertion

export const PALETTE = [
  { id: 'maths', nom: 'Maths', groupes: [
    { nom: 'À remplir', l: [['a⁄b', 'Fraction', '$(¦)/()$'], ['xⁿ', 'Exposant, puissance', '^{¦}'], ['xₙ', 'Indice', '_{¦}'], ['√x', 'Racine carrée', '$racine(¦)$'], ['ⁿ√x', 'Racine énième, cubique', '$racine(3; ¦)$'], ['∑ᵢ', 'Somme de i = 1 à n, sigma', '$somme(i=1; n; ¦)$'], ['∏ᵢ', 'Produit de i = 1 à n', '$produit(i=1; n; ¦)$'], ['∫ₐᵇ', 'Intégrale de a à b', '$integrale(a; b; ¦ dx)$'], ['lim', 'Limite quand x tend vers 0', '$lim(x -> 0; ¦)$'], ['v⃗', 'Vecteur', '$vecteur(¦)$'], ['x̄', 'Barre, moyenne, conjugué', '$barre(¦)$'], ['|x|', 'Valeur absolue', '$abs(¦)$'], ['(ⁿₖ)', 'Coefficient binomial, combinaison', '$binom(n; ¦)$'], ['(⁚⁚)', 'Matrice', '$matrice(¦1, 0; 0, 1)$'], ['{⁚', 'Système d’équations', '$systeme(¦x + y = 1; x - y = 0)$']] },
    { nom: 'Opérateurs et comparaisons', l: L(`
      × | Fois, multiplié
      ÷ | Divisé
      − | Moins
      ± | Plus ou moins
      ⋅ | Point, produit
      = | Égal
      ≠ | Différent
      ≈ | Environ égal, presque
      ≃ | À peu près égal
      ≡ | Identique, congru
      ≤ | Inférieur ou égal
      ≥ | Supérieur ou égal
      ≪ | Très petit devant
      ≫ | Très grand devant
      ∝ | Proportionnel à
      % | Pour cent
      ‰ | Pour mille
      ∞ | Infini
      ∂ | Dérivée partielle, d rond
      ∇ | Nabla, gradient
      ∫ | Intégrale
      ∬ | Intégrale double
      ∑ | Somme
      ∏ | Produit
      √ | Racine
      ∠ | Angle
      ⊥ | Perpendiculaire
      ∥ | Parallèle
      ° | Degré
      ′ | Prime, minute`) },
    { nom: 'Exposants et indices tout prêts', l: [...'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ'].map((c, i) => [c, `Exposant ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'plus', 'moins', 'n'][i]}`]).concat([...'₀₁₂₃₄₅₆₇₈₉₊₋'].map((c, i) => [c, `Indice ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'plus', 'moins'][i]}`])) },
    { nom: 'Ensembles et logique', l: L(`
      ∈ | Appartient à
      ∉ | N’appartient pas à
      ⊂ | Inclus dans
      ⊆ | Inclus ou égal
      ⊄ | Non inclus
      ∪ | Union
      ∩ | Intersection, inter
      ∖ | Privé de
      ∅ | Ensemble vide
      ℕ | Entiers naturels
      ℤ | Entiers relatifs
      ℚ | Rationnels
      ℝ | Réels
      ℂ | Complexes
      ∀ | Pour tout, quel que soit
      ∃ | Il existe
      ∄ | Il n’existe pas
      ¬ | Non, négation
      ∧ | Et logique
      ∨ | Ou logique
      ⇒ | Implique, donc
      ⇔ | Équivaut, si et seulement si
      ∴ | Par conséquent
      ∎ | Fin de la démonstration, CQFD`) },
    { nom: 'Flèches', l: L(`
      → | Flèche droite, vers
      ← | Flèche gauche
      ↔ | Double flèche
      ↑ | Flèche haut, augmente
      ↓ | Flèche bas, diminue
      ↗ | Croissant
      ↘ | Décroissant
      ↦ | Est envoyé sur
      ↪ | Injection
      ⟶ | Longue flèche`) },
    { nom: 'Lettres grecques', l: L(`
      α | alpha
      β | bêta
      γ | gamma
      δ | delta
      ε | epsilon
      ζ | zêta
      η | êta
      θ | thêta
      ι | iota
      κ | kappa
      λ | lambda
      μ | mu
      ν | nu
      ξ | xi
      ο | omicron
      π | pi
      ρ | rho
      σ | sigma
      ς | sigma final
      τ | tau
      υ | upsilon
      φ | phi
      χ | chi
      ψ | psi
      ω | oméga
      Γ | Gamma majuscule
      Δ | Delta majuscule
      Θ | Thêta majuscule
      Λ | Lambda majuscule
      Ξ | Xi majuscule
      Π | Pi majuscule
      Σ | Sigma majuscule
      Φ | Phi majuscule
      Ψ | Psi majuscule
      Ω | Oméga majuscule`) }] },
  { id: 'chimie', nom: 'Chimie', groupes: [
    { nom: 'À remplir', l: [['H₂O', 'Molécule, eau', 'H_2O'], ['CO₂', 'Dioxyde de carbone', 'CO_2'], ['Xₙ', 'Indice : nombre d’atomes', '_{¦}'], ['Xⁿ⁺', 'Charge positive, cation', '^{¦+}'], ['Xⁿ⁻', 'Charge négative, anion', '^{¦-}'], ['¹⁴₆C', 'Isotope, nombre de masse et numéro atomique', '$^{¦14}_{6}C$'], ['A→B', 'Équation de réaction', '$2 H_2 + O_2 -> 2 H_2O$¦'], ['A⇌B', 'Équilibre chimique', '$N_2 + 3 H_2 <=> 2 NH_3$¦']] },
    { nom: 'Réactions', l: L(`
      ⟶ | Donne, réaction
      ⇌ | Équilibre, réversible
      ↑ | Gaz qui se dégage
      ↓ | Précipité
      Δ | Chauffage
      + | Plus
      (s) | Solide
      (l) | Liquide
      (g) | Gaz
      (aq) | Aqueux, en solution`) },
    { nom: 'Ions et espèces courantes', l: L(`
      H⁺ | Ion hydrogène, proton
      H₃O⁺ | Ion hydronium, oxonium
      OH⁻ | Ion hydroxyde
      Na⁺ | Ion sodium
      Cl⁻ | Ion chlorure
      Ca²⁺ | Ion calcium
      Fe²⁺ | Ion fer deux
      Fe³⁺ | Ion fer trois
      Cu²⁺ | Ion cuivre deux
      NH₄⁺ | Ion ammonium
      NO₃⁻ | Ion nitrate
      SO₄²⁻ | Ion sulfate
      CO₃²⁻ | Ion carbonate
      HCO₃⁻ | Ion hydrogénocarbonate
      PO₄³⁻ | Ion phosphate
      e⁻ | Électron`) }] },
  { id: 'api', nom: 'Phonétique', aide: 'Entre crochets [ ] : ce qu’on entend. Entre barres / / : les sons qui changent le sens d’un mot.', groupes: [
    { nom: 'Signes', l: [['[ ]', 'Crochets de transcription phonétique', '[¦]'], ['/ /', 'Barres de transcription phonologique', '/¦/'], ...L(`
      ˈ | Accent principal, avant la syllabe
      ˌ | Accent secondaire
      ː | Voyelle longue
      ̃ | Tilde de nasalisation, à taper après la voyelle
      ͡ | Ligature, relie deux signes
      . | Coupe syllabique
      ‿ | Liaison
      ʔ | Coup de glotte`)] },
    { nom: 'Français', langue: 'fr', l: L(`
      i | si [si]
      e | été [ete]
      ɛ | mère [mɛʁ]
      a | patte [pat]
      ɑ | pâte [pɑt]
      ɔ | porte [pɔʁt]
      o | mot [mo]
      u | loup [lu]
      y | lune [lyn]
      ø | feu [fø]
      œ | peur [pœʁ]
      ə | petit [pəti], e muet, schwa
      ɛ̃ | vin [vɛ̃]
      œ̃ | brun [bʁœ̃]
      ɑ̃ | sans [sɑ̃]
      ɔ̃ | pont [pɔ̃]
      j | yeux [jø]
      w | oui [wi]
      ɥ | huit [ɥit]
      ʁ | roue [ʁu]
      ʃ | chat [ʃa]
      ʒ | jour [ʒuʁ]
      ɲ | agneau [aɲo]
      ŋ | parking [paʁkiŋ]
      ɡ | gare [ɡaʁ]`) },
    { nom: 'Anglais', langue: 'en', l: L(`
      iː | see /siː/
      ɪ | sit /sɪt/
      e | bed /bed/
      æ | cat /kæt/
      ɑː | car /kɑː/
      ɒ | hot /hɒt/
      ɔː | law /lɔː/
      ʊ | book /bʊk/
      uː | food /fuːd/
      ʌ | cup /kʌp/
      ɜː | bird /bɜːd/
      ə | about /əˈbaʊt/, schwa
      eɪ | day /deɪ/
      aɪ | my /maɪ/
      ɔɪ | boy /bɔɪ/
      aʊ | now /naʊ/
      əʊ | go /ɡəʊ/, britannique
      oʊ | go /ɡoʊ/, américain
      ɪə | near /nɪə/
      eə | hair /heə/
      θ | think /θɪŋk/
      ð | this /ðɪs/
      ʃ | ship /ʃɪp/
      ʒ | vision /ˈvɪʒən/
      tʃ | chip /tʃɪp/
      dʒ | job /dʒɒb/
      ŋ | sing /sɪŋ/
      r | red /red/
      h | hat /hæt/`) },
    { nom: 'Néerlandais', langue: 'nl', l: L(`
      ɪ | dit /dɪt/
      i | niet /nit/
      ɛ | bed /bɛt/
      eː | nee /neː/
      ɑ | dak /dɑk/
      aː | kaas /kaːs/
      ɔ | bot /bɔt/
      oː | boot /boːt/
      u | boek /buk/
      y | nu /ny/
      ʏ | bus /bʏs/
      øː | neus /nøːs/
      ə | de /də/
      ɛi | ijs /ɛis/
      œy | huis /ɦœys/
      ɑu | koud /kɑut/
      x | acht /ɑxt/
      ɣ | goed /ɣut/
      ʋ | water /ˈʋaːtər/
      ɦ | hond /ɦɔnt/
      ŋ | lang /lɑŋ/`) },
    { nom: 'Allemand', langue: 'de', l: L(`
      iː | Liebe /ˈliːbə/
      ɪ | Kind /kɪnt/
      eː | See /zeː/
      ɛ | Bett /bɛt/
      a | Mann /man/
      aː | Tag /taːk/
      ɔ | Sonne /ˈzɔnə/
      oː | Brot /bʁoːt/
      ʊ | Hund /hʊnt/
      uː | gut /ɡuːt/
      ʏ | fünf /fʏnf/
      yː | müde /ˈmyːdə/
      œ | zwölf /tsvœlf/
      øː | schön /ʃøːn/
      ə | bitte /ˈbɪtə/
      ɐ | Mutter /ˈmʊtɐ/
      aɪ | mein /maɪn/
      aʊ | Haus /haʊs/
      ɔʏ | heute /ˈhɔʏtə/
      ç | ich /ɪç/
      x | Buch /buːx/
      ʃ | Schule /ˈʃuːlə/
      ts | Zeit /tsaɪt/
      pf | Pferd /pfeːɐt/
      tʃ | deutsch /dɔʏtʃ/
      ŋ | singen /ˈzɪŋən/
      ʁ | rot /ʁoːt/`) },
    { nom: 'Espagnol', langue: 'es', l: L(`
      β | lobo [ˈloβo]
      ð | dedo [ˈdeðo]
      ɣ | lago [ˈlaɣo]
      θ | cena [ˈθena], en Espagne
      s | cena [ˈsena], en Amérique
      x | caja [ˈkaxa]
      ɲ | niño [ˈniɲo]
      ʎ | calle [ˈkaʎe]
      ʝ | mayo [ˈmaʝo]
      r | perro [ˈpero], r roulé
      ɾ | pero [ˈpeɾo], r battu
      tʃ | chico [ˈtʃiko]
      j | bien [bjen]
      w | bueno [ˈbweno]
      ŋ | banco [ˈbaŋko]`) }] },
  { id: 'lettres', nom: 'Lettres', groupes: [
    { nom: 'Français', l: L(`
      À | A accent grave majuscule
      Â | A circonflexe majuscule
      Ç | C cédille majuscule
      É | E accent aigu majuscule
      È | E accent grave majuscule
      Ê | E circonflexe majuscule
      Ë | E tréma majuscule
      Î | I circonflexe majuscule
      Ô | O circonflexe majuscule
      Œ | E dans l’o majuscule
      Æ | E dans l’a majuscule
      œ | e dans l’o
      æ | e dans l’a
      ç | c cédille
      ë | e tréma
      ï | i tréma
      ü | u tréma
      ÿ | y tréma`) },
    { nom: 'Espagnol', l: [...'áéíóúüñ¿¡ÁÉÍÓÚÜÑ'].map((c) => [c, { '¿': 'Point d’interrogation renversé', '¡': 'Point d’exclamation renversé', ñ: 'n tilde, eñe', Ñ: 'N tilde majuscule, eñe' }[c] || `${c} espagnol`]) },
    { nom: 'Allemand', l: [...'äöüßÄÖÜẞ'].map((c) => [c, { ß: 'eszett, s dur', ẞ: 'Eszett majuscule' }[c] || `${c}, umlaut, inflexion`]) },
    { nom: 'Néerlandais', l: [...'ëïöüéèÿ'].map((c) => [c, `${c} néerlandais${'ëïöü'.includes(c) ? ', trema' : ''}`]).concat([['ĳ', 'ij lié']]) },
    { nom: 'Ponctuation', l: L(`
      « | Guillemet ouvrant
      » | Guillemet fermant
      “ | Guillemet anglais ouvrant
      ” | Guillemet anglais fermant
      „ | Guillemet allemand ouvrant
      ’ | Apostrophe
      … | Points de suspension
      – | Tiret moyen
      • | Puce
      § | Paragraphe, article de loi
      † | Croix, décédé
      № | Numéro
      & | Et commercial`) }] },
  { id: 'physique', nom: 'Physique', groupes: [
    { nom: 'Unités', l: L(`
      m² | Mètre carré
      m³ | Mètre cube
      km/h | Kilomètre par heure
      m/s | Mètre par seconde
      m/s² | Mètre par seconde carrée, accélération
      g/cm³ | Masse volumique
      °C | Degré Celsius
      K | Kelvin
      Ω | Ohm, résistance
      µ | Micro, millionième
      µm | Micromètre
      Å | Ångström
      N | Newton, force
      J | Joule, énergie
      W | Watt, puissance
      V | Volt, tension
      A | Ampère, intensité
      Hz | Hertz, fréquence
      Pa | Pascal, pression
      kWh | Kilowattheure
      mol | Mole
      € | Euro`) },
    { nom: 'Grandeurs et constantes', l: L(`
      λ | Longueur d’onde
      ρ | Masse volumique, résistivité
      ω | Vitesse angulaire
      Δt | Variation de temps, delta t
      η | Rendement
      φ | Déphasage
      ε₀ | Permittivité du vide
      ℏ | H barre, constante de Planck réduite
      ×10ⁿ | Puissance de dix, notation scientifique | × 10^{¦}`) },
    { nom: 'Schémas', l: L(`
      ⏚ | Terre, masse électrique
      ⎓ | Courant continu
      ∿ | Courant alternatif, sinusoïde
      ☢ | Radioactif
      ⚡ | Haute tension, danger électrique
      ⊕ | Vecteur entrant, terre
      ⊙ | Vecteur sortant`) }] },
  { id: 'musique', nom: 'Musique', groupes: [{ nom: 'Notes et altérations', l: L(`
      ♩ | Noire
      ♪ | Croche
      ♫ | Deux croches
      ♬ | Doubles croches
      ♭ | Bémol
      ♯ | Dièse
      ♮ | Bécarre
      𝄞 | Clé de sol
      𝄢 | Clé de fa
      𝄡 | Clé d’ut
      𝅝 | Ronde
      𝅗𝅥 | Blanche
      𝄽 | Soupir
      𝄾 | Demi-soupir
      𝄐 | Point d’orgue`) }] },
  { id: 'divers', nom: 'Divers', groupes: [{ nom: 'Repères', l: L(`
      ✓ | Juste, coché
      ✗ | Faux
      ★ | Étoile
      ☆ | Étoile vide
      ▲ | Triangle vers le haut
      ▼ | Triangle vers le bas
      ● | Rond
      ■ | Carré
      ◆ | Losange
      ⚠ | Attention, danger
      ☞ | Main, à noter
      ✎ | Crayon
      ♀ | Féminin, femelle
      ♂ | Masculin, mâle
      © | Droit d’auteur
      ® | Marque déposée
      ™ | Marque
      ½ | Un demi
      ⅓ | Un tiers
      ¼ | Un quart
      ¾ | Trois quarts
      ₂ | Petit deux en bas`) }] },
];

const sansAccent = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const signes = () => PALETTE.flatMap((o) => o.groupes.flatMap((g) => g.l.map(([v, nom, i]) => ({ v, nom, i: i ?? v, onglet: o.id, groupe: `${o.nom}, ${g.nom.toLowerCase()}` }))));
// Chaque mot cherché doit se trouver dans le nom, le groupe ou le signe lui-même
export function chercher(texte) { const M = sansAccent(texte).split(/\s+/).filter(Boolean), brut = texte.trim(); if (!M.length) return []; const vus = new Set(); return signes().map((s) => { const nom = sansAccent(s.nom), tout = `${nom} ${sansAccent(s.groupe)}`; return { s, n: s.v === brut ? 0 : M.every((m) => new RegExp(`(^|[^a-z0-9])${m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(nom)) ? 1 : M.every((m) => tout.includes(m)) ? 2 : 9 }; }).filter((x) => x.n < 9).sort((a, b) => a.n - b.n).map((x) => x.s).filter((s) => { const k = `${s.v}|${s.nom}`; return !vus.has(k) && vus.add(k); }).slice(0, 60); }
