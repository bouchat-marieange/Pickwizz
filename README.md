# Kwizz en piste !

Un quiz de classe sous un petit chapiteau. Le grand écran affiche les questions, chaque joueur répond sur son GSM et incarne un personnage 3D qu'il habille lui-même.

## Essayer sur cet ordinateur

Double-clique sur `Essayer le quiz.bat`. La **répétition générale** s'ouvre : le grand écran à gauche, un ou plusieurs GSM à droite, sans rien publier.

1. À gauche, choisis un questionnaire. Ceux du dossier `Mes questionnaires` y sont aussi.
2. À droite, entre en piste avec le GSM d'essai. « Ajouter 5 robots » simule une classe.
3. À gauche, « Lancer la partie ».

La fenêtre noire qui s'ouvre fait tourner le quiz : ferme-la quand tu as fini.

Il faut une connexion Internet : la 3D et les polices viennent d'un CDN. Ouvrir `index.html` d'un double-clic ne marche pas, le navigateur bloque les modules hors d'un serveur.

| Page | Rôle |
|---|---|
| `index.html` | grand écran : questionnaires, partie, chrono d'atelier |
| `joueur.html` | GSM des joueurs (adresse courte à taper : `j`) |
| `labo.html` | répétition générale, sur un seul ordinateur |

## Jouer en classe

Les GSM doivent pouvoir ouvrir la page : il faut donc publier le dossier à une adresse web (GitHub Pages, par exemple). Ensuite :

1. Ouvre `index.html` sur l'ordinateur du projecteur et choisis un questionnaire.
2. Les joueurs scannent le QR code, choisissent un surnom et composent leur personnage.
3. « Lancer la partie ».

Le fichier `.gitignore` tient la liste des fichiers publiés : tout le reste du dossier (plans, notes, illustrations) reste sur l'ordinateur. Un nouveau fichier placé à la racine n'est donc pas publié tant qu'il n'y est pas ajouté.

Un questionnaire publié est lisible par tous, bonnes réponses comprises. Seul le « Tour de chauffe belge » l'est. Les autres restent dans le dossier `Mes questionnaires`, sur l'ordinateur : sur le site, clique sur « Ouvrir un fichier » à l'accueil et choisis-en un. Le fichier n'est envoyé nulle part, il est lu par la page du grand écran.

Après une mise à jour, compte une dizaine de minutes avant que tous les GSM reçoivent la nouvelle version.

Un GSM qui se déconnecte ou se recharge retrouve sa place et ses points. Garde la page du grand écran ouverte : c'est elle qui tient la partie.

Pour écarter quelqu'un : « Joueurs », puis la croix à côté du surnom. Le jeu propose alors de fermer la piste, car une personne retirée pourrait revenir sous un autre surnom.

## Raccourcis du grand écran

| Touche | Effet |
|---|---|
| Espace ou flèche droite | suite |
| P | pause |
| M | couper ou remettre le son |
| F | plein écran |

## Musique et tension

Dix musiques de réflexion, toutes jouées par le navigateur (aucun fichier audio). On en choisit une avec le bouton haut-parleur, ou on laisse le jeu varier.

La tension monte pendant les **5 dernières minutes** d'un chrono d'au moins 15 minutes. Pour un temps plus court, elle occupe environ le dernier tiers (7 secondes au minimum). Le réglage se trouve dans `fenetre()`, dans `js/musique.js`.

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

Pour le publier avec le site, place le fichier dans `quiz/`, ajoute son entrée dans `quiz/index.json` et une ligne dans `.gitignore`.

## Vie privée

Aucun compte, aucune base de données : la partie vit dans la page du grand écran et disparaît avec elle. Les surnoms, avatars et réponses passent directement d'un appareil à l'autre, avec un serveur de mise en relation public (PeerJS) et un relais de secours chiffré (MQTT). Le QR code contient une empreinte du grand écran : un GSM qui l'a scanné n'accepte aucun autre écran. Taper le code à la main marche aussi, sans cette vérification. Demande des surnoms plutôt que des noms complets. Le fichier de résultats se télécharge seulement si on le demande.

## Modifier

- `js/avatar/` : personnages, accessoires, gestuelle (`caractere.js`), identité (`catalogue.js`)
- `js/musique.js` et `js/son.js` : musiques, bruitages, voix
- `js/scene.js` : le chapiteau et les mouvements de groupe
- `js/partie.js` : règles et points, testés par `npm test`
- `outils/planche.html` et `outils/sons.html` : voir tous les avatars, écouter tous les sons
