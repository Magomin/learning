// The scene of the lesson. An encoder reads « le chat noir », squeezes it into one context vector, and a decoder writes « the black cat » one word at a time.
// The pair chat noir / black cat is the repo's example of reordering; everything with a figure is invented and computed here:
// the three numbers of the context vector, the probabilities the decoder gives (the 0,7 ; then cat 0,5 against black 0,4 ; black 0,3 after « the cat » ; cat 0,9 after « the black » ; <EOS> 0,9),
// the losses −ln(0,7) = 0,36, −ln(0,4) = 0,92, −ln(0,9) = 0,11 (sum 1,48), and the products 0,35, 0,28, 0,105, 0,252.
// From the repo's lesson and code: encoder, context vector, decoder fed with its own last word, teacher forcing, cross-entropy at each step, greedy against beam search,
// and the toy encoder of its code that keeps 0,85 of its state at each step (0,85^9 = 0,23, 0,85^19 = 0,046, 0,85^39 = 0,002 recomputed here). Its copy-accuracy table is not used.
// Words are tokens, a state of the encoder or of the decoder a neuron, the context vector a one-row matrix, probabilities and losses bars, forgetting a curve.
// Blue is what the step computes, green the true translation, red the model's mistake or what is lost.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const X = [-2.85, -0.95, 0.95, 2.85]
const fr = (v, d = 2) => v.toFixed(d).replace('.', ',')
const nodes = {}
;['le', 'chat', 'noir'].forEach((w, i) => {
  nodes['e' + i] = { at: G(X[i], 0), kind: 'token', text: w }
  nodes['h' + i] = { at: G(X[i], 2.1), kind: 'neuron' }
})
;['the', 'black', 'cat', '<EOS>'].forEach((w, i) => {
  nodes['d' + i] = { at: G(X[i], 5.6), kind: 'neuron' }
  nodes['o' + i] = { at: G(X[i], 7.2), kind: 'token', text: w }
  if (i < 3) nodes['g' + i] = { at: G(X[i + 1], 3.7), kind: 'token', text: w }
})
nodes.w1 = { at: G(X[1], 7.2), kind: 'token', text: 'cat' }
nodes.w2 = { at: G(X[2], 7.2), kind: 'token', text: 'black' }
nodes.c2 = { at: G(X[2], 7.2), kind: 'token', text: 'cat' }
const ENC = ['e0', 'e1', 'e2', 'h0', 'h1', 'h2', 'ctx'], DEC = ['d0', 'd1', 'd2', 'd3']
const BOX = { at: G(0, 10), kind: 'chart', w: 7, h: 2 }
const under = (names, y, color = 'grey') => names.map((label, k) => ({ text: [k + 1, y], label, color }))
const VOCAB = ['the', 'black', 'cat', '<EOS>']
// the decoder's probabilities over the four English words; pick = the bar it takes
const dist = (p, pick, tone = 'blue') => p.map((v, k) => ({ bar: [k + 1, v], width: 0.5, label: fr(v).replace(/0$/, '').replace(/,$/, ''), color: k === pick ? tone : 'white' }))
const forget = (n) => Math.pow(0.85, n - 1)
const at = (n, label, anchor = 'start') => [{ dot: [n, forget(n)], color: 'red' }, { text: [anchor === 'start' ? n + 1 : n, forget(n) + 0.1], label, color: 'red', anchor }]
window.SCENE = {
  nodes: {
    ...nodes,
    ctx: { at: G(-2.75, 3.7), kind: 'matrix', cw: 29, rows: [['0,6', '0,2', '0,9']], label: 'contexte' },
    dist: { ...BOX, x: [0.4, 4.6], y: [0, 1.1], ticks: { y: [0.5, 1] }, draw: under(VOCAB, -0.16), label: 'probabilité du mot suivant' },
    loss: { ...BOX, x: [0.4, 4.6], y: [0, 1.25], ticks: { y: [0.5, 1] }, draw: under(['the', 'black', 'cat', '<EOS>'], -0.18, 'green'), label: 'loss à chaque pas' },
    beam: { ...BOX, x: [0.4, 4.6], y: [0, 0.56], ticks: { y: [0.2, 0.4] }, draw: [...under(['the cat', '', '+ black', ''], -0.085), ...under(['', 'the black', '', '+ cat'], -0.17), { text: [4.6, 0.5], label: 'probabilité du début', color: 'grey', anchor: 'end' }] },
    fade: { ...BOX, at: G(0, 7.7), h: 2.6, x: [0, 43], y: [0, 1.15], ticks: { x: [3, 10, 20, 40], y: [0.5, 1] }, axes: { y: 'trace du 1er mot' }, draw: [{ text: [42, 0.75], label: 'en bas : mots lus', color: 'grey', anchor: 'end' }] },
  },
  links: [
    ['e0', 'h0'], ['e1', 'h1'], ['e2', 'h2'], ['h0', 'h1'], ['h1', 'h2'], ['h2', 'ctx'], ['ctx', 'd0'],
    ['d0', 'd1'], ['d1', 'd2'], ['d2', 'd3'],
    ['d0', 'o0'], ['d1', 'o1'], ['d2', 'o2'], ['d3', 'o3'], ['d1', 'w1'], ['d2', 'w2'], ['d2', 'c2'],
    ['o0', 'd1'], ['o1', 'd2'], ['o2', 'd3'], ['w1', 'd2'], ['w2', 'd3'], ['c2', 'd3'],
    ['g0', 'd1'], ['g1', 'd2'], ['g2', 'd3'],
  ],
  metrics: ['Mot écrit', 'Sa probabilité', 'Loss'],
  steps: [
    { name: 'Une phrase entre, une autre sort', text: 'Classer un texte, c\'est rendre une seule étiquette. Traduire, c\'est rendre une <b>autre suite de mots</b> : « le chat noir » doit devenir « the black cat ». Le vocabulaire change, la longueur peut changer, et l\'ordre aussi : « noir » est le troisième mot, « black » le deuxième. Le modèle <i>sequence-to-sequence</i> (seq2seq, de suite à suite) fait cela avec deux RNN, ces réseaux qui lisent mot après mot en gardant un état.',
      show: ['e0', 'e1', 'e2', 'o0', 'o1', 'o2'], state: { e2: 'on', o1: 'on' },
      metrics: { 'Mot écrit': '–', 'Sa probabilité': '–', Loss: '–' } },
    { name: 'L\'encoder lit et résume', text: 'Le premier RNN, l\'<i>encoder</i>, lit la phrase source : à chaque mot il met à jour son état. Son <b>dernier état</b> est gardé comme résumé de toute la phrase : c\'est le <i>context vector</i> (vecteur de contexte). Ici trois nombres inventés ; en vrai quelques centaines. Sa taille est fixe : la même pour 3 mots ou pour 40.',
      show: ENC, state: { h2: 'on' }, cells: { ctx: { '0,*': 'on' } } },
    { name: 'Le decoder écrit un premier mot', text: 'Le second RNN, le <i>decoder</i>, part du contexte et d\'un signal de départ. Il ne sort pas un mot mais une <b>probabilité pour chaque mot</b> du vocabulaire anglais, réduit ici à quatre : the 0,7 ; black 0,1 ; cat 0,1 ; &lt;EOS&gt; 0,1. &lt;EOS&gt; (<i>end of sequence</i>) est le mot qui veut dire « j\'ai fini ». On prend le plus probable : <b>the</b>.',
      show: ['ctx', 'd0', 'o0', 'dist'], state: { d0: 'on', o0: 'on' },
      chart: { dist: dist([0.7, 0.1, 0.1, 0.1], 0) },
      metrics: { 'Mot écrit': 'the', 'Sa probabilité': '0,7' } },
    { name: 'Le mot écrit revient en entrée', text: 'Pour écrire le mot suivant, le decoder reçoit le mot qu\'il vient d\'écrire. Après « the », ce modèle encore mal entraîné donne cat 0,5 et black 0,4 : il écrit <b>cat</b>. Erreur. « cat » revient en entrée, et la suite se construit dessus : « the cat black », puis &lt;EOS&gt;. Un mot écrit ne se reprend pas : une erreur tôt fausse tout ce qui suit.',
      show: ['ctx', ...DEC, 'o0', 'w1', 'w2', 'o3', 'dist'], state: { d1: 'on', w1: 'hot', w2: 'hot' },
      chart: { dist: dist([0.05, 0.4, 0.5, 0.05], 2, 'red') },
      metrics: { 'Mot écrit': ['cat', 'bad'], 'Sa probabilité': '0,5' } },
    { name: 'Teacher forcing : le vrai mot en entrée', text: 'À l\'entraînement on connaît la bonne traduction. Alors, à chaque pas, on donne en entrée le <b>vrai mot précédent</b>, pas celui que le decoder a écrit : c\'est le <i>teacher forcing</i>. Le pas 3 reçoit « black » même si le pas 2 a écrit « cat », et il répond cat avec 0,9. Chaque pas s\'exerce sur un début de phrase juste, et l\'entraînement ne déraille plus.',
      show: ['ctx', ...DEC, 'g0', 'g1', 'g2', 'o0', 'w1', 'c2', 'o3', 'dist'], cut: ['o0>d1', 'w1>d2', 'c2>d3'], state: { g0: 'ok', g1: 'ok', g2: 'ok', d2: 'on', c2: 'on', w1: 'hot' },
      chart: { dist: dist([0.03, 0.04, 0.9, 0.03], 2) },
      metrics: { 'Mot écrit': 'cat', 'Sa probabilité': '0,9' } },
    { name: 'La loss : une note par pas', text: 'À chaque pas, on regarde la probabilité que le decoder donnait au <b>vrai</b> mot, et on compte −ln de cette probabilité (la <i>cross-entropy</i> ; ln est la touche de la calculatrice). the : −ln(0,7) = 0,36. black : −ln(0,4) = <b>0,92</b>. cat et &lt;EOS&gt; : −ln(0,9) = 0,11 chacun. Total : <b>1,48</b>. Le pas où le modèle hésitait pèse le plus : c\'est là que les poids seront le plus corrigés.',
      show: ['ctx', ...DEC, 'g0', 'g1', 'g2', 'o0', 'w1', 'c2', 'o3', 'loss'], cut: ['o0>d1', 'w1>d2', 'c2>d3'], state: { g0: 'ok', g1: 'ok', g2: 'ok', w1: 'hot' },
      chart: { loss: [0.7, 0.4, 0.9, 0.9].map((q) => -Math.log(q)).map((v, k) => ({ bar: [k + 1, v], width: 0.5, label: fr(v), color: k === 1 ? 'red' : 'blue' })) },
      metrics: { 'Mot écrit': '–', 'Sa probabilité': 'black : 0,4', Loss: '1,48' } },
    { name: 'Sans professeur : greedy ou beam search', text: 'À l\'usage, plus de vrai mot : le decoder relit ses propres mots, ce qu\'il n\'a jamais fait à l\'entraînement (l\'<i>exposure bias</i>). Le décodage <i>greedy</i> prend le meilleur mot à chaque pas : « the cat » (0,7 × 0,5 = 0,35), puis « black » à 0,3 : 0,105. Le <i>beam search</i> garde les 2 meilleurs débuts : « the black » (0,7 × 0,4 = 0,28) survit, et « cat » le suit à 0,9 : <b>0,252</b>. La bonne phrase gagne.',
      show: ['ctx', ...DEC, 'o0', 'o1', 'o2', 'o3', 'beam'], state: { o0: 'ok', o1: 'ok', o2: 'ok', o3: 'ok' },
      chart: { beam: [{ bar: [1, 0.35], width: 0.5, label: '0,35', color: 'white' }, { bar: [2, 0.28], width: 0.5, label: '0,28', color: 'white' }, { bar: [3, 0.105], width: 0.5, label: '0,105', color: 'red' }, { bar: [4, 0.252], width: 0.5, label: '0,252', color: 'green' }] },
      metrics: { 'Mot écrit': 'the black cat', 'Sa probabilité': ['0,252', 'good'], Loss: '–' } },
    { name: 'Le goulot : tout passe par un vecteur', text: 'Le decoder ne voit de la phrase source que le contexte. Or un état de RNN s\'efface à mesure qu\'il lit. Le code du dépôt le simule : à chaque mot lu, l\'état ne garde que 0,85 de ce qu\'il portait. Du premier mot il reste 0,85<sup>9</sup> = <b>0,23</b> après 10 mots, 0,05 après 20, <b>0,002</b> après 40. Les phrases longues perdent leurs détails. L\'<i>attention</i>, leçon suivante, laisse le decoder regarder tous les états de l\'encoder.',
      show: [...ENC, 'fade'], state: { ctx: 'hot' }, cells: { ctx: { '0,*': 'hot' } },
      chart: { fade: [{ curve: Array.from({ length: 40 }, (_, k) => [k + 1, forget(k + 1)]), color: 'red' }, ...at(3, '0,72'), ...at(10, '0,23'), ...at(20, '0,05'), ...at(40, '0,002', 'end')] },
      metrics: { 'Mot écrit': '–', 'Sa probabilité': '–' } },
  ],
}
}
