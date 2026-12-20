# Climb Up – Fun Climbing (FC)

Web app de défis d'escalade pour la salle Fun Climbing : le joueur choisit un pseudo (pas de compte), valide des défis par atelier, gagne des points, voit un classement, participe à des énigmes saisonnières et débloque des cadeaux mensuels. Un panneau admin (Firebase Auth + claim `admin`) gère tout.

Interface et commentaires **en français**. Garder ce style.

## Stack et contraintes

- **Aucun build, aucun npm.** Site statique : HTML + CSS + JS vanilla. Ni Node ni Python ne sont installés sur la machine.
- Tailwind via le CDN `cdn.tailwindcss.com` (classes utilitaires directement dans les templates HTML).
- Icônes Lucide (version figée dans `index.html`). `lucide.createIcons()` est rappelé à la fin de chaque `render()`.
- Firebase 10.5.0 (Firestore + Auth) importé depuis `gstatic.com`.
- Le site doit être servi en HTTP (GitHub Pages, Live Server…) : `file://` bloque le module Firebase.
- Dépôt : `github.com/lokktay/FC-fun-climbing`, branche `main`.

## Architecture (important)

Les fichiers JS sont des **scripts classiques `defer` qui partagent la portée globale** : les `let`/`const`/`function` déclarés au niveau racine d'un fichier sont visibles dans tous les autres. Ce ne sont **pas** des modules ES : pas d'`import`/`export`.

- Seul `js/firebase.js` est un module. Il publie `db`, `auth` et les fonctions Firestore/Auth sur `window`. Pour utiliser une nouvelle fonction Firebase, l'importer **et** l'ajouter au `Object.assign(window, …)`.
- **L'ordre des `<script>` dans `index.html` compte.** Le code exécuté au chargement d'un fichier ne peut utiliser que ce qui est défini dans les fichiers précédents. `main.js` reste en dernier.
- Chaque fichier commence par `'use strict';`.
- Les handlers appelés depuis le HTML (`onclick="…"`, `onsubmit="…"`) sont des `window.nomFonction = …`.
- Le rendu est entièrement réécrit à chaque changement d'état : on modifie les variables globales puis on appelle `render()` (innerHTML de `#app`).

| Fichier | Rôle |
|---|---|
| `index.html` | Squelette, préchargements, ordre des scripts |
| `css/styles.css` | Animations et thèmes saisonniers (`.theme-halloween`, etc.) |
| `js/firebase.js` | Init Firebase + cache local IndexedDB |
| `js/config.js` | Données des ateliers (`ATELIERS`), événements, `DEFAULT_APP_SETTINGS`, `normalizeAppSettings` |
| `js/state.js` | Identité joueur, progression locale, **toutes les variables d'état globales**, `applyAppConfiguration` |
| `js/scores.js` | Dates, statistiques admin, calcul des scores, classement général |
| `js/profiles.js` | Sauvegarde et nettoyage des profils expirés |
| `js/listeners.js` | Écoutes temps réel admin (remises de cadeaux, observations) |
| `js/player-actions.js` | Actions du joueur (pseudo, défis, onglets, énigmes saisonnières) |
| `js/rewards.js` | Cadeaux mensuels côté joueur et remise en caisse |
| `js/admin/settings.js` | Admin : connexion, réglages, ateliers, images, événements |
| `js/admin/rewards.js` | Admin : objectifs cadeaux mensuels |
| `js/admin/players.js` | Admin : renommer ou supprimer un joueur |
| `js/render/themes.js` | Skins : `THEME_STYLES`, décor de fond (`getSeasonalDecor`), habillage de la page d'énigmes (`getEventUi`), personnages et scènes des skins festifs (`FEST_SKINS`) |
| `js/render/admin-panel.js` | `renderAdminPanel()` |
| `js/render/app.js` | `render()`, la vue principale et les skins |
| `js/main.js` | `initApp()` : abonnements `onSnapshot` et minuterie |

## Mode et skin

- `appSettings.mode` (`classic` | `halloween` | `christmas` | `easter`) active l'onglet d'énigmes saisonnières.
- `appSettings.skin` choisit l'habillage visuel. Les deux sont réglés dans l'admin et stockés dans `appConfig/main`.
- **Le défaut est `classic`** : aucun skin saisonnier ne doit s'afficher avant d'avoir reçu la configuration.
- La dernière configuration reçue est mise en cache dans `localStorage` (`climbup_app_config_cache`) et appliquée au démarrage, pour éviter un flash du mauvais skin.
- Le skin classique est stylé avec des classes Tailwind.
- **Les skins festifs (Noël, Halloween, Pâques) partagent un même système** (`isFestive` dans `render/app.js`, `FEST_SKINS` dans `themes.js`). Le style est vif et illustré : bannière « Joyeux … » en haut de `<main>` (`getFestHero`), paysage fixé en bas de l'écran (`getFestDecor`), guirlande sous l'en-tête, panneaux blancs à liseré, police Lilita One chargée à la demande (plus Creepster pour Halloween).
  - Les composants utilisent des classes `fest-*`. Leur CSS est dans la section « SKINS FESTIFS » de `css/styles.css` : un seul jeu de règles, et une palette de variables `--fest-*` par skin (`.theme-christmas`, `.theme-halloween`, `.theme-easter`). Ces règles sont préfixées par `.fest-skin`, car Tailwind injecte ses styles après la feuille et gagnerait à spécificité égale.
  - Les personnages sont en SVG dans `themes.js` :
    - Noël (`xmas*Svg`) : traîneau, bonhomme de neige, sapin, cadeaux ;
    - Halloween (`hw*Svg`) : sorcière, citrouille, fantôme, chauve-souris, tombe ;
    - Pâques (`ea*Svg`) : lapin, œufs, poussin, tulipes.
  - `FEST_SKINS[skin]` définit les textes, les marques de niveau, le personnage qui traverse la bannière (`traveler`) et la composition des scènes (`hero`, `ground`).
  - Pour ajouter un skin festif : une entrée dans `FEST_SKINS` et `FEST_FLAKES`, une palette `.theme-<skin>` dans le CSS, et le skin dans `EVENT_INFO` et `VALID_SKINS`.
  - La bannière étant recréée à chaque `render()`, l'animation du personnage est calée sur l'horloge. `FEST_TRAVELER_LOOP_MS` doit rester égal à la durée CSS de `.fest-traveler`.
- La page d'énigmes saisonnières prend ses classes dans `getEventUi(skin)` : `EVENT_UI_FEST` pour les skins festifs, `EVENT_UI_DEFAULT` (sombre et orange, historique) pour le skin classique.
- Le préfixe « halloween » des variables (`halloweenLevel`, `halloweenInputs`…) est historique : il s'applique à l'événement saisonnier actif, quel qu'il soit.

## Jeu du goûter de Noël (`noel.html`)

Page indépendante ouverte par QR code : « La mission des lutins farceurs », pour les enfants de 3 à 5 ans de l'école d'escalade, guidés par un parent.

- Un fil rouge en 7 étapes, une par jeu au sol (Pépin, Grelot et Paillette ont fait des bêtises). Toutes les familles font les étapes dans le même ordre (celui de `NOEL_CHAPITRES`), en suivant les traces des lutins : l'appli n'indique jamais où se trouve un jeu (pas de zone ni de photo). Chaque étape a 4 écrans :
  1. le voyage (`js/noel/voyage.js`), 6 à 10 secondes, avec un bouton « Passer » :
     - le grelot retrouvé rejoint le traîneau (sauf au tout début) ;
     - le lutin suivant s'enfuit en laissant des traces de pas de sa couleur ; un bouton « On a suivi les traces ! » attend ensuite que la famille soit arrivée à la zone suivante ;
     - l'enfant le retrouve par une action, choisie avec le champ `interaction` de l'étape : `toc` (toquer 3 fois à une porte), `secoue` (secouer le téléphone ou toucher le lutin), `cadeaux` (trouver le bon cadeau), `frotte` (frotter une vitre gelée, sur un canvas), `lampe` (éclairer une pièce noire avec le doigt), `cachecache` (toucher le lutin quand il sort la tête), `flocons` (attraper 5 flocons) ou `cheminee` (tirer une corde vers le bas pour remonter le lutin de la cheminée). Chaque étape a une action différente ;
  2. la mission, avec la mise en scène animée de la bêtise (`js/noel/scenes.js`, une scène par `id` d'étape ; celle de `riviere` ne sert plus qu'aux jeux personnalisés) ;
  3. le grelot caché : l'enfant touche le dessin collé sur le grelot trouvé parmi 4 ;
  4. le bravo, qui invite à suivre le lutin suivant.
- Le voyage est piloté par des minuteurs. `noelVoyage.stop()` (appelé par `noelGo`) les annule et retire les écouteurs.
- **Pas de Firebase ni de compte** : la progression est dans `localStorage` (`climbup_noel_lutins_v3`). La récompense finale est gérée en vrai à l'accueil.
- Fichiers :
  - `js/noel/story.js` : tous les textes, l'ordre des étapes, les cachettes, les symboles et le réglage de la voix. C'est le fichier à modifier pour adapter le jeu.
  - `js/noel/art.js` : les lutins et le Père Noël en SVG.
  - `js/noel/game.js` : le moteur (écrans, sauvegarde, sons).
  - `css/noel.css` : le style du jeu.
- La page réutilise `js/render/themes.js` (décor, guirlande, traîneau) et le skin Noël de `css/styles.css`, mais aucun autre script de l'app.
- Voix : à enregistrer par l'utilisateur. `noel.html?script` affiche la liste des fichiers (`noel/audio/<clé>.mp3`) et leurs textes. Il suffit ensuite de passer `NOEL_VOIX.active` à `true`. Le texte reste toujours affiché, en secours.
- Documents à imprimer : `impressions/imprimer.html?doc=empreintes|grelots|affiches|affiche-appli|affiche-noel` (les deux dernières : affiches d'entrée avec QR code vers le site, adresse dans `SITE_URL` de `imprimer.js`), générés à partir de `story.js` et `art.js`, avec `&page=N` pour l'aperçu d'une page.
  - Les PDF sont dans `impressions/` : empreintes au sol (4 par feuille A4, nombre de feuilles par lutin calculé pour environ 6 empreintes par chemin), grelots recto-verso (jetons de 50 mm, 12 par feuille, recto puis verso pour chaque dessin, grille centrée pour que le verso tombe derrière le recto), affiches des 7 jeux et fiche d'installation.
  - Pour les régénérer après une modification des textes : `msedge --headless=new --no-pdf-header-footer --virtual-time-budget=6000 --print-to-pdf=<fichier> "file:///…/impressions/imprimer.html?doc=…"`.

## Enquête du goûter de Noël (`noel-enquete.html`)

Version pour les 6 – 13 ans : « Le sabotage du traîneau ». Seuls (mode solo) ou par équipes de 2 à 4 avec un téléphone, les jeunes visitent 9 lieux dans l'ordre de leur choix (carte des lieux, un lieu « conseillé » qui alterne mur et sol), récoltent un indice et une lettre du mot de passe à chacun, rayent les suspects (les 11 moniteurs) dans un carnet, puis accusent le coupable et tapent le mot de passe.

- Deux niveaux choisis au départ : `apprentis` (6 – 9 ans, bouton « Rayer dans le carnet ») et `agents` (10 – 13 ans, énigmes plus dures, indices à déduire). Chaque texte d'énigme ou d'indice a une version par niveau.
- **Le site n'est qu'un guide** : à chaque lieu, la mission se fait en vrai dans la salle (grimper, fouiller des documents imprimés, déchiffrer). L'appli donne la mission (`enigme.enVrai`), pose la question du niveau et vérifie la réponse avant de révéler l'indice. Pas de mini-jeu sur le téléphone.
- Lieux `mur` : pas de code à retenir. Un équipier (à tour de rôle) grimpe chercher sur le mur ce qu'il faut pour l'énigme (message codé ou télégramme dans une enveloppe au relais, morceaux de lettre dans des pochettes, lettres des boules du sapin en corde, dessins au bout des pistes d'empreintes, pages du registre en traversée), puis toute l'équipe résout l'énigme au sol. Consignes dans `grimpe` (`consigne`, `pendant`, `soloApres`, `titre`) ; `grimpe.parties` = plusieurs grimpes à tour de rôle (les 3 pistes). En solo (`equipe.solo`), les textes passent au tutoiement (`solo` dans `ENQ_REGLES`, `ENQ_GRIMPE.soloApres`). Lieux `sol` : l'énigme seule.
- Énigmes (`enigme`) : `support` (le matériel imprimé : `message`, `etiquettes`, `boules`, `pistes`, `telegramme`, `miroir`, `lettre`, `envers`, `registre`), `materiel` (installation), et une question par niveau (`type` : `mot`, `nombre`, `choix`, `symboles`, avec `reponse` et `aide`). Le matériel est généré depuis `story.js` (message codé, morse, lettres rouges de la lettre, boules, cartes des pistes, message à l'envers) ; seuls `ENQ_ETIQUETTES` et `ENQ_REGISTRE` sont des données à garder cohérentes à la main avec leurs questions.
- Indices : `alibi` (innocente des suspects), `preuve` (`critere` sur les accessoires `tete`/`badge` portés par les moniteurs le jour J), `mobile`.
- Fichiers :
  - `js/enquete/story.js` : tous les textes, suspects, accessoires, lieux, codes, coupable (`ENQ_COUPABLE`) et mot de passe (une lettre par lieu, dans l'ordre de `ENQ_LIEUX`). C'est le fichier à modifier.
  - `js/enquete/art.js` : portraits SVG des moniteurs (look réglable dans `ENQ_SUSPECTS`), ou leur photo si le suspect a un champ `photo` (chemin depuis la racine, fichiers dans `img/moniteurs/`). La photo doit montrer le même accessoire que `tete`.
  - `js/enquete/jeux.js` : outils (texte, sons) et saisie des réponses (`enqReponse`, `enqCodePad`).
  - `js/enquete/game.js` : le moteur (écrans, sauvegarde, carnet, vérification).
  - `css/enquete.css` : le style.
- Réutilise `js/render/themes.js` (décor, traîneau), `js/noel/art.js` (lutins, Père Noël) et le skin Noël de `css/styles.css`. Pas de Firebase : progression dans `localStorage` (`climbup_noel_enquete_v1`).
- `noel-enquete.html?moniteurs` : vérifie que l'enquête n'a qu'une solution (à refaire après toute modification de `story.js`) et affiche tous les codes et réponses.
- Documents : `impressions/imprimer.html?doc=enquete-panneaux|enquete-guide|enquete-dossiers|enquete-badges|enquete-installation|affiche-enquete` (PDF 7 à 12 dans `impressions/` : le 11 est le guide des ateliers pour l'équipe, le 12 les panneaux à poser sur chaque atelier pour les joueurs, sans les réponses) ; `enquete-dossiers&lieu=registre` pour un seul lieu.
- Pas d'écharpe ni de guirlande comme accessoire (risque avec le système d'assurage) : seulement des bonnets (rouge de Père Noël, vert de lutin) et des badges. Les jeux personnalisés gardent le serre-tête de renne (`js/perso/base-enquete.js`). Matthieu est absent le jour J : il reste tête nue.

## Jeux personnalisés pour d'autres salles (`creer.html`)

Page à donner à une autre salle : elle choisit « 3 – 5 ans » (lutins) ou « 6 – 18 ans » (enquête), personnalise le jeu (nom de la salle, titres, défis, équipe de suspects, coupable, mot de passe) et obtient un lien, un QR code et les documents à imprimer.

- **Les jeux d'origine (`noel.html`, `noel-enquete.html`, `js/noel/story.js`, `js/enquete/story.js`) sont indépendants** : les textes de départ des parties personnalisées sont une copie (`js/perso/base-*.js`). En revanche les moteurs (`game.js`, `voyage.js`, `scenes.js`, `jeux.js`, `art.js`, `imprimer.js`) sont partagés : après les avoir modifiés, tester aussi une partie personnalisée.
- **Pas de serveur** : toute la partie est dans l'adresse, après le `#` (JSON réduit aux changements, compressé, écrit en chiffres). Modifier un jeu change donc son QR code. Chaque partie a sa propre sauvegarde `localStorage`.
- **Pour ne pas casser les QR codes déjà imprimés** : ne jamais modifier `js/perso/dico.js` (dictionnaire de compression), ne pas renommer les `id` des bases ni les clés des champs, n'ajouter des couleurs ou coiffures qu'à la fin des listes de `partie.js`.
- Le contenu du lien n'est pas fiable (n'importe qui peut en fabriquer un) : tout passe par `persoNettoyer`. Un nouveau champ doit y être ajouté.
- Fichiers :
  - `js/perso/partie.js` : champs modifiables, nettoyage, code du lien, application aux données du jeu, répartition des alibis, vérification (`persoErreurs`).
  - `js/perso/creer.js` + `css/creer.css` : l'éditeur (brouillon dans `climbup_creer_brouillon_l` / `_e`).
  - `js/perso/jouer.js` : chargé par `partie-lutins.html` et `partie-enquete.html` avant le moteur ; remplace aussi à l'affichage les quelques mots écrits en dur dans les moteurs.
  - `js/perso/qr.js` : lien et QR code. `js/lib/` : copies locales de fflate et qrcode-generator (MIT).
  - `impressions/partie.html?doc=…#<code>` : mêmes documents que `imprimer.html`, adaptés par `impressions/partie.js`.
- Enquête : chaque innocent reçoit un alibi (répartition automatique), donc il n'y a toujours qu'une solution. Chaque lieu garde le défi d'origine (`d`) ou devient un défi libre (`l`). Dans les textes, `{qui}` est remplacé par un ou plusieurs prénoms : écrire des phrases neutres.


## Firestore

Collections et documents : `users`, `archivedUsers`, `leaderboards/allTime`, `appConfig/main`, `workshopImages`, `rewardImages`, `rewardReceptionDays`, `adminObservations`.

- Les images (miniatures, cadeaux) sont des data URLs JPEG base64 stockées dans les documents (max ~300 Ko), compressées côté client avant l'upload.
- Le cache persistant Firestore est activé (`persistentLocalCache`) : les snapshots peuvent arriver d'abord depuis le cache (`metadata.fromCache`).
- Les écritures admin passent par `savePublicConfiguration` et des transactions. Les règles Firestore (hors dépôt) vérifient le claim `admin`.

## localStorage

Clés `climbup_*` : `climbup_userid`, `climbup_pseudo`, `climbup_defis`, `climbup_profile_created_at_<id>`, `climbup_opened_monthly_rewards_<id>`, `climbup_halloween_progress_<id>` / `climbup_<mode>_progress_<id>`, `climbup_app_config_cache`.

## Vérifier un changement

Il n'y a pas de tests automatisés. Pour vérifier qu'une page s'affiche :

1. Servir le dossier en HTTP (par exemple un `HttpListener` PowerShell sur `localhost:8765`).
2. Charger la page avec Edge en mode headless : `msedge --headless=new --user-data-dir=<scratchpad> --virtual-time-budget=10000 --dump-dom http://localhost:8765/`.
3. Lire les erreurs console avec `--enable-logging=stderr --v=1`.

Le serveur PowerShell reste bloqué sur `GetContext()` : le lancer dans un processus séparé (`Start-Process powershell -File serve.ps1`) et le tuer à la fin.

Pour tester un skin sans toucher à Firestore :

1. Une page servie par le serveur de test remplit `localStorage` (`climbup_userid`, `climbup_pseudo`, `climbup_defis`, `climbup_app_config_cache` avec le `mode` et le `skin` voulus), puis redirige vers `/`.
2. Lancer Edge avec `--host-resolver-rules="MAP firestore.googleapis.com 127.0.0.1:9"` pour que Firestore n'écrase pas la configuration en cache.
3. Prendre la capture avec `--screenshot=<fichier> --window-size=L,H`.

Edge headless ne capture pas les animations CSS de `transform` (elles restent à leur première image) : pour vérifier un élément animé, figer l'animation avec un style injecté (`animation: none; transform: …`).

Edge headless a une largeur minimale d'environ 500 px : en dessous, la capture est rognée, ce qui ne veut pas dire que la page déborde.

Dans un script PowerShell 5.1, écrire les accents dans les données de test avec des échappements `é`. Sinon le fichier est lu en ANSI et les accents s'affichent mal.

## Pistes d'optimisation non faites

- Remplacer le CDN Tailwind (qui compile le CSS dans le navigateur à chaque visite) par un CSS généré à l'avance. Nécessite Node.
- Déplacer les images base64 vers Firebase Storage pour que le navigateur les mette en cache.
- `render/app.js` et `render/admin-panel.js` sont encore gros (~550 lignes) : ils pourraient être découpés par onglet.
