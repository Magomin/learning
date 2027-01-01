// The scene of the lesson: the 2-layer network of the repo's lesson, one neuron per layer:
// z1 = w1·x + b1, a1 = sigmoid(z1), z2 = w2·a1 + b2, a2 = sigmoid(z2), L = (a2 − y)², and its backward pass.
// The numbers are an invented example, chosen so that both z are 0 and both sigmoids give 0.5:
// x = 2, w1 = 0.5, b1 = −1, w2 = 2, b2 = −1, y = 1. Every gradient is computed from the repo's formulas
// (checked against a finite difference); the last step uses a learning rate of 1.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const box = (c, text, color) => ({ at: P(c, 0), size: 0.8, text, color })
const weight = (c, text, label) => ({ at: P(c, 2.7), kind: 'cell', size: 0.8, color: 'yellow', text, label })
const FWD = { x: '2', z1: '0', a1: '0,5', z2: '0', a2: '0,5', L: '0,25' }
window.SCENE = {
  nodes: {
    x: { at: P(0, 0), kind: 'cell', size: 0.8, color: 'blue', text: 'x' },
    z1: box(1.5, 'z₁'), a1: box(3, 'a₁'), z2: box(4.5, 'z₂'), a2: box(6, 'a₂'), L: box(7.5, 'L', 'grey'),
    w1: weight(0.9, 'w₁', 'w₁ = 0,5'), b1: weight(2.1, 'b₁', 'b₁ = −1'),
    w2: weight(3.9, 'w₂', 'w₂ = 2'), b2: weight(5.1, 'b₂', 'b₂ = −1'),
    y: { at: P(7.5, 2.7), kind: 'cell', size: 0.8, color: 'blue', text: 'y', label: 'cible y = 1' },
  },
  links: [['x', 'z1'], ['z1', 'a1'], ['a1', 'z2'], ['z2', 'a2'], ['a2', 'L'], ['w1', 'z1'], ['b1', 'z1'], ['w2', 'z2'], ['b2', 'z2'], ['y', 'L']],
  metrics: ['Sortie a₂', 'Loss', 'Gradients connus'],
  legend: { 'gradient (retour)': '#2e7d32' },
  steps: [
    { name: 'Qui est responsable ?', text: 'Le réseau a deux couches : z = w × entrée + b, puis a = <i>sigmoid</i>(z), deux fois. Il répond 0,5 alors que la cible est 1 : <i>loss</i> L = (0,5 − 1)² = 0,25. Quatre paramètres (en jaune) ont produit cette erreur. Lequel bouger, et de combien ? Les nombres sont un exemple inventé.',
      badge: FWD, state: { L: 'hot' },
      metrics: { 'Sortie a₂': '0,5', Loss: ['0,25', 'bad'], 'Gradients connus': '0 sur 4' } },
    { name: 'On part de la loss', text: 'Première question, tout à droite : si la sortie a₂ monte, que fait la loss ? ∂L/∂a₂ = 2 × (a₂ − y) = 2 × (0,5 − 1) = <b>−1</b>. Négatif : augmenter a₂ fait baisser la loss.',
      badge: { ...FWD, a2: '∂L/∂a₂ = −1' }, state: { a2: 'ok' }, flow: [{ path: ['L', 'a2'], kind: 'gradient (retour)' }] },
    { name: 'À travers la sigmoid', text: 'Dérivée locale de la sigmoid : a × (1 − a) = 0,5 × 0,5 = 0,25. La <i>chain rule</i> multiplie : ∂L/∂z₂ = −1 × 0,25 = <b>−0,25</b>. Le gradient qui arrive est multiplié par la dérivée locale, puis passé plus loin.',
      badge: { ...FWD, a2: '∂L/∂a₂ = −1', z2: '∂L/∂z₂ = −0,25' }, state: { a2: 'ok', z2: 'ok' }, flow: [{ path: ['a2', 'z2'], kind: 'gradient (retour)' }] },
    { name: 'Les paramètres de la couche 2', text: 'z₂ = w₂ × a₁ + b₂. Pour w₂, la dérivée locale est ce qu\'il multiplie, a₁ = 0,5 : ∂L/∂w₂ = −0,25 × 0,5 = <b>−0,125</b>. Pour b₂, elle vaut 1 : ∂L/∂b₂ = <b>−0,25</b>.',
      badge: { ...FWD, a2: '∂L/∂a₂ = −1', z2: '∂L/∂z₂ = −0,25', w2: '−0,125', b2: '−0,25' }, state: { a2: 'ok', z2: 'ok', w2: 'ok', b2: 'ok' },
      flow: [{ path: ['z2', 'w2'], kind: 'gradient (retour)' }, { path: ['z2', 'b2'], kind: 'gradient (retour)' }],
      metrics: { 'Gradients connus': '2 sur 4' } },
    { name: 'On descend à la couche 1', text: 'Le gradient continue vers a₁, multiplié cette fois par le poids traversé : ∂L/∂a₁ = −0,25 × w₂ = −0,25 × 2 = <b>−0,5</b>. On ne recalcule rien de la couche 2 : on réutilise son ∂L/∂z₂.',
      badge: { x: '2', z1: '0', a1: '∂L/∂a₁ = −0,5', z2: '∂L/∂z₂ = −0,25', a2: '∂L/∂a₂ = −1', L: '0,25', w2: '−0,125', b2: '−0,25' }, state: { a2: 'ok', z2: 'ok', w2: 'ok', b2: 'ok', a1: 'ok' },
      flow: [{ path: ['z2', 'a1'], kind: 'gradient (retour)' }] },
    { name: 'Encore une sigmoid', text: 'Même geste qu\'à la couche 2 : a₁ × (1 − a₁) = 0,25, donc ∂L/∂z₁ = −0,5 × 0,25 = <b>−0,125</b>. Chaque sigmoid traversée multiplie par 0,25 au mieux : plus le réseau est profond, plus le gradient qui arrive au début est petit.',
      badge: { x: '2', z1: '∂L/∂z₁ = −0,125', a1: '∂L/∂a₁ = −0,5', z2: '∂L/∂z₂ = −0,25', a2: '∂L/∂a₂ = −1', L: '0,25', w2: '−0,125', b2: '−0,25' }, state: { a2: 'ok', z2: 'ok', w2: 'ok', b2: 'ok', a1: 'ok', z1: 'ok' },
      flow: [{ path: ['a1', 'z1'], kind: 'gradient (retour)' }] },
    { name: 'Les paramètres de la couche 1', text: 'z₁ = w₁ × x + b₁, avec x = 2 : ∂L/∂w₁ = −0,125 × 2 = <b>−0,25</b> et ∂L/∂b₁ = <b>−0,125</b>. Un seul passage de droite à gauche a donné les quatre gradients : c\'est la <i>backpropagation</i>.',
      badge: { x: '2', z1: '∂L/∂z₁ = −0,125', a1: '∂L/∂a₁ = −0,5', z2: '∂L/∂z₂ = −0,25', a2: '∂L/∂a₂ = −1', L: '0,25', w2: '−0,125', b2: '−0,25', w1: '−0,25', b1: '−0,125' },
      state: { a2: 'ok', z2: 'ok', w2: 'ok', b2: 'ok', a1: 'ok', z1: 'ok', w1: 'ok', b1: 'ok' },
      flow: [{ path: ['z1', 'w1'], kind: 'gradient (retour)' }, { path: ['z1', 'b1'], kind: 'gradient (retour)' }],
      metrics: { 'Gradients connus': ['4 sur 4', 'good'] } },
    { name: 'On corrige les quatre', text: 'Chaque paramètre fait un pas contre son gradient (learning rate 1) : w₁ = 0,5 + 0,25 = 0,75 ; b₁ = −0,875 ; w₂ = 2,125 ; b₂ = −0,75. On refait l\'aller : la sortie monte à <b>0,653</b> et la loss tombe de 0,25 à <b>0,12</b>.',
      badge: { x: '2', z1: '0,625', a1: '0,651', z2: '0,634', a2: '0,653', L: '0,12', w1: '→ 0,75', b1: '→ −0,875', w2: '→ 2,125', b2: '→ −0,75' }, state: { w1: 'on', b1: 'on', w2: 'on', b2: 'on', L: 'ok' },
      metrics: { 'Sortie a₂': '0,653', Loss: ['0,12', 'good'] } },
  ],
}
}
