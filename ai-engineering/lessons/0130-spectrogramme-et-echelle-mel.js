// The scene of the lesson: the repo's ladder waveform → frames → one DFT per frame → spectrogram → mel filterbank → log-mel, on one small sound.
// Invented example, recomputed here with the repo's formulas: 24 samples of a 1000 Hz sine then 24 of a 3000 Hz sine, sr = 8000 Hz (48 samples, 6 ms).
// frame_len = 16, hop = 8: 1 + (48 − 16) // 8 = 5 frames. Bin k = k × 8000 / 16 = k × 500 Hz. DFT lengths per frame, bins 0…8, computed WITHOUT a window
// so the numbers stay round: frames 0, 1 = 8 in bin 2 ; frame 2 (half of each note) = [0, 2.83, 4, 2.83, 0, 2.83, 4, 2.83, 0] ; frames 3, 4 = 8 in bin 6.
// Hann (the repo's 0.5 × (1 − cos(2πn / (N − 1)))) is shown on its own case: a 1250 Hz sine on 16 samples, lengths without the window
// [1.87, 2.26, 5.49, 4.81, 1.5, 0.89, 0.66, 0.56, 0.53] and with it [0.18, 0.85, 3.24, 3.25, 0.83, 0.1, 0.03, 0.01, 0].
// mel = 2595 × log10(1 + f / 700): 1000 Hz → 1000, 2000 → 1521, 4000 → 2146, 8000 → 2840.
// Filterbank as in the repo's code/main.py (bins rounded), n_mels = 3, n_fft = 16, 0–4000 Hz: points every 536.5 mel = 0, 427, 1114, 2220, 4000 Hz = bins 0, 1, 2, 4, 8.
// Weights: band 0 = bin 1 × 1 ; band 1 = bin 2 × 1 + bin 3 × 0.5 ; band 2 = bin 3 × 0.5 + bin 4 × 1 + bin 5 × 0.75 + bin 6 × 0.5 + bin 7 × 0.25.
// Mel values per frame (band 0, 1, 2): [0, 8, 0] twice, [2.83, 5.41, 6.24], [0, 0, 4] twice. Log as in the repo, ln(max(v, 1e-10)): ln(8) = 2.08, ln(4) = 1.39, ln(1e-10) = −23.03.
// From the repo: 25 ms / 10 ms = 400 / 160 samples at 16 kHz, 998 frames for 10 s, 201 bins, 80 mel bands, MFCC = 13 first DCT coefficients.
// Top of the picture, one plot per step: sig (the sound), bars (one spectrum with and without Hann), melc (the mel curve), tri (the triangles), lnc (the log).
// Below: spec, the spectrogram (time to the right, frequency upwards). melm, its 3 mel bands, stands above it, then under the log plot with its log values.
// Blue is the sound, green what the pipeline keeps (the frame in hand, the windowed spectrum, the log), yellow the mel scale, grey what is set aside.
// A red cell is a strong one, a blue cell a weak one, a green cell the one being computed.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const O = 1.1
const SOUND = [{ seg: [[0, O], [47, O]], color: 'grey' }, { curve: Array.from({ length: 471 }, (_, i) => [i / 10, O + Math.sin((i < 240 ? 1 : 3) * Math.PI * i / 40)]), color: 'blue' }]
// the 5 frames as brackets above the sound, on two levels because they overlap; `on` is the one in hand
const frames = (on) => [0, 1, 2, 3, 4].flatMap((i) => {
  const y = i % 2 ? 3.15 : 2.55, color = on == null || on === i ? 'green' : 'grey'
  return [{ seg: [[8 * i, y], [8 * i + 15, y]], color, label: 'frame ' + i }, { seg: [[8 * i, y - 0.14], [8 * i, y + 0.14]], color }, { seg: [[8 * i + 15, y - 0.14], [8 * i + 15, y + 0.14]], color }]
})
// the spectrogram: one column per frame, bin 8 (4000 Hz) on the first row
const COLS = [[0, 0, 8, 0, 0, 0, 0, 0, 0], [0, 0, 8, 0, 0, 0, 0, 0, 0], [0, 2.83, 4, 2.83, 0, 2.83, 4, 2.83, 0], [0, 0, 0, 0, 0, 0, 8, 0, 0], [0, 0, 0, 0, 0, 0, 8, 0, 0]]
const gram = (n) => [...[8, 7, 6, 5, 4, 3, 2, 1, 0].map((k) => [k * 500 + ' Hz', ...COLS.map((col, i) => (i < n ? col[k] : ''))]), ['frame', 0, 1, 2, 3, 4]]
const heat = (n) => Object.fromEntries(COLS.slice(0, n).flatMap((col, i) => col.map((v, k) => [`${8 - k},${i + 1}`, v === 8 ? 'hot' : v ? 'on' : null])).filter(([, t]) => t))
const bands = (rows) => [...rows.map((r, i) => ['bande ' + (2 - i), ...r]), ['frame', 0, 1, 2, 3, 4]]
const MEL = bands([[0, 0, 6.24, 4, 4], [8, 8, 5.41, 0, 0], [0, 0, 2.83, 0, 0]])
const LOG = bands([[-23.03, -23.03, 1.83, 1.39, 1.39], [2.08, 2.08, 1.69, -23.03, -23.03], [-23.03, -23.03, 1.04, -23.03, -23.03]])
const RECT = [1.87, 2.26, 5.49, 4.81, 1.5, 0.89, 0.66, 0.56, 0.53], HANN = [0.18, 0.85, 3.24, 3.25, 0.83, 0.1, 0.03, 0.01, 0]
const mel = (khz) => 2595 * Math.log10(1 + khz / 0.7)
const reach = (khz) => [{ seg: [[khz, 0], [khz, mel(khz)]], dash: true, color: 'grey' }, { seg: [[0, mel(khz)], [khz, mel(khz)]], dash: true, color: 'grey' }, { dot: [khz, mel(khz)], color: 'yellow', r: 5 }]
const TRI = [[[0, 0], [0.5, 1], [1, 0]], [[0.5, 0], [1, 1], [2, 0]], [[1, 0], [2, 1], [4, 0]]]
// TOP: a plot above the spectrogram; MID: a plot shown alone, in the middle of the picture
const TOP = -8.5, MID = -4
window.SCENE = {
  nodes: {
    sig: { at: P(0, TOP), kind: 'chart', w: 10, h: 4.2, x: [-1.5, 58], y: [0, 3.7], ticks: { x: [0, 8, 16, 24, 32, 40, 48] }, axes: { x: 'mesure n' }, label: 'le son : 48 mesures', draw: SOUND },
    bars: { at: P(0, MID), kind: 'chart', w: 10, h: 4.2, x: [-0.35, 4.45], y: [0, 6.6], ticks: { x: [0, 1, 2, 3, 4] }, axes: { y: 'longueur de X[k]' }, label: 'une note de 1250 Hz, en kHz' },
    melc: { at: P(0, MID), kind: 'chart', w: 10, h: 4.2, x: [0, 8.8], y: [0, 3300], ticks: { x: [1, 2, 4, 8], y: [1000, 1521, 2146, 2840] }, axes: { x: 'kHz', y: 'mel' }, label: 'l\'échelle mel', draw: [{ fn: mel, color: 'yellow' }] },
    tri: { at: P(0, MID), kind: 'chart', w: 10, h: 4.2, x: [-0.25, 4.45], y: [0, 1.32], ticks: { x: [0, 0.5, 1, 2, 4], y: [0.5, 1] }, axes: { x: 'kHz', y: 'poids' }, label: '3 bandes mel : un poids par case' },
    lnc: { at: P(0, -7), kind: 'chart', w: 10, h: 4.2, x: [-0.5, 9.6], y: [-6, 3.4], ticks: { x: [4, 8] }, axes: { x: 'force', y: 'ln' }, label: 'le logarithme', draw: [{ curve: Array.from({ length: 121 }, (_, i) => [0.0025 * 3600 ** (i / 120), Math.log(0.0025 * 3600 ** (i / 120))]), color: 'green' }] },
    spec: { at: P(0, 0), kind: 'matrix', cw: 62, rows: gram(0), label: 'spectrogramme : une colonne par frame' },
    melm: { at: P(0, TOP), kind: 'matrix', cw: 62, rows: MEL, label: 'les 3 bandes mel, frame par frame' },
  },
  metrics: ['Frame', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Quand joue chaque note ?', text: 'Un son inventé : 3 ms d\'une note de <b>1000 Hz</b>, puis 3 ms d\'une note de <b>3000 Hz</b>, mesuré 8000 fois par seconde : 48 mesures. Une seule transformée de Fourier sur les 48 mesures trouve bien deux pics, à 1000 et à 3000 Hz. Mais elle ne dit pas laquelle est jouée en premier : le temps a disparu.',
      show: ['sig'], at: { sig: P(0, MID) }, chart: { sig: [say(12, 2.6, '1000 Hz', 'blue'), say(36, 2.6, '3000 Hz', 'blue')] },
      metrics: { Frame: '–', Calcul: 'une seule DFT', Résultat: ['deux pics, pas d\'ordre', 'bad'] } },
    { name: 'Découper en frames', text: 'On découpe le son en tranches courtes qui se chevauchent, les <i>frames</i>. Ici chaque frame fait <b>16 mesures</b> (2 ms), et la suivante commence <b>8 mesures</b> plus loin : ce pas est le <i>hop</i>. Nombre de frames = 1 + (48 − 16) / 8 = <b>5</b> (si la division ne tombe pas juste, on arrondit vers le bas).',
      show: ['sig'], at: { sig: P(0, MID) }, chart: { sig: frames() },
      metrics: { Frame: '16 mesures, hop 8', Calcul: '1 + (48 − 16) / 8', Résultat: '5 frames' } },
    { name: 'Une transformée par frame', text: 'Sur la frame 0 (mesures 0 à 15) on fait la transformée de Fourier. Rappel : la case k vaut k × sr / N hertz, ici k × 8000 / 16 = k × 500 Hz. Une seule case est pleine : la case 2, soit <b>1000 Hz</b>, avec une longueur de 8. On range les 9 longueurs en colonne, les graves en bas.',
      show: ['sig', 'spec'], chart: { sig: frames(0) }, rows: { spec: gram(1) }, cells: { spec: { ...heat(1), '9,1': 'ok' } },
      metrics: { Frame: '0', Calcul: 'case 2 × 500 Hz', Résultat: '8 à 1000 Hz' } },
    { name: 'Le spectrogramme', text: 'On refait le calcul pour chaque frame et on colle les colonnes : c\'est le <b>spectrogramme</b>. Le temps va de gauche à droite, la fréquence de bas en haut, le nombre dit la force. On lit enfin l\'ordre : 1000 Hz d\'abord, 3000 Hz ensuite. La frame 2, à cheval sur les deux notes, contient un peu de tout.',
      show: ['sig', 'spec'], chart: { sig: frames() }, rows: { spec: gram(5) }, cells: { spec: heat(5) },
      metrics: { Frame: '0 à 4', Calcul: '5 DFT', Résultat: ['1000 Hz puis 3000 Hz', 'good'] } },
    { name: 'La fenêtre de Hann', text: 'Une frame coupe le son net à ses deux bords, et la transformée lit cette coupure comme des fréquences en plus : une note de 1250 Hz, entre deux cases, laisse 0,53 jusque dans la case 4000 Hz (en gris). Parade : multiplier chaque frame par une <i>fenêtre de Hann</i>, une cloche qui vaut 0 aux bords et 1 au milieu. En vert, il ne reste presque rien au-dessus de 2000 Hz. Les bords étant éteints, on fait se chevaucher les frames pour ne rien perdre.',
      show: ['bars'], chart: { bars: [...RECT.map((v, k) => ({ bar: [k / 2 - 0.1, v], width: 0.18, color: 'grey' })), ...HANN.map((v, k) => ({ bar: [k / 2 + 0.1, v], width: 0.18, color: 'green' })),
        say(1.08, 5.95, 'sans fenêtre : 5,49', 'grey', 'start'), say(1.75, 3.7, 'avec Hann : 3,25', 'green', 'start'), say(3.9, 1.3, '0,53', 'grey'), say(4.12, 0.55, '0', 'green', 'start')] },
      metrics: { Frame: '× fenêtre de Hann', Calcul: 'case 4000 Hz', Résultat: ['0,53 devient 0', 'good'] } },
    { name: 'L\'oreille ne compte pas en hertz', text: 'On entend un grand écart entre 1000 et 2000 Hz, un petit entre 7000 et 8000 Hz. L\'échelle <i>mel</i> range les fréquences comme on les entend : <b>mel = 2595 × log10(1 + f / 700)</b> (log10 : la touche log de la calculatrice). Pour 1000 Hz : 1 + 1000 / 700 = 2,43, log10(2,43) = 0,385, fois 2595 = <b>1000 mel</b>. Puis 2000 Hz donne 1521, 4000 Hz 2146, 8000 Hz 2840 : la courbe s\'aplatit.',
      show: ['melc'], chart: { melc: [...[1, 2, 4, 8].flatMap(reach), say(4.3, 1450, '0 → 1 kHz : + 1000', 'yellow', 'start'), say(4.3, 850, '7 → 8 kHz : + 138', 'yellow', 'start')] },
      metrics: { Frame: '–', Calcul: '2595 × 0,385', Résultat: '1000 Hz = 1000 mel' } },
    { name: 'Des filtres en triangle', text: 'On pose des points à écarts égaux en mel, ici tous les 536 mel de 0 à 2146 (soit 4000 Hz). Revenus en hertz par la formule inverse : 0, 427, 1114, 2220, 4000, arrondis aux cases 0, 500, 1000, 2000, 4000. Chaque <b>bande mel</b> est un triangle posé sur trois points voisins : il donne un poids à chaque case. Étroit dans le grave, large dans l\'aigu.',
      show: ['tri'], chart: { tri: [...TRI.map((curve, i) => ({ curve, color: 'yellow', dash: i === 1 })), ...[[0.5, 1], [1, 1], [1.5, 0.5], [2, 1], [2.5, 0.75], [3, 0.5], [3.5, 0.25]].map((dot) => ({ dot, color: 'yellow', r: 4 })),
        say(0.45, 1.13, 'n° 0', 'yellow', 'end'), say(1.05, 1.13, 'n° 1', 'yellow', 'start'), say(2, 1.13, 'n° 2', 'yellow'), say(2.62, 0.8, '0,75', 'yellow', 'start'), say(3.12, 0.55, '0,5', 'yellow', 'start'), say(3.62, 0.3, '0,25', 'yellow', 'start')] },
      metrics: { Frame: '–', Calcul: 'pas de 536 mel', Résultat: '3 triangles' } },
    { name: 'Du spectrogramme au mel', text: 'Une bande mel = la somme des cases, chacune multipliée par son poids. Frame 0 : la case 1000 Hz vaut 8 et pèse 1 dans la bande 1, donc bande 1 = <b>8</b>. Frame 3 : la case 3000 Hz vaut 8 et pèse 0,5 dans la bande 2, donc bande 2 = <b>4</b>. Les 9 lignes deviennent 3 : c\'est le <b>mel-spectrogramme</b>. En vrai, 201 cases deviennent 80 bandes.',
      show: ['melm', 'spec'], rows: { spec: gram(5) }, cells: { spec: { '6,1': 'hot', '2,4': 'hot' }, melm: { '1,1': 'ok', '0,4': 'ok' } },
      metrics: { Frame: '0 puis 3', Calcul: '8 × 1 puis 8 × 0,5', Résultat: 'bandes : 8 puis 4' } },
    { name: 'Le log : garder les sons faibles', text: 'Dernière marche : le logarithme (ln) de chaque nombre, parce qu\'un son faible est des milliers de fois plus petit qu\'un son fort. ln(8) = <b>2,08</b> et ln(4) = 1,39 ; un son mille fois plus faible, 0,008, donne −4,83 au lieu de disparaître. Pour un 0 exact, le code du dépôt prend ln(0,0000000001) = −23,03, car ln(0) n\'existe pas. Ce tableau, le <b>log-mel</b>, est ce que lit un modèle comme Whisper.',
      show: ['lnc', 'melm'], at: { melm: P(0, -1.9) }, rows: { melm: LOG }, cells: { melm: { '1,1': 'ok', '0,4': 'ok' } },
      chart: { lnc: [{ dot: [8, Math.log(8)], color: 'green' }, say(7.8, 2.75, 'ln(8) = 2,08', 'green', 'end'), { dot: [4, Math.log(4)], color: 'green' }, say(4.2, 0.55, 'ln(4) = 1,39', 'green', 'start'), { dot: [0.008, Math.log(0.008)], color: 'green' }, say(0.35, -4.85, 'ln(0,008) = −4,83', 'green', 'start')] },
      metrics: { Frame: '0 puis 3', Calcul: 'ln(8) puis ln(4)', Résultat: ['2,08 puis 1,39', 'good'] } },
  ],
}
}
