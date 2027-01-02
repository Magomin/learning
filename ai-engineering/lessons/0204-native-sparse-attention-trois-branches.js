// The scene of the lesson: Native Sparse Attention (DeepSeek NSA), one question answered by three small attentions instead of one over everything.
// From the repo's lesson and its code/main.py (read, not run): the three branches (block means, the top-k blocks read in detail, the last W tokens),
// the gate (one number between 0 and 1 per branch, not summing to 1), the count N ÷ l + k × l + W and the settings l = 64, k = 16, W = 512.
// Recomputed here: 65 536 tokens → 1 024 + 1 024 + 512 = 2 560 keys, 25,6 times fewer; 131 072 → 3 584, 36,6 times fewer;
// the formula passes N below about 1 560 tokens (1 536 × 64 ÷ 63).
// Invented example, computed here: 16 past tokens in 4 blocks of 4 (l = 4, k = 1, W = 4), each key a single number (a vector in a real model),
// the question q = 1 so that a score is the key itself, each token's value equal to its key, and the gates 0,2 / 0,9 / 0,5.
//   block means 0 / 2 / 0,5 / 0,5 → softmax 0,086 / 0,632 / 0,141 / 0,141 → output 1,41
//   block 1 in detail, keys 2 4 2 0 → 0,105 / 0,776 / 0,105 / 0,014 → output 3,52
//   window, keys 1 0 1 0 → 0,366 / 0,134 / 0,366 / 0,134 → output 0,73
//   0,2 × 1,41 + 0,9 × 3,52 + 0,5 × 0,73 = 0,28 + 3,17 + 0,37 = 3,82 ; keys read 4 + 4 + 4 = 12 of 16.
// The keys are a table (one row per block, its mean in the last column), a row of attention weights is its bars, the cost two curves.
// Blue is the summaries (compressed branch), green the chosen block (selected branch), red the window of the last tokens.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const BLOCKS = [[0, 0, 0, 0], [2, 4, 2, 0], [0, 1, 0, 1], [1, 0, 1, 0]]
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length
const softmax = (list) => { const e = list.map(Math.exp), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s) }
const fr = (v) => v.toFixed(2).replace('.', ',')
const table = (means) => [['', '', '', '', '', means ? 'résumé' : ''], ...BLOCKS.map((b, n) => ['bloc ' + n, ...b, means ? mean(b) : ''])]
const bars = (list, color, names) => list.flatMap((v, n) => [{ bar: [n + 1, v], color, label: fr(v) }, { text: [n + 1, -0.1], label: names[n] }])
const BY_BLOCK = ['bloc 0', 'bloc 1', 'bloc 2', 'bloc 3']
const COARSE = softmax(BLOCKS.map(mean)), FINE = softmax(BLOCKS[1]), NEAR = softmax(BLOCKS[3])
const SUMS = { '*,5': 'on' }, PICK = { '2,1': 'ok', '2,2': 'ok', '2,3': 'ok', '2,4': 'ok' }, LAST = { '4,1': 'hot', '4,2': 'hot', '4,3': 'hot', '4,4': 'hot' }
const nsa = (n) => n / 64 + 1.5, SPAN = [0, 20, 40, 64, 90, 128, 140]
window.SCENE = {
  nodes: {
    keys: { at: P(0, 0), kind: 'matrix', cw: 46, rows: table(false), label: 'les clés des 16 tokens déjà lus' },
    w: { at: P(0, 3.8), kind: 'chart', w: 6, h: 2.4, x: [0.4, 4.6], y: [0, 1], ticks: { y: [0.5, 1] }, axes: { y: 'poids' } },
    mix: { at: P(0, 3.8), kind: 'chart', w: 6, h: 2.4, x: [0.4, 3.6], y: [0, 5.2], ticks: { y: [2, 4] }, axes: { y: 'part de la sortie' } },
    cost: { at: P(0, 0), kind: 'chart', w: 7.5, h: 5.6, x: [0, 140], y: [0, 140], ticks: { x: [64, 128], y: [64, 128] }, axes: { y: 'clés lues (× 1 024)' }, label: 'selon le contexte, en tokens (× 1 024)',
      draw: [{ curve: SPAN.map((n) => [n, n]), color: 'grey' }, { curve: SPAN.map((n) => [n, nsa(n)]), color: 'ink' }] },
  },
  metrics: ['Clés lues par question', 'Attention complète', 'Gain'],
  legend: { 'les résumés': '#1d5fbf', 'le bloc choisi': '#2e7d32', 'la fenêtre': '#c4242a' },
  steps: [
    { name: 'Tout lire coûte trop cher', text: 'Rappel : pour écrire un token, l\'attention compare sa question q à la clé de chaque token déjà lu (score = q × clé), puis softmax change les scores en poids. Exemple inventé : 16 tokens rangés par blocs de 4, chaque clé réduite à un seul nombre, et q = 1, donc le score est la clé elle-même. L\'attention complète lit les <b>16 clés</b>. À 65 536 tokens elle en lit 65 536 pour chaque token écrit. Une fenêtre seule lirait peu, mais perdrait le token utile du bloc 1, la clé 4.',
      show: ['keys'],
      metrics: { 'Clés lues par question': '16', 'Attention complète': '16', Gain: '–' } },
    { name: 'Branche 1 : un résumé par bloc', text: '<i>Native Sparse Attention</i> (NSA, de DeepSeek) remplace cette attention par trois petites. La première <b>compresse</b> : chaque bloc de 4 clés devient une seule clé, son résumé. Ici c\'est la moyenne : (2 + 4 + 2 + 0) ÷ 4 = <b>2</b> pour le bloc 1, 0,5 pour les blocs 2 et 3. Dans le vrai modèle, un petit réseau appris fait ce résumé. Il reste 4 clés à lire au lieu de 16.',
      show: ['keys'], rows: { keys: table(true) }, cells: { keys: SUMS },
      metrics: { 'Clés lues par question': '4', Gain: '–' } },
    { name: 'Une vue floue de tout le texte', text: 'La question fait son attention sur ces 4 résumés. Scores 0, 2, 0,5 et 0,5 ; softmax : e² = 7,39 sur un total de 1 + 7,39 + 1,65 + 1,65 = 11,69, soit <b>0,63</b> pour le bloc 1. Cette branche voit tout le texte, mais en flou : elle sait que le bloc 1 compte, pas lequel de ses tokens. Sa sortie (les résumés pondérés) vaut 1,41.',
      show: ['keys', 'w'], rows: { keys: table(true) }, cells: { keys: SUMS }, chart: { w: bars(COARSE, 'blue', BY_BLOCK) },
      metrics: { 'Clés lues par question': '4' } },
    { name: 'Branche 2 : relire le meilleur bloc', text: 'La deuxième branche <b>sélectionne</b> : elle prend les k blocs les mieux notés par la première (<i>top-k</i>, ici k = 1, donc le bloc 1) et relit leurs vraies clés, non compressées : 2, 4, 2, 0. Softmax sur ces 4 clés : e⁴ = 54,6 sur un total de 70,4, soit <b>0,78</b> pour la clé 4. Le token utile est retrouvé en détail. Sortie : 3,52.',
      show: ['keys', 'w'], rows: { keys: table(true) }, cells: { keys: { ...SUMS, ...PICK } }, chart: { w: bars(FINE, 'green', ['clé 2', 'clé 4', 'clé 2', 'clé 0']) },
      metrics: { 'Clés lues par question': '4 + 4' } },
    { name: 'Branche 3 : les derniers tokens', text: 'La troisième branche est une <b>fenêtre glissante</b> : les W derniers tokens, ici W = 4, le bloc 3. C\'est là que se jouent la grammaire et les accords entre mots voisins, que les deux autres branches pourraient rater. Clés 1, 0, 1, 0 : poids 0,37, 0,13, 0,37, 0,13, sortie 0,73. Au total <b>4 + 4 + 4 = 12 clés lues</b> au lieu de 16.',
      show: ['keys', 'w'], rows: { keys: table(true) }, cells: { keys: { ...SUMS, ...PICK, ...LAST } }, chart: { w: bars(NEAR, 'red', ['clé 1', 'clé 0', 'clé 1', 'clé 0']) },
      metrics: { 'Clés lues par question': '12', Gain: '1,3 fois moins' } },
    { name: 'Un gate dose chaque branche', text: 'Un petit réseau lit la question et sort trois nombres entre 0 et 1, un par branche : les <i>gates</i> (vannes). Ils n\'ont pas à faire 1 au total. Exemple inventé : 0,2, 0,9 et 0,5. Sortie = 0,2 × 1,41 + 0,9 × 3,52 + 0,5 × 0,73 = 0,28 + 3,17 + 0,37 = <b>3,82</b>. Pour cette question, le modèle fait surtout confiance au bloc relu en détail.',
      show: ['keys', 'mix'], rows: { keys: table(true) }, cells: { keys: { ...SUMS, ...PICK, ...LAST } },
      chart: { mix: [{ bar: [1, 0.28], color: 'blue', label: '0,28' }, { text: [1, -0.4], label: 'résumés' }, { bar: [2, 3.17], color: 'green', label: '3,17' }, { text: [2, -0.4], label: 'bloc choisi' }, { bar: [3, 0.37], color: 'red', label: '0,37' }, { text: [3, -0.4], label: 'fenêtre' }] },
      metrics: { 'Clés lues par question': '12', Gain: 'sortie : 3,82' } },
    { name: 'Pourquoi « native »', text: 'Entraîner, c\'est suivre une pente. Or « prendre le bloc 1 et pas le bloc 2 » est un tout-ou-rien : ce choix n\'a pas de pente. L\'astuce : les poids qui servent à choisir (0,63 pour le bloc 1) sont ceux de la branche 1, et cette branche produit aussi une sortie qui entre dans le résultat. Ils apprennent par là. Le modèle s\'entraîne donc dès le départ avec ses trois branches, au lieu d\'être élagué après coup sans avoir jamais appris à s\'en passer.',
      show: ['keys', 'w'], rows: { keys: table(true) }, cells: { keys: { ...SUMS, ...PICK } },
      chart: { w: [...bars(COARSE, 'blue', BY_BLOCK), { arrow: [[2, 0.9], [2, 1.12]], color: 'green' }, { text: [2.62, 0.93], label: 'choix : sans pente', color: 'green', anchor: 'start' }, { text: [2.62, 0.73], label: 'sortie 1,41 : avec pente', color: 'blue', anchor: 'start' }] },
      metrics: { Gain: '–' } },
    { name: 'Le compte, en vrai', text: 'Clés lues par question = <b>N ÷ l + k × l + W</b> : N tokens, blocs de l, k blocs relus, fenêtre W. Notre exemple : 16 ÷ 4 + 1 × 4 + 4 = 12. Réglages du dépôt, l = 64, k = 16, W = 512, à 65 536 tokens : 1 024 + 1 024 + 512 = <b>2 560</b>, soit 25,6 fois moins que 65 536. À 131 072 : 3 584, 36,6 fois moins. Le gain grandit avec le contexte ; sous 1 560 tokens environ, la formule dépasse N et NSA ne rapporte rien.',
      show: ['cost'], chart: { cost: [{ dot: [64, 64], color: 'grey', label: '65 536' }, { dot: [64, nsa(64)], color: 'ink', label: '2 560' }, { dot: [128, nsa(128)], color: 'ink' }, { text: [128, 16], label: '3 584' }, { text: [100, 112], label: 'attention complète', color: 'grey', anchor: 'end' }, { text: [30, 12], label: 'NSA', anchor: 'middle' }] },
      metrics: { 'Clés lues par question': ['2 560', 'good'], 'Attention complète': '65 536', Gain: ['25,6 fois moins', 'good'] } },
  ],
}
}
