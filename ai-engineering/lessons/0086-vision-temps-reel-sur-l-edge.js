// The scene of the lesson: one vision model taken from the workstation to a phone that must follow a camera at 30 images per second.
// From the repo's lesson: the three levers (a smaller model, INT8, the runtime reached through ONNX), the measuring rules (warm up,
// percentiles, on the target), the rows of its model picker, « 4 times smaller » for INT8, and the percentile indices of its code
// (p50 = times[n // 2], p95 = times[int(n × 0.95)], 10 warm-up passes).
// Invented here, to be recomputed by hand: the model of 2.5 million parameters, the 30 latencies of the run (10 warm-up passes, then
// 20 measures where the repo's code takes 50), the 20 latencies after INT8, and the four weights quantised with a step of 0.01
// (a simple scheme, the largest weight on 127: the repo gives none). Recomputed: 1000 / 30 = 33.3 ms; FP32 mean 31.4, p50 30, p95 46; INT8 p50 12, p95 19.
// The picture: the workstation, the model.onnx file and the phone as themselves; the latencies as a curve (in run order) then as sorted bars;
// the weights as numbers between brackets. Blue = the measure being read, red = over the budget, green = within the budget.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const BUDGET = 1000 / 30
const WARM = [96, 71, 55, 46, 41, 38, 36, 34, 33, 32]
const RUN = [30, 28, 31, 29, 36, 27, 30, 32, 28, 31, 46, 29, 33, 27, 30, 41, 28, 31, 29, 32]
const FP32 = [...RUN].sort((a, b) => a - b)
const INT8 = [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 14, 14, 15, 17, 19]
const WEIGHTS = [0.417, -1.27, 0.052, 0.9], STEP = 0.01, INTS = WEIGHTS.map((w) => Math.round(w / STEP))
const line = { seg: [[0, BUDGET], [21, BUDGET]], dash: true, color: 'ink' }, budget = [line, { text: [0.4, BUDGET + 4.5], label: 'budget : 33,3 ms', anchor: 'start' }]
// the 20 sorted measures as bars; colour(value, index) picks each bar's colour
const bars = (list, colour) => list.map((v, n) => ({ bar: [n + 1, v], width: 0.7, color: colour(v, n) }))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const order = [...WARM, ...RUN].map((v, n) => [n + 1, v])
window.SCENE = {
  nodes: {
    laptop: { at: px(-165, 60), kind: 'laptop', size: 1.5, label: 'poste' },
    onnx: { at: px(0, 46), kind: 'token', text: 'model.onnx' },
    phone: { at: px(165, 60), kind: 'phone', size: 1.5, label: 'téléphone' },
    pick: { at: px(0, 300), kind: 'matrix', cw: 170, rows: [['paramètres', 'modèle'], ['moins de 3 M', 'MobileNetV3-Small'], ['3 à 10 M', 'EfficientNet-Lite-B0'], ['10 à 20 M', 'ConvNeXt-Tiny']], label: 'choisir selon le budget' },
    runs: { at: px(0, 345), kind: 'chart', w: 9, h: 4, x: [0, 31], y: [0, 115], ticks: { x: [1, 10, 30], y: [33, 96] }, axes: { x: 'passage n°', y: 'ms' }, label: 'latence, dans l\'ordre des passages' },
    sorted: { at: px(0, 345), kind: 'chart', w: 9, h: 4, x: [0, 21], y: [0, 56], ticks: { x: [1, 11, 20], y: [12, 30, 46] }, axes: { y: 'ms' }, label: '20 mesures, triées' },
    fp32: { at: px(0, 200), kind: 'matrix', cw: 64, rows: [WEIGHTS], label: 'FP32 : 4 octets' },
    int8: { at: px(0, 275), kind: 'matrix', cw: 64, rows: [INTS], label: 'INT8 : 1 octet' },
    back: { at: px(0, 350), kind: 'matrix', cw: 64, rows: [INTS.map((n) => Math.round(n * STEP * 100) / 100)], label: 'relus : × 0,01' },
  },
  links: [['laptop', 'phone'], ['laptop', 'onnx'], ['onnx', 'phone']],
  metrics: ['Poids du modèle', 'p50', 'p95'],
  steps: [
    { name: 'Le budget : 33 ms par image', text: 'Sur ton poste, un modèle de vision est un monstre : 100 millions de paramètres en <i>FP32</i> (un nombre à virgule sur 4 octets), soit 400 Mo. La cible est un téléphone, un appareil <i>edge</i> : il calcule sur place, sans serveur. Sa caméra sort 30 images par seconde : le modèle a 1 000 / 30 = <b>33,3 ms</b> par image, pas une de plus.',
      show: ['laptop', 'phone'], badge: { laptop: '400 Mo', phone: '33,3 ms par image' },
      metrics: { 'Poids du modèle': '400 Mo', p50: '–', p95: '–' } },
    { name: 'Levier 1 : un modèle plus petit', text: 'Premier levier : prendre une architecture faite pour l\'edge, choisie par son nombre de paramètres. Exemple inventé : un modèle de 2,5 millions de paramètres, dans la première ligne du tableau du dépôt. 2,5 M × 4 octets = <b>10 Mo</b> au lieu de 400.',
      show: ['laptop', 'phone', 'pick'], cells: { pick: { '1,*': 'on' } }, badge: { laptop: '10 Mo' },
      metrics: { 'Poids du modèle': '10 Mo' } },
    { name: 'Levier 2 : le runtime, via ONNX', text: 'Le téléphone ne fait pas tourner PyTorch. On exporte le modèle dans un fichier <i>ONNX</i>, un format d\'échange que tous les <i>runtimes</i> (les moteurs qui exécutent un modèle) savent lire : Core ML sur iPhone, TFLite sur Android, TensorRT sur une carte NVIDIA. Un export, puis le moteur de la cible.',
      show: ['laptop', 'onnx', 'phone'], cut: ['laptop>phone'], state: { onnx: 'on' }, flow: [['laptop', 'onnx', 'phone']] },
    { name: 'Mesurer : chauffer d\'abord', text: 'On mesure <b>sur le téléphone</b>, jamais sur le poste. Les premiers passages sont lents, 96 ms puis 71, le temps que les caches se remplissent : ce n\'est pas la vitesse de croisière. On jette donc 10 passages de <i>warm-up</i> (chauffe), puis on chronomètre les 20 suivants (le code du dépôt en prend 50).',
      show: ['onnx', 'phone', 'runs'], cut: ['laptop>phone'], state: { phone: 'on' }, badge: { phone: 'mesure ici' },
      chart: { runs: [{ area: [[0, 0], [0, 115], [10.5, 115], [10.5, 0]], color: 'grey' }, { curve: order, color: 'blue' }, say(3.4, 84, 'warm-up : jeté', 'ink', 'start'), say(20.5, 60, '20 mesures gardées', 'blue'), { dot: [1, 96], color: 'ink', r: 4 }] },
      metrics: { p50: '–', p95: '–' } },
    { name: 'Trier, lire p50', text: 'On trie les 20 temps du plus court au plus long. <b>p50</b> est celui du milieu, le 11<sup>e</sup> (dans le code : times[20 // 2]) : <b>30 ms</b>. La moitié des images passe plus vite. La moyenne vaut 31,4 ms. Les deux sont sous 33,3 : tout semble bon.',
      show: ['onnx', 'phone', 'sorted'], cut: ['laptop>phone'], state: { phone: 'on' },
      chart: { sorted: [...bars(FP32, (v, n) => (n === 10 ? 'blue' : 'grey')), ...budget, say(12.5, 49, 'p50 = 30', 'blue')] },
      metrics: { p50: '30 ms' } },
    { name: 'La queue : p95', text: '<b>p95</b> est le temps que 95 % des passages ne dépassent pas : times[int(20 × 0,95)] = le 20<sup>e</sup>, <b>46 ms</b>. Trois mesures dépassent le budget : 36, 41 et 46 ms. À 46 ms, l\'image suivante est déjà là : elle est perdue. La moyenne cachait cette queue ; en temps réel, c\'est elle qui décide.',
      show: ['onnx', 'phone', 'sorted'], cut: ['laptop>phone'], state: { phone: 'hot' }, badge: { phone: 'images perdues' },
      chart: { sorted: [...bars(FP32, (v) => (v > BUDGET ? 'red' : 'grey')), ...budget, say(20.4, 50, 'p95 = 46', 'red', 'end')] },
      metrics: { p95: ['46 ms', 'bad'] } },
    { name: 'Levier 3 : INT8', text: 'La <i>quantisation</i> range chaque poids sur un entier d\'un octet (<i>INT8</i>, de −127 à 127) au lieu de 4. Schéma simple, inventé ici : le plus grand poids, 1,27, prend 127, donc un pas de 0,01. 0,417 / 0,01 = 41,7, arrondi à <b>42</b>, relu 0,42 : l\'erreur est de 0,003. Le modèle passe de 10 à <b>2,5 Mo</b>, et les calculs sur des entiers vont plus vite.',
      show: ['laptop', 'fp32', 'int8', 'back'], cells: { fp32: { '0,0': 'on' }, int8: { '0,0': 'on' }, back: { '0,0': 'ok' } }, badge: { laptop: '2,5 Mo' },
      metrics: { 'Poids du modèle': ['2,5 Mo', 'good'], p50: '–', p95: '–' } },
    { name: 'Remesurer sur la cible', text: 'On ré-exporte, on chauffe, on refait 20 mesures sur le téléphone. p50 = <b>12 ms</b>, p95 = <b>19 ms</b> : toute la queue tient sous 33,3 ms. Il reste à vérifier sur des images jamais vues que la précision a peu baissé (le dépôt annonce 0,1 à 1 point de perte). Alors seulement, on livre.',
      show: ['laptop', 'onnx', 'phone', 'sorted'], cut: ['laptop>phone'], state: { phone: 'ok' }, badge: { phone: '30 images / s' },
      chart: { sorted: [...bars(INT8, () => 'green'), ...budget, say(20.4, 22, 'p95 = 19', 'green', 'end')] },
      metrics: { p50: '12 ms', p95: ['19 ms', 'good'] } },
  ],
}
}
