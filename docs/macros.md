# Les macros de l'Ordinateur

Guide des 13 macros de jeu livrées avec le système **Paranoia : l'Ordinateur (non officiel)** pour Foundry VTT (v13 et v14). Il s'adresse aux MJ et aux testeurs qui installent le système.

> Les captures viennent d'une maquette du système (vraies fenêtres et vraies cartes, autour d'une interface Foundry simplifiée). Les noms d'attributs et de compétences y sont neutres (« Attribut 1 », « Compétence 4.2 ») : chez vous, ce sont ceux que vous avez saisis dans les **Libellés du jeu**.

![Le dossier « Macros de l'Ordinateur » et la barre de macros](../images/aide/macro-dossier.webp)

## Lire l'aide sans lancer de macro

**Attention :** dans l'onglet Macros comme dans le compendium, **cliquer sur une macro la lance**. Pour lire ce que fait chacune, utilisez plutôt :

- le bouton **Aide des macros**, en haut de l'onglet Macros et en tête du compendium « Macros de l'Ordinateur » ;
- la macro **❓ Aide des macros** (elle ne fait qu'ouvrir ce guide) ;
- ou le compendium **« Paranoia : l'Ordinateur · À lire d'abord »**, page « Les macros de l'Ordinateur ».

Si vous avez un guide personnel (voir la dernière section), le bouton vous propose de choisir entre ce guide-ci et le vôtre.

## Où trouver les macros

- **À l'ouverture du monde**, le MJ reçoit tout seul le dossier **« Macros de l'Ordinateur »** dans l'onglet Macros (barre latérale). Rien à importer.
- Elles sont aussi dans le compendium **« Paranoia : l'Ordinateur · Macros de l'Ordinateur »**.
- Pour les lancer : glissez-les dans la barre de macros (en bas de l'écran), puis cliquez dessus ou appuyez sur le chiffre de la case.

Ce que fait l'installation automatique :

- une macro **supprimée** n'est jamais recréée (pour la récupérer, glissez-la depuis le compendium) ;
- une macro **modifiée à la main** n'est jamais écrasée ;
- une macro **intacte** suit les mises à jour du système.

Le réglage **Paramètres du jeu > Configurer les paramètres > Paranoia : l'Ordinateur > « Installer les macros automatiquement »** coupe tout cela.

### Donner une macro à un joueur

Les macros installées sont visibles du MJ seul. Quatre d'entre elles servent aussi aux joueurs : **Message au MJ**, **Jet du personnage**, **Clone suivant** et **Note privée**. **Message au MJ** est donnée d'office à tous les joueurs à sa création. Pour donner une des autres :

1. Onglet Macros, clic droit sur la macro > **Configurer les droits** > donnez au joueur (ou à « Tous les joueurs ») le niveau **Observateur**.
2. Vérifiez dans **Paramètres du jeu > Configurer les permissions** que les joueurs ont le droit **« Utiliser les macros de script »**.
3. Le joueur glisse la macro dans sa propre barre.

Les autres sont réservées au MJ : lancées par un joueur, elles affichent « Réservé au MJ. » et ne font rien.

## Tableau récapitulatif

| Macro | Pour qui | Ce qu'elle fait |
|---|---|---|
| 🔔 Message de l'Ordinateur | MJ | Communiqué de l'Ordinateur dans le tchat, lu à voix haute, pour toute la table ou quelques joueurs |
| 📢 Bulletin de l'Ordinateur | MJ | Décret, avis de recherche, alerte… choisi dans une liste ou tiré au hasard, lu à voix haute |
| ⚖️ Récompense / sanction | MJ | XP, Réserve, étoiles et Santé de plusieurs Clarificateurs d'un coup, avec un motif |
| 🎖️ Corrections / Félicitations | MJ | Débriefing : décor de la salle, correction ou félicitation pour un Clarificateur, avec son effet sur la fiche |
| 💥 Désintégration | MJ | Animation plein écran « citoyen désintégré » avec bruit de laser, puis clone suivant |
| ☠️ Clone suivant | MJ et joueurs | Active le clone suivant d'un Clarificateur |
| 📊 Rapport rapide | MJ | Carte récapitulative des Clarificateurs (étoiles, Réserve, Santé, XP, clones) |
| 📨 Message au MJ | Joueurs (et MJ) | Le joueur chuchote un message au MJ seul : question, action secrète, rapport de trahison, confidence |
| 🔒 Note privée | MJ et joueurs | Message secret à certains Clarificateurs (modèles, cercle de surveillance), avec autodestruction |
| 📺 Messages vidéo de l'Ordinateur | MJ | Joue une de vos vidéos en plein écran chez les joueurs, puis la referme toute seule |
| 🎛️ Console de l'Ordinateur | MJ | Pupitre qui diffuse vos sons à toute la table |
| 🎲 Jet du personnage | MJ et joueurs | Le MJ demande un jet à un joueur (carte avec bouton « Lancer les dés ») ; le joueur ouvre sa fenêtre de jet |
| 📄 Importer des prétirés (PDF) | MJ | Crée les fiches de Clarificateurs à partir d'un PDF que vous possédez |
| ❓ Aide des macros | MJ et joueurs | Ouvre ce mode d'emploi |

Dans ce guide, « Réserve », « Santé », « Étoiles » et « XP » sont les noms neutres des jauges de la fiche. Ils changent si vous les renommez dans les Libellés du jeu.

## 🔔 Message de l'Ordinateur

**À quoi elle sert :** faire parler l'Ordinateur. Le texte apparaît dans le tchat sous la signature « L'Ordinateur », dans un cadre « Communiqué de l'Ordinateur », et peut être lu à voix haute chez chaque destinataire.

**Pour qui :** MJ.

![Fenêtre Message de l'Ordinateur et communiqué publié](../images/aide/macro-message.webp)

**Options de la fenêtre :**

- **Texte** : ce que dit l'Ordinateur. Les retours à la ligne sont gardés. Texte vide = rien n'est envoyé.
- **Pour qui** : *Toute la table*, ou *Seulement les joueurs cochés* (message privé ; le MJ le reçoit toujours aussi). Il faut cocher au moins un joueur.
- **L'Ordinateur lit le message à voix haute** : voix de synthèse du navigateur de chaque destinataire.
- **Carillon avant le message** : le carillon du système retentit avant la lecture.
- **Message d'alerte (cadre rouge)** : même communiqué, encadré de rouge, pour les annonces graves.

**Exemple :** « Citoyens, le briefing commence dans cinq minutes. Le retard est une forme de trahison. » pour toute la table, avec voix et carillon.

**Bon à savoir :**

- La voix se règle dans **Paramètres > Paranoia : l'Ordinateur > Voix de l'Ordinateur** (voix, vitesse, hauteur, bouton d'essai). Le champ voix accepte une liste de préférences (« Eloise, Denise ») : la première voix trouvée sur l'ordinateur du joueur est utilisée. Dans Edge, les voix « Natural » sont les plus réussies.
- La voix peut donc varier d'un ordinateur à l'autre. Chaque participant peut la couper chez lui avec le réglage **« Entendre la voix de l'Ordinateur »**.

## 📢 Bulletin de l'Ordinateur

**À quoi elle sert :** ponctuer la partie de communiqués officiels : décrets absurdes, avis de recherche, alertes, bulletins du bonheur, rappels civiques. Le texte est choisi dans une liste (ou tiré au hasard), modifiable avant l'envoi, et peut être lu à voix haute.

**Pour qui :** MJ.

![Fenêtre Bulletin de l'Ordinateur et bulletin publié](../images/aide/macro-bulletin.webp)

**Options de la fenêtre :**

- **Genre** : un des cinq genres, ou *Tous les genres* (le menu montre alors tous les textes à la suite).
- **Texte n°** : ◀ et ▶ passent au texte précédent ou suivant, le menu montre le début de chaque texte, le compteur dit où vous en êtes (« 3 / 4 »). **Au hasard** tire un texte en évitant les derniers joués. Le bouton crayon ouvre la liste pour la modifier (voir *Vos propres textes* plus bas).
- **Titre de la carte** et **Texte** : pré-remplis, modifiables avant l'envoi.
- **Pour qui** : *Toute la table*, ou *Moi seul* pour relire la carte (et l'écouter) avant de la jouer.
- **Voix** : lu à voix haute, carillon seulement, ou silencieux. C'est la même voix que le Message de l'Ordinateur.

**Bon à savoir :** une alerte s'affiche dans un cadre rouge. Le système livre 4 textes par genre, originaux et volontairement neutres : remplacez-les par les vôtres.

## ⚖️ Récompense / sanction

**À quoi elle sert :** distribuer des points (ou en retirer) à un ou plusieurs Clarificateurs en une fois, avec un motif. Chaque Clarificateur reçoit une seule carte d'annonce qui résume tous ses changements.

**Pour qui :** MJ.

![Fenêtre Récompense / sanction et annonce dans le tchat](../images/aide/macro-recompense.webp)

**Comment la lancer :** sélectionnez d'abord les jetons concernés sur la scène (ils sont cochés d'office), ou cochez les Clarificateurs dans la fenêtre.

**Options de la fenêtre :**

- **XP**, **Réserve**, **Étoiles**, **Santé** : un nombre positif est un gain, un négatif une perte. Les petits boutons (−50, +10, +1…) ajoutent leur valeur au champ. 0 = pas de changement.
- **Santé** : −1 = une blessure de plus.
- **Étoiles** : la 5e étoile clôt le dossier du clone ; la carte propose alors le bouton *Clone suivant*.
- **Motif** : affiché sur la carte du tchat et noté dans l'onglet Dossier de la fiche.

**Exemple :** +50 XP et +1 étoile pour « Zèle exemplaire, mais question non autorisée ».

**Bon à savoir :** le système garde les valeurs dans leurs bornes (XP jamais négatifs, Réserve plafonnée à son maximum, étoiles de 0 à 5). Les mêmes boutons existent sur les cartes de jet et sur la fiche.

## 🎖️ Corrections / Félicitations

**À quoi elle sert :** animer le débriefing de fin de mission. Elle tire un **décor** pour la salle de débriefing, une **correction** (une sanction) ou une **félicitation** (une rare récompense) pour un Clarificateur, et peut appliquer tout de suite son effet à la fiche.

**Pour qui :** MJ.

![Fenêtre Corrections / Félicitations et félicitation annoncée](../images/aide/macro-corrections.webp)

**Options de la fenêtre :**

- **Tirer** : *Décor*, *Correction* ou *Félicitation*.
- **Clarificateur** (correction et félicitation) : celui du jeton sélectionné est choisi d'office.
- **Texte n°** : même navigation que le Bulletin (◀ ▶, menu, compteur, *Au hasard*, crayon pour modifier la liste).
- **Effet sur la fiche** : XP, Réserve et Étoiles, pré-remplis par le texte choisi et modifiables. *L'appliquer à la fiche* les applique après l'annonce, avec les mêmes règles que Récompense / sanction (bornes, 5e étoile, note dans le Dossier).
- **Pour qui** : *Toute la table*, *En privé à ses joueurs (et au MJ)*, ou *Moi seul* (aperçu : rien n'est appliqué à la fiche).
- **Voix** : silencieux par défaut ; lu à voix haute, la voix annonce « Félicitations : nom du clone » avant le texte.

**Bon à savoir :** si personne ne possède la fiche, la carte privée n'est visible que du MJ, et une notification le signale.

## 💥 Désintégration

**À quoi elle sert :** marquer le coup quand l'Ordinateur élimine un Clarificateur : une animation plein écran (un rayon laser rouge balaie tout l'écran, qui rougit derrière lui, puis le nom du Clarificateur et « CITOYEN DÉSINTÉGRÉ » clignotent) s'affiche chez les destinataires pendant quatre secondes, avec un bruit de laser, et une carte reste dans le tchat.

**Pour qui :** MJ seul.

![Fenêtre Désintégration et animation plein écran](../images/aide/macro-desintegration.webp)

**Options de la fenêtre :**

- **Clarificateur** : celui qui est désintégré (le jeton sélectionné est proposé d'abord).
- **Motif** : facultatif, écrit sous le nom sur la carte.
- **Pour** : toute la table, ou vous seul pour un essai.
- **Bruit de laser chez les destinataires** (coché d'office).
- **Ensuite, ouvrir la fenêtre du clone suivant** (coché d'office) : une fois l'animation passée, la fenêtre de ☠️ Clone suivant s'ouvre pour ce Clarificateur. Vous pouvez encore l'annuler.

**Bon à savoir :** l'animation se ferme d'un clic ou avec Échap. La macro ne touche pas à la fiche : seul le clone suivant, si vous le validez, la change.

## ☠️ Clone suivant

**À quoi elle sert :** quand un Clarificateur meurt, activer son clone suivant : numéro de clone +1, jauges remises à neuf, nom mis à jour, carte « Clone n° X activé » dans le tchat.

**Pour qui :** MJ et joueurs (un joueur ne peut le faire que pour son propre Clarificateur).

![Fenêtre Clone suivant et annonce du nouveau clone](../images/aide/macro-clone.webp)

**Comment la lancer :**

- avec un ou plusieurs jetons sélectionnés : la fenêtre s'ouvre pour chacun ;
- sans sélection, le MJ choisit les Clarificateurs dans une liste ;
- sans sélection, un joueur agit sur son personnage (celui qui lui est attribué dans la configuration du joueur).

**Options de la fenêtre :**

- **Remettre Santé au maximum** et **Remettre Réserve au maximum** (cochées d'office).
- **Mettre à jour le numéro à la fin du nom** : « …-2 » devient « …-3 ».
- **Étoiles** (MJ seul) : les garder, ou les remettre à une valeur de 0 à 4.
- **Motif** : la cause du décès, facultative, notée sur la carte et dans le Dossier.

**Bon à savoir :** quand tous les clones du dossier sont utilisés, la macro le signale et ne fait rien. Le nombre de clones se règle sur la fiche. Le même bouton existe sur la fiche et sur la carte d'un Clarificateur qui vient de recevoir sa 5e étoile.

## 📊 Rapport rapide

**À quoi elle sert :** faire le point en un coup d'œil. Une carte par Clarificateur montre son accréditation, ses étoiles et ce que regarde l'Ordinateur, sa Réserve, sa Santé, ses XP et ses clones.

**Pour qui :** MJ.

![Fenêtre Rapport rapide et carte du rapport](../images/aide/macro-rapport.webp)

**Options de la fenêtre :**

- **Clarificateurs** : les jetons sélectionnés sont cochés ; sans sélection, tous le sont.
- **Pour qui** :
  - *Moi seul* : le rapport n'est visible que du MJ (pratique en pleine partie) ;
  - *Toute la table* : une seule carte publique ;
  - *Chacun sa carte, en privé* : chaque joueur reçoit seulement la carte de son Clarificateur (le MJ les voit toutes).

**Bon à savoir :** un Clarificateur à 5 étoiles est marqué comme prédécédé sur le rapport.

## 📨 Message au MJ

**À quoi elle sert :** permettre à un joueur d'écrire au MJ **en secret**, sans que les autres joueurs voient quoi que ce soit : une question, une action secrète, un rapport de trahison, une confidence.

**Pour qui :** joueurs (le MJ peut l'essayer).

**Options de la fenêtre :**

- **Objet** : *Une question pour le MJ*, *Une action secrète*, *Un rapport de trahison*, *Une confidence* ou *Autre chose*. L'objet s'affiche sur la carte.
- **Message** : le texte à envoyer.
- **Urgent** : fait sonner le carillon chez le MJ (et chez vous, en confirmation).
- La carte est **signée** automatiquement : nom du joueur, et son Clarificateur (jeton sélectionné, sinon personnage du joueur).

**Bon à savoir :** c'est un chuchotement du tchat, visible seulement du MJ et de l'expéditeur. Si le MJ n'est pas connecté, il le verra à son retour. La macro est donnée à tous les joueurs à sa création ; chaque joueur la glisse ensuite dans sa barre de macros. Il faut que les joueurs aient le droit « Utiliser les macros de script » (Paramètres du jeu > Configurer les permissions).

## 🔒 Note privée

**À quoi elle sert :** envoyer un message secret à un ou plusieurs Clarificateurs, qui peut s'effacer tout seul. Idéal pour les objectifs secrets, les rumeurs, les messages de société secrète et la méfiance entre coéquipiers.

**Pour qui :** MJ et joueurs.

![Fenêtre Note privée, note reçue et récapitulatif du cercle](../images/aide/macro-note.webp)

**Options de la fenêtre :**

- **Destinataires** : cochez les Clarificateurs (les jetons sélectionnés sont cochés d'office). Chacun reçoit **sa propre carte**, visible par ses joueurs, le MJ et l'expéditeur. Entre parenthèses : le joueur qui possède la fiche, ou *sans joueur*.
- **Modèle** : *Texte libre*, *Cercle : tu as surpris {X}*, *Ta société secrète te contacte*, *Rumeur : {Y} a parlé de toi*, *L'Ordinateur te parle à toi seul*. Choisir un modèle remplit le message ; **Autre** propose une autre formulation ; le crayon (MJ) modifie la liste du modèle.
- **De la part de** : *Expéditeur inconnu*, *Ta société secrète* (le nom écrit dans la case Société secrète de la Face cachée de la fiche, sinon « Ta société secrète »), *L'Ordinateur*, *Autre* (nom à taper à côté) ou *Moi*.
- **Message** : modifiable. **{X}** devient le Clarificateur suivant parmi les destinataires cochés (le dernier renvoie au premier), **{Y}** un autre Clarificateur au hasard.
- **Carillon chez le destinataire** et **Autodestruction** : *Jamais*, ou après 30 s, 60 s (par défaut), 120 s ou 300 s.
- **Cercle de surveillance** (bouton, MJ) : chaque Clarificateur coché (sinon tous ceux qui ont un joueur) reçoit une note anonyme lui disant qu'il a surpris le suivant à le surveiller. L'ordre est tiré au hasard ; vous recevez seul le récapitulatif « A → B → C → A ».

**Bon à savoir :** si la page est rechargée pendant le compte à rebours, le MJ efface les notes expirées à la reconnexion suivante. Une note entre joueurs reste lisible par le MJ : l'Ordinateur voit tout.

## Vos propres textes (Bulletin, Corrections, Note privée)

Le crayon à côté de chaque liste ouvre la fenêtre **Modifier la liste** :

- **un texte par ligne** ; les lignes vides sont ignorées ;
- corrections et félicitations : l'effet se met après une barre verticale, par exemple `Amende pour bavardage. | -10 xp, +1 étoile` (mots reconnus : *xp*, *réserve*, *étoile*, et les noms de vos Libellés du jeu) ;
- notes : `{X}` et `{Y}` comme ci-dessus ;
- bulletins, corrections, félicitations : un **enregistrement** à vous peut remplacer la voix du navigateur, après une autre barre : `Amende pour bavardage. | -10 xp | son: mes-sons/amende.mp3` (chemin dans Data). Il est joué quand la voix est sur « L'Ordinateur le lit à voix haute » et que le texte n'a pas été modifié ; l'annonce de la fiche reste alors muette, pour ne pas entendre deux voix ;
- **Enregistrer** : votre liste remplace celle du système, dans ce monde seulement ; **Textes d'origine** remet celle du système.

Pour retrouver vos listes dans tous vos mondes, ajoutez-les au fichier personnel `Data/paranoia-ordinateur-perso/reglages.json` sous la clé `"banque"` (voir le README) : elles sont reprises à l'ouverture de tout monde qui n'a pas encore ses propres listes. Avec `"version": 2` (puis 3…) dans `"banque"`, une nouvelle version du fichier remplace aussi les listes déjà enregistrées.

## 📺 Messages vidéo de l'Ordinateur

**À quoi elle sert :** projeter vos propres courtes vidéos (annonce, alerte, propagande…) en plein écran chez les joueurs, avec leur son. La vidéo se ferme toute seule à la fin.

**Pour qui :** MJ seul.

![Fenêtre Messages vidéo de l'Ordinateur](../images/aide/macro-videos.webp)

**La première fois :** cliquez sur **Choisir…** et indiquez le dossier (dans Data) où sont rangées vos vidéos .mp4 ou .webm. Le choix est gardé pour ce monde. Pour une vignette, déposez à côté une image de même nom (souriez.webp pour souriez.mp4) ; sinon, le nom du fichier s'affiche.

**Ensuite :**

- **Texte de la carte du tchat** : facultatif, pour ceux qui n'ont pas le son.
- **Pour** : toute la table, ou vous seul pour un essai.
- Un clic sur une vignette lance la vidéo. La fenêtre reste ouverte pour la suivante ; **Fermer** la referme.

**Bon à savoir :** la vidéo se ferme à la fin, d'un clic ou avec Échap, et au plus tard après deux minutes. Son volume suit celui des Sons du jeu. Le système ne fournit aucune vidéo : ce sont les vôtres.

## 🎛️ Console de l'Ordinateur

**À quoi elle sert :** un pupitre de sons pour le MJ. Il affiche les fichiers audio d'un dossier de votre choix et les diffuse à toute la table d'un clic : répliques de l'Ordinateur, annonces, bruitages.

**Pour qui :** MJ.

![La Console de l'Ordinateur](../images/aide/macro-console.webp)

**Comment la lancer :** la macro, le raccourci **Ctrl+Maj+O**, ou **Paramètres > Paranoia : l'Ordinateur > Console de l'Ordinateur**.

**Dans la console :**

- **Bouton dossier** : choisissez un dossier de vos données Foundry qui contient des fichiers audio (mp3, ogg, wav, flac, webm, m4a, opus). Chaque **sous-dossier** devient un onglet.
- **Clic sur un son** : diffusé à toute la table.
- **Casque** : écouté chez vous seul, pour vérifier avant de diffuser.
- **Flèches** : relire le dossier après y avoir ajouté des fichiers.

**Bon à savoir :** le système ne fournit aucun son à part le carillon : enregistrez ou choisissez les vôtres. Le dossier choisi est gardé pour le monde ; on peut aussi le changer dans **Sons du jeu**, où l'on relie des sons aux événements (étoile gagnée, XP, clone…).

## 🎲 Jet du personnage

**À quoi elle sert :** pour un joueur, ouvrir la fenêtre de jet de son Clarificateur sans ouvrir sa fiche. Pour le MJ, **demander un jet** à un joueur : il reçoit dans son tchat une carte avec un seul bouton, « Lancer les dés ».

**Pour qui :** MJ et joueurs (le MJ obtient la fenêtre « Demander un jet », le joueur la fenêtre de jet).

### Le MJ demande un jet

![Fenêtre Demander un jet, carte reçue par le joueur et verdict secret](../images/aide/macro-demande.webp)

1. Choisissez le **Clarificateur** (le jeton sélectionné est proposé d'abord).
2. Cliquez sur une **compétence** dans la grille, présentée comme l'onglet Compétences de la fiche (le NODE de chaque compétence est affiché). Comme sur la fiche : un clic sur un **Attribut** l'arme, la compétence cliquée ensuite l'utilise ; un re-clic sur l'Attribut = jet sur l'Attribut seul.
3. Choisissez si besoin l'**Objet** de son équipement (un pistolet laser, par exemple) : son niveau s'ajoute au NODE, affiché en direct dans la grille. Réglez la **Difficulté** (*?* si aucune), le **Modificateur**, et choisissez **Qui voit le résultat** : *toute la table* (par défaut) ou *secret* (le joueur et le MJ seulement), et cochez si besoin **Montrer la difficulté au joueur**.
4. **Demander au joueur** : une carte privée (au joueur et au MJ) apparaît dans son tchat, avec le bouton **Lancer les dés**. Le joueur n'a rien d'autre à faire : un clic, les dés partent, la carte de résultat s'affiche et la demande est marquée « Jet lancé ». **Lancer moi-même** lance le jet tout de suite à sa place.

**Résultat public (par défaut) :** la carte du jet est vue de toute la table, et chaque joueur peut y retourner un dé contre 1 point de Réserve. En mode secret, seuls le joueur et le MJ la voient (donc eux seuls peuvent y dépenser de la Réserve). **Difficulté non montrée :** la carte n'annonce aucun verdict ; le MJ reçoit en privé un **Verdict secret** (réussi ou échec, calculé avant tout dé retourné par la Réserve).

### Le joueur lance un jet lui-même

**Comment la lancer :** sélectionnez le jeton du Clarificateur, ou laissez la macro prendre le personnage attribué au joueur. Sinon : « Sélectionnez le jeton d'un Clarificateur. »

![Fenêtre de jet](../images/aide/macro-jet.webp)

![Carte de résultat : dés verts = réussites, dé rouge = dé de l'Ordinateur, un dé retourné](../images/aide/macro-jet-carte.webp)

**Options de la fenêtre :**

- **Changer d'Attribut ou de Compétence** : la macro ouvre la fenêtre sur le premier attribut ; dépliez cette partie pour choisir l'attribut et la compétence.
- **Objet utilisé** : un objet de l'équipement ajoute son niveau.
- **Modificateur** (−10 à +10) et **Saut d'initiative**.
- **Difficulté** : *?* si elle n'est pas annoncée, sinon 1 à 5 ; la carte dit alors « Réussi » ou « Échec ».
- **Jet discret** : visible du lanceur et du MJ seulement.
- L'encadré du bas montre le **NODE** calculé (attribut + compétence + objet + modificateur − blessures − saut d'initiative), le nombre de dés lancés et la valeur à partir de laquelle le dé de l'Ordinateur vous remarque (selon les étoiles).

**Sur la carte de résultat :**

- le dé de l'Ordinateur est encadré en rouge ; s'il atteint le seuil, la carte affiche « L'Ordinateur vous a vu » ;
- **cliquer sur un dé** le retourne (réussite ↔ échec) contre 1 point de Réserve, choisi par celui qui paie (un MJ doit être connecté) ;
- les dés de 5 ou 6 sont en **vert** (réussites) ; les autres sont des échecs ; le grand nombre sous les dés est le total de réussites ;
- **un seul bouton** sur la carte, **Réserve −1 · retourner un dé** : il ouvre une fenêtre où l'on choisit le dé et qui paie. Cliquer directement sur un dé fait la même chose. La Réserve ne se dépense que de cette façon ; le MJ donne XP, Réserve et étoiles avec la macro ⚖️ Récompense / sanction.

**Bon à savoir :** sur la fiche, le jet se lance en deux clics : un clic sur un Attribut, puis sur n'importe quelle Compétence. Les macros que vous écrivez peuvent présélectionner un choix : `game.system.api.ouvrirJet(actor, { attribut: "violence", competence: "guns" })`.

## 📄 Importer des prétirés (PDF)

**À quoi elle sert :** créer les fiches de Clarificateurs prétirés à partir d'un PDF que vous possédez (livre ou supplément contenant des feuilles de personnage remplies).

**Pour qui :** MJ.

![Fenêtre d'import de PDF](../images/aide/macro-pdf.webp)

**Comment la lancer :** la macro, ou le bouton **Importer un PDF** en haut de l'onglet Acteurs.

**Étapes :**

1. **Choisir le PDF…** : le fichier est lu sur votre ordinateur, rien n'est envoyé nulle part.
2. Le système liste les Clarificateurs trouvés, avec leurs pages. Décochez ceux que vous ne voulez pas.
3. Options :
   - **Dossier des acteurs** : « Prétirés » par défaut (vide = aucun dossier) ;
   - **Mettre à jour les fiches qui existent déjà sous le même nom** ;
   - **Reprendre les noms des attributs et compétences du PDF** : seulement ceux encore neutres dans vos Libellés du jeu.
4. **Importer** : nom, compétences, groupe de service, plombs, XP, réserve, équipement attribué, face cachée et notes sont repris.

**Bon à savoir :** le système ne contient aucun texte des livres : il reconnaît les feuilles à leur structure. Si aucune feuille n'est reconnue, un message le dit. Un livre sans feuille remplie (fiche vierge seulement) ne donne rien.

## Pour aller plus loin : écrire vos propres macros

Toutes ces macros sont de courts scripts qui appellent les outils du système. Vous pouvez les recopier et les adapter :

| Appel | Effet |
|---|---|
| `game.system.api.outils.messageOrdinateur()` | Fenêtre Message de l'Ordinateur |
| `game.system.api.outils.recompense()` | Fenêtre Récompense / sanction |
| `game.system.api.outils.cloneSuivant()` | Clone suivant |
| `game.system.api.outils.rapport()` | Rapport rapide |
| `game.system.api.outils.notePrivee()` | Note privée |
| `game.system.api.outils.messageMJ()` | Message au MJ |
| `game.system.api.outils.ouvrirConsole()` | Console de l'Ordinateur |
| `game.system.api.ouvrirJet(actor, { attribut, competence })` | Fenêtre de jet |
| `game.system.api.importerPdf()` | Import de PDF |

Toutes passent par les règles du système (bornes, droits du MJ, annonces dans le tchat), comme la fiche.

**Macros personnelles :** déposez un fichier `Data/paranoia-ordinateur-perso/macros/index.json` (et vos fichiers `.js` à côté) pour recevoir vos propres macros dans un dossier à part à chaque ouverture de monde. Le format est décrit dans le [README](../README.md) (version 0.4.0 et 0.7.3).

**Guide de vos macros personnelles :** ajoutez dans ce même `index.json` une ligne `"guide": "guide.json"`, et à côté un fichier `guide.json` :

```json
{ "titre": "Mes macros : mode d'emploi",
  "pages": [ { "nom": "Ma macro", "html": "<p>Ce qu'elle fait…</p>" } ] }
```

À l'ouverture du monde, le système en fait un journal du monde (visible du MJ seul), réécrit à chaque changement du fichier. Le bouton **Aide des macros** propose alors les deux guides.
