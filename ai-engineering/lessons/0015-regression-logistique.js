// The scene of the lesson. Left, the score as a line: z = 2 × hours − 9 (pass or fail an exam from the hours of revision), an invented
// example taken as already trained. Right, the sigmoid σ(z) = 1 / (1 + e^−z), which turns that score into a probability.
// A student is a point on each plot: (hours, z) on the left, (z, p) on the right; every p is computed below.
// The loss and the gradient of the last step are the repo's formulas (natural log).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const sigmoid = (z) => 1 / (1 + Math.exp(-z))
const score = (hours) => 2 * hours - 9
const SIG = { fn: sigmoid, color: 'ink' }
const HALF = { seg: [[-5, 0.5], [5, 0.5]], dash: true, color: 'grey' }
// a label beside a point, on the side the curve leaves free: below right, or (up) above left
const tag = ([x, y], label, color, up, [dx, dy]) => ({ text: up ? [x - dx, y + dy] : [x + dx, y - dy], label, color, anchor: up ? 'end' : 'start' })
// one student on the line, with the dashed line that reads the hours on the axis
const onLine = (hours, color, label, up) => [{ seg: [[hours, 0], [hours, score(hours)]], dash: true, color }, { dot: [hours, score(hours)], color }, tag([hours, score(hours)], label, color, up, [0.45, 1.5])]
// the same student on the sigmoid
const onSig = (z, color, label, up) => [{ seg: [[z, 0], [z, sigmoid(z)]], dash: true, color }, { dot: [z, sigmoid(z)], color }, tag([z, sigmoid(z)], label, color, up, [0.3, 0.06])]
const was = (z) => ({ dot: [z, sigmoid(z)], color: 'grey', r: 4 })
window.SCENE = {
  nodes: {
    line: { at: [0, 0], kind: 'chart', w: 5.5, h: 5.5, x: [0, 11], y: [-10, 12.5], ticks: { x: [2, 6, 8, 10], y: [-9, -5, 5, 10] }, axes: { x: 'heures', y: 'score z' },
      draw: [{ fn: score, color: 'ink' }] },
    sig: { at: [4.3, -4.3], kind: 'chart', w: 6.5, h: 5.5, x: [-5, 5], y: [0, 1.25], ticks: { x: [-4, -2, 2, 4], y: [0.5] }, axes: { x: 'score z', y: 'probabilité p' },
      draw: [{ seg: [[-5, 1], [5, 1]], dash: true, color: 'grey' }, { text: [-4.9, 1.05], label: '1', color: 'grey', anchor: 'start' }] },
  },
  links: [['line', 'sig', false, 'z']],
  metrics: ['Heures', 'Score z', 'Probabilité p'],
  steps: [
    { name: 'Un score n\'est pas une probabilité', text: 'On veut prédire réussite (1) ou échec (0) à un examen selon les heures de révision. Un modèle linéaire, inventé et déjà entraîné, donne un score : <b>z = 2 × heures − 9</b>. Pour 3 heures, z = −3 ; pour 10 heures, z = 11. Ni l\'un ni l\'autre n\'est une chance de réussir : il faut ramener z entre 0 et 1.',
      chart: { line: [...onLine(3, 'red', '3 h : z = −3'), ...onLine(10, 'red', '10 h : z = 11', true)],
        sig: [{ area: [[-5, 0], [5, 0], [5, 1], [-5, 1]], color: 'grey' }, { text: [2.5, 0.5], label: 'une probabilité' }, { text: [2.5, 0.42], label: 'vit entre 0 et 1' }] },
      metrics: { Heures: '–', 'Score z': '−3 … 11', 'Probabilité p': '?' } },
    { name: 'La sigmoid écrase le score', text: '<b>σ(z) = 1 / (1 + e<sup>−z</sup>)</b>, où e ≈ 2,718 est un nombre fixe. La courbe donne σ pour chaque score. À z = 0 : 1 / (1 + 1) = 0,5. À z = 2 : e<sup>−2</sup> = 0,135, donc 1 / 1,135 = 0,88. À z = −2 : 1 / (1 + 7,39) = 0,12. Jamais en dessous de 0, jamais au-dessus de 1.',
      chart: { sig: [SIG, ...onSig(-2, 'blue', '0,12', true), ...onSig(0, 'blue', '0,5'), ...onSig(2, 'blue', '0,88')] },
      metrics: { 'Score z': '–' } },
    { name: '6 heures : p = 0,95', text: 'Une élève a révisé 6 heures : z = 2 × 6 − 9 = <b>3</b>. σ(3) = 1 / (1 + 0,05) = <b>0,95</b>. Le modèle ne dit pas « réussite », il dit « 95 % de chances de réussir ».',
      chart: { line: onLine(6, 'blue', '6 h : z = 3', true), sig: [SIG, ...onSig(3, 'blue', 'p = 0,95')] },
      metrics: { Heures: '6', 'Score z': '3', 'Probabilité p': '0,95' } },
    { name: '3 heures : p = 0,05', text: 'Un autre a révisé 3 heures : z = 2 × 3 − 9 = <b>−3</b>, et σ(−3) = 1 / (1 + 20,1) = <b>0,05</b>. La courbe est symétrique : σ(−z) = 1 − σ(z). Même distance à zéro, même certitude, dans l\'autre sens.',
      chart: { line: onLine(3, 'blue', '3 h : z = −3'), sig: [SIG, was(3), tag([3, sigmoid(3)], '0,95', 'grey', false, [0.3, 0.06]), ...onSig(-3, 'blue', 'p = 0,05', true)] },
      metrics: { Heures: '3', 'Score z': '−3', 'Probabilité p': '0,05' } },
    { name: 'La frontière : z = 0', text: 'Pour décider, un seuil : réussite si p ≥ 0,5. Or p = 0,5 exactement quand z = 0, donc quand 2 × heures − 9 = 0 : <b>4,5 heures</b>. C\'est la <i>decision boundary</i> : un seul point ici, une droite avec deux features (deux mesures en entrée). La sigmoid ne la déplace pas, ce sont w et b qui la placent.',
      chart: { line: [{ area: [[4.5, -10], [11, -10], [11, 12.5], [4.5, 12.5]], color: 'green' }, { seg: [[4.5, -10], [4.5, 12.5]], dash: true, color: 'green' }, { dot: [4.5, 0], color: 'green' }, { text: [4.1, 1.5], label: '4,5 h', color: 'green', anchor: 'end' }, { text: [2.2, 8], label: 'échec', color: 'grey' }, { text: [8, -6], label: 'réussite', color: 'green' }],
        sig: [{ area: [[0, 0], [5, 0], [5, 1], [0, 1]], color: 'green' }, SIG, HALF, { dot: [0, 0.5], color: 'green' }, tag([0, 0.5], 'z = 0 : p = 0,5', 'green', false, [0.3, 0.07]), { text: [-2.8, 0.75], label: 'échec', color: 'grey' }, { text: [3, 0.25], label: 'réussite', color: 'green' }] },
      metrics: { Heures: '4,5', 'Score z': '0', 'Probabilité p': '0,5' } },
    { name: 'Près de la frontière, le doute', text: '5 heures : z = 1, p = 1 / (1 + 0,368) = <b>0,73</b>. 4 heures : z = −1, p = 0,27. Une heure de plus fait changer la décision, et le modèle l\'avoue : loin de 0 et loin de 1, il n\'est pas sûr.',
      chart: { line: [{ seg: [[4.5, -10], [4.5, 12.5]], dash: true, color: 'green' }, { dot: [4, -1], color: 'grey' }, { text: [3.7, -3.2], label: '4 h', color: 'grey', anchor: 'end' }, { dot: [5, 1], color: 'blue' }, { text: [4.1, 2.6], label: '5 h : z = 1', color: 'blue', anchor: 'end' }],
        sig: [{ area: [[0, 0], [5, 0], [5, 1], [0, 1]], color: 'green' }, SIG, HALF, ...onSig(-1, 'grey', '4 h : 0,27', true), ...onSig(1, 'blue', '5 h : p = 0,73')] },
      metrics: { Heures: '5', 'Score z': '1', 'Probabilité p': '0,73' } },
    { name: 'Loin, la courbe s\'aplatit', text: '6,5 heures : z = 4, p = <b>0,98</b>. Entre 6 et 6,5 heures la probabilité n\'a gagné que 0,03, alors qu\'entre 4 et 5 heures elle gagnait 0,46. Un élève à 50 heures resterait collé à 1 : il ne tire plus sur le modèle comme il tirerait sur une droite.',
      chart: { line: onLine(6.5, 'blue', '6,5 h : z = 4', true),
        sig: [SIG, was(-1), was(1), { seg: [[-1, 0.27], [1, 0.27]], dash: true, color: 'grey' }, { seg: [[1, 0.27], [1, 0.73]], color: 'grey' }, { text: [1.25, 0.47], label: '4 h → 5 h : + 0,46', color: 'grey', anchor: 'start' },
          { dot: [3, sigmoid(3)], color: 'blue' }, { dot: [4, sigmoid(4)], color: 'blue' }, { text: [4.9, 1.1], label: '6 h → 6,5 h : + 0,03', color: 'blue', anchor: 'end' }] },
      metrics: { Heures: '6,5', 'Score z': '4', 'Probabilité p': '0,98' } },
    { name: 'Apprendre w et b', text: 'L\'élève à 5 heures (p = 0,73) a réussi, y = 1. Sa loss est la cross-entropy, ici en logarithme naturel comme dans le code : −ln(0,73) = <b>0,31</b> ; s\'il avait échoué, −ln(0,27) = 1,31. Le gradient pour w est (p − y) × x = (0,73 − 1) × 5 = −1,35 : négatif, donc w monte. La même boucle que la régression linéaire.',
      chart: { line: [{ dot: [5, 1], color: 'green' }, { text: [4.1, 2.6], label: '5 h : z = 1', color: 'green', anchor: 'end' }],
        sig: [SIG, { arrow: [[1, 1], [1, sigmoid(1) + 0.03]], color: 'red' }, { text: [0.7, 0.87], label: 'p − y = −0,27', color: 'red', anchor: 'end' },
          { dot: [1, 1], color: 'green' }, { text: [1, 1.1], label: 'y = 1', color: 'green' }, { dot: [1, sigmoid(1)], color: 'green' }, tag([1, sigmoid(1)], 'p = 0,73 : loss 0,31', 'green', false, [0.3, 0.07])] },
      metrics: { Heures: '5', 'Score z': '1', 'Probabilité p': '0,73' } },
  ],
}
}
