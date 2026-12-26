# Kwizz en piste !

Un quiz de classe en 3D. Le grand écran affiche les questions, chaque joueur répond sur son GSM et incarne un personnage qu'il habille lui-même. La piste change de décor : chapiteau, Noël, Halloween, cinéma, plage…

## Lancer le jeu

Double-clique sur l'icône **Kwizz en piste** (un renard sous un chapiteau), sur le Bureau ou dans ce dossier. Le jeu s'ouvre dans sa propre fenêtre, avec tes questionnaires du dossier `Mes questionnaires`. Il s'arrête tout seul une dizaine de minutes après sa fermeture.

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
2. Les joueurs scannent le QR code, choisissent un surnom et composent leur personnage.
3. « Lancer la partie ».

Le grand écran a besoin d'une connexion Internet, comme les GSM.

Le fichier `.gitignore` tient la liste des fichiers publiés : tout le reste du dossier (plans, notes, illustrations) reste sur l'ordinateur. Un nouveau fichier placé à la racine n'est donc pas publié tant qu'il n'y est pas ajouté.

Un questionnaire publié est lisible par tous, bonnes réponses comprises. Seul le « Tour de chauffe belge » l'est. Les autres restent dans le dossier `Mes questionnaires`, sur l'ordinateur : l'icône les affiche à l'accueil ; sur le site publié, clique sur « Ouvrir un fichier » à l'accueil et choisis-en un. Le fichier n'est envoyé nulle part, il est lu par la page du grand écran.

Après une mise à jour, compte une dizaine de minutes avant que tous les GSM reçoivent la nouvelle version.

Un GSM qui se déconnecte ou se recharge retrouve sa place et ses points. Garde la page du grand écran ouverte : c'est elle qui tient la partie.

Pour écarter quelqu'un : « Joueurs », puis la croix à côté du surnom. Le jeu propose alors de fermer la piste, car une personne retirée pourrait revenir sous un autre surnom.

## Personnages et moods

57 personnages (fourrure, plumes, écailles, métal…), chacun avec une palette réaliste et au moins deux variantes : deux joueurs peuvent prendre le même et se distinguer par la couleur, les vêtements, les chaussures et les accessoires.

Chaque joueur choisit un **mood** sur son GSM : le personnage joue l'émotion sur le grand écran, avec ses objets autour de lui. Il y en a 28, plus son tic, son numéro et son salut. Pendant une question, il faut d'abord avoir répondu. « Réglages » permet de les garder pour l'entre-deux ou de les couper.

## Décors

« Décor », à l'accueil ou au salon, propose 14 lieux et fêtes, une surprise, ou le décor prévu par le questionnaire (`"decor": "noel"` dans le fichier). Chaque lieu a son fond sonore, ses musiques, ses supports de réponses et ses animations de bonne et de mauvaise réponse.

## Images et vidéos

« Illustrations », au salon, ajoute une image ou une courte vidéo à chaque question : fichier de l'ordinateur, lien direct ou lien YouTube, avec un début et une fin au choix. L'image s'affiche en grand, réponses juste en dessous. Pour une vidéo, la musique et les bruitages s'effacent, le chrono attend, puis le son revient. Les ajouts restent dans ce navigateur ; « Enregistrer le questionnaire complet » en fait un fichier à garder.

N'utilise que des images et des extraits que tu peux montrer en classe. YouTube reçoit une demande du grand écran quand un extrait YouTube s'affiche.

## Affichage et raccourcis du grand écran

Le bouton en forme d'écran passe du plein écran (sans les menus du navigateur) à la vue partagée (piste et GSM côte à côte) ou à la piste seule.

| Touche | Effet |
|---|---|
| Espace ou flèche droite | suite, ou passer l'extrait |
| P | pause |
| M | couper ou remettre le son |
| F | plein écran |
| G | vue partagée avec un GSM |
| D | piste seule |
| I | agrandir l'illustration |

## Sons, musique et tension

Les cris des personnages, les bruitages et les fonds sonores sont de vrais enregistrements, réglés au même volume. Seul le robot garde une voix fabriquée. Un fond ou un cri déplaît ? Coupe « Fond sonore du lieu » dans « Son et musique », ou retire la ligne dans `js/cris.js` ou `js/ambiances.js`.

Par défaut, la musique suit le décor. Dix autres ambiances de réflexion, faites de vrais enregistrements : piano, guitare classique et acoustique, lo-fi, Bach, bossa, jazz, folk, orchestre. On en choisit une avec le bouton haut-parleur, ou on laisse le jeu varier. Un morceau interrompu reprend plus tard là où il s'était arrêté.

Les morceaux sont lus en direct depuis [Wikimedia Commons](https://commons.wikimedia.org/), donc il faut une connexion sur le grand écran (les GSM ne jouent que les bruitages). Tous sont dans le domaine public ou sous licence Creative Commons sans restriction commerciale. Les auteurs, les titres et les licences s'affichent dans « Son et musique » : garde ces listes si tu réutilises le projet, les licences CC BY le demandent.

Pour ajouter un morceau, complète `PISTES` dans `js/musique.js`, puis ouvre `outils/sons.html?quoi=mus` : la page calcule le réglage de volume à recopier.

La tension vient d'une vraie horloge, puis d'un vrai battement de cœur, pendant que la musique accélère un peu. Elle monte pendant les **5 dernières minutes** d'un chrono d'au moins 15 minutes. Pour un temps plus court, elle occupe environ le dernier tiers (7 secondes au minimum). Le réglage se trouve dans `fenetre()`, dans `js/musique.js`.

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
- `video` : `{ "src": "adresse ou lien YouTube", "debut": 12, "fin": 30 }`, en secondes (facultatif).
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
- `js/decors.js` : les 14 lieux ; `js/scene.js` : la piste et les mouvements de groupe
- `js/medias.js` : images et vidéos d'illustration
- `js/partie.js` : règles et points, testés par `npm test`
- `outils/planche.html`, `outils/scene.html` et `outils/sons.html` : voir les avatars, voir les décors, mesurer le volume des sons
