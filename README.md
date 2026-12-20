# Paranoia : l'Ordinateur (système non officiel pour Foundry VTT)

**Nécessite le livre de base du jeu de rôle Paranoia.** Projet de fans, non affilié à Mongoose Publishing ni aux auteurs de Paranoia. Aucun contenu officiel n'est inclus : ni règles, ni termes de règles, ni scénarios, ni personnages, ni illustrations. Chaque MJ saisit ses contenus à partir de ses propres livres (réglage « Libellés du jeu », acteurs, objets, journaux).

## Installation

Dans Foundry VTT (v13 ou v14) : écran d'accueil > Systèmes de jeu > Installer un système > champ « URL du manifeste » :

`https://raw.githubusercontent.com/complexe-alpha/paranoia.ordinateur/main/system.json`

Puis créez un monde avec le système « Paranoia : l'Ordinateur (non officiel) ». Les noms des attributs et compétences sont neutres au départ : saisissez ceux de votre livre (Paramètres > Libellés du jeu) ou importez un PDF de prétirés que vous possédez (onglet Acteurs > Importer un PDF).

## Démarrer en 5 minutes

1. **Installer** : voir ci-dessus, puis créer un monde avec ce système et l'ouvrir en tant que MJ.
2. **Premier jet** : onglet Macros, macro **🎲 Jet du personnage**. Choisissez un attribut puis une compétence, ou demandez le jet à un joueur.
3. **Messages de l'Ordinateur** : macros **Bulletin**, **Corrections / Félicitations** et **Note privée**. Elles contiennent des textes d'exemple ; le crayon « Modifier la liste » permet de mettre les vôtres.
4. **Aide** : le bouton **Aide des macros** (haut de l'onglet Macros) explique chaque macro, sans la lancer.

### Vidéos et sons : à apporter soi-même

Le système ne contient que le bruit de la Désintégration. Les macros **Messages vidéo** et **Console de l'Ordinateur** lisent les fichiers d'un dossier de votre choix.

Pour y mettre des fichiers, sans quitter Foundry :
1. Ouvrez la macro, puis cliquez sur **Choisir…**.
2. Dans la fenêtre, cliquez sur **Data**, puis sur l'icône « créer un dossier » et nommez-le `mes-videos` (ou `mes-sons`).
3. Entrez dans ce dossier et utilisez **Upload** (flèche vers le haut) pour y envoyer vos fichiers `.mp4` ou `.webm` (ou `.mp3`, `.ogg` pour les sons). Une image du même nom (`souriez.webp` pour `souriez.mp4`) sert de vignette.
4. Validez : les vidéos apparaissent en vignettes.

**Dix vidéos d'exemple** (en français, avec voix) sont proposées à part : [extras/videos-exemples.zip](extras/videos-exemples.zip). Dézippez le fichier dans le dossier `Data` de Foundry (il crée `mes-videos`), puis choisissez ce dossier dans la macro. Elles sont facultatives.

**Trente-cinq répliques de l'Ordinateur** (voix française, courtes : accueil, alerte, amende, récompense, clone…) sont aussi proposées à part : [extras/sons-exemples.zip](extras/sons-exemples.zip). Même méthode : dézippez dans `Data` (il crée `mes-sons`), puis indiquez ce dossier dans la **Console de l'Ordinateur**. Facultatif aussi.

## Mode d'emploi des macros

Le guide des macros de l'Ordinateur (à quoi elles servent, comment les lancer, options, captures) : [docs/macros.md](docs/macros.md). Dans Foundry : bouton **Aide des macros** en haut de l'onglet Macros, ou compendium « À lire d'abord ». Attention, cliquer sur une macro la lance.

## Version 0.12.0

- Nouvelle macro **📨 Message au MJ**, pour les joueurs : un chuchotement au MJ seul (question, action secrète, rapport de trahison, confidence), signé automatiquement, avec option « urgent » (carillon chez le MJ). Elle est donnée d'office à tous les joueurs à sa création.

## Version 0.11.6

- Fiche du Clarificateur, onglet « Face cachée » : les champs « Plomb trahison » et « Plomb violence » sont maintenant des zones de texte qui s'agrandissent pour montrer tout le texte (redimensionnables). Il en va de même des autres zones de texte de la fiche (secrets, mission, objets). Aucune donnée n'est modifiée.

## Version 0.11.5

- Cartes du tchat : le badge d'accréditation (ROUGE, ULTRAVIOLET…) ne passe plus à la ligne ; le bandeau « Communiqué de l'Ordinateur » est plus lisible (texte blanc plus gros et gras sur rouge foncé, interlignage, trait de séparation).
- Fiches : les balises HTML (`<p>…</p>`) qui apparaissaient dans les champs secrets, la mission et les objets sont retirées à l'affichage.

## Version 0.11.4

- Demander un jet : choix de l'**objet** du Clarificateur (son niveau s'ajoute au NODE affiché dans la grille ; le nom de l'objet figure sur la carte envoyée au joueur).
- Le texte « Toute la table (…) » reprend le nom de la jauge choisi dans vos Libellés du jeu.

## Version 0.11.3

- Carte de jet : le bouton **Réserve −1 · retourner un dé** est de retour (rouge, bien visible) et fait ce qu'il dit : il ouvre le choix du dé à retourner et de qui paie. Cliquer sur un dé marche toujours.

## Version 0.11.2

- Carte de jet plus claire : dés plus grands, **réussites (5 ou 6) en vert**, rappel de la règle sous le total, phrase d'aide sur le retournement d'un dé.
- Carte de jet : les boutons +1 Réserve, +1 étoile et XP disparaissent ; le seul bouton, **Réserve −1 · retourner un dé**, ouvre le choix du dé et du payeur (cliquer sur un dé marche toujours). XP, Réserve et étoiles se donnent avec la macro Récompense / sanction.

## Version 0.11.0

- **🎲 Jet du personnage**, côté MJ : fenêtre **Demander un jet** (grille des attributs et compétences comme sur la fiche, difficulté, modificateur). Le joueur reçoit dans son tchat une carte privée avec un bouton **Lancer les dés** ; difficulté facultativement cachée, avec verdict secret envoyé au MJ ; la demande est marquée « Jet lancé » après le jet. Bouton **Lancer moi-même** pour le MJ. Côté joueur, la macro ouvre toujours sa fenêtre de jet.
- Résultat du jet demandé : **toute la table** (par défaut, chacun peut y dépenser de la Réserve) ou **secret** (joueur et MJ seulement).
- Demander un jet : choix de l'**objet** de l'équipement du Clarificateur (son niveau s'ajoute au NODE).
- `game.system.api.outils.demanderJet()` pour vos propres macros.
- Les jets de compétence sont toujours **publics** (sauf case « Jet discret » de la fenêtre du joueur), quel que soit le mode de jet de Foundry : chacun peut y dépenser de la Réserve.

## Version 0.10.4

- Tchat clair plus contrasté : titres des cartes en bandeau plein (rouge ; vert pour une félicitation, bleu pour un décor, noir et jaune pour une note privée), nom de l'expéditeur en rouge, cartes blanches cernées.

## Version 0.10.3

- Tchat **clair** par défaut en palette claire, comme le reste de l'interface (Complexe propre et hygiénique) ; le rouge et les couleurs des cartes ressortent. Réglage par ordinateur **Tchat : Clair / Sombre** pour retrouver le fond noir.

## Version 0.10.2

- Boutons de choix **carrés** (comme les cases à cocher), plus faciles à viser : toute l'étiquette est cliquable et le choix coché est surligné.
- Bulletin, Corrections / Félicitations : une ligne de la banque peut porter son enregistrement (`| son: dossier/fichier.mp3`), joué à la place de la voix du navigateur si le texte n'est pas modifié. Corrections / Félicitations lit le texte à voix haute par défaut, et l'annonce de la fiche qui suit reste muette quand l'Ordinateur vient de parler.
- `"banque"` du fichier perso : `"version"` pour remplacer les listes déjà enregistrées.

## Version 0.10.1

- 💥 Désintégration plus marquée : rayon laser vertical sur toute la hauteur qui balaie l'écran, la page rougit derrière lui, deux éclairs, nom en grand et titre qui clignote.

## Version 0.10.0 (désintégration, vidéos)

- **💥 Désintégration** : animation plein écran originale (rayon, éclairs, nom du Clarificateur et « CITOYEN DÉSINTÉGRÉ ») chez les destinataires pendant 4 secondes, bruit de laser original (`sounds/zap.ogg`), carte dans le tchat, puis fenêtre du clone suivant (facultative).
- **📺 Messages vidéo de l'Ordinateur** : vos vidéos .mp4 / .webm en plein écran chez les joueurs, avec leur son ; elles se ferment toutes seules à la fin (ou d'un clic, Échap, au plus tard 2 minutes). Dossier choisi une fois par monde (ou `"videos": { "dossier": "…" }` dans `reglages.json`), vignette = image de même nom. Aucune vidéo fournie.
- Les effets plein écran (`api.montrerEffet`, drapeau `effet`) acceptent maintenant une vidéo en plus d'une image.

## Version 0.9.0 (bulletins, débriefing, notes privées)

- Deux nouvelles macros : **📢 Bulletin de l'Ordinateur** (décrets, avis de recherche, alertes, bulletins du bonheur, rappels civiques) et **🎖️ Corrections / Félicitations** (débriefing : décor de la salle, correction ou félicitation avec son effet XP / Réserve / Étoiles appliqué à la fiche).
- **🔒 Note privée** refaite : une carte par Clarificateur, modèles (cercle, société secrète, rumeur, l'Ordinateur) avec les jokers `{X}` et `{Y}`, expéditeur au choix, carillon, et bouton **Cercle de surveillance** (chacun surprend le suivant, ordre tiré au hasard, récapitulatif pour le MJ).
- Choix du texte : ◀ ▶, menu, compteur « 3 / 4 », tirage au hasard qui évite les derniers joués. Voix : celle du Message de l'Ordinateur (voix du navigateur), chez chaque destinataire.
- Banque de textes courte, originale et neutre, que chaque MJ remplace par la sienne (bouton crayon > Modifier la liste ; un texte par ligne, effet après « | »). Les listes sont enregistrées dans le monde ; le fichier personnel `reglages.json` accepte aussi `"banque": { "bulletin.decret": ["…"], "correction": ["Texte | -10 xp"], … }` (listes : `bulletin.decret`, `bulletin.avis`, `bulletin.alerte`, `bulletin.bonheur`, `bulletin.rappel`, `decor`, `correction`, `felicitation`, `note.cercle`, `note.societe`, `note.rumeur`, `note.ordi`).
- Revue du code : les briques communes des fenêtres d'outils sont dans `outils-ui.mjs` (plus de copie), gains et pertes appliqués par une seule fonction pour Récompense et Corrections.

## Version 0.8.3 (aide des macros)

- Bouton **Aide des macros** en haut de l'onglet Macros et en tête du compendium des macros (avec l'avertissement « cliquer sur une macro la lance »), et nouvelle macro **❓ Aide des macros** : ils ouvrent le mode d'emploi sans lancer de macro.
- Guide de vos macros personnelles : `"guide": "guide.json"` dans `paranoia-ordinateur-perso/macros/index.json` (format `{ titre, pages: [{ nom, html }] }`) devient un journal du monde réservé au MJ, mis à jour quand le fichier change. Le bouton d'aide propose alors les deux guides.
- Macros installées : une macro dont Foundry a retiré le saut de ligne final est bien reconnue comme intacte (elle suit les mises à jour).

## Version 0.8.2 (nouvelle adresse du dépôt)

- Le dépôt a déménagé dans l'organisation GitHub `complexe-alpha` : adresses du manifeste, du téléchargement et des signalements mises à jour. L'ancienne adresse redirige vers la nouvelle, « Mettre à jour » suffit.

## Version 0.8.1 (mode d'emploi des macros)

- Guide des macros : [docs/macros.md](docs/macros.md) sur GitHub, et 10 nouvelles pages dans le journal du compendium « À lire d'abord » (une par macro, avec captures).
- Page « À lire d'abord » remise à jour (retournement des dés au lieu de l'ancien bouton Relancer).

## Version 0.8.0 (icônes des macros)

- Nouvelles icônes en couleur pour les macros du compendium (style clinique : tuile blanche, trait graphite, œil rouge, bande de couleur d'accréditation par famille). Dessins originaux, dans `images/macros/`.
- Les macros déjà copiées dans le monde et jamais modifiées à la main reçoivent la nouvelle icône à l'ouverture suivante (relancer le monde, pas F5).

## Version 0.7.9 (revue du code)

- Petits outils communs (traduction, échappement, lecture de formulaire, empreinte) regroupés dans `commun.mjs` au lieu d'être recopiés dans chaque fichier.
- Imports, variables et clés de traduction inutilisés retirés ; règles CSS en double fusionnées.
- Revue automatique avant chaque version : `sources/revue.sh` (lint, JSON, traductions, code mort, tests, neutralité) — hors dépôt.

## Version 0.7.8

- Voix du « Message de l'Ordinateur » : le nom de voix accepte une liste de préférences (« Eloise, Denise ») ; la première trouvée sur l'ordinateur est utilisée.

## Version 0.7.7

- Cases à cocher et boutons radio lisibles partout (fiches, fenêtres, réglages) : blancs quand ils ne sont pas cochés, rouges avec une coche blanche quand ils le sont.

## Version 0.7.6

- Macros personnelles retirées : leur sous-dossier, devenu vide, est supprimé aussi.

## Version 0.7.5

- Correctif : en 0.7.4, l'enregistrement du menu « Voix de l'Ordinateur » échouait au démarrage et les macros du système ne trouvaient plus leurs outils. L'API est maintenant posée en premier.
- Notifications de Foundry lisibles (fond sombre, texte blanc, police plus grande, bord coloré selon le type).
- Effets plein écran : un message du tchat portant `flags["paranoia-ordinateur"].effet = { src, duree }` affiche l'image (SVG animé, etc.) au-dessus de toute l'interface chez chaque destinataire ; clic ou Échap pour couper. API : `game.system.api.montrerEffet({ src, duree })`.

## Version 0.7.4

- « Message de l'Ordinateur » : l'Ordinateur lit le texte tapé à voix haute, chez toute la table ou seulement chez les joueurs cochés (et le MJ), après un carillon (option). Voix de synthèse du navigateur ; choix de la voix, vitesse et hauteur dans Paramètres du système > « Voix de l'Ordinateur ». Chaque participant peut couper la voix chez lui.
- Boutons d'en-tête de toutes les fenêtres : plus de pavés gris.

## Version 0.7.3

- Macros personnelles : une liste `"retirees": ["cle", …]` dans `paranoia-ordinateur-perso/macros/index.json` supprime ces macros du monde à l'ouverture, une seule fois ; elles ne sont plus jamais recréées.

## Version 0.7.2

- Boutons d'en-tête des fenêtres (fermer, menu…) : ils gardent la police Font Awesome de Foundry (les icônes s'affichent de nouveau) et restent blancs sur le bandeau rouge.
- Couleurs identiques que Foundry soit en schéma clair ou sombre (variables AppV2 `theme-light` / `theme-dark` reprises dans nos fenêtres).

## Version 0.7.1

- Un ancien thème d'interface sombre laissé actif par un autre module (classe dv-theme) est écarté quand le thème du système est allumé.

## Version 0.7.0 (interface claire)

- Avec la palette claire, toute l'interface passe en gris-bleu clair et froid (barre latérale, joueurs, barre de macros, fenêtres à bandeau rouge). Le tchat reste sombre, cartes du système comprises.
- Le thème « Complexe Alpha » est réactivé une fois s'il avait été coupé.

## Version 0.6.0 (import de PDF)

- Bouton « Importer un PDF » dans l'onglet Acteurs (MJ) et macro du compendium : choisissez un PDF que vous possédez, contenant des feuilles de Clarificateur prétirés. Le fichier est lu sur votre ordinateur (pdf.js, licence Apache 2.0, dans lib/pdfjs), rien n'est envoyé.
- Le système ne contient aucun texte du livre : il reconnaît les titres de la feuille par empreinte, et tout ce qu'il importe (noms, compétences, groupe de service, plombs, XP, réserve, équipement attribué, face cachée, notes) est lu dans votre PDF.
- Option : reprendre dans les Libellés du jeu les noms d'attributs et de compétences lus dans le PDF (seulement ceux encore neutres). Les fiches du même nom peuvent être mises à jour.

## Version 0.5.0 (couleurs)

- Palette claire « clinique » (blanc froid, gris-bleu, rouge de l'Ordinateur), désormais par défaut, pour les fiches, les cartes et toute l'interface. Le sombre reste disponible (réglage Couleurs).
- La fiche de Clarificateur prend la couleur de son accréditation (barre de titre, cadre, en-tête, jauges, onglets, attributs).

## Version 0.4.0 (macros de l'Ordinateur)

- Compendium « Macros de l'Ordinateur » : Message de l'Ordinateur, Récompense / sanction, Clone suivant, Rapport rapide, Note privée (autodestruction), Console de l'Ordinateur, Jet du personnage. Toutes passent par les règles du système (`game.system.api.outils`).
- À l'ouverture du monde, le MJ reçoit ces macros dans le dossier « Macros de l'Ordinateur », sans rien importer.
- Dossier personnel facultatif : `Data/paranoia-ordinateur-perso/macros/index.json` (`{ "dossier": "Mes macros", "macros": [{ "cle", "nom", "img", "fichier", "dossier" }] }`) et les fichiers `.js` à côté. Ces macros privées sont rangées dans leur propre dossier (sous-dossiers possibles).
- Une macro supprimée n'est jamais recréée, une macro modifiée à la main n'est jamais écrasée, une macro intacte suit les mises à jour. Réglage « Installer les macros automatiquement » pour tout couper.

## Version 0.3.3
- Cartes de jet : cliquer sur un dé le retourne (réussite ↔ échec) contre 1 point de réserve. N'importe quel joueur, sur n'importe quel jet, autant de fois qu'il a de points ; le dé de l'Ordinateur aussi (son attention reste). Le MJ connecté applique ; l'historique s'affiche sur la carte. Remplace le bouton Relancer.

## Version 0.3.2
- Jet en deux clics comme sur la feuille : clic sur un Attribut (il s'allume), puis sur n'importe quelle Compétence ; la fenêtre ne demande plus que la Difficulté. Re-clic sur l'Attribut : jet d'Attribut seul. Pendant le choix, la colonne NODE se calcule avec l'Attribut choisi.
- Attributs calculés automatiquement : nombre de Compétences strictement positives de leur colonne.

## Version 0.3.1
- Réglages personnels automatiques : un fichier `Data/paranoia-ordinateur-perso/reglages.json` (hors du système) contenant `{ "libelles": {…}, "sons": {…} }` est appliqué tout seul, au chargement par le MJ, à chaque monde qui n'a pas encore ses propres libellés ou sons. Rien n'est jamais écrasé.

## Version 0.3.0
- Sons du jeu (Paramètres > Paranoia : l'Ordinateur) : un ou plusieurs fichiers audio par événement (l'Ordinateur vous a vu, étoile, dossier clos, réserve à zéro ou dépensée, XP, amende, promotion, rétrogradation, clone, plus de clone), tirés au hasard et joués chez toute la table ; import/export JSON. Aucun son fourni à part le carillon.
- Console de l'Ordinateur (MJ, Ctrl+Maj+O) : pupitre qui diffuse à toute la table les sons d'un dossier ; les sous-dossiers deviennent des onglets.
- API : `game.system.api.ouvrirConsole()`, `game.system.api.jouer(chemin)`.

## Version 0.2.1
- Les bulles d'aide des boutons des cartes reprennent le libellé de la jauge (par exemple celui que vous avez saisi dans Libellés du jeu).

## Version 0.2.0 (lot 2)
- Classe d'acteur maison : Réserve (gagner, dépenser), étoiles (la 5e clôt le dossier du clone), XP (crédit et amende), accréditation (promotion, rétrogradation) et clone suivant sont codés une seule fois ; la fiche, les cartes de tchat, les barres de jeton et les macros passent par elle.
- Étoiles, accréditation, XP et nombre de clones : réservés au MJ (réglage pour l'ouvrir aux joueurs).
- Cartes de jet : Réserve actuelle, boutons Relancer (−1, une fois), Dépenser 1 ; boutons MJ +1 Réserve, +1 étoile, XP.
- Annonces de l'Ordinateur dans le tchat à chaque changement (réglage : tous, MJ et joueur concerné, aucune).
- Bouton Clone suivant (numéro, nom « …-n », Santé et Réserve remises au maximum, étoiles au choix du MJ).
- Onglet Dossier : journal de surveillance (40 derniers événements).
- Migrations : numéro de schéma du monde ; les fiches 0.1 sont converties au premier chargement par le MJ.
- Couleurs des fiches et cartes : automatique, sombre (terminal) ou clair (formulaire administratif), lisibles dans les deux schémas de Foundry.
- Macros : `game.system.api` (ouvrirJet, dialogueXP, dialogueClone, dialogueAccreditation, migrerMonde…) et méthodes de l'acteur : `actor.depenserAplomb(1)`, `actor.gagnerAplomb(1)`, `actor.ajouterEtoile(1)`, `actor.crediterXP(50, { raison })`, `actor.promouvoir()`, `actor.retrograder()`, `actor.passerAuCloneSuivant()`.

## Version 0.1.1
- Thème lisible quel que soit le schéma de couleurs de Foundry (clair ou sombre) : libellés, aides, boutons, onglets, barre latérale, menus et champs restent clairs sur fond sombre.

## Version 0.1.0 (lot 1)
- Type d'acteur Clarificateur, type d'objet Équipement (noms de champs compatibles avec le système « paranoia » d'OtherwiseJunk, pour une conversion future).
- Fiche « terminal du Complexe Alpha » : jauges cliquables, clone n°, accréditation colorée, onglets Compétences / Équipement / Mission / Face cachée.
- Jet de compétence : NODE automatique, dé de l'Ordinateur, seuil d'attention selon les étoiles (6, 5-6, 4-6, 3-6, 2-6), carte de tchat, carillon.
- Libellés de jeu modifiables, importables et exportables en JSON (neutres par défaut).
- Thème global « Complexe Alpha » (réglage client) et bandeau d'état.

Foundry v13 minimum, vérifié pour v14. Code sous licence MIT, polices sous SIL OFL.
