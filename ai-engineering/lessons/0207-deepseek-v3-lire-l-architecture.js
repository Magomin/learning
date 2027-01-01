// The scene of the lesson: DeepSeek-V3 read from its config, as what it adds to Llama 3.
// From the repo's lesson and its code/main.py (read, not run): the simplified config (hidden_size 7168, 61 layers of which the first 3 dense
// with intermediate_size 18432, 256 experts of moe_intermediate_size 2048, 8 per token, 1 shared, kv_lora_rank 512, q_lora_rank 1536),
// the counting formulas, the KV cache formulas (MLA: layers × rank × tokens × 2 bytes; reference GQA with 8 KV heads of 128 numbers:
// 2 × layers × 8 × 128 × tokens × 2 bytes), the published totals (671 billion weights, 37 at work, a 14 billion MTP module beside them).
// Recomputed here with those formulas: one expert 3 × 7168 × 2048 = 44 040 192; 257 experts 11 318 329 344; 9 experts 396 361 728,
// which is also the dense MLP 3 × 7168 × 18432; attention (the repo's simplified count) 84 410 368 per layer, 5 149 032 448 for 61;
// token table 926 679 040; experts of the 58 MoE layers 656 463 101 952 stored, 22 988 980 224 at work; totals 664,5 and 30,4 billion.
// KV cache at 131 072 tokens: MLA 8 187 281 408 bytes (8,19 GB), GQA reference 32 749 125 632 bytes (32,75 GB): the repo writes 7.6 and 30.5
// because it divides by 1024³.
// Invented here: the small MLA example, x = (2, 1, 0, 3), its latent c = (x1 + x3, x2 + x4) = (2, 4),
// K = (c1, c2, c1 + c2, c1 − c2) = (2, 4, 6, −2) and V = (c2, c1, 2 × c1, c2 ÷ 2) = (4, 2, 4, 2).
// A vector or a table is a matrix, a count or a memory is a bar.
// Grey is the GQA reference, blue is MLA, yellow weights kept in memory, green weights at work for one token.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const bars = (titles, values, colors, y, labels = values.map((v) => String(v).replace('.', ','))) => titles.flatMap((title, n) => [{ text: [n + 1, y], label: title },
  { bar: [n + 1, values[n]], width: 0.5, color: colors[n] || colors[0], label: labels[n] }])
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const CFG = [['hidden_size', '7 168'], ['num_hidden_layers', '61'], ['first_k_dense_layers', '3'], ['intermediate_size', '18 432'], ['num_experts', '256'], ['num_experts_per_tok', '8'], ['shared_experts', '1'], ['moe_intermediate_size', '2 048'], ['kv_lora_rank', '512']]
const ADDS = [['ajout', 'où', 'ce qu\'il rapporte'], ['MLA', 'attention', 'cache ÷ 4'], ['biais du routeur', 'experts', 'charge égale'], ['MTP', 'entraînement', '2 cibles, 1 brouillon'], ['DualPipe', 'GPU', 'moins d\'attente']]
const chart = { kind: 'chart', w: 9, h: 6 }
const small = ['x', 'c', 'K', 'V']
window.SCENE = {
  nodes: {
    cfg: { at: G(0, 0.6), kind: 'matrix', cw: 196, rows: CFG, label: 'config de DeepSeek-V3 (simplifié)' },
    x: { at: G(-6, 0.4), kind: 'matrix', size: 1.4, rows: [[2], [1], [0], [3]], label: 'token x' },
    c: { at: G(-1.6, -0.2), kind: 'matrix', size: 1.4, rows: [[2], [4]], label: 'latent c' },
    K: { at: G(4, -2.6), kind: 'matrix', size: 1.4, cw: 26, rows: [[2, 4, 6, '−2']], label: 'key K' },
    V: { at: G(4, 1.6), kind: 'matrix', size: 1.4, cw: 26, rows: [[4, 2, 4, 2]], label: 'value V' },
    per: { at: G(0, 0), ...chart, x: [0.4, 2.6], y: [0, 2900], ticks: { y: [512, 2048] }, axes: { y: 'nombres gardés par token et par couche' } },
    mem: { at: G(0, 0), ...chart, x: [0.4, 2.6], y: [0, 42], ticks: { y: [10, 20, 30] }, axes: { y: 'KV cache à 131 072 tokens (Go)' } },
    block: { at: G(0, 0), ...chart, x: [0.4, 2.6], y: [0, 15], ticks: { y: [4, 8, 12] }, axes: { y: 'MLP d\'un bloc MoE (milliards de poids)' } },
    work: { at: G(0, 0), ...chart, x: [0.4, 4.6], y: [0, 30], ticks: { y: [10, 20] }, axes: { y: 'poids au travail pour un token (milliards)' } },
    adds: { at: G(0, -0.6), kind: 'matrix', cw: 150, rows: ADDS, label: 'les quatre ajouts de DeepSeek-V3' },
  },
  links: [['x', 'c', false, 'compresse'], ['c', 'K'], ['c', 'V', false, 'regonfle']],
  metrics: ['En mémoire', 'Au travail', 'KV cache à 131 072 tokens'],
  legend: { 'référence GQA': '#9a9a9a', 'MLA': '#1d5fbf', 'poids en mémoire': '#b7791f', 'poids au travail': '#2e7d32' },
  steps: [
    { name: 'Le config : neuf lignes', text: 'DeepSeek-V3 (décembre 2024) garde le squelette de Llama 3 : des blocs attention + MLP empilés, la norme avant chaque sous-couche. Son config (ici la version simplifiée du dépôt) se lit en trois paquets. <b>61 blocs</b>, dont les 3 premiers gardent un MLP ordinaire large de 18 432. Les 58 autres sont en <i>mixture of experts</i> (MoE) : 256 experts larges de 2 048, 8 choisis par token, plus 1 expert partagé qui sert tous les tokens. Et une ligne pour l\'attention : <code>kv_lora_rank</code> 512.',
      show: ['cfg'], cells: { cfg: { '2,*': 'on', '4,*': 'on', '5,*': 'on', '6,*': 'on', '8,*': 'on' } },
      metrics: { 'En mémoire': '–', 'Au travail': '–', 'KV cache à 131 072 tokens': '–' } },
    { name: 'MLA : compresser avant de ranger', text: 'Rappel : le <i>KV cache</i> garde, pour chaque token déjà lu et dans chaque couche, sa <i>key</i> K et sa <i>value</i> V. <i>Multi-Head Latent Attention</i> (MLA) range à la place un seul petit vecteur, le <b>latent</b> c : le vecteur du token multiplié par une matrice apprise qui le rétrécit. Exemple inventé : x = (2, 1, 0, 3), et une matrice qui additionne les cases deux à deux : c = (2 + 0, 1 + 3) = <b>(2, 4)</b>.',
      show: ['x', 'c'], cells: { c: { '*,0': 'on' } }, lit: ['x>c'] },
    { name: 'K et V regonflés à la demande', text: 'Quand l\'attention a besoin de ce token, deux autres matrices apprises regonflent c. Ici K = (c1, c2, c1 + c2, c1 − c2) = (2, 4, 6, −2) et V = (c2, c1, 2 × c1, c2 ÷ 2) = (4, 2, 4, 2). Le cache n\'a gardé que c : <b>2 nombres au lieu de 8</b>. Le prix : une multiplication de plus à chaque lecture, et K et V ne sont plus libres, ils sortent tous les deux des mêmes 2 nombres.',
      show: small, cells: { c: { '*,0': 'on' } }, badge: { c: 'seul en cache' }, lit: ['c>K', 'c>V'] },
    { name: 'En vrai : 512 au lieu de 2 048', text: 'Dans DeepSeek-V3, le vecteur d\'un token fait 7 168 nombres et son latent <b>512</b> : c\'est la ligne <code>kv_lora_rank</code>. La référence du dépôt est un modèle à la Llama 3 70B : 8 têtes de K et V de 128 nombres, soit 2 × 8 × 128 = 2 048 nombres par token et par couche. MLA en garde quatre fois moins, et ses 128 têtes reçoivent pourtant chacune leurs K et V, regonflés depuis le même latent.',
      show: ['per'],
      chart: { per: [...bars(['GQA, 8 têtes', 'MLA'], [2048, 512], ['grey', 'blue'], -220, ['2 048', '512']), say(1.35, 1500, 'K + V : 2 × 8 × 128', 'grey'), say(2.55, 900, 'un latent', 'blue', 'end')] } },
    { name: 'Le cache : 8,2 Go contre 32,7', text: 'Par token, MLA range 61 couches × 512 nombres × 2 octets = 62 464 octets. Sur un contexte de 131 072 tokens : <b>8,2 Go</b>. La référence GQA : 2 × 61 × 8 × 128 × 2 = 249 856 octets par token, <b>32,7 Go</b>. C\'est la place d\'une seule conversation sur la carte graphique : à mémoire égale, MLA en sert quatre.',
      show: ['mem'],
      chart: { mem: bars(['GQA, 8 têtes', 'MLA'], [32.7, 8.2], ['grey', 'blue'], -3.2) },
      metrics: { 'KV cache à 131 072 tokens': ['8,2 Go', 'good'] } },
    { name: 'Un bloc MoE : 257 rangés, 9 au travail', text: 'Un expert est un petit MLP de trois matrices : 3 × 7 168 × 2 048 = <b>44,0 millions</b> de poids. Un bloc en range 256 + 1 partagé : 257 × 44,0 = 11,32 milliards. Pour un token, le routeur en choisit 8, plus le partagé : 9 × 44,0 = <b>396 millions</b>. C\'est exactement le MLP ordinaire des trois premiers blocs, car 9 × 2 048 = 18 432 : chaque token reçoit le calcul d\'un MLP, pris dans un stock près de 29 fois plus grand.',
      show: ['block'],
      chart: { block: bars(['257 experts', '9 experts'], [11.32, 0.396], ['yellow', 'green'], -1.15) },
      metrics: { 'En mémoire': '11,32 par bloc', 'Au travail': '0,396 par bloc' } },
    { name: 'Le compte : 671 milliards, 37 au travail', text: 'Sur les 58 blocs MoE : 656,5 milliards de poids d\'experts en mémoire, dont <b>23,0</b> au travail pour un token. Le reste travaille toujours : l\'attention des 61 blocs 5,15 (compte simplifié du dépôt), les 3 MLP ordinaires 1,19, la table de tokens 0,93. Total : environ 664 milliards en mémoire, environ 30 au travail. Publié : <b>671 et 37</b>, soit 5,5 %. L\'écart vient surtout de l\'attention, plus grosse en vrai que dans ce compte.',
      show: ['work'],
      chart: { work: [...bars(['table', 'attention', '3 MLP', 'experts'], [0.93, 5.15, 1.19, 22.99], ['green'], -2.3), say(0.55, 22, 'en tout : 30 au travail', 'ink'), say(0.55, 19, 'sur 664 en mémoire', 'ink')] },
      metrics: { 'En mémoire': '671 milliards', 'Au travail': ['37 milliards', 'good'] } },
    { name: 'Quatre ajouts, quatre endroits', text: 'Devant ce modèle, range chaque nouveauté à sa place. <b>MLA</b> : dans l\'attention, pour la mémoire à l\'inférence. <b>Biais du routeur</b> : un biais par expert, baissé s\'il est trop servi, monté sinon, qui tient la charge égale sans rien ajouter à la <i>loss</i>. <b>MTP</b> : un module de plus qui prédit le token d\'après le suivant ; deux cibles par position à l\'entraînement, un brouillon pour aller plus vite à l\'inférence, 14 milliards de poids comptés hors des 671. <b>DualPipe</b> : un planning qui fait se croiser les passes avant et arrière sur les GPU pour remplir leurs temps morts.',
      show: ['adds'], cells: { adds: { '1,*': 'on' } } },
  ],
}
}
