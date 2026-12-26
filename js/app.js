/* Interface : chargement des fichiers, animation et dessin. */
(function () {
  'use strict';

  var Sim = window.LoonSim;
  var I18n = window.LoonI18n, say = I18n.t;
  var $ = function (id) { return document.getElementById(id); };

  var COLORS = {
    cell: '#ffffff', grid: '#e3e7ee', area: '#bcd5f7',
    target: '#f0a43a', hit: '#1f9d55', ink: '#1c2330'
  };

  var state = {
    problem: null, solutionText: null, result: null,
    turn: 0, playing: false, selected: null, lastFrame: 0, cell: 0, hover: null,
    // Textes affiches, gardes sous forme de cle pour pouvoir changer de langue.
    problemName: { key: 'file.change' }, solutionName: { key: 'file.choose' }, message: null,
    wind: 0,          // altitude du calque des vents, 0 : masque
    windRange: null,
    windLayer: null   // image du calque, redessinee seulement si elle change
  };

  function altitudeColor(a) {
    var A = state.problem.A;
    var hue = A === 1 ? 260 : 190 + Math.round(150 * (a - 1) / (A - 1));
    return 'hsl(' + hue + ', 65%, 38%)';
  }

  function showTexts() {
    var p = state.problemName, s = state.solutionName, m = state.message;
    $('name-problem').textContent = say(p.key, p);
    $('name-solution').textContent = say(s.key, s);
    var text = !m ? '' : !m.code ? (m.key ? say(m.key, m) : m.message)
      : say('in.line', { line: m.line, message: say(m.code, m.args) });
    $('message').textContent = text;
    $('message').hidden = !text;
    $('play').textContent = say(state.playing ? 'time.pause' : 'time.play');
  }

  // message : rien, une erreur, ou { key, ... }.
  function showMessage(message) {
    state.message = message || null;
    showTexts();
  }

  /* --- Chargement --- */

  function setProblem(text, name, key) {
    var problem;
    try {
      problem = Sim.parseProblem(text);
    } catch (e) {
      // On ne garde pas l'affichage d'un probleme different de celui demande.
      state.problem = null;
      state.problemName = { key: 'file.refused', name: name };
      refresh();
      showMessage(e);
      return;
    }
    state.problem = problem;
    // Sans cle, le nom du fichier est affiche tel quel.
    state.problemName = { key: key || 'file.name', name: name };
    showMessage(null);
    refresh();
  }

  function setSolution(text, name) {
    state.solutionText = text;
    state.solutionName = { key: 'file.name', name: name };
    showTexts();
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
    buildWindControls();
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
      showMessage({ key: 'file.unreadable', message: e.message });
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
    state.solutionName = { key: 'file.choose' };
    setProblem(window.LOON_OFFICIAL, 'final_round.in', 'file.official');
  }

  $('load-official').addEventListener('click', loadOfficial);
  // Le lien direct ne telecharge pas en file:// : on passe par une copie en memoire.
  var copy = URL.createObjectURL(new Blob([window.LOON_OFFICIAL], { type: 'text/plain' }));
  document.querySelectorAll('.dl-problem').forEach(function (a) { a.href = copy; });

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
      summary = say('issues.nosolution');
    } else if (!res.errorCount && !res.warningCount) {
      summary = say('issues.none');
    } else {
      summary = say(res.errorCount ? 'issues.refused' : 'issues.count',
        { errors: res.errorCount, warnings: res.warningCount });
      if (res.errorCount + res.warningCount > res.issues.length) {
        summary += ' ' + say('issues.cut', { n: res.issues.length });
      }
    }
    $('issue-summary').textContent = summary;
    if (state.solutionText === null) return;
    res.issues.forEach(function (issue) {
      var li = document.createElement('li');
      li.className = issue.severity;
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = say('issues.' + issue.severity + (issue.balloon === null ? '' : '.balloon'),
        { turn: issue.turn, balloon: issue.balloon, message: say(issue.code, issue.args) });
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
    el.textContent = say('legend.altitude');
    var A = state.problem.A;
    for (var a = 1; a <= Math.min(A, 12); a++) {
      var s = document.createElement('span');
      s.textContent = a;
      s.style.background = altitudeColor(a);
      el.appendChild(s);
    }
    if (A > 12) el.appendChild(document.createTextNode(' ... ' + A));
  }

  /* --- Calque des vents --- */

  var ARROW_SPACING = 12; // pixels au moins entre deux fleches

  // Bleu (vent le plus faible de l'instance) vers rouge (le plus fort).
  function windColor(t) {
    return 'hsl(' + Math.round(240 * (1 - t)) + ', 85%, 42%)';
  }

  function buildWindOptions() {
    var select = $('wind');
    select.textContent = '';
    for (var a = 0; a <= state.problem.A; a++) {
      select.add(new Option(a === 0 ? say('wind.hidden') : say('wind.altitude', { a: a }), a));
    }
    select.value = state.wind;
  }

  function buildWindControls() {
    var p = state.problem;
    if (state.wind > p.A) state.wind = 0;
    buildWindOptions();
    state.windRange = Sim.windRange(p);
    state.windLayer = null;
    $('wind-min').textContent = state.windRange[0].toFixed(1);
    $('wind-max').textContent = state.windRange[1].toFixed(1);
    var stops = [0, 0.25, 0.5, 0.75, 1].map(windColor);
    document.querySelector('#wind-legend .gradient').style.background =
      'linear-gradient(to right, ' + stops.join(', ') + ')';
  }

  // Une fleche par bloc de step x step cases : le vent de la case centrale.
  function buildWindLayer() {
    var p = state.problem, s = state.cell, map = $('map');
    var step = Math.max(1, Math.ceil(ARROW_SPACING / s));
    var layer = document.createElement('canvas');
    layer.width = map.width;
    layer.height = map.height;
    var ctx = layer.getContext('2d');
    ctx.setTransform(map.width / (p.C * s), 0, 0, map.height / (p.R * s), 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    var min = state.windRange[0], span = state.windRange[1] - min;
    var BINS = 24, paths = [];
    for (var i = 0; i < BINS; i++) paths.push(new Path2D());
    var size = step * s;
    for (var r0 = 0; r0 < p.R; r0 += step) {
      for (var c0 = 0; c0 < p.C; c0 += step) {
        var r = Math.min(p.R - 1, r0 + Math.floor(step / 2));
        var c = Math.min(p.C - 1, c0 + Math.floor(step / 2));
        var w = Sim.windAt(p, state.wind, r, c);
        var speed = Math.sqrt(w[0] * w[0] + w[1] * w[1]);
        var t = span > 0 ? (speed - min) / span : 0;
        var path = paths[Math.round(t * (BINS - 1))];
        var x = (c + 0.5) * s, y = (r + 0.5) * s;
        if (speed === 0) { // pas de vent : un point
          path.moveTo(x - 0.5, y);
          path.lineTo(x + 0.5, y);
          continue;
        }
        var ux = w[1] / speed, uy = w[0] / speed; // colonne -> x, rangee -> y
        var half = size * (0.28 + 0.17 * t), head = size * 0.28;
        var tx = x + ux * half, ty = y + uy * half;
        path.moveTo(x - ux * half, y - uy * half);
        path.lineTo(tx, ty);
        path.moveTo(tx - head * (ux * 0.8 - uy * 0.6), ty - head * (uy * 0.8 + ux * 0.6));
        path.lineTo(tx, ty);
        path.lineTo(tx - head * (ux * 0.8 + uy * 0.6), ty - head * (uy * 0.8 - ux * 0.6));
      }
    }
    var width = Math.max(1.2, Math.min(size * 0.11, 2.5));
    paths.forEach(function (path, i) {
      ctx.strokeStyle = windColor(i / (BINS - 1));
      ctx.lineWidth = width;
      ctx.stroke(path);
    });
    state.windLayer = layer;
    $('wind-step').textContent = say(step === 1 ? 'wind.each' : 'wind.block', { n: step });
  }

  function setWind(altitude) {
    state.wind = altitude;
    state.windLayer = null;
    $('wind').value = altitude;
    render();
  }

  $('wind').addEventListener('change', function () { setWind(Number($('wind').value)); });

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
    state.windLayer = null;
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
    // Fond attenue sous le calque des vents, pour que les fleches ressortent.
    ctx.globalAlpha = state.wind ? 0.35 : 1;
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

    ctx.globalAlpha = 1;

    // Sous les ballons, qui restent au premier plan.
    if (state.wind) {
      if (!state.windLayer) buildWindLayer();
      ctx.drawImage(state.windLayer, 0, 0, p.C * s, p.R * s);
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
    $('wind-legend').hidden = !state.wind;
    var fleet = drawMap();

    $('slider').value = turn;
    $('turn').textContent = say('time.now', { turn: turn, total: p.T });
    $('covered').textContent = res.turnScore[turn] + ' / ' + p.L;
    $('score').textContent = res.total[turn];
    $('final').textContent = res.total[p.T];
    $('fleet').textContent = fleet.flying + ' / ' + fleet.grounded + ' / ' +
      (p.B - fleet.flying - fleet.grounded);
    var verdict = $('verdict');
    if (state.solutionText === null) {
      verdict.textContent = say('verdict.none');
      verdict.className = '';
    } else {
      verdict.textContent = say(res.errorCount ? 'verdict.invalid' : 'verdict.valid');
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
      tr.cells[3].textContent = say('balloons.' + status, { turn: res.lostAt[b] });
    }
    describeHover();
  }

  /* --- Survol --- */

  function describeHover() {
    var h = state.hover, p = state.problem;
    if (!h || h.r >= p.R || h.c >= p.C) return;
    var parts = [say('hover.cell', h)];
    if (p.targets.some(function (t) { return t[0] === h.r && t[1] === h.c; })) parts.push(say('hover.target'));
    var here = [];
    for (var b = 0; b < p.B; b++) {
      var i = state.turn * p.B + b;
      if (balloonStatus(b) === 'flying' && state.result.row[i] === h.r && state.result.col[i] === h.c) {
        here.push(b + ' (alt. ' + state.result.alt[i] + ')');
      }
    }
    if (here.length) parts.push(say('hover.balloons', { list: here.join(', ') }));
    var winds = [];
    for (var a = 1; a <= Math.min(p.A, 12); a++) {
      var w = Sim.windAt(p, a, h.r, h.c);
      winds.push(a + ':(' + w[0] + ', ' + w[1] + ')');
    }
    parts.push(say('hover.winds', { list: winds.join(' ') }));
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
    $('play').textContent = say('time.play');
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
    $('play').textContent = say('time.pause');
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
      End: function () { stop(); goTo(state.problem.T); },
      v: function () { setWind((state.wind + 1) % (state.problem.A + 1)); }
    };
    if (actions[e.key]) { e.preventDefault(); actions[e.key](); }
  });

  /* --- Langue --- */

  // Retraduit la page sans toucher au tour, au ballon suivi ni a la lecture.
  function translate() {
    I18n.apply();
    showTexts();
    document.querySelectorAll('.langs button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.lang === I18n.lang));
    });
    if (!state.problem) return;
    buildIssues();
    buildAltitudeLegend();
    buildWindOptions();
    state.windLayer = null; // la legende du calque est refaite avec lui
    render();
  }

  document.querySelectorAll('.langs button').forEach(function (b) {
    b.addEventListener('click', function () { I18n.set(b.lang); translate(); });
  });

  translate();
  loadOfficial();
})();
