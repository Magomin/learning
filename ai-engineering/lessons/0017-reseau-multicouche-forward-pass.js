// The scene of the lesson: the forward pass of the 2-2-1 network of the repo's lesson, with its hand-tuned XOR weights:
// hidden neuron 1 = OR (weights 20, 20, bias −10), hidden neuron 2 = NAND (−20, −20, bias 30), output = AND (20, 20, bias −30), all sigmoid.
// Every z and every sigmoid is recomputed here: sigmoid(10) = 0.99995, sigmoid(−10) = 0.00005, sigmoid(30) = 1 to 13 decimals.
// The output z uses the rounded hidden values in the text (20 + 20 − 30 = 10); with the exact ones it is 9.998, same sigmoid to 4 decimals.
// The network is drawn as neurons, each weight written on its link and each bias under its neuron; a step writes the product weight × input on the links it uses.
// The last step leaves the network for two planes: the four cases of XOR as the inputs see them, and as the hidden layer hands them on,
// with the output neuron's line 20 h₁ + 20 h₂ − 30 = 0, that is h₁ + h₂ = 1,5.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const NET = ['x1', 'x2', 'h1', 'h2', 'out']
const plane = (at, x, y, draw) => ({ at, kind: 'chart', w: 4.6, h: 4.6, x: [-0.8, 1.6], y: [-0.45, 1.6], axes: { x, y }, draw })
const under = (x, label, color) => ({ text: [x, -0.17], label, color, anchor: x ? 'middle' : 'start' })
const one = (x, y, label) => ({ dot: [x, y], color: 'green', label })
const zero = (x, y, label) => ({ dot: [x, y], color: 'red', label })
window.SCENE = {
  nodes: {
    x1: { at: P(0, 0), kind: 'neuron', size: 0.75, color: 'blue', label: 'x₁' },
    x2: { at: P(0, 4), kind: 'neuron', size: 0.75, color: 'blue', label: 'x₂' },
    h1: { at: P(2.6, -1.3), kind: 'neuron', color: 'yellow', label: 'h₁ : b = −10' },
    h2: { at: P(2.6, 5.3), kind: 'neuron', color: 'yellow', label: 'h₂ : b = 30' },
    out: { at: P(5.2, 2), kind: 'neuron', color: 'yellow', label: 'ŷ : b = −30' },
    inputs: plane(P(0.6, 4.8), 'x₁', 'x₂', [zero(0, 0), under(0.08, '(0, 0) : 0', 'red'), one(1, 0), under(1, '(1, 0) : 1', 'green'), one(0, 1, '(0, 1) : 1'), zero(1, 1, '(1, 1) : 0')]),
    hidden: plane(P(4.6, 4.8), 'h₁', 'h₂', [one(1, 1), { text: [0.8, 1.2], label: 'les deux cas 1', color: 'green', anchor: 'start' }, zero(0, 1), { text: [-0.12, 1], label: '(0, 1) : 0', color: 'red', anchor: 'end' }, zero(1, 0), under(1, '(1, 0) : 0', 'red'), { seg: [[0.1, 1.4], [1.4, 0.1]], dash: true, color: 'blue' }, { text: [0.12, 0.3], label: 'h₁ + h₂ = 1,5', color: 'blue', anchor: 'start' }]),
  },
  links: [['x1', 'h1', false, '20'], ['x1', 'h2', false, '−20'], ['x2', 'h1', false, '20'], ['x2', 'h2', false, '−20'], ['h1', 'out', false, '20'], ['h2', 'out', false, '20'], ['inputs', 'hidden', false, 'hidden layer']],
  metrics: ['Entrées', 'Hidden (h₁, h₂)', 'Sortie ŷ', 'XOR attendu'],
  steps: [
    { name: 'Trois neurones au lieu d\'un', text: 'Un neurone seul ne trace qu\'une droite, et aucune droite ne sépare les 1 et les 0 de XOR. Voici un réseau <b>2-2-1</b> : deux entrées, une <i>hidden layer</i> de deux neurones, un neurone de sortie. Chaque neurone a ses deux <i>weights</i>, écrits sur ses liens, et son <i>bias</i>, écrit sous lui : 9 paramètres en tout, ceux de la leçon du dépôt.',
      show: NET,
      metrics: { 'Entrées': '–', 'Hidden (h₁, h₂)': '–', 'Sortie ŷ': '–', 'XOR attendu': '–' } },
    { name: 'h₁ fait sa somme', text: 'Le <i>forward pass</i> commence : x₁ = 1, x₂ = 0. Le neurone h₁ fait comme tout neurone, z = 20 × 1 + 20 × 0 − 10 = <b>10</b>. Rien de neuf, sauf que les deux entrées vont aussi à h₂.',
      show: NET, badge: { x1: '1', x2: '0', h1: 'z = 10' }, state: { h1: 'on' },
      lit: ['x1>h1', 'x2>h1'], link: { 'x1>h1': '20 × 1', 'x2>h1': '20 × 0' },
      metrics: { 'Entrées': '1, 0', 'XOR attendu': '1' } },
    { name: 'La sigmoid écrase z', text: 'L\'<i>activation</i> est la <i>sigmoid</i>, 1 / (1 + e⁻ᶻ), toujours entre 0 et 1 : sigmoid(10) = <b>0,99995</b>, autant dire 1, et sigmoid(−10) donnerait 0,00005, autant dire 0. Avec des poids de 20, z vaut ±10 ou plus, et la sigmoid se comporte comme un interrupteur. h₁ s\'allume dès qu\'une entrée vaut 1 : c\'est un OR.',
      show: NET, badge: { x1: '1', x2: '0', h1: 'sigmoid(10) ≈ 1' }, state: { h1: 'ok' } },
    { name: 'h₂, avec ses propres poids', text: 'h₂ reçoit les mêmes entrées mais ses poids sont négatifs : z = −20 × 1 − 20 × 0 + 30 = <b>10</b>, sigmoid ≈ <b>1</b>. Il ne s\'éteint que si les deux entrées valent 1 (z = −10) : c\'est un NAND. La hidden layer a fini, elle sort le vecteur (1, 1).',
      show: NET, badge: { x1: '1', x2: '0', h1: '≈ 1', h2: 'z = 10 : ≈ 1' }, state: { h1: 'ok', h2: 'ok' },
      lit: ['x1>h2', 'x2>h2'], link: { 'x1>h2': '−20 × 1', 'x2>h2': '−20 × 0' },
      metrics: { 'Hidden (h₁, h₂)': '1, 1' } },
    { name: 'La sortie lit h, pas x', text: 'Le neurone de sortie ne voit jamais x₁ et x₂ : ses entrées sont h₁ et h₂. z = 20 × 1 + 20 × 1 − 30 = <b>10</b>, sigmoid ≈ <b>1</b>, et XOR(1, 0) = 1 : correct. La sortie d\'une couche est l\'entrée de la suivante, c\'est tout le forward pass.',
      show: NET, badge: { x1: '1', x2: '0', h1: '≈ 1', h2: '≈ 1', out: 'z = 10 : ≈ 1' }, state: { out: 'ok' },
      lit: ['h1>out', 'h2>out'], link: { 'h1>out': '20 × 1', 'h2>out': '20 × 1' },
      metrics: { 'Sortie ŷ': ['0,99995', 'good'] } },
    { name: 'Entrées (1, 1) : h₂ s\'éteint', text: 'Le cas qui bloquait un neurone seul. h₁ : z = 20 + 20 − 10 = 30, sigmoid ≈ 1 ; h₂ : z = −20 − 20 + 30 = <b>−10</b>, sigmoid ≈ <b>0</b>. La hidden layer sort (1, 0).',
      show: NET, badge: { x1: '1', x2: '1', h1: 'z = 30 : ≈ 1', h2: 'z = −10 : ≈ 0' }, state: { h1: 'ok', h2: 'off' },
      lit: ['x1>h1', 'x2>h1', 'x1>h2', 'x2>h2'], link: { 'x1>h1': '20 × 1', 'x2>h1': '20 × 1', 'x1>h2': '−20 × 1', 'x2>h2': '−20 × 1' },
      metrics: { 'Entrées': '1, 1', 'Hidden (h₁, h₂)': '1, 0', 'Sortie ŷ': '–', 'XOR attendu': '0' } },
    { name: 'La sortie tombe à 0', text: 'z = 20 × 1 + 20 × 0 − 30 = <b>−10</b>, sigmoid ≈ <b>0</b>, et XOR(1, 1) = 0 : correct. Le neurone de sortie est un simple AND : « au moins une entrée » (h₁) et « pas les deux » (h₂).',
      show: NET, badge: { x1: '1', x2: '1', h1: '≈ 1', h2: '≈ 0', out: 'z = −10 : ≈ 0' }, state: { h1: 'ok', h2: 'off', out: 'ok' },
      lit: ['h1>out', 'h2>out'], link: { 'h1>out': '20 × 1', 'h2>out': '20 × 0' },
      metrics: { 'Sortie ŷ': ['0,00005', 'good'] } },
    { name: 'Entrées (0, 0) : h₁ s\'éteint', text: 'h₁ : z = 0 + 0 − 10 = −10, soit ≈ 0 ; h₂ : z = 0 + 0 + 30 = 30, soit ≈ 1. Sortie : z = 20 × 0 + 20 × 1 − 30 = <b>−10</b>, soit ≈ <b>0</b>. Correct aussi, et (0, 1) se calcule comme (1, 0) : les quatre cas sont justes.',
      show: NET, badge: { x1: '0', x2: '0', h1: 'z = −10 : ≈ 0', h2: 'z = 30 : ≈ 1', out: 'z = −10 : ≈ 0' }, state: { h1: 'off', h2: 'ok', out: 'ok' },
      lit: ['h1>out', 'h2>out'], link: { 'x1>h1': '20 × 0', 'x2>h1': '20 × 0', 'x1>h2': '−20 × 0', 'x2>h2': '−20 × 0', 'h1>out': '20 × 0', 'h2>out': '20 × 1' },
      metrics: { 'Entrées': '0, 0', 'Hidden (h₁, h₂)': '0, 1', 'Sortie ŷ': ['0,00005', 'good'], 'XOR attendu': '0' } },
    { name: 'Pourquoi deux couches suffisent', text: 'La hidden layer a redessiné le problème : les deux cas « 1 » de XOR arrivent au même point h = (1, 1), les cas « 0 » en (0, 1) et (1, 0). Dans ce nouvel espace une seule droite sépare (1, 1) du reste, et c\'est celle du neurone de sortie. Le dépôt a réglé ces poids à la main ; la backpropagation les trouve toute seule.',
      show: ['inputs', 'hidden'], badge: { inputs: 'entrées : aucune droite', hidden: 'après la hidden layer : une droite' }, state: { inputs: 'hot', hidden: 'ok' },
      metrics: { 'Entrées': 'les 4 cas', 'Hidden (h₁, h₂)': '(1,1) ou non', 'Sortie ŷ': ['4 sur 4', 'good'], 'XOR attendu': '–' } },
  ],
}
}
