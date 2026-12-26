'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Sim = require('../js/sim.js');

const example = (name) => fs.readFileSync(path.join(__dirname, '..', 'examples', name), 'utf8');

// Grille 3 x 6, 2 altitudes : 1 pousse vers l'est, 2 vers le nord. Depart [1, 5].
function problem({ V = 1, B = 1, T = 4, targets = [[1, 0]] } = {}) {
  const lines = ['3 6 2', `${targets.length} ${V} ${B} ${T}`, '1 5'];
  targets.forEach((t) => lines.push(t.join(' ')));
  for (const w of ['0 1', '-1 0']) for (let r = 0; r < 3; r++) lines.push(Array(6).fill(w).join(' '));
  return Sim.parseProblem(lines.join('\n') + '\n');
}
const errors = (res) => res.issues.filter((i) => i.severity === 'error');
const where = (issues) => issues.map((i) => [i.turn, i.balloon]);

test('le vent fait le tour des colonnes', () => {
  const res = Sim.simulate(problem(), '1\n0\n0\n0\n');
  assert.deepStrictEqual([res.row[1], res.col[1]], [1, 0]);
  assert.strictEqual(res.errorCount, 0);
});

test('le vent de la nouvelle altitude s\'applique, la couverture est comptee apres', () => {
  const res = Sim.simulate(problem({ targets: [[0, 1]] }), '1\n1\n0\n0\n');
  assert.deepStrictEqual([res.row[2], res.col[2]], [0, 0]);
  assert.deepStrictEqual(Array.from(res.turnScore), [0, 0, 1, 0, 0]);
});

test('la distance entre colonnes est circulaire et le bord <= V est inclus', () => {
  const res = Sim.simulate(problem({ V: 2, targets: [[1, 4], [0, 5], [1, 3]] }), '1\n0\n0\n0\n');
  // Ballon en [1, 0] : [1, 4] a 2, [0, 5] a racine de 2, [1, 3] a 3.
  assert.strictEqual(res.turnScore[1], 2);
});

test('une cible couverte par deux ballons compte une fois', () => {
  const res = Sim.simulate(problem({ B: 2 }), '1 1\n0 0\n0 0\n0 0\n');
  assert.strictEqual(res.turnScore[1], 1);
});

test('rayon plus grand que la grille : chaque cible une fois', () => {
  const p = problem({ V: 50, targets: [[0, 0], [2, 3]] });
  assert.strictEqual(p.R * p.C, Sim.diskOffsets(p).filter((o) => o[0] === 0).length * p.R);
  assert.strictEqual(Sim.simulate(p, '1\n0\n0\n0\n').turnScore[1], 2);
});

test('ballon perdu : avertissement, plus de couverture, altitude encore verifiee', () => {
  const res = Sim.simulate(problem({ V: 5 }), '1\n1\n1\n0\n');
  // Tour 2 : [1, 0] -> [0, 0] ; tour 3 : altitude 3 interdite, ignoree, puis sortie.
  assert.strictEqual(res.lostAt[0], 3);
  assert.deepStrictEqual(Array.from(res.turnScore), [0, 1, 1, 0, 0]);
  assert.deepStrictEqual(where(errors(res)), [[3, 0]]);
  assert.strictEqual(res.warningCount, 1);
  const after = Sim.simulate(problem(), '1\n1\n0\n1\n');
  assert.deepStrictEqual(where(errors(after)), [[4, 0]]);
});

test('altitude hors limites', () => {
  assert.deepStrictEqual(where(errors(Sim.simulate(problem(), '-1\n0\n0\n0\n'))), [[1, 0]]);
  assert.deepStrictEqual(where(errors(Sim.simulate(problem(), '1\n-1\n0\n0\n'))), [[2, 0]]);
});

test('lignes mal formees', () => {
  const p = problem({ B: 2 });
  assert.deepStrictEqual(where(errors(Sim.simulate(p, '1 0\n0\n0 2\n0 0 0\n'))),
    [[2, 1], [3, 1], [4, 2]]);
  assert.deepStrictEqual(where(errors(Sim.simulate(p, '1 0\n0 0\n'))), [[3, null]]);
  assert.deepStrictEqual(where(errors(Sim.simulate(p, '0 0\n'.repeat(5)))), [[5, null]]);
});

test('fins de ligne Windows et absence de fin de ligne finale acceptees', () => {
  const res = Sim.simulate(problem(), '1\r\n0\r\n0\r\n0');
  assert.strictEqual(res.errorCount + res.warningCount, 0);
});

test('fichier d\'entree invalide : le numero de ligne est donne', () => {
  assert.throws(() => Sim.parseProblem('3 6\n'), /ligne 1/);
  assert.throws(() => Sim.parseProblem('3 6 1\n1 1 1 1\n1 5\n9 9\n'), /ligne 4/);
  assert.throws(() => Sim.parseProblem('1 1 1\n0 0 1 1\n0 0\n0 0\njunk\n'), /ligne 5/);
});

test('exemple du depot', () => {
  const p = Sim.parseProblem(example('exemple.in'));
  const res = Sim.simulate(p, example('exemple.out'));
  assert.strictEqual(res.errorCount, 0);
  assert.strictEqual(res.warningCount, 1); // un ballon perdu, voulu
  assert.ok(res.total[p.T] > 0);
});

test('exemple invalide', () => {
  const res = Sim.simulate(Sim.parseProblem(example('exemple.in')), example('exemple-invalide.out'));
  assert.deepStrictEqual(where(errors(res)).slice(0, 3), [[2, 0], [6, 1], [10, 4]]);
});

test('js/example.js est la copie des fichiers d\'exemple', () => {
  global.window = {};
  require('../js/example.js');
  assert.strictEqual(global.window.LOON_EXAMPLE.problem, example('exemple.in'));
  assert.strictEqual(global.window.LOON_EXAMPLE.solution, example('exemple.out'));
  delete global.window;
});

test('js/official.js est la copie de data/final_round.in, lisible', () => {
  global.window = {};
  require('../js/official.js');
  const text = global.window.LOON_OFFICIAL;
  delete global.window;
  assert.strictEqual(text, fs.readFileSync(path.join(__dirname, '..', 'data', 'final_round.in'), 'utf8'));
  const p = Sim.parseProblem(text);
  assert.deepStrictEqual([p.R, p.C, p.A, p.B, p.T, p.V], [75, 300, 8, 53, 400, 7]);
});

test('force du vent : minimum et maximum de toutes les altitudes', () => {
  const p = Sim.parseProblem('1 2 2\n0 1 1 1\n0 0\n3 4 0 1\n0 0 -6 8\n');
  assert.deepStrictEqual(Sim.windRange(p), [0, 10]);
});
