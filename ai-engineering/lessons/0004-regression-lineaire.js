// The scene of the lesson. An invented example: four points (1, 2), (2, 3), (3, 5), (4, 6) and the model ŷ = w·x + b.
// The formulas (MSE, its two gradients, the update) are those of the repo's lesson; every figure is computed from them
// with a learning rate of 0.05, starting from w = 0, b = 0. The best line is w = 1.4, b = 0.5 (MSE 0.05).
// One plot: the blue dots are the real y, the line is ŷ = w·x + b at that moment of the training (the lines before it stay, dashed),
// the red strokes are the errors ŷ − y, each with its value.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const X = [1, 2, 3, 4], Y = [2, 3, 5, 6]
const LINES = { a: [0, 0], b: [1.175, 0.4], c: [1.36875, 0.46625], d: [1.4, 0.5] }
const line = (set, color = 'yellow', to = 4.6) => { const [w, b] = LINES[set]; return { seg: [[0, b], [to, w * to + b]], color, dash: color === 'grey' } }
// the error of each point against a line; its text goes on the side of the stroke the line leaves free
const errors = (set, texts, color = () => 'red') => X.flatMap((x, n) => {
  const [w, b] = LINES[set], p = w * x + b, above = Y[n] > p, big = Math.abs(p - Y[n]) > 1.5
  return [{ seg: [[x, p], [x, Y[n]]], color: color(n) },
    { text: [x + (above && !big ? -0.12 : 0.12), big ? (p + Y[n]) / 2 : Y[n]], label: texts[n], color: color(n), anchor: above && !big ? 'end' : 'start' }]
})
const points = X.map((x, n) => ({ dot: [x, Y[n]], color: 'blue' }))
window.SCENE = {
  nodes: {
    plot: { at: [0, 0], kind: 'chart', w: 7.6, h: 5.6, x: [0, 5.6], y: [0, 8.5], ticks: { x: [1, 2, 3, 4, 5], y: [2, 4, 6, 8] }, axes: { x: 'x', y: 'y' } },
  },
  metrics: ['w', 'b', 'Erreur (MSE)'],
  legend: { 'y réel': '#1d5fbf', 'ŷ = w × x + b': '#b7791f', 'erreur ŷ − y': '#c4242a' },
  steps: [
    { name: 'Quatre points, une droite', text: 'Quatre mesures inventées : pour x = 1, 2, 3, 4 on a observé y = 2, 3, 5, 6. On cherche une droite <b>ŷ = w × x + b</b> qui colle à ces points, pour prédire y à un x jamais vu. Deux nombres à trouver : w (la pente) et b.',
      chart: { plot: points },
      metrics: { w: '?', b: '?', 'Erreur (MSE)': '–' } },
    { name: 'Départ : w = 0, b = 0', text: 'On commence n\'importe où : w = 0, b = 0, donc ŷ = 0 partout : la droite est couchée sur l\'axe. Le trait rouge de chaque point est son erreur ŷ − y. La <i>mean squared error</i> (MSE) est la moyenne des erreurs au carré : (4 + 9 + 25 + 36) / 4 = <b>18,5</b>.',
      chart: { plot: [...errors('a', ['−2', '−3', '−5', '−6']), line('a'), ...points] },
      metrics: { w: '0', b: '0', 'Erreur (MSE)': ['18,5', 'bad'] } },
    { name: 'Dans quel sens bouger ?', text: 'Le gradient de la MSE par rapport à w pèse chaque erreur par son x : (2 / 4) × (−2 − 6 − 15 − 24) = <b>−23,5</b>. Les points de droite tirent le plus fort sur la pente. Pour b, sans le x : (2 / 4) × (−16) = <b>−8</b>. Deux gradients négatifs : il faut augmenter w et b.',
      chart: { plot: [...errors('a', ['−2 × 1', '−3 × 2', '−5 × 3', '−6 × 4'], (n) => (n === 3 ? 'red' : 'grey')), line('a'), ...points] } },
    { name: 'Un pas : l\'erreur s\'effondre', text: 'Même règle que la descente de gradient, learning rate 0,05 : w = 0 − 0,05 × (−23,5) = <b>1,175</b> et b = 0 − 0,05 × (−8) = <b>0,4</b>. Les prédictions montent vers les points ; la MSE passe de 18,5 à 0,55.',
      chart: { plot: [line('a', 'grey'), ...errors('b', ['−0,425', '−0,25', '−1,075', '−0,9']), line('b'), ...points] },
      metrics: { w: '1,175', b: '0,4', 'Erreur (MSE)': '0,55' } },
    { name: 'Deuxième pas', text: 'On recalcule les erreurs, les deux gradients (−3,875 et −1,325, déjà six fois plus petits), et on refait un pas : w = <b>1,369</b>, b = <b>0,466</b>. MSE 0,064. C\'est la boucle de tout entraînement : prédire, mesurer l\'erreur, corriger.',
      chart: { plot: [line('a', 'grey'), line('b', 'grey'), ...errors('c', ['', '', '', '']), line('c'), ...points] },
      metrics: { w: '1,369', b: '0,466', 'Erreur (MSE)': '0,064' } },
    { name: 'Le fond : w = 1,4, b = 0,5', text: 'En continuant, w et b se posent sur <b>1,4</b> et <b>0,5</b> et n\'en bougent plus. La MSE s\'arrête à 0,05 et pas à 0 : les quatre points ne sont pas alignés, aucune droite ne passe par tous. Les erreurs restantes sont les plus petites possibles.',
      chart: { plot: [...errors('d', ['−0,1', '+0,3', '−0,3', '+0,1']), line('d', 'green'), ...points] },
      metrics: { w: '1,4', b: '0,5', 'Erreur (MSE)': ['0,05', 'good'] } },
    { name: 'Prédire pour x = 5', text: 'La droite sert maintenant à un x qu\'on n\'a jamais mesuré : ŷ = 1,4 × 5 + 0,5 = <b>7,5</b>. Le modèle, ce sont ces deux nombres ; les quatre points ne servent plus.',
      chart: { plot: [line('d', 'green', 5.4), { seg: [[5, 0], [5, 7.5]], dash: true, color: 'grey' }, { seg: [[0, 7.5], [5, 7.5]], dash: true, color: 'grey' }, ...points.map((p) => ({ ...p, color: 'grey', r: 4 })), { dot: [5, 7.5], color: 'green', label: 'ŷ = 7,5' }] } },
  ],
}
}
