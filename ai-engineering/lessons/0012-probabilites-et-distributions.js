// The scene of the lesson: the categorical distribution cat 0.7, dog 0.2, bird 0.1 of the repo's lesson, and what sampling does to it.
// The three values of r are invented here. The counts (8, 2, 0 out of 10; 692, 200, 108 out of 1000) come from running
// the repo's sample_categorical with random.seed(42) before each run, on Python 3.14.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const COLOR = ['blue', 'yellow', 'green'], NAMES = ['cat', 'dog', 'bird']
const bars = (prefix, c0, values) => Object.fromEntries(values.map((v, n) => [prefix + n, { at: P(c0 + n * 0.9, -2.9), dims: [0.7, 0.7, Math.max(v * 1.5, 0.03)], color: COLOR[n], label: NAMES[n] }]))
const zone = (n) => (n < 7 ? 0 : n < 9 ? 1 : 2)
const RULER = Array.from({ length: 10 }, (_, n) => 'k' + n)
const PROB = ['p0', 'p1', 'p2'], TEN = ['t0', 't1', 't2'], MANY = ['m0', 'm1', 'm2']
const PB = { p0: '0,7', p1: '0,2', p2: '0,1' }, EDGE = { k6: '0,7', k8: '0,9', k9: '1' }
window.SCENE = {
  nodes: {
    ...bars('p', 0.2, [0.7, 0.2, 0.1]),
    ...bars('t', 3.4, [0.8, 0.2, 0]),
    ...bars('m', 3.4, [0.692, 0.2, 0.108]),
    ...Object.fromEntries(RULER.map((id, n) => [id, { at: P(n * 0.6, 0), kind: 'cell', size: 0.6, color: COLOR[zone(n)] }])),
  },
  metrics: ['r tiré', 'Résultat', 'Fréquences'],
  steps: [
    { name: 'La réponse : trois barres', text: 'Un classifier ne répond pas « cat ». Il répond une <i>distribution</i> : une probabilité par réponse possible, ici cat 0,7, dog 0,2, bird 0,1. La hauteur d\'une barre dit à quel point le modèle y croit.',
      show: PROB, badge: PB,
      metrics: { 'r tiré': '–', Résultat: '–', Fréquences: '–' } },
    { name: 'Elles font 1 en tout', text: 'Deux règles : aucune barre n\'est négative, et leur somme vaut 1 : 0,7 + 0,2 + 0,1 = <b>1</b>. Couchées bout à bout, elles remplissent donc une règle qui va de 0 à 1 : 7 cases pour cat, 2 pour dog, 1 pour bird.',
      show: [...PROB, ...RULER], badge: PB },
    { name: 'Les frontières : 0,7 · 0,9 · 1', text: 'On additionne en avançant : 0,7, puis 0,7 + 0,2 = <b>0,9</b>, puis 0,9 + 0,1 = <b>1</b>. Ces sommes cumulées sont les frontières des trois zones. C\'est la liste <code>cumulative</code> que tu écriras dans le code du dépôt.',
      show: [...PROB, ...RULER], badge: { ...PB, ...EDGE } },
    { name: 'Tirer : r = 0,35 donne cat', text: '<i>Sampling</i> : on tire un nombre r au hasard entre 0 et 1 et on regarde dans quelle zone il tombe. Ici r = 0,35, plus petit que 0,7 : il tombe chez <b>cat</b>. (Les trois r de cette scène sont des exemples inventés.)',
      show: [...PROB, ...RULER], badge: { ...PB, ...EDGE, k3: 'r = 0,35' }, state: { k3: 'hot' },
      metrics: { 'r tiré': '0,35', Résultat: 'cat' } },
    { name: 'r = 0,83 donne dog', text: 'Nouveau tirage : r = 0,83 dépasse 0,7 mais pas 0,9 : <b>dog</b>. Le modèle croit surtout à cat, et pourtant dog sort. Sampling ne prend pas toujours la plus haute barre : il la prend 7 fois sur 10.',
      show: [...PROB, ...RULER], badge: { ...PB, k6: '0,7', k9: '1', k8: 'r = 0,83' }, state: { k8: 'hot' },
      metrics: { 'r tiré': '0,83', Résultat: 'dog' } },
    { name: 'r = 0,95 donne bird', text: 'r = 0,95 dépasse 0,9 : il ne reste que la dernière zone, <b>bird</b>. Elle ne fait qu\'une case sur dix, donc r y tombe 1 fois sur 10. Une petite barre n\'est pas impossible, elle est rare.',
      show: [...PROB, ...RULER], badge: { ...PB, k6: '0,7', k8: '0,9', k9: 'r = 0,95' }, state: { k9: 'hot' },
      metrics: { 'r tiré': '0,95', Résultat: 'bird' } },
    { name: '10 tirages : 8, 2, 0', text: 'J\'ai lancé le sampler du dépôt 10 fois (<code>random.seed(42)</code>) : cat 8, dog 2, bird 0. En fréquences : 0,8, 0,2 et 0. Proche des barres de départ, mais pas égal : bird n\'est jamais sorti.',
      show: [...PROB, ...RULER, ...TEN], badge: { ...PB, t0: '8 / 10', t1: '2 / 10', t2: '0 / 10' }, state: { t2: 'hot' },
      metrics: { 'r tiré': '10 fois', Résultat: '8, 2, 0', Fréquences: ['0,8 · 0,2 · 0', 'bad'] } },
    { name: '1000 tirages : 692, 200, 108', text: 'Même sampler, 1000 tirages : cat 692, dog 200, bird 108. En fréquences : 0,692, 0,200 et 0,108, presque les barres de départ. Plus on tire, plus les fréquences collent aux probabilités : c\'est ce que « probabilité 0,7 » veut dire.',
      show: [...PROB, ...RULER, ...MANY], badge: { ...PB, m0: '692', m1: '200', m2: '108' },
      metrics: { 'r tiré': '1000 fois', Résultat: '692, 200, 108', Fréquences: ['0,69 · 0,20 · 0,11', 'good'] } },
  ],
}
}
