// The scene of the lesson. The bars are the sigmoid σ(z) = 1 / (1 + e^−z) for a score z = −4, −3, …, 4, computed below.
// The model z = 2 × hours − 9 (pass or fail an exam from the hours of revision) is an invented example, taken as already trained.
// The ball sits on the bar of one student's score. The loss and the gradient of the last step are the repo's formulas (natural log).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = 2.4 // a probability of 1 is 2.4 high
const GAP = 0.9
const sigmoid = (z) => 1 / (1 + Math.exp(-z))
const on = (z) => [...P((z + 4) * GAP, 0), sigmoid(z) * H]
const nodes = {}
for (let z = -4; z <= 4; z++) nodes['z' + (z + 4)] = { at: P((z + 4) * GAP, 0), dims: [0.6, 0.6, sigmoid(z) * H], color: 'grey', label: (z === 0 ? 'z = ' : '') + String(z).replace('-', '−') }
nodes.ball = { at: on(3), kind: 'cell', size: 0.42, color: 'red' }
const BARS = Object.keys(nodes).filter((id) => id !== 'ball')
const all = (state) => Object.fromEntries(BARS.map((id) => [id, state]))
const sides = { z0: 'off', z1: 'off', z2: 'off', z3: 'off', z4: 'on', z5: 'ok', z6: 'ok', z7: 'ok', z8: 'ok' }
window.SCENE = {
  nodes,
  metrics: ['Heures', 'Score z', 'Probabilité p'],
  steps: [
    { name: 'Un score n\'est pas une probabilité', text: 'On veut prédire réussite (1) ou échec (0) à un examen selon les heures de révision. Un modèle linéaire, inventé et déjà entraîné, donne un score : <b>z = 2 × heures − 9</b>. Pour 3 heures, z = −3 ; pour 10 heures, z = 11. Ni l\'un ni l\'autre n\'est une chance de réussir : il faut ramener z entre 0 et 1.',
      show: BARS, state: all('off'),
      metrics: { Heures: '–', 'Score z': '−3 … 11', 'Probabilité p': '?' } },
    { name: 'La sigmoid écrase le score', text: '<b>σ(z) = 1 / (1 + e<sup>−z</sup>)</b>. Chaque barre est σ pour un score. À z = 0 : 1 / (1 + 1) = 0,5. À z = 2 : e<sup>−2</sup> = 0,135, donc 1 / 1,135 = 0,88. À z = −2 : 1 / (1 + 7,39) = 0,12. Jamais en dessous de 0, jamais au-dessus de 1.',
      show: BARS, badge: { z2: '0,12', z4: '0,5', z6: '0,88' }, state: { z2: 'on', z4: 'on', z6: 'on' },
      metrics: { 'Score z': '–' } },
    { name: '6 heures : p = 0,95', text: 'Une élève a révisé 6 heures : z = 2 × 6 − 9 = <b>3</b>. σ(3) = 1 / (1 + 0,05) = <b>0,95</b>. Le modèle ne dit pas « réussite », il dit « 95 % de chances de réussir ».',
      show: [...BARS, 'ball'], at: { ball: on(3) }, badge: { ball: 'p = 0,95' },
      metrics: { Heures: '6', 'Score z': '3', 'Probabilité p': '0,95' } },
    { name: '3 heures : p = 0,05', text: 'Un autre a révisé 3 heures : z = 2 × 3 − 9 = <b>−3</b>, et σ(−3) = 1 / (1 + 20,1) = <b>0,05</b>. La courbe est symétrique : σ(−z) = 1 − σ(z). Même distance à zéro, même certitude, dans l\'autre sens.',
      show: [...BARS, 'ball'], at: { ball: on(-3) }, badge: { ball: 'p = 0,05' },
      metrics: { Heures: '3', 'Score z': '−3', 'Probabilité p': '0,05' } },
    { name: 'La frontière : z = 0', text: 'Pour décider, un seuil : réussite si p ≥ 0,5. Or p = 0,5 exactement quand z = 0, donc quand 2 × heures − 9 = 0 : <b>4,5 heures</b>. C\'est la <i>decision boundary</i> : un seul point ici, une droite avec deux features. La sigmoid ne la déplace pas, ce sont w et b qui la placent.',
      show: [...BARS, 'ball'], at: { ball: on(0) }, badge: { ball: '4,5 h' }, state: sides,
      metrics: { Heures: '4,5', 'Score z': '0', 'Probabilité p': '0,5' } },
    { name: 'Près de la frontière, le doute', text: '5 heures : z = 1, p = 1 / (1 + 0,368) = <b>0,73</b>. 4 heures : z = −1, p = 0,27. Une heure de plus fait changer la décision, et le modèle l\'avoue : loin de 0 et loin de 1, il n\'est pas sûr.',
      show: [...BARS, 'ball'], at: { ball: on(1) }, badge: { ball: 'p = 0,73', z3: '0,27' }, state: sides,
      metrics: { Heures: '5', 'Score z': '1', 'Probabilité p': '0,73' } },
    { name: 'Loin, la courbe s\'aplatit', text: '6,5 heures : z = 4, p = <b>0,98</b>. Entre 6 et 6,5 heures la probabilité n\'a gagné que 0,03, alors qu\'entre 4 et 5 heures elle gagnait 0,46. Un élève à 50 heures resterait collé à 1 : il ne tire plus sur le modèle comme il tirerait sur une droite.',
      show: [...BARS, 'ball'], at: { ball: on(4) }, badge: { ball: 'p = 0,98' },
      metrics: { Heures: '6,5', 'Score z': '4', 'Probabilité p': '0,98' } },
    { name: 'Apprendre w et b', text: 'L\'élève à 5 heures (p = 0,73) a réussi, y = 1. Sa loss est la cross-entropy, ici en logarithme naturel comme dans le code : −ln(0,73) = <b>0,31</b> ; s\'il avait échoué, −ln(0,27) = 1,31. Le gradient pour w est (p − y) × x = (0,73 − 1) × 5 = −1,35 : négatif, donc w monte. La même boucle que la régression linéaire.',
      show: [...BARS, 'ball'], at: { ball: on(1) }, badge: { ball: 'y = 1, loss 0,31' }, state: { ball: 'ok' },
      metrics: { Heures: '5', 'Score z': '1', 'Probabilité p': '0,73' } },
  ],
}
}
