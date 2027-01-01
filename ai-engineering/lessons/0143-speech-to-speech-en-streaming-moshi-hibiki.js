// The scene of the lesson: one model that listens and speaks at once (Moshi), frame by frame.
// From the repo's lesson and its code: the pipeline VAD → STT → LLM → TTS and its latency floor of about 300 to 500 ms ; the Mimi codec,
// 12.5 frames per second (1000 / 12.5 = 80 ms per frame) and 8 codebooks per frame ; the three parallel streams (user audio, Moshi text,
// Moshi audio) ; the order inside a frame (read the user's 8 codes, write one text token, then the 8 audio codes one after the other) ;
// the latencies 80 + 80 = 160 ms in theory and 200 ms measured on an L4 GPU ; « under 80 ms per frame » as the real-time target ;
// 64 sessions at 3 times real time on an L40S ; Hibiki, the same shape trained on translation pairs.
// Invented here, recomputed with node: the wave and the 4 × 8 codes of the second step ; the exchange of 8 frames (who speaks at which frame,
// the words « oui », « et », « I am here ») ; the machine that needs 100 ms per frame (20 ms late per frame, 25 × 20 = 500 ms after 2 s)
// and the one that needs 60 ms ; 2 s = 25 frames, 25 × 9 = 225 tokens written.
// The picture: the pipeline as a person and three servers, the sound as a waveform cut into frames, the streams as a table with one column per frame
// (its first row is the header), one frame as a table of its 17 tokens, the latencies as bars, the lag as a curve.
// Blue = what comes from you, green = what the machine produces, red = trouble (both speak at once, a machine too slow), grey = the pipeline.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const AMP = [3, 5, 2, 4]
const WAVE = { curve: Array.from({ length: 321 }, (_, i) => [i, AMP[Math.min(3, Math.floor(i / 80))] * Math.sin(2 * Math.PI * i / 16)]), color: 'blue' }
const CUTS = [80, 160, 240].map((x) => ({ seg: [[x, -7.5], [x, 7.5]], dash: true, color: 'grey' }))
const NAMES = [1, 2, 3, 4].map((n) => ({ text: [n * 80 - 40, -6.6], label: `trame ${n}`, color: 'grey' }))
const WIDE = { seg: [[2, 6.3], [78, 6.3]], color: 'ink', label: '80 ms' }
const CODES = [[412, 66, 951, 204, 37, 788, 520, 119], [87, 730, 12, 569, 845, 153, 964, 306], [903, 241, 377, 88, 620, 456, 7, 871], [15, 508, 640, 713, 299, 31, 182, 445]]
const HEAD = ['trame', '1', '2', '3', '4', '5', '6', '7', '8']
const talk = (you, text, voice) => [HEAD, ['toi', ...you], ['texte', ...text], ['voix', ...voice]]
const S = '♪', Q = '–', O = '·'
const CHAT6 = talk([S, S, S, Q, Q, Q, '', ''], [O, O, O, 'oui', O, 'et', '', ''], [Q, Q, Q, S, S, S, '', ''])
const CHAT8 = talk([S, S, S, Q, Q, Q, S, S], [O, O, O, 'oui', O, 'et', O, O], [Q, Q, Q, S, S, S, S, Q])
const HIBIKI = talk([S, S, S, S, S, Q, Q, Q], [O, O, 'I', O, 'am', O, 'here', O], [Q, Q, S, S, S, S, S, S])
const span = (row, from, to, tint) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [`${row},${from + i}`, tint]))
const under = (labels, y) => labels.map((label, i) => ({ text: [i + 1, y], label }))
window.SCENE = {
  nodes: {
    user: { at: px(-195, 0), kind: 'person', size: 1.6, color: 'blue', label: 'Toi' },
    stt: { at: px(-65, 0), kind: 'server', color: 'grey', label: 'STT' },
    llm: { at: px(65, 0), kind: 'server', color: 'grey', label: 'LLM' },
    tts: { at: px(195, 0), kind: 'server', color: 'grey', label: 'TTS' },
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 3, x: [0, 320], y: [-7.5, 8.5], draw: [], label: 'ta voix' },
    codes: { at: px(0, 240), kind: 'matrix', cw: 46, rows: [['', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], ...CODES.map((row, n) => [`tr. ${n + 1}`, ...row])], label: 'Mimi : 8 codes par trame' },
    chat: { at: px(0, 0), kind: 'matrix', cw: 46, rows: CHAT6, label: 'une colonne = 80 ms' },
    frame: { at: px(0, 0), kind: 'matrix', cw: 88, rows: [['trame 4', 'toi', 'Moshi', 'ordre'], ['texte', '', 'oui', '1'], ['code 1', 55, 412, '2'], ['code 2', 610, 87, '3'], ['code 3', 23, 903, '4'], ['code 4', 748, 15, '5'], ['code 5', 301, 66, '6'], ['code 6', 94, 730, '7'], ['code 7', 867, 241, '8'], ['code 8', 432, 508, '9']], label: 'une trame : 8 lus, 9 écrits' },
    lat: { at: px(0, 0), kind: 'chart', w: 9, h: 5, x: [0.4, 3.6], y: [0, 600], ticks: { y: [100, 200, 300, 400, 500] }, axes: { y: 'ms' }, draw: under(['théorie', 'Moshi (L4)', 'pipeline'], -45) },
    lag: { at: px(0, 0), kind: 'chart', w: 9, h: 5, x: [0, 26], y: [0, 600], ticks: { x: [5, 10, 15, 20, 25], y: [100, 300, 500] }, axes: { x: 'trame', y: 'retard (ms)' }, draw: [] },
    hib: { at: px(0, 0), kind: 'matrix', cw: 46, rows: HIBIKI, label: 'Hibiki : français → anglais' },
  },
  links: [['user', 'stt'], ['stt', 'llm'], ['llm', 'tts']],
  metrics: ['Trame', 'Tokens écrits', 'Latence'],
  legend: { 'toi': '#1d5fbf', 'la machine': '#2e7d32', 'du texte': '#9a9a9a' },
  steps: [
    { name: 'Le pipeline : chacun son tour', text: 'Un agent vocal classique est une chaîne. Un détecteur (VAD) attend que tu te taises, le <i>STT</i> (<i>speech-to-text</i>) écrit ce que tu as dit, le <i>LLM</i> rédige la réponse, le <i>TTS</i> (<i>text-to-speech</i>) la prononce. Chaque étage attend le précédent : le dépôt donne un plancher d\'environ <b>300 à 500 ms</b> avant le premier son. Et pendant qu\'il parle, personne ne t\'écoute.',
      show: ['user', 'stt', 'llm', 'tts'], badge: { stt: 'écrit', llm: 'rédige', tts: 'prononce' },
      flow: [{ path: ['user', 'stt'], kind: 'toi' }, { path: ['stt', 'llm'], kind: 'du texte' }, { path: ['llm', 'tts'], kind: 'du texte' }],
      metrics: { Trame: '–', 'Tokens écrits': '–', Latence: ['300 à 500 ms', 'bad'] } },
    { name: 'Le son en trames de 80 ms', text: 'Moshi (Kyutai) supprime la chaîne : un seul modèle, du son en entrée, du son en sortie. Il ne lit pas la courbe du son mais des tokens. Le codec Mimi coupe le son en <i>trames</i> (<i>frames</i>) : 12,5 par seconde, soit 1 000 / 12,5 = <b>80 ms</b> chacune. Chaque trame devient <b>8 entiers</b> (8 <i>codebooks</i> : le premier dit le gros du son, les suivants affinent). Une ligne du tableau = une trame, c1 à c8 ses codes (inventés ici).',
      show: ['wave', 'codes'], chart: { wave: [...CUTS, WAVE, ...NAMES, WIDE] }, cells: { codes: { ...span(1, 1, 8, 'on'), ...span(2, 1, 8, 'on'), ...span(3, 1, 8, 'on'), ...span(4, 1, 8, 'on') } },
      metrics: { Trame: '80 ms', Latence: '–' } },
    { name: 'Trois flux en parallèle', text: 'Le modèle suit trois lignes qui avancent ensemble, une colonne toutes les 80 ms : <b>toi</b> (tes 8 codes), son <b>texte</b> et sa <b>voix</b> (ses 8 codes). ♪ = du son, – = du silence : un silence est aussi 8 codes, le flux ne s\'arrête jamais. Exemple inventé : tu parles aux trames 1 à 3, Moshi répond dès la trame 4. Un mot dure plusieurs trames, donc la ligne texte est souvent vide (·).',
      show: ['chat'], rows: { chat: CHAT6 }, cells: { chat: { ...span(1, 1, 3, 'on'), '2,4': 'ok', '2,6': 'ok', ...span(3, 4, 6, 'ok') } },
      metrics: { Trame: '1 à 6' } },
    { name: 'Dans une trame : lire, texte, voix', text: 'Zoom sur la trame 4. Le gros modèle (le Temporal Transformer) <b>lit</b> tes 8 codes de la trame et tout le passé des trois lignes. Il <b>écrit d\'abord le token de texte</b> (« oui ») : c\'est son <i>inner monologue</i>, il décide le mot avant le son. Puis un petit modèle (le Depth Transformer) écrit les 8 codes de la voix <b>l\'un après l\'autre</b>, car chacun affine les précédents. Bilan : 8 lus, 1 + 8 = <b>9 écrits</b>, en moins de 80 ms.',
      show: ['frame'], cells: { frame: { ...span(2, 1, 1, 'on'), ...span(3, 1, 1, 'on'), ...span(4, 1, 1, 'on'), ...span(5, 1, 1, 'on'), ...span(6, 1, 1, 'on'), ...span(7, 1, 1, 'on'), ...span(8, 1, 1, 'on'), ...span(9, 1, 1, 'on'), '1,2': 'ok', ...span(2, 2, 2, 'ok'), ...span(3, 2, 2, 'ok'), ...span(4, 2, 2, 'ok'), ...span(5, 2, 2, 'ok'), ...span(6, 2, 2, 'ok'), ...span(7, 2, 2, 'ok'), ...span(8, 2, 2, 'ok'), ...span(9, 2, 2, 'ok') } },
      metrics: { Trame: '4', 'Tokens écrits': '9 par trame' } },
    { name: 'Full-duplex : il t\'entend en parlant', text: 'Trame 7 : Moshi parle encore et tu lui coupes la parole. Les deux lignes portent du son en même temps (en rouge) : c\'est le <i>full-duplex</i>, comme au téléphone. Aucun détecteur à part : ta ligne est lue à chaque trame, donc à la trame 8 le modèle choisit lui-même d\'écrire du silence. La même mécanique lui permet de glisser un « mhm » pendant que tu parles (<i>back-channel</i>).',
      show: ['chat'], rows: { chat: CHAT8 }, cells: { chat: { ...span(1, 1, 3, 'on'), '2,4': 'ok', '2,6': 'ok', ...span(3, 4, 6, 'ok'), '1,7': 'hot', '3,7': 'hot', '1,8': 'on' } },
      metrics: { Trame: '7', 'Tokens écrits': '–' } },
    { name: 'La latence : 80 + 80 = 160 ms', text: 'Le délai minimal tient en une addition : une trame de 80 ms (il faut l\'avoir entendue en entier) + 80 ms de retard acoustique du modèle = <b>160 ms</b> en théorie. Mesuré sur un GPU L4 : <b>200 ms</b>. Le pipeline, lui, part de 300 ms et monte à 500. Le dépôt cite aussi les modèles fermés du même genre : GPT-4o Realtime vers 300 ms, Gemini 2.5 Live vers 350 ms.',
      show: ['lat'], chart: { lat: [{ bar: [1, 160], width: 0.5, color: 'green', label: '80 + 80 = 160' }, { seg: [[0.75, 80], [1.25, 80]], color: 'ink' }, { bar: [2, 200], width: 0.5, color: 'green', label: '200' }, { bar: [3, 300], width: 0.5, color: 'grey' }, { seg: [[3, 300], [3, 500]], dash: true, color: 'grey' }, { seg: [[2.8, 500], [3.2, 500]], color: 'grey' }, { text: [3, 535], label: '300 à 500' }] },
      metrics: { Trame: '80 ms', Latence: ['200 ms', 'good'] } },
    { name: 'Le budget : moins de 80 ms par trame', text: 'Une trame arrive toutes les 80 ms : il faut avoir fini la précédente avant. Exemple inventé : ta machine met 100 ms par trame. Elle prend 100 − 80 = 20 ms de retard à chaque trame : après 2 s de parole (25 trames), 25 × 20 = <b>500 ms</b>, et ça monte encore. À 60 ms par trame, le retard reste à 0. Le dépôt cite un GPU L40S à 3 fois le temps réel : 80 / 3 ≈ 27 ms par trame.',
      show: ['lag'], chart: { lag: [{ curve: [[0, 0], [25, 500]], color: 'red' }, { dot: [25, 500], color: 'red' }, { text: [24, 545], label: '100 ms par trame : 500 ms de retard', color: 'red', anchor: 'end' }, { curve: [[0, 6], [25, 6]], color: 'green' }, { text: [17, 50], label: '60 ms par trame : 0', color: 'green', anchor: 'end' }] },
      metrics: { Trame: '25 (2 s)', 'Tokens écrits': '25 × 9 = 225', Latence: '–' } },
    { name: 'Hibiki : la même forme, pour traduire', text: 'Hibiki garde exactement ces trois lignes, mais il a été entraîné sur des paires de traductions. Tu parles français, sa ligne texte avance en anglais et sa voix suit, <b>pendant que tu parles encore</b> : ici (exemple inventé) il commence à la trame 3, sans attendre la fin de ta phrase. Changer les données d\'entraînement a suffi à changer le métier du modèle.',
      show: ['hib'], cells: { hib: { ...span(1, 1, 5, 'on'), '2,3': 'ok', '2,5': 'ok', '2,7': 'ok', ...span(3, 3, 8, 'ok') } },
      metrics: { Trame: '1 à 8', 'Tokens écrits': '–' } },
  ],
}
}
