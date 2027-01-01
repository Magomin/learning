// The scene of the lesson: in what order a model writes the grid of codec tokens, and whether it keeps up with the listener.
// From the repo's lesson: 24 kHz audio, a codec at 75 frames per second with 8 codebooks = 600 tokens per second ; a 5 s clip is 80 000 to 240 000 samples
//   (120 000 at 24 kHz) ; MusicGen's « delayed parallel » streams ; the server must keep up with 75 frames per second ;
//   Stable Audio 2.5 renders a 1-minute clip in about 10 s and does not stream ; tokens for live speech, flow matching for a clip rendered on submit.
// From the repo's code (read, not run ; its rule recomputed here by simulation): style 0 « speech-like » climbs by 1, style 1 « music-like » by 3,
//   each with a random 0 or 1 added, numbers modulo 16. After token 5: speech → 5, 6, 7 with 0,25 0,5 0,25 ; music → 7, 8, 9 with 0,25 0,5 0,25.
// From the MusicGen paper the repo links: why the streams are offset (a codebook codes what the one before it left).
// Counts recomputed: 5 × 24 000 = 120 000 ; 5 × 75 = 375 frames ; 375 × 8 = 3 000 tokens ; delayed 375 + 8 − 1 = 382 passes ;
//   the drawn grid, 6 frames × 4 codebooks: 24 passes flat, 6 all at once, 6 + 4 − 1 = 9 delayed.
// Invented here: the waveform, the token ids of the grid, the server of 150 passes per second (150 / 75 = 2 s of sound per second delayed,
//   150 / 600 = 0,25 flat ; one minute of sound in 60 / 2 = 30 s).
// The picture: the sound as a curve, the tokens as a grid (one row per codebook), the three orders as bars of passes, the next token as bars of
// probability, the race between the model and the listener as lines on a chart.
// Black = the real sound and the listener, blue = what the token model writes, yellow = flow matching, green = good, red = bad, grey = the rest.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const sound = (x) => 0.8 * Math.sin(2 * Math.PI * 1.25 * x) * (0.4 + 0.6 * Math.abs(Math.sin(Math.PI * x / 3))) + 0.25 * Math.sin(2 * Math.PI * 6 * x + 1)
const WAVE = [...[1, 2, 3, 4, 5].map((x) => ({ seg: [[x, -1.3], [x, 1.3]], dash: true, color: 'grey' })), { curve: Array.from({ length: 241 }, (_, i) => [i / 40, sound(i / 40)]), color: 'ink' },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ text: [n - 0.5, -1.14], label: `t${n}`, color: 'grey' }))]
const IDS = [[412, 412, 87, 903, 87, 560], [31, 770, 145, 31, 618, 299], [856, 12, 497, 340, 12, 701], [223, 964, 58, 675, 381, 140]]
const HEAD = ['', 't1', 't2', 't3', 't4', 't5', 't6']
const grid = (cell) => [HEAD, ...IDS.map((row, k) => [`cb ${k + 1}`, ...row.map((id, c) => cell(k, c, id))])]
// the delayed grid: one column per pass, a cell names the frame whose token that row writes at that pass
const DELAY = [['', ...Array.from({ length: 9 }, (_, s) => `p${s + 1}`)], ...[0, 1, 2, 3].map((k) => [`cb ${k + 1}`, ...Array.from({ length: 9 }, (_, s) => (s - k >= 0 && s - k < 6 ? `t${s - k + 1}` : '·'))])]
const COSTS = [['à plat', 3000, 'red'], ['ensemble', 375, 'red'], ['décalé', 382, 'green']]
const cost = (n) => COSTS.slice(0, n).flatMap(([name, v, color], i) => [{ bar: [i + 1, v], width: 0.6, color, label: String(v).replace('000', ' 000') }, { text: [i + 1, -620], label: name }])
const next = (first) => [0.25, 0.5, 0.25].map((p, i) => ({ bar: [first + i, p], width: 0.6, color: i === 1 ? 'blue' : 'grey', label: String(p).replace('.', ',') }))
const bars = (y, label) => ({ at: px(20, y), kind: 'chart', w: 8, h: 2.2, x: [3.4, 9.6], y: [0, 0.68], ticks: { x: [4, 5, 6, 7, 8, 9] }, draw: [], label })
const LISTEN = { seg: [[0, 0], [10, 10]], dash: true, color: 'ink' }
window.SCENE = {
  nodes: {
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 2.4, x: [0, 6], y: [-1.3, 1.3], draw: WAVE },
    ids: { at: px(0, 185), kind: 'matrix', cw: 46, rows: grid((k, c, id) => id), label: '1 ligne = 1 codebook' },
    delay: { at: px(0, 185), kind: 'matrix', cw: 34, rows: DELAY, label: '1 colonne = 1 passe' },
    cost: { at: px(0, 375), kind: 'chart', w: 9, h: 2.7, x: [0.4, 3.6], y: [-1100, 3700], draw: [], label: 'passes pour 5 s de son' },
    s1: { at: px(-150, -45), kind: 'token', text: 'parole' },
    pv: bars(70, 'token suivant, après le 5'),
    s2: { at: px(-150, 195), kind: 'token', text: 'musique' },
    pm: bars(310, 'token suivant, après le 5'),
    rt: { at: px(0, 330), kind: 'chart', w: 9, h: 7, x: [0, 10], y: [0, 21], ticks: { x: [2, 4, 6, 8], y: [5, 10, 15, 20] }, axes: { x: 'attente (s)', y: 'son prêt (s)' }, draw: [] },
    race: { at: px(0, 330), kind: 'chart', w: 9, h: 7, x: [0, 36], y: [0, 72], ticks: { x: [10, 20, 30], y: [20, 40, 60] }, axes: { x: 'attente (s)', y: 'son prêt (s)' }, draw: [] },
  },
  metrics: ['Clip', 'Passes du modèle', 'Son par seconde'],
  steps: [
    { name: 'Une grille de tokens à écrire', text: 'Tu veux générer 5 s de son. À 24 kHz (24 000 mesures par seconde), c\'est <b>120 000 nombres</b> : trop pour un transformer. Rappel : un <i>codec</i> neuronal coupe le son en trames, 75 par seconde, et remplace chacune par 8 <i>tokens</i> (des numéros), un par <i>codebook</i> ; chaque codebook corrige ce que le précédent a laissé. 5 s font 375 trames, donc 375 × 8 = <b>3 000 tokens</b>. Le dessin en montre 6 trames et 4 codebooks (numéros inventés). La question de cette leçon : dans quel ordre le modèle écrit-il cette grille ?',
      show: ['wave', 'ids'],
      metrics: { Clip: '5 s', 'Passes du modèle': '–', 'Son par seconde': '–' } },
    { name: 'À plat : un token par passe', text: 'Première idée : mettre la grille à plat, colonne après colonne, et écrire <b>un token par passe</b> du modèle. Les cases donnent le numéro de la passe : 6 trames × 4 codebooks = <b>24 passes</b>. Chaque token voit tous ceux d\'avant, rien à redire, mais c\'est long : pour 5 s à 8 codebooks, 3 000 passes.',
      show: ['wave', 'ids', 'cost'], rows: { ids: grid((k, c) => c * 4 + k + 1) }, cells: { ids: { '*,1': 'on' } }, chart: { cost: cost(1) },
      metrics: { 'Passes du modèle': ['3 000', 'bad'] } },
    { name: 'Tout ensemble : vite, mais faux', text: 'Deuxième idée : une passe écrit les 4 tokens d\'une trame d\'un coup. 6 passes au lieu de 24 ; pour 5 s, 375 au lieu de 3 000. Le défaut : le token de cb 2 corrige ce que cb 1 a laissé, or il est tiré <b>en même temps</b> que lui, sans savoir lequel est sorti. Les tokens d\'une même trame (en rouge) ne s\'accordent plus.',
      show: ['wave', 'ids', 'cost'], rows: { ids: grid((k, c) => c + 1) }, cells: { ids: { '*,1': 'hot' } }, chart: { cost: cost(2) },
      metrics: { 'Passes du modèle': ['375, incohérent', 'bad'] } },
    { name: 'Décaler chaque ligne d\'un cran', text: 'L\'astuce de MusicGen, le <i>delay pattern</i> (motif décalé) : la ligne cb 2 part une passe plus tard, cb 3 deux passes plus tard, cb 4 trois. Une passe écrit toujours 4 tokens, mais de 4 trames différentes. Les cases donnent la trame écrite à chaque passe (p1 à p9) : il faut 6 + 4 − 1 = <b>9 passes</b>, à peine plus que 6.',
      show: ['wave', 'delay', 'cost'], chart: { cost: cost(2) },
      metrics: { 'Passes du modèle': '6 + 4 − 1 = 9' } },
    { name: 'Chaque token connaît son aîné', text: 'Regarde la passe p4 (en bleu) : elle écrit cb 1 de t4, cb 2 de t3, cb 3 de t2 et cb 4 de t1. Le cb 1 de t3 (en vert) est sorti à la passe p3 : quand le cb 2 de t3 est tiré, il le connaît. La règle : <b>passes = trames + codebooks − 1</b>. Pour 5 s : 375 + 8 − 1 = <b>382</b> au lieu de 3 000.',
      show: ['wave', 'delay', 'cost'], cells: { delay: { '*,4': 'on', '1,3': 'ok' } }, chart: { cost: cost(3) },
      metrics: { 'Passes du modèle': ['382', 'good'] } },
    { name: 'La consigne change les probabilités', text: 'À chaque passe, le modèle donne une probabilité à chaque numéro possible, puis on tire. La consigne (un style, un texte, 3 s de la voix à imiter) déplace ces probabilités. Le code du dépôt le montre en petit : un style « parole » où les numéros montent de 1 en 1, un style « musique » où ils montent de 3 en 3, avec un peu de hasard. Après le token 5 : en parole, le <b>6</b> sort une fois sur deux ; en musique, c\'est le <b>8</b>.',
      show: ['s1', 'pv', 's2', 'pm'], chart: { pv: next(5), pm: next(7) },
      metrics: { Clip: '–', 'Passes du modèle': '1 passe', 'Son par seconde': '–' } },
    { name: 'Tenir le rythme de l\'oreille', text: 'Un son s\'écoute pendant qu\'il se fabrique : l\'oreille consomme 75 trames par seconde (le trait pointillé), le modèle doit en fournir au moins autant. Exemple inventé : un serveur fait 150 passes par seconde. En décalé, une passe donne une trame : 150 / 75 = <b>2 s</b> de son par seconde, il a de l\'avance. À plat, 1 s de son coûte 75 × 8 = 600 passes : 150 / 600 = <b>0,25 s</b> par seconde, le son se coupe.',
      show: ['rt'], chart: { rt: [LISTEN, { text: [8.3, 5.9], label: 'écoute', anchor: 'start' }, { seg: [[0, 0], [10, 20]], color: 'green' }, { text: [6.6, 17.6], label: 'décalé : 2 s par s', color: 'green', anchor: 'end' },
        { seg: [[0, 0], [10, 2.5]], color: 'red' }, { text: [9.8, 3.6], label: 'à plat : 0,25 s par s', color: 'red', anchor: 'end' }] },
      metrics: { Clip: 'en direct', 'Passes du modèle': '150 par seconde', 'Son par seconde': ['2 s ou 0,25 s', 'good'] } },
    { name: 'Écrire au fil de l\'eau, ou tout rendre d\'un bloc', text: 'L\'autre famille, le <i>flow matching</i> (cousin de la diffusion : on part de bruit et on le redresse en quelques passes), rend le clip entier d\'un bloc. Le dépôt cite Stable Audio 2.5 : environ 10 s pour 1 minute de musique, et rien à écouter avant. Notre modèle à tokens, à 2 s de son par seconde, met 60 / 2 = 30 s pour la même minute, mais joue dès la première trame. Conversation en direct : les tokens. Clip rendu à la demande : le flow matching.',
      show: ['race'], chart: { race: [{ seg: [[0, 0], [36, 36]], dash: true, color: 'ink' }, { text: [35.5, 26], label: 'écoute', anchor: 'end' },
        { curve: [[0, 0], [30, 60], [36, 60]], color: 'blue' }, { dot: [30, 60], color: 'blue', r: 5 }, { text: [29, 50], label: 'tokens : fini à 30 s', color: 'blue', anchor: 'start' }, { text: [13, 7], label: 'joue dès 0 s', color: 'blue', anchor: 'start' },
        { curve: [[0, 0], [10, 0], [10, 60]], color: 'yellow' }, { dot: [10, 60], color: 'yellow', r: 5 }, { text: [11.5, 65], label: 'flow : tout à 10 s', color: 'yellow', anchor: 'start' }] },
      metrics: { Clip: '1 minute', 'Passes du modèle': '–', 'Son par seconde': '–' } },
  ],
}
}
