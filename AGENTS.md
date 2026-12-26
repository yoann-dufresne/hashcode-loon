# Projet hashcode-loon

Visualiseur web des solutions du problème « Loon », finale du Google Hash Code 2015. Une page statique, prévue pour GitHub Pages : ni serveur, ni étape de compilation.

Les règles communes à tous les projets sont dans `/etc/agents/REGLES.md` ; chaque agent les lit déjà. Ce fichier ne contient que ce qui est propre à ce projet.

## Organisation

- Page : `index.html` à la racine, chemins relatifs.
- `js/sim.js` : lecture des fichiers et simulation (sans DOM) ; `js/app.js` : interface. Scripts classiques, sans modules, pour que la page marche aussi ouverte en `file://`.
- Page et documentation en français et en anglais : tout texte affiché va dans `js/i18n.js` (les deux langues) ou dans deux blocs `data-lang` de `index.html` ; `README.md` et `README.en.md` se modifient ensemble.
- `js/example.js` est la copie de `examples/exemple.in` et `exemple.out` (un test le vérifie).
- Tests (Node 18 ou plus) : `node --test`. Sans Node sur la machine : `docker run --rm -v "$PWD":/app:ro -w /app node:22-alpine node --test`.

## Règles propres à ce projet

- Seulement le visualiseur : pas de solveur.
- Yoann a demandé de fournir l'énoncé et l'instance officiels (tâche 16) : ils sont dans `data/`, tirés de `google/coding-competitions-archive` (Apache 2.0). Ne pas les modifier.
- `js/official.js` est la copie de `data/final_round.in` (un test le vérifie).
- En ligne sur GitHub Pages depuis `main` : toute fusion publie. Travailler sur une branche `agents/...` ; pour publier, pousser sur `agents/en-ligne`, l'orchestrateur fusionne.

## Données d'essai (hors dépôt)

Vraie instance et solution d'un participant, dans `~/donnees/hashcode-loon/officiel` (score attendu : 179961, 53 ballons perdus). Pour les retélécharger : `final_round.in` et `final_round.out` sous `https://raw.githubusercontent.com/af83/hashcode-2015/HEAD/final/`.
