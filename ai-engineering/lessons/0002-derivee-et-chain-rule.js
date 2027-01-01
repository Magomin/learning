// The scene of the lesson: y = relu(x1 * x2 + b) with x1 = 2, x2 = 3, b = 1, the computation graph of the repo's lesson
// (forward a = 6, c = 7, y = 7; backward dy/dx1 = 3, dy/dx2 = 2). The nudge of 0.1 in the last step is computed here.
// Top: the graph, flat; relu is the small plot of its own curve, with the point at c.
// Bottom: y against x1 around x1 = 2 (the line y = 3·x1 + 1, which is what the graph computes there): the derivative is its slope.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const IN = { x1: 'x₁ = 2', x2: 'x₂ = 3', b: 'b = 1' }
const y = (x1) => Math.max(x1 * 3 + 1, 0)
const here = (label, color) => [{ dot: [2, y(2)], color }, ...(label ? [{ text: [1.99, 7.16], label, color, anchor: 'end' }] : [])]
const relu = (c, color) => [{ dot: [c, c], color, r: 5 }]
window.SCENE = {
  nodes: {
    x1: { at: G(0, 0), kind: 'token', color: 'blue', text: 'x₁' },
    x2: { at: G(0, 2), kind: 'token', color: 'blue', text: 'x₂' },
    mul: { at: G(2.1, 1), kind: 'token', text: '×' },
    b: { at: G(2.1, 3), kind: 'token', color: 'blue', text: 'b' },
    add: { at: G(4.2, 2), kind: 'token', text: '+' },
    relu: { at: G(6.4, 2.3), kind: 'chart', w: 1.7, h: 1.3, x: [-7, 9], y: [0, 9], label: 'relu',
      draw: [{ fn: (c) => Math.max(c, 0), color: 'ink' }] },
    y: { at: G(8.6, 2), kind: 'token', color: 'yellow', text: 'y' },
    slope: { at: G(4.3, 7), kind: 'chart', w: 6, h: 2.6, x: [1.8, 2.3], y: [6.4, 7.9], ticks: { x: [2, 2.1], y: [7, 7.3] }, axes: { x: 'x₁', y: 'y' },
      draw: [{ fn: y, color: 'ink' }] },
  },
  links: [['x1', 'mul'], ['x2', 'mul'], ['mul', 'add'], ['b', 'add'], ['add', 'relu'], ['relu', 'y']],
  metrics: ['Sens', 'y', '∂y/∂x₁'],
  legend: { 'valeur (aller)': '#1d5fbf', 'gradient (retour)': '#2e7d32' },
  steps: [
    { name: 'Trois opérations enchaînées', text: 'y = relu(x₁ × x₂ + b). Question : si x₁ bouge un peu, de combien bouge y ? C\'est la <b>dérivée</b> de y par rapport à x₁ : la pente de la courbe du bas. Mais x₁ n\'atteint y qu\'à travers trois opérations.',
      badge: IN, chart: { slope: here('pente ?', 'red') },
      metrics: { Sens: '–', y: '–', '∂y/∂x₁': '?' } },
    { name: 'Aller : a = 2 × 3 = 6', text: 'D\'abord on calcule les valeurs, de gauche à droite (<i>forward pass</i>). La multiplication donne a = 2 × 3 = <b>6</b>. Chaque nœud garde sa valeur : on en aura besoin au retour.',
      badge: { ...IN, mul: 'a = 6' }, state: { mul: 'on' }, lit: ['x1>mul', 'x2>mul'], chart: { slope: here('pente ?', 'red') },
      flow: [{ path: ['x1', 'mul'], kind: 'valeur (aller)' }, { path: ['x2', 'mul'], kind: 'valeur (aller)' }],
      metrics: { Sens: 'aller' } },
    { name: 'Aller : c = 6 + 1 = 7', text: 'L\'addition reçoit a = 6 et b = 1 : c = <b>7</b>.',
      badge: { ...IN, mul: 'a = 6', add: 'c = 7' }, state: { add: 'on' }, lit: ['mul>add', 'b>add'], chart: { slope: here('pente ?', 'red') },
      flow: [{ path: ['mul', 'add'], kind: 'valeur (aller)' }, { path: ['b', 'add'], kind: 'valeur (aller)' }] },
    { name: 'Aller : y = relu(7) = 7', text: '<i>relu</i> laisse passer un nombre positif tel quel et remplace un négatif par 0. Ici c = 7 est positif : y = <b>7</b>.',
      badge: { ...IN, mul: 'a = 6', add: 'c = 7', y: 'y = 7' }, state: { y: 'on' }, lit: ['add>relu', 'relu>y'], chart: { relu: relu(7, 'blue'), slope: here('y = 7', 'blue') },
      flow: [{ path: ['add', 'relu', 'y'], kind: 'valeur (aller)' }],
      metrics: { y: '7' } },
    { name: 'Retour : à travers relu', text: 'Maintenant on repart de la sortie (<i>backward pass</i>). ∂y/∂y = 1. Dérivée locale de relu : 1 quand son entrée est positive. Donc ∂y/∂c = 1 × 1 = <b>1</b>.',
      badge: { ...IN, mul: 'a = 6', add: '∂y/∂c = 1', y: '∂y/∂y = 1' }, state: { y: 'ok', add: 'ok' }, chart: { relu: relu(7, 'green'), slope: here('y = 7', 'blue') },
      flow: [{ path: ['y', 'relu', 'add'], kind: 'gradient (retour)' }],
      metrics: { Sens: 'retour' } },
    { name: 'Retour : à travers +', text: 'Dans une addition, bouger une entrée de 1 bouge la sortie de 1 : dérivée locale 1 pour chacune. Le <i>gradient</i> passe tel quel aux deux : ∂y/∂a = <b>1</b> et ∂y/∂b = <b>1</b>.',
      badge: { x1: IN.x1, x2: IN.x2, b: '∂y/∂b = 1', mul: '∂y/∂a = 1', add: '∂y/∂c = 1', y: '∂y/∂y = 1' }, state: { y: 'ok', add: 'ok', mul: 'ok', b: 'ok' }, chart: { relu: relu(7, 'green'), slope: here('y = 7', 'blue') },
      flow: [{ path: ['add', 'mul'], kind: 'gradient (retour)' }, { path: ['add', 'b'], kind: 'gradient (retour)' }] },
    { name: 'Retour : à travers ×', text: 'Dans a = x₁ × x₂, la dérivée locale par rapport à x₁ est <b>l\'autre entrée</b>, x₂ = 3. La <i>chain rule</i> multiplie les dérivées le long du chemin : ∂y/∂x₁ = 1 × 3 = <b>3</b>, et ∂y/∂x₂ = 1 × 2 = <b>2</b>.',
      badge: { x1: '∂y/∂x₁ = 3', x2: '∂y/∂x₂ = 2', b: '∂y/∂b = 1', mul: '∂y/∂a = 1', add: '∂y/∂c = 1', y: '∂y/∂y = 1' }, state: { y: 'ok', add: 'ok', mul: 'ok', b: 'ok', x1: 'ok', x2: 'ok' },
      chart: { relu: relu(7, 'green'), slope: here('pente 3', 'green') },
      flow: [{ path: ['mul', 'x1'], kind: 'gradient (retour)' }, { path: ['mul', 'x2'], kind: 'gradient (retour)' }],
      metrics: { '∂y/∂x₁': ['3', 'good'] } },
    { name: 'Vérification : x₁ = 2,1', text: 'On teste : x₁ passe de 2 à 2,1. Alors a = 6,3, c = 7,3 et y = <b>7,3</b>. y a monté de 0,3 = 3 × 0,1 : exactement ce que disait le gradient. Un seul aller et un seul retour ont donné la dérivée de <b>toutes</b> les entrées.',
      badge: { x1: 'x₁ = 2,1', x2: IN.x2, b: IN.b, mul: 'a = 6,3', add: 'c = 7,3', y: 'y = 7,3' }, state: { x1: 'hot', y: 'hot' }, lit: ['x1>mul', 'mul>add', 'add>relu', 'relu>y'],
      chart: { relu: relu(7.3, 'red'), slope: [{ seg: [[2, y(2)], [2.1, y(2)]], dash: true, color: 'grey' }, { text: [2.05, 6.87], label: '+0,1', color: 'grey' }, { seg: [[2.1, y(2)], [2.1, y(2.1)]], dash: true, color: 'red' }, { text: [2.108, 7.15], label: '+0,3 = 3 × 0,1', color: 'red', anchor: 'start' }, { dot: [2, y(2)], color: 'grey', r: 4 }, { dot: [2.1, y(2.1)], color: 'red' }] },
      flow: [{ path: ['x1', 'mul', 'add', 'relu', 'y'], kind: 'valeur (aller)' }],
      metrics: { Sens: 'aller', y: '7,3' } },
  ],
}
}
