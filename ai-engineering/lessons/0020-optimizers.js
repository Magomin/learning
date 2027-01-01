// The scene of the lesson. An invented example: a plateau whose slope is −0.1 everywhere, from w = 0 to w = 1, and three optimizers
// racing across it with the update rules of the repo's lesson:
//   SGD       w = w − lr·g                                        (lr = 1)
//   momentum  m = β·m + g, w = w − lr·m                           (lr = 1, β = 0.9)
//   Adam      m = β₁·m + (1 − β₁)·g, v = β₂·v + (1 − β₂)·g², m̂ = m / (1 − β₁ᵗ), v̂ = v / (1 − β₂ᵗ), w = w − lr·m̂ / √v̂   (lr = 0.25, β₁ = 0.9, β₂ = 0.999)
// Every figure is computed from these lines; the last step redoes four updates with a slope of −0.001.
// Two plots at the same place, one shown per step. land: the loss against w, the plateau and the drop after it (the heights are invented,
// only the slope −0.1 is the lesson's). race: where each optimizer stands (w) after each update, one line per optimizer.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
// w after each of four updates, from w = 0, for a rule (w, g, t) => w
const run = (rule, g) => [1, 2, 3, 4].reduce((ws, t) => [...ws, rule(ws[t - 1], g, t)], [0])
const sgd = () => (w, g) => w - g
const mom = (m = 0) => (w, g) => w - (m = 0.9 * m + g)
const adam = (m = 0, v = 0) => (w, g, t) => { m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g; return w - 0.25 * (m / (1 - 0.9 ** t)) / Math.sqrt(v / (1 - 0.999 ** t)) }
const SGD = run(sgd(), -0.1), MOM = run(mom(), -0.1), ADAM = run(adam(), -0.1)
const FLAT = { sgd: run(sgd(), -0.001), mom: run(mom(), -0.001), adam: run(adam(), -0.001) }
const say = (x, y, label, color) => ({ text: [x, y], label, color, anchor: 'start' })
// an optimizer's first n updates: its line, a dot per update, and its words right of the last one (lift moves them off another's)
const track = (ws, n, color, label, lift = 0) => [{ curve: ws.slice(0, n + 1).map((w, t) => [t, w]), color }, ...ws.slice(0, n + 1).map((w, t) => ({ dot: [t, w], color, r: t === n ? 6 : 3.5 })), say(n + 0.15, ws[n] + lift, label, color)]
const L = (w) => (w <= 1 ? 1 - 0.1 * w : Math.max(0.9 - 2.5 * (w - 1), 0))
const at = (w, color) => ({ dot: [w, L(w)], color, r: 4 })
window.SCENE = {
  nodes: {
    land: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-0.1, 1.9], y: [0, 1.4], ticks: { x: [0, 0.1, 0.5, 1] }, axes: { x: 'poids w', y: 'loss' }, label: 'le plateau, vu de côté',
      draw: [{ curve: [[0, L(0)], [1, L(1)]] }, { curve: [[1, L(1)], [1.36, 0]], dash: true }, { seg: [[1, 0], [1, L(1)]], dash: true, color: 'grey' },
        { text: [0.5, 0.78], label: 'plateau : pente −0,1 partout' }, say(1.22, 0.5, 'la vraie descente', 'ink')] },
    race: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 6.6], y: [0, 1.15], ticks: { x: [1, 2, 3, 4], y: [0.5, 1] }, axes: { x: 'pas', y: 'w' }, label: 'où en est chaque optimizer, pas après pas',
      draw: [{ seg: [[0, 1], [6.6, 1]], dash: true, color: 'grey' }, say(0.2, 1.06, 'w = 1 : fin du plateau', 'grey')] },
  },
  metrics: ['Pente', 'SGD', 'Momentum', 'Adam'],
  steps: [
    { name: 'Un plateau presque plat', text: 'Sur ce plateau la pente vaut −0,1 partout : un gradient minuscule, alors que la vraie descente commence au bout, à w = 1. Le <i>SGD</i> simple avance de <i>learning rate</i> × gradient à chaque pas. Les nombres sont un exemple inventé, avec un learning rate de 1.',
      show: ['land'], chart: { land: [{ dot: [0, L(0)], color: 'blue', label: 'SGD : w = 0' }] },
      metrics: { Pente: '−0,1', SGD: 'w = 0', Momentum: '–', Adam: '–' } },
    { name: 'SGD : 0,1 par pas', text: 'w = 0 − 1 × (−0,1) = <b>0,1</b>. Au pas suivant la pente est la même, donc le pas aussi : 0,2, puis 0,3. Il faudra dix pas pour traverser, et SGD ne retient rien d\'un pas à l\'autre.',
      show: ['land'], chart: { land: [at(0, 'grey'), at(0.2, 'grey'), at(0.3, 'grey'), { dot: [0.1, L(0.1)], color: 'blue' }, say(0.02, 1.16, 'SGD : w = 0,1, puis 0,2, puis 0,3', 'blue')] },
      metrics: { SGD: 'w = 0,1' } },
    { name: 'Momentum : une vitesse m', text: 'Le <i>momentum</i> garde une vitesse : m ← β × m + gradient, puis w ← w − lr × m (lr : le learning rate), avec β = 0,9. Premier pas : m = 0,9 × 0 + (−0,1) = <b>−0,1</b>, donc w = <b>0,1</b>. Pour l\'instant, rien de mieux que SGD.',
      show: ['race'], chart: { race: [...track(SGD, 1, 'blue', 'SGD : w = 0,1'), ...track(MOM, 1, 'yellow', 'momentum : m = −0,1, w = 0,1', 0.1)] },
      metrics: { Momentum: 'w = 0,1' } },
    { name: 'Deuxième pas : la vitesse s\'ajoute', text: 'm = 0,9 × (−0,1) + (−0,1) = <b>−0,19</b> : il reste 90 % de l\'ancienne vitesse, plus le nouveau gradient. w = 0,1 + 0,19 = <b>0,29</b>, quand SGD n\'est qu\'à 0,2.',
      show: ['race'], chart: { race: [...track(SGD, 2, 'blue', 'SGD : w = 0,2'), ...track(MOM, 2, 'yellow', 'momentum : m = −0,19, w = 0,29')] },
      metrics: { SGD: 'w = 0,2', Momentum: 'w = 0,29' } },
    { name: 'Quatre pas : 0,9 contre 0,4', text: 'm vaut −0,271 puis −0,344 : w = 0,561, puis <b>0,905</b>. SGD est à 0,4. Des gradients qui pointent tous du même côté s\'accumulent ; à la limite m tend vers gradient / (1 − β), dix fois le gradient.',
      show: ['race'], chart: { race: [...track(SGD, 4, 'blue', 'SGD : w = 0,4'), ...track(MOM, 4, 'yellow', 'momentum : w = 0,905')] },
      metrics: { SGD: 'w = 0,4', Momentum: ['w = 0,905', 'good'] } },
    { name: 'Adam : deux moyennes', text: '<i>Adam</i> tient une moyenne des gradients, m = 0,9 × 0 + 0,1 × (−0,1) = −0,01, et une moyenne de leurs carrés, v = 0,999 × 0 + 0,001 × (−0,1)² = 0,00001. Parties de 0, elles sont trop petites : la <i>bias correction</i> les redresse, m̂ = −0,01 / (1 − 0,9) = <b>−0,1</b> et v̂ = 0,00001 / (1 − 0,999) = <b>0,01</b>.',
      show: ['race'], chart: { race: [...track(SGD, 4, 'blue', 'SGD : w = 0,4'), ...track(MOM, 4, 'yellow', 'momentum : w = 0,905'), { dot: [0, 0], color: 'green' }, say(0.2, 0.9, 'Adam : m̂ = −0,1 ; v̂ = 0,01', 'green')] },
      metrics: { Adam: 'w = 0' } },
    { name: 'Adam : le pas vaut lr', text: 'w ← w − lr × m̂ / √v̂ = 0 − 0,25 × (−0,1) / 0,1 = <b>0,25</b>. La taille du gradient s\'est annulée, il ne reste que son signe. La pente ne changeant pas, chaque pas vaut 0,25 : quatre pas, w = <b>1</b> (lr = 0,25 pour l\'image ; le défaut d\'Adam est 0,001).',
      show: ['race'], chart: { race: [...track(SGD, 4, 'blue', 'SGD : w = 0,4'), ...track(MOM, 4, 'yellow', 'momentum : w = 0,905', -0.03), ...track(ADAM, 4, 'green', 'Adam : w = 1', 0.03)] },
      metrics: { Adam: ['w = 1', 'good'] } },
    { name: 'Plateau cent fois plus plat', text: 'On recommence avec une pente de −0,001. En quatre pas : SGD fait 4 × 0,001 = <b>0,004</b> ; momentum 0,001 × (1 + 1,9 + 2,71 + 3,44) = <b>0,009</b>. Adam divise toujours par √v̂ : (−0,001) / 0,001 = −1, encore 0,25 par pas, w = <b>1</b>. Voilà ce qu\'Adam ajoute : un pas à l\'échelle de chaque paramètre.',
      show: ['race'], chart: { race: [...track(FLAT.sgd, 4, 'blue', 'SGD : w = 0,004', 0.08), ...track(FLAT.mom, 4, 'yellow', 'momentum : w = 0,009', 0.16), ...track(FLAT.adam, 4, 'green', 'Adam : w = 1', 0.03)] },
      metrics: { Pente: '−0,001', SGD: ['w = 0,004', 'bad'], Momentum: ['w = 0,009', 'bad'], Adam: ['w = 1', 'good'] } },
  ],
}
}
