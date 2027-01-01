// The scene of the lesson. Left, the curve of the surprise −log2(p), in bits, of an event of probability p: 0 bit at p = 1,
// one more bit each time p is halved. Right, a distribution as bars. The weather source (1/2, 1/4, 1/4), the model that believes
// (1/4, 1/4, 1/2) and the three photos are invented examples; every figure is computed from the formulas of the repo's lesson,
// with log base 2 so that it is done by hand. What the model gives to dog and bird on each photo is invented too, only to fill
// the bars: the lesson's figures use the cat's share alone.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const bits = (p) => -Math.log2(p)
const LOG = Array.from({ length: 121 }, (_, i) => { const p = 2 ** (-6 + i / 20); return [p, bits(p)] })
const at = (p, color, label) => ({ dot: [p, bits(p)], color, label })
// the dashed lines from the axes to the point: read p below, the bits on the left
const read = (p, color) => [{ seg: [[p, 0], [p, bits(p)]], dash: true, color }, { seg: [[0, bits(p)], [p, bits(p)]], dash: true, color }]
const under = (names) => names.map((label, n) => ({ text: [n + 1, -0.09], label }))
const bars = (shares, colors, labels) => shares.map((p, n) => ({ bar: [n + 1, p], width: 0.6, color: colors[n], label: labels[n] }))
const photo = (q, frac, color) => [...bars(q, [color, 'grey', 'grey'], frac), ...under(['chat', 'chien', 'oiseau']), { text: [3.5, 1.15], label: 'le modèle croit :', anchor: 'end' }]
window.SCENE = {
  nodes: {
    curve: { at: [0, 0], kind: 'chart', w: 6.5, h: 5.5, x: [0, 1.05], y: [0, 5.6], ticks: { x: [0.25, 0.5, 1], y: [1, 2, 3, 4, 5] },
      draw: [{ curve: LOG, color: 'ink' }, { text: [1.05, 5.25], label: 'surprise −log2(p), en bits', anchor: 'end' }, { text: [1.05, -0.75], label: 'probabilité p', anchor: 'end' }] },
    dist: { at: [4, -4], kind: 'chart', w: 4.5, h: 5.5, x: [0.4, 3.6], y: [0, 1.2], ticks: { y: [0.25, 0.5, 1] }, axes: { y: 'probabilité' } },
    batch: { at: [4, -4], kind: 'chart', w: 4.5, h: 5.5, x: [0.4, 3.6], y: [0, 5.6], ticks: { y: [1, 2, 3, 4, 5] }, axes: { y: 'loss (bits)' } },
  },
  metrics: ['q(vraie classe)', 'Bits'],
  steps: [
    { name: 'La surprise, en bits', text: 'Un événement de probabilité p te surprend de <b>−log2(p)</b> bits. Sûr (p = 1) : 0 bit, tu n\'apprends rien. Pile ou face (1/2) : 1 bit. Chaque fois que p est divisé par deux, la courbe monte d\'un bit : 1/4 → 2, 1/8 → 3, 1/32 → 5.',
      show: ['curve', 'dist'],
      chart: { curve: [at(1, 'ink'), { text: [1.04, 0.8], label: 'p = 1 : 0 bit', anchor: 'end' }, at(1 / 2, 'blue', '1/2 : 1 bit'), at(1 / 4, 'blue', '1/4 : 2'), at(1 / 8, 'blue', '1/8 : 3'), at(1 / 16, 'blue', '1/16 : 4'), at(1 / 32, 'blue', '1/32 : 5 bits')],
        dist: [...bars([0.5, 0.5], ['blue', 'blue'], ['1/2', '1/2']), ...under(['pile', 'face'])] } },
    { name: 'Entropy : la surprise moyenne', text: 'Une météo inventée : soleil 1/2, nuages 1/4, pluie 1/4. L\'<i>entropy</i> est la surprise moyenne, chaque surprise pesée par sa probabilité : 1/2 × 1 + 1/4 × 2 + 1/4 × 2 = <b>1,5 bit</b>. Une météo toujours au soleil aurait une entropy de 0.',
      show: ['curve', 'dist'],
      chart: { curve: [...read(1 / 2, 'blue'), ...read(1 / 4, 'blue'), at(1 / 2, 'blue', 'soleil : 1 bit'), at(1 / 4, 'blue', 'nuages, pluie : 2 bits')],
        dist: [...bars([1 / 2, 1 / 4, 1 / 4], ['blue', 'blue', 'blue'], ['1/2', '1/4', '1/4']), ...under(['soleil', 'nuages', 'pluie'])] },
      metrics: { 'q(vraie classe)': '–', Bits: '1,5' } },
    { name: 'Cross-entropy : se tromper coûte', text: 'Un modèle croit autre chose : soleil 1/4, nuages 1/4, pluie 1/2. La météo réelle n\'a pas changé, mais ta surprise se lit maintenant aux probabilités du modèle : 1/2 × 2 + 1/4 × 2 + 1/4 × 1 = <b>1,75 bit</b>. C\'est la <i>cross-entropy</i> ; les 0,25 bit de trop sont la KL divergence.',
      show: ['curve', 'dist'],
      chart: { curve: [...read(1 / 2, 'blue'), ...read(1 / 4, 'red'), at(1 / 2, 'blue', 'pluie : 1 bit'), at(1 / 4, 'red', 'soleil, nuages : 2 bits')],
        dist: [...[1 / 2, 1 / 4, 1 / 4].map((p, n) => ({ bar: [n + 0.8, p], width: 0.34, color: 'grey', label: ['1/2', '1/4', '1/4'][n] })),
          ...[1 / 4, 1 / 4, 1 / 2].map((q, n) => ({ bar: [n + 1.2, q], width: 0.34, color: 'red', label: ['1/4', '1/4', '1/2'][n] })),
          ...under(['soleil', 'nuages', 'pluie']), { text: [3.5, 1.15], label: 'gris : la météo réelle', anchor: 'end' }, { text: [3.5, 1.07], label: 'rouge : le modèle', color: 'red', anchor: 'end' }] },
      metrics: { Bits: ['1,75', 'bad'] } },
    { name: 'Une photo, une seule vérité', text: 'En classification la vérité est sûre : cette photo est un chat, probabilité 1, le reste 0. La somme se réduit à un terme, <b>−log2(q(chat))</b>, où q(chat) est la probabilité que le modèle donne au chat. Le modèle donne 1/2 au chat : loss de 1 bit. Ce qu\'il a réparti sur chien et oiseau ne compte pas.',
      show: ['curve', 'dist'],
      chart: { curve: [...read(1 / 2, 'blue'), at(1 / 2, 'blue', 'chat 1/2 : 1 bit')], dist: photo([1 / 2, 1 / 4, 1 / 4], ['1/2', '1/4', '1/4'], 'blue') },
      metrics: { 'q(vraie classe)': '1/2', Bits: '1' } },
    { name: 'Faux, mais prudent', text: 'Autre photo de chat. Le modèle penche pour le chien mais garde <b>1/4</b> pour le chat : loss de −log2(1/4) = 2 bits. Il s\'est trompé, il le paie, sans plus.',
      show: ['curve', 'dist'],
      chart: { curve: [...read(1 / 4, 'blue'), at(1 / 4, 'blue', 'chat 1/4 : 2 bits')], dist: photo([1 / 4, 5 / 8, 1 / 8], ['1/4', '5/8', '1/8'], 'blue') },
      metrics: { 'q(vraie classe)': '1/4', Bits: '2' } },
    { name: 'Faux, et sûr de lui', text: 'Troisième photo de chat. Le modèle est presque certain que c\'est un chien et ne laisse que <b>1/32</b> au chat : loss de 5 bits. Même erreur pour l\'<i>accuracy</i> (la part de réponses justes), deux fois et demie plus chère ici, et sans plafond : 1/1024 coûterait 10 bits.',
      show: ['curve', 'dist'],
      chart: { curve: [...read(1 / 32, 'red'), at(1 / 32, 'red', 'chat 1/32 : 5 bits')], dist: photo([1 / 32, 15 / 16, 1 / 32], ['1/32', '15/16', '1/32'], 'red') },
      metrics: { 'q(vraie classe)': ['1/32', 'bad'], Bits: ['5', 'bad'] } },
    { name: 'La loss d\'un batch', text: 'Un <i>batch</i> est le paquet d\'exemples qu\'on montre d\'un coup. La loss d\'entraînement est la moyenne sur ces exemples : (1 + 2 + 5) / 3 = <b>2,67 bits</b>. L\'erreur sûre d\'elle pèse 5 des 8 bits : c\'est elle que la descente de gradient corrigera en premier.',
      show: ['curve', 'batch'],
      chart: { curve: [at(1 / 2, 'blue', 'photo 1'), at(1 / 4, 'blue', 'photo 2'), at(1 / 32, 'red', 'photo 3')],
        batch: [...bars([1, 2, 5], ['blue', 'blue', 'red'], ['1 bit', '2 bits', '5 bits']), ...under(['photo 1', 'photo 2', 'photo 3']).map((m) => ({ ...m, text: [m.text[0], -0.42] })),
          { seg: [[0.4, 8 / 3], [3.6, 8 / 3]], dash: true, color: 'ink' }, { text: [0.5, 2.95], label: 'moyenne : 2,67 bits', anchor: 'start' }] },
      metrics: { 'q(vraie classe)': '–', Bits: '2,67' } },
  ],
}
}
