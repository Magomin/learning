// The scene of the lesson: the 2-layer network of the repo's lesson, one neuron per layer:
// z1 = w1·x + b1, a1 = sigmoid(z1), z2 = w2·a1 + b2, a2 = sigmoid(z2), L = (a2 − y)², and its backward pass.
// The numbers are an invented example, chosen so that both z are 0 and both sigmoids give 0.5:
// x = 2, w1 = 0.5, b1 = −1, w2 = 2, b2 = −1, y = 1. Every gradient is computed from the repo's formulas
// (checked against a finite difference); the last step uses a learning rate of 1.
// The picture: the network as neurons, each weight written on its link and each bias on the link of a constant input 1;
// under it the two curves a gradient is read from, the sigmoid (both neurons sit at z = 0) and the loss against the output a₂.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const sig = (z) => 1 / (1 + Math.exp(-z)), loss = (a) => (a - 1) ** 2
// the tangent of f at x, of slope k, drawn half a width d each side
const tangent = (f, x, k, d) => ({ seg: [[x - d, f(x) - k * d], [x + d, f(x) + k * d]], dash: true, color: 'green' })
const HERE = { dot: [0, 0.5], color: 'blue', label: 'z = 0, a = 0,5' }
const ERR = { dot: [0.5, 0.25], color: 'red', label: 'L = 0,25' }
const TARGET = [{ seg: [[1, 0], [1, 0.5]], dash: true, color: 'grey' }, { text: [1.04, 0.45], label: 'cible y = 1', color: 'grey', anchor: 'start' }]
const DLDA = [tangent(loss, 0.5, -1, 0.2), { text: [0.27, 0.1], label: 'pente −1', color: 'green' }], DADZ = [tangent(sig, 0, 0.25, 1.7), { text: [-2.3, 0.66], label: 'pente 0,25', color: 'green' }]
const FWD = { x: 'x = 2', h: 'z₁ = 0 → a₁ = 0,5', o: 'z₂ = 0 → a₂ = 0,5' }
const G2 = { 'h>o': '∂L/∂w₂ = −0,125', 'one2>o': '∂L/∂b₂ = −0,25' }, G1 = { 'x>h': '∂L/∂w₁ = −0,25', 'one1>h': '∂L/∂b₁ = −0,125' }
const flow = (...path) => [{ path, kind: 'gradient (retour)' }]
window.SCENE = {
  nodes: {
    x: { at: P(0, 0), kind: 'neuron', size: 0.7, color: 'blue', label: 'entrée x' },
    h: { at: P(3.2, 0), kind: 'neuron', label: 'neurone 1' },
    o: { at: P(6.4, 0), kind: 'neuron', label: 'neurone 2' },
    one1: { at: P(1.5, -2.6), kind: 'neuron', size: 0.5, color: 'grey', label: '1' },
    one2: { at: P(4.7, -2.6), kind: 'neuron', size: 0.5, color: 'grey', label: '1' },
    sigmoid: { at: P(1.3, 6.8), kind: 'chart', w: 5.6, h: 4, x: [-4, 4], y: [0, 1], ticks: { x: [-4, -2, 2, 4], y: [0.5, 1] }, axes: { x: 'z', y: 'a' }, label: 'sigmoid : a selon z',
      draw: [{ fn: sig, color: 'ink' }] },
    loss: { at: P(5.1, 6.8), kind: 'chart', w: 5.6, h: 4, x: [0, 1.5], y: [0, 0.5], ticks: { x: [0.5, 1], y: [0.25, 0.5] }, axes: { x: 'a₂', y: 'L' }, label: 'loss selon la sortie a₂',
      draw: [{ fn: loss, color: 'ink' }, ...TARGET] },
  },
  links: [['x', 'h', false, 'w₁ = 0,5'], ['one1', 'h', false, 'b₁ = −1'], ['h', 'o', false, 'w₂ = 2'], ['one2', 'o', false, 'b₂ = −1'], ['o', 'loss']],
  metrics: ['Sortie a₂', 'Loss', 'Gradients connus'],
  legend: { 'gradient (retour)': '#2e7d32' },
  steps: [
    { name: 'Qui est responsable ?', text: 'Le réseau a deux couches : z = w × entrée + b, puis a = <i>sigmoid</i>(z), deux fois. Il répond 0,5 alors que la cible est 1 : <i>loss</i> L = (0,5 − 1)² = 0,25. Quatre paramètres (écrits sur les liens) ont produit cette erreur. Lequel bouger, et de combien ? Les nombres sont un exemple inventé.',
      badge: FWD, chart: { sigmoid: [HERE], loss: [ERR] },
      metrics: { 'Sortie a₂': '0,5', Loss: ['0,25', 'bad'], 'Gradients connus': '0 sur 4' } },
    { name: 'On part de la loss', text: 'Première question, tout à droite : si la sortie a₂ monte, que fait la loss ? ∂L/∂a₂ = 2 × (a₂ − y) = 2 × (0,5 − 1) = <b>−1</b>. Négatif : augmenter a₂ fait baisser la loss.',
      badge: { ...FWD, o: '∂L/∂a₂ = −1' }, state: { o: 'ok' }, chart: { sigmoid: [HERE], loss: [...DLDA, ERR] }, flow: flow('loss', 'o') },
    { name: 'À travers la sigmoid', text: 'Dérivée locale de la sigmoid : a × (1 − a) = 0,5 × 0,5 = 0,25. La <i>chain rule</i> multiplie : ∂L/∂z₂ = −1 × 0,25 = <b>−0,25</b>. Le gradient qui arrive est multiplié par la dérivée locale, puis passé plus loin.',
      badge: { ...FWD, o: '∂L/∂z₂ = −1 × 0,25 = −0,25' }, state: { o: 'ok' }, chart: { sigmoid: [...DADZ, HERE], loss: [...DLDA, ERR] } },
    { name: 'Les paramètres de la couche 2', text: 'z₂ = w₂ × a₁ + b₂. Pour w₂, la dérivée locale est ce qu\'il multiplie, a₁ = 0,5 : ∂L/∂w₂ = −0,25 × 0,5 = <b>−0,125</b>. Pour b₂, elle vaut 1 : ∂L/∂b₂ = <b>−0,25</b>.',
      badge: { ...FWD, o: '∂L/∂z₂ = −0,25' }, state: { o: 'ok' }, link: G2, lit: ['h>o', 'one2>o'], chart: { sigmoid: [HERE], loss: [...DLDA, ERR] },
      metrics: { 'Gradients connus': '2 sur 4' } },
    { name: 'On descend à la couche 1', text: 'Le gradient continue vers a₁, multiplié cette fois par le poids traversé : ∂L/∂a₁ = −0,25 × w₂ = −0,25 × 2 = <b>−0,5</b>. On ne recalcule rien de la couche 2 : on réutilise son ∂L/∂z₂.',
      badge: { x: 'x = 2', h: '∂L/∂a₁ = −0,5', o: '∂L/∂z₂ = −0,25' }, state: { o: 'ok', h: 'ok' }, link: { 'one2>o': G2['one2>o'] }, chart: { sigmoid: [HERE], loss: [...DLDA, ERR] }, flow: flow('o', 'h') },
    { name: 'Encore une sigmoid', text: 'Même geste qu\'à la couche 2 : a₁ × (1 − a₁) = 0,25, donc ∂L/∂z₁ = −0,5 × 0,25 = <b>−0,125</b>. Chaque sigmoid traversée multiplie par 0,25 au mieux : plus le réseau est profond, plus le gradient qui arrive au début est petit.',
      badge: { x: 'x = 2', h: '∂L/∂z₁ = −0,5 × 0,25 = −0,125', o: '∂L/∂z₂ = −0,25' }, state: { o: 'ok', h: 'ok' }, link: G2, chart: { sigmoid: [...DADZ, HERE], loss: [...DLDA, ERR] } },
    { name: 'Les paramètres de la couche 1', text: 'z₁ = w₁ × x + b₁, avec x = 2 : ∂L/∂w₁ = −0,125 × 2 = <b>−0,25</b> et ∂L/∂b₁ = <b>−0,125</b>. Un seul passage de droite à gauche a donné les quatre gradients : c\'est la <i>backpropagation</i>.',
      badge: { x: 'x = 2', h: '∂L/∂z₁ = −0,125', o: '∂L/∂z₂ = −0,25' }, state: { o: 'ok', h: 'ok' }, link: { ...G2, ...G1 }, lit: ['x>h', 'one1>h'], chart: { sigmoid: [HERE], loss: [...DLDA, ERR] },
      metrics: { 'Gradients connus': ['4 sur 4', 'good'] } },
    { name: 'On corrige les quatre', text: 'Chaque paramètre fait un pas contre son gradient (learning rate 1) : w₁ = 0,5 + 0,25 = 0,75 ; b₁ = −0,875 ; w₂ = 2,125 ; b₂ = −0,75. On refait l\'aller : la sortie monte à <b>0,653</b> et la loss tombe de 0,25 à <b>0,12</b>.',
      badge: { x: 'x = 2', h: 'z₁ = 0,625 → a₁ = 0,651', o: 'z₂ = 0,634 → a₂ = 0,653' }, state: { o: 'on', h: 'on' },
      link: { 'x>h': 'w₁ → 0,75', 'one1>h': 'b₁ → −0,875', 'h>o': 'w₂ → 2,125', 'one2>o': 'b₂ → −0,75' }, lit: ['x>h', 'one1>h', 'h>o', 'one2>o'],
      chart: { sigmoid: [{ dot: [0, 0.5], color: 'grey', r: 4 }, { dot: [0.634, sig(0.634)], color: 'green', label: 'a ≈ 0,65' }],
        loss: [{ dot: [0.5, 0.25], color: 'grey', r: 4 }, { arrow: [[0.5, 0.25], [0.653, loss(0.653)]], color: 'green' }, { dot: [0.653, loss(0.653)], color: 'green', label: 'L = 0,12' }] },
      metrics: { 'Sortie a₂': '0,653', Loss: ['0,12', 'good'] } },
  ],
}
}
