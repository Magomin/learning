// The scene of the lesson: why Jamba mixes Mamba layers with a few attention layers, and what that does to the memory.
// From the repo's lesson and its code/main.py (read, not run): the recurrence h = A h + B x, y = C h; the Jamba block (7 Mamba layers then
// 1 attention layer, MoE on every other layer); the shape used for the memory (32 layers, vectors of 4096, 32 heads of 128 numbers,
// 2 bytes per number, 16 numbers of state per feature); the KV cache formula 2 × attention layers × KV heads × 128 × tokens × 2 bytes;
// the context of 262 144 tokens on one 80 GB card; the ratios tried (1 to 1, 1 to 7, 1 to 15) and what each costs; when to pick a hybrid.
// Recomputed here: pure Transformer 524 288 bytes per token, 2^37 bytes = 128 GiB at 262 144 tokens (80 GiB passed at 163 840 tokens);
// with 8 KV heads 32 GiB; hybrid with 4 attention layers 65 536 bytes per token, 16 GiB; with 8 KV heads 4 GiB; 16, 8 and 2 attention
// layers: 64, 32 and 8 GiB; SSM state 28 × 4096 × 16 × 2 = 3 670 016 bytes = 3,5 MiB (the repo writes 3.7 MB, in millions of bytes).
// Invented here: the one-number state with a = 0,5 and b = 1, its inputs 2, 0, 4 (h = 2, 1, 4,5), and the fading 0,5^(t − 1) of the first token.
// A memory or a state is a curve or a bar on a chart, a layer is a token carrying its name, a choice table is a matrix.
// Red is attention and its KV cache, blue is Mamba and its state, grey what comes in or a limit.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const bars = (titles, values, color, y) => titles.flatMap((title, n) => [{ text: [n + 1, y], label: title }, { bar: [n + 1, values[n]], width: 0.5, color, label: String(values[n]).replace('.', ',') }])
const chart = { kind: 'chart', w: 9, h: 6 }
const LAYERS = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8']
const layer = (n) => ({ at: G([-3.9, -1.3, 1.3, 3.9][n % 4], n < 4 ? -1.9 : 1.3), kind: 'token', text: n === 7 ? 'Attention' : 'Mamba', color: n === 7 ? 'red' : 'blue', label: 'couche ' + (n + 1) })
const grows = { curve: [[0, 0], [262.144, 128]], color: 'red' }
const gpu = [{ seg: [[0, 80], [262.144, 80]], dash: true, color: 'grey' }, say(8, 86, 'carte de 80 Gio', 'grey')]
const fade = (t) => 0.5 ** (t - 1)
const PICK = [['situation', 'choix'], ['moins de 16 000 tokens', 'Transformer pur'], ['64 000 tokens et plus', 'hybride'], ['tout croiser avec tout', 'Transformer pur'], ['modèle géant de pointe', 'Transformer + MoE']]
window.SCENE = {
  nodes: {
    mem: { at: G(0, 0), ...chart, x: [0, 290], y: [0, 150], ticks: { x: [100, 200], y: [50, 100] }, axes: { x: 'milliers de tokens', y: 'mémoire (Gio)' } },
    rec: { at: G(0, 0), ...chart, x: [0.4, 4], y: [0, 5.6], ticks: { y: [1, 2, 4.5] }, axes: { y: 'état h' } },
    leak: { at: G(0, 0), ...chart, x: [0, 11.8], y: [0, 1.25], ticks: { x: [1, 2, 3, 6, 11], y: [0.25, 0.5, 1] }, axes: { x: 'token lu', y: 'poids du token 1' } },
    ...Object.fromEntries(LAYERS.map((id, n) => [id, layer(n)])),
    cache: { at: G(0, 0), ...chart, x: [0.4, 4.6], y: [0, 150], ticks: { y: [50, 100] }, axes: { y: 'KV cache à 262 144 tokens (Gio)' } },
    ratio: { at: G(0, 0), ...chart, x: [0.4, 4.6], y: [0, 80], ticks: { y: [20, 40, 60] }, axes: { y: 'KV cache à 262 144 tokens (Gio)' } },
    pick: { at: G(0, -0.6), kind: 'matrix', cw: 190, rows: PICK, label: 'quand choisir un hybride (d\'après le dépôt)' },
  },
  metrics: ['Couches d\'attention', 'KV cache à 262 144 tokens', 'État des couches Mamba'],
  legend: { 'attention, KV cache': '#c4242a', 'Mamba, état': '#1d5fbf', 'entrée, limite': '#9a9a9a' },
  steps: [
    { name: 'Le cache grossit avec le contexte', text: 'Rappel : le <i>KV cache</i> garde les keys et les values de chaque token lu, dans chaque couche d\'attention. Prends un Transformer de 32 couches, 32 têtes de 128 nombres, 2 octets par nombre : 2 × 32 × 32 × 128 × 2 = 524 288 octets par token, soit 512 Kio. À 262 144 tokens : <b>128 Gio</b> (1 Gio = 1 024³ octets). Une carte graphique de 80 Gio est pleine dès 163 840 tokens, avant même d\'y loger les poids.',
      show: ['mem'],
      chart: { mem: [...gpu, grows, { dot: [163.84, 80], color: 'red' }, say(172, 68, '163 840 tokens', 'red'), { dot: [262.144, 128], color: 'red' }, say(258, 139, '128 Gio', 'red', 'end')] },
      metrics: { 'Couches d\'attention': '32 sur 32', 'KV cache à 262 144 tokens': ['128 Gio', 'bad'], 'État des couches Mamba': '–' } },
    { name: 'Un SSM : un état, une règle', text: 'Un <i>state space model</i> (SSM) lit les tokens un par un, comme un RNN, et ne garde qu\'un <b>état</b> h de taille fixe. Sa règle : h ← a × h + b × x, où x est le token qui arrive ; la sortie se lit sur h. a et b sont appris. Exemple inventé avec un seul nombre, a = 0,5 et b = 1, entrées 2, 0, 4 : h vaut 2, puis 0,5 × 2 + 0 = <b>1</b>, puis 0,5 × 1 + 4 = <b>4,5</b>.',
      show: ['rec'],
      chart: { rec: [...[2, 0, 4].flatMap((x, n) => [{ bar: [n + 0.7, x], width: 0.3, color: 'grey', label: 'x = ' + x }, { text: [n + 1, -0.42], label: 'token ' + (n + 1) }]),
        { curve: [[1.1, 2], [2.1, 1], [3.1, 4.5]], color: 'blue' }, { dot: [1.1, 2], color: 'blue', label: 'h = 2' }, { dot: [2.1, 1], color: 'blue' }, say(2.02, 0.68, 'h = 1', 'blue', 'end'), { dot: [3.1, 4.5], color: 'blue', label: 'h = 4,5' }] },
      metrics: { 'Couches d\'attention': '0', 'KV cache à 262 144 tokens': '–' } },
    { name: 'Une mémoire qui ne grossit pas', text: 'Pour le pas suivant il suffit de h et du nouveau token : les anciens tokens ne sont rangés nulle part. La mémoire d\'une couche SSM ne dépend donc pas du contexte. <i>Mamba</i>, le SSM utilisé ici, garde 16 nombres d\'état par case du vecteur : 28 couches × 4 096 cases × 16 × 2 octets = <b>3,5 Mio</b>, à 1 000 tokens comme à 262 144. Plus de 37 000 fois moins que les 128 Gio.',
      show: ['mem'],
      chart: { mem: [...gpu, grows, say(150, 112, 'Transformer : KV cache', 'red', 'end'), { seg: [[0, 0.6], [262.144, 0.6]], color: 'blue' }, say(62, 9, 'Mamba : 3,5 Mio', 'blue')] },
      metrics: { 'KV cache à 262 144 tokens': '0', 'État des couches Mamba': ['3,5 Mio', 'good'] } },
    { name: 'Le prix : l\'état oublie', text: 'Suis le token 1 dans l\'exemple : à chaque pas, ce qu\'il a laissé dans h est multiplié par 0,5. Poids 1, puis 0,5, puis 0,25 ; au token 11, 0,5 dix fois de suite : <b>0,001</b>. Mamba calcule a et b à partir du token lu (c\'est le mot <i>selective</i>) : la couche peut garder longtemps ou effacer. Mais l\'état reste de taille fixe : sur un long texte, des détails se perdent. L\'attention, elle, relit le token intact dans son cache.',
      show: ['leak'],
      chart: { leak: [{ seg: [[1, 1], [11.6, 1]], dash: true, color: 'red', label: 'attention : token intact' }, { curve: Array.from({ length: 41 }, (_, i) => [1 + i / 4, fade(1 + i / 4)]), color: 'blue' },
        { dot: [1, 1], color: 'blue' }, { dot: [2, 0.5], color: 'blue', label: '0,5' }, { dot: [3, 0.25], color: 'blue', label: '0,25' }, { dot: [11, fade(11)], color: 'blue' }, say(10.9, 0.19, '0,001', 'blue', 'end')] } },
    { name: 'Le bloc Jamba : 7 Mamba, 1 attention', text: '<i>Jamba</i> (AI21, 2024) mélange les deux. Un bloc fait 8 couches : <b>7 Mamba puis 1 attention</b>. Mamba fait le gros du travail à petit prix ; la couche d\'attention retrouve les passages exacts. Une couche sur deux remplace aussi son MLP par des experts (<i>mixture of experts</i>, MoE) : plus de poids rangés, pas plus de calcul par token.',
      show: LAYERS, badge: { l1: 'MoE', l3: 'MoE', l5: 'MoE', l7: 'MoE' },
      metrics: { 'Couches d\'attention': '1 sur 8', 'KV cache à 262 144 tokens': '–', 'État des couches Mamba': '–' } },
    { name: '32 couches : 16 Gio au lieu de 128', text: 'Quatre blocs font 32 couches : 28 Mamba, 4 attention, 16 avec MoE. Seules les 4 couches d\'attention ont un KV cache : 2 × 4 × 32 × 128 × 2 = 64 Kio par token, <b>16 Gio</b> à 262 144 tokens, 8 fois moins que le Transformer pur. Le Jamba publié y ajoute GQA, 8 têtes de K et V au lieu de 32 : <b>4 Gio</b>. Un Transformer pur en GQA 8 en est à 32 Gio. C\'est ainsi que 262 144 tokens tiennent sur une carte de 80 Gio.',
      show: ['cache'],
      chart: { cache: [{ seg: [[0.4, 80], [4.6, 80]], dash: true, color: 'grey' }, say(4.55, 86, 'carte de 80 Gio', 'grey', 'end'), ...bars(['pur', 'pur, GQA 8', 'hybride', 'Jamba'], [128, 32, 16, 4], 'red', -11)] },
      metrics: { 'Couches d\'attention': '4 sur 32', 'KV cache à 262 144 tokens': ['4 Gio', 'good'], 'État des couches Mamba': '3,5 Mio' } },
    { name: 'Pourquoi 1 pour 7', text: 'Le dosage est un réglage. Même modèle de 32 couches, 32 têtes de K et V : autant d\'attention que de Mamba, 16 couches, 64 Gio ; la qualité monte, la mémoire et la vitesse se dégradent. 1 attention pour 15 Mamba, 2 couches, 8 Gio : la mémoire est excellente, mais le modèle ne retrouve plus ce qu\'il a lu dans son contexte. AI21 a retenu le milieu : <b>1 pour 7</b>.',
      show: ['ratio'],
      chart: { ratio: [...bars(['1 pour 1', '1 pour 3', '1 pour 7', '1 pour 15'], [64, 32, 16, 8], 'red', -6), say(3, 30, 'retenu', 'ink', 'middle'), say(4, 22, 'oublie', 'ink', 'middle')] },
      metrics: { 'Couches d\'attention': '4 sur 32', 'KV cache à 262 144 tokens': '16 Gio', 'État des couches Mamba': '–' } },
    { name: 'Quand prendre un hybride', text: 'Le dépôt range les cas ainsi. Contexte court, moins de 16 000 tokens : le cache est petit, un Transformer pur suffit. À partir de 64 000 tokens, avec une seule carte : l\'hybride. Si la tâche doit croiser chaque passage avec tous les autres (raisonnement, plusieurs documents), peu de couches d\'attention ne suffisent pas. Et les plus gros modèles de pointe restent des Transformers purs avec MoE, comme DeepSeek-V3.',
      show: ['pick'], cells: { pick: { '2,*': 'on' } } },
  ],
}
}
