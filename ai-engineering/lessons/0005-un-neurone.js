// The scene of the lesson: one perceptron. The weights [1, 1] with bias −1.5 (AND) and bias −0.5 (OR) are the hand-wired neurons
// of the repo's lesson, as are the step function (1 when z ≥ 0) and the learning rule w = w + lr × error × x.
// The single update of the last step (learning rate 0.1) is computed here from that rule.
// The neuron is a sphere, its inputs and its bias smaller ones; each link carries its weight. The activation is the plot of the
// step function, with the point at the current z.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const out = (z, color) => [{ seg: [[z, 0], [z, z >= 0 ? 1 : 0]], dash: true, color: 'grey' }, { dot: [z, z >= 0 ? 1 : 0], color, label: 'ŷ = ' + (z >= 0 ? 1 : 0) }]
window.SCENE = {
  nodes: {
    x1: { at: G(0, 0), kind: 'neuron', size: 0.7, color: 'blue', label: 'x₁' },
    x2: { at: G(0, 3.2), kind: 'neuron', size: 0.7, color: 'blue', label: 'x₂' },
    b: { at: G(2.2, 5.2), kind: 'neuron', size: 0.55, color: 'yellow', label: 'biais' },
    n: { at: G(4.2, 2.1), kind: 'neuron', size: 1.3 },
    act: { at: G(8, 2.9), kind: 'chart', w: 3.6, h: 2.6, x: [-2, 2], y: [0, 1.4], ticks: { x: [-0.5, 0.5], y: [1] }, axes: { x: 'z', y: 'step(z)' },
      draw: [{ curve: [[-2, 0], [0, 0]], color: 'ink' }, { seg: [[0, 0], [0, 1]], dash: true, color: 'ink' }, { curve: [[0, 1], [2, 1]], color: 'ink' }] },
  },
  links: [['x1', 'n', false, 'w₁ = 1'], ['x2', 'n', false, 'w₂ = 1'], ['b', 'n', false, 'b = −1,5'], ['n', 'act']],
  metrics: ['Entrées', 'z = somme + b', 'Sortie'],
  steps: [
    { name: 'Décider avec des nombres', text: 'On veut une machine qui répond 1 seulement quand ses deux entrées valent 1 (la porte logique AND), avec rien d\'autre que des multiplications et une addition. Voici un <i>perceptron</i> : deux <i>weights</i>, un <i>bias</i>, une somme, une <i>activation</i>.',
      metrics: { 'Entrées': '–', 'z = somme + b': '–', Sortie: '–' } },
    { name: 'Chaque entrée × son poids', text: 'Les entrées arrivent : x₁ = 1, x₂ = 1. Chacune est multipliée par son <b>poids</b>, qui dit combien elle compte : 1 × 1 = 1 et 1 × 1 = 1.',
      badge: { x1: '1', x2: '1' }, link: { 'x1>n': '1 × 1 = 1', 'x2>n': '1 × 1 = 1' }, lit: ['x1>n', 'x2>n'],
      metrics: { 'Entrées': '1, 1' } },
    { name: 'La somme, plus le biais', text: 'On additionne les produits et le <b>biais</b> : z = 1 + 1 + (−1,5) = <b>0,5</b>. La somme des produits, c\'est le produit scalaire des entrées et des poids.',
      badge: { x1: '1', x2: '1', n: 'z = 1 + 1 − 1,5 = 0,5' }, state: { n: 'on' }, link: { 'x1>n': '1', 'x2>n': '1', 'b>n': '−1,5' }, lit: ['x1>n', 'x2>n', 'b>n'],
      metrics: { 'z = somme + b': '0,5' } },
    { name: 'L\'activation tranche', text: 'La fonction <i>step</i> transforme z en décision : 1 si z ≥ 0, sinon 0. Ici 0,5 ≥ 0 : le neurone répond <b>1</b>. Correct : 1 AND 1 = 1.',
      badge: { x1: '1', x2: '1', n: 'z = 0,5' }, chart: { act: out(0.5, 'green') }, lit: ['n>act'], flow: [['n', 'act']],
      metrics: { Sortie: ['1', 'good'] } },
    { name: 'Une seule entrée à 1', text: 'Maintenant x₂ = 0. Son produit tombe à 0 : z = 1 + 0 − 1,5 = <b>−0,5</b>, négatif, donc sortie <b>0</b>. Une entrée seule ne suffit pas à dépasser le biais : c\'est bien AND.',
      badge: { x1: '1', x2: '0', n: 'z = −0,5' }, state: { x2: 'off' }, link: { 'x2>n': '0 × 1 = 0' }, chart: { act: out(-0.5, 'green') },
      metrics: { 'Entrées': '1, 0', 'z = somme + b': '−0,5', Sortie: ['0', 'good'] } },
    { name: 'Changer le biais change la règle', text: 'Mêmes poids, mêmes entrées (1, 0), mais biais <b>−0,5</b> : z = 1 + 0 − 0,5 = <b>0,5</b>, sortie 1. Le neurone est devenu la porte OR. Le biais règle le seuil : combien il faut d\'entrée pour que le neurone s\'allume.',
      badge: { x1: '1', x2: '0', n: 'z = 0,5' }, state: { x2: 'off', b: 'on' }, link: { 'b>n': 'b = −0,5' }, lit: ['b>n'], chart: { act: out(0.5, 'blue') },
      metrics: { 'z = somme + b': '0,5', Sortie: '1' } },
    { name: 'Apprendre : corriger l\'erreur', text: 'Pour AND, ce 1 est faux. Erreur = attendu − prédit = 0 − 1 = −1. Chaque poids bouge de <i>learning rate</i> × erreur × son entrée, avec un learning rate de 0,1 : w₁ = 1 + 0,1 × (−1) × 1 = <b>0,9</b> ; w₂ ne bouge pas, son entrée valait 0 ; b = −0,5 − 0,1 = <b>−0,6</b>. Apprendre, c\'est répéter ça jusqu\'à ne plus se tromper.',
      badge: { x1: '1', x2: '0', n: 'erreur = 0 − 1 = −1' }, state: { x2: 'off', n: 'hot' }, link: { 'x1>n': 'w₁ = 0,9', 'b>n': 'b = −0,6' }, lit: ['x1>n', 'b>n'],
      chart: { act: out(0.5, 'red') }, flow: [['act', 'n']],
      metrics: { 'z = somme + b': '–', Sortie: '–' } },
  ],
}
}
