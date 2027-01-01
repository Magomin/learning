// The scene of the lesson. An invented example: four points (1, 2), (2, 3), (3, 5), (4, 6) and the model ŷ = w·x + b.
// The formulas (MSE, its two gradients, the update) are those of the repo's lesson; every figure is computed from them
// with a learning rate of 0.05, starting from w = 0, b = 0. The best line is w = 1.4, b = 0.5 (MSE 0.05).
// Blue bars: the real y. Yellow bars: the prediction ŷ for the same x, one set of bars per moment of the training.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = 0.42 // one unit of y is 0.42 high
const X = [1, 2, 3, 4], Y = [2, 3, 5, 6], GAP = 1.75
const nodes = {}
X.forEach((x, n) => { nodes['y' + x] = { at: P(n * GAP, 0), dims: [0.5, 0.5, Y[n] * H], color: 'blue', label: 'x = ' + x } })
const line = (set, w, b) => X.map((x, n) => {
  nodes[set + x] = { at: P(n * GAP + 0.8, 0), dims: [0.5, 0.5, Math.max((w * x + b) * H, 0.04)], color: 'yellow' }
  return set + x
})
const DATA = X.map((x) => 'y' + x)
const A = line('a', 0, 0), B = line('b', 1.175, 0.4), C = line('c', 1.36875, 0.46625), D = line('d', 1.4, 0.5)
nodes.new = { at: P(4 * GAP + 0.8, 0), dims: [0.5, 0.5, 7.5 * H], color: 'yellow', label: 'x = 5' }
window.SCENE = {
  nodes,
  metrics: ['w', 'b', 'Erreur (MSE)'],
  legend: { 'y réel': '#c9dcf4', 'ŷ prédit': '#f6e3a6' },
  steps: [
    { name: 'Quatre points, une droite', text: 'Quatre mesures inventées : pour x = 1, 2, 3, 4 on a observé y = 2, 3, 5, 6. On cherche une droite <b>ŷ = w × x + b</b> qui colle à ces points, pour prédire y à un x jamais vu. Deux nombres à trouver : w (la pente) et b.',
      show: DATA,
      metrics: { w: '?', b: '?', 'Erreur (MSE)': '–' } },
    { name: 'Départ : w = 0, b = 0', text: 'On commence n\'importe où : w = 0, b = 0, donc ŷ = 0 partout. Au-dessus de chaque prédiction, son erreur ŷ − y. La <i>mean squared error</i> (MSE) est la moyenne des erreurs au carré : (4 + 9 + 25 + 36) / 4 = <b>18,5</b>.',
      show: [...DATA, ...A], badge: { a1: '−2', a2: '−3', a3: '−5', a4: '−6' }, state: { a1: 'hot', a2: 'hot', a3: 'hot', a4: 'hot' },
      metrics: { w: '0', b: '0', 'Erreur (MSE)': ['18,5', 'bad'] } },
    { name: 'Dans quel sens bouger ?', text: 'Le gradient de la MSE par rapport à w pèse chaque erreur par son x : (2 / 4) × (−2 − 6 − 15 − 24) = <b>−23,5</b>. Les points de droite tirent le plus fort sur la pente. Pour b, sans le x : (2 / 4) × (−16) = <b>−8</b>. Deux gradients négatifs : il faut augmenter w et b.',
      show: [...DATA, ...A], badge: { a1: '−2×1', a2: '−3×2', a3: '−5×3', a4: '−6×4' }, state: { a4: 'hot' } },
    { name: 'Un pas : l\'erreur s\'effondre', text: 'Même règle que la descente de gradient, learning rate 0,05 : w = 0 − 0,05 × (−23,5) = <b>1,175</b> et b = 0 − 0,05 × (−8) = <b>0,4</b>. Les prédictions montent vers les points ; la MSE passe de 18,5 à 0,55.',
      show: [...DATA, ...B], badge: { b1: '−0,425', b2: '−0,25', b3: '−1,075', b4: '−0,9' },
      metrics: { w: '1,175', b: '0,4', 'Erreur (MSE)': '0,55' } },
    { name: 'Deuxième pas', text: 'On recalcule les erreurs, les deux gradients (−3,875 et −1,325, déjà six fois plus petits), et on refait un pas : w = <b>1,369</b>, b = <b>0,466</b>. MSE 0,064. C\'est la boucle de tout entraînement : prédire, mesurer l\'erreur, corriger.',
      show: [...DATA, ...C],
      metrics: { w: '1,369', b: '0,466', 'Erreur (MSE)': '0,064' } },
    { name: 'Le fond : w = 1,4, b = 0,5', text: 'En continuant, w et b se posent sur <b>1,4</b> et <b>0,5</b> et n\'en bougent plus. La MSE s\'arrête à 0,05 et pas à 0 : les quatre points ne sont pas alignés, aucune droite ne passe par tous. Les erreurs restantes sont les plus petites possibles.',
      show: [...DATA, ...D], badge: { d1: '−0,1', d2: '+0,3', d3: '−0,3', d4: '+0,1' }, state: { d1: 'ok', d2: 'ok', d3: 'ok', d4: 'ok' },
      metrics: { w: '1,4', b: '0,5', 'Erreur (MSE)': ['0,05', 'good'] } },
    { name: 'Prédire pour x = 5', text: 'La droite sert maintenant à un x qu\'on n\'a jamais mesuré : ŷ = 1,4 × 5 + 0,5 = <b>7,5</b>. Le modèle, ce sont ces deux nombres ; les quatre points ne servent plus.',
      show: [...DATA, ...D, 'new'], state: { new: 'on' }, badge: { new: 'ŷ = 7,5' } },
  ],
}
}
