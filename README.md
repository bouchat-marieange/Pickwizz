# Pickwizz

Un quiz de classe en 3D. Le grand écran affiche les questions, chaque joueur répond sur son GSM et incarne un personnage qu'il habille lui-même. La piste change de décor : classe de chimie, terrain de foot, château de conte, studio de radio, plage…

## Lancer le jeu

Double-clique sur l'icône **Pickwizz**, sur le Bureau ou dans ce dossier. Le jeu s'ouvre dans sa propre fenêtre, avec tes questionnaires du dossier `Mes questionnaires`. Il s'arrête tout seul une dizaine de minutes après sa fermeture.

Les icônes manquent, ou le dossier a changé de place ? Clic droit sur `outils/raccourcis.ps1`, puis « Exécuter avec PowerShell ». Aucun droit administrateur n'est nécessaire. Il faut Python, et Chrome ou Edge.

Les GSM des joueurs passent par la page publiée du jeu, même quand le grand écran tourne sur ton ordinateur. Ils ont donc la dernière version **publiée**, pas forcément celle de ton dossier.

À l'ouverture, deux boutons : **Fun** ou **Corporate**. Ce choix lance l'animation de la version, puis son accueil. Fun garde les personnages, 136 décors et toutes les musiques ; Corporate n'a que ses onze lieux, ses pièces et les musiques calmes. Le bouton « Version du jeu » (la palette, à l'accueil, ou « Préparer » au salon) passe de l'une à l'autre. Un clic sur le logo de l'accueil ramène aussi à cet écran de choix, sans perdre le plein écran ; la touche Échap annule. Un lien direct vers un quiz ou un décor, ou `index.html?sansintro`, saute ce choix.

En Fun, l'animation du logo est calée sur la signature sonore du jeu (« Les huit rebonds »). En Corporate, un court film montre le logo sculpté en laiton, qui vient ensuite se poser sur l'accueil. Une balle qui rebondit patiente pendant le chargement. Les navigateurs interdisent le son avant un premier geste : quand c'est le cas, la balle devient un bouton « Commencer », qui lance l'image et le son ensemble. Un clic ou une touche passe l'animation.

L'icône **plein écran**, en haut à droite, est là dès la première image. Un navigateur n'accepte le plein écran qu'après un geste : si tu l'as choisi une fois, il revient au premier clic des ouvertures suivantes.

L'accueil tient en trois boutons : **Jouer**, **Créer un quiz**, **Rejoindre une partie**.

## Trouver un quiz

« Jouer » ouvre la bibliothèque, avec deux onglets : **Mes quiz** et **Communauté** (les quiz publiés avec le jeu). La recherche porte sur le titre, le sujet et le thème. En dessous, trois filtres (thème, difficulté, âge) et le classement. À côté de la recherche :

- **Créer** : un nouveau quiz.
- **Importer** : un fichier de quiz Pickwizz (`.json`).
- **Convertir** : un document Word, Excel, PDF, CSV ou texte qui contient déjà des questions et leurs réponses. Le document est lu dans le navigateur, il ne part pas en ligne. La lecture d'un PDF demande une connexion.

La difficulté va de 1 étoile (facile) à 5 étoiles (sans filet).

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
| `joueur.html` | GSM des joueurs (adresse courte à taper : `j` en Fun, `c` en Corporate) |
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

## Jouer à distance

Des amis ou des élèves peuvent jouer sans être dans la pièce.

1. Au salon, clique sur « Inviter des amis ». Le panneau donne un message prêt à envoyer, avec le lien et le code : par WhatsApp, par e-mail, ou à copier.
2. Chaque personne ouvre le lien sur son GSM ou son ordinateur. L'image, l'extrait, la fiche et le classement s'affichent alors chez elle, en plus des réponses.
3. Garde la page du grand écran ouverte : c'est toujours elle qui tient la partie.

Quelqu'un a seulement le code ? « J'ai un code », à l'accueil, mène à la page des joueurs. Le bouton « Je joue à distance », dans la salle d'attente du GSM, active le même affichage.

Un fichier vidéo ou son posé depuis ton ordinateur ne voyage pas : à distance, choisis plutôt un lien. Une image de l'ordinateur, elle, est envoyée en plus petit.

## Écarter quelqu'un

Pour écarter quelqu'un : « Joueurs », puis la croix à côté du surnom. Le jeu propose alors de fermer la piste, car une personne retirée pourrait revenir sous un autre surnom.

## Les quiz fournis

Dix questions chacun, sauf les logos et les pubs (50 questions de 10 secondes), les quiz en plusieurs parties (25 questions de 15 secondes au plus) et les deux quiz de cours (20 questions, chacune avec sa fiche), avec un décor, des personnages et des surprises à gagner choisis pour le thème. Après chaque réponse, une anecdote s'affiche : « Le savais-tu ? ». Avec « Question suivante automatique », le classement attend qu'on ait eu le temps de la lire : plus elle est longue, plus elle reste (environ 17 secondes en moyenne). Le bouton « Suite » passe tout de suite au classement.

| Quiz | Thème | Décor | À voir ou à écouter |
|---|---|---|---|
| Silence, ça tourne ! | cinéma | cinéma | 4 extraits de films |
| Sous les projecteurs | actrices et acteurs | gala | questions sans illustration |
| Oreilles grandes ouvertes | musique | salle de concert | 4 extraits à écouter, 1 photo |
| Entre les lignes | littérature | bibliothèque | 1 dessin |
| Le club des génies | sciences | labo | 1 film tourné sur la Lune, 2 images, 3 fiches |
| Le quiz qui colle aux dents | bonbons | pays des bonbons | 4 photos, 3 fiches |
| Plongée en eaux bizarres | animaux marins | récif | 1 film, 1 chant de baleine, 6 photos |
| Drôles de bêtes | animaux | jungle | 1 cri mystère, 7 photos |
| Logos sans leur nom | marques | plateau de tournage | 50 logos, le nom masqué jusqu'à la réponse |
| Une page de pub ! | publicités télé | cinéma | 50 extraits de 10 secondes au plus |
| Stylisme, parties 1 à 6 | mode | Fashion week | 75 extraits de défilés en tout, sans le son, en alternance avec 75 questions |
| Cinéma 80’s, parties 1 à 6 | films des années 80 | vidéo-club 1986 | 75 scènes de films à reconnaître en tout, en alternance avec 75 anecdotes de tournage |
| Solfège débutant, partie 1 | cours de musique | salle de musique | 20 fiches courtes avec 18 portées à écouter, 10 dessins et 2 sons |
| Biologie débutant | cours de biologie | labo de biologie | 20 fiches courtes et 20 longues, 3 fiches libres, des schémas, des photos, 1 film, 1 chant, une bibliographie |
| Architecture, parties 1 à 8 | architecture | atelier d'architecte | 112 photos de bâtiments en tout, des pyramides à l'Expo 2025 |

Les extraits et les photos viennent de Wikimedia Commons, en direct : il faut une connexion sur le grand écran. Ils sont dans le domaine public ou sous licence Creative Commons, et leur auteur s'affiche avec la réponse. Les quatre films datent de 1895 à 1923. Pour un usage hors de la classe, vérifie la durée des droits dans ton pays.

Les logos restent des marques déposées. Les publicités, les défilés et les scènes de films des années 80 sont lus sur YouTube, dans son lecteur, et beaucoup viennent de chaînes non officielles : une vidéo peut disparaître un jour.

Pour un film récent, ajoute toi-même un extrait avec « Illustrations » ou dans l'éditeur, sur ton ordinateur. En Belgique, l'exception d'enseignement vaut pour une classe et un accès protégé, pas pour un site ouvert à tous.

## Personnages et moods

Les 57 personnages de base (fourrure, plumes, écailles, métal…) s'habillent : palette, vêtements, pantalons, shorts et jupes, 34 paires de chaussures et accessoires. Au départ, ils n'ont ni accessoire ni décor autour d'eux ; le dé en propose un déjà habillé. Deux joueurs peuvent prendre le même et se distinguer.

**Humains sur mesure** : coiffure, maquillage, faux cils, yeux, peau, silhouette et taille, vêtements, chaussures et objets à tenir. Dans un décor de sport ou de cours, le groupe « Pour ce lieu » met en tête les tenues qui vont avec : maillots, kimonos, crampons, raquettes, blouses.

**Quarante-quatre packs à thème**, 523 personnages déjà habillés, avec des variantes de couleur :

- fêtes et vacances, objets drôles, contes, mythologie, plats, bonbons, génies, écrivaines et écrivains ;
- les visages de l'IA, les géants de l'informatique, les robots des IA et des mèmes d'Internet ;
- 42 créateurs et créatrices de mode, de Rose Bertin à Iris van Herpen, et 56 architectes, d'Imhotep à Luc Schuiten ;
- 60 actrices et acteurs des années 80, de Louis de Funès à Sigourney Weaver ;
- vingt packs par discipline, de cinq personnages chacun : français, langues, latin, maths, sciences, géographie, histoire, économie, sciences humaines, philo et morale, musique, arts, médias, numérique, sport.

Le jeu ne reprend aucun personnage de série ou de film protégé.

Les packs « Les visages de l'IA », « Les géants de l'informatique », « Créateurs et créatrices de mode », « Les grands architectes » et « Stars des années 80 » montrent aussi des personnes vivantes ou mortes depuis peu, sous forme de figurines affectueuses. Le droit à l'image s'applique (en Belgique, article XI.174 du Code de droit économique, jusqu'à vingt ans après le décès). Les robots des IA portent des logos déposés, et certains mèmes ont un auteur. Pour s'en passer, supprime `js/packs/prives.js` : le jeu marche sans eux, et garde les figures historiques.

« Personnages », au salon, choisit les packs du quiz, rangés par groupe, avec une recherche par nom. Les GSM ne chargent que ceux-là : moins il y en a, plus vite la partie commence. « Ouvrir le pack » montre tous les personnages d'un pack à thème : on les prend tous, ou on touche seulement ceux qu'on veut garder. Les familles de base et les humains sur mesure s'ajoutent toujours en entier. Dans chaque pack, un cadenas réserve un personnage à qui le gagnera, à chaque question ou au podium. On peut aussi verrouiller des accessoires. Un personnage gagné s'affiche cinq secondes : on le choisit, ou on garde le sien. Il reste acquis sur le GSM pour les parties suivantes.

Sur le GSM, la **loupe** ouvre le personnage en plein écran : on le tourne, et on essaie ses moods sans attendre. Le **cœur** en fait un favori ; les favoris passent en tête de liste, s'ils font partie des packs du quiz.

Chaque joueur choisit un **mood** sur son GSM : le personnage joue l'émotion sur le grand écran, avec ses objets autour de lui. Il y en a 28, plus son tic, son show et son salut. Par défaut, les moods s'ouvrent entre les questions, et chaque mood envoyé met les suivants en pause pendant 6 secondes : un liquide à bulles remplit chaque bouton, et une jauge à l'éclair indique quand c'est prêt. « Réglages » permet de les laisser aussi pendant les questions, une fois la réponse envoyée, ou de les couper.

**Mes favoris**, dans la rangée des moods, permet d'en choisir jusqu'à 5 : ils passent en premier dans la liste, avec un cœur. Un super mood gagné peut aussi en faire partie. Le choix reste sur le GSM d'une partie à l'autre.

Les **super moods** (35 : lévitation, bâton fluo, ninja, téléportation, moonwalk…) se gagnent en jouant, un par question au plus. Ils n'apparaissent que sur le GSM de la personne qui les a gagnés, et y restent.

## Décors

« Décor », à l'accueil ou au salon, ouvre une grande fenêtre avec les lieux de la version en cours : onze en Corporate, 136 en Fun, rangés en douze catégories : Belgitude, classes primaires, classes secondaires, enseignement supérieur, fêtes, quiz thématiques, studios et ateliers, musées, sports, loisirs, contes et nature. Un champ de recherche retrouve un lieu par un mot (« mer », « chimie », « foot »). À l'accueil, ce choix ne concerne que l'accueil. **Un quiz se joue toujours dans le décor de son affiche** : le sien (`"decor": "noel"` dans le fichier), sinon celui de son thème ; en Corporate, un des onze lieux, toujours le même pour un quiz. Au salon, « Décor » en change pour cette partie seulement. « Surprise », choisie à l'accueil, tire un lieu au sort à chaque partie. Chaque lieu a son fond sonore, ses musiques, ses supports de réponses, ses surprises et ses animations de bonne et de mauvaise réponse. Le même décor sert du début à la fin du quiz.

Au cinéma et à la bibliothèque, il n'y a que des humains : le public, les personnages proposés et leurs voix. À la bibliothèque, les bruitages se font plus discrets.

## Version Corporate

Pour une réunion, une formation ou un événement. Elle se choisit à l'ouverture, ou avec le bouton « Version du jeu ». Chaque version retient le décor de son accueil. Un quiz prévu pour l'autre version se joue quand même : le jeu prend un lieu et des avatars de la version en cours.

- **Onze lieux** : salle du conseil, salle de réunion, grande soirée, présentation des résultats, haute horlogerie, pavillon sur l'eau, atrium, dernier étage la nuit, studio blanc, jardin minéral, auditorium.
- **Cinq d'entre eux sont plus travaillés** (salle de réunion, grande soirée, présentation des résultats, haute horlogerie, pavillon sur l'eau) : architecture en 3D, marbre, onyx, chêne, laiton et velours, sols qui reflètent la salle, et un morceau composé pour chacun. Ils demandent plus à la carte graphique : sur une puce d'entrée de gamme, le jeu calcule une image un peu moins fine pour garder les reflets et la fluidité.
- **36 pièces sans visage**, en cinq packs : pions de jeu, pièces d'échecs, formes pures, silhouettes, emblèmes. Sur son GSM, chaque personne choisit la forme, puis la matière et la teinte parmi 53 finitions : laque, bois, verre transparent, verre dépoli, métal, métaux précieux, pierre.
- **Des gestes posés** : les pièces se soulèvent, glissent et se reposent. Une mauvaise réponse descend, la bonne se lève. Ni confettis pendant le jeu, ni super moods : six réactions au trait à la place.
- **Des sons feutrés** : quelques notes de vibraphone, le bruit de la pièce posée selon sa matière, et une musique propre à chaque lieu (jazz, piano, guitare classique, Bach). La bibliothèque musicale ne montre que les 63 morceaux calmes, et le choix fait ici est retenu à part.
- **Un texte au vouvoiement** sur les GSM, et des mots de salle de réunion plutôt que de cirque.

Ces lieux et ces pièces n'apparaissent pas dans la version Fun. Leurs musiques, si.

## Écrire ou modifier un questionnaire

« Créer un quiz », à l'accueil, commence par une fiche : titre, thème, difficulté, public, puis la vedette de l'affiche. Elle se tire au hasard (vedette aléatoire) ou se compose avec tous les personnages, vêtements et accessoires (vedette personnalisée). Les questions viennent ensuite. « Faire ma version », sur un quiz de la communauté, en crée une copie modifiable.

Le temps pour répondre se choisit parmi quelques durées, ou se règle librement en minutes et secondes (5 s à 15 min), au clavier ou avec les flèches.

Quatre sortes de questions : une seule bonne réponse, plusieurs bonnes réponses, réponses à remettre dans l'ordre, sondage. Les questionnaires restent dans ce navigateur : « Enregistrer le fichier » les met à l'abri ou les emmène sur un autre ordinateur.

## Fiches de matière

Chaque question peut avoir une fiche. La **fiche courte** s'affiche pendant le jeu, après la bonne réponse, et tient toujours sur un écran. La **fiche longue** ne sort que dans le PDF. Des fiches libres accueillent la matière sans question.

Dans l'éditeur, « Fiche de matière » ouvre l'atelier : texte, sous-titre, « À retenir », formule, tableau, image, schéma, portée, vidéo et son, avec un aperçu en direct et une palette de symboles (maths, chimie, phonétique de cinq langues, lettres accentuées, physique, musique). Les formules s'écrivent simplement (`x^2`, `H_2O`, `racine(x)`, `a/b`) ou comme en LaTeX (`\frac{a}{b}`).

- **Schéma avec légende** : un clic sur l'image pose un repère numéroté, puis on écrit son nom. Un nom laissé vide donne une ligne à compléter.
- **Portée de musique** : on clique sur la portée pour poser une note, on la glisse pour la déplacer. Clé, armure, mesure, durées, silences, altérations, nom des notes, et un bouton pour écouter.
- **Supprimer une fiche** : la petite corbeille, dans la liste des questions. Une confirmation est demandée, et la question reste.

« Fiches en PDF » exporte les fiches courtes, longues ou les deux, en A4 portrait ou paysage, avec le logo du jeu. Dans la fenêtre d'impression, choisis « Enregistrer au format PDF ». Une vidéo ou un son en ligne y devient une vignette avec un lien et un code QR.

### D'où viennent les textes et les images

Dans l'atelier, chaque image, vidéo ou son a un champ « Source » : auteur, licence, et l'adresse de la page si on l'a. La source s'affiche toujours sous l'image, à l'écran comme dans le PDF. « Sources des textes de cette fiche » accepte une référence par ligne. Une image du web sans source est signalée en orange.

Dans « Fiches en PDF », ces sources forment une petite **bibliographie** : à la fin du document avec des numéros, ou sous chaque fiche. Le quiz « Biologie débutant » montre tout ce qu'une fiche peut contenir : exporte ses fiches pour voir le résultat.

### Pendant la partie

Au salon, « Préparer » puis « Règles du jeu » : « Montrer la fiche de matière » choisit quand elle passe : **après chaque question**, **si quelqu'un s'est trompé**, ou **à ta demande**, avec le bouton « Voir la fiche » à l'écran de la réponse et au classement.

Au même endroit, « Question suivante automatique » est activé au départ. Avec un quiz qui contient des fiches, mieux vaut le couper : chacun lit à son rythme, tu expliques à l'oral, puis tu passes à la suite quand tout le monde est prêt. Le jeu le rappelle au salon, avec un bouton pour le faire.

## Proposer un quiz à la communauté

Trois étapes, depuis la fiche d'un de tes quiz :

1. **Le contrôle du jeu** : fiche complète, au moins 5 questions, réponses en ordre, pas de donnée personnelle.
2. **La relecture par Claude** : il vérifie chaque réponse, au besoin sur internet, puis la difficulté et le public annoncés. Il signale et ne corrige rien : c'est toi qui vérifies et qui confirmes.
3. **La publication** : le quiz rejoint la communauté sur cet ordinateur, puis part en ligne à la prochaine publication du jeu.

La relecture demande de lancer Pickwizz depuis l'ordinateur. Elle passe par le programme Claude Code et ton compte Claude, sans clé API. À faire une seule fois, dans PowerShell : `claude auth login`. En ligne, le jeu enregistre un fichier à envoyer à la personne qui gère ce Pickwizz, qui le fait relire à la réception.

## Lecture à voix haute

« Lecture », au salon, fait lire la question, ou la question et ses réponses, ou rien. Un clic sur une voix la fait écouter tout de suite, avec la première question du quiz. Trois familles de voix :

- **Microsoft, naturelles** : quinze voix françaises, belges, suisses et québécoises. Elles demandent de lancer Pickwizz depuis l'ordinateur, avec la bibliothèque Python `edge-tts` (`pip install edge-tts`, ou le dossier `site-packages` d'un programme qui l'a déjà, noté dans `outils/voix-microsoft.txt`, jamais publié).
- **Google Gemini, payantes** : trente voix, six façons de lire ou une consigne libre. Il faut une clé API, à créer dans [Google AI Studio](https://aistudio.google.com/apikey) et à coller dans le panneau. L'usage est facturé par Google, à part de l'abonnement Google AI Pro : le panneau affiche une estimation en dollars pour le quiz ouvert (environ 0,04 $ pour dix questions et leurs réponses, le double à partir du 1er janvier 2027). La clé reste dans le navigateur ; elle n'entre dans aucun fichier.
- **Celles du navigateur** : elles marchent partout. Edge en a de naturelles, Chrome surtout celles de l'ordinateur, plus robotiques.

Dès le salon, les questions et les réponses s'enregistrent avec la voix choisie, puis restent dans le navigateur : rejouer un quiz ne redemande rien. Si une voix manque ou tarde plus de sept secondes, celle du navigateur prend le relais. Les émojis ne sont pas lus. Le texte des questions part chez Microsoft ou chez Google pour être prononcé.

## Images, vidéos et sons

« Illustrations », au salon, ajoute une image, une courte vidéo ou un son à chaque question : fichier de l'ordinateur, lien direct ou lien YouTube, avec un début et une fin au choix. Un son se joue sur un tourne-disque : le bras se pose, le vinyle tourne, sans rien dévoiler. L'image s'affiche en grand, réponses juste en dessous. Pour une vidéo, la musique et les bruitages s'effacent, le chrono attend, puis le son revient. Si l'extrait est sans son, la musique du lieu continue. L'extrait de la question suivante se charge à l'avance. Les ajouts restent dans ce navigateur ; « Enregistrer le questionnaire complet » en fait un fichier à garder.

Le titre d'une vidéo YouTube donne parfois la réponse. Coche « Cacher le titre YouTube » : l'extrait se prépare derrière un rideau de scène, qui s'ouvre une fois le titre parti (5 à 7 secondes). Et si c'est la voix ou la chanson qui dit la réponse, coche « Couper le son de l'extrait ».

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

« Son et musique » règle séparément quatre volumes : la musique, les joueurs (moods et bruitages des personnages), le décor et le jeu (gong, roulement, boutons). Pendant une question, tous les bruitages se taisent et la musique continue ; ils reviennent avec la réponse. Au départ, les joueurs et le décor sont à 20 % : on les remarque sans qu'ils dérangent.

Les cris des personnages, les bruitages et les fonds sonores sont de vrais enregistrements, réglés au même volume. Seul le robot garde une voix fabriquée. Un fond ou un cri déplaît ? Coupe « Fond sonore du lieu » dans « Son et musique », ou retire la ligne dans `js/cris.js` ou `js/ambiances.js`.

Par défaut, la version Fun s'ouvre sur « Serres de Laeken », quatre morceaux paisibles de guitare acoustique, avec les personnages et la salle à 20 %. La version Corporate joue les musiques calmes de chaque lieu. Le bouton haut-parleur mène à la **bibliothèque musicale** : les 189 morceaux du jeu, y compris ceux des décors, rangés en 15 styles (réflexion, nappes douces, piano, classique, guitare, lo-fi, jazz, voyages, aventure, mystère, électro, funk et rock, jeux vidéo, film muet, fêtes) et trois rythmes (calme, modéré, entraînant). On y cherche un titre, un musicien, un instrument ou un décor. Un clic fait entendre et choisit à la fois : un seul morceau en boucle, une sélection comme « Étangs d'Ixelles », ou tout un style dans le désordre. On peut aussi suivre les musiques du décor, laisser le jeu varier ou couper la musique. Un morceau interrompu reprend plus tard là où il s'était arrêté.

La musique se choisit à trois moments : à tout instant avec le bouton haut-parleur, dans « Préparer » avant de lancer la partie, et dans l'éditeur, sous le titre du quiz. Dans ce dernier cas, elle reste attachée au quiz et part avec lui dans le fichier enregistré. Pendant la partie, elle passe devant le réglage de l'ordinateur ; on peut encore en changer, pour cette partie seulement.

Vingt-cinq morceaux calmes ont été composés pour le jeu. Cinq (piano, harpe, cordes, contrebasse) accompagnent les lieux corporate : c'est la sélection « Galeries Saint-Hubert », calculée par `outils/musiques.py`. Dix sont des nappes pour réfléchir, sans mélodie à suivre ni attaque sèche : c'est la sélection « Étangs d'Ixelles », calculée par `outils/nappes.py`. Dix autres n'ont aucune nappe : guitare, piano jazz, contrebasse, vibraphone ou marimba, avec des silences entre les phrases ; c'est le style « Réflexion » et la sélection « Jardins de la Cambre », calculée par `outils/reflexions.py`. Tous sont dans le dossier `son/`, donc sans droits à payer et lisibles sans Wikimedia.

Tous les autres morceaux sont de vrais enregistrements, lus en direct depuis [Wikimedia Commons](https://commons.wikimedia.org/), donc il faut une connexion sur le grand écran (les GSM ne jouent que les bruitages). Tous sont dans le domaine public ou sous licence Creative Commons sans restriction commerciale. Les auteurs, les titres et les licences s'affichent dans « Son et musique » : garde ces listes si tu réutilises le projet, les licences CC BY le demandent.

Pour ajouter un morceau, complète `PISTES` dans `js/musique.js`, puis ouvre `outils/sons.html?quoi=mus` : la page calcule le réglage de volume à recopier. Range-le ensuite dans un style de `js/phonotheque.js`, avec son rythme ; un test signale tout morceau oublié.

La tension vient de la musique, qui accélère un peu. Au chrono d'atelier s'ajoutent une vraie horloge, puis un vrai battement de cœur. Elle monte pendant les **5 dernières minutes** d'un chrono d'au moins 15 minutes. Pour un temps plus court, elle occupe environ le dernier tiers (7 secondes au minimum). Le réglage se trouve dans `fenetre()`, dans `js/musique.js`.

Le **chrono d'atelier** (1 à 120 minutes) sert à un travail en groupe, sans questions : durée, consigne à l'écran, musique, pause, une minute de plus ou de moins.

## Ajouter un questionnaire

Le plus simple : « Importer », dans la bibliothèque, avec un fichier `.json` comme celui-ci.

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
- `image` : adresse d'une image (facultatif). `caches` : des zones masquées jusqu'à la réponse, en pour cent de l'image (`[[gauche, haut, largeur, hauteur]]`).
- `video` : `{ "src": "adresse ou lien YouTube", "debut": 12, "fin": 30 }`, en secondes (facultatif). Une adresse en `.mp3`, `.ogg` ou `.wav` devient un extrait à écouter ; ajoute `"son": true` pour cacher l'image d'une vidéo, `"rideau": true` pour cacher le titre YouTube, ou `"muet": true` pour couper le son.
- `info` : l'anecdote affichée avec la réponse, 300 signes au plus (facultatif). Le temps d'affichage s'adapte à sa longueur.
- `credit` : l'auteur et la licence de l'illustration (facultatif).
- `packs`, au même niveau que `titre` : les packs proposés, parmi ceux de `js/packs/liste.js`. `parmi` : pour un pack à thème pris en partie, les personnages gardés (`{"genies": ["curie", "darwin"]}`). `verrous` : ce qui se gagne (`"gille"`, `"tete:couronne"`). `deblocage` : `defi` (chaque question), `manche` (podium) ou `deux`. Voir `quiz/chauffe.json` (facultatif).
- `decor`, au même niveau que `titre` : le lieu conseillé, parmi ceux de `js/decors-liste.js` (facultatif).
- `theme`, `niveau` (1 à 5) et `ages` (parmi 6, 9, 12, 15, 18), au même niveau que `titre` : ils servent aux filtres. Les thèmes sont dans `js/identite.js`.

Pour le publier avec le site, place le fichier dans `quiz/`, ajoute son entrée dans `quiz/index.json` et une ligne dans `.gitignore`.

## Vie privée

Aucun compte, aucune base de données : la partie vit dans la page du grand écran et disparaît avec elle. Les surnoms, avatars et réponses passent directement d'un appareil à l'autre, avec un serveur de mise en relation public (PeerJS) et un relais de secours chiffré (MQTT). Le QR code contient une empreinte du grand écran : un GSM qui l'a scanné n'accepte aucun autre écran. Taper le code à la main marche aussi, sans cette vérification. Demande des surnoms plutôt que des noms complets. Le grand écran et les GSM lisent les sons chez Wikimedia, sans rien lui transmettre sur la partie. Le fichier de résultats se télécharge seulement si on le demande. Quand tu demandes une relecture, le texte du quiz part chez Claude avec ton compte ; les images et les vidéos ne partent pas.

## Modifier

- `js/avatar/` : personnages, accessoires, gestuelle (`caractere.js`), identité (`catalogue.js`)
- `js/musique.js` : catalogue des musiques, licences, tension
- `js/phonotheque.js` : styles et rythmes de tous les morceaux ; `js/musique-choix.js` : la fenêtre de la bibliothèque musicale
- `js/son.js` : lecteur de musique, bruitages, voix
- `js/moods.js` : les émotions et leurs objets
- `js/cris.js` et `js/ambiances.js` : cris, bruitages, fonds et musiques de chaque lieu
- `js/packs/` : packs de personnages ; `liste.js` les décrit, `charger.js` ne charge que ceux du quiz
- `js/decors/` : les 147 lieux, un fichier chacun ; `js/decors-liste.js` : leurs noms et leurs catégories ; `js/scene.js` : la piste et les mouvements de groupe ; `js/foule.js` : le mode foule
- `js/version.js` : les deux versions, leurs lieux et leurs avatars ; `js/style.js` et `css/sobre.css` : l'allure Corporate, qui suit le décor ; `js/decors/sobre.js` : la boîte à outils de ses lieux ; `js/decors/noble.js` et `js/decors/miroir.js` : architecture en 3D, matières nobles et sols qui reflètent, pour cinq d'entre eux ; `js/avatar/pions.js` : pièces, matières et gestes ; `js/packs/finitions.js` : les 53 finitions
- `js/editeur.js` : écriture des questionnaires ; `js/voix.js` : lecture à voix haute et son panneau, `js/studio.js` : voix enregistrées de Microsoft et de Gemini
- `js/medias.js` : images, vidéos et sons d'illustration, caches et rideau
- `js/bibliotheque.js` : recherche, filtres et fiches des quiz ; `js/identite.js` : thèmes, niveaux et âges ; `js/affiche.js` et `js/vedette.js` : l'affiche et sa vedette
- `js/importer.js` et `js/convertir.js` : lire un document et y trouver les questions
- `js/verification.js` et `js/proposer.js` : contrôle du jeu, relecture par Claude, publication ; `outils/serveur.py` : le serveur du jeu, qui parle au programme Claude
- `js/pseudos.js` : les pseudos tirés au dé ; `js/signature.js` : la signature sonore
- `js/fiches/` : fiches de matière, formules, symboles et PDF
- `js/invitation.js` et `js/loin.js` : l'invitation et l'écran des joueurs à distance
- `js/intro.js` : le choix de la version et l'animation colorée du logo ; `js/intro-corporate.js` : le film du logo de laiton (`img/ouverture-corporate.mp4`)
- `js/decors/logo.js` : dans les décors, le logo sur une ligne à la place du nom du jeu (`img/logo-ligne.svg` en Fun, `img/logo-ligne-corporate.webp` en Corporate)
- `js/partie.js` : règles et points, testés par `npm test`
- `outils/planche.html`, `outils/scene.html` et `outils/sons.html` : voir les avatars, voir les décors, mesurer le volume des sons
