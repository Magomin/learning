// The scene of the lesson: real-time audio, where every stage must finish before the next 20 ms of sound arrive.
// From the repo's lesson: the thresholds 230 ms (between humans), 500 ms (feels robotic), 1500 ms (feels broken), Moshi 200 ms,
// GPT-4o-realtime about 320 ms, cascaded pipelines of 2022 at 2500 ms ; the budget 20 + 10 + 150 + 100 + 100 + 20 = 400 ms ;
// a frame of 20 ms at 16 kHz = 320 samples ; ring size = longest delay × sample rate (2 s × 16 000 = 32 000) ; « the buffer is your latency floor » ;
// the energy VAD (mean of the squares > threshold², threshold 0.01) ; streaming ASR by chunks of 320 ms ; barge-in handled within 100 ms ;
// a jitter buffer of 60 to 80 ms.
// Invented here, recomputed with python: the ring of 4 frames (4 × 320 = 1280 samples = 80 ms) and its frames t1…t6 ;
//   the frames 0.1 −0.2 0.2 −0.1 (energy 0.025) and 0.002 −0.004 0.004 −0.002 (energy 0.00001) against 0.01² = 0.0001 ;
//   the sentence « allume la lumière » and its three partial transcripts ; the barge-in at 200 ms, seen at 220 ms, sound cut at 260 ms (60 ms) ;
//   the four packets with network delays 30, 70, 25, 40 ms (arrivals at 30, 90, 65, 100 ms: order 1, 3, 2, 4).
// The picture: a latency is a bar, the sound a waveform cut into frames, the ring buffer a row of 4 slots, the VAD a row of 0 and 1 under the wave,
// a partial transcript a token, the two voices two waves on one time axis. Blue = the user's voice, yellow = the assistant's voice,
// red = lost or too slow, grey = the rest.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const under = (labels, y, x0 = 1) => labels.map((label, i) => ({ text: [i + x0, y], label }))
const bars = (values, colors) => values.map((v, i) => ({ bar: [i + 1, v], width: 0.55, color: colors[i] || 'grey', label: String(v) }))
// a sound: a sine of the given height between two instants (ms), around the level mid
const sound = (from, to, height, color, mid = 0, dash = false, period = 8) => ({ curve: Array.from({ length: 401 }, (_, i) => { const t = from + (to - from) * i / 400; return [t, mid + height * Math.sin(2 * Math.PI * t / period)] }), color, dash })
const cuts = (xs, lo, hi) => xs.map((x) => ({ seg: [[x, lo], [x, hi]], dash: true, color: 'grey' }))
const STAGES = [20, 10, 150, 100, 100, 20], DELAYS = [30, 70, 25, 40]
const SLOTS = ['case 0', 'case 1', 'case 2', 'case 3']
const GATE = [['t1', 't2', 't3', 't4', 't5', 't6'], [0, 0, 1, 1, 1, 0]]
const SPEECH = [sound(0, 40, 0.004, 'grey', 0.3), sound(40, 100, 0.2, 'blue', 0.3), sound(100, 120, 0.004, 'grey', 0.3), ...cuts([20, 40, 60, 80, 100], 0, 0.6)]
const SAID = [sound(0, 960, 0.8, 'blue', 1.2, false, 64), ...cuts([320, 640, 960], 0, 2.4)]
const token = (x, y, text) => ({ at: px(x, y), kind: 'token', text, color: 'blue' })
window.SCENE = {
  nodes: {
    lat: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0.4, 4.6], y: [0, 2900], ticks: { y: [500, 1500, 2500] }, axes: { y: 'ms' }, draw: under(['humains 230', 'Moshi 200', 'GPT-4o 320', 'en 2022'], -230), label: 'silence avant la réponse' },
    budget: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0.4, 6.6], y: [0, 200], ticks: { y: [50, 100, 150] }, axes: { y: 'ms' }, draw: under(['micro', 'VAD', 'ASR', 'LLM', 'TTS', 'sortie'], -16), label: 'budget de chaque étage' },
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 4, x: [0, 80], y: [0, 3], ticks: { x: [20, 40, 60, 80] }, axes: { x: 'ms' }, draw: [], label: 'le son du micro' },
    ring: { at: px(0, -60), kind: 'matrix', cw: 84, size: 1.1, rows: [SLOTS, ['', '', '', '']], label: 'ring buffer : 4 trames' },
    voice: { at: px(0, -40), kind: 'chart', w: 9, h: 3, x: [0, 120], y: [0, 0.6], ticks: { x: [20, 40, 60, 80, 100, 120] }, axes: { x: 'ms' }, draw: [], label: 'le micro, trame par trame' },
    gate: { at: px(0, 110), kind: 'matrix', cw: 62, rows: GATE, label: 'VAD : 1 = parole' },
    said: { at: px(0, -95), kind: 'chart', w: 9, h: 2.4, x: [0, 1000], y: [0, 2.4], ticks: { x: [320, 640, 960] }, axes: { x: 'ms' }, draw: [], label: 'la phrase, par blocs de 320 ms' },
    p1: token(-125, 30, 'allume'), p2: token(-40, 85, 'allume la'), p3: token(75, 140, 'allume la lumière'),
    duo: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0, 400], y: [0, 5], ticks: { x: [100, 200, 300, 400] }, axes: { x: 'ms' }, draw: [], label: 'deux voix, un même temps' },
    jit: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0.4, 4.6], y: [0, 105], ticks: { y: [20, 40] }, axes: { y: 'ms' }, draw: under(['paquet 1', 'paquet 2', 'paquet 3', 'paquet 4'], -9), label: 'retard de chaque paquet' },
  },
  metrics: ['Latence', 'En attente', 'Perdu'],
  steps: [
    { name: 'Une demi-seconde, pas plus', text: 'Entre deux humains, la réponse arrive environ <b>230 ms</b> après la fin de la question. Un assistant vocal qui met plus de 500 ms paraît robotique ; plus de 1 500 ms, il paraît cassé. Les chaînes de 2022 mettaient 2 500 ms (en rouge). Moshi descend à 200 ms, GPT-4o-realtime vers 320 ms. La <i>latence</i> (le temps d\'attente) est ici la seule note qui compte.',
      show: ['lat'], chart: { lat: [...bars([230, 200, 320, 2500], ['grey', 'grey', 'grey', 'red']).map((m, i) => (i < 3 ? { ...m, label: null } : m)), { seg: [[0.4, 500], [3.5, 500]], dash: true, color: 'grey', label: '500 : robotique' }, { seg: [[0.4, 1500], [3.5, 1500]], dash: true, color: 'red', label: '1 500 : cassé' }] },
      metrics: { Latence: ['2 500 ms', 'bad'], 'En attente': '–', Perdu: '–' } },
    { name: 'Un budget par étage', text: 'La boucle a six étages : le micro, le <i>VAD</i> (qui dit si quelqu\'un parle), l\'<i>ASR</i> (la parole devient texte), le <i>LLM</i> (il écrit la réponse), le <i>TTS</i> (le texte devient voix), la sortie vers le haut-parleur. Le dépôt donne un budget à chacun : 20 + 10 + 150 + 100 + 100 + 20 = <b>400 ms</b>. Pour le LLM et le TTS, on compte le premier mot et le premier son, pas la réponse entière. Un étage qui dépasse son budget le vole aux autres.',
      show: ['budget'], chart: { budget: [...bars(STAGES, []), { text: [5.2, 180], label: 'total : 400 ms' }] },
      metrics: { Latence: ['400 ms', 'good'] } },
    { name: 'Le son arrive par trames', text: 'Le micro ne livre pas une phrase : il livre des <i>trames</i> (<i>frames</i>), de petits blocs de taille fixe, ici <b>20 ms</b>. À 16 kHz (16 000 mesures par seconde), une trame contient 0,020 × 16 000 = <b>320 mesures</b>. Toute la suite doit traiter une trame avant que la suivante arrive, 20 ms plus tard. Sinon le retard s\'empile.',
      show: ['wave'], chart: { wave: [sound(0, 80, 0.9, 'blue', 1.5), ...cuts([20, 40, 60], 0, 3), ...[1, 2, 3, 4].map((n) => ({ text: [n * 20 - 10, 2.75], label: `trame ${n}`, color: 'grey' }))] },
      metrics: { Latence: '–', 'En attente': '320 mesures' } },
    { name: 'Le ring buffer : une file de taille fixe', text: 'Le micro écrit, le reste de la chaîne lit, chacun à son rythme. Entre les deux : un <i>ring buffer</i>, un tableau de taille fixe où l\'on écrit case après case, puis qui reboucle sur la case 0. Exemple inventé : 4 cases d\'une trame. Le micro a écrit t1, t2, t3 ; le lecteur a déjà pris t1. Il reste 2 trames en attente : 2 × 20 = <b>40 ms</b> de son pas encore traité.',
      show: ['ring'], rows: { ring: [SLOTS, ['lue', 't2', 't3', 'vide']] }, cells: { ring: { '1,1': 'on', '1,2': 'on' } }, badge: { ring: '2 trames en attente' },
      metrics: { 'En attente': '40 ms', Perdu: '0' } },
    { name: 'Un buffer plein, c\'est du retard', text: 'Le lecteur se bloque. Le micro continue : t4 en case 3, puis t5 reboucle en case 0. Le buffer est plein : 4 trames, <b>80 ms</b> de retard. Puis t6 arrive et écrase t2, la plus vieille, jamais lue : un trou dans le son. D\'où la règle du dépôt, taille = retard maximal × cadence (2 s × 16 000 = 32 000 mesures), et son avertissement : le buffer est ton plancher de latence, garde-le petit.',
      show: ['ring'], rows: { ring: [SLOTS, ['t5', 't6', 't3', 't4']] }, cells: { ring: { '1,0': 'on', '1,1': 'hot', '1,2': 'on', '1,3': 'on' } }, state: { ring: 'hot' }, badge: { ring: 't6 écrase t2' },
      metrics: { 'En attente': ['80 ms', 'bad'], Perdu: ['t2', 'bad'] } },
    { name: 'Le VAD : ne rien lancer sur du silence', text: 'Le <i>VAD</i> (<i>voice activity detection</i>) regarde chaque trame et répond « parole » ou « silence ». Version simple : l\'énergie, la moyenne des mesures mises au carré, comparée à un seuil au carré (0,01² = 0,0001). Trame t3 : 0,1 ; −0,2 ; 0,2 ; −0,1 → (0,01 + 0,04 + 0,04 + 0,01) / 4 = <b>0,025</b> : parole. Trame t1, presque plate (0,002 ; −0,004 ; 0,004 ; −0,002) : <b>0,00001</b>, sous le seuil : silence. Tant que c\'est 0, l\'ASR ne tourne pas.',
      show: ['voice', 'gate'], chart: { voice: [...SPEECH, { text: [20, 0.42], label: 'énergie 0,00001', color: 'grey' }, { text: [70, 0.57], label: 'énergie 0,025', color: 'blue' }] }, cells: { gate: { '1,2': 'on', '1,3': 'on', '1,4': 'on' } },
      metrics: { 'En attente': '–', Perdu: '–' } },
    { name: 'Streaming : ne pas attendre la fin', text: 'Avant, chaque étage attendait que le précédent ait tout fini. En <i>streaming</i>, l\'ASR rend un texte <b>partiel</b> à chaque bloc de son, ici toutes les 320 ms : « allume », puis « allume la », puis « allume la lumière ». Les étages suivants travaillent déjà pendant que tu parles encore. C\'est la première des trois techniques qui ont divisé la latence : streaming partout, résultats partiels passés à l\'étage suivant, réponse qu\'on peut couper.',
      show: ['said', 'p1', 'p2', 'p3'], chart: { said: SAID }, badge: { p1: 'à 320 ms', p2: 'à 640 ms', p3: 'à 960 ms' } },
    { name: 'Barge-in : se taire quand on te coupe', text: 'L\'assistant parle (en jaune) et tu le coupes à 200 ms (en bleu) : c\'est un <i>barge-in</i>. Il faut le détecter, arrêter le TTS et jeter le reste de la réponse du LLM, le tout en moins de <b>100 ms</b>, sinon l\'assistant paraît sourd. Exemple inventé : le VAD le voit à la fin de la trame, à 220 ms ; le son s\'arrête à 260 ms. 260 − 200 = <b>60 ms</b> : dans les temps.',
      show: ['duo'], chart: { duo: [sound(0, 260, 0.8, 'yellow', 3.6), sound(260, 400, 0.8, 'grey', 3.6, true), { seg: [[0, 1.4], [200, 1.4]], color: 'grey' }, sound(200, 400, 0.8, 'blue', 1.4), ...cuts([200, 260], 0, 4.6), { text: [100, 4.7], label: 'assistant', color: 'yellow' }, { text: [100, 1.75], label: 'toi : silence', color: 'grey' }, { text: [300, 0.25], label: 'toi', color: 'blue' }, { text: [330, 4.7], label: 'jeté', color: 'grey' }, { text: [230, 2.5], label: '60 ms' }] },
      metrics: { Latence: ['60 ms', 'good'] } },
    { name: 'Le jitter buffer : attendre un peu le réseau', text: 'Par le réseau, les paquets de 20 ms n\'ont pas tous le même retard. Exemple inventé : 30, 70, 25, 40 ms. Le paquet 2 arrive après le 3. Un <i>jitter buffer</i> garde chaque paquet un délai fixe avant de le jouer, pour les remettre en ordre. À 60 ms, le paquet 2 (70 ms) arrive trop tard : un trou. À 80 ms, les quatre passent, mais tu paies 80 ms de latence sur chaque paquet. Valeur courante : 60 à 80 ms.',
      show: ['jit'], chart: { jit: [...bars(DELAYS, ['grey', 'red', 'grey', 'grey']), { seg: [[0.4, 60], [4.6, 60]], dash: true, color: 'red' }, { seg: [[0.4, 80], [4.6, 80]], dash: true, color: 'grey' }, { text: [3.5, 66], label: 'buffer 60 ms : le 2 manque', color: 'red' }, { text: [3.5, 87], label: 'buffer 80 ms : tout passe', color: 'grey' }] },
      metrics: { Latence: '+ 80 ms', Perdu: '0' } },
  ],
}
}
