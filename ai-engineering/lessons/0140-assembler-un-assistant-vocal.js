// The scene of the lesson: one turn of a voice assistant followed from the microphone to the first sound of the answer.
// From the repo's lesson and its code/main.py (a simulation with stub models, read here, not run): the seven components ; the turn
// « set a timer for five minutes » → set_timer(seconds=300) → « Sure, setting a 5 minute timer. » ; the microphone's 85 chunks of 20 ms
// (5 silent, 60 of speech, 20 silent) ; a pre-roll of 300 ms (15 chunks) ; a turn closed after 400 ms of silence (the lesson's text says 500) ;
// the stubs' programmed delays: STT 80 ms + 50 ms per second of audio, LLM 120 ms, tool 10 ms, TTS first audio 100 ms ; the target of 800 ms ;
// the sum the code prints, silence + STT + LLM + TTS (the tool's 10 ms are left out of it).
// Recomputed here with python: speech from 5 × 20 = 100 ms to 65 × 20 = 1300 ms, turn closed at 1700 ms ; STT on 1.7 s of audio: 80 + 50 × 1.7 = 165 ms ;
//   400 + 165 + 120 + 100 = 785 ms ; with 500 ms of silence: 885 ms.
// Invented here: the VAD that fires 60 ms late, at 160 ms (step 3).
// The picture: the user, the laptop (microphone, VAD, loudspeaker), three servers (STT, LLM, TTS) and the timer as their models ; the microphone's sound
// as a waveform on a time axis ; what travels as a token ; each delay as a bar. Blue = what you say, green = the tool call, yellow = the assistant's answer,
// red = lost or cancelled, grey = silence and the rest.
// px(x, y): a place on screen in pixels, x to the right, y downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const sound = (from, to, height, color) => ({ curve: Array.from({ length: 301 }, (_, i) => { const t = from + (to - from) * i / 300; return [t, 1.4 + height * Math.sin(2 * Math.PI * t / 100)] }), color })
const cut = (x, color = 'grey') => ({ seg: [[x, 0], [x, 2.6]], dash: true, color })
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const TURN = [sound(0, 100, 0.02, 'grey'), sound(100, 1300, 0.9, 'blue'), sound(1300, 1700, 0.02, 'grey')]
const PIPE = ['user', 'laptop', 'stt', 'llm', 'tts', 'tool']
const token = (text, color, label) => ({ at: px(0, 545), kind: 'token', size: 1.2, text, color, label })
window.SCENE = {
  nodes: {
    user: { at: px(-140, 0), kind: 'person', size: 2.2, label: 'Toi' },
    laptop: { at: px(30, 0), kind: 'laptop', size: 1.5, label: 'micro · VAD · haut-parleur' },
    stt: { at: px(-140, 235), kind: 'server', color: 'blue', label: 'STT' },
    llm: { at: px(0, 235), kind: 'server', label: 'LLM' },
    tts: { at: px(140, 235), kind: 'server', color: 'yellow', label: 'TTS' },
    tool: { at: px(0, 420), kind: 'meter', size: 1.3, color: 'green', label: 'outil : set_timer' },
    heard: token('set a timer for five minutes', 'blue', 'le texte transcrit'),
    call: token('set_timer(seconds=300)', 'green', 'le tool call'),
    reply: token('Sure, setting a 5 minute timer.', 'yellow', 'la réponse écrite'),
    mic: { at: px(0, 300), kind: 'chart', w: 9, h: 4.5, x: [0, 1700], y: [0, 3.2], ticks: { x: [100, 1300, 1700] }, axes: { x: 'ms' }, draw: [], label: 'ce que le micro entend' },
    sum: { at: px(0, 300), kind: 'chart', w: 9, h: 4.5, x: [0.4, 4.6], y: [0, 520], ticks: { y: [100, 200, 300, 400] }, axes: { y: 'ms' }, draw: ['silence', 'STT', 'LLM', 'TTS'].map((label, i) => ({ text: [i + 1, -42], label })), label: 'de ta dernière syllabe au premier son' },
  },
  links: [['user', 'laptop', 'both'], ['laptop', 'stt'], ['stt', 'llm'], ['llm', 'tool', 'both'], ['llm', 'tts'], ['tts', 'laptop']],
  metrics: ['Chrono', 'Étage', 'Cible'],
  legend: { 'ce que tu dis': '#1d5fbf', 'appel d\'outil': '#2e7d32', 'réponse': '#b7791f' },
  steps: [
    { name: 'Sept pièces pour un tour de parole', text: 'Un assistant vocal enchaîne des pièces que tu connais. Sur le portable : le micro, le <i>VAD</i> (il dit « parole » ou « silence »), le haut-parleur et la gestion des coupures. Puis trois modèles : le <i>STT</i> (<i>speech-to-text</i>, la parole devient texte), le <i>LLM</i> avec ses outils, le <i>TTS</i> (<i>text-to-speech</i>, le texte devient voix). Cible du dépôt : premier son de la réponse moins de <b>800 ms</b> après ta dernière syllabe. On suit un seul tour : « set a timer for five minutes ».',
      show: PIPE, badge: { user: 'set a timer…' },
      metrics: { Chrono: '–', 'Étage': '–', Cible: '800 ms' } },
    { name: 'Le micro livre des morceaux de 20 ms', text: 'Le micro livre le son par morceaux (<i>chunks</i>) de 20 ms, à 16 000 mesures par seconde. Dans la simulation du dépôt : 5 morceaux de silence, 60 de parole, 20 de silence, soit 85 × 20 = 1 700 ms. Tu parles donc de 100 ms à 1 300 ms. Le VAD regarde chaque morceau : tant qu\'il dit « silence », rien ne part vers le STT. Sans cette porte, un STT comme Whisper invente du texte sur du silence.',
      show: ['mic'], chart: { mic: [...TURN, cut(100), say(100, 2.85, 'VAD : parole', 'blue', 'start'), say(1500, 2.0, 'silence', 'grey')] },
      metrics: { 'Étage': 'micro + VAD' } },
    { name: 'Pre-roll : ne pas perdre le premier mot', text: 'Un VAD réel se déclenche un peu tard. Exemple inventé : à 160 ms au lieu de 100. Si on n\'enregistre qu\'à partir de là, les 60 premières ms de ta phrase sont perdues : le « hey » saute. Parade : le <i>pre-roll</i>. On garde en permanence les 300 dernières ms (15 morceaux) ; quand le VAD se déclenche, on les colle devant. Ici tout ce qui précède 160 ms est récupéré, début du mot compris.',
      show: ['mic'], chart: { mic: [...TURN, cut(100), cut(160, 'red'), { seg: [[0, 2.75], [160, 2.75]], color: 'blue' }, say(180, 2.85, 'pre-roll : gardé', 'blue', 'start'), say(180, 0.25, 'VAD à 160 ms', 'red', 'start')] },
      metrics: { 'Étage': 'pre-roll' } },
    { name: 'End-pointing : décider que tu as fini', text: 'Tu te tais à 1 300 ms. Une pause ou la fin ? L\'assistant ne peut pas le savoir tout de suite : il attend un silence continu. Le code du dépôt compte 20 morceaux silencieux, soit <b>400 ms</b>, et clôt le tour à 1 700 ms. Cette décision s\'appelle l\'<i>end-pointing</i>. Ces 400 ms sont déjà de la latence : le chrono tourne depuis ta dernière syllabe, et rien d\'autre n\'a encore commencé.',
      show: ['mic'], chart: { mic: [...TURN, cut(1300), cut(1700), { seg: [[1300, 2.75], [1700, 2.75]], color: 'red' }, say(1500, 2.95, '400 ms', 'red'), say(1280, 0.25, 'tu te tais', 'grey', 'end'), say(1650, 0.55, 'tour clos', 'ink', 'end')] },
      metrics: { Chrono: '400 ms', 'Étage': 'silence' } },
    { name: 'STT : le son devient texte', text: 'Le tour capturé (1,7 s de son) part au STT, qui rend le texte : « set a timer for five minutes ». Dans la simulation, le STT coûte 80 ms, plus 50 ms par seconde de son : 80 + 50 × 1,7 = <b>165 ms</b>. Le chrono passe à 400 + 165 = 565 ms. Un vrai STT en streaming transcrit pendant que tu parles et ne laisse que la fin à faire.',
      show: [...PIPE, 'heard'], state: { stt: 'on' }, badge: { stt: '165 ms' }, flow: [{ path: ['user', 'laptop', 'stt'], kind: 'ce que tu dis' }],
      metrics: { Chrono: '565 ms', 'Étage': 'STT' } },
    { name: 'LLM : décider, et appeler un outil', text: 'Le LLM lit le texte. Il ne sait pas compter le temps : il écrit un <i>tool call</i>, une demande d\'appel de fonction, <b>set_timer(seconds=300)</b> (5 minutes = 300 secondes). Comme dans la boucle d\'un agent, c\'est le programme qui exécute l\'outil et rend le résultat au LLM. Puis le LLM écrit sa réponse. Simulation : 120 ms pour le LLM, soit 685 ms au chrono (et 10 ms pour l\'outil, que le total du dépôt ne compte pas).',
      show: [...PIPE, 'call'], state: { tool: 'ok' }, badge: { llm: '120 ms', tool: '5 min lancées' }, flow: [{ path: ['stt', 'llm'], kind: 'ce que tu dis' }, { path: ['llm', 'tool'], kind: 'appel d\'outil' }],
      metrics: { Chrono: '685 ms', 'Étage': 'LLM + outil' } },
    { name: 'TTS : le premier son sort', text: 'La réponse écrite, « Sure, setting a 5 minute timer. », part au TTS. On n\'attend pas la phrase audio entière : dès le premier morceau de son, le haut-parleur joue. Simulation : <b>100 ms</b> jusqu\'au premier son. Chrono : 685 + 100 = 785 ms. Un vrai système envoie même le texte au TTS avant que le LLM ait fini d\'écrire (le dépôt dit : après 20 tokens).',
      show: [...PIPE, 'reply'], badge: { tts: '100 ms', user: 'entend la réponse' }, flow: [{ path: ['llm', 'tts', 'laptop', 'user'], kind: 'réponse' }],
      metrics: { Chrono: ['785 ms', 'good'], 'Étage': 'TTS' } },
    { name: 'Le budget : où partent les 785 ms', text: 'Silence 400 + STT 165 + LLM 120 + TTS 100 = <b>785 ms</b> : sous la cible de 800, de justesse. Plus de la moitié est de l\'attente pure, le silence de l\'end-pointing. Avec 500 ms de silence, la valeur que donne le texte du dépôt, on arrive à 885 ms : cible ratée sans avoir touché à un seul modèle. Baisser ce silence fait gagner du temps, mais coupe ceux qui marquent une pause au milieu d\'une phrase.',
      show: ['sum'], chart: { sum: [...[400, 165, 120, 100].map((v, i) => ({ bar: [i + 1, v], width: 0.55, color: i ? 'grey' : 'red', label: String(v) })), say(3.3, 470, 'total 785 ms · cible 800')] },
      metrics: { Chrono: ['785 ms', 'good'], 'Étage': 'bilan' } },
    { name: 'Barge-in : tu le coupes, il se tait', text: 'Pendant que l\'assistant parle, le micro reste ouvert. Si le VAD entend ta voix (un <i>barge-in</i>), trois choses partent d\'un coup : arrêter le haut-parleur, annuler le TTS, annuler le LLM qui écrit encore. Puis un nouveau tour commence. Si on oublie d\'annuler le LLM, il continue d\'alimenter le TTS et l\'assistant te parle dessus.',
      show: PIPE, cut: ['llm>tts', 'tts>laptop', 'llm>tool'], state: { llm: 'hot', tts: 'hot', laptop: 'on' }, badge: { laptop: 'VAD : parole', llm: 'annulé', tts: 'annulé', user: 'attends !' }, flow: [{ path: ['user', 'laptop'], kind: 'ce que tu dis' }],
      metrics: { Chrono: '–', 'Étage': 'nouveau tour' } },
  ],
}
}
