/* Interface : chargement des fichiers, animation et dessin. */
(function () {
  'use strict';

  var Sim = window.LoonSim;
  var $ = function (id) { return document.getElementById(id); };

  var COLORS = {
    cell: '#ffffff', grid: '#e3e7ee', area: '#bcd5f7',
    target: '#f0a43a', hit: '#1f9d55', ink: '#1c2330'
  };

  var state = {
    problem: null, solutionText: null, result: null,
    turn: 0, playing: false, selected: null, lastFrame: 0, cell: 0, hover: null
  };

  function altitudeColor(a) {
    var A = state.problem.A;
    var hue = A === 1 ? 260 : 190 + Math.round(150 * (a - 1) / (A - 1));
    return 'hsl(' + hue + ', 65%, 38%)';
  }

  function showMessage(text) {
    $('message').textContent = text || '';
    $('message').hidden = !text;
  }

  /* --- Chargement --- */

  function setProblem(text, name) {
    var problem;
    try {
      problem = Sim.parseProblem(text);
    } catch (e) {
      // On ne garde pas l'affichage d'un probleme different de celui demande.
      state.problem = null;
      $('name-problem').textContent = name + ' (refus\u00e9)';
      refresh();
      showMessage(e.message);
      return;
    }
    state.problem = problem;
    $('name-problem').textContent = name;
    showMessage('');
    refresh();
  }

  function setSolution(text, name) {
    state.solutionText = text;
    $('name-solution').textContent = name;
    refresh();
  }

  function refresh() {
    stop();
    state.turn = 0;
    state.selected = null;
    state.result = null;
    var p = state.problem;
    if (!p) { $('viewer').hidden = true; return; }
    // Sans solution, on montre la grille avec des ballons qui restent au sol.
    var text = state.solutionText;
    if (text === null) text = new Array(p.T + 1).join(new Array(p.B).fill(0).join(' ') + '\n');
    state.result = Sim.simulate(p, text);
    $('viewer').hidden = false;
    // Tant qu'aucune solution n'est chargee, la page ne montre aucun ballon.
    document.querySelectorAll('.needs-solution').forEach(function (el) {
      el.hidden = state.solutionText === null;
    });
    $('slider').max = p.T;
    buildBalloonTable();
    buildIssues();
    buildAltitudeLegend();
    resize();
    render();
  }

  function looksLikeProblem(text, name) {
    try {
      Sim.parseProblem(text);
      return true;
    } catch (e) {
      return /\.in$/i.test(name);
    }
  }

  function readFiles(files, kind) {
    var list = Array.prototype.slice.call(files);
    Promise.all(list.map(function (f) {
      return f.text().then(function (text) {
        var k = kind || (looksLikeProblem(text, f.name) ? 'problem' : 'solution');
        return { kind: k, text: text, name: f.name };
      });
    })).then(function (loaded) {
      // Le probleme d'abord, pour que la solution soit rejouee sur le bon.
      loaded.sort(function (x, y) { return (x.kind === 'problem' ? 0 : 1) - (y.kind === 'problem' ? 0 : 1); });
      loaded.forEach(function (l) {
        (l.kind === 'problem' ? setProblem : setSolution)(l.text, l.name);
      });
    }).catch(function (e) {
      showMessage('Lecture impossible : ' + e.message);
    });
  }

  ['problem', 'solution'].forEach(function (kind) {
    var input = $('file-' + kind);
    input.addEventListener('change', function () {
      if (input.files.length) readFiles(input.files, kind);
      input.value = ''; // permet de recharger le meme fichier apres modification
    });
    var zone = $('drop-' + kind);
    zone.addEventListener('dragover', function () { zone.classList.add('over'); });
    zone.addEventListener('dragleave', function () { zone.classList.remove('over'); });
  });

  document.addEventListener('dragover', function (e) { e.preventDefault(); });
  document.addEventListener('drop', function (e) {
    e.preventDefault();
    var zone = e.target.closest ? e.target.closest('.drop') : null;
    document.querySelectorAll('.drop').forEach(function (z) { z.classList.remove('over'); });
    var files = e.dataTransfer.files;
    if (!files.length) return;
    // Une zone impose le type ; ailleurs, ou avec deux fichiers, on le devine.
    var kind = zone && files.length === 1 ? zone.id.replace('drop-', '') : null;
    readFiles(files, kind);
  });

  function loadOfficial() {
    state.solutionText = null;
    $('name-solution').textContent = 'choisir ou d\u00e9poser';
    setProblem(window.LOON_OFFICIAL, 'final_round.in (officiel)');
  }

  $('load-official').addEventListener('click', loadOfficial);
  // Le lien direct ne telecharge pas en file:// : on passe par une copie en memoire.
  $('dl-problem').href = URL.createObjectURL(new Blob([window.LOON_OFFICIAL], { type: 'text/plain' }));

  $('load-example').addEventListener('click', function () {
    state.solutionText = null;
    setProblem(window.LOON_EXAMPLE.problem, 'exemple.in');
    setSolution(window.LOON_EXAMPLE.solution, 'exemple.out');
  });

  /* --- Panneaux --- */

  function buildBalloonTable() {
    var body = $('balloons');
    body.textContent = '';
    for (var b = 0; b < state.problem.B; b++) {
      var tr = document.createElement('tr');
      tr.tabIndex = 0;
      tr.dataset.balloon = b;
      for (var i = 0; i < 4; i++) tr.appendChild(document.createElement('td'));
      tr.cells[0].textContent = b;
      body.appendChild(tr);
    }
  }

  function select(b) {
    state.selected = state.selected === b ? null : b;
    render();
  }

  $('balloons').addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (tr) select(Number(tr.dataset.balloon));
  });
  $('balloons').addEventListener('keydown', function (e) {
    var tr = e.target.closest('tr');
    if (tr && e.key === 'Enter') select(Number(tr.dataset.balloon));
  });

  function buildIssues() {
    var res = state.result;
    var list = $('issues');
    list.textContent = '';
    var summary;
    if (state.solutionText === null) {
      summary = 'Aucune solution charg\u00e9e.';
    } else if (!res.errorCount && !res.warningCount) {
      summary = 'Aucun probl\u00e8me.';
    } else {
      summary = res.errorCount + ' erreur(s)' + (res.errorCount ? ' (solution refus\u00e9e)' : '') +
        ', ' + res.warningCount + ' avertissement(s).';
      if (res.errorCount) summary += ' Les mouvements interdits sont ignor\u00e9s ; les scores sont indicatifs.';
      if (res.errorCount + res.warningCount > res.issues.length) {
        summary += ' Seuls les ' + res.issues.length + ' premiers sont list\u00e9s.';
      }
    }
    $('issue-summary').textContent = summary;
    if (state.solutionText === null) return;
    res.issues.forEach(function (issue) {
      var li = document.createElement('li');
      li.className = issue.severity;
      var button = document.createElement('button');
      button.type = 'button';
      var where = 'Tour ' + issue.turn + (issue.balloon === null ? '' : ', ballon ' + issue.balloon);
      button.textContent = (issue.severity === 'error' ? 'Erreur - ' : 'Avertissement - ') +
        where + ' : ' + issue.message;
      button.addEventListener('click', function () {
        stop();
        if (issue.balloon !== null && issue.balloon < state.problem.B) state.selected = issue.balloon;
        goTo(issue.turn);
      });
      li.appendChild(button);
      list.appendChild(li);
    });
  }

  function buildAltitudeLegend() {
    var el = $('altitudes');
    el.textContent = 'altitude des ballons :';
    var A = state.problem.A;
    for (var a = 1; a <= Math.min(A, 12); a++) {
      var s = document.createElement('span');
      s.textContent = a;
      s.style.background = altitudeColor(a);
      el.appendChild(s);
    }
    if (A > 12) el.appendChild(document.createTextNode(' ... ' + A));
  }

  /* --- Dessin --- */

  function resize() {
    var p = state.problem;
    if (!p) return;
    var wrap = $('map').parentNode;
    var fit = Math.min(wrap.clientWidth / p.C, window.innerHeight * 0.7 / p.R, 40);
    state.cell = Math.max(fit, 1) * Number($('zoom').value);
    var ratio = window.devicePixelRatio || 1;
    var canvas = $('map');
    // Les navigateurs refusent les canevas trop grands.
    state.cell = Math.min(state.cell, 16000 / (ratio * Math.max(p.R, p.C)));
    canvas.style.width = p.C * state.cell + 'px';
    canvas.style.height = p.R * state.cell + 'px';
    canvas.width = Math.round(p.C * state.cell * ratio);
    canvas.height = Math.round(p.R * state.cell * ratio);
  }

  function balloonStatus(b) {
    var res = state.result, i = state.turn * state.problem.B + b;
    var lost = res.lostAt[b];
    if (lost && lost <= state.turn) return 'lost';
    return res.alt[i] === 0 ? 'ground' : 'flying';
  }

  function drawMap() {
    var p = state.problem, res = state.result, s = state.cell;
    var canvas = $('map');
    var ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / (p.C * s), 0, 0, canvas.height / (p.R * s), 0, 0);

    function fill(r, c, color) {
      ctx.fillStyle = color;
      ctx.fillRect(c * s, r * s, s + 0.3, s + 0.3);
    }

    ctx.fillStyle = COLORS.cell;
    ctx.fillRect(0, 0, p.C * s, p.R * s);

    var covered = new Uint8Array(p.R * p.C);
    var flying = [];
    var grounded = 0;
    for (var b = 0; b < p.B; b++) {
      var status = balloonStatus(b);
      if (status === 'ground') grounded++;
      if (status !== 'flying') continue;
      var i = state.turn * p.B + b;
      var f = { b: b, r: res.row[i], c: res.col[i], a: res.alt[i] };
      flying.push(f);
      Sim.forEachCovered(p, res.offsets, f.r, f.c, function (r, c) { covered[r * p.C + c] = 1; });
    }
    for (var k = 0; k < covered.length; k++) {
      if (covered[k]) fill(Math.floor(k / p.C), k % p.C, COLORS.area);
    }
    p.targets.forEach(function (t) {
      fill(t[0], t[1], covered[t[0] * p.C + t[1]] ? COLORS.hit : COLORS.target);
    });

    if (s >= 7) {
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var x = 0; x <= p.C; x++) { ctx.moveTo(x * s, 0); ctx.lineTo(x * s, p.R * s); }
      for (var y = 0; y <= p.R; y++) { ctx.moveTo(0, y * s); ctx.lineTo(p.C * s, y * s); }
      ctx.stroke();
    }

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(p.start[1] * s, p.start[0] * s, s, s);

    // Plusieurs ballons sur une case : un seul disque, avec leur nombre.
    var byCell = new Map();
    flying.forEach(function (f) {
      var key = f.r * p.C + f.c;
      if (!byCell.has(key)) byCell.set(key, []);
      byCell.get(key).push(f);
    });
    var radius = Math.max(s * 0.42, 5);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    byCell.forEach(function (group) {
      var f = group.find(function (g) { return g.b === state.selected; }) || group[0];
      var cx = (f.c + 0.5) * s, cy = (f.r + 0.5) * s;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = altitudeColor(f.a);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (radius >= 6) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold ' + Math.min(radius * 1.2, 16) + 'px system-ui, sans-serif';
        ctx.fillText(String(f.a), cx, cy);
      }
      if (group.length > 1) {
        ctx.fillStyle = COLORS.ink;
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText('x' + group.length, cx + radius + 5, cy - radius);
      }
      if (group.some(function (g) { return g.b === state.selected; })) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 4, 0, 2 * Math.PI);
        ctx.strokeStyle = COLORS.ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    });
    return { flying: flying.length, grounded: grounded };
  }

  function render() {
    var p = state.problem, res = state.result;
    if (!p) return;
    var turn = state.turn;
    var fleet = drawMap();

    $('slider').value = turn;
    $('turn').textContent = 'Tour ' + turn + ' / ' + p.T;
    $('covered').textContent = res.turnScore[turn] + ' / ' + p.L;
    $('score').textContent = res.total[turn];
    $('final').textContent = res.total[p.T];
    $('fleet').textContent = fleet.flying + ' / ' + fleet.grounded + ' / ' +
      (p.B - fleet.flying - fleet.grounded);
    var verdict = $('verdict');
    if (state.solutionText === null) {
      verdict.textContent = 'sans solution';
      verdict.className = '';
    } else {
      verdict.textContent = res.errorCount ? 'invalide' : 'valide';
      verdict.className = res.errorCount ? 'invalid' : 'valid';
    }

    var rows = $('balloons').rows;
    for (var b = 0; b < p.B; b++) {
      var i = turn * p.B + b;
      var status = balloonStatus(b);
      var tr = rows[b];
      tr.className = (status === 'lost' ? 'lost ' : '') + (state.selected === b ? 'selected' : '');
      tr.cells[1].textContent = status === 'lost' ? '-' : res.alt[i];
      tr.cells[2].textContent = status === 'lost' ? '-' : '[' + res.row[i] + ', ' + res.col[i] + ']';
      tr.cells[3].textContent = status === 'lost' ? 'perdu au tour ' + res.lostAt[b]
        : status === 'ground' ? 'au sol' : 'en vol';
    }
    describeHover();
  }

  /* --- Survol --- */

  function describeHover() {
    var h = state.hover, p = state.problem;
    if (!h || h.r >= p.R || h.c >= p.C) return;
    var parts = ['Case [' + h.r + ', ' + h.c + ']'];
    if (p.targets.some(function (t) { return t[0] === h.r && t[1] === h.c; })) parts.push('cible');
    var here = [];
    for (var b = 0; b < p.B; b++) {
      var i = state.turn * p.B + b;
      if (balloonStatus(b) === 'flying' && state.result.row[i] === h.r && state.result.col[i] === h.c) {
        here.push(b + ' (alt. ' + state.result.alt[i] + ')');
      }
    }
    if (here.length) parts.push('ballon(s) ' + here.join(', '));
    var winds = [];
    for (var a = 1; a <= Math.min(p.A, 12); a++) {
      var w = Sim.windAt(p, a, h.r, h.c);
      winds.push(a + ':(' + w[0] + ', ' + w[1] + ')');
    }
    parts.push('vents (rang\u00e9e, colonne) par altitude ' + winds.join(' '));
    $('hover').textContent = parts.join(' - ');
  }

  function cellUnder(e) {
    var box = $('map').getBoundingClientRect();
    return {
      r: Math.floor((e.clientY - box.top) / state.cell),
      c: Math.floor((e.clientX - box.left) / state.cell)
    };
  }

  $('map').addEventListener('mousemove', function (e) {
    state.hover = cellUnder(e);
    describeHover();
  });

  $('map').addEventListener('click', function (e) {
    var h = cellUnder(e), p = state.problem;
    for (var b = 0; b < p.B; b++) {
      var i = state.turn * p.B + b;
      if (balloonStatus(b) === 'flying' && state.result.row[i] === h.r && state.result.col[i] === h.c) {
        select(b);
        return;
      }
    }
  });

  /* --- Temps --- */

  function goTo(turn) {
    if (!state.problem) return;
    state.turn = Math.max(0, Math.min(state.problem.T, turn));
    render();
  }

  function stop() {
    state.playing = false;
    $('play').textContent = 'Lecture';
  }

  function frame(now) {
    if (!state.playing) return;
    var steps = Math.floor((now - state.lastFrame) * Number($('speed').value) / 1000);
    if (steps > 0) {
      state.lastFrame = now;
      goTo(state.turn + steps);
      if (state.turn >= state.problem.T) { stop(); return; }
    }
    requestAnimationFrame(frame);
  }

  function togglePlay() {
    if (state.playing) { stop(); return; }
    if (state.turn >= state.problem.T) goTo(0);
    state.playing = true;
    state.lastFrame = performance.now();
    $('play').textContent = 'Pause';
    requestAnimationFrame(frame);
  }

  $('play').addEventListener('click', togglePlay);
  $('first').addEventListener('click', function () { stop(); goTo(0); });
  $('prev').addEventListener('click', function () { stop(); goTo(state.turn - 1); });
  $('next').addEventListener('click', function () { stop(); goTo(state.turn + 1); });
  $('last').addEventListener('click', function () { stop(); goTo(state.problem.T); });
  $('slider').addEventListener('input', function () { stop(); goTo(Number($('slider').value)); });
  $('zoom').addEventListener('change', function () { resize(); render(); });
  window.addEventListener('resize', function () { resize(); render(); });

  document.addEventListener('keydown', function (e) {
    if (!state.problem || e.ctrlKey || e.altKey || e.metaKey) return;
    // Les champs et boutons gardent leur comportement clavier.
    if (/^(INPUT|SELECT|BUTTON)$/.test(e.target.tagName)) return;
    var actions = {
      ' ': togglePlay,
      ArrowLeft: function () { stop(); goTo(state.turn - 1); },
      ArrowRight: function () { stop(); goTo(state.turn + 1); },
      Home: function () { stop(); goTo(0); },
      End: function () { stop(); goTo(state.problem.T); }
    };
    if (actions[e.key]) { e.preventDefault(); actions[e.key](); }
  });

  loadOfficial();
})();
