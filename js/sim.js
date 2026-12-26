/*
 * Lecture des fichiers et simulation du probleme "Loon" (Hash Code 2015).
 * Aucun acces au DOM : ce fichier sert a la page et aux tests (Node).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LoonSim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Garde-fous memoire du navigateur (pas des regles du probleme). */
  var MAX_WIND_CELLS = 2e7; // R * C * A
  var MAX_STATES = 5e6;     // (T + 1) * B
  var MAX_ISSUES = 500;

  function splitLines(text) {
    var lines = text.replace(/^\uFEFF/, '').split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    return lines.map(function (l) { return l.replace(/\r$/, ''); });
  }

  function tokens(line) {
    var t = line.trim();
    return t === '' ? [] : t.split(/\s+/);
  }

  function parseProblem(text) {
    var lines = splitLines(text);
    var pos = 0;

    function fail(msg) {
      throw new Error("Fichier d'entr\u00e9e, ligne " + pos + ' : ' + msg);
    }

    function ints(count, what) {
      var line = lines[pos];
      pos++;
      if (line === undefined) fail('fin de fichier inattendue (' + what + ' attendu).');
      var t = tokens(line);
      if (t.length !== count) {
        fail(count + ' entiers attendus (' + what + '), ' + t.length + ' trouv\u00e9s.');
      }
      return t.map(function (s) {
        if (!/^-?\d+$/.test(s)) fail('"' + s.slice(0, 20) + '" n\'est pas un entier.');
        return Number(s);
      });
    }

    function range(v, min, max, name) {
      if (v < min || v > max) fail(name + ' = ' + v + ' hors de [' + min + ', ' + max + '].');
      return v;
    }

    var h = ints(3, 'R C A');
    var R = range(h[0], 1, 1e6, 'R');
    var C = range(h[1], 1, 1e6, 'C');
    var A = range(h[2], 1, 1000, 'A');
    if (R * C * A > MAX_WIND_CELLS) fail('grille trop grande pour le navigateur (R*C*A).');

    var p = ints(4, 'L V B T');
    var L = range(p[0], 0, R * C, 'L');
    var V = range(p[1], 0, 1000, 'V');
    var B = range(p[2], 1, 1e5, 'B');
    var T = range(p[3], 1, 1e5, 'T');
    if ((T + 1) * B > MAX_STATES) fail('trop de ballons et de tours pour le navigateur.');

    var s = ints(2, 'case de d\u00e9part');
    var start = [range(s[0], 0, R - 1, 'r de d\u00e9part'), range(s[1], 0, C - 1, 'c de d\u00e9part')];

    var targets = [];
    var seen = new Set();
    for (var i = 0; i < L; i++) {
      var t = ints(2, 'case cible');
      range(t[0], 0, R - 1, 'ligne de la cible');
      range(t[1], 0, C - 1, 'colonne de la cible');
      var key = t[0] * C + t[1];
      if (seen.has(key)) fail('case cible en double.');
      seen.add(key);
      targets.push(t);
    }

    // wind[2 * ((a - 1) * R * C + r * C + c)] = delta ligne, puis delta colonne.
    var wind = new Int8Array(2 * R * C * A);
    var w = 0;
    for (var a = 1; a <= A; a++) {
      for (var r = 0; r < R; r++) {
        var row = ints(2 * C, 'vents, altitude ' + a + ', rang\u00e9e ' + r);
        for (var k = 0; k < row.length; k++) wind[w++] = range(row[k], -100, 100, 'vent');
      }
    }
    while (pos < lines.length) {
      if (lines[pos].trim() !== '') { pos++; fail('contenu en trop apr\u00e8s les vents.'); }
      pos++;
    }

    return { R: R, C: C, A: A, L: L, V: V, B: B, T: T, start: start, targets: targets, wind: wind };
  }

  function windAt(problem, altitude, r, c) {
    var i = 2 * ((altitude - 1) * problem.R * problem.C + r * problem.C + c);
    return [problem.wind[i], problem.wind[i + 1]];
  }

  /* Plus petite et plus grande force du vent (cases par tour), toutes altitudes. */
  function windRange(problem) {
    var min = Infinity, max = 0, w = problem.wind;
    for (var i = 0; i < w.length; i += 2) {
      var v = Math.sqrt(w[i] * w[i] + w[i + 1] * w[i + 1]);
      if (v < min) min = v;
      if (v > max) max = v;
    }
    return [min, max];
  }

  /* Decalages [dr, dc] du disque de rayon V : dr^2 + dc^2 <= V^2. */
  function diskOffsets(problem) {
    var V = problem.V, C = problem.C;
    var out = [];
    var maxR = Math.min(V, problem.R - 1);
    for (var dr = -maxR; dr <= maxR; dr++) {
      var w = Math.floor(Math.sqrt(V * V - dr * dr));
      // Si le disque fait le tour de la grille, chaque colonne une seule fois.
      var lo = -w, hi = w;
      if (2 * w + 1 >= C) { lo = 0; hi = C - 1; }
      for (var dc = lo; dc <= hi; dc++) out.push([dr, dc]);
    }
    return out;
  }

  function forEachCovered(problem, offsets, r, c, fn) {
    var R = problem.R, C = problem.C;
    for (var i = 0; i < offsets.length; i++) {
      var rr = r + offsets[i][0];
      if (rr < 0 || rr >= R) continue;
      var cc = ((c + offsets[i][1]) % C + C) % C;
      fn(rr, cc);
    }
  }

  /*
   * Rejoue la solution. L'etat k (0..T) est celui a la fin du tour k ;
   * l'etat 0 est le depart. Le tour k correspond a la ligne k du fichier.
   * Une modification d'altitude illegale est signalee puis ignoree.
   */
  function simulate(problem, text) {
    var R = problem.R, C = problem.C, A = problem.A, B = problem.B, T = problem.T;
    var lines = splitLines(text);
    var issues = [];
    var counts = { error: 0, warning: 0 };

    function report(severity, turn, balloon, message) {
      counts[severity]++;
      if (issues.length < MAX_ISSUES) {
        issues.push({ severity: severity, turn: turn, balloon: balloon, message: message });
      }
    }

    var size = (T + 1) * B;
    var row = new Int32Array(size);
    var col = new Int32Array(size);
    var alt = new Int16Array(size);
    var lostAt = new Int32Array(B); // 0 : pas perdu
    var turnScore = new Int32Array(T + 1);
    var total = new Float64Array(T + 1);

    var targetIndex = new Int32Array(R * C).fill(-1);
    problem.targets.forEach(function (t, i) { targetIndex[t[0] * C + t[1]] = i; });
    var coveredAt = new Int32Array(problem.targets.length);
    var offsets = diskOffsets(problem);

    for (var b = 0; b < B; b++) {
      row[b] = problem.start[0];
      col[b] = problem.start[1];
    }

    var spacing = false;
    for (var turn = 1; turn <= T; turn++) {
      var line = lines[turn - 1];
      var parts = [];
      if (line === undefined) {
        if (turn === lines.length + 1) {
          report('error', turn, null, 'Fichier trop court : ' + lines.length +
            ' ligne(s) au lieu de ' + T + '.');
        }
      } else {
        parts = tokens(line);
        if (parts.length !== B) {
          report('error', turn, Math.min(parts.length, B),
            'Ligne mal form\u00e9e : ' + parts.length + ' valeur(s) au lieu de ' + B + '.');
        } else if (!spacing && line !== parts.join(' ')) {
          spacing = true;
          report('warning', turn, null,
            'Espaces en trop ou tabulations (l\'\u00e9nonc\u00e9 demande une seule espace).');
        }
      }

      var score = 0;
      for (b = 0; b < B; b++) {
        var cur = turn * B + b;
        var prev = cur - B;
        var a = alt[prev];
        var r = row[prev];
        var c = col[prev];

        var d = 0;
        var s = parts[b];
        if (s !== undefined) {
          if (s === '-1' || s === '0' || s === '1') d = Number(s);
          else {
            report('error', turn, b, 'Ligne mal form\u00e9e : "' + s.slice(0, 20) +
              '" n\'est pas -1, 0 ou 1.');
          }
        }

        var next = a + d;
        if (a === 0 && next < 0) {
          report('error', turn, b, 'Altitude hors limites : descente d\'un ballon non lanc\u00e9.');
          next = a;
        } else if (a > 0 && (next < 1 || next > A)) {
          report('error', turn, b, 'Altitude hors limites : ' + next +
            ' demand\u00e9e, permis de 1 \u00e0 ' + A + '.');
          next = a;
        }
        alt[cur] = next;

        // Le vent de la nouvelle altitude s'applique a la case courante.
        if (next > 0 && !lostAt[b]) {
          var w = 2 * ((next - 1) * R * C + r * C + c);
          var nr = r + problem.wind[w];
          if (nr < 0 || nr >= R) {
            lostAt[b] = turn;
            report('warning', turn, b, 'Ballon perdu : sorti de la grille par le ' +
              (nr < 0 ? 'haut' : 'bas') + ' depuis la case [' + r + ', ' + c + '].');
          } else {
            r = nr;
            c = ((c + problem.wind[w + 1]) % C + C) % C;
          }
        }
        row[cur] = r;
        col[cur] = c;

        if (next > 0 && !lostAt[b]) {
          for (var i = 0; i < offsets.length; i++) {
            var rr = r + offsets[i][0];
            if (rr < 0 || rr >= R) continue;
            var cc = (c + offsets[i][1]) % C;
            if (cc < 0) cc += C;
            var ti = targetIndex[rr * C + cc];
            if (ti >= 0 && coveredAt[ti] !== turn) { coveredAt[ti] = turn; score++; }
          }
        }
      }
      turnScore[turn] = score;
      total[turn] = total[turn - 1] + score;
    }

    for (var n = T; n < lines.length; n++) {
      if (lines[n].trim() !== '') {
        report('error', n + 1, null, 'Fichier trop long : ' + lines.length +
          ' lignes au lieu de ' + T + '.');
        break;
      }
      if (n === T) report('warning', n + 1, null, 'Ligne(s) vide(s) en fin de fichier.');
    }

    return {
      problem: problem, offsets: offsets,
      row: row, col: col, alt: alt, lostAt: lostAt,
      turnScore: turnScore, total: total,
      issues: issues, errorCount: counts.error, warningCount: counts.warning
    };
  }

  return {
    parseProblem: parseProblem,
    simulate: simulate,
    windAt: windAt,
    windRange: windRange,
    diskOffsets: diskOffsets,
    forEachCovered: forEachCovered
  };
});
