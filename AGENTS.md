# Projet hashcode-loon

Visualiseur web des solutions du problème « Loon », finale du Google Hash Code 2015. Une page statique, prévue pour GitHub Pages : ni serveur, ni étape de compilation.

Les règles communes à tous les projets sont dans `/etc/agents/REGLES.md` ; chaque agent les lit déjà. Ce fichier ne contient que ce qui est propre à ce projet.

## Organisation

- Page : `index.html` à la racine, chemins relatifs.
- `js/sim.js` : lecture des fichiers et simulation (sans DOM) ; `js/app.js` : interface. Scripts classiques, sans modules, pour que la page marche aussi ouverte en `file://`.
- `js/example.js` est la copie de `examples/exemple.in` et `exemple.out` (un test le vérifie).
- Tests (Node 18 ou plus) : `node --test`. Sans Node sur la machine : `docker run --rm -v "$PWD":/app:ro -w /app node:22-alpine node --test`.

## Règles propres à ce projet

- Seulement le visualiseur : pas de solveur.
- Ne pas recopier l'énoncé ni versionner les fichiers d'entrée officiels : un lien suffit.
- Pas encore de dépôt distant : travailler sur une branche `agents/...`, sans pousser.

## Données d'essai (hors dépôt)

Vraie instance et solution d'un participant, dans `~/donnees/hashcode-loon/officiel` (score attendu : 179961, 53 ballons perdus). Pour les retélécharger : `final_round.in` et `final_round.out` sous `https://raw.githubusercontent.com/af83/hashcode-2015/HEAD/final/`.
