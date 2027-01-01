// The scene of the lesson. An invented example: a plateau whose slope is −0.1 everywhere, from w = 0 to w = 1, and three optimizers
// racing across it with the update rules of the repo's lesson:
//   SGD       w = w − lr·g                                        (lr = 1)
//   momentum  m = β·m + g, w = w − lr·m                           (lr = 1, β = 0.9)
//   Adam      m = β₁·m + (1 − β₁)·g, v = β₂·v + (1 − β₂)·g², m̂ = m / (1 − β₁ᵗ), v̂ = v / (1 − β₂ᵗ), w = w − lr·m̂ / √v̂   (lr = 0.25, β₁ = 0.9, β₂ = 0.999)
// Every figure is computed from these lines; the last step redoes four updates with a slope of −0.001.
// A lane is 8 long for w from 0 to 1. A ball's first place is the end of its lane, so that it is drawn over the lane; each step places it.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const LANE = { s: 0, m: 2.2, a: 4.4 }
const lane = (y) => ({ at: [4, y], dims: [9.2, 0.9, 0.1], color: 'grey' })
const ball = (y, color, label) => ({ at: [8.4, y, 0.1], kind: 'cell', size: 0.45, color, label })
const at = (s, m, a) => ({ sgd: [8 * s, LANE.s, 0.1], mom: [8 * m, LANE.m, 0.1], adam: [8 * a, LANE.a, 0.1] })
const ONE = ['laneS', 'sgd', 'end'], TWO = [...ONE, 'laneM', 'mom'], ALL = [...TWO, 'laneA', 'adam']
window.SCENE = {
  nodes: {
    laneS: lane(LANE.s), laneM: lane(LANE.m), laneA: lane(LANE.a),
    end: { at: [8.95, 2.2], dims: [0.4, 5.4, 0.16], color: 'green', label: 'w = 1 : la vraie descente' },
    sgd: ball(LANE.s, 'blue', 'SGD'), mom: ball(LANE.m, 'yellow', 'momentum'), adam: ball(LANE.a, 'white', 'Adam'),
  },
  metrics: ['Pente', 'SGD', 'Momentum', 'Adam'],
  steps: [
    { name: 'Un plateau presque plat', text: 'Sur ce plateau la pente vaut −0,1 partout : un gradient minuscule, alors que la vraie descente commence au bout, à w = 1. Le <i>SGD</i> simple avance de <i>learning rate</i> × gradient à chaque pas. Les nombres sont un exemple inventé, avec un learning rate de 1.',
      show: ONE, at: at(0, 0, 0), badge: { sgd: 'w = 0' },
      metrics: { Pente: '−0,1', SGD: 'w = 0', Momentum: '–', Adam: '–' } },
    { name: 'SGD : 0,1 par pas', text: 'w = 0 − 1 × (−0,1) = <b>0,1</b>. Au pas suivant la pente est la même, donc le pas aussi : 0,2, puis 0,3. Il faudra dix pas pour traverser, et SGD ne retient rien d\'un pas à l\'autre.',
      show: ONE, at: at(0.1, 0, 0), badge: { sgd: 'w = 0,1' },
      metrics: { SGD: 'w = 0,1' } },
    { name: 'Momentum : une vitesse m', text: 'Le <i>momentum</i> garde une vitesse : m ← β × m + gradient, puis w ← w − lr × m, avec β = 0,9. Premier pas : m = 0,9 × 0 + (−0,1) = <b>−0,1</b>, donc w = <b>0,1</b>. Pour l\'instant, rien de mieux que SGD.',
      show: TWO, at: at(0.1, 0.1, 0), badge: { sgd: 'w = 0,1', mom: 'm = −0,1' },
      metrics: { Momentum: 'w = 0,1' } },
    { name: 'Deuxième pas : la vitesse s\'ajoute', text: 'm = 0,9 × (−0,1) + (−0,1) = <b>−0,19</b> : il reste 90 % de l\'ancienne vitesse, plus le nouveau gradient. w = 0,1 + 0,19 = <b>0,29</b>, quand SGD n\'est qu\'à 0,2.',
      show: TWO, at: at(0.2, 0.29, 0), badge: { sgd: 'w = 0,2', mom: 'm = −0,19' },
      metrics: { SGD: 'w = 0,2', Momentum: 'w = 0,29' } },
    { name: 'Quatre pas : 0,9 contre 0,4', text: 'm vaut −0,271 puis −0,344 : w = 0,561, puis <b>0,905</b>. SGD est à 0,4. Des gradients qui pointent tous du même côté s\'accumulent ; à la limite m tend vers gradient / (1 − β), dix fois le gradient.',
      show: TWO, at: at(0.4, 0.905, 0), badge: { sgd: 'w = 0,4', mom: 'w = 0,905' },
      metrics: { SGD: 'w = 0,4', Momentum: ['w = 0,905', 'good'] } },
    { name: 'Adam : deux moyennes', text: '<i>Adam</i> tient une moyenne des gradients, m = 0,9 × 0 + 0,1 × (−0,1) = −0,01, et une moyenne de leurs carrés, v = 0,999 × 0 + 0,001 × (−0,1)² = 0,00001. Parties de 0, elles sont trop petites : la <i>bias correction</i> les redresse, m̂ = −0,01 / (1 − 0,9) = <b>−0,1</b> et v̂ = 0,00001 / (1 − 0,999) = <b>0,01</b>.',
      show: ALL, at: at(0.4, 0.905, 0), badge: { adam: 'm̂ = −0,1 ; v̂ = 0,01' },
      metrics: { Adam: 'w = 0' } },
    { name: 'Adam : le pas vaut lr', text: 'w ← w − lr × m̂ / √v̂ = 0 − 0,25 × (−0,1) / 0,1 = <b>0,25</b>. La taille du gradient s\'est annulée, il ne reste que son signe. La pente ne changeant pas, chaque pas vaut 0,25 : quatre pas, w = <b>1</b> (lr = 0,25 pour l\'image ; le défaut d\'Adam est 0,001).',
      show: ALL, at: at(0.4, 0.905, 1), badge: { sgd: 'w = 0,4', mom: 'w = 0,905', adam: 'w = 1' },
      metrics: { Adam: ['w = 1', 'good'] } },
    { name: 'Plateau cent fois plus plat', text: 'On recommence avec une pente de −0,001. En quatre pas : SGD fait 4 × 0,001 = <b>0,004</b> ; momentum 0,001 × (1 + 1,9 + 2,71 + 3,44) = <b>0,009</b>. Adam divise toujours par √v̂ : (−0,001) / 0,001 = −1, encore 0,25 par pas, w = <b>1</b>. Voilà ce qu\'Adam ajoute : un pas à l\'échelle de chaque paramètre.',
      show: ALL, at: at(0.004, 0.009, 1), badge: { sgd: 'w = 0,004', mom: 'w = 0,009', adam: 'w = 1' }, state: { sgd: 'hot', mom: 'hot', adam: 'ok' },
      metrics: { Pente: '−0,001', SGD: ['w = 0,004', 'bad'], Momentum: ['w = 0,009', 'bad'], Adam: ['w = 1', 'good'] } },
  ],
}
}
