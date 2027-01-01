// The scene of the lesson: one training budget, split between parameters (N) and training tokens (D).
// From the repo's lesson: cost ≈ 6 × N × D FLOPs, the law L(N, D) = 406.4 / N^0.34 + 410.7 / D^0.28 + 1.69 (constants of its code),
// the rule of 20 tokens per parameter, over-training (N ÷ 10, D × 10), and the three real models of the last step
// (GPT-3 175e9 / 300e9, Chinchilla 70e9 / 1.4e12, Llama 3 8B 8e9 / 15e12).
// Invented here, and said so in the text: the budget N × D = 10^21 (6 × 10^21 FLOPs) and its three splits.
// Recomputed with the law: N = 1e11 → 0.074 + 0.651 + 1.69 = 2.415; N = 1e10 → 0.162 + 0.342 + 1.69 = 2.193; N = 1e9 → 0.354 + 0.179 + 1.69 = 2.223;
// bottom of the curve N = 4.10e9, D = 2.44e11 (59.6 tokens per parameter), loss 2.175; rule of 20: N = 7.07e9, D = 1.41e11, loss 2.182;
// budget × 100 (N × D = 10^23): bottom at N = 3.28e10, loss 1.929; × 100 again: 1.808. Ratios: 1.71, 20, 1875 (93.75 times 20).
// The repo's text derives « 20 » from the paper's direct fits; the formula's own bottom sits near 60 here, which its code says too.
// Three plots at the same place, one shown per step. x is log10(N); the axis labels are written as text marks (the engine's ticks print the raw number).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const tN = (x) => 406.4 / 10 ** (0.34 * x), tD = (K) => (x) => 410.7 / 10 ** (0.28 * (K - x)), total = (K) => (x) => tN(x) + tD(K)(x) + 1.69
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const NAMES = [[9, '1 Md'], [10, '10 Md'], [11, '100 Md'], [12, '1000 Md']]
const xNames = (y) => NAMES.map(([x, label]) => say(x, y, label, 'grey', 'middle'))
const dots = (f, color, xs = [9, 10, 11]) => xs.map((x) => ({ dot: [x, f(x)], color, r: 4.5 }))
const blue = [{ fn: tN, color: 'blue' }, say(8.08, 0.98, 'terme des paramètres', 'blue')]
const green = [{ fn: tD(21), color: 'green' }, say(12.15, 1.42, 'terme des données', 'green', 'end')]
const floor = [{ seg: [[8, 1.69], [12.2, 1.69]], dash: true, color: 'grey' }, say(8.08, 1.5, 'plancher : 1,69', 'grey')]
const loss = [{ fn: total(21), color: 'ink' }]
const XMIN = Math.log10(4.097e9), X20 = Math.log10(7.071e9), XMIN2 = Math.log10(3.279e10)
const bar = (x, ratio, label) => [{ bar: [x, Math.log10(ratio)], label }]
window.SCENE = {
  nodes: {
    budget: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [7.5, 12.2], y: [8.2, 13.2], axes: { y: 'tokens D' }, label: 'N × D = 10²¹ · en bas : paramètres N',
      draw: [...xNames(8.45), say(7.58, 10, '10 Md', 'grey'), say(7.58, 11, '100 Md', 'grey'), say(7.58, 12, '1000 Md', 'grey'), { seg: [[8.35, 12.65], [12.2, 8.8]], color: 'ink' }] },
    loss: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [8, 12.2], y: [-0.4, 3.1], ticks: { y: [1, 2, 3] }, axes: { y: 'loss' }, label: 'loss prévue · en bas : paramètres N',
      draw: xNames(-0.22) },
    ratio: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 3.6], y: [-0.7, 3.9], axes: { y: 'tokens par paramètre' }, label: 'tokens lus par paramètre (chaque cran : × 10)',
      draw: [say(0.06, 1, '10', 'grey'), say(0.06, 2, '100', 'grey'), say(0.06, 3, '1000', 'grey')] },
  },
  metrics: ['Paramètres N', 'Tokens D', 'Loss prévue'],
  legend: { 'terme des paramètres': '#1d5fbf', 'terme des données': '#2e7d32', 'le partage regardé': '#c4242a' },
  steps: [
    { name: 'Deux boutons, une seule facture', text: 'Entraîner un modèle de langage se paie en calcul, compté en <i>FLOPs</i> (opérations sur des nombres à virgule). Deux boutons fixent la facture : <b>N</b>, le nombre de paramètres (les poids du modèle), et <b>D</b>, le nombre de <i>tokens</i> (bouts de mots) lus à l\'entraînement. Coût ≈ 6 × N × D. Budget inventé pour l\'exemple : 6 × 10²¹ FLOPs, donc N × D = 10²¹. Tous les points de la droite coûtent pareil : 100 Md de paramètres et 10 Md de tokens, 10 Md et 100 Md, 1 Md et 1000 Md (Md = milliard). Lequel apprend le mieux ?',
      show: ['budget'], chart: { budget: [{ dot: [9, 12], color: 'red', label: '1 Md × 1000 Md' }, { dot: [10, 11], color: 'red', label: '10 Md × 100 Md' }, { dot: [11, 10], color: 'red' }, say(10.9, 9.62, '100 Md × 10 Md', 'red', 'end')] },
      metrics: { 'Paramètres N': '1 à 100 Md', 'Tokens D': '10²¹ ÷ N', 'Loss prévue': '?' } },
    { name: 'Plus de paramètres : un terme baisse', text: 'Hoffmann et al. (2022) ont mesuré une loi qui prédit la <i>loss</i> (l\'erreur du modèle sur le token suivant : plus bas = mieux) comme une somme de trois morceaux. Le premier ne dépend que de N : <b>406,4 ÷ N<sup>0,34</sup></b>. Pour N = 10 Md = 10¹⁰ : N<sup>0,34</sup> = 10<sup>3,4</sup> = 2512, et 406,4 ÷ 2512 = <b>0,16</b>. Un modèle 10 fois plus gros ne divise ce terme que par 10<sup>0,34</sup> = 2,19 : 0,35 à 1 Md, 0,16 à 10 Md, 0,07 à 100 Md.',
      show: ['loss'], chart: { loss: [...blue, ...dots(tN, 'blue'), say(9.1, 0.5, '0,35', 'blue'), say(10.1, 0.3, '0,16', 'blue'), say(11.1, 0.22, '0,07', 'blue')] },
      metrics: { 'Paramètres N': '10 Md', 'Tokens D': '–', 'Loss prévue': 'terme N : 0,16' } },
    { name: 'Moins de tokens : un terme monte', text: 'Le deuxième morceau ne dépend que de D : <b>410,7 ÷ D<sup>0,28</sup></b>. Or à budget fixe D = 10²¹ ÷ N : grossir le modèle lui retire des données. Pour N = 10 Md il reste D = 100 Md = 10¹¹ tokens : D<sup>0,28</sup> = 10<sup>3,08</sup> = 1202, et 410,7 ÷ 1202 = <b>0,34</b>. À 100 Md de paramètres il ne reste que 10 Md de tokens et le terme grimpe à 0,65 ; à 1 Md de paramètres il tombe à 0,18.',
      show: ['loss'], chart: { loss: [...blue, ...green, ...dots(tD(21), 'green'), say(10.05, 0.52, '0,34', 'green', 'end'), say(10.9, 0.78, '0,65', 'green', 'end')] },
      metrics: { 'Tokens D': '100 Md', 'Loss prévue': 'terme D : 0,34' } },
    { name: 'La somme a un creux', text: 'Loss = terme des paramètres + terme des données + <b>1,69</b>. Ce 1,69 est un plancher : la part du texte qu\'aucun modèle ne peut deviner. Les trois partages : 100 Md de paramètres → 0,07 + 0,65 + 1,69 = <b>2,41</b> ; 10 Md → 0,16 + 0,34 + 1,69 = <b>2,19</b> ; 1 Md → 0,35 + 0,18 + 1,69 = <b>2,22</b>. Même facture, trois résultats. Le gros modèle affamé de données est le pire des trois.',
      show: ['loss'], chart: { loss: [...blue, ...green, ...floor, ...loss, ...dots(total(21), 'red'), say(9, 2.42, '2,22', 'red', 'middle'), say(10, 2.4, '2,19', 'red', 'middle'), say(11, 2.62, '2,41', 'red', 'middle')] },
      metrics: { 'Paramètres N': '10 Md', 'Tokens D': '100 Md', 'Loss prévue': ['2,19', 'good'] } },
    { name: 'Le fond du creux est plat', text: 'Avec une décimale de plus : le point le plus bas de cette courbe est à N ≈ 4,1 Md et D ≈ 244 Md, soit 60 tokens par paramètre, loss <b>2,175</b>. La règle que tout le monde cite, <b>20 tokens par paramètre</b>, vient des mesures directes du même article ; ici elle donne N = 7,1 Md, D = 141 Md, loss <b>2,182</b>. Sept millièmes d\'écart : autour du creux on se déplace presque gratuitement. Ce sont les bords qui coûtent.',
      show: ['loss'], chart: { loss: [...floor, ...loss, { seg: [[XMIN, 0], [XMIN, 2.175]], dash: true, color: 'ink' }, { seg: [[X20, 0], [X20, 2.182]], dash: true, color: 'red' }, { dot: [XMIN, 2.175], color: 'ink', r: 5 }, { dot: [X20, 2.182], color: 'red', r: 5 },
        say(XMIN, 2.82, 'creux : loss 2,175', 'ink', 'middle'), say(XMIN, 2.55, '60 tokens / paramètre', 'ink', 'middle'), say(X20 + 0.12, 1.15, 'règle : 20 tokens / paramètre', 'red'), say(X20 + 0.12, 0.85, 'loss 2,182', 'red')] },
      metrics: { 'Paramètres N': '7,1 Md', 'Tokens D': '141 Md', 'Loss prévue': ['2,182', 'good'] } },
    { name: 'Plus petit, entraîné plus longtemps', text: 'Un modèle s\'entraîne une fois et répond des milliards de fois, et chaque réponse coûte à peu près en proportion de N. Passe de 10 Md à 1 Md de paramètres, avec dix fois plus de tokens : même facture d\'entraînement, la loss va de 2,193 à 2,223, soit <b>+0,03</b>. En échange chaque réponse coûte <b>dix fois moins</b>. C\'est l\'<i>over-training</i> : aller exprès bien au-delà des 20 tokens par paramètre.',
      show: ['loss'], chart: { loss: [...floor, ...loss, { arrow: [[10, 2.193], [9.06, 2.221]], color: 'red' }, { dot: [10, 2.193], color: 'grey', r: 5 }, { dot: [9, 2.223], color: 'red', r: 5 },
        say(10.1, 2.45, '10 Md : 2,193', 'grey'), say(9, 2.5, '1 Md : 2,223', 'red', 'middle'), say(10.1, 1.1, 'loss + 0,03', 'red', 'middle'), say(10.1, 0.8, 'réponse 10 fois moins chère', 'red', 'middle')] },
      metrics: { 'Paramètres N': '1 Md', 'Tokens D': '1000 Md', 'Loss prévue': '2,223' } },
    { name: 'Cent fois plus de budget', text: 'Multiplie la facture par 100 : N × D = 10²³. Toute la courbe descend, et son creux passe de 2,18 à <b>1,93</b>, à N ≈ 33 Md. Cent fois le prix pour 0,25 de loss. Le ×100 suivant ne rapporterait plus que 0,12 (1,81) : chaque palier rend moins que le précédent, et la loss ne passera jamais sous le plancher 1,69. Voilà pourquoi une meilleure donnée ou un meilleur <i>optimizer</i> (la règle qui corrige les poids), qui déplacent toute la courbe, valent de l\'or.',
      show: ['loss'], chart: { loss: [...floor, ...loss, { fn: total(23), color: 'ink', dash: true }, { dot: [XMIN, 2.175], color: 'ink', r: 5 }, { dot: [XMIN2, 1.929], color: 'ink', r: 5 }, 
        say(10.1, 1.2, 'trait plein, N × D = 10²¹ : creux à 2,18', 'ink', 'middle'), say(10.1, 0.85, 'pointillé, N × D = 10²³ : creux à 1,93', 'ink', 'middle')] },
      metrics: { 'Paramètres N': '33 Md', 'Tokens D': '3050 Md', 'Loss prévue': ['1,93', 'good'] } },
    { name: 'Trois modèles réels', text: 'Les chiffres que donne le dépôt. GPT-3 (2020) : 175 Md de paramètres, environ 300 Md de tokens, soit <b>1,7</b> token par paramètre : sous-entraîné. Chinchilla (2022) : 70 Md et 1400 Md, <b>20</b> tout rond ; plus petit, il bat pourtant GPT-3. Llama 3 8B : 8 Md et 15 000 Md, <b>1875</b> tokens par paramètre, 94 fois la règle : over-training assumé, pour un modèle qui tient sur une carte graphique de particulier.',
      show: ['ratio'], chart: { ratio: [{ seg: [[0.45, Math.log10(20)], [3.6, Math.log10(20)]], dash: true, color: 'grey' }, say(0.5, 1.5, 'règle des 20', 'grey'), ...bar(1, 300 / 175, '1,7'), ...bar(2, 20, '20'), ...bar(3, 1875, '1875'),
        say(1, -0.35, 'GPT-3'), say(2, -0.35, 'Chinchilla'), say(3, -0.35, 'Llama 3 8B')] },
      metrics: { 'Paramètres N': '8 Md', 'Tokens D': '15 000 Md', 'Loss prévue': '–' } },
  ],
}
}
