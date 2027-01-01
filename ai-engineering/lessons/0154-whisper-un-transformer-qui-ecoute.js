// The scene of the lesson: Whisper read as a transformer, by counting the length of the sequence at each stage, then how the decoder listens and tells the time.
// From the repo's lesson and its code/main.py: sound at 16 kHz, frames of 400 samples (25 ms) every 160 samples (10 ms), a 5 s signal = 80 000 samples = 498 frames
// (its frame_signal: one frame per start that leaves room for a whole frame), padded to 3000 frames of 80 mel values, a convolutional stem that halves 3000 to 1500,
// hidden states of 1500 × 1280 for Large, 32 layers for Large-v3, the prompt tokens, a timestamp every 0,02 s, Large-v3-turbo = the same encoder with a decoder of 4 layers
// instead of 32, « 8× faster decoding », 1550 M and 809 M weights.
// Invented here: the sentence « Allume la lumière » said from 0,80 s to 1,80 s, its waveform (a schematic drawing, not a recording), one token per word,
// the attention weights of the token « lumière » (a bump drawn around positions 65 to 90, not a measure), the 20 tokens of the last step.
// Computed here: (80 000 − 400) / 160 = 497,5 → 497 + 1 = 498; 80 × 3000 = 240 000; 0,02 s × 16 000 = 320 samples; 1500² = 2 250 000 and 197² = 38 809 (58 times less);
// 0,80 / 0,02 = 40 and 1,80 / 0,02 = 90; 20 × 32 = 640 and 20 × 4 = 80 (8 times less).
// The picture: the sound is a curve, the frames bars on a time axis, the spectrogram a matrix of tinted cells (one drawn column = 250 real ones),
// a position of the encoder and a word are tokens, the pairs and the layer passes are bars, the attention of a token a hill over the positions.
// Blue = the real sound, grey = what is filled in or serves as a yardstick, green = what the decoder writes and looks at, red = the time marks.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
// three bursts of speech, one per word: where each starts and ends, in seconds
const WORDS = [[0.8, 1.1], [1.15, 1.25], [1.3, 1.8]]
const env = (t) => Math.max(0, ...WORDS.map(([a, b]) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0)))
const speech = { curve: Array.from({ length: 1001 }, (_, i) => [i / 200, 1.2 + 0.95 * env(i / 200) * Math.sin(2 * Math.PI * 14 * i / 200) * (0.7 + 0.3 * Math.sin(61 * i / 200))]), color: 'blue' }
const rect = (a, b, y, h, color) => [{ area: [[a, y], [b, y], [b, y + h], [a, y + h]], color }, { seg: [[a, y], [b, y]], color }, { seg: [[a, y + h], [b, y + h]], color }, { seg: [[a, y], [a, y + h]], color }, { seg: [[b, y], [b, y + h]], color }]
const frame = (n) => [...rect(10 * n, 10 * n + 25, 4.2 - 0.9 * n, 0.6, 'blue'), { text: [10 * n + 27, 4.42 - 0.9 * n], label: `frame ${n + 1}`, color: 'blue', anchor: 'start' }]
// real: how many columns carry sound; the others are the zeros of the padding
const blank = (cols, real) => [0, 1, 2, 3].map(() => Array.from({ length: cols }, (_, c) => (c < real ? '' : '0')))
const tint = (cols) => Object.fromEntries(Array.from({ length: cols }, (_, c) => [`*,${c}`, 'on']))
const hill = (x) => 0.05 * Math.exp(-((x - 77) ** 2) / (2 * 9 ** 2))
const HILL = Array.from({ length: 81 }, (_, i) => [37 + i, hill(37 + i)])
const SAID = ['w0', 'w1', 'w2']
window.SCENE = {
  nodes: {
    wave: { at: px(10, 290), kind: 'chart', w: 7.4, h: 3.4, x: [0, 5], y: [0, 2.4], ticks: { x: [0.8, 1.8, 5] }, axes: { x: 'secondes' }, label: '5 s de son : 80 000 nombres', draw: [speech] },
    frames: { at: px(10, 320), kind: 'chart', w: 7.4, h: 4.8, x: [0, 75], y: [0, 5], ticks: { x: [10, 25, 35, 45, 55] }, axes: { x: 'millisecondes' }, label: 'les quatre premières frames' },
    mel: { at: px(10, 250), kind: 'matrix', cw: 24, rows: blank(12, 2), label: 'spectrogramme log-mel' },
    t1: { at: px(-122, 330), kind: 'token', text: 'pos. 1' },
    t2: { at: px(-38, 330), kind: 'token', text: 'pos. 2' },
    t3: { at: px(30, 330), kind: 'token', text: '…' },
    t4: { at: px(110, 330), kind: 'token', text: 'pos. 1500' },
    pairs: { at: px(10, 320), kind: 'chart', w: 6.4, h: 4.6, x: [0.4, 2.6], y: [0, 2.6], axes: { y: 'millions de paires' }, label: 'paires comparées par couche' },
    listen: { at: px(10, 330), kind: 'chart', w: 7.4, h: 3.4, x: [0, 250], y: [0, 0.06], ticks: { x: [65, 90, 250] }, axes: { x: 'positions de l\'encodeur' }, label: 'où regarde le token « lumière »' },
    clock: { at: px(10, 230), kind: 'chart', w: 7.4, h: 3, x: [0.5, 2.1], y: [0, 2.4], ticks: { x: [0.8, 1.8] }, draw: [speech] },
    s0: { at: px(-105, 300), kind: 'token', text: '<|0.80|>' },
    w0: { at: px(0, 300), kind: 'token', text: 'Allume' },
    w1: { at: px(78, 300), kind: 'token', text: 'la' },
    w2: { at: px(-60, 345), kind: 'token', text: 'lumière' },
    s1: { at: px(45, 345), kind: 'token', text: '<|1.80|>' },
    turbo: { at: px(10, 320), kind: 'chart', w: 7, h: 4.6, x: [0.4, 2.6], y: [0, 740], label: '20 tokens à écrire : passages de couche' },
  },
  metrics: ['Séquence', 'Calcul', 'Résultat'],
  legend: { 'le son réel': '#1d5fbf', 'ce que le décodeur écrit': '#2e7d32', 'les repères de temps': '#c4242a' },
  steps: [
    { name: 'Le son : 80 000 nombres', text: 'Whisper change du son en texte. Un micro mesure la pression de l\'air 16 000 fois par seconde : chaque mesure est un <i>sample</i> (échantillon), un nombre. Exemple inventé : un clip de 5 secondes où quelqu\'un dit « Allume la lumière » entre 0,80 s et 1,80 s. Cela fait 5 × 16 000 = <b>80 000 nombres</b> : une séquence bien trop longue pour un transformer, qui compare chaque élément à tous les autres.',
      show: ['wave'], at: { wave: px(10, 260) },
      metrics: { 'Séquence': '80 000 samples', Calcul: '5 × 16 000', 'Résultat': '80 000' } },
    { name: 'Découper en frames', text: 'On regroupe donc les samples en <i>frames</i> (tranches) de 400 samples, soit 25 ms, et on avance de 160 samples, soit 10 ms : deux frames voisines se recouvrent de 15 ms. Une frame démarre tant qu\'elle tient en entier dans le son : (80 000 − 400) / 160 = 497,5, donc 497 pas après la première, soit <b>498 frames</b> dans le code du dépôt.',
      show: ['frames'], chart: { frames: [...[0, 1, 2, 3].flatMap(frame), { arrow: [[0, 0.5], [10, 0.5]], color: 'grey', label: 'on avance de 10 ms' }] },
      metrics: { 'Séquence': '498 frames', Calcul: '497 + 1', 'Résultat': '÷ 160 environ' } },
    { name: 'Le spectrogramme : une image du son', text: 'Chaque frame est résumée par 80 nombres : l\'énergie du son dans 80 bandes de fréquence, du grave à l\'aigu (le <i>log-mel</i>). Whisper veut toujours 30 s, soit 3000 frames : les 498 vraies (en bleu) sont complétées par des zéros. On obtient un tableau de 80 × 3000 = <b>240 000 nombres</b>, le <i>spectrogramme</i> : une image, avec le temps en largeur et la fréquence en hauteur. Une colonne dessinée ici en vaut 250.',
      show: ['mel'], cells: { mel: tint(2) }, badge: { mel: '498 vraies sur 3000' },
      metrics: { 'Séquence': '3000 frames', Calcul: '80 × 3000', 'Résultat': '240 000 nombres' } },
    { name: 'Des colonnes aux tokens', text: 'Un ViT découpe son image en patches ; Whisper découpe la sienne dans le temps. Deux convolutions (de petits filtres glissés le long du temps) lisent les colonnes voisines et rendent deux fois moins de positions : 3000 → <b>1500</b>. Chaque position devient un vecteur de 1280 nombres dans le grand modèle : un token. Elle couvre 20 ms de son, soit 320 samples.',
      show: ['mel', 't1', 't2', 't3', 't4'], rows: { mel: blank(6, 1) }, cells: { mel: tint(1) }, badge: { mel: '3000 → 1500' }, state: { t1: 'on' },
      metrics: { 'Séquence': '1500 positions', Calcul: '3000 / 2', 'Résultat': '20 ms par position' } },
    { name: 'L\'encodeur : un transformer ordinaire', text: 'Ces 1500 tokens reçoivent leur position, calculée par des sinus et des cosinus, puis traversent l\'<i>encoder</i> : 32 blocs de transformer dans Large-v3, les mêmes que pour du texte. Dans chaque bloc, chaque position se compare à toutes : 1500² = <b>2 250 000 paires</b>, 58 fois plus que les 38 809 d\'un ViT-Base et ses 197 tokens. L\'encodeur ne passe qu\'une fois par fenêtre de 30 s.',
      show: ['pairs'], chart: { pairs: [{ bar: [1, 0.038809], color: 'grey', label: '38 809' }, { text: [1, -0.22], label: 'ViT : 197²' }, { bar: [2, 2.25], color: 'blue', label: '2 250 000' }, { text: [2, -0.22], label: 'Whisper : 1500²' }] },
      metrics: { 'Séquence': '1500 positions', Calcul: '1500 × 1500', 'Résultat': '2 250 000 paires' } },
    { name: 'Le décodeur écoute', text: 'Le <i>decoder</i> écrit le texte token après token. Chacun de ses blocs fait deux attentions : une sur le texte déjà écrit, puis une sur les 1500 vecteurs de l\'encodeur, la <i>cross-attention</i>. C\'est là qu\'il écoute. Dessin inventé : pour écrire « lumière », presque tout son poids va aux positions 65 à 90, là où ce mot est prononcé (1,30 s à 1,80 s).',
      show: ['listen', ...SAID], at: { w0: px(-70, 170), w1: px(8, 170), w2: px(88, 170) }, state: { w0: 'ok', w1: 'ok', w2: 'ok' }, badge: { w2: 'en cours' },
      chart: { listen: [{ area: [...HILL, [117, 0], [37, 0]], color: 'green' }, { curve: HILL, color: 'green' }, { text: [170, 0.03], label: 'ailleurs : presque rien', color: 'grey' }] },
      metrics: { 'Séquence': '3 tokens écrits', Calcul: '1,30 s / 0,02 s', 'Résultat': 'position 65' } },
    { name: 'Dire l\'heure avec des tokens', text: 'Le vocabulaire du décodeur contient aussi des tokens de temps, de 0,02 s en 0,02 s : un par position de l\'encodeur. Si le prompt ne contient pas &lt;|notimestamps|&gt;, il en écrit autour du texte (en rouge). Ici la phrase commence à 0,80 s, position 0,80 / 0,02 = <b>40</b>, et finit à 1,80 s, position <b>90</b>. Whisper ne peut donc pas dater plus fin que 20 ms.',
      show: ['clock', 's0', ...SAID, 's1'], state: { s0: 'hot', s1: 'hot', w0: 'ok', w1: 'ok', w2: 'ok' },
      chart: { clock: [{ seg: [[0.8, 0], [0.8, 2.4]], color: 'red' }, { text: [0.83, 2.2], label: '0,80 s : position 40', color: 'red', anchor: 'start' }, { seg: [[1.8, 0], [1.8, 2.4]], color: 'red' }, { text: [1.83, 2.2], label: 'position 90', color: 'red', anchor: 'start' }] },
      metrics: { 'Séquence': '5 tokens', Calcul: '1,80 / 0,02', 'Résultat': 'position 90' } },
    { name: 'Turbo : raccourcir le décodeur', text: 'L\'encodeur passe une fois ; le décodeur repasse par tous ses blocs à chaque token écrit. Pour 20 tokens, avec les 32 blocs de Large-v3 : 20 × 32 = <b>640 passages</b>. Large-v3-turbo garde le même encodeur et ne laisse que 4 blocs au décodeur : 20 × 4 = <b>80</b>, huit fois moins. Le dépôt annonce ce « 8× » pour moins d\'un point d\'erreur en plus, et 809 millions de poids au lieu de 1550.',
      show: ['turbo'], chart: { turbo: [{ bar: [1, 640], color: 'green', label: '640' }, { text: [1, -62], label: 'v3 : 32 blocs' }, { bar: [2, 80], color: 'green', label: '80' }, { text: [2, -62], label: 'Turbo : 4 blocs' }] },
      metrics: { 'Séquence': '20 tokens', Calcul: '20 × 32 puis 20 × 4', 'Résultat': ['8 fois moins', 'good'] } },
  ],
}
}
