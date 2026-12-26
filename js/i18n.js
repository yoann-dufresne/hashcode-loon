/*
 * Textes en francais et en anglais, et choix de la langue. A charger dans <head>.
 * Meme convention que les autres visualiseurs Hash Code (meme cle de stockage) :
 * ?lang=en dans l'adresse, puis dernier choix, puis langue du navigateur.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(null);
  else root.LoonI18n = factory(root);
})(typeof self !== 'undefined' ? self : this, function (window) {
  'use strict';

  var LANGS = ['fr', 'en'];
  var texts = {
    fr: {
      'title': 'Loon - visualiseur de solutions (Hash Code 2015)',
      'subtitle': 'visualiseur de solutions, finale du Hash Code 2015',
      'nav.all': 'Tous les sujets Hash Code',
      'nav.lang': 'Langue',
      'file.problem': "Fichier d'entr\u00e9e",
      'file.solution': 'Fichier de solution',
      'file.name': '{name}',
      'file.change': 'changer : choisir ou d\u00e9poser',
      'file.choose': 'choisir ou d\u00e9poser',
      'file.official': '{name} (officiel)',
      'file.refused': '{name} (refus\u00e9)',
      'file.unreadable': 'Lecture impossible : {message}',
      'load.official': 'Instance officielle 2015',
      'load.example': 'Petite d\u00e9monstration',
      'time.first': 'D\u00e9but (Origine)',
      'time.prev': 'Tour pr\u00e9c\u00e9dent (fl\u00e8che gauche)',
      'time.playpause': 'Lecture ou pause (espace)',
      'time.play': 'Lecture',
      'time.pause': 'Pause',
      'time.next': 'Tour suivant (fl\u00e8che droite)',
      'time.last': 'Fin (Fin)',
      'time.slider': 'Tour',
      'time.now': 'Tour {turn} / {total}',
      'speed': 'Vitesse',
      'speed.rate': '{n} tours/s',
      'wind': 'Vent',
      'wind.title': 'Calque des vents (touche V)',
      'wind.hidden': 'masqu\u00e9',
      'wind.altitude': 'altitude {a}',
      'wind.legend': 'Force du vent, en cases par tour :',
      'wind.each': '(une fl\u00e8che par case)',
      'wind.block': '(une fl\u00e8che pour {n} x {n} cases, zoomer pour le d\u00e9tail)',
      'zoom': 'Zoom',
      'zoom.fit': 'ajust\u00e9',
      'stat.covered': 'Cibles couvertes \u00e0 ce tour',
      'stat.score': 'Score cumul\u00e9',
      'stat.final': 'Score final',
      'stat.fleet': 'Ballons en vol / au sol / perdus',
      'stat.verdict': 'Verdict',
      'verdict.none': 'sans solution',
      'verdict.valid': 'valide',
      'verdict.invalid': 'invalide',
      'map.label': 'Grille',
      'map.hover': "Survoler la grille pour le d\u00e9tail d'une case.",
      'legend.target': 'cible non couverte',
      'legend.hit': 'cible couverte',
      'legend.area': 'zone couverte hors cible',
      'legend.start': 'd\u00e9part',
      'legend.altitude': 'altitude des ballons :',
      'issues.title': 'Probl\u00e8mes',
      'issues.nosolution': 'Aucune solution charg\u00e9e.',
      'issues.none': 'Aucun probl\u00e8me.',
      'issues.count': '{errors} erreur(s), {warnings} avertissement(s).',
      'issues.refused': '{errors} erreur(s) (solution refus\u00e9e), {warnings} avertissement(s). Les mouvements interdits sont ignor\u00e9s ; les scores sont indicatifs.',
      'issues.cut': 'Seuls les {n} premiers sont list\u00e9s.',
      'issues.error': 'Erreur - Tour {turn} : {message}',
      'issues.error.balloon': 'Erreur - Tour {turn}, ballon {balloon} : {message}',
      'issues.warning': 'Avertissement - Tour {turn} : {message}',
      'issues.warning.balloon': 'Avertissement - Tour {turn}, ballon {balloon} : {message}',
      'balloons.title': 'Ballons',
      'balloons.balloon': 'Ballon',
      'balloons.altitude': 'Altitude',
      'balloons.cell': 'Case [r, c]',
      'balloons.status': '\u00c9tat',
      'balloons.lost': 'perdu au tour {turn}',
      'balloons.ground': 'au sol',
      'balloons.flying': 'en vol',
      'hover.cell': 'Case [{r}, {c}]',
      'hover.target': 'cible',
      'hover.balloons': 'ballon(s) {list}',
      'hover.winds': 'vents (rang\u00e9e, colonne) par altitude {list}',
      'in.line': "Fichier d'entr\u00e9e, ligne {line} : {message}",
      'in.end': 'fin de fichier inattendue ({what} attendu).',
      'in.count': '{expected} entiers attendus ({what}), {found} trouv\u00e9s.',
      'in.int': "\"{value}\" n'est pas un entier.",
      'in.range': '{name} = {value} hors de [{min}, {max}].',
      'in.range.what': '{what} = {value} hors de [{min}, {max}].',
      'in.grid': 'grille trop grande pour le navigateur (R*C*A).',
      'in.states': 'trop de ballons et de tours pour le navigateur.',
      'in.duplicate': 'case cible en double.',
      'in.extra': 'contenu en trop apr\u00e8s les vents.',
      'what.start': 'case de d\u00e9part',
      'what.target': 'case cible',
      'what.winds': 'vents, altitude {a}, rang\u00e9e {r}',
      'what.startr': 'r de d\u00e9part',
      'what.startc': 'c de d\u00e9part',
      'what.row': 'ligne de la cible',
      'what.col': 'colonne de la cible',
      'what.wind': 'vent',
      'out.short': 'Fichier trop court : {lines} ligne(s) au lieu de {T}.',
      'out.count': 'Ligne mal form\u00e9e : {found} valeur(s) au lieu de {B}.',
      'out.spacing': "Espaces en trop ou tabulations (l'\u00e9nonc\u00e9 demande une seule espace).",
      'out.value': "Ligne mal form\u00e9e : \"{value}\" n'est pas -1, 0 ou 1.",
      'out.grounded': "Altitude hors limites : descente d'un ballon non lanc\u00e9.",
      'out.altitude': 'Altitude hors limites : {next} demand\u00e9e, permis de 1 \u00e0 {A}.',
      'out.lost.top': 'Ballon perdu : sorti de la grille par le haut depuis la case [{r}, {c}].',
      'out.lost.bottom': 'Ballon perdu : sorti de la grille par le bas depuis la case [{r}, {c}].',
      'out.long': 'Fichier trop long : {lines} lignes au lieu de {T}.',
      'out.blank': 'Ligne(s) vide(s) en fin de fichier.'
    },
    en: {
      'title': 'Loon - solution visualizer (Hash Code 2015)',
      'subtitle': 'solution visualizer, Hash Code 2015 final round',
      'nav.all': 'All Hash Code problems',
      'nav.lang': 'Language',
      'file.problem': 'Input file',
      'file.solution': 'Solution file',
      'file.name': '{name}',
      'file.change': 'change: choose or drop',
      'file.choose': 'choose or drop',
      'file.official': '{name} (official)',
      'file.refused': '{name} (rejected)',
      'file.unreadable': 'Could not read the file: {message}',
      'load.official': 'Official 2015 data set',
      'load.example': 'Small demo',
      'time.first': 'Start (Home)',
      'time.prev': 'Previous turn (left arrow)',
      'time.playpause': 'Play or pause (space)',
      'time.play': 'Play',
      'time.pause': 'Pause',
      'time.next': 'Next turn (right arrow)',
      'time.last': 'End (End)',
      'time.slider': 'Turn',
      'time.now': 'Turn {turn} / {total}',
      'speed': 'Speed',
      'speed.rate': '{n} turns/s',
      'wind': 'Wind',
      'wind.title': 'Wind layer (V key)',
      'wind.hidden': 'hidden',
      'wind.altitude': 'altitude {a}',
      'wind.legend': 'Wind strength, in cells per turn:',
      'wind.each': '(one arrow per cell)',
      'wind.block': '(one arrow per {n} x {n} cells, zoom in for details)',
      'zoom': 'Zoom',
      'zoom.fit': 'fit',
      'stat.covered': 'Targets covered this turn',
      'stat.score': 'Score so far',
      'stat.final': 'Final score',
      'stat.fleet': 'Balloons flying / grounded / lost',
      'stat.verdict': 'Verdict',
      'verdict.none': 'no solution',
      'verdict.valid': 'valid',
      'verdict.invalid': 'invalid',
      'map.label': 'Grid',
      'map.hover': 'Hover over the grid to inspect a cell.',
      'legend.target': 'target not covered',
      'legend.hit': 'target covered',
      'legend.area': 'covered area without target',
      'legend.start': 'start',
      'legend.altitude': 'balloon altitude:',
      'issues.title': 'Issues',
      'issues.nosolution': 'No solution loaded.',
      'issues.none': 'No issues.',
      'issues.count': '{errors} error(s), {warnings} warning(s).',
      'issues.refused': '{errors} error(s) (solution rejected), {warnings} warning(s). Forbidden moves are ignored; scores are only indicative.',
      'issues.cut': 'Only the first {n} are listed.',
      'issues.error': 'Error - Turn {turn}: {message}',
      'issues.error.balloon': 'Error - Turn {turn}, balloon {balloon}: {message}',
      'issues.warning': 'Warning - Turn {turn}: {message}',
      'issues.warning.balloon': 'Warning - Turn {turn}, balloon {balloon}: {message}',
      'balloons.title': 'Balloons',
      'balloons.balloon': 'Balloon',
      'balloons.altitude': 'Altitude',
      'balloons.cell': 'Cell [r, c]',
      'balloons.status': 'Status',
      'balloons.lost': 'lost on turn {turn}',
      'balloons.ground': 'grounded',
      'balloons.flying': 'flying',
      'hover.cell': 'Cell [{r}, {c}]',
      'hover.target': 'target',
      'hover.balloons': 'balloon(s) {list}',
      'hover.winds': 'winds (row, column) by altitude {list}',
      'in.line': 'Input file, line {line}: {message}',
      'in.end': 'unexpected end of file (expected {what}).',
      'in.count': 'expected {expected} integers ({what}), found {found}.',
      'in.int': '"{value}" is not an integer.',
      'in.range': '{name} = {value} is outside [{min}, {max}].',
      'in.range.what': '{what} = {value} is outside [{min}, {max}].',
      'in.grid': 'grid too large for the browser (R*C*A).',
      'in.states': 'too many balloons and turns for the browser.',
      'in.duplicate': 'duplicate target cell.',
      'in.extra': 'unexpected content after the winds.',
      'what.start': 'start cell',
      'what.target': 'target cell',
      'what.winds': 'winds, altitude {a}, row {r}',
      'what.startr': 'start r',
      'what.startc': 'start c',
      'what.row': 'target row',
      'what.col': 'target column',
      'what.wind': 'wind',
      'out.short': 'File too short: {lines} line(s) instead of {T}.',
      'out.count': 'Malformed line: {found} value(s) instead of {B}.',
      'out.spacing': 'Extra spaces or tabs (the statement asks for single spaces).',
      'out.value': 'Malformed line: "{value}" is not -1, 0 or 1.',
      'out.grounded': 'Altitude out of bounds: cannot descend a balloon that has not been launched.',
      'out.altitude': 'Altitude out of bounds: {next} requested, allowed range is 1 to {A}.',
      'out.lost.top': 'Balloon lost: left the grid through the top from cell [{r}, {c}].',
      'out.lost.bottom': 'Balloon lost: left the grid through the bottom from cell [{r}, {c}].',
      'out.long': 'File too long: {lines} lines instead of {T}.',
      'out.blank': 'Blank line(s) at the end of the file.'
    }
  };
  var api = { lang: 'fr', langs: LANGS, texts: texts };

  /*
   * Texte de la cle, dans la langue courante ou dans celle donnee. L'argument
   * "what" peut etre une cle, traduite avec les memes arguments.
   */
  api.t = function (key, args, lang) {
    var dict = texts[lang || api.lang];
    return dict[key].replace(/\{(\w+)\}/g, function (all, name) {
      if (!args || args[name] === undefined) return all;
      var value = String(args[name]);
      return name === 'what' && dict[value] ? api.t(value, args, lang) : value;
    });
  };

  if (!window) return api;

  function stored() {
    try { return window.localStorage.getItem('hc-lang'); } catch (e) { return null; }
  }

  function pick() {
    var asked = new URLSearchParams(window.location.search).get('lang');
    var nav = (window.navigator.language || 'fr').slice(0, 2) === 'fr' ? 'fr' : 'en';
    return [asked, stored(), nav].find(function (l) { return LANGS.indexOf(l) >= 0; });
  }

  /* Attribut data-t : cle du texte ; data-t-title, data-t-label : infobulle, nom accessible. */
  api.apply = function () {
    window.document.querySelectorAll('[data-t], [data-t-title], [data-t-label]').forEach(function (el) {
      if (el.dataset.t) el.textContent = api.t(el.dataset.t, el.dataset);
      if (el.dataset.tTitle) el.title = api.t(el.dataset.tTitle);
      if (el.dataset.tLabel) el.setAttribute('aria-label', api.t(el.dataset.tLabel));
    });
  };

  api.set = function (lang) {
    api.lang = lang;
    window.document.documentElement.lang = lang;
    try { window.localStorage.setItem('hc-lang', lang); } catch (e) { /* navigation privee */ }
    var url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      try { window.history.replaceState(null, '', url); } catch (e) { /* file:// */ }
    }
  };

  api.lang = pick();
  window.document.documentElement.lang = api.lang;
  return api;
});
