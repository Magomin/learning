// The scene of the lesson: what LoRA and QLoRA cost on a language model, and what alpha and merging do.
// From the repo's lesson: a 7-billion-weight model in fp16 (2 bytes a weight) is 14 GB, full fine-tuning about 56 GB
// (recomputed: weights 14 + gradients 14 + the two Adam states 28), LoRA about 18 GB, QLoRA about 6 GB with the base in 4 bits
// (recomputed: 7e9 x 0.5 byte = 3.5 GB; the 18 and the 6 are the repo's totals, activations included, not recomputed),
// a 24 GB card, the layer 4096 x 4096 = 16 777 216 against 2 x 4096 x 16 = 131 072 (0.78 %), y = Wx + (alpha / r) BAx,
// the merge W' = W + (alpha / r) BA, q_proj + v_proj as the usual target, prompt then RAG then fine-tuning.
// Invented here: 32 layers for the count 2 x 32 x 131 072 = 8 388 608 (0.12 % of 7 billion, a 16.8 MB file in fp16),
// and every number of the small W, B, A and x (W x = [5 ; 1], A x = 2, B A x = [1 ; 2], alpha / r = 2, y = [7 ; 5], W' = [[2, 1], [2, -1]]).
// The picture: memory as bars against the card's line, the layer and its two thin matrices drawn to scale, the weights as matrices.
// Grey = frozen weights of the base, red = what training adds in memory, blue = B and A (what LoRA trains), green = the card's limit and what fits.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const all = (tint, n) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`*,${c}`, tint]))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const m = (x, y, rows, cw, label, size = 1) => ({ at: px(x, y), kind: 'matrix', cw, rows, label, size })
// one memory bar: the total in red, the base's weights in grey over its foot
const bar = (x, total, base, label) => [{ bar: [x, total], color: 'red', width: 0.7, label }, { bar: [x, base], color: 'grey', width: 0.7 }]
const CARD = [{ seg: [[0.3, 24], [3.7, 24]], dash: true, color: 'green' }, say(3.68, 26.5, 'carte : 24 Go', 'green', 'end')]
const FULL = [...bar(1, 56, 14, '56 Go'), say(1, -4, 'complet')]
const LORA = [...bar(2, 18, 14, '18 Go'), say(2, -4, 'LoRA')]
const QLORA = [...bar(3, 6, 3.5, '6 Go'), say(3, -4, 'QLoRA')]
const W = [[1, 2], [0, 1]], D = [[1, -1], [2, -2]], WM = W.map((row, r) => row.map((v, c) => v + D[r][c]))
window.SCENE = {
  nodes: {
    mem: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0.3, 3.7], y: [0, 64], ticks: { y: [14, 56] }, axes: { y: 'mémoire (Go)' } },
    shape: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [-300, 7300], y: [-400, 5495] },
    mods: m(0, 330, [['q_proj', 'B et A'], ['k_proj', 'gelée'], ['v_proj', 'B et A'], ['o_proj', 'gelée']], 96, 'une couche d\'attention'),
    w: m(-135, 130, W, 40, 'W gelée'), x: m(-50, 130, [[3], [1]], 40, 'x'), wx: m(35, 130, [[5], [1]], 44, 'W × x'),
    b: m(-135, 300, [[0.5], [1]], 44, 'B'), a: m(-50, 300, [[1, -1]], 36, 'A'), bax: m(35, 300, [[2], [4]], 44, '2 × B × A × x'),
    y: m(140, 215, [[7], [5]], 44, 'sortie y'),
    w2: m(-110, 130, W, 40, 'W gelée'), d2: m(60, 130, D, 40, '2 × B × A'),
    wm: m(-110, 300, WM, 40, 'W fusionnée'), x2: m(0, 300, [[3], [1]], 40, 'x'), y2: m(110, 300, [[7], [5]], 44, 'sortie y'),
    prompt: { at: px(-130, 250), kind: 'token', text: 'prompt', size: 1.5 },
    rag: { at: px(0, 250), kind: 'database', color: 'yellow', size: 1.1, label: 'RAG' },
    lora: { at: px(130, 250), kind: 'neuron', color: 'blue', size: 1.5, label: 'LoRA' },
  },
  links: [['wx', 'y'], ['bax', 'y'], ['w2', 'wm'], ['d2', 'wm'], ['prompt', 'rag'], ['rag', 'lora']],
  metrics: ['Poids entraînés', 'Mémoire', 'Sur une carte de 24 Go'],
  steps: [
    { name: 'Le fine-tuning complet déborde', text: 'Tu veux qu\'un <i>LLM</i> de 7 milliards de poids réponde dans le ton de ta boîte : il faut le réentraîner sur tes exemples, c\'est le <i>fine-tuning</i>. En <i>fp16</i> (2 octets par poids), les poids pèsent 7 × 2 = <b>14 Go</b>. Mais entraîner garde aussi, pour chaque poids, son gradient (14 Go) et les deux mémoires de l\'optimizer Adam (28 Go). Total : <b>56 Go</b>. Une carte graphique grand public en a 24.',
      show: ['mem'], chart: { mem: [...bar(1, 56, 14, '56 Go'), { seg: [[0.65, 28], [1.35, 28]], color: 'ink' }, say(1, 40, 'Adam 28'), say(1, 19, 'gradients 14'), say(1, 5, 'poids 14'), say(1, -4, 'complet'), ...CARD] },
      metrics: { 'Poids entraînés': '7 milliards', 'Mémoire': ['56 Go', 'bad'], 'Sur une carte de 24 Go': ['non', 'bad'] } },
    { name: 'LoRA, à l\'échelle', text: 'Rappel de la <a href="0168-controlnet-et-lora-partir-de-zero.html">leçon sur LoRA</a> : on gèle la matrice de poids W et on entraîne deux matrices minces, B et A, dont le produit s\'ajoute à W. Sur une couche d\'attention de 4096 × 4096, W compte <b>16 777 216</b> poids. Au <i>rank</i> r = 16, B (4096 × 16) et A (16 × 4096) en comptent 2 × 4096 × 16 = <b>131 072</b> : 0,78 %. Dessinées à l\'échelle, ce sont deux traits à côté d\'un carré.',
      show: ['shape'], chart: { shape: [{ area: [[0, 0], [4096, 0], [4096, 4096], [0, 4096]], color: 'ink' }, say(2048, 2300, 'W gelée'), say(2048, 1800, '4096 × 4096'),
        { seg: [[4500, 0], [4500, 4096]], color: 'blue' }, say(4700, 2048, 'B : 4096 × 16', 'blue', 'start'), { seg: [[0, 4500], [4096, 4500]], color: 'blue' }, say(2048, 4850, 'A : 16 × 4096', 'blue')] },
      metrics: { 'Poids entraînés': ['131 072 (0,78 %)', 'good'], 'Mémoire': '–', 'Sur une carte de 24 Go': '–' } },
    { name: 'Où brancher B et A', text: 'Un transformer a des dizaines de matrices par couche. On ne pose B et A que sur quelques-unes, les <i>target modules</i>. Le réglage courant du dépôt : <b>q_proj</b> et <b>v_proj</b>, les matrices de l\'attention qui fabriquent la question (<i>query</i>) et le contenu transmis (<i>value</i>). Exemple inventé, 32 couches : 2 × 32 × 131 072 = <b>8 388 608</b> poids entraînés, soit 0,12 % des 7 milliards. Tout le reste est gelé.',
      show: ['mods'], cells: { mods: { '0,*': 'on', '2,*': 'on' } }, badge: { mods: '× 32 couches' },
      metrics: { 'Poids entraînés': ['8 388 608 (0,12 %)', 'good'] } },
    { name: 'alpha / r : le volume', text: 'Ce que LoRA ajoute est multiplié par <b>alpha / r</b> : sortie y = W × x + (alpha / r) × B × A × x. Exemple inventé, r = 1 et alpha = 2, donc × 2. Chemin gelé : W × x = [1×3 + 2×1 ; 0×3 + 1×1] = <b>[5 ; 1]</b>. Chemin LoRA : A × x = 1×3 − 1×1 = 2, puis B × 2 = [1 ; 2], puis × 2 = <b>[2 ; 4]</b>. Somme : y = <b>[7 ; 5]</b>. Avec alpha = 1, on aurait [6 ; 3] : alpha règle la force de l\'ajout sans toucher à B ni à A.',
      show: ['w', 'x', 'wx', 'b', 'a', 'bax', 'y'], cells: { b: all('on', 1), a: all('on', 2), bax: all('on', 1), y: all('ok', 1) },
      metrics: { 'Poids entraînés': 'B et A : 4 nombres' } },
    { name: 'Fusionner : une seule matrice', text: 'Une fois l\'entraînement fini, on peut <b>fusionner</b> (<i>merge</i>) : W fusionnée = W + (alpha / r) × B × A. Ici 2 × B × A = [[1 ; −1] ; [2 ; −2]], donc W fusionnée = <b>[[2 ; 1] ; [2 ; −1]]</b>. Vérifie : 2×3 + 1×1 = 7 et 2×3 − 1×1 = 5, la même sortie <b>[7 ; 5]</b>, en une seule multiplication. Le modèle fusionné a la taille de la base et ne coûte rien de plus à l\'usage.',
      show: ['w2', 'd2', 'wm', 'x2', 'y2'], cells: { d2: all('on', 2), wm: all('ok', 2), y2: all('ok', 1) },
      metrics: { 'Poids entraînés': '–' } },
    { name: 'La mémoire avec LoRA', text: 'La base gelée n\'a plus besoin ni de gradients ni d\'Adam : il reste ses 14 Go de poids. Les 8 388 608 poids de B et A pèsent 17 Mo en fp16, 67 Mo avec leur gradient et leurs deux mémoires Adam : invisible sur le dessin. Avec les calculs intermédiaires (les <i>activations</i>), le dépôt annonce environ <b>18 Go</b> au lieu de 56. Ça tient sur la carte de 24 Go.',
      show: ['mem'], chart: { mem: [...FULL, ...LORA, ...CARD] },
      metrics: { 'Poids entraînés': '8 388 608 (0,12 %)', 'Mémoire': '18 Go', 'Sur une carte de 24 Go': ['oui', 'good'] } },
    { name: 'QLoRA : la base sur 4 bits', text: '<i>QLoRA</i> ajoute une idée : la base gelée ne sert qu\'à calculer, on peut donc la ranger en <b>4 bits</b> par poids (la <a href="0198-quantization-des-poids-sur-4-bits.html">quantization</a>), soit un demi-octet : 7 × 0,5 = <b>3,5 Go</b> au lieu de 14. B et A, eux, restent en fp16 et s\'entraînent par-dessus. Total annoncé par le dépôt : environ <b>6 Go</b>. Un modèle de 7 milliards de poids s\'entraîne sur une carte de joueur.',
      show: ['mem'], chart: { mem: [...FULL, ...LORA, ...QLORA, ...CARD] },
      metrics: { 'Mémoire': ['6 Go', 'good'], 'Sur une carte de 24 Go': ['oui, large', 'good'] } },
    { name: 'Le fine-tuning en dernier', text: 'Même à ce prix, le fine-tuning est le <b>troisième</b> essai. D\'abord un meilleur <i>prompt</i> : quelques minutes, zéro entraînement. Ensuite, si le modèle doit connaître tes documents, le <i>RAG</i> (aller chercher le bon passage et le coller dans le prompt) : des données qui changent se mettent à jour sans réentraîner. LoRA vient quand il faut un style, un format ou un raisonnement que le prompt n\'obtient pas.',
      show: ['prompt', 'rag', 'lora'], badge: { prompt: '1 · minutes', rag: '2 · documents', lora: '3 · style' }, state: { lora: 'on' },
      metrics: { 'Poids entraînés': '–', 'Mémoire': '–', 'Sur une carte de 24 Go': '–' } },
  ],
}
}
