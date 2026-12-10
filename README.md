# Pixel Atelier

Outil autonome pour transformer une image pixel art en trajectoires SVG à tracer au stylo sur papier. Projet destiné à une Brother ScanNCut SDX2000 ; la compatibilité effective d’import et le tracé physique restent à valider.

## Démarrage

Télécharger le dépôt (Code → Download ZIP), extraire les fichiers et ouvrir `pixel-atelier.html` dans un navigateur. Aucun serveur, installation ou accès réseau nécessaire. HTML, CSS, JavaScript et démo MM2 sont intégrés dans ce fichier unique.

## Fonctionnalités

- Import d’images PNG, JPEG, WebP et GIF (image initiale uniquement).
- Palette ajustable de 1 à 32 couleurs et grille réglable, jusqu’à 65 536 cellules.
- Réglages indépendants par couleur : activation, couleur de tracé, regroupement et motif.
- Pixels indépendants ou zones contiguës fusionnées par côtés, avec contours intérieurs des trous. Les contacts par un coin ne fusionnent pas.
- Contours, hachures, hachures croisées, remplissage dense, ronds par pixel et pointillés.
- Angle, espacement, diamètre des ronds et marge des pixels réglables.
- Dimensions physiques en millimètres et largeur de pointe.
- Aperçu des trajectoires réellement exportées.
- SVG complet ou export de la couleur sélectionnée.
- Sauvegarde/restauration du projet JSON avec image et réglages.

## Utilisation

1. Garder la démo ou importer une image, puis ajuster la grille et la palette si nécessaire.
2. Désactiver la couleur du fond. Le fond dominant situé en haut à gauche est automatiquement désactivé lors de l’import.
3. Choisir pixels indépendants ou zones fusionnées pour chaque couleur, puis le motif.
4. Régler la largeur du dessin et celle de la pointe du stylo.
5. Exporter toutes les couleurs ou sélectionner une couleur avant d’exporter son SVG.
6. Sauvegarder explicitement le projet JSON pour conserver les réglages.

## Structure des SVG

Les trajectoires de chaque couleur sont regroupées dans un élément SVG `<g id="couleur-N" stroke="#...">`. Ce regroupement par couleur est indépendant de la fusion géométrique des pixels. Le dessin utilise des chemins sans aplats ni masques.

Le remplissage dense est réalisé par des lignes espacées de 85 % de la largeur de pointe. Les ronds restent un par pixel, même en mode zones. La marge s’applique uniquement aux pixels indépendants.

Tous les exports gardent les mêmes dimensions de document et une marge de 2 mm. Un cadre commun facultatif permet de conserver des limites géométriques identiques si le logiciel d’import recadre les couleurs. Ce cadre sera lui aussi tracé.

## Validation et limites

Tests du moteur réalisés pendant la création du prototype : contours solides, trous, séparation diagonale, contours par pixel, fusion des hachures et interruption dans les trous, ronds, six motifs, 200 grilles aléatoires et analyse XML SVG.

L’interface dans un navigateur, la sauvegarde/restauration et l’import/export via les boutons restent à valider manuellement. Aucun essai physique SDX2000 réalisé. Vérifier l’échelle, la conservation des groupes, les chemins ouverts et le recalage entre couleurs dans le logiciel Brother utilisé. Faire un premier essai sur une chute.

Le stylo déborde de la moitié de sa pointe autour de sa trajectoire. Les SVG par couleur partagent leurs dimensions, mais certains logiciels peuvent néanmoins les recadrer.

## Évolutions envisagées

- Validation complète navigateur et machine.
- Marge intérieure des zones fusionnées.
- Optimisation de l’ordre des trajectoires.
- Export groupé de tous les fichiers par couleur.
- Option de connectivité diagonale et calibration des stylos.

## Suivi du projet

[Documentation et backlog Notion](https://app.notion.com/p/42fec4bebb38814ebfcfd05def6ed971)

## Mise à jour : motifs et palette automatique

La palette est détectée automatiquement à l’import : tolérance RVB réglable (35 par défaut, 0 pour compter les couleurs exactes). La démo MM2 est détectée à quatre couleurs malgré ses nuances parasites. Le résultat est limité à 32 couleurs ; les images qui dépassent cette limite sont réduites. Modifier manuellement le nombre désactive la détection automatique. Après modification de la tolérance ou de la grille, cliquer sur Recalculer la palette. Le recalcul réinitialise les réglages par couleur.

Huit motifs supplémentaires : lignes horizontales, lignes verticales, carrés par pixel, losanges par pixel, croix +, croix ×, cercles concentriques et spirales par pixel. Les motifs par pixel restent répétés dans chaque cellule, même en mode zones. La taille du motif contrôle leur diamètre ou encombrement ; l’espacement contrôle l’écart entre tours des cercles et spirales. Les lignes horizontales et verticales fusionnent dans les zones, en respectant les trous.

Les projets JSON conservent les options de palette ; les anciens projets restent importables.

Tests sans dépendance (Node.js) : `node tests/check.cjs`. Ils vérifient les 14 motifs, la fusion des lignes et les trous, ainsi que la détection exacte, tolérante et plafonnée. Ces tests ne remplacent pas une validation de l’interface et de la machine.

## Optimisation des trajectoires

L’option « Optimiser les trajectoires des zones fusionnées » est activée par défaut. Elle raccorde les hachures, lignes horizontales/verticales, hachures croisées et remplissages par de courtes liaisons, avec inversion du sens des segments lorsque nécessaire. Chaque liaison est vérifiée par découpage aux frontières de la grille : elle doit rester dans la couleur et relier une même composante connexe par côtés. Les trous et zones distinctes ne sont pas traversés. Les contours identiques sont dédupliqués ; leurs formes sont conservées.

Les liaisons ajoutent des traits visibles. Désactiver l’option conserve les hachures originales. Les motifs séparés, pointillés et pixels indépendants sont inchangés. L’algorithme utilise une recherche locale bornée, sans garantie de parcours global minimal.

Le bilan affiche les tracés continus avant/après et les levées évitées estimées, hors cadre. Le logiciel Brother peut réordonner les chemins ; le gain machine reste à confirmer. L’option est enregistrée dans le projet JSON ; les anciens projets sans cette option sont chargés sans optimisation.

Tests : `node tests/optimization.cjs` (rectangle 12 → 1 tracé, trous, cinq modes de hachures/remplissage, régions disjointes ou diagonales, motifs et pixels indépendants inchangés).

## Export de toutes les couleurs et marge du document

« Exporter les couleurs (.zip) » génère un SVG par couleur activée contenant des tracés, indépendamment du filtre d’aperçu. Les fichiers sont nommés à partir du nom choisi, du numéro de palette et du code hexadécimal (par exemple `dessin-01-000000.svg`). Décompresser le ZIP avant import dans CanvasWorkspace. Aucun fichier FCM n’est généré : sa conversion reste effectuée dans CanvasWorkspace.

La marge du document est réglable de 0 à 200 mm, appliquée identiquement aux quatre côtés et enregistrée dans le projet JSON. Valeur par défaut et pour les anciens projets : 2 mm. Elle agrandit le document sans changer l’échelle du dessin. Tous les SVG de couleur conservent les mêmes dimensions et la même translation.

Les marges vides peuvent être ignorées lors de l’import dans CanvasWorkspace : vérifier le placement et ne pas recentrer chaque couleur séparément. Le cadre commun facultatif est placé à l’intérieur des limites du document, en tenant compte de la largeur du stylo ; il est réellement tracé. Export ZIP limité à 100 Mo.

## Presets de tracé

Ouvrir « Presets de tracé » dans la section de traitement par couleur. Choisir la couleur source, donner un nom puis cliquer sur « Créer depuis cette couleur ». Choisir ensuite un preset et une couleur cible, puis appliquer ; une seconde action permet de l’appliquer à toutes les couleurs activées.

Un preset conserve le regroupement, motif, pas, angle, taille du motif et marge interne du pixel. Il ne modifie ni la couleur, ni son activation, ni la géométrie ou les réglages globaux du dessin (pointe, optimisation, dimensions, marge du document).

Les presets sont conservés dans le stockage local du navigateur pour les prochaines images et sessions. Export/import JSON permet de les transférer vers un autre navigateur ou ordinateur ; ils ne sont pas synchronisés automatiquement. Si le stockage local est indisponible, l’interface le signale et recommande l’export. La sauvegarde du projet conserve les réglages appliqués aux couleurs ; la collection de presets s’exporte séparément.

Les noms identiques sont suffixés sans écrasement. L’import fusionne les collections après validation (200 presets maximum). La dernière suppression est annulable pendant la session. Les noms sont affichés comme texte, sans interprétation HTML.
