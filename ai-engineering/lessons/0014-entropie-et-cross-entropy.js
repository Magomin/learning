// The scene of the lesson. The bars are the surprise −log2(p), in bits, of an event of probability p = 1, 1/2, …, 1/32:
// 0, 1, 2, 3, 4, 5 bits. The weather source (1/2, 1/4, 1/4), the model that believes (1/4, 1/4, 1/2) and the three photos are
// invented examples; every figure is computed from the formulas of the repo's lesson, with log base 2 so that it is done by hand.
// The ball sits on the bar of the probability the model gave to the true class.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = 0.5 // one bit is 0.5 high
const GAP = 1.15
const on = (bits) => [...P(bits * GAP, 0), Math.max(bits * H, 0.04)]
const nodes = {}
;['p = 1', '1/2', '1/4', '1/8', '1/16', '1/32'].forEach((label, bits) => {
  nodes['s' + bits] = { at: P(bits * GAP, 0), dims: [0.7, 0.7, Math.max(bits * H, 0.04)], color: 'grey', label }
})
nodes.ball = { at: on(1), kind: 'cell', size: 0.45, color: 'red' }
const BARS = ['s0', 's1', 's2', 's3', 's4', 's5']
window.SCENE = {
  nodes,
  metrics: ['q(vraie classe)', 'Bits'],
  steps: [
    { name: 'La surprise, en bits', text: 'Un événement de probabilité p te surprend de <b>−log2(p)</b> bits. Sûr (p = 1) : 0 bit, tu n\'apprends rien. Pile ou face (1/2) : 1 bit. Chaque fois que p est divisé par deux, la barre monte d\'un bit : 1/4 → 2, 1/8 → 3, 1/32 → 5.',
      show: BARS, badge: { s0: '0', s1: '1', s2: '2', s3: '3', s4: '4', s5: '5 bits' } },
    { name: 'Entropy : la surprise moyenne', text: 'Une météo inventée : soleil 1/2, nuages 1/4, pluie 1/4. L\'<i>entropy</i> est la surprise moyenne, chaque barre pesée par sa probabilité : 1/2 × 1 + 1/4 × 2 + 1/4 × 2 = <b>1,5 bit</b>. Une météo toujours au soleil aurait une entropy de 0.',
      show: BARS, state: { s1: 'on', s2: 'on' }, badge: { s1: 'soleil', s2: 'nuages, pluie' },
      metrics: { 'q(vraie classe)': '–', Bits: '1,5' } },
    { name: 'Cross-entropy : se tromper coûte', text: 'Un modèle croit autre chose : soleil 1/4, nuages 1/4, pluie 1/2. La météo réelle n\'a pas changé, mais ta surprise se lit maintenant sur les barres du modèle : 1/2 × 2 + 1/4 × 2 + 1/4 × 1 = <b>1,75 bit</b>. C\'est la <i>cross-entropy</i> ; les 0,25 bit de trop sont la KL divergence.',
      show: BARS, state: { s1: 'on', s2: 'hot' }, badge: { s1: 'pluie', s2: 'soleil, nuages' },
      metrics: { Bits: ['1,75', 'bad'] } },
    { name: 'Une photo, une seule vérité', text: 'En classification la vérité est sûre : cette photo est un chat, probabilité 1, le reste 0. La somme se réduit à un terme, <b>−log2(q(chat))</b>. Le modèle donne 1/2 au chat : loss de 1 bit. Ce qu\'il a réparti sur chien et oiseau ne compte pas.',
      show: [...BARS, 'ball'], at: { ball: on(1) }, badge: { ball: 'chat : 1/2' },
      metrics: { 'q(vraie classe)': '1/2', Bits: '1' } },
    { name: 'Faux, mais prudent', text: 'Autre photo de chat. Le modèle penche pour le chien mais garde <b>1/4</b> pour le chat : loss de −log2(1/4) = 2 bits. Il s\'est trompé, il le paie, sans plus.',
      show: [...BARS, 'ball'], at: { ball: on(2) }, badge: { ball: 'chat : 1/4' },
      metrics: { 'q(vraie classe)': '1/4', Bits: '2' } },
    { name: 'Faux, et sûr de lui', text: 'Troisième photo de chat. Le modèle est presque certain que c\'est un chien et ne laisse que <b>1/32</b> au chat : loss de 5 bits. Même erreur pour l\'accuracy, deux fois et demie plus chère ici, et sans plafond : 1/1024 coûterait 10 bits.',
      show: [...BARS, 'ball'], at: { ball: on(5) }, badge: { ball: 'chat : 1/32' }, state: { ball: 'hot', s5: 'hot' },
      metrics: { 'q(vraie classe)': ['1/32', 'bad'], Bits: ['5', 'bad'] } },
    { name: 'La loss d\'un batch', text: 'La loss d\'entraînement est la moyenne sur les exemples : (1 + 2 + 5) / 3 = <b>2,67 bits</b>. L\'erreur sûre d\'elle pèse 5 des 8 bits : c\'est elle que la descente de gradient corrigera en premier.',
      show: BARS, state: { s1: 'on', s2: 'on', s5: 'hot' }, badge: { s1: 'photo 1', s2: 'photo 2', s5: 'photo 3' },
      metrics: { 'q(vraie classe)': '–', Bits: '2,67' } },
  ],
}
}
