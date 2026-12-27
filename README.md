# Pickwizz

Un quiz de classe en 3D. Le grand écran affiche les questions, chaque joueur répond sur son GSM et incarne un personnage qu'il habille lui-même. La piste change de décor : chapiteau, Noël, Halloween, cinéma, plage, salle de concert…

## Lancer le jeu

Double-clique sur l'icône **Pickwizz** (un renard sous un chapiteau), sur le Bureau ou dans ce dossier. Le jeu s'ouvre dans sa propre fenêtre, avec tes questionnaires du dossier `Mes questionnaires`. Il s'arrête tout seul une dizaine de minutes après sa fermeture.

Les icônes manquent, ou le dossier a changé de place ? Clic droit sur `outils/raccourcis.ps1`, puis « Exécuter avec PowerShell ». Aucun droit administrateur n'est nécessaire. Il faut Python, et Chrome ou Edge.

Les GSM des joueurs passent par la page publiée du jeu, même quand le grand écran tourne sur ton ordinateur. Ils ont donc la dernière version **publiée**, pas forcément celle de ton dossier.

## Répéter sans classe

Double-clique sur `Essayer le quiz.bat`. La **répétition générale** s'ouvre : le grand écran à gauche, un ou plusieurs GSM à droite, sans rien publier.

1. À gauche, choisis un questionnaire. Ceux du dossier `Mes questionnaires` y sont aussi.
2. À droite, entre en piste avec le GSM d'essai. « Ajouter 5 robots » simule une classe.
3. À gauche, « Lancer la partie ».

La fenêtre noire qui s'ouvre fait tourner le quiz : ferme-la quand tu as fini.

Il faut une connexion Internet : la 3D et les polices viennent d'un CDN. Ouvrir `index.html` d'un double-clic ne marche pas, le navigateur bloque les modules hors d'un serveur.

| Page | Rôle |
|---|---|
| `index.html` | grand écran : questionnaires, décors, partie, chrono d'atelier |
| `joueur.html` | GSM des joueurs (adresse courte à taper : `j`) |
| `labo.html` | répétition générale, sur un seul ordinateur |

## Jouer en classe

1. Lance le jeu avec l'icône (ou ouvre le site publié) sur l'ordinateur du projecteur, et choisis un questionnaire.
2. Les joueurs scannent le QR code, choisissent un surnom et composent leur personnage. Il y a de la place pour 100 personnes.
3. « Lancer la partie ».

Le grand écran a besoin d'une connexion Internet, comme les GSM.

Le fichier `.gitignore` tient la liste des fichiers publiés : tout le reste du dossier (plans, notes, illustrations) reste sur l'ordinateur. Un nouveau fichier placé à la racine n'est donc pas publié tant qu'il n'y est pas ajouté.

Un questionnaire publié est lisible par tous, bonnes réponses comprises. C'est le cas du « Tour de chauffe belge » et des huit quiz fournis. Tes questionnaires à toi restent dans le dossier `Mes questionnaires`, sur l'ordinateur : l'icône les affiche à l'accueil ; sur le site publié, clique sur « Ouvrir un fichier » à l'accueil et choisis-en un. Le fichier n'est envoyé nulle part, il est lu par la page du grand écran.

Après une mise à jour, compte une dizaine de minutes avant que tous les GSM reçoivent la nouvelle version.

Un GSM qui se déconnecte ou se recharge retrouve sa place et ses points. Garde la page du grand écran ouverte : c'est elle qui tient la partie.

Pour écarter quelqu'un : « Joueurs », puis la croix à côté du surnom. Le jeu propose alors de fermer la piste, car une personne retirée pourrait revenir sous un autre surnom.

## Les huit quiz fournis

Dix questions chacun, avec un décor, des personnages et des surprises à gagner choisis pour le thème. Après chaque réponse, une anecdote s'affiche : « Le savais-tu ? ».

| Quiz | Thème | Décor | À voir ou à écouter |
|---|---|---|---|
| Silence, ça tourne ! | cinéma | cinéma | 7 extraits de films |
| Sous les projecteurs | actrices et acteurs | gala | 1 extrait, 1 photo, 1 silhouette |
| Oreilles grandes ouvertes | musique | salle de concert | 4 extraits à écouter, 1 photo, 1 silhouette |
| Entre les lignes | littérature | bibliothèque | 1 dessin, 1 silhouette |
| Le club des génies | sciences | labo | 1 film tourné sur la Lune, 2 images |
| Le quiz qui colle aux dents | bonbons | pays des bonbons | 6 photos |
| Plongée en eaux bizarres | animaux marins | récif | 1 film, 1 chant de baleine, 6 photos |
| Drôles de bêtes | animaux | jungle | 1 cri mystère, 7 photos |

Les extraits et les photos viennent de Wikimedia Commons, en direct : il faut une connexion sur le grand écran. Ils sont dans le domaine public ou sous licence Creative Commons, et leur auteur s'affiche avec la réponse. Quatre films sont dans le domaine public **aux États-Unis** : *Steamboat Willie*, *La Ruée vers l'or*, *Charade* et *La Nuit des morts-vivants*. La règle européenne est différente (70 ans après la mort des auteurs) : à vérifier avant un usage public hors de la classe.

Pour un film récent, ajoute toi-même un extrait avec « Illustrations » ou dans l'éditeur.

## Personnages et moods

Les 57 personnages de base (fourrure, plumes, écailles, métal…) s'habillent : palette, vêtements, chaussures et accessoires. Au départ, ils n'ont ni accessoire ni décor autour d'eux ; le dé en propose un déjà habillé. Deux joueurs peuvent prendre le même et se distinguer.

**Humains sur mesure** : coiffure, maquillage, faux cils, yeux, peau, silhouette et taille, vêtements, chaussures et objets à tenir.

**Vingt-trois packs à thème**, 225 personnages déjà habillés, avec trois variantes de couleur chacun : Années 80, La bande du café, Les colocs scientifiques, Les affreux du cinéma d'horreur, Noël, Halloween, WTF, Aquatique, Vacances d'été, L'école de sorcellerie, Les survivants, Plantes, Bonbons et sucreries, Mythologie, Les génies, Belges, Mon plat préféré, Alice au pays des merveilles, Écrivains et écrivaines, Plumes du monde, Acteurs et actrices, Stars du grand écran, Chanteurs et chanteuses. Les packs inspirés de séries ou de films montrent des personnages originaux, sans nom, logo ni visage protégés.

Les packs d'écrivains, d'acteurs et de chanteurs montrent des personnes réelles, sous forme de figurines affectueuses. Pour les personnes vivantes, le droit à l'image s'applique (en Belgique, article XI.174 du Code de droit économique) : à vérifier avant une diffusion publique.

« Personnages », au salon, choisit les packs du quiz. Les GSM ne chargent que ceux-là : moins il y en a, plus vite la partie commence. « Ouvrir le pack » montre tous les personnages d'un pack à thème : on les prend tous, ou on touche seulement ceux qu'on veut garder. Les familles de base et les humains sur mesure s'ajoutent toujours en entier. Dans chaque pack, un cadenas réserve un personnage à qui le gagnera, à chaque question ou au podium. On peut aussi verrouiller des accessoires. Le personnage gagné reste acquis sur le GSM pour les parties suivantes.

Chaque joueur choisit un **mood** sur son GSM : le personnage joue l'émotion sur le grand écran, avec ses objets autour de lui. Il y en a 28, plus son tic, son numéro et son salut. Par défaut, les moods s'ouvrent entre les questions, et chaque mood envoyé met les suivants en pause pendant 6 secondes. « Réglages » permet de les laisser aussi pendant les questions, une fois la réponse envoyée, ou de les couper.

Les **super moods** (35 : lévitation, sabre de lumière, ninja, téléportation, moonwalk…) se gagnent en jouant, un par question au plus. Ils n'apparaissent que sur le GSM de la personne qui les a gagnés, et y restent.

## Décors

« Décor », à l'accueil ou au salon, propose 37 lieux et fêtes, une surprise, ou le décor prévu par le questionnaire (`"decor": "noel"` dans le fichier). Chaque lieu a son fond sonore, ses musiques, ses supports de réponses et ses animations de bonne et de mauvaise réponse. Le même décor sert du début à la fin du quiz.

Au cinéma et à la bibliothèque, il n'y a que des humains : le public, les personnages proposés et leurs voix. À la bibliothèque, les bruitages se font plus discrets.

## Écrire ou modifier un questionnaire

« Nouveau quiz », à l'accueil, ouvre l'éditeur. Le crayon sur une affiche crée une copie modifiable, et « Modifier les questions », au salon, corrige le questionnaire ouvert.

Quatre sortes de questions : une seule bonne réponse, plusieurs bonnes réponses, réponses à remettre dans l'ordre, sondage. Les questionnaires restent dans ce navigateur : « Enregistrer le fichier » les met à l'abri ou les emmène sur un autre ordinateur.

## Lecture à voix haute

« Lecture », au salon, fait lire la question, ou la question et ses réponses, ou rien. Un clic sur une voix la fait écouter tout de suite, avec la première question du quiz. Trois familles de voix :

- **Microsoft, naturelles** : quinze voix françaises, belges, suisses et québécoises. Elles demandent de lancer Pickwizz depuis l'ordinateur, avec la bibliothèque Python `edge-tts` (`pip install edge-tts`, ou le dossier `site-packages` d'un programme qui l'a déjà, noté dans `outils/voix-microsoft.txt`, jamais publié).
- **Google Gemini, payantes** : trente voix, six façons de lire ou une consigne libre. Il faut une clé API, à créer dans [Google AI Studio](https://aistudio.google.com/apikey) et à coller dans le panneau. L'usage est facturé par Google, à part de l'abonnement Google AI Pro : le panneau affiche une estimation en dollars pour le quiz ouvert (environ 0,04 $ pour dix questions et leurs réponses, le double à partir du 1er janvier 2027). La clé reste dans le navigateur ; elle n'entre dans aucun fichier.
- **Celles du navigateur** : elles marchent partout. Edge en a de naturelles, Chrome surtout celles de l'ordinateur, plus robotiques.

Dès le salon, les questions et les réponses s'enregistrent avec la voix choisie, puis restent dans le navigateur : rejouer un quiz ne redemande rien. Si une voix manque ou tarde plus de sept secondes, celle du navigateur prend le relais. Les émojis ne sont pas lus. Le texte des questions part chez Microsoft ou chez Google pour être prononcé.

## Images, vidéos et sons

« Illustrations », au salon, ajoute une image, une courte vidéo ou un son à chaque question : fichier de l'ordinateur, lien direct ou lien YouTube, avec un début et une fin au choix. Un son se joue derrière un disque qui tourne, sans rien dévoiler. L'image s'affiche en grand, réponses juste en dessous. Pour une vidéo, la musique et les bruitages s'effacent, le chrono attend, puis le son revient. L'extrait de la question suivante se charge à l'avance. Les ajouts restent dans ce navigateur ; « Enregistrer le questionnaire complet » en fait un fichier à garder.

N'utilise que des images et des extraits que tu peux montrer en classe. YouTube reçoit une demande du grand écran quand un extrait YouTube s'affiche.

## Affichage et raccourcis du grand écran

Le bouton en forme d'écran passe du plein écran (sans les menus du navigateur) à la vue partagée (piste et GSM côte à côte) ou à la piste seule.

| Touche | Effet |
|---|---|
| Espace ou flèche droite | suite, ou passer l'extrait |
| P | pause et reprise, à tout moment |
| Q | afficher ou cacher le code QR, pendant la partie |
| M | couper ou remettre le son |
| F | plein écran |
| G | vue partagée avec un GSM |
| D | piste seule |
| I | agrandir l'illustration |

## Répondre

Chaque question s'affiche en grand, puis les réponses s'ouvrent. Sur le GSM, on touche une dalle (elle s'enfonce et prend un bord épais), puis « Envoyer ma réponse ». Une réponse choisie mais pas envoyée part toute seule à la dernière seconde. Une réponse envoyée se change encore avec « Changer ma réponse », tant que tout le monde n'a pas répondu et qu'il reste du temps ; l'ancienne compte jusqu'à l'envoi de la nouvelle, et la rapidité se mesure alors sur la nouvelle.

## Pause et reconnexion

Le bouton pause, en haut à droite, arrête tout à n'importe quel moment de la partie : chrono, piste, musique, voix, vidéo et GSM. Le code QR et le code de la partie passent alors en grand, à côté du mot « Pause ». À la reprise, chaque chrono repart où il en était.

Le bouton « code QR », juste à côté (touche Q), affiche le code à la demande dans un coin, puis le range. Une page fermée par erreur ? On rescanne avec le même GSM et le même navigateur, et on retrouve son personnage et ses points.

## Grandes classes

Au-delà de 22 joueurs (ou de 12 si l'ordinateur peine), la piste passe en **mode foule** : la plupart des personnages deviennent des images animées, et ceux qui jouent un mood ou sont tout près restent en 3D. Au-delà de 30, les prénoms s'affichent à tour de rôle. Essayé avec 100 robots sur un portable ordinaire, pas encore avec 100 vrais GSM.

## Sons, musique et tension

« Son et musique » règle séparément quatre volumes : la musique, les joueurs (moods et bruitages des personnages), le décor et le jeu (gong, roulement, boutons). Pendant une question, tous les bruitages se taisent et la musique continue ; ils reviennent avec la réponse.

Les cris des personnages, les bruitages et les fonds sonores sont de vrais enregistrements, réglés au même volume. Seul le robot garde une voix fabriquée. Un fond ou un cri déplaît ? Coupe « Fond sonore du lieu » dans « Son et musique », ou retire la ligne dans `js/cris.js` ou `js/ambiances.js`.

Par défaut, la musique suit le décor. Dix autres ambiances de réflexion, faites de vrais enregistrements : piano, guitare classique et acoustique, lo-fi, Bach, bossa, jazz, folk, orchestre. On en choisit une avec le bouton haut-parleur, ou on laisse le jeu varier. Un morceau interrompu reprend plus tard là où il s'était arrêté.

Les morceaux sont lus en direct depuis [Wikimedia Commons](https://commons.wikimedia.org/), donc il faut une connexion sur le grand écran (les GSM ne jouent que les bruitages). Tous sont dans le domaine public ou sous licence Creative Commons sans restriction commerciale. Les auteurs, les titres et les licences s'affichent dans « Son et musique » : garde ces listes si tu réutilises le projet, les licences CC BY le demandent.

Pour ajouter un morceau, complète `PISTES` dans `js/musique.js`, puis ouvre `outils/sons.html?quoi=mus` : la page calcule le réglage de volume à recopier.

La tension vient de la musique, qui accélère un peu. Au chrono d'atelier s'ajoutent une vraie horloge, puis un vrai battement de cœur. Elle monte pendant les **5 dernières minutes** d'un chrono d'au moins 15 minutes. Pour un temps plus court, elle occupe environ le dernier tiers (7 secondes au minimum). Le réglage se trouve dans `fenetre()`, dans `js/musique.js`.

Le **chrono d'atelier** (1 à 120 minutes) sert à un travail en groupe, sans questions : durée, consigne à l'écran, musique, pause, une minute de plus ou de moins.

## Ajouter un questionnaire

Le plus simple : le bouton d'ouverture de fichier, sur l'accueil, avec un fichier `.json` comme celui-ci.

```json
{
  "id": "mon-quiz",
  "titre": "Mon questionnaire",
  "sujet": "Une phrase de présentation",
  "questions": [
    { "type": "quiz", "texte": "Quelle est la capitale de la Belgique ?", "duree": 20, "choix": ["Bruxelles", "Namur"], "bonnes": [0] }
  ]
}
```

- `type` : `quiz` (une réponse, vrai ou faux compris), `multi` (plusieurs réponses), `ordre` (choix écrits dans le bon ordre), `sondage` (sans points).
- `choix` : 2 à 4 réponses. `bonnes` : leurs numéros, en partant de 0.
- `duree` : 5 à 900 secondes. `x` : 0, 1 ou 2 pour des points nuls, simples ou doubles.
- `image` : adresse d'une image (facultatif).
- `video` : `{ "src": "adresse ou lien YouTube", "debut": 12, "fin": 30 }`, en secondes (facultatif). Une adresse en `.mp3`, `.ogg` ou `.wav` devient un extrait à écouter ; ajoute `"son": true` pour cacher l'image d'une vidéo.
- `info` : l'anecdote affichée avec la réponse, 300 signes au plus (facultatif).
- `credit` : l'auteur et la licence de l'illustration (facultatif).
- `packs`, au même niveau que `titre` : les packs proposés, parmi ceux de `js/packs/liste.js`. `parmi` : pour un pack à thème pris en partie, les personnages gardés (`{"stars": ["dicaprio", "jolie"]}`). `verrous` : ce qui se gagne (`"gille"`, `"tete:couronne"`). `deblocage` : `defi` (chaque question), `manche` (podium) ou `deux`. Voir `quiz/chauffe.json` (facultatif).
- `decor`, au même niveau que `titre` : le lieu conseillé, parmi ceux de `js/decors-liste.js` (facultatif).

Pour le publier avec le site, place le fichier dans `quiz/`, ajoute son entrée dans `quiz/index.json` et une ligne dans `.gitignore`.

## Vie privée

Aucun compte, aucune base de données : la partie vit dans la page du grand écran et disparaît avec elle. Les surnoms, avatars et réponses passent directement d'un appareil à l'autre, avec un serveur de mise en relation public (PeerJS) et un relais de secours chiffré (MQTT). Le QR code contient une empreinte du grand écran : un GSM qui l'a scanné n'accepte aucun autre écran. Taper le code à la main marche aussi, sans cette vérification. Demande des surnoms plutôt que des noms complets. Le grand écran et les GSM lisent les sons chez Wikimedia, sans rien lui transmettre sur la partie. Le fichier de résultats se télécharge seulement si on le demande.

## Modifier

- `js/avatar/` : personnages, accessoires, gestuelle (`caractere.js`), identité (`catalogue.js`)
- `js/musique.js` : catalogue des musiques, licences, tension
- `js/son.js` : lecteur de musique, bruitages, voix
- `js/moods.js` : les émotions et leurs objets
- `js/cris.js` et `js/ambiances.js` : cris, bruitages, fonds et musiques de chaque lieu
- `js/packs/` : packs de personnages ; `liste.js` les décrit, `charger.js` ne charge que ceux du quiz
- `js/decors/` : les 37 lieux, un fichier chacun ; `js/scene.js` : la piste et les mouvements de groupe ; `js/foule.js` : le mode foule
- `js/editeur.js` : écriture des questionnaires ; `js/voix.js` : lecture à voix haute et son panneau, `js/studio.js` : voix enregistrées de Microsoft et de Gemini
- `js/medias.js` : images, vidéos et sons d'illustration
- `js/partie.js` : règles et points, testés par `npm test`
- `outils/planche.html`, `outils/scene.html` et `outils/sons.html` : voir les avatars, voir les décors, mesurer le volume des sons
