# Loon: solution visualizer

[Français](README.md) - English

A static web page that replays a solution to the "Loon" problem, the Google Hash Code 2015 final round: balloons, winds that depend on the altitude, target cells to cover. It is not a solver.

Online: <https://yoann-dufresne.github.io/hashcode-loon/?lang=en>

The other Hash Code problems: <https://yoann-dufresne.github.io/hashcode-visualiseurs/>

## Languages

The page is available in French and in English; the "Français" and "English" buttons at the top right switch languages without losing the current turn or the loaded files. On the first visit, the page follows the browser language (French, otherwise English); `?lang=fr` or `?lang=en` in the address forces it. The choice is remembered and shared with the other visualizers of the same site.

The page shows the official data set right away, with no balloons, and lets you download it along with the problem statement. Balloons appear once a solution is loaded.

## Google documents

`data/final_round_en.pdf` (problem statement) and `data/final_round.in` (data set, named `hashcode_2015_final_round.txt` at the source) come from the official archive [google/coding-competitions-archive](https://github.com/google/coding-competitions-archive/tree/main/hashcode), released under the Apache 2.0 license, copied in [data/LICENSE](data/LICENSE). They are not modified. The license grants no rights to Google's trademarks.

## Usage

Open `index.html` in a recent browser: no server, nothing to install. Files stay on your computer, nothing is sent.

1. Choose or drop the **solution file**. To switch data sets, choose or drop another **input file**; "Official 2015 data set" brings the official one back. Both files can be dropped together, anywhere on the page. "Small demo" loads a small example made for this repository, with its solution.
2. Show the winds: the "Wind" list (or the V key) adds a layer of arrows for one altitude, or hides it. Colors go from blue (weakest wind of the data set) to red (strongest), on the same scale for all altitudes. When zoomed out, one arrow shows the wind of the central cell of a block; zoom in to see more.
3. Animate: play and pause, step by step, time slider, speed, zoom. Keyboard: space, left and right arrows, Home, End.
4. Hover over a cell to see its balloons and winds (first 12 altitudes). Click a balloon, on the map or in the table, to follow it. Click an issue to jump to the turn concerned.

Cell `[0, 0]` is at the top left of the map. The number and color of a balloon give its altitude; `x3` means three balloons in the same cell.

### Numbering

- Turn `k` (1 to T) is line `k` of the solution file. Turn 0 is the start, with the balloons on the ground. The problem statement counts turns from 0 in its example.
- Balloons are numbered from 0 to B-1, in the order of the columns of the file.

## Errors and warnings

An **error** gets the solution rejected: altitude out of bounds (including going down with a balloon that has not been launched, and for a balloon already lost), a value other than `-1`, `0` or `1`, a wrong number of values or lines. So that the rest remains visible, the visualizer replaces the faulty or missing move with `0`; the scores shown are then only indicative.

A **warning** does not change the verdict. A balloon leaving the grid through the top or the bottom is lost, but the statement does not make the solution invalid for that.

The statement does not say how Google's judge handled extra spaces, tabs or blank lines at the end of the file: the visualizer tolerates them, with a warning.

## Rules applied

From the problem statement:

- on each turn, the altitude changes first, then the wind at the new altitude moves the balloon from its cell;
- columns wrap around, rows do not;
- a flying balloon covers cell `[u, v]` if `(r-u)^2 + columndist(c, v)^2 <= V^2`;
- the score counts, at the end of each turn, the target cells covered by at least one balloon.

## Publishing on GitHub Pages

In the repository settings, under *Pages*: publish the `main` branch, folder `/ (root)`. There is nothing to build.

## Development

```
index.html, style.css
js/i18n.js     French and English texts, language choice
js/sim.js      file parsing and simulation
js/app.js      interface and drawing
js/example.js  copy of the example files
js/official.js copy of data/final_round.in
data/          Google's official statement and data set, their license
examples/      a valid example (one balloon gets lost) and an invalid one
tests/         simulation and text tests
```

Tests (Node 18 or later): `node --test`
