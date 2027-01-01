// The scene of the lesson: 2.8 s of microphone followed chunk by chunk (20 ms), from "is it speech?" to "is the turn over?".
// Invented example, recomputed by program with the repo's state machine (retyped, not run): silence 0–200 ms, speech 200–1000,
// a pause 1000–1300, speech 1300–1900, silence from 1900, one cough chunk at 2100–2120.
// Volume: dBFS = 20 × log10(RMS). The RMS levels are those of the repo's simulation: speech 0.2 → −14 dBFS, silence 0.002 → −54,
// cough (0.8 on a fifth of the chunk, RMS 0.36) → −8.9; threshold −40 dBFS = RMS 0.01.
// START = 13 chunks of speech (13 × 20 = 260 ms ≥ 250) → 460 ms; pre-roll 300 ms → 160 ms.
// END with a learned VAD (cough rejected): 1900 + 500 = 2400 ms. With the energy gate the cough resets the counter: 2120 + 500 = 2620 ms.
// Hangover 200 ms: END at 1200 ms, in the pause; the rest becomes a second turn (START 1560, END 2100).
// From the repo: threshold −40 dBFS, probability threshold 0.5, minimum speech 250 ms, hangover 500 ms (500–800), pre-roll 300 ms,
// Silero 87.7 % and WebRTC 50 % of speech caught at 5 % false alarms, look-ahead 500 ms at 4× real time = 125 ms.
// The probabilities 0.92 / 0.02 are the repo's fake VAD; 0.2 for the cough is invented.
// Blue is what is measured from the microphone, green a right decision, red a wrong one, grey a threshold.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// [from, to, what]: s = silence, p = speech (parole), c = cough
const TIME = [[0, 200, 's'], [200, 1000, 'p'], [1000, 1300, 's'], [1300, 1900, 'p'], [1900, 2100, 's'], [2100, 2120, 'c'], [2120, 2800, 's']]
const stairs = (level, color) => ({ curve: TIME.flatMap(([a, b, k]) => [[a, level[k]], [b, level[k]]]), color })
const line = (y, label, at = 2790, up = 0, anchor = 'end') => [{ seg: [[0, y], [2800, y]], dash: true, color: 'grey' }, say(at, y + up, label, 'grey', anchor)]
const mark = (t, top, color) => ({ seg: [[t, 0], [t, top]], color })
const AMP = { s: 0.03, p: 0.85, c: 1.2 }
const sound = Array.from({ length: 701 }, (_, i) => { const t = i * 4, k = TIME.find(([a, b]) => t >= a && t < b)?.[2] || 's'; return [t, 1.3 + AMP[k] * (k === 'p' ? 0.55 + 0.45 * Math.sin(t / 37) : 1) * Math.sin(t * 1.9) * Math.cos(t * 0.23)] })
const DB = stairs({ s: -54, p: -14, c: -9 }, 'blue'), PROB = stairs({ s: 0.02, p: 0.92, c: 0.2 }, 'blue')
const chart = (more) => ({ at: P(0, 0), kind: 'chart', w: 9.6, h: 4.8, ...more })
const spoken = [[200, 1000], [1300, 1900]].flatMap(([a, b]) => [{ area: [[a, 650], [a, 720], [b, 720], [b, 650]], color: 'blue' }, { seg: [[a, 650], [b, 650]], color: 'blue' }, say((a + b) / 2, 745, 'parole', 'blue')])
const count = (...pts) => ({ curve: pts, color: 'ink' })
window.SCENE = {
  nodes: {
    user: { at: P(-3.3, -6.7), kind: 'person', size: 1.4, label: 'Utilisateur' },
    agent: { at: P(3.3, -6.7), kind: 'server', size: 0.9, label: 'Agent vocal' },
    wave: chart({ x: [0, 2900], y: [0, 2.9], ticks: { x: [1000, 2000] }, axes: { x: 'temps (ms)' }, label: 'ce que le micro envoie' }),
    energy: chart({ x: [0, 2900], y: [-72, -1], ticks: { x: [1000, 2000], y: [-60, -40, -20] }, axes: { y: 'volume (dBFS)' }, label: 'le volume de chaque chunk' }),
    prob: chart({ x: [0, 2900], y: [0, 1.25], ticks: { x: [1000, 2000], y: [0.5, 1] }, axes: { y: 'probabilité de parole' }, label: 'la sortie du VAD appris' }),
    turn: chart({ x: [0, 2900], y: [0, 820], ticks: { x: [1000, 2000], y: [200, 500] }, label: 'le silence compté (ms)' }),
    wait: chart({ w: 7, x: [0.2, 2.8], y: [-270, 640], label: 'attente après END' }),
  },
  links: [['user', 'agent']],
  metrics: ['VAD', 'START', 'END'],
  steps: [
    { name: 'Deux décisions, toutes les 20 ms', text: "Un agent vocal reçoit le micro par petits morceaux de 20 ms, les <i>chunks</i>. À chacun il doit trancher : est-ce de la parole (c'est le <i>Voice Activity Detection</i>, VAD) ? Et l'utilisateur a-t-il fini son tour de parole (<i>turn-taking</i>) ? Trop tôt, il coupe la parole ; trop tard, il semble lent. Exemple inventé pour toute la leçon : 2,8 s de micro, une phrase avec une pause de 300 ms, puis une toux.",
      show: ['user', 'agent', 'wave'], flow: [['user', 'agent']], badge: { agent: 'parole ? fini ?' },
      chart: { wave: [{ curve: sound, color: 'blue' }, say(600, 2.55, 'parole', 'blue'), say(1150, 2.55, 'pause', 'grey'), say(1600, 2.55, 'parole', 'blue'), say(2110, 2.7, 'toux', 'blue')] },
      metrics: { VAD: '–', START: '–', END: '–' } },
    { name: 'Le volume d\'un chunk', text: "Première idée, l'<i>energy gate</i> : mesurer le volume du chunk. Le RMS est la taille moyenne de ses échantillons (la racine de la moyenne de leurs carrés), entre 0 et 1. On le lit en dBFS : 20 × log10(RMS), où log10 compte les divisions par 10 : RMS 1 donne 0 dBFS, 0,1 donne −20, 0,01 donne −40. La parole (RMS 0,2) est à −14 dBFS, le silence (0,002) à −54. Règle : parole si le chunk dépasse <b>−40 dBFS</b>.",
      show: ['user', 'agent', 'energy'], badge: { agent: 'volume > −40 ?' },
      chart: { energy: [...line(-40, 'seuil −40', 2790, 2.5), DB, say(600, -26, 'parole : −14', 'blue'), say(2500, -64, 'silence : −54', 'blue')] },
      metrics: { VAD: 'energy gate' } },
    { name: 'La toux passe aussi', text: "La toux, un chunk très fort (RMS 0,36), donne −9 dBFS : elle passe le seuil, comme un clavier, une porte ou la rue. Le volume dit « il y a du bruit », pas « quelqu'un parle ». Le dépôt est net : pas d'energy gate seul en production.",
      show: ['user', 'agent', 'energy'], state: { agent: 'hot' }, badge: { agent: 'toux = parole' },
      chart: { energy: [...line(-40, 'seuil −40', 2790, 2.5), DB, { seg: [[2110, -54], [2110, -9]], color: 'red' }, { dot: [2110, -9], color: 'red', r: 5 }, say(2180, -13, 'toux : −9', 'red', 'start')] },
      metrics: { VAD: ['energy : toux acceptée', 'bad'] } },
    { name: 'Un VAD appris : une probabilité', text: "Un VAD appris, comme Silero VAD (un petit réseau d'un million de paramètres, environ 1 ms de calcul par chunk), a été entraîné à reconnaître la voix. Il rend une <b>probabilité</b> de parole par chunk ; on décide « parole » au-dessus de 0,5. Ici la toux reçoit 0,2 (chiffre inventé) : rejetée. Mesure citée par le dépôt : en tolérant 5 % de fausses alertes, Silero attrape 87,7 % de la parole, l'ancien WebRTC VAD 50 %.",
      show: ['user', 'agent', 'prob'], state: { agent: 'ok' }, badge: { agent: 'proba > 0,5 ?' },
      chart: { prob: [...line(0.5, 'seuil 0,5', 2790, 0.04), PROB, say(600, 0.72, 'parole : 0,92', 'blue'), { dot: [2110, 0.2], color: 'green', r: 5 }, say(2180, 0.24, 'toux : 0,2', 'green', 'start')] },
      metrics: { VAD: ['Silero : toux rejetée', 'good'] } },
    { name: 'START après 250 ms de parole', text: "Un chunk de parole ne suffit pas à ouvrir un tour : on attend 250 ms de parole (<i>minimum speech duration</i>), pour ignorer les bruits courts. Avec des chunks de 20 ms il en faut 13 : 13 × 20 = 260 ms. La parole commence à 200 ms, donc <b>START à 460 ms</b>. Pour ne pas perdre le début du premier mot, l'agent garde toujours en mémoire les 300 dernières ms (<i>pre-roll buffer</i>) : il reprend à 460 − 300 = 160 ms, avant le début de la parole.",
      show: ['user', 'agent', 'prob'], state: { agent: 'ok' }, badge: { agent: 'START' }, flow: [['user', 'agent']],
      chart: { prob: [...line(0.5, 'seuil 0,5', 2790, 0.04), { area: [[160, 0], [160, 1.08], [460, 1.08], [460, 0]], color: 'green' }, PROB, mark(460, 1.08, 'green'), say(500, 0.76, 'START', 'green', 'start'), say(500, 0.62, '460 ms', 'green', 'start'), say(500, 0.34, 'pre-roll', 'green', 'start'), say(500, 0.2, 'dès 160 ms', 'green', 'start')] },
      metrics: { START: ['460 ms', 'good'] } },
    { name: 'END : compter le silence', text: "Pour la fin, un compteur. Une fois le tour ouvert, chaque chunk sans parole lui ajoute 20 ms ; un chunk de parole le remet à zéro. Quand il atteint le <i>silence hangover</i> (l'attente après la parole, ici 500 ms), c'est <b>END</b>. La pause de 300 ms le fait monter à 300, puis il retombe : pas de END. Le silence final commence à 1900 ms : END à 1900 + 500 = <b>2400 ms</b>.",
      show: ['user', 'agent', 'turn'], state: { agent: 'ok' }, badge: { agent: 'END : répond' },
      chart: { turn: [...line(500, 'hangover 500 ms', 1600, 30, 'middle'), ...spoken, count([0, 0], [1000, 0], [1300, 300], [1300, 0], [1900, 0], [2400, 500]), mark(460, 640, 'green'), say(490, 330, 'START', 'green', 'start'), mark(2400, 640, 'green'), say(2400, 670, 'END à 2400 ms', 'green'), say(1290, 330, '300', 'ink', 'end')] },
      metrics: { END: ['2400 ms', 'good'] } },
    { name: 'La toux remet le compteur à zéro', text: "Même phrase avec l'energy gate. À 2100 ms le compteur est à 200 ms ; la toux, prise pour de la parole, le remet à zéro. Le silence repart à 2120 ms : END à 2120 + 500 = <b>2620 ms</b>, soit 220 ms de retard pour une seule toux. Dans un lieu bruyant, le END peut ne jamais venir.",
      show: ['user', 'agent', 'turn'], state: { agent: 'hot' }, badge: { agent: 'END en retard' },
      chart: { turn: [...line(500, 'hangover 500 ms', 1600, 30, 'middle'), ...spoken, count([0, 0], [1000, 0], [1300, 300], [1300, 0], [1900, 0], [2100, 200], [2100, 0], [2120, 0], [2620, 500]), mark(460, 640, 'green'), say(490, 330, 'START', 'green', 'start'), mark(2620, 640, 'red'), say(2850, 670, 'END à 2620 ms', 'red', 'end'), say(2080, 270, 'toux', 'red', 'end')] },
      metrics: { VAD: ['energy gate', 'bad'], END: ['2620 ms', 'bad'] } },
    { name: 'Hangover trop court', text: "Retour au VAD appris, avec un hangover de 200 ms : le compteur l'atteint à 1200 ms, en pleine pause. L'agent coupe la parole et répond à une demi-phrase ; la suite devient un second tour. Trop long, à l'inverse, il semble lent : le dépôt conseille 500 à 800 ms. Et pour « hmm, attends… » suivi d'un long silence, aucun réglage ne va : on ajoute un détecteur de fin de tour <b>sémantique</b>, un modèle qui regarde aussi les mots et l'intonation.",
      show: ['user', 'agent', 'turn'], state: { agent: 'hot' }, badge: { agent: 'coupe la parole' },
      chart: { turn: [...line(200, 'hangover 200 ms', 1600, -75, 'middle'), ...spoken, count([0, 0], [1000, 0], [1200, 200], [1200, 0], [1900, 0], [2100, 200], [2100, 0]), mark(460, 640, 'green'), say(490, 400, 'START', 'green', 'start'), mark(1200, 640, 'red'), say(1240, 480, 'END à 1200 ms', 'red', 'start'), mark(2100, 640, 'red'), say(2140, 360, '2e END', 'red', 'start')] },
      metrics: { VAD: ['Silero', 'good'], END: ['1200 ms : trop tôt', 'bad'] } },
    { name: 'Le flush trick', text: "Après END, il reste à transcrire. Un modèle de transcription (<i>speech-to-text</i>, STT) en flux garde un retard voulu, le <i>look-ahead</i> : il veut 500 ms de son d'avance avant d'écrire. L'attendre coûte 500 ms de plus. Le <i>flush trick</i> : à END, on lui ordonne de vider tout de suite ce qu'il a en mémoire. Comme il traite le son 4 fois plus vite que le temps réel, ces 500 ms passent en 500 / 4 = <b>125 ms</b>.",
      show: ['user', 'agent', 'wait'], state: { agent: 'ok' }, badge: { agent: 'flush' },
      chart: { wait: [{ bar: [1, 500], width: 0.7, color: 'grey', label: '500 ms' }, { bar: [2, 125], width: 0.7, color: 'green', label: '125 ms' }, say(1, -80, 'attendre', 'ink'), say(1, -205, 'le look-ahead', 'grey'), say(2, -80, 'flush', 'ink'), say(2, -205, '500 / 4', 'grey')] },
      metrics: { END: ['2400 ms', 'good'] } },
  ],
}
}
