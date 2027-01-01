// The scene of the lesson: grading a fraud detector. An invented example: 100 transactions, 10 of them frauds;
// the model catches 6 frauds, misses 4, raises 2 false alarms and clears 88 normal ones. The formulas are those of the repo's lesson.
// Recomputed here: accuracy (6 + 88) / 100 = 0.94, precision 6 / 8 = 0.75, recall 6 / 10 = 0.6, F1 = 2 × 0.75 × 0.6 / 1.35 = 0.667;
// the model that always answers « normal »: accuracy 0.9, recall 0. The five fold scores (18, 19, 17, 18, 18 right out of 20) are invented too; their mean is 0.9.
// The picture: the confusion matrix as a matrix (green = right answers, red = mistakes; only the cells a formula uses are tinted),
// the metrics as bars under it (blue = the model, grey = the one that always says « normal »), then the five folds as a grid and their scores as bars.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const HEAD = ['', 'dit fraude', 'dit normal']
const CM = [HEAD, ['fraude', 6, 4], ['normale', 2, 88]], NO = [HEAD, ['fraude', 0, 10], ['normale', 0, 90]]
const ALL = { '1,1': 'ok', '2,2': 'ok', '1,2': 'hot', '2,1': 'hot' }
const NAMES = ['accuracy', 'precision', 'recall', 'F1']
const names = NAMES.map((word, n) => ({ text: [n + 1, -14], label: word }))
// the first n metrics of the model, then those of the always-normal one when asked
const MODEL = [94, 75, 60, 67], NEVER = [90, 0, 0, 0]
const bars = (n, never = 0) => [...names, ...MODEL.slice(0, n).map((v, k) => ({ bar: [k + 0.78, v], width: 0.36, color: 'blue', label: String(v) })),
  ...NEVER.slice(0, never).map((v, k) => ({ bar: [k + 1.22, v], width: 0.36, color: 'grey', label: String(v) }))]
const FOLDS = [0, 1, 2, 3, 4].map((r) => ['tour ' + (r + 1), ...[0, 1, 2, 3, 4].map((c) => (c === r ? 'val' : 'train'))])
const VAL = Object.fromEntries([0, 1, 2, 3, 4].map((r) => [r + ',' + (r + 1), 'on']))
const SCORES = [90, 95, 85, 90, 90]
const TOP = ['cm', 'bars'], KF = ['folds', 'scores']
window.SCENE = {
  nodes: {
    cm: { at: P(0, -4.9), kind: 'matrix', cw: 96, size: 1.3, rows: CM },
    bars: { at: P(0, 0), kind: 'chart', w: 9, h: 3.4, x: [0.25, 4.6], y: [0, 125], ticks: { y: [50, 100] }, axes: { y: '%' }, draw: [] },
    folds: { at: P(0, -4.6), kind: 'matrix', cw: 62, size: 1.05, rows: FOLDS },
    scores: { at: P(0, 0), kind: 'chart', w: 9, h: 3.4, x: [0.25, 5.6], y: [0, 150], ticks: { y: [50, 100] }, axes: { y: '%' },
      draw: [1, 2, 3, 4, 5].map((n) => ({ text: [n, -14], label: 'tour ' + n })) },
  },
  metrics: ['Accuracy', 'Precision', 'Recall'],
  legend: { 'le modèle': '#c9dcf4', 'celui qui dit toujours « normal »': '#e4e4e4' },
  steps: [
    { name: '100 transactions, quatre cases', text: 'Un modèle doit repérer les fraudes. Tu le testes sur 100 transactions qu\'il n\'a jamais vues, dont 10 fraudes (exemple inventé). Chaque réponse tombe dans une case de la <i>confusion matrix</i> (le tableau des confusions) : <b>6</b> fraudes attrapées, <b>4</b> fraudes ratées, <b>2</b> fausses alertes, <b>88</b> transactions normales laissées tranquilles.',
      show: TOP, cells: { cm: ALL }, chart: { bars: names },
      metrics: { Accuracy: '–', Precision: '–', Recall: '–' } },
    { name: 'Accuracy : 94 %', text: 'L\'<i>accuracy</i> est la part de réponses justes : les deux cases vertes sur le total. (6 + 88) / 100 = <b>94 %</b>. Ça a l\'air excellent.',
      show: TOP, cells: { cm: ALL }, chart: { bars: bars(1) },
      metrics: { Accuracy: '94 %' } },
    { name: 'Dire toujours « normal » : 90 %', text: 'Prends un modèle idiot qui répond « normal » à tout. Il a juste sur les 90 transactions normales : accuracy (0 + 90) / 100 = <b>90 %</b>, sans attraper une seule fraude. Quand une classe est rare, l\'accuracy ne dit presque rien : il faut regarder la classe rare de plus près.',
      show: TOP, rows: { cm: NO }, cells: { cm: ALL }, chart: { bars: bars(1, 1) },
      metrics: { Accuracy: ['90 %', 'bad'] } },
    { name: 'Precision : 75 %', text: 'Retour au vrai modèle. Première question : quand il crie « fraude », a-t-il raison ? On ne regarde que la colonne « dit fraude » : 6 vraies fraudes sur 6 + 2 = 8 alertes. <i>Precision</i> = 6 / 8 = <b>75 %</b>. Le modèle idiot ne crie jamais : on lui compte 0.',
      show: TOP, cells: { cm: { '1,1': 'ok', '2,1': 'hot' } }, chart: { bars: bars(2, 2) },
      metrics: { Accuracy: '94 %', Precision: '75 %' } },
    { name: 'Recall : 60 %', text: 'Deuxième question : sur les vraies fraudes, combien en attrape-t-il ? On ne regarde que la ligne « fraude » : 6 attrapées sur 6 + 4 = 10. <i>Recall</i> (le rappel) = 6 / 10 = <b>60 %</b>. Quatre fraudes sur dix passent : les 94 % ne le disaient pas. Le modèle idiot : 0 / 10 = 0 %.',
      show: TOP, cells: { cm: { '1,1': 'ok', '1,2': 'hot' } }, chart: { bars: bars(3, 3) },
      metrics: { Recall: ['60 %', 'bad'] } },
    { name: 'F1 : les deux en un nombre', text: 'Le <i>F1 score</i> réunit precision et recall : 2 × precision × recall / (precision + recall) = 2 × 0,75 × 0,6 / 1,35 = <b>0,67</b>. Il reste bas dès que l\'une des deux est basse : le modèle idiot a un F1 de 0 malgré ses 90 % d\'accuracy.',
      show: TOP, cells: { cm: { '1,1': 'ok', '1,2': 'hot', '2,1': 'hot' } }, chart: { bars: bars(4, 4) },
      metrics: { Precision: '75 %', Recall: '60 %' } },
    { name: 'K-fold : chacun son tour', text: 'Ces notes viennent d\'un seul paquet de 100 exemples : un autre paquet aurait donné d\'autres notes. La <i>K-fold cross-validation</i> coupe les données en K parts (<i>folds</i>), ici 5. À chaque tour, le modèle apprend sur 4 parts (« train ») et il est noté sur la cinquième (« val », pour validation). Chaque exemple sert une fois à noter.',
      show: ['folds'], cells: { folds: VAL },
      metrics: { Accuracy: '–', Precision: '–', Recall: '–' } },
    { name: 'Cinq notes, une moyenne', text: 'Cinq tours, cinq notes (inventées) : 90, 95, 85, 90 et 90 %. La moyenne, (90 + 95 + 85 + 90 + 90) / 5 = <b>90 %</b>, est plus fiable qu\'une seule. Et l\'écart entre les tours, de 85 à 95, te dit de combien la note bouge quand les données changent.',
      show: KF, cells: { folds: VAL }, chart: { scores: [...SCORES.map((v, n) => ({ bar: [n + 1, v], width: 0.5, color: 'blue', label: String(v) })), { seg: [[0.25, 90], [5.6, 90]], dash: true, color: 'ink' }, { text: [5.6, 138], label: 'moyenne 90 %', anchor: 'end' }] },
      metrics: { Accuracy: ['90 % en moyenne', 'good'] } },
  ],
}
}
