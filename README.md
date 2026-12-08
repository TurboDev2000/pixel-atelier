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
