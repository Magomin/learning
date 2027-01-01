// The scene of the lesson. An invented example: nine readings of a temperature sensor, T below, the sixth one a fault (60 °C).
// The three methods (z-score with threshold 3, IQR with factor 1.5, isolation forest and its score 2^(−path / c(n))) are the repo's lesson's;
// every figure is computed from T.
// On the nine: mean 26.22, standard deviation 12.0 (population, as the repo's X.std()), z(60) = 2.82, band mean ± 3 std = −9.8 to 62.2.
// On the eight normal ones: mean 22, standard deviation 1.22, z(60) = 31, band 18.3 to 25.7.
// Sorted: 20 21 21 22 22 23 23 24 60. Q1 = 21 (3rd), Q3 = 23 (7th), IQR 2, fences 18 and 26; with factor 3: 15 and 29.
// One random cut between 20 and 60 isolates 60 when it falls above 24: 36/40 = 90 %. Isolating 20 at the first cut: 1/40.
// One invented tree: cuts at 41, 22.6, 21.3, 20.4 isolate the reading at 20 in 4 cuts. c(9) = 2(ln 8 + 0.5772) − 16/9 = 3.54,
// scores 2^(−1/3.54) = 0.82 and 2^(−4/3.54) = 0.46.
// Five pictures at the same place, one per step: the readings (chart), the sorted readings (matrix), a zoom on the normal ones,
// the score against the number of cuts (curve), the two fences.
// Colours: blue = a normal reading, red = the fault, green = what a method calls normal, yellow = a doubtful new reading, ink dashes = a mean or a cut.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const T = [22, 21, 23, 20, 24, 60, 22, 21, 23]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const dots = (only = () => true) => T.map((t, i) => ({ dot: [i + 1, t], color: t > 30 ? 'red' : 'blue', r: 5 })).filter((m) => only(m.dot[1]))
const band = (lo, hi, x1 = 10) => [{ area: [[0, lo], [x1, lo], [x1, hi], [0, hi]], color: 'green' }, { seg: [[0, lo], [x1, lo]], color: 'green' }, { seg: [[0, hi], [x1, hi]], color: 'green' }]
const line = (y, label, x1 = 10) => ({ seg: [[0, y], [x1, y]], dash: true, label })
const FAULT = say(6.35, 56.5, '60 °C', 'red')
const score = (cuts) => 2 ** (-cuts / 3.5355)
window.SCENE = {
  nodes: {
    mes: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 10], y: [10, 68], ticks: { x: [1, 3, 6, 9], y: [20, 40, 60] }, axes: { x: 'mesure n°', y: '°C' } },
    tri: { at: [-1.2, -1.2], kind: 'matrix', cw: 38, size: 1.15, rows: [['1re', '2e', '3e', '4e', '5e', '6e', '7e', '8e', '9e'], [20, 21, 21, 22, 22, 23, 23, 24, 60]], label: 'mesures triées' },
    zoom: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 10], y: [19.4, 24.8], ticks: { x: [1, 4, 9], y: [20, 21, 22, 23, 24] }, axes: { x: 'mesure n°', y: '°C' } },
    note: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 8.5], y: [0, 1.15], ticks: { x: [1, 2, 4, 6, 8], y: [0.5, 1] }, axes: { x: 'coupes (moyenne)', y: 'score' },
      draw: [{ curve: Array.from({ length: 81 }, (_, i) => [i / 10, score(i / 10)]), color: 'ink' }] },
    seuil: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 11.5], y: [13, 32], ticks: { x: [1, 5, 10], y: [15, 18, 26, 29] }, axes: { x: 'mesure n°', y: '°C' } },
  },
  metrics: ['Méthode', 'Règle', 'La mesure à 60 °C'],
  steps: [
    { name: 'Neuf mesures, une panne', text: 'Un capteur de température, neuf mesures, un exemple inventé : huit tournent autour de 22 °C, la sixième vaut <b>60</b>. Une anomalie est rare et on n\'en a presque jamais d\'exemples étiquetés. Alors on fait l\'inverse d\'un classifier : on décrit ce qui est <b>normal</b>, et on signale ce qui s\'en écarte.',
      show: ['mes'], chart: { mes: [...dots(), FAULT, say(9.8, 27.5, 'les huit autres : 20 à 24', 'blue', 'end')] },
      metrics: { Méthode: '–', Règle: '–', 'La mesure à 60 °C': '–' } },
    { name: 'Z-score : elle passe', text: 'Le <i>z-score</i> compte à combien d\'écarts-types de la moyenne se trouve une mesure (l\'écart-type : l\'écart habituel autour de la moyenne). Sur les neuf : moyenne 26,22, écart-type 12,0. z = (60 − 26,22) / 12,0 = <b>2,82</b>. La règle signale au-delà de 3 : la panne passe pour normale.',
      show: ['mes'], chart: { mes: [...band(-9.8, 62.2), line(26.22), say(9.8, 29.5, 'moyenne 26,22', 'ink', 'end'), say(9.8, 64.5, 'normal jusqu\'à 62,2', 'green', 'end'), ...dots(), FAULT] },
      metrics: { Méthode: 'z-score', Règle: '|z| > 3', 'La mesure à 60 °C': ['z = 2,82 : ratée', 'bad'] } },
    { name: 'La panne a faussé la règle', text: 'Pourquoi ? Le 60 a tiré la moyenne de 22 à 26,22 et multiplié l\'écart-type par dix, de 1,22 à 12,0. Calculés sur les huit mesures saines : z = (60 − 22) / 1,22 = <b>31</b>, signalée sans hésiter. D\'où la bonne pratique : apprendre le normal sur une période qu\'on sait saine, puis noter les nouvelles mesures.',
      show: ['mes'], chart: { mes: [...band(18.3, 25.7), ...dots(), FAULT, say(9.8, 30, 'normal : 18,3 à 25,7', 'green', 'end')] },
      metrics: { Règle: 'appris sans elle', 'La mesure à 60 °C': ['z = 31 : signalée', 'good'] } },
    { name: 'IQR : trier, couper en quarts', text: 'Autre idée, qui tient même si la panne est dans les données. On trie les neuf mesures. <b>Q1</b>, la valeur au quart du rang, est la 3e : 21. <b>Q3</b>, aux trois quarts, est la 7e : 23. Leur écart, l\'<i>IQR</i> (<i>interquartile range</i>), vaut 23 − 21 = <b>2</b>. Que la 9e vaille 60 ou 6000, Q1 et Q3 ne bougent pas.',
      show: ['tri'], cells: { tri: { '1,2': 'on', '1,6': 'on', '1,8': 'hot' } }, badge: { tri: 'Q1 = 21 · Q3 = 23' },
      metrics: { Méthode: 'IQR', Règle: 'Q1 = 21, Q3 = 23', 'La mesure à 60 °C': '–' } },
    { name: 'Deux clôtures', text: 'On pose une clôture de chaque côté, à 1,5 fois l\'IQR : en bas Q1 − 1,5 × 2 = <b>18</b>, en haut Q3 + 1,5 × 2 = <b>26</b>. Tout ce qui sort est signalé : 60 est loin dehors, les huit autres sont dedans. La limite : une colonne à la fois, donc rien sur un point étrange seulement par la combinaison de deux colonnes.',
      show: ['mes'], chart: { mes: [...band(18, 26), ...dots(), FAULT, say(9.8, 30.5, 'entre 18 et 26 : normal', 'green', 'end')] },
      metrics: { Règle: 'hors de 18 à 26', 'La mesure à 60 °C': ['signalée', 'good'] } },
    { name: 'Isolation : une coupe au hasard', text: 'Troisième idée, qui marche avec beaucoup de colonnes : une anomalie est <b>facile à isoler</b>. On tire une coupe au hasard entre le minimum, 20, et le maximum, 60. Toute coupe au-dessus de 24 laisse le 60 seul de son côté : (60 − 24) / (60 − 20) = <b>90 %</b> des coupes. Ici elle tombe à 41.',
      show: ['mes'], chart: { mes: [{ area: [[0, 24], [10, 24], [10, 60], [0, 60]], color: 'grey' }, say(0.4, 50, '90 % des coupes isolent le 60'), line(41), say(0.4, 43.5, 'coupe à 41'), ...dots(), FAULT] },
      metrics: { Méthode: 'isolation', Règle: 'coupes au hasard', 'La mesure à 60 °C': 'seule en 1 coupe' } },
    { name: 'Un point normal : quatre coupes', text: 'Zoom sur les huit autres. Pour isoler la mesure à 20 °C il faut couper entre 20 et 21 : 1 chance sur 40 au premier coup. Dans cet arbre il a fallu <b>4 coupes</b> : 41, puis 22,6, 21,3 et 20,4, chacune tirée dans ce qui reste de son côté. Un point serré parmi ses voisins demande beaucoup de coupes.',
      show: ['zoom'], chart: { zoom: [line(22.6), say(6, 22.82, 'coupe 2'), line(21.3), say(6, 21.52, 'coupe 3'), line(20.4), say(6, 20.62, 'coupe 4'), ...dots((t) => t < 30), say(3.7, 19.95, 'seule : 4 coupes', 'blue', 'end')] },
      metrics: { Règle: 'peu de coupes', 'La mesure à 60 °C': 'seule en 1 coupe' } },
    { name: 'La forêt et son score', text: 'Une <i>isolation forest</i> tire cent arbres de coupes comme celui-là et fait, pour chaque point, la moyenne de son nombre de coupes. Elle la range entre 0 et 1 : score = 2 puissance (−coupes / 3,54), où 3,54 est la profondeur attendue pour 9 points. 1 coupe : <b>0,82</b>, vers 1, anomalie. 4 coupes : <b>0,46</b>, vers 0,5, normal.',
      show: ['note'], chart: { note: [{ seg: [[0, 0.5], [8.5, 0.5]], dash: true, color: 'grey' }, { dot: [1, score(1)], color: 'red' }, say(1.25, 0.9, 'le 60 : 1 coupe, score 0,82', 'red'), { dot: [4, score(4)], color: 'blue' }, say(4.2, 0.58, 'le 20 : 4 coupes, score 0,46', 'blue')] },
      metrics: { Règle: 'score de 0 à 1', 'La mesure à 60 °C': ['score 0,82', 'good'] } },
    { name: 'Le seuil est un choix', text: 'Une dixième mesure arrive : <b>27 °C</b>. Avec le facteur 1,5 la clôture haute est à 26 : signalée. Avec le facteur 3 elle monte à 23 + 3 × 2 = 29 : elle passe. Seuil bas, plus de fausses alertes ; seuil haut, plus de pannes ratées. On tranche selon ce que coûte chacune, pas selon un chiffre par défaut.',
      show: ['seuil'], chart: { seuil: [...band(18, 26, 11.5), { seg: [[0, 15], [11.5, 15]], dash: true, color: 'green' }, { seg: [[0, 29], [11.5, 29]], dash: true, color: 'green' }, say(0.3, 29.9, 'facteur 3 : 15 à 29', 'green'), say(0.3, 26.9, 'facteur 1,5 : 18 à 26', 'green'),
        ...dots((t) => t < 30), { dot: [10, 27], color: 'yellow', r: 6 }, say(9.7, 27.5, '27 °C', 'yellow', 'end')] },
      metrics: { Méthode: 'IQR, deux seuils', Règle: 'facteur 1,5 ou 3', 'La mesure à 60 °C': 'signalée par les deux' } },
  ],
}
}
