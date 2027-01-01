// The scene of the lesson. Two ways to read a sentence in order, on one invented example: « ce film pas bon ».
// Invented: the 2-number embeddings (how much a word negates, how positive it is), the width-2 filter [[1, 0], [0, 1]] with bias −0,5,
// the RNN weights (score of a word = −2 × nég + 1 × pos, recurrent weight 1,5) and the 0,99 curve of the last step.
// From the repo's lesson and code: the filter as a sum of products plus a bias then ReLU, the max-pooling, h_t = f(W x_t + U h_{t−1}),
// and the vanishing gradient as 0,9 to the power of the number of steps (0,9^100 ≈ 2,7e-5).
// Recomputed here: filter outputs −0,3 → 0, −0,4 → 0, 1,3; states 0, 0,20, −0,89, −0,56; « bon » alone 0,60;
// 0,9^10 = 0,35, 0,9^50 = 0,005, 0,9^100 = 0,00003, 0,99^100 = 0,37.
// Words are tokens, the embeddings and the filter matrices whose first row names the columns, the filter's outputs bars, the RNN's state a neuron per word, the gradient a curve.
// Blue is what the step reads, green what is kept, red what is lost.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const EMB = { ce: [0, 0], film: [0, 0.2], pas: [0.9, 0.1], bon: [0.1, 0.9] }
const A = ['ce', 'film', 'pas', 'bon'], B = ['pas', 'bon', 'ce', 'film']
const table = (words) => [['', 'nég.', 'pos.'], ...words.map((w) => [w, ...EMB[w]])]
const out = (a, b) => Math.max(0, EMB[a][0] + EMB[b][1] - 0.5)
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−')
const nodes = {}
const XS = [-2.55, -0.85, 0.85, 2.55], XR = [-3.15, -1.05, 1.05, 3.15]
A.forEach((w, i) => { nodes['a' + i] = { at: G(XS[i], 0), kind: 'token', text: w } })
B.forEach((w, i) => { nodes['b' + i] = { at: G(XS[i], 0), kind: 'token', text: w } })
A.forEach((w, i) => {
  nodes['h' + i] = { at: G(XR[i], 2.3), kind: 'neuron' }
  nodes['r' + i] = { at: G(XR[i], 4.4), kind: 'token', text: w }
})
const SA = ['a0', 'a1', 'a2', 'a3'], SB = ['b0', 'b1', 'b2', 'b3'], CNN = ['emb', 'filt', 'acts']
const RNN = (n) => A.slice(0, n).flatMap((_, i) => ['h' + i, 'r' + i])
// the bars of the filter over one sentence: done = how many windows are read, keep = the window the max-pooling keeps
const bars = (words, done, keep) => [
  ...words.slice(1).map((w, i) => ({ text: [i + 1, -0.3], label: words[i] + ' ' + w, color: 'grey' })),
  ...words.slice(1, done + 1).map((w, i) => ({ bar: [i + 1, out(words[i], w)], width: 0.5, label: (keep === i ? 'max ' : '') + fr(out(words[i], w)), color: keep === i ? 'green' : 'blue' })),
]
const win = (i) => ({ [`${i + 1},*`]: 'on', [`${i + 2},*`]: 'on' })
const decay = (w) => (n) => Math.pow(w, n)
const mark = (w, n, label, color, at, anchor = 'start') => [{ dot: [n, Math.pow(w, n)], color }, { text: at, label, color, anchor }]
window.SCENE = {
  nodes: {
    ...nodes,
    emb: { at: G(-1.8, 5.0), kind: 'matrix', cw: 44, rows: table(A), label: 'embeddings' },
    filt: { at: G(1.85, 4.2), kind: 'matrix', cw: 44, rows: [['', 'nég.', 'pos.'], ['mot 1', 1, 0], ['mot 2', 0, 1]], label: 'filtre' },
    acts: { at: G(0, 8.2), kind: 'chart', w: 7, h: 1.9, x: [0.4, 3.6], y: [0, 1.75], ticks: { y: [1] }, label: 'sorties du filtre' },
    grad: { at: G(0, 9.6), kind: 'chart', w: 7, h: 3.9, x: [0, 105], y: [0, 1.15], ticks: { x: [10, 50, 100], y: [0.5, 1] }, axes: { y: 'gradient restant' }, label: 'nombre de pas remontés' },
  },
  links: [
    ['r0', 'h0'], ['r1', 'h1'], ['r2', 'h2'], ['r3', 'h3'],
    ['h0', 'h1', false, '×1,5'], ['h1', 'h2', false, '×1,5'], ['h2', 'h3', false, '×1,5'],
  ],
  metrics: ['Fenêtre lue', 'Sortie du filtre', 'État h'],
  steps: [
    { name: 'L\'ordre des mots compte', text: 'Rappel : un <i>embedding</i> est la liste de nombres qui représente un mot. Ici, exemple inventé, deux nombres par mot : à quel point il nie (nég.), à quel point il est positif (pos.). Si on additionne les lignes d\'une phrase, « pas bon » et « bon pas » donnent le même total : l\'ordre est perdu. Il faut un modèle qui lit les mots <b>dans l\'ordre</b>.',
      show: [...SA, 'emb'],
      metrics: { 'Fenêtre lue': '–', 'Sortie du filtre': '–', 'État h': '–' } },
    { name: 'Un filtre lit deux mots', text: 'Un <b>filtre</b> de largeur 2 est une petite table de poids posée sur deux mots voisins. On multiplie case par case, on additionne, on ajoute un biais (ici −0,5) : « ce film » donne 1×0 + 0×0 + 0×0 + 1×0,2 − 0,5 = −0,3. Puis <i>ReLU</i> : un résultat négatif devient <b>0</b>. Ce filtre cherche un mot qui nie suivi d\'un mot positif : il ne l\'a pas trouvé.',
      show: [...SA, ...CNN], state: { a0: 'on', a1: 'on' }, cells: { emb: win(0) },
      chart: { acts: bars(A, 1) },
      metrics: { 'Fenêtre lue': 'ce film', 'Sortie du filtre': '0' } },
    { name: 'Le filtre glisse sur la phrase', text: 'Le même filtre, avec les mêmes poids, avance d\'un mot à la fois. « film pas » : 0 + 0,1 − 0,5 = −0,4, donc 0. « pas bon » : 1×0,9 + 1×0,9 − 0,5 = <b>1,3</b>. Quatre mots, trois fenêtres, trois sorties. C\'est une <i>convolution</i> à une dimension : le filtre est un détecteur de paire de mots qui s\'apprend.',
      show: [...SA, ...CNN], state: { a2: 'on', a3: 'on' }, cells: { emb: win(2) },
      chart: { acts: bars(A, 3) },
      metrics: { 'Fenêtre lue': 'pas bon', 'Sortie du filtre': '1,3' } },
    { name: 'Max-pooling : garder le plus fort', text: 'Des trois sorties on ne garde que la plus grande : <b>1,3</b>. C\'est le <i>max-pooling</i>. Ce nombre dit « le motif est quelque part dans la phrase ». Une phrase de 4 mots ou de 400 donne ainsi un seul nombre par filtre : le classifieur reçoit toujours une liste de la même taille.',
      show: [...SA, ...CNN], state: { a2: 'ok', a3: 'ok' }, cells: { emb: { '3,*': 'ok', '4,*': 'ok' } },
      chart: { acts: bars(A, 3, 2) },
      metrics: { 'Fenêtre lue': 'toutes', 'Sortie du filtre': ['max 1,3', 'good'] } },
    { name: 'Même motif, autre place', text: 'Autre phrase : « pas bon ce film ». Le motif est maintenant au début : sorties 1,3 ; 0 ; 0, et le max vaut encore <b>1,3</b>. En revanche « bon pas » donne 0,1 + 0,1 − 0,5 = −0,3, donc 0 : le filtre voit l\'ordre. Un <i>TextCNN</i> aligne beaucoup de filtres : 3 largeurs × 100 filtres = 300 détecteurs, calculés tous en même temps.',
      show: [...SB, ...CNN], state: { b0: 'ok', b1: 'ok' }, rows: { emb: table(B) }, cells: { emb: { '1,*': 'ok', '2,*': 'ok' } },
      chart: { acts: bars(B, 3, 0) },
      metrics: { 'Fenêtre lue': 'toutes', 'Sortie du filtre': ['max 1,3', 'good'] } },
    { name: 'Le RNN lit mot après mot', text: 'Autre famille : le <i>RNN</i> (réseau récurrent) garde un <b>état h</b>, sa mémoire, et le met à jour à chaque mot : h = tanh(score du mot + 1,5 × h d\'avant). tanh écrase tout nombre entre −1 et 1. Ici le score d\'un mot vaut −2 × nég + 1 × pos. « ce » : tanh(0) = <b>0</b>. « film » : tanh(0,2 + 1,5 × 0) = <b>0,20</b>. Les mêmes poids servent à chaque mot.',
      show: RNN(2), state: { h1: 'on', r1: 'on' }, badge: { h0: 'h = 0', h1: 'h = 0,20' },
      metrics: { 'Fenêtre lue': 'film', 'Sortie du filtre': '–', 'État h': '0,20' } },
    { name: 'L\'état se souvient de « pas »', text: '« pas » : tanh(−1,8 + 0,1 + 1,5 × 0,20) = tanh(−1,40) = <b>−0,89</b>. « bon » : son score seul vaut −0,2 + 0,9 = 0,7, mais l\'état d\'avant pèse 1,5 × −0,89 = −1,33, d\'où tanh(−0,63) = <b>−0,56</b>. Lu tout seul, « bon » aurait donné tanh(0,7) = +0,60. Le même mot, deux résultats : l\'état a porté « pas » jusqu\'à lui.',
      show: RNN(4), state: { h3: 'on', r3: 'on' }, badge: { h0: '0', h1: '0,20', h2: '−0,89', h3: '−0,56' },
      metrics: { 'Fenêtre lue': 'bon', 'État h': '−0,56' } },
    { name: 'Sur une longue phrase, le gradient s\'éteint', text: 'Pour apprendre, l\'erreur constatée à la fin doit remonter jusqu\'au premier mot : c\'est le <i>gradient</i>, le signal qui dit à chaque poids dans quel sens bouger. À chaque pas remonté il est multiplié par un facteur. S\'il vaut 0,9 : après 10 pas il reste 0,9<sup>10</sup> = <b>0,35</b>, après 50 pas 0,005, après 100 pas <b>0,00003</b>. Le début de la phrase n\'apprend plus rien : c\'est le <i>vanishing gradient</i>.',
      show: [...RNN(4), 'grad'], badge: { h0: '0', h1: '0,20', h2: '−0,89', h3: '−0,56' },
      chart: { grad: [{ fn: decay(0.9), color: 'red' }, ...mark(0.9, 10, '0,35', 'red', [14, 0.42]), ...mark(0.9, 50, '0,005', 'red', [50, 0.1], 'middle'), ...mark(0.9, 100, '0,00003', 'red', [103, 0.1], 'end')] },
      metrics: { 'Fenêtre lue': '–', 'État h': '–' } },
    { name: 'LSTM et GRU : un couloir pour la mémoire', text: 'Le <i>LSTM</i> ajoute au RNN une seconde mémoire que des <i>gates</i> (des vannes réglées par le réseau) laissent passer presque intacte ; le <i>GRU</i> fait de même avec moins de poids. Illustration inventée : un facteur de 0,99 laisse encore 0,99<sup>100</sup> = <b>0,37</b> après 100 pas. Il reste un défaut : il faut lire les mots un par un, 1 000 mots font 1 000 pas à la suite. L\'<i>attention</i>, deux leçons plus loin, l\'enlève.',
      show: [...RNN(4), 'grad'], badge: { h0: '0', h1: '0,20', h2: '−0,89', h3: '−0,56' },
      chart: { grad: [{ fn: decay(0.9), color: 'red' }, { text: [22, 0.2], label: 'facteur 0,9', color: 'red', anchor: 'start' }, { fn: decay(0.99), color: 'green' }, { text: [30, 0.93], label: 'facteur 0,99', color: 'green', anchor: 'start' }, ...mark(0.99, 100, '0,37', 'green', [103, 0.5], 'end'), ...mark(0.9, 100, '0,00003', 'red', [103, 0.1], 'end')] },
      metrics: { 'Fenêtre lue': '–', 'État h': '–' } },
  ],
}
}
