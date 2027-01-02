// The scene of the lesson: where the kept frames of a video go, and how an answer given in seconds is scored.
// From the repo's lesson and its code: the sampling rule (frames of a second = round(budget × its motion ÷ total motion), at least 1, at most 4,
// spread evenly inside the second ; a uniform sampler puts frame i at (i + 0.5) × duration ÷ n) ; the three true events (jump 4.0–4.5, turn 6.0–6.5,
// sit 8.5–9.5) and the three answers (4.1–4.7, 5.8–6.2, 9.2–9.6) ; the score IoU = shared time ÷ time from the earliest start to the latest end,
// counted as found from 0.3 ; 64 tokens per frame after a 3 × 3 pooling of 576.
// INVENTED here: the 10-second video of a cat, its motion per second [0.2 ×4, 0.8, 0.2, 0.6, 0.2 ×3] and the budget of 15 frames
// (the repo's own demo asks for 12 frames and gets 15, because of the « at least 1 »).
// Recomputed with python: total motion 3.0 ; 15 × 0.8 ÷ 3 = 4, 15 × 0.6 ÷ 3 = 3, 15 × 0.2 ÷ 3 = 1 ; 1×8 + 4 + 3 = 15 ; 10 ÷ 15 = 0.667 ;
//   uniform frames on the jump: 4.333 only ; dynamic: 4.125 and 4.375 ; 15 × 64 = 960 ;
//   IoU jump 0.4 ÷ 0.7 = 0.571, turn 0.2 ÷ 0.7 = 0.286, sit 0.3 ÷ 1.1 = 0.273 ; found 1 of 3.
// The picture: the video is a line of seconds, a true event a green band, a kept frame a dot, the motion of a second a yellow bar,
// the model's answer a blue line, a score a bar against the threshold. Green = what really happened, blue = the model's answer,
// yellow = motion, red = an answer that does not count.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color = 'ink', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const EVENTS = [['saut', 4, 4.5], ['demi-tour', 6, 6.5], ['assis', 8.5, 9.5]]
const events = EVENTS.flatMap(([label, a, b]) => [{ area: [[a, 0], [b, 0], [b, 2.25], [a, 2.25]], color: 'green' }, say((a + b) / 2, 2.42, label, 'green')]).concat(say(10.4, -0.52, 'secondes', 'ink', 'end'))
const MOTION = [0.2, 0.2, 0.2, 0.2, 0.8, 0.2, 0.6, 0.2, 0.2, 0.2], COUNT = [1, 1, 1, 1, 4, 1, 3, 1, 1, 1]
const motion = (labels) => MOTION.map((m, s) => ({ bar: [s + 0.5, m], width: 0.8, color: 'yellow', label: labels(m, s) }))
const UNIFORM = Array.from({ length: 15 }, (_, i) => (i + 0.5) * 10 / 15)
const DYNAMIC = COUNT.flatMap((n, s) => Array.from({ length: n }, (_, j) => s + (j + 0.5) / n))
const row = (times, y, label) => [...times.map((t) => ({ dot: [t, y], color: 'ink', r: 4.5 })), ...(label ? [say(0, y + 0.2, label, 'ink', 'start')] : [])]
const mark = (x) => ({ seg: [[x, 0], [x, 3]], color: 'grey', dash: true })
const TRUE = { seg: [[4, 2.5], [4.5, 2.5]], color: 'green', label: 'vrai : 4,0 → 4,5 s' }, ANSWER = { seg: [[4.1, 1.8], [4.7, 1.8]], color: 'blue', label: 'réponse : 4,1 → 4,7 s' }
const SCORES = [['saut', 0.57, 'compté', 'ink'], ['demi-tour', 0.29, 'raté', 'red'], ['assis', 0.27, 'raté', 'red']]
window.SCENE = {
  nodes: {
    line: { at: [0, 0], kind: 'chart', w: 9.6, h: 6, x: [-0.4, 10.4], y: [-0.62, 2.7], ticks: { x: [0, 2, 4, 6, 8, 10] }, draw: [] },
    zoom: { at: [0, 0], kind: 'chart', w: 9.6, h: 6, x: [3.85, 4.85], y: [0, 3], ticks: { x: [4, 4.1, 4.5, 4.7] }, axes: { x: 'secondes' }, draw: [] },
    score: { at: [0, 0], kind: 'chart', w: 9.6, h: 6, x: [0.4, 4.3], y: [-0.22, 0.75], draw: [] },
  },
  metrics: ['Images gardées', 'Images sur le saut', 'Score'],
  legend: { 'ce qui s\'est passé': '#2e7d32', 'réponse du modèle': '#1d5fbf', 'mouvement': '#b7791f', 'réponse ratée': '#c4242a' },
  steps: [
    { name: 'Répondre par deux secondes', text: 'Une vidéo de 10 secondes d\'un chat (exemple inventé). Trois choses s\'y passent : il saute de 4,0 à 4,5 s, fait demi-tour de 6,0 à 6,5 s, s\'assoit de 8,5 à 9,5 s. Le <i>temporal grounding</i> (situer dans le temps), c\'est répondre à « quand saute-t-il ? » par un début et une fin en secondes, pas par « vers le milieu ».',
      show: ['line'], chart: { line: events },
      metrics: { 'Images gardées': '–', 'Images sur le saut': '–', Score: '–' } },
    { name: 'Uniforme : une image toutes les 0,67 s', text: 'Le modèle ne lit pas toutes les images : on en garde ici 15 (le budget). Le plus simple est de les espacer également : 10 ÷ 15 = une image toutes les 0,67 s. Le saut dure 0,5 s, moins que cet écart : <b>une seule</b> image tombe dessus, celle de 4,33 s. Avec une image, le modèle voit le chat en l\'air, mais ni le départ ni l\'arrivée.',
      show: ['line'], chart: { line: [...events, ...row(UNIFORM, 1.3, 'uniforme')] },
      metrics: { 'Images gardées': '15', 'Images sur le saut': ['1', 'bad'] } },
    { name: 'Mesurer le mouvement', text: 'Pour chaque seconde, on mesure combien l\'image change (la différence entre deux images qui se suivent), ramené à une note entre 0 et 1. Ici 0,2 quand le chat ne fait presque rien, <b>0,8</b> pendant la seconde du saut, 0,6 pendant celle du demi-tour. S\'asseoir est un geste lent : 0,2, comme le calme. Total des dix notes : 3,0.',
      show: ['line'], chart: { line: [...events, ...motion((m) => String(m).replace('.', ',')), ...row(UNIFORM, 1.3, 'uniforme')] } },
    { name: 'Partager les 15 images', text: 'La règle du dépôt : images d\'une seconde = budget × son mouvement ÷ mouvement total, arrondi, avec au moins 1 et au plus 4. Seconde du saut : 15 × 0,8 ÷ 3,0 = <b>4</b>. Demi-tour : 15 × 0,6 ÷ 3,0 = 3. Secondes calmes : 15 × 0,2 ÷ 3,0 = 1. Total : 8 + 4 + 3 = 15.',
      show: ['line'], chart: { line: [...events, ...motion((m, s) => `${COUNT[s]}`), ...row(UNIFORM, 1.3, 'uniforme')] } },
    { name: 'Les mêmes 15 images, ailleurs', text: 'C\'est le <i>dynamic FPS</i> (un nombre d\'images par seconde qui change en cours de route). Les 4 images de la seconde 4 sont à 4,125, 4,375, 4,625 et 4,875 s : une toutes les 0,25 s, et <b>deux</b> sur le saut. Le coût n\'a pas bougé : à 64 tokens par image (chiffre du dépôt), 15 × 64 = 960 tokens dans les deux cas.',
      show: ['line'], chart: { line: [...events, ...motion((m, s) => `${COUNT[s]}`), ...row(UNIFORM, 1.3, 'uniforme'), ...row(DYNAMIC, 1.8, 'selon le mouvement')] },
      metrics: { 'Images sur le saut': ['2', 'good'] } },
    { name: 'Le rang ne donne plus l\'heure', text: 'Des images n° 1 à n° 4, il passe 3 secondes ; des n° 4 à n° 8, il en passe 1,4. Un modèle qui ne connaît que le rang d\'une image ne peut donc pas répondre en secondes. D\'où la position réglée sur l\'heure de l\'image, vue avec Qwen-VL : chaque token porte « 4,125 s », pas « image n° 5 ».',
      show: ['line'], chart: { line: [...events, ...row(DYNAMIC, 1.8), say(0.5, 2.02, 'n° 1'), say(3.5, 2.02, 'n° 4'), say(4.875, 2.02, 'n° 8'),
        { arrow: [[0.5, 1.5], [3.5, 1.5]], label: null }, say(2, 1.27, '3 s'), { arrow: [[3.5, 1.1], [4.875, 1.1]], label: null }, say(4.2, 0.87, '1,4 s')] } },
    { name: 'La réponse du modèle', text: 'Le modèle répond dans un format qu\'un programme lit sans deviner : {"event": "jump", "start": 4.1, "end": 4.7}. On zoome sur le saut. La vérité va de 4,0 à 4,5 s, la réponse de 4,1 à 4,7 s : ni tout à fait juste, ni tout à fait fausse. Il faut un chiffre pour le dire.',
      show: ['zoom'], chart: { zoom: [mark(4), mark(4.1), mark(4.5), mark(4.7), TRUE, ANSWER] } },
    { name: 'IoU : le temps commun sur le temps couvert', text: 'Temps commun aux deux : de 4,1 à 4,5, soit 0,4 s. Temps couvert par l\'un ou l\'autre : de 4,0 à 4,7, soit 0,7 s. Le score est leur rapport, l\'<i>IoU</i> (<i>intersection over union</i>) : 0,4 ÷ 0,7 = <b>0,57</b>. Il vaut 1 pour une réponse parfaite, 0 quand les deux intervalles ne se touchent pas.',
      show: ['zoom'], chart: { zoom: [mark(4), mark(4.1), mark(4.5), mark(4.7), TRUE, ANSWER,
        { seg: [[4.1, 1.1], [4.5, 1.1]], label: 'commun : 0,4 s' }, { seg: [[4, 0.4], [4.7, 0.4]], label: 'couvert : 0,7 s' }] },
      metrics: { Score: 'IoU 0,57' } },
    { name: 'Le seuil : compté à partir de 0,3', text: 'Une réponse compte si son IoU atteint 0,3. Demi-tour : réponse 5,8 → 6,2 pour 6,0 → 6,5, soit 0,2 ÷ 0,7 = 0,29, raté de peu. Assis : 9,2 → 9,6 pour 8,5 → 9,5, soit 0,3 ÷ 1,1 = 0,27, raté. Le modèle a trouvé 1 moment sur 3 : un <i>recall</i> de <b>0,33</b>, alors qu\'aucune réponse n\'est à plus de 0,7 s de la vérité. Sur un geste d\'une demi-seconde, 0,2 s d\'écart suffit à rater.',
      show: ['score'], chart: { score: [...SCORES.flatMap(([name, v, tag, color], i) => [{ bar: [i + 1, v], width: 0.55, color: 'blue' }, say(i + 1, 0.12, String(v).replace('.', ',')), say(i + 1, -0.075, name), say(i + 1, -0.16, tag, color)]),
        { seg: [[0.4, 0.3], [4.3, 0.3]], dash: true }, say(4.28, 0.33, 'seuil 0,3', 'ink', 'end')] },
      metrics: { Score: ['1 sur 3', 'bad'] } },
  ],
}
}
