// The scene of the lesson: Llama 3 8B read from its config.json, as a diff against GPT-2 Small.
// From the repo's lesson and its code/main.py (read, not run): the config of Llama 3 8B (hidden_size 4096, intermediate_size 14336,
// 32 layers, 32 query heads, 8 key/value heads, vocabulary 128256, context 131072, output head not tied), the counting formulas,
// the KV cache formula 2 × layers × KV heads × head size × tokens × bytes, and the published totals of Mixtral (47 billion, 13 active)
// and DeepSeek-V3 (671 billion, 37 active).
// Recomputed here from the config: Q and O 4096 × 4096 = 16 777 216, K and V 4096 × 1024 = 4 194 304, attention 41 943 040 per block,
// MLP 3 × 4096 × 14336 = 176 160 768, block 218 112 000, 32 blocks 6 979 584 000, token table 525 336 576 (twice: the head is not tied),
// total 8 030 261 248 (the repo's figure); KV cache 131 072 bytes per token, 17,18 GB at 131 072 tokens, 68,72 GB with 32 KV heads;
// weights in 2 bytes each 16,06 GB. Mixtral recounted with the repo's formula: 46,7 and 12,9 billion.
// Invented here: the vector x = (−1, 7, 5, 5) of the normalisation step (mean 4, standard deviation 3, root mean square 5).
// A table is a matrix, a count or a memory is a bar, the activation is a curve.
// Grey is GPT-2's choice, blue Llama 3's, yellow weights kept in memory, green weights at work for one token.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
// groups of bars side by side: series = [[values, colour], …], one group per title
const groups = (titles, series, y, gap = 0.3) => titles.flatMap((title, n) => [{ text: [n + 1, y], label: title },
  ...series.flatMap(([values, color], k) => (values[n] == null ? [] : [{ bar: [n + 1 + (k - (series.length - 1) / 2) * gap, values[n]], width: gap - 0.04, color, label: fr(values[n]) }]))])
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const swish = (z) => z / (1 + Math.exp(-z))
const DIFF = [['', 'GPT-2 Small', 'Llama 3 8B'], ['norme', 'LayerNorm', 'RMSNorm'], ['activation', 'GELU', 'SwiGLU'], ['position', 'apprise', 'RoPE'], ['attention', 'MHA 12', 'GQA 32 / 8'], ['MoE', 'non', 'non']]
const CFG = [['hidden_size', '4 096'], ['intermediate_size', '14 336'], ['num_hidden_layers', '32'], ['num_attention_heads', '32'], ['num_key_value_heads', '8'], ['vocab_size', '128 256'], ['max_position_embeddings', '131 072']]
const bars = { kind: 'chart', w: 9, h: 6, x: [0.4, 4.6] }
window.SCENE = {
  nodes: {
    diff: { at: G(0, -1.2), kind: 'matrix', cw: 116, rows: DIFF, label: 'ce qui a changé' },
    norm: { at: G(0, 0), ...bars, y: [-2.4, 2.7], ticks: { y: [-1, 1] }, label: 'x = (−1, 7, 5, 5) après la norme' },
    act: { at: G(0, 0), kind: 'chart', w: 9, h: 6, x: [-5, 5], y: [-1.2, 5], ticks: { x: [2, 4], y: [2] }, axes: { x: 'z' }, label: 'Swish : z × sigmoid(z)',
      draw: [{ fn: swish, color: 'blue' }] },
    heads: { at: G(0, 0), ...bars, y: [0, 22], ticks: { y: [4.2, 16.8] }, label: 'poids par matrice (millions)' },
    cfg: { at: G(0, -0.9), kind: 'matrix', cw: 196, rows: CFG, label: 'config.json de Llama 3 8B' },
    parts: { at: G(0, 0), ...bars, y: [0, 6.8], ticks: { y: [2, 4, 6] }, label: 'poids (milliards)' },
    mem: { at: G(0, 0), ...bars, x: [0.4, 3.6], y: [0, 80], ticks: { y: [16, 69] }, label: 'mémoire (Go) : poids, puis KV cache' },
    moe: { at: G(0, 0), ...bars, x: [0.4, 2.6], y: [0, 780], ticks: { y: [200, 400, 600] }, label: 'poids (milliards)' },
  },
  metrics: ['Réglage', 'Poids', 'KV cache à 131 072 tokens'],
  legend: { 'choix de GPT-2': '#9a9a9a', 'choix de Llama 3': '#1d5fbf', 'poids en mémoire': '#b7791f', 'poids au travail': '#2e7d32' },
  steps: [
    { name: 'Même squelette, cinq réglages', text: 'GPT-2 Small (124 millions de poids) et Llama 3 8B ont le même squelette : une table de tokens, des blocs attention + MLP empilés, une tête de sortie. Ce qui les sépare tient en cinq réglages. Un sixième n\'a pas bougé : la normalisation reste placée avant chaque sous-couche. Lire un modèle ouvert, c\'est lire la colonne de droite.',
      show: ['diff'], cells: { diff: { '*,2': 'on' } },
      metrics: { 'Réglage': 'les cinq', Poids: '–', 'KV cache à 131 072 tokens': '–' } },
    { name: 'RMSNorm : diviser sans centrer', text: 'Avant chaque sous-couche, une norme ramène le vecteur à une taille stable. <i>LayerNorm</i> (GPT-2) retire la moyenne, puis divise par l\'écart-type : sur x = (−1, 7, 5, 5), un exemple inventé, moyenne 4 et écart-type 3. <i>RMSNorm</i> ne centre pas : elle divise par la racine de la moyenne des carrés (<i>root mean square</i>). Carrés 1, 49, 25, 25, moyenne 25, racine <b>5</b> : (−0,2, 1,4, 1, 1). Un calcul et un poids appris en moins par case, et les modèles s\'entraînent aussi bien.',
      show: ['norm'], cells: { diff: { '1,*': 'on' } },
      chart: { norm: [...groups(['x = −1', 'x = 7', 'x = 5', 'x = 5'], [[[null, 1, 0.33, 0.33], 'grey'], [[null, 1.4, 1, 1], 'blue']], 2.35, 0.46), { bar: [0.77, -1.67], width: 0.42, color: 'grey' }, { bar: [1.23, -0.2], width: 0.42, color: 'blue' }, say(0.77, -1.95, '−1,67', 'ink', 'middle'), say(1.23, -0.5, '−0,2', 'ink', 'middle'), say(4.55, -1.3, 'gris, LayerNorm : (x − 4) ÷ 3', 'grey', 'end'), say(4.55, -1.85, 'bleu, RMSNorm : x ÷ 5', 'blue', 'end')] },
      metrics: { 'Réglage': 'norme' } },
    { name: 'SwiGLU : une porte dans le MLP', text: 'Le MLP de GPT-2 : une matrice élargit le vecteur à 4 fois sa taille, l\'activation GELU, une matrice le ramène. <i>SwiGLU</i> élargit deux fois en parallèle, avec deux matrices. Une branche passe par <i>Swish</i>, z × sigmoid(z) (la courbe : 2 donne 1,76, −2 donne −0,24), puis multiplie l\'autre case par case, comme une porte. Trois matrices au lieu de deux : à poids égal on élargit à 8/3 au lieu de 4, car 3 × 8/3 = 2 × 4. Llama 3 8B prend plus large : 14 336 ÷ 4 096 = <b>3,5</b>.',
      show: ['act'],
      chart: { act: [{ dot: [2, swish(2)], color: 'blue' }, say(2.3, 1.55, '2 donne 1,76', 'blue'), { dot: [-2, swish(-2)], color: 'blue' }, say(-2, -0.85, '−2 donne −0,24', 'blue', 'middle'), say(-0.4, 4.5, 'GELU : 2 matrices × 4', 'grey', 'end'), say(-0.4, 3.85, 'SwiGLU : 3 matrices × 8/3', 'blue', 'end')] },
      metrics: { 'Réglage': 'activation' } },
    { name: 'GQA : des têtes qui partagent', text: 'Rappel : chaque tête d\'attention a ses <i>queries</i> (Q), ses <i>keys</i> (K) et ses <i>values</i> (V), et une matrice O recolle les têtes. GPT-2 donne un K et un V à chaque tête (MHA). Llama 3 8B a 32 têtes de queries mais <b>8</b> têtes de K et V : quatre têtes de queries se partagent chaque paire. C\'est <i>grouped-query attention</i> (GQA). Une tête fait 4 096 ÷ 32 = 128 nombres ; K et V sortent donc 8 × 128 = 1 024 nombres au lieu de 4 096 : 4,2 millions de poids chacune au lieu de 16,8.',
      show: ['heads'],
      chart: { heads: [...groups(['Q', 'K', 'V', 'O'], [[[16.8, 16.8, 16.8, 16.8], 'grey'], [[16.8, 4.2, 4.2, 16.8], 'blue']], -1.3, 0.46), say(4.55, 20.6, 'gris : 32 têtes KV · bleu : 8', 'ink', 'end')] },
      metrics: { 'Réglage': 'attention' } },
    { name: 'Lire config.json, compter un bloc', text: 'Ces réglages sont écrits dans le fichier <code>config.json</code> du modèle. Un bloc de Llama 3 8B s\'y compte : attention 16,8 + 4,2 + 4,2 + 16,8 = <b>41,9 millions</b> ; MLP 3 × 4 096 × 14 336 = <b>176,2 millions</b> ; deux RMSNorm, 2 × 4 096 poids. Un bloc : 218,1 millions, dont quatre cinquièmes dans le MLP.',
      show: ['cfg'], cells: { cfg: { '0,*': 'on', '1,*': 'on', '3,*': 'on', '4,*': 'on' } },
      metrics: { 'Réglage': 'un bloc', Poids: '218,1 millions' } },
    { name: 'Le compte : 8,03 milliards', text: '32 blocs × 218,1 millions = 6,98 milliards : 1,34 d\'attention, 5,64 de MLP. La table de tokens : 128 256 × 4 096 = 0,53 milliard. La tête de sortie n\'est pas liée à la table, contrairement à GPT-2 : encore 0,53 milliard, oublié si on ne compte la table qu\'une fois. Total : <b>8 030 261 248</b>, le chiffre publié.',
      show: ['parts'],
      chart: { parts: groups(['table', 'attention', 'MLP', 'tête'], [[[0.53, 1.34, 5.64, 0.53], 'blue']], -0.4, 0.55) },
      metrics: { 'Réglage': '32 blocs', Poids: ['8,03 milliards', 'good'] } },
    { name: 'Le KV cache dépasse les poids', text: 'Le <i>KV cache</i> garde les keys et values de chaque token déjà lu. Par token : 2 (K et V) × 32 couches × 8 têtes × 128 nombres × 2 octets = 131 072 octets. Au contexte maximal de 131 072 tokens : <b>17,2 Go</b> pour une seule conversation, plus que les poids (8,03 milliards × 2 octets = 16,1 Go). Avec 32 têtes KV ce serait 68,7 Go. GQA retire un dixième des poids, mais divise cette mémoire par 4.',
      show: ['mem'],
      chart: { mem: [...groups(['poids', 'cache GQA', 'cache MHA'], [[[16.1, 17.2, null], 'blue']], -4.6, 0.55), { bar: [3, 68.7], width: 0.51, color: 'grey', label: '68,7' }] },
      metrics: { 'Réglage': 'GQA 32 / 8', 'KV cache à 131 072 tokens': ['17,2 Go', 'bad'] } },
    { name: 'MoE : beaucoup de poids, peu au travail', text: 'Dernier réglage, celui des plus gros : <i>mixture of experts</i> (MoE). Chaque bloc a plusieurs MLP, les experts, et un routeur n\'en fait travailler que quelques-uns par token. Mixtral : 8 experts, 2 actifs, 47 milliards de poids en mémoire, <b>13</b> au travail. DeepSeek-V3 : 256 experts, 8 actifs, 671 milliards dont <b>37</b> au travail, et des keys et values compressées (MLA) à la place de GQA. Devant un nouveau modèle, une seule question : quels réglages ont bougé ?',
      show: ['moe'],
      chart: { moe: groups(['Mixtral 8x7B', 'DeepSeek-V3'], [[[47, 671], 'yellow'], [[13, 37], 'green']], -45, 0.4) },
      metrics: { 'Réglage': 'MoE', Poids: '671 dont 37 actifs', 'KV cache à 131 072 tokens': '–' } },
  ],
}
}
