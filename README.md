# Loon : visualiseur de solutions

Français - [English](README.en.md)

Page web statique qui rejoue une solution du problème « Loon », finale du Google Hash Code 2015 : des ballons, des vents qui dépendent de l'altitude, des cases cibles à couvrir. Ce n'est pas un solveur.

En ligne : <https://yoann-dufresne.github.io/hashcode-loon/>

Les autres sujets du Hash Code : <https://yoann-dufresne.github.io/hashcode-visualiseurs/>

## Langues

La page est en français et en anglais ; les boutons « Français » et « English » en haut à droite changent de langue sans perdre le tour ni les fichiers chargés. Au premier passage, la page suit la langue du navigateur (français, sinon anglais) ; `?lang=fr` ou `?lang=en` dans l'adresse l'impose. Le choix est retenu et partagé avec les autres visualiseurs du même site.

La page affiche d'emblée l'instance officielle, sans ballon, et propose de la télécharger avec l'énoncé. Les ballons apparaissent quand une solution est chargée.

## Documents de Google

`data/final_round_en.pdf` (énoncé) et `data/final_round.in` (instance, nommée `hashcode_2015_final_round.txt` à la source) viennent de l'archive officielle [google/coding-competitions-archive](https://github.com/google/coding-competitions-archive/tree/main/hashcode), publiée sous licence Apache 2.0, copiée dans [data/LICENSE](data/LICENSE). Ils ne sont pas modifiés. La licence ne donne aucun droit sur les marques de Google.

## Usage

Ouvrir `index.html` dans un navigateur récent : aucun serveur, aucune installation. Les fichiers restent sur l'ordinateur, rien n'est envoyé.

1. Choisir ou déposer le **fichier de solution**. Pour changer d'instance, choisir ou déposer un autre **fichier d'entrée** ; « Instance officielle 2015 » y revient. Les deux fichiers peuvent être déposés ensemble, n'importe où sur la page. « Petite démonstration » charge un petit exemple fabriqué pour ce dépôt, avec sa solution.
2. Afficher les vents : la liste « Vent » (ou la touche V) ajoute un calque de flèches pour une altitude, ou le masque. La couleur va du bleu (vent le plus faible de l'instance) au rouge (le plus fort), sur la même échelle pour toutes les altitudes. En vue réduite, une flèche montre le vent de la case centrale d'un bloc ; zoomer pour en voir davantage.
3. Animer : lecture et pause, pas à pas, curseur de temps, vitesse, zoom. Au clavier : espace, flèches gauche et droite, Origine, Fin.
4. Survoler une case pour voir ses ballons et ses vents (12 premières altitudes). Cliquer sur un ballon, sur la carte ou dans le tableau, pour le suivre. Cliquer sur un problème pour aller au tour concerné.

La carte a la case `[0, 0]` en haut à gauche. Le nombre et la couleur d'un ballon donnent son altitude ; `x3` signale trois ballons sur la même case.

### Numérotation

- Le tour `k` (de 1 à T) est la ligne `k` du fichier de solution. Le tour 0 est le départ, ballons au sol. L'énoncé, dans son exemple, compte les tours à partir de 0.
- Les ballons sont numérotés de 0 à B-1, dans l'ordre des colonnes du fichier.

## Erreurs et avertissements

Une **erreur** fait refuser la solution : altitude hors limites (y compris la descente d'un ballon non lancé, et pour un ballon déjà perdu), valeur autre que `-1`, `0` ou `1`, mauvais nombre de valeurs ou de lignes. Pour que la suite reste visible, le visualiseur remplace le mouvement fautif ou manquant par `0` ; les scores affichés sont alors indicatifs.

Un **avertissement** ne change pas le verdict. Un ballon qui sort de la grille par le haut ou le bas est perdu, mais l'énoncé ne rend pas la solution invalide pour autant.

L'énoncé ne dit pas comment le correcteur de Google traitait les espaces en trop, les tabulations ou les lignes vides en fin de fichier : le visualiseur les tolère, avec un avertissement.

## Règles appliquées

D'après l'énoncé :

- à chaque tour, l'altitude change d'abord, puis le vent de la nouvelle altitude déplace le ballon depuis sa case ;
- les colonnes bouclent, pas les rangées ;
- un ballon en vol couvre la case `[u, v]` si `(r-u)^2 + columndist(c, v)^2 <= V^2` ;
- le score compte, à la fin de chaque tour, les cases cibles couvertes par au moins un ballon.

## Publication sur GitHub Pages

Dans les réglages du dépôt, rubrique *Pages* : publier la branche `main`, dossier `/ (root)`. Il n'y a rien à compiler.

## Développement

```
index.html, style.css
js/i18n.js     textes en français et en anglais, choix de la langue
js/sim.js      lecture des fichiers et simulation
js/app.js      interface et dessin
js/example.js  copie des fichiers d'exemple
js/official.js copie de data/final_round.in
data/          énoncé et instance officiels de Google, leur licence
examples/      exemple valide (un ballon s'y perd) et exemple invalide
tests/         tests de la simulation et des textes
```

Tests (Node 18 ou plus) : `node --test`
