// The scene of the lesson. An invented example with one number per layer: layer 1 computes z₁ = 2x + 1, layer 2 computes y = 3a − 4.
// Without an activation a = z₁ and the two layers are the single layer y = 3(2x + 1) − 4 = 6x − 1 (the collapse shown in the repo's lesson).
// With ReLU a = max(0, z₁); with sigmoid a = 1 / (1 + e^−z₁): sigmoid(−3) = 0.0474, sigmoid(3) = 0.9526. Every figure is computed from these lines.
// relu and sig stand at the same place: one node per activation, shown one at a time.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const LINEAR = ['x', 'l1', 'l2', 'y', 'one', 'y1']
const RELU = [...LINEAR, 'relu'], SIG = [...LINEAR, 'sig']
window.SCENE = {
  nodes: {
    x: { at: P(0, 0), kind: 'cell', color: 'blue', text: 'x' },
    l1: { at: P(1.8, 0), color: 'yellow', text: 'L₁', label: 'z₁ = 2x + 1' },
    relu: { at: P(3.6, 0), color: 'green', size: 0.8, text: 'ReLU', label: 'a = max(0, z₁)' },
    sig: { at: P(3.6, 0), color: 'red', size: 0.8, text: 'σ', label: 'a = sigmoid(z₁)' },
    l2: { at: P(5.4, 0), color: 'yellow', text: 'L₂', label: 'y = 3a − 4' },
    y: { at: P(7.2, 0), kind: 'cell', text: 'y' },
    one: { at: P(3.6, 3.6), color: 'grey', text: 'L', label: 'une seule couche : 6x − 1' },
    y1: { at: P(7.2, 3.6), kind: 'cell', text: 'y' },
  },
  links: [['x', 'l1'], ['l1', 'l2'], ['l1', 'relu'], ['relu', 'l2'], ['l1', 'sig'], ['sig', 'l2'], ['l2', 'y'], ['x', 'one'], ['one', 'y1']],
  metrics: ['Entrée x', 'Deux couches', 'Une couche, 6x − 1'],
  steps: [
    { name: 'Deux couches, sans activation', text: 'Deux couches à la suite, et rien entre elles : la sortie z₁ de la première entre telle quelle dans la seconde. Avec x = 1 : z₁ = 2 × 1 + 1 = <b>3</b>, puis y = 3 × 3 − 4 = <b>5</b>. Les nombres sont un exemple inventé.',
      show: ['x', 'l1', 'l2', 'y'], badge: { x: '1', l1: '2 × 1 + 1 = 3', l2: '3 × 3 − 4', y: '5' }, flow: [['x', 'l1', 'l2', 'y']],
      metrics: { 'Entrée x': '1', 'Deux couches': '5', 'Une couche, 6x − 1': '–' } },
    { name: 'Une seule couche fait pareil', text: 'Développe : 3 × (2x + 1) − 4 = 6x + 3 − 4 = <b>6x − 1</b>. Une seule couche, de poids 6 et de biais −1, donne la même sortie : 6 × 1 − 1 = <b>5</b>.',
      show: LINEAR, badge: { x: '1', l1: '3', l2: '3 × 3 − 4', y: '5', one: '6 × 1 − 1', y1: '5' }, state: { one: 'on', y1: 'on' }, flow: [['x', 'one', 'y1']],
      metrics: { 'Une couche, 6x − 1': '5' } },
    { name: 'Pour toute entrée', text: 'Avec x = −2 : z₁ = −3, y = 3 × (−3) − 4 = <b>−13</b> ; et 6 × (−2) − 1 = <b>−13</b>. C\'est vrai pour tout x, et pour cent couches comme pour deux : un empilement de couches linéaires s\'écrase en une seule. La profondeur ne sert à rien.',
      show: LINEAR, badge: { x: '−2', l1: '−3', l2: '3 × (−3) − 4', y: '−13', one: '6 × (−2) − 1', y1: '−13' }, state: { l1: 'hot', l2: 'hot', one: 'on', y1: 'on' },
      metrics: { 'Entrée x': '−2', 'Deux couches': ['−13', 'bad'], 'Une couche, 6x − 1': '−13' } },
    { name: 'ReLU entre les deux', text: 'On glisse une <i>activation</i> entre les couches : <b>ReLU</b>(z) = max(0, z). Toujours x = −2 : z₁ = −3, ReLU le remplace par <b>0</b>, et y = 3 × 0 − 4 = <b>−4</b>. La couche unique dit encore −13 : les deux réseaux ne sont plus le même.',
      show: RELU, cut: ['l1>l2'], badge: { x: '−2', l1: '−3', relu: '0', l2: '3 × 0 − 4', y: '−4', one: '6 × (−2) − 1', y1: '−13' }, state: { relu: 'on', y: 'ok', one: 'off', y1: 'off' }, flow: [['l1', 'relu', 'l2', 'y']],
      metrics: { 'Deux couches': ['−4', 'good'] } },
    { name: 'Le positif passe tel quel', text: 'Avec x = 1 : z₁ = 3, ReLU le laisse passer, y = 3 × 3 − 4 = <b>5</b>, comme avant. À droite de x = −0,5 la sortie suit 6x − 1 ; à gauche elle reste à −4. Ce coude, aucune couche unique ne peut le tracer, et chaque neurone ReLU de plus en ajoute un.',
      show: RELU, cut: ['l1>l2'], badge: { x: '1', l1: '3', relu: '3', l2: '3 × 3 − 4', y: '5', one: '6 × 1 − 1', y1: '5' }, state: { relu: 'on', y: 'ok' }, flow: [['l1', 'relu', 'l2', 'y']],
      metrics: { 'Entrée x': '1', 'Deux couches': '5', 'Une couche, 6x − 1': '5' } },
    { name: 'Sigmoid écrase le négatif', text: 'Autre activation : <b>sigmoid</b>(z) = 1 / (1 + e⁻ᶻ). Avec x = −2 : z₁ = −3 devient <b>0,047</b>, et y = 3 × 0,047 − 4 = <b>−3,86</b>. Là où ReLU coupe net à 0, sigmoid s\'en approche en douceur.',
      show: SIG, cut: ['l1>l2'], badge: { x: '−2', l1: '−3', sig: '0,047', l2: '3 × 0,047 − 4', y: '−3,86', one: '6 × (−2) − 1', y1: '−13' }, state: { sig: 'on', one: 'off', y1: 'off' }, flow: [['l1', 'sig', 'l2', 'y']],
      metrics: { 'Entrée x': '−2', 'Deux couches': '−3,86', 'Une couche, 6x − 1': '−13' } },
    { name: 'Sigmoid écrase aussi le positif', text: 'Avec x = 1 : z₁ = 3 devient <b>0,953</b>, et y = 3 × 0,953 − 4 = <b>−1,14</b>. Sigmoid ne dépasse jamais 1 : même z₁ = 300 donnerait y = −1. ReLU, elle, laisse 3 valoir 3 et 300 valoir 300.',
      show: SIG, cut: ['l1>l2'], badge: { x: '1', l1: '3', sig: '0,953', l2: '3 × 0,953 − 4', y: '−1,14', one: '6 × 1 − 1', y1: '5' }, state: { sig: 'on', one: 'off', y1: 'off' }, flow: [['l1', 'sig', 'l2', 'y']],
      metrics: { 'Entrée x': '1', 'Deux couches': '−1,14', 'Une couche, 6x − 1': '5' } },
    { name: 'Ce que le gradient traverse', text: 'Au retour, le gradient est multiplié par la pente de l\'activation. Pour z₁ = 3, la pente de sigmoid vaut 0,953 × 0,047 = <b>0,045</b> ; celle de ReLU vaut <b>1</b>, le gradient passe entier. Le prix : pour z₁ = −3 la pente de ReLU vaut <b>0</b>, L₁ n\'apprend rien de cet exemple, et un neurone négatif pour tous les exemples est un <i>dead neuron</i>.',
      show: RELU, cut: ['l1>l2'], badge: { x: '−2', l1: '−3 : gradient 0', relu: 'pente 0', l2: '3 × 0 − 4', y: '−4' }, state: { relu: 'hot', l1: 'off', one: 'off', y1: 'off' }, flow: [['y', 'l2', 'relu']],
      metrics: { 'Entrée x': '−2', 'Deux couches': '−4', 'Une couche, 6x − 1': '−13' } },
  ],
}
}
