// The scene of the lesson: the categorical distribution cat 0.7, dog 0.2, bird 0.1 of the repo's lesson, and what sampling does to it.
// The three values of r are invented here. The counts (8, 2, 0 out of 10; 692, 200, 108 out of 1000) come from running
// the repo's sample_categorical with random.seed(42) before each run, on Python 3.14.
// Two plots: the distribution as bars (the measured frequencies come next to them, in grey), and under it the same three
// probabilities laid end to end on a ruler from 0 to 1, where r falls.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const COLOR = ['blue', 'yellow', 'green'], NAMES = ['cat', 'dog', 'bird'], EDGES = [0, 0.7, 0.9, 1]
const PROB = [0.7, 0.2, 0.1].map((p, n) => ({ bar: [n + 0.8, p], width: 0.36, color: COLOR[n], label: String(p).replace('.', ',') }))
const measured = (freq, labels) => freq.map((v, n) => ({ bar: [n + 1.2, v], width: 0.36, color: 'grey', label: labels[n] }))
const edges = (...list) => list.flatMap((e) => [{ seg: [[e, -0.2], [e, 1]], color: 'ink' }, { text: [e, -0.42], label: String(e).replace('.', ',') }])
const draw = (r) => [{ arrow: [[r, 2], [r, 1.05]], color: 'red', label: 'r = ' + String(r).replace('.', ',') }]
const BOTH = ['dist', 'rule']
window.SCENE = {
  nodes: {
    dist: { at: P(0, 0), kind: 'chart', w: 9, h: 3.4, x: [0.3, 3.7], y: [0, 1], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' },
      draw: [...PROB, ...NAMES.map((word, n) => ({ text: [n + 1, -0.13], label: word }))] },
    rule: { at: P(0, 2.7), kind: 'chart', w: 9, h: 1, x: [0, 1], y: [0, 1], label: 'la règle de 0 à 1',
      draw: [...NAMES.flatMap((word, n) => [{ area: [[EDGES[n], 0], [EDGES[n + 1], 0], [EDGES[n + 1], 1], [EDGES[n], 1]], color: COLOR[n] }, { text: [(EDGES[n] + EDGES[n + 1]) / 2, 0.5], label: word }]), { seg: [[0, 1], [1, 1]], color: 'ink' }, { seg: [[1, 0], [1, 1]], color: 'ink' }] },
  },
  metrics: ['r tiré', 'Résultat', 'Fréquences'],
  legend: { 'fréquence mesurée (étapes 7 et 8)': '#9a9a9a' },
  steps: [
    { name: 'La réponse : trois barres', text: 'Un classifier ne répond pas « cat ». Il répond une <i>distribution</i> : une probabilité par réponse possible, ici cat 0,7, dog 0,2, bird 0,1. La hauteur d\'une barre dit à quel point le modèle y croit.',
      show: ['dist'],
      metrics: { 'r tiré': '–', Résultat: '–', Fréquences: '–' } },
    { name: 'Elles font 1 en tout', text: 'Deux règles : aucune barre n\'est négative, et leur somme vaut 1 : 0,7 + 0,2 + 0,1 = <b>1</b>. Couchées bout à bout, elles remplissent donc une règle qui va de 0 à 1 : 0,7 de long pour cat, 0,2 pour dog, 0,1 pour bird.',
      show: BOTH },
    { name: 'Les frontières : 0,7 · 0,9 · 1', text: 'On additionne en avançant : 0,7, puis 0,7 + 0,2 = <b>0,9</b>, puis 0,9 + 0,1 = <b>1</b>. Ces sommes cumulées sont les frontières des trois zones. C\'est la liste <code>cumulative</code> que tu écriras dans le code du dépôt.',
      show: BOTH, chart: { rule: edges(0.7, 0.9, 1) } },
    { name: 'Tirer : r = 0,35 donne cat', text: '<i>Sampling</i> : on tire un nombre r au hasard entre 0 et 1 et on regarde dans quelle zone il tombe. Ici r = 0,35, plus petit que 0,7 : il tombe chez <b>cat</b>. (Les trois r de cette scène sont des exemples inventés.)',
      show: BOTH, chart: { rule: [...edges(0.7, 0.9, 1), ...draw(0.35)] },
      metrics: { 'r tiré': '0,35', Résultat: 'cat' } },
    { name: 'r = 0,83 donne dog', text: 'Nouveau tirage : r = 0,83 dépasse 0,7 mais pas 0,9 : <b>dog</b>. Le modèle croit surtout à cat, et pourtant dog sort. Sampling ne prend pas toujours la plus haute barre : il la prend 7 fois sur 10.',
      show: BOTH, chart: { rule: [...edges(0.7, 0.9, 1), ...draw(0.83)] },
      metrics: { 'r tiré': '0,83', Résultat: 'dog' } },
    { name: 'r = 0,95 donne bird', text: 'r = 0,95 dépasse 0,9 : il ne reste que la dernière zone, <b>bird</b>. Elle ne fait qu\'un dixième de la règle, donc r y tombe 1 fois sur 10. Une petite barre n\'est pas impossible, elle est rare.',
      show: BOTH, chart: { rule: [...edges(0.7, 0.9, 1), ...draw(0.95)] },
      metrics: { 'r tiré': '0,95', Résultat: 'bird' } },
    { name: '10 tirages : 8, 2, 0', text: 'J\'ai lancé le sampler du dépôt 10 fois (<code>random.seed(42)</code>) : cat 8, dog 2, bird 0. En fréquences : 0,8, 0,2 et 0. Les barres grises, à côté des barres de départ : proche, mais pas égal : bird n\'est jamais sorti.',
      show: BOTH, chart: { dist: measured([0.8, 0.2, 0], ['8 / 10', '2 / 10', '0 / 10']), rule: edges(0.7, 0.9, 1) },
      metrics: { 'r tiré': '10 fois', Résultat: '8, 2, 0', Fréquences: ['0,8 · 0,2 · 0', 'bad'] } },
    { name: '1000 tirages : 692, 200, 108', text: 'Même sampler, 1000 tirages : cat 692, dog 200, bird 108. En fréquences : 0,692, 0,200 et 0,108, presque les barres de départ. Plus on tire, plus les fréquences collent aux probabilités : c\'est ce que « probabilité 0,7 » veut dire.',
      show: BOTH, chart: { dist: measured([0.692, 0.2, 0.108], ['692', '200', '108']), rule: edges(0.7, 0.9, 1) },
      metrics: { 'r tiré': '1000 fois', Résultat: '692, 200, 108', Fréquences: ['0,69 · 0,20 · 0,11', 'good'] } },
  ],
}
}
