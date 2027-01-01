// The scene of the lesson: one clip followed through Whisper, then a long clip cut in windows, then LoRA.
// From the repo's lesson: the 30 s window, 80 mel bands, one column every 10 ms (3000 columns), the stride-2 convolution (1500 positions),
// the prompt tokens <|startoftranscript|> <|fr|> <|transcribe|> <|notimestamps|> and <|translate|>, <|endoftext|>, the 51 865-token vocabulary,
// 32 layers and 1280 dimensions for Large-v3, the LoRA rank 16, « about 3 M trainable out of 809 M » for Turbo.
// From its code/main.py: windows of 30 s that advance by 25 s (5 s shared).
// Invented here: the 12 s clip « Bonjour à tous », its waveform (a schematic drawing, not a recording), one token per word, the 80 s clip.
// Computed here: 30 × 100 = 3000, 3000 / 2 = 1500, 12 × 100 = 1200, 18 / 30 = 60 %, the windows 0–30, 25–55, 50–80,
// 1280 × 1280 = 1 638 400, 2 × 1280 × 16 = 40 960 (2,5 %).
// The sound is a curve, the spectrogram a matrix of tinted cells (one drawn cell = 300 real columns), a token a token, the encoder and the decoder servers
// (as the model of lesson 0008), the windows bars on a time axis, the weight matrices rectangles drawn to scale.
// Blue is what goes in (the real sound, the prompt), grey what is filled or frozen, green what Whisper writes, red what you change, yellow what two windows share.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
// three bursts of speech, one per word: where each starts and ends, in seconds
const WORDS = [[0.8, 4.2], [5.2, 6.4], [7.6, 11.4]]
const env = (t) => Math.max(0, ...WORDS.map(([a, b]) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0)))
const speech = { curve: Array.from({ length: 481 }, (_, i) => [i / 40, 1.2 + 0.95 * env(i / 40) * Math.sin(2 * Math.PI * 2.6 * i / 40) * (0.7 + 0.3 * Math.sin(17 * i / 40))]), color: 'blue' }
const said = [{ text: [2.5, 2.25], label: 'Bonjour', color: 'blue' }, { text: [5.8, 2.25], label: 'à', color: 'blue' }, { text: [9.5, 2.25], label: 'tous', color: 'blue' }]
const pad = [{ area: [[12, 0], [30, 0], [30, 2.4], [12, 2.4]], color: 'grey' }, { seg: [[12, 1.2], [30, 1.2]], color: 'grey' }, { seg: [[12, 0], [12, 2.4]], dash: true, color: 'grey' }, { text: [21, 1.75], label: '18 s de zéros', color: 'grey' }]
const sound = [speech, ...pad]
const blank = (cols) => [0, 1, 2, 3].map(() => Array(cols).fill(''))
const tint = (cols) => Object.fromEntries(Array.from({ length: cols }, (_, c) => [`*,${c}`, 'on']))
const bar = (a, b, y, color = 'blue') => ({ area: [[a, y], [b, y], [b, y + 0.5], [a, y + 0.5]], color })
const edge = (a, b, y) => [{ seg: [[a, y], [b, y]], color: 'blue' }, { seg: [[a, y + 0.5], [b, y + 0.5]], color: 'blue' }, { seg: [[a, y], [a, y + 0.5]], color: 'blue' }, { seg: [[b, y], [b, y + 0.5]], color: 'blue' }]
const rect = (x0, y0, x1, y1, color) => [{ area: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], color }, { seg: [[x0, y0], [x1, y0]], color }, { seg: [[x1, y0], [x1, y1]], color }, { seg: [[x1, y1], [x0, y1]], color }, { seg: [[x0, y1], [x0, y0]], color }]
const PROMPT = ['p0', 'p1', 'p2', 'p3'], OUT = ['o0', 'o1', 'o2', 'o3'], ENGLISH = ['e0', 'e1', 'e2']
const PIPE = ['wave', 'mel', 'enc'], WRITE = ['enc2', 'dec']
window.SCENE = {
  nodes: {
    wave: { at: G(0, 3), kind: 'chart', w: 9, h: 3, x: [0, 30], y: [0, 2.4], ticks: { x: [0, 12, 30] }, axes: { x: 'secondes' } },
    mel: { at: G(-1.7, 7.3), kind: 'matrix', cw: 25, rows: blank(10), label: 'spectrogramme log-mel' },
    enc: { at: G(4, 6.8), kind: 'server', label: 'Encodeur' },
    enc2: { at: G(-3, 2.6), kind: 'server', label: 'Encodeur' },
    dec: { at: G(3, 2.6), kind: 'server', label: 'Décodeur' },
    p0: { at: G(-2.5, 5.5), kind: 'token', text: '<|startoftranscript|>' },
    p1: { at: G(0.97, 5.5), kind: 'token', text: '<|fr|>' },
    p2: { at: G(-3.17, 6.45), kind: 'token', text: '<|transcribe|>' },
    t2: { at: G(-3.17, 6.45), kind: 'token', text: '<|translate|>' },
    p3: { at: G(0.59, 6.45), kind: 'token', text: '<|notimestamps|>' },
    o0: { at: G(-3.14, 8.4), kind: 'token', text: 'Bonjour' },
    o1: { at: G(-1.39, 8.4), kind: 'token', text: 'à' },
    o2: { at: G(0.07, 8.4), kind: 'token', text: 'tous' },
    o3: { at: G(2.58, 8.4), kind: 'token', text: '<|endoftext|>' },
    e0: { at: G(-2.44, 8.4), kind: 'token', text: 'Hello' },
    e1: { at: G(-0.32, 8.4), kind: 'token', text: 'everyone' },
    e2: { at: G(2.58, 8.4), kind: 'token', text: '<|endoftext|>' },
    cut: { at: G(0, 6.8), kind: 'chart', w: 9, h: 4, x: [0, 80], y: [0, 4], ticks: { x: [0, 25, 30, 50, 55, 80] }, axes: { x: 'secondes' }, label: 'un clip de 80 s' },
    lora: { at: G(0, 6.8), kind: 'chart', w: 8.86, h: 4, x: [0, 3100], y: [0, 1400], label: 'une matrice d\'attention et son LoRA, à l\'échelle' },
  },
  links: [['mel', 'enc'], ['enc2', 'dec', false, '1500 vecteurs'], ['p1', 'dec'], ['dec', 'o3'], ['dec', 'e2']],
  metrics: ['Son réel', 'Colonnes', 'Fenêtres'],
  legend: { 'ce qui entre': '#1d5fbf', 'ce que Whisper écrit': '#2e7d32', 'ce que tu changes': '#c4242a' },
  steps: [
    { name: 'Un clip de 12 secondes', text: 'Whisper (OpenAI, 2022) fait de la reconnaissance de parole : du son entre, du texte sort. Il a été entraîné sur 680 000 heures de son accompagné de son texte, dans 99 langues. Exemple inventé pour toute la scène : un clip de <b>12 secondes</b> où quelqu\'un dit « Bonjour à tous ».',
      show: ['wave'], chart: { wave: [speech, ...said] },
      metrics: { 'Son réel': '12 s', Colonnes: '–', Fenêtres: '1' } },
    { name: 'Toujours 30 secondes', text: 'Whisper ne prend qu\'une fenêtre de <b>30 secondes</b>, ni plus ni moins. Un clip plus court est complété par des zéros (<i>padding</i>, du remplissage) : ici 12 s de voix et 18 s de rien, soit 60 % de la fenêtre. Attention : dans ce silence, Whisper peut inventer une phrase jamais dite, parce qu\'il a appris sur des sous-titres.',
      show: ['wave'], chart: { wave: sound }, badge: { wave: '12 s de voix + 18 s de zéros = 30 s' },
      metrics: { 'Son réel': '12 s sur 30' } },
    { name: '80 bandes, 3000 colonnes', text: 'Le son devient un <i>spectrogramme log-mel</i> : un tableau où chaque colonne dit, pour un instant, combien d\'énergie il y a dans 80 bandes de fréquence. Une colonne toutes les 10 ms, donc 100 par seconde : 30 × 100 = <b>3000 colonnes</b>. Chaque case dessinée ici en vaut 300 ; les 1200 premières colonnes portent la voix, les 1800 autres sont vides.',
      show: ['wave', 'mel'], chart: { wave: sound }, cells: { mel: tint(4) }, badge: { mel: '80 × 3000' },
      metrics: { Colonnes: '3000' } },
    { name: 'L\'encodeur : 1500 positions', text: 'L\'<i>encoder</i> commence par une convolution qui avance de deux colonnes à la fois : 3000 colonnes deviennent <b>1500 positions</b>, une toutes les 20 ms. Puis des blocs de <i>transformer</i> (32 dans le modèle Large-v3), où chaque position regarde toutes les autres. Il en sort 1500 vecteurs, quel que soit le clip.',
      show: PIPE, chart: { wave: sound }, rows: { mel: blank(5) }, cells: { mel: tint(2) }, state: { enc: 'on' }, badge: { mel: '3000 → 1500', enc: '1500 vecteurs' },
      metrics: { Colonnes: '1500 positions' } },
    { name: 'Le prompt : quatre tokens', text: 'Le <i>decoder</i> écrit le texte token après token, en regardant les 1500 vecteurs de l\'encodeur. Mais ses premiers tokens, c\'est toi qui les imposes : le <i>prompt</i> (en bleu). Début de transcription, puis <b>&lt;|fr|&gt;</b> (la langue parlée dans le son), <b>&lt;|transcribe|&gt;</b> (la tâche), et &lt;|notimestamps|&gt; (pas de repères de temps, plus rapide).',
      show: [...WRITE, ...PROMPT], cut: ['dec>o3', 'dec>e2'], state: { p0: 'on', p1: 'on', p2: 'on', p3: 'on' } },
    { name: 'Le décodeur écrit la suite', text: 'Après le prompt, le décodeur continue seul : à chaque pas il choisit un token parmi les 51 865 de son vocabulaire. Ici « Bonjour », « à », « tous » (un token par mot, pour simplifier), puis <b>&lt;|endoftext|&gt;</b>, le token qui veut dire « j\'ai fini ».',
      show: [...WRITE, ...PROMPT, ...OUT], cut: ['dec>e2'],
      state: { p0: 'on', p1: 'on', p2: 'on', p3: 'on', o0: 'ok', o1: 'ok', o2: 'ok', o3: 'ok', dec: 'ok' }, badge: { o0: 'écrit par Whisper' } },
    { name: 'Un token change la tâche', text: 'Même son, mêmes poids. Remplace seulement &lt;|transcribe|&gt; par <b>&lt;|translate|&gt;</b> : Whisper écrit la traduction en anglais. Le token de langue, lui, nomme toujours la langue du son, ici &lt;|fr|&gt; ; si tu l\'enlèves, Whisper commence par deviner la langue. Un seul modèle, plusieurs tâches, choisies par le prompt.',
      show: [...WRITE, 'p0', 'p1', 't2', 'p3', ...ENGLISH], cut: ['dec>o3'],
      state: { p0: 'on', p1: 'on', t2: 'hot', p3: 'on', e0: 'ok', e1: 'ok', e2: 'ok' } },
    { name: '80 secondes : trois fenêtres', text: 'Un clip plus long que 30 s est découpé. Le code du dépôt fait avancer la fenêtre de <b>25 s</b> : deux fenêtres voisines partagent donc 5 s, et un mot coupé au bord de l\'une est entier dans la suivante. Pour 80 s : 0–30, 25–55, 50–80, soit trois passages dans Whisper.',
      show: ['cut'],
      chart: { cut: [{ area: [[25, 0], [30, 0], [30, 4], [25, 4]], color: 'yellow' }, { area: [[50, 0], [55, 0], [55, 4], [50, 4]], color: 'yellow' },
        bar(0, 30, 3), ...edge(0, 30, 3), bar(25, 55, 1.9), ...edge(25, 55, 1.9), bar(50, 80, 0.8), ...edge(50, 80, 0.8),
        { text: [32, 3.25], label: '1 : 0–30 s', color: 'blue', anchor: 'start' }, { text: [57, 2.15], label: '2 : 25–55 s', color: 'blue', anchor: 'start' }, { text: [48, 1.05], label: '3 : 50–80 s', color: 'blue', anchor: 'end' },
        { text: [27.5, 0.35], label: '5 s', color: 'yellow' }, { text: [52.5, 3.5], label: '5 s', color: 'yellow' }] },
      metrics: { 'Son réel': '80 s', Colonnes: '–', Fenêtres: '3' } },
    { name: 'Fine-tuning : LoRA', text: 'Whisper bute sur ton jargon ou ton accent ? Le <i>fine-tuning</i> reprend l\'entraînement sur tes propres sons transcrits. <i>LoRA</i> évite de toucher aux grosses matrices : une matrice 1280 × 1280 (1 638 400 poids) reste gelée, et on apprend à côté deux matrices fines, 1280 × 16 et 16 × 1280, dont le produit s\'ajoute à elle. Soit <b>40 960 poids, 2,5 %</b>.',
      show: ['lora'],
      chart: { lora: [...rect(0, 0, 1280, 1280, 'grey'), { text: [640, 760], label: 'W gelée', color: 'grey' }, { text: [640, 520], label: '1 638 400 poids', color: 'grey' },
        { text: [1390, 640], label: '+' }, ...rect(1500, 0, 1516, 1280, 'red'), { text: [1570, 640], label: 'B : 1280 × 16', color: 'red', anchor: 'start' },
        ...rect(1700, 1264, 2980, 1280, 'red'), { text: [2340, 1120], label: 'A : 16 × 1280', color: 'red' },
        { text: [3050, 200], label: '40 960 poids : 2,5 %', color: 'red', anchor: 'end' }] },
      metrics: { 'Son réel': '–', Fenêtres: '–' } },
  ],
}
}
