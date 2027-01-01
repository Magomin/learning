// The scene of the lesson. An invented example with one number per layer: layer 1 computes z₁ = 2x + 1, layer 2 computes y = 3a − 4.
// Without an activation a = z₁ and the two layers are the single layer y = 3(2x + 1) − 4 = 6x − 1 (the collapse shown in the repo's lesson).
// With ReLU a = max(0, z₁); with sigmoid a = 1 / (1 + e^−z₁): sigmoid(−3) = 0.0474, sigmoid(3) = 0.9526. Every figure is computed from these lines.
// Two plots at the same place, one shown per step: out is the whole network (y against x), act is the activation alone (a against z₁).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const sig = (z) => 1 / (1 + Math.exp(-z)), one = (x) => 6 * x - 1
const net = (act) => (x) => 3 * act(2 * x + 1) - 4
const line = (f, a, b, more) => ({ curve: Array.from({ length: 61 }, (_, i) => [a + (b - a) * i / 60, f(a + (b - a) * i / 60)]), ...more })
const dot = (x, y, color) => ({ dot: [x, y], color, r: color === 'grey' ? 4 : 6 })
const say = (x, y, label, color, anchor) => ({ text: [x, y], label, color, anchor })
// a dot on the rising line, its words to the right and below, clear of the line
const tag = (x, y, color, label) => [dot(x, y, color), say(x + 0.2, y - 1.7, label, color, 'start')]
// out: the single layer under the two layers (the same line), then the single layer alone, then the network with each activation
const two = say(-3, 6.5, 'deux couches : 3(2x + 1) − 4', 'ink', 'start')
const both = [line(one, -2.3, 1.6, { color: 'blue' }), line(one, -2.3, 1.6, { dash: true }), two, say(0.5, -11, 'une couche : 6x − 1', 'blue', 'start')]
const alone = line(one, -2.3, 1.6, { color: 'grey', dash: true })
const reluNet = { curve: [[-3.2, -4], [-0.5, -4], [1.6, 8.6]], color: 'green' }, sigNet = line(net(sig), -3.2, 3.2, { color: 'red' })
const relu = { curve: [[-4.5, 0], [0, 0], [4.5, 4.5]], color: 'green' }, sigm = line(sig, -4.5, 4.5, { color: 'red' })
window.SCENE = {
  nodes: {
    out: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-3.2, 3.2], y: [-15.5, 9.5], ticks: { x: [-2, 1], y: [-13, -4, 5] }, axes: { x: 'entrée x', y: 'sortie y' }, label: 'le réseau entier : y selon x' },
    act: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-4.5, 4.5], y: [-1.5, 4.5], ticks: { x: [-3, 3], y: [1, 3] }, axes: { x: 'z₁', y: 'a' }, label: 'l\'activation seule : a selon z₁' },
  },
  metrics: ['Entrée x', 'Deux couches', 'Une couche, 6x − 1'],
  steps: [
    { name: 'Deux couches, sans activation', text: 'Deux couches à la suite, et rien entre elles : la sortie z₁ de la première entre telle quelle dans la seconde. Avec x = 1 : z₁ = 2 × 1 + 1 = <b>3</b>, puis y = 3 × 3 − 4 = <b>5</b>. Les nombres sont un exemple inventé.',
      show: ['out'], chart: { out: [line(one, -2.3, 1.6), two, ...tag(1, 5, 'blue', 'x = 1 → y = 5')] },
      metrics: { 'Entrée x': '1', 'Deux couches': '5', 'Une couche, 6x − 1': '–' } },
    { name: 'Une seule couche fait pareil', text: 'Développe : 3 × (2x + 1) − 4 = 6x + 3 − 4 = <b>6x − 1</b>. Une seule couche, de poids 6 et de biais −1, donne la même sortie : 6 × 1 − 1 = <b>5</b>.',
      show: ['out'], chart: { out: [...both, ...tag(1, 5, 'blue', 'x = 1 → y = 5')] },
      metrics: { 'Une couche, 6x − 1': '5' } },
    { name: 'Pour toute entrée', text: 'Avec x = −2 : z₁ = −3, y = 3 × (−3) − 4 = <b>−13</b> ; et 6 × (−2) − 1 = <b>−13</b>. C\'est vrai pour tout x, et pour cent couches comme pour deux : un empilement de couches linéaires s\'écrase en une seule. La profondeur ne sert à rien.',
      show: ['out'], chart: { out: [...both, dot(1, 5, 'grey'), dot(-2, -13, 'red'), say(-2.2, -12.4, 'x = −2 → y = −13', 'red', 'end')] },
      metrics: { 'Entrée x': '−2', 'Deux couches': ['−13', 'bad'], 'Une couche, 6x − 1': '−13' } },
    { name: 'ReLU entre les deux', text: 'On glisse une <i>activation</i> entre les couches : <b>ReLU</b>(z) = max(0, z). Toujours x = −2 : z₁ = −3, ReLU le remplace par <b>0</b>, et y = 3 × 0 − 4 = <b>−4</b>. La couche unique dit encore −13 : les deux réseaux ne sont plus le même.',
      show: ['out'], chart: { out: [alone, reluNet, dot(-2, -13, 'grey'), { arrow: [[-2, -12.4], [-2, -4.8]], color: 'green' }, dot(-2, -4, 'green'), say(-2.2, -6.2, 'x = −2 → y = −4', 'green', 'end'), say(-2.2, -13.4, 'une couche : −13', 'grey', 'end')] },
      metrics: { 'Deux couches': ['−4', 'good'] } },
    { name: 'Le positif passe tel quel', text: 'Avec x = 1 : z₁ = 3, ReLU le laisse passer, y = 3 × 3 − 4 = <b>5</b>, comme avant. À droite de x = −0,5 la sortie suit 6x − 1 ; à gauche elle reste à −4. Ce coude, aucune couche unique ne peut le tracer, et chaque neurone ReLU de plus en ajoute un.',
      show: ['out'], chart: { out: [alone, reluNet, dot(-0.5, -4, 'ink'), say(-0.7, -6.2, 'coude : x = −0,5', 'ink', 'end'), ...tag(1, 5, 'green', 'x = 1 → y = 5')] },
      metrics: { 'Entrée x': '1', 'Deux couches': '5', 'Une couche, 6x − 1': '5' } },
    { name: 'Sigmoid écrase le négatif', text: 'Autre activation : <b>sigmoid</b>(z) = 1 / (1 + e⁻ᶻ). Avec x = −2 : z₁ = −3 devient <b>0,047</b>, et y = 3 × 0,047 − 4 = <b>−3,86</b>. Là où ReLU coupe net à 0, sigmoid s\'en approche en douceur.',
      show: ['act'], chart: { act: [{ ...relu, color: 'grey', dash: true }, say(2.2, 3.4, 'ReLU', 'grey', 'end'), sigm, say(4.4, 1.25, 'sigmoid', 'red', 'end'), dot(-3, sig(-3), 'red'), say(-4.4, -0.8, 'z₁ = −3 → a = 0,047', 'red', 'start')] },
      metrics: { 'Entrée x': '−2', 'Deux couches': '−3,86', 'Une couche, 6x − 1': '−13' } },
    { name: 'Sigmoid écrase aussi le positif', text: 'Avec x = 1 : z₁ = 3 devient <b>0,953</b>, et y = 3 × 0,953 − 4 = <b>−1,14</b>. Sigmoid ne dépasse jamais 1 : même z₁ = 300 donnerait y = −1. ReLU, elle, laisse 3 valoir 3 et 300 valoir 300.',
      show: ['out'], chart: { out: [alone, { seg: [[-3.2, -1], [3.2, -1]], dash: true, color: 'grey' }, say(-3.1, 2.2, 'plafond de sigmoid : y = −1', 'grey', 'start'), sigNet, dot(1, 5, 'grey'), say(1.2, 4.2, 'une couche : 5', 'grey', 'start'), dot(1, net(sig)(1), 'red'), say(1.2, -3.2, 'x = 1 → y = −1,14', 'red', 'start')] },
      metrics: { 'Entrée x': '1', 'Deux couches': '−1,14', 'Une couche, 6x − 1': '5' } },
    { name: 'Ce que le gradient traverse', text: 'Au retour, le gradient est multiplié par la pente de l\'activation. Pour z₁ = 3, la pente de sigmoid vaut 0,953 × 0,047 = <b>0,045</b> ; celle de ReLU vaut <b>1</b>, le gradient passe entier. Le prix : pour z₁ = −3 la pente de ReLU vaut <b>0</b>, ce neurone n\'apprend rien de cet exemple, et un neurone négatif pour tous les exemples est un <i>dead neuron</i>.',
      show: ['act'], chart: { act: [relu, sigm, dot(3, 3, 'green'), say(3.25, 2.5, 'ReLU : pente 1', 'green', 'start'), dot(3, sig(3), 'red'), say(2.8, 1.5, 'sigmoid : pente 0,045', 'red', 'end'), dot(-3, 0, 'green'), say(-4.4, -0.8, 'ReLU : pente 0', 'green', 'start')] },
      metrics: { 'Entrée x': '−2', 'Deux couches': '−4', 'Une couche, 6x − 1': '−13' } },
  ],
}
}
