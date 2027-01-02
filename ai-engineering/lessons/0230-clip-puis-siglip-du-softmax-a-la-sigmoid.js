// The scene of the lesson: the two losses that train an image encoder and a text encoder together.
// From the repo's lesson and its code: the N × N table of cosines divided by a temperature τ (CLIP starts at 0.07), InfoNCE = the
// cross-entropy of the rows and of the columns, averaged ; more pairs in the batch = more negatives, CLIP at 32 768 pairs ; the
// softmax needs every vector on every machine (all-gather) ; SigLIP's loss = one sigmoid per cell, −ln(p) on the diagonal and
// −ln(1 − p) elsewhere, with a bias b added to the cell ; each machine computes its own block.
// Invented here: the 3 × 3 table of cosines, τ = 0.1 and b = −5 (round figures). Recomputed with python:
//   row « chien » 0.2, 0.6, 0.4 → softmax 0.27, 0.40, 0.33 ; divided by 0.1 → 2, 6, 4 → 0.016, 0.867, 0.117 ; −ln(0.867) = 0.143
//   rows 0.008, 0.143, 0.129 ; columns 0.003, 0.349, 0.051 ; InfoNCE = mean of the six = 0.114
//   ln 3 = 1.10, ln 8 = 2.08, ln 32 = 3.47, ln 64 = 4.16, ln 32768 = 10.40
//   sigmoid of 2, 6, 4 → 0.881, 0.998, 0.982 ; with b = −5: −3, 1, −1 → 0.047, 0.731, 0.269
//   losses of that row with b = −5: 0.049 + 0.313 + 0.313 = 0.675 ; the 9 cells: 1.707 with b = −5, 16.831 with b = 0
// Green = a true pair, red = a false pair, grey = before the change the step makes.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v, d = 2) => v.toFixed(d).replace('.', ',').replace('-', '−')
const COS = [[0.8, 0.3, 0.1], [0.2, 0.6, 0.4], [0.1, 0.5, 0.7]], NAMES = ['chat', 'chien', 'vélo'], TAU = 0.1, B = -5
const TABLE = [['', ...NAMES.map((n) => `txt ${n}`)], ...COS.map((row, i) => [`img ${NAMES[i]}`, ...row])]
const DIAG = { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok' }, DOG = { '2,1': 'hot', '2,2': 'ok', '2,3': 'hot' }
const softmax = (row) => row.map((v) => Math.exp(v) / row.reduce((sum, w) => sum + Math.exp(w), 0))
const sigmoid = (z) => 1 / (1 + Math.exp(-z))
const under = NAMES.map((n, i) => ({ text: [i + 1, -0.1], label: n }))
// the softmax of the row « chien »: soft in grey (cosines as they are), sharp in colour (divided by τ)
const SOFT = softmax(COS[1]).map((p, i) => ({ bar: [i + 0.78, p], width: 0.38, color: 'grey', label: fr(p) }))
const SHARP = (x, w) => softmax(COS[1].map((v) => v / TAU)).map((p, i) => ({ bar: [i + x, p], width: w, color: i === 1 ? 'green' : 'red', label: fr(p) }))
const SIG = { fn: sigmoid, color: 'ink' }
// one cell of the row « chien » on the sigmoid: its z on the axis, its answer on the curve
const under2 = (z, i) => [{ text: [z, -0.12], label: NAMES[i], color: i === 1 ? 'green' : 'red' }, { text: [z, -0.26], label: `z = ${fr(z, 0)}`, color: 'grey' }]
const cell = (z, i, [dx, dy], anchor = 'middle') => [
  { seg: [[z, 0], [z, sigmoid(z)]], dash: true, color: i === 1 ? 'green' : 'red' }, { dot: [z, sigmoid(z)], color: i === 1 ? 'green' : 'red' },
  { text: [z + dx, sigmoid(z) + dy], label: fr(sigmoid(z)), color: i === 1 ? 'green' : 'red', anchor }, ...under2(z, i)]
const ONE = { seg: [[-6, 1], [8, 1]], dash: true, color: 'grey' }
const LN = { fn: (n) => Math.log(Math.max(n, 1)), color: 'ink' }
const at = (n, label) => ({ dot: [n, Math.log(n)], color: 'red', label })
window.SCENE = {
  nodes: {
    table: { at: px(0, -150), kind: 'matrix', cw: 74, rows: TABLE, label: 'cosines du batch' },
    soft: { at: px(0, 100), kind: 'chart', w: 7.6, h: 4.6, x: [0.4, 3.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, draw: [] },
    lnn: { at: px(0, 100), kind: 'chart', w: 7.6, h: 5.6, x: [0, 70], y: [0, 5], ticks: { x: [3, 32, 64], y: [1.1, 4.16] }, axes: { x: 'paires N', y: 'loss au départ' }, draw: [] },
    // the same sigmoid twice: the three cells sit around z = 4 without the bias, around z = −1 with it
    sig0: { at: px(0, 100), kind: 'chart', w: 9.4, h: 6, x: [-1.5, 7.5], y: [-0.32, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'oui ?' }, draw: [] },
    sig: { at: px(0, 100), kind: 'chart', w: 9.4, h: 6, x: [-5.5, 3.5], y: [-0.32, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'oui ?' }, draw: [] },
    gpu1: { at: px(-125, 70), kind: 'server', color: 'blue', label: 'machine 1' },
    gpu2: { at: px(125, 70), kind: 'server', color: 'blue', label: 'machine 2' },
  },
  links: [['gpu1', 'gpu2', 'both', 'vecteurs']],
  metrics: ['Température τ', 'Biais b', 'Loss'],
  steps: [
    { name: 'Rappel : la table du batch', text: 'CLIP a deux encodeurs, un pour l\'image et un pour le texte, et note chaque paire par sa <i>cosine similarity</i> (entre −1 et 1). À l\'entraînement, un <i>batch</i> de 3 photos avec leur légende donne cette table 3 × 3 (exemple inventé). La diagonale, en vert : les vraies paires. Les 6 autres cases sont des <i>négatifs</i> gratuits : personne n\'a eu à écrire « ceci n\'est pas un chat ».',
      show: ['table'], cells: { table: DIAG }, badge: { table: '3 vraies, 6 fausses' },
      metrics: { 'Température τ': '–', 'Biais b': '–', Loss: '–' } },
    { name: 'La température', text: 'Le <i>softmax</i> change une ligne en probabilités (e<sup>note</sup>, divisé par la somme de la ligne). Sur des cosines aussi serrés il reste mou : ligne du chien, 0,2 · 0,6 · 0,4 donnent 0,27 · 0,40 · 0,33, en gris. On divise donc chaque cosine par une <i>température</i> τ. Avec τ = 0,1 : 2 · 6 · 4, et le softmax donne 0,02 · <b>0,87</b> · 0,12. Plus τ est petit, plus il tranche. CLIP part de τ = 0,07 et l\'apprend.',
      show: ['table', 'soft'], cells: { table: DOG }, chart: { soft: [...SOFT, ...SHARP(1.22, 0.38), ...under, { text: [3.55, 1.1], label: 'gris : τ = 1', anchor: 'end', color: 'grey' }] },
      metrics: { 'Température τ': '0,1' } },
    { name: 'InfoNCE : un classement par ligne', text: 'La loss de la ligne est la <i>cross-entropy</i> : −ln de la probabilité de la bonne légende, −ln(0,87) = <b>0,14</b>. L\'erreur qui reste vient presque toute du vélo (0,12), le négatif qui ressemble le plus : un <i>hard negative</i>. Même calcul pour les 3 lignes et les 3 colonnes, puis la moyenne des six : 0,11. Cette loss s\'appelle <i>InfoNCE</i>.',
      show: ['table', 'soft'], cells: { table: DOG }, chart: { soft: [...SHARP(1, 0.5), ...under, { text: [3.55, 1.1], label: 'ligne du chien : loss 0,14', anchor: 'end' }] },
      metrics: { Loss: '0,11' } },
    { name: 'Plus de paires, un tri plus dur', text: 'Avant tout entraînement, toutes les cases se valent : le softmax donne 1 / N à chacune et la loss vaut ln(N). À 3 paires, 1,10 ; à 64 paires, 4,16. Trouver la bonne légende parmi 64 demande plus que parmi 3 : chaque paire ajoutée est un négatif de plus pour toutes les autres. CLIP s\'est entraîné avec des batchs de 32 768 paires : ln(32 768) = 10,4.',
      show: ['lnn'], chart: { lnn: [LN, at(3), { text: [6, 0.8], label: 'N = 3 : 1,10', color: 'red', anchor: 'start' }, at(32), { text: [34, 2.95], label: '32 : 3,47', color: 'red', anchor: 'start' }, at(64), { text: [65, 3.6], label: '64 : 4,16', color: 'red', anchor: 'end' }] },
      metrics: { 'Température τ': '–', Loss: 'ln(N)' } },
    { name: 'Le softmax lie toute la ligne', text: 'Le prix : pour la probabilité d\'une seule case, le softmax a besoin de <b>toutes</b> les cases de sa ligne. Or un grand batch est réparti sur plusieurs machines. Chacune doit donc recevoir les vecteurs de toutes les autres avant de calculer (un <i>all-gather</i>), et ces échanges grossissent vite avec le nombre de machines.',
      show: ['table', 'gpu1', 'gpu2'], cells: { table: DOG }, state: { gpu1: 'hot', gpu2: 'hot' }, badge: { gpu1: 'attend', gpu2: 'attend' }, flow: [['gpu1', 'gpu2'], ['gpu2', 'gpu1']],
      metrics: { 'Température τ': '0,1', Loss: '0,11' } },
    { name: 'SigLIP : une question par case', text: 'SigLIP remplace le softmax par une <i>sigmoid</i>, σ(z) = 1 / (1 + e<sup>−z</sup>), qui ramène un nombre seul entre 0 et 1. Chaque case répond à sa propre question : « cette paire va-t-elle ensemble ? ». Ligne du chien, z = cosine / τ : 2 · 6 · 4 donnent 0,88 · 1,00 · 0,98. Problème : tout cosine positif répond « oui », même pour une fausse paire.',
      show: ['sig0'], chart: { sig0: [ONE, SIG, ...cell(2, 0, [-0.3, 0.03], 'end'), ...cell(4, 2, [0, 0.1]), ...cell(6, 1, [0, 0.1])] },
      metrics: { 'Biais b': '0', Loss: '–' } },
    { name: 'Le biais déplace le seuil', text: 'On ajoute un <i>biais</i> b, appris lui aussi : z = cosine / τ + b. Avec b = −5 (inventé) : −3 · 1 · −1, soit 0,05 · <b>0,73</b> · 0,27. Une case ne dit « oui » que si son cosine dépasse 0,5. Ce biais négatif compense un déséquilibre : dans un batch de N paires, N cases doivent dire oui et N² − N doivent dire non.',
      show: ['sig'], chart: { sig: [ONE, SIG, ...cell(-3, 0, [0, 0.1]), ...cell(-1, 2, [-0.3, 0.04], 'end'), ...cell(1, 1, [0.3, -0.06], 'start')] },
      metrics: { 'Biais b': '−5' } },
    { name: 'La loss, case par case', text: 'Chaque case a sa loss : −ln(p) pour une vraie paire, −ln(1 − p) pour une fausse. Plus la flèche est longue (ce qui manque pour atteindre 1, ou 0), plus elle est grande. Ligne du chien : 0,049 + <b>0,313</b> + 0,313 = 0,675. Les 9 cases font 1,71 en tout. Avec b = 0 elles feraient 16,83 : les fausses paires répondraient toutes « oui ».',
      show: ['sig'], chart: { sig: [SIG,
        { arrow: [[-3, sigmoid(-3)], [-3, 0]], color: 'red' }, { dot: [-3, sigmoid(-3)], color: 'red' }, { text: [-3, 0.15], label: '0,049', color: 'red' }, ...under2(-3, 0), ...under2(-1, 2), ...under2(1, 1),
        { arrow: [[-1, sigmoid(-1)], [-1, 0]], color: 'red' }, { dot: [-1, sigmoid(-1)], color: 'red' }, { text: [-1.25, 0.13], label: '0,313', color: 'red', anchor: 'end' },
        ONE, { arrow: [[1, sigmoid(1)], [1, 1]], color: 'green' }, { dot: [1, sigmoid(1)], color: 'green' }, { text: [1.25, 0.87], label: '0,313', color: 'green', anchor: 'start' }] },
      metrics: { Loss: ['1,71', 'good'] } },
    { name: 'Chaque case se calcule seule', text: 'Aucune case n\'a besoin de ses voisines : plus de somme sur la ligne, donc plus d\'all-gather. D\'après le dépôt, chaque machine calcule les cases de son bloc et on additionne les résultats. C\'est ce qui laisse SigLIP grossir ses batchs à moindre coût ; SigLIP 2 garde cette loss.',
      show: ['table', 'gpu1', 'gpu2'], cells: { table: DIAG }, cut: ['gpu1>gpu2'], state: { gpu1: 'ok', gpu2: 'ok' }, badge: { gpu1: 'ses cases', gpu2: 'ses cases' },
      metrics: { Loss: '1,71' } },
  ],
}
}
