// The scene of the lesson: three ways to bend the attention pattern of an 8-token sequence, then what they cost and give back.
// From the repo's lesson and its code/main.py (read, not run; every count is recomputed here): the causal mask (36 cells of 64),
// the sliding window W = 4 (26 cells), the local window W = 2 plus every 3rd token (24 cells), the KV cache of a Llama-3-70B-like
// model at 131 072 tokens (80 layers × 8 KV heads × 128 × 2 bytes × 2 for K and V = 42,9 GB; window 1024: 128 times less, 0,3 GB;
// 5 window layers for 1 full one: 7,4 GB; differential: twice, 85,9 GB), and the rule A1 − λ × A2 with λ = 0,5.
// Computed here: the cells at 16 and 32 tokens (136 / 58 and 528 / 122) and what two stacked layers of window 4 reach
// (3 tokens further per layer, since the window counts the token itself; the repo rounds this to layers × W).
// Invented here: the two attention rows of the differential steps, A1 = 0,40 0,10 0,40 0,10 and A2 = 0,70 0,10 0,10 0,10, and their four words.
// A pattern is a matrix whose first row and first column number the tokens (a row: who looks; a column: who is looked at),
// a cost is a curve or a bar, a row of attention weights is its bars.
// Blue is what a token looks at, red what is lost (a cell cut off, a weight wasted on the first token), green the far tokens got back.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const N = 8, IDX = [...Array(N).keys()]
const full = (i, j) => j <= i
const swa = (w) => (i, j) => j <= i && j > i - w
const near = swa(4), local = swa(2), twice = swa(7), jump = (i, j) => j <= i && j % 3 === 0
const table = (cell) => [['', ...IDX], ...IDX.map((i) => [i, ...IDX.map((j) => cell(i, j))])]
const tint = (pick) => Object.fromEntries(IDX.flatMap((i) => IDX.map((j) => [`${i + 1},${j + 1}`, pick(i, j)])).filter(([, state]) => state))
const cells = (n, w) => Array.from({ length: n }, (_, i) => Math.min(i + 1, w)).reduce((a, b) => a + b, 0)
const line = (w) => [0, 4, 8, 12, 16, 20, 24, 28, 32].map((n) => [n, cells(n, w)])
const fr = (v) => v.toFixed(2).replace('.', ',')
const WORDS = ['début', 'vanne', 'V12', 'fuit'], A1 = [0.4, 0.1, 0.4, 0.1], A2 = [0.7, 0.1, 0.1, 0.1], DIFF = A1.map((a, n) => a - 0.5 * A2[n])
const bars = (list, color) => list.flatMap((v, n) => [{ bar: [n + 1, v], color: color(n), label: fr(v) }, { text: [n + 1, -0.045], label: WORDS[n] }])
const PLACE = [0, 0]
window.SCENE = {
  nodes: {
    mask: { at: PLACE, kind: 'matrix', cw: 34, rows: table(() => ''), label: 'ligne : qui regarde' },
    cost: { at: PLACE, kind: 'chart', w: 7.5, h: 5.6, x: [0, 34], y: [0, 580], ticks: { x: [8, 16, 32], y: [122, 528] }, axes: { x: 'tokens', y: 'cases à noter' },
      draw: [{ curve: line(99), color: 'ink' }, { curve: line(4), color: 'blue' }] },
    kv: { at: PLACE, kind: 'chart', w: 7.5, h: 5.6, x: [0.4, 3.6], y: [0, 50], ticks: { y: [20, 40] }, axes: { y: 'Go' }, label: 'KV cache à 131 072 tokens' },
    row: { at: PLACE, kind: 'chart', w: 7.5, h: 5.6, x: [0.4, 4.6], y: [0, 0.8], ticks: { y: [0.4, 0.7] }, label: 'poids d\'attention d\'un token' },
  },
  metrics: ['Cases notées (8 tokens)', 'Le token 7 voit', 'KV cache'],
  legend: { 'ce qu\'un token regarde': '#1d5fbf', 'ce qui est perdu': '#c4242a', 'le lointain retrouvé': '#2e7d32' },
  steps: [
    { name: 'Tout le monde regarde tout le passé', text: 'Rappel de la leçon sur l\'attention : chaque token donne un score à chaque token qu\'il a le droit de regarder. Dans un GPT, c\'est lui-même et tout le passé : ligne 7, le token 7 regarde les tokens 0 à 7. Pour 8 tokens cela fait <b>36 cases</b> à noter, pour 16 tokens 136 : le double de texte, presque le quadruple de calcul. À 128 000 tokens, cela ne tient plus.',
      show: ['mask'], cells: { mask: tint((i, j) => full(i, j) && 'on') },
      metrics: { 'Cases notées (8 tokens)': '36', 'Le token 7 voit': '0 à 7', 'KV cache': '–' } },
    { name: 'Une fenêtre qui glisse', text: '<i>Sliding window attention</i> (SWA, attention à fenêtre glissante) : chaque token ne regarde que les W derniers tokens, lui compris. Ici W = 4 : le token 7 regarde 4, 5, 6 et 7. Les cases plus anciennes reçoivent <b>−∞</b> avant <i>softmax</i>, comme le futur dans le causal mask : leur poids vaut exactement 0. Il reste 1 + 2 + 3 + 4 × 5 = <b>26 cases</b>.',
      show: ['mask'], rows: { mask: table((i, j) => (full(i, j) && !near(i, j) ? '−∞' : '')) }, cells: { mask: tint((i, j) => (near(i, j) ? 'on' : full(i, j) && 'hot')) },
      metrics: { 'Cases notées (8 tokens)': ['26', 'good'], 'Le token 7 voit': '4 à 7' } },
    { name: 'Le coût devient une droite', text: 'Sur 8 tokens le gain est mince : 26 contre 36. Mais l\'attention complète (en noir) se courbe vers le haut, alors que la fenêtre (en bleu) ajoute W cases par token, pas plus : une droite. À 32 tokens : <b>528 contre 122</b>. Avec 8 192 tokens et une fenêtre de 1 024, chaque nouveau token note 1 024 cases au lieu de 8 192 : 8 fois moins.',
      show: ['cost'], chart: { cost: [{ dot: [8, 36], color: 'ink', r: 4 }, { dot: [8, 26], color: 'blue', r: 4 }, { dot: [32, 528], color: 'ink', label: '528' }, { dot: [32, 122], color: 'blue', label: '122' },
        { text: [19, 300], label: 'attention complète', anchor: 'end' }, { text: [31, 165], label: 'fenêtre W = 4', color: 'blue', anchor: 'end' }] } },
    { name: 'Deux couches voient plus loin', text: 'Le prix : le token 7 ne voit plus les tokens 0 à 3. Mais un transformer empile des couches. À la couche 2, le token 7 lit le token 4, qui à la couche 1 avait déjà lu le token 1 : l\'information arrive en deux sauts (en vert). Chaque couche porte 3 tokens plus loin (la fenêtre de 4 compte le token lui-même) : 6 en arrière après 2 couches. Le token 0 reste perdu tant qu\'il n\'y a pas de 3<sup>e</sup> couche.',
      show: ['mask'], cells: { mask: tint((i, j) => (near(i, j) ? 'on' : twice(i, j) ? 'ok' : full(i, j) && 'hot')) },
      metrics: { 'Le token 7 voit': '1 à 7, en 2 couches' } },
    { name: 'Sparse : des sauts réguliers', text: 'Autre idée, l\'attention <i>sparse</i> (clairsemée) : on choisit d\'avance un motif de cases, le reste vaut −∞. Ici une petite fenêtre de 2, plus un token sur 3 depuis le début (en vert) : colonnes 0, 3 et 6. Le token 7 regarde <b>0, 3, 6 et 7</b> : il atteint le début en une seule couche, avec 24 cases, moins que les 26 de la fenêtre seule.',
      show: ['mask'], cells: { mask: tint((i, j) => (local(i, j) ? 'on' : jump(i, j) ? 'ok' : full(i, j) && 'hot')) },
      metrics: { 'Cases notées (8 tokens)': '24', 'Le token 7 voit': '0, 3, 6, 7' } },
    { name: 'La mémoire : mélanger les couches', text: 'Le <i>KV cache</i> est la mémoire où le modèle garde deux vecteurs (K et V) par token déjà lu, pour ne pas les recalculer. Pour un grand modèle à 131 072 tokens : <b>42,9 Go</b>. Avec une fenêtre de 1 024, on ne garde que les 1 024 derniers : 128 fois moins, 0,3 Go. Gemma 3 mélange 5 couches à fenêtre pour 1 couche complète, qui retrouve le lointain. La couche complète sur six garde 42,9 ÷ 6 = 7,16 Go, les cinq autres 0,28 Go : <b>7,4 Go</b>, presque 6 fois moins.',
      show: ['kv'], chart: { kv: [{ bar: [1, 42.9], color: 'grey', label: '42,9 Go' }, { text: [1, -3], label: 'complète' }, { bar: [2, 0.34], color: 'blue', label: '0,3 Go' }, { text: [2, -3], label: 'fenêtre' }, { bar: [3, 7.44], color: 'green', label: '7,4 Go' }, { text: [3, -3], label: 'mélange' }] },
      metrics: { 'Cases notées (8 tokens)': '–', 'Le token 7 voit': '–', 'KV cache': ['7,4 Go', 'good'] } },
    { name: 'Le défaut de softmax : l\'attention sink', text: 'Troisième variante, pour un autre problème. Softmax oblige chaque ligne à faire 100 %. Un token qui n\'a presque rien à chercher doit quand même poser son poids quelque part, et il le verse sur le premier token : c\'est l\'<i>attention sink</i> (l\'évier). Exemple inventé : le token utile est « V12 », mais « début » prend autant que lui, <b>0,40</b>. Du poids perdu.',
      show: ['row'], chart: { row: bars(A1, (n) => (n === 0 ? 'red' : n === 2 ? 'blue' : 'grey')) },
      metrics: { 'KV cache': '–' } },
    { name: 'Une deuxième carte qui capte le bruit', text: '<i>Differential attention</i> calcule une <b>deuxième</b> ligne de poids, avec ses propres matrices pour les questions et les clés (Q et K). À l\'entraînement elle apprend à capter surtout le bruit : ici 0,70 sur « début » et 0,10 ailleurs (inventé). Seule, elle ne sert à rien. Elle sert à être soustraite.',
      show: ['row'], chart: { row: bars(A2, (n) => (n === 0 ? 'red' : 'grey')) } },
    { name: 'Soustraire : le sink disparaît', text: 'Poids final = première carte − λ × deuxième, où λ (lambda) est un nombre appris, ici 0,5. « début » : 0,40 − 0,5 × 0,70 = <b>0,05</b>. « V12 » : 0,40 − 0,5 × 0,10 = <b>0,35</b>. Le token utile pesait autant que le sink ; il pèse maintenant 7 fois plus. Le prix : deux cartes à calculer, donc un KV cache double (85,9 Go au lieu de 42,9).',
      show: ['row'], chart: { row: [...bars(DIFF, (n) => (n === 0 ? 'red' : n === 2 ? 'blue' : 'grey')), { text: [1, 0.62], label: '0,40 − 0,5 × 0,70', color: 'red', anchor: 'start' }, { text: [1, 0.54], label: '= 0,05', color: 'red', anchor: 'start' }] },
      metrics: { 'KV cache': ['85,9 Go', 'bad'] } },
  ],
}
}
