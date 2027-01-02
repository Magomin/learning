// The scene of the lesson: Janus-Pro's two visual encoders around one shared transformer, followed on three tiny images.
// From the repo's lesson: one tokenizer cannot serve understanding and generation, the understanding route (image → SigLIP → 2-layer MLP →
// shared body → text), the generation route (text → shared body → VQ codes → VQ decoder → pixels, an image to edit entering through VQ too),
// the keyword router of its code/main.py and two of its prompts (2 against 0, 1 against 1), and the figures it quotes for Janus against
// Janus-Pro: 1.3 and 7 billion parameters, 26 and 72 million pairs at stage 2, GenEval 0.61 and 0.80, DALL-E 3 at 0.67.
// Its MMMU figures are left out: the doc and the code of the repo do not agree on them.
// Everything else is an invented example, recomputed with node:
//   three images of 4 pixels (0 black … 9 white): dark cat [1, 2, 1, 2], dark dog [2, 1, 2, 1], light cat [8, 9, 8, 9]
//   VQ codebook: code 0 = 1, code 1 = 2, code 2 = 8, code 3 = 9 → codes [0, 1, 0, 1], [1, 0, 1, 0], [2, 3, 2, 3], decoded without error
//   toy semantic encoder: pattern = p1 − p2 + p3 − p4 → −2, +2, −2 ; mean brightness 1.5, 1.5, 8.5
//   redrawing from −2 alone: the mean of the two cats [4.5, 5.5, 4.5, 5.5], 3.5 off on every pixel of either cat
//   72 / 26 = 2.77
// The picture: each image and its codes as a grid of numbers, the semantic encoder as a plot (brightness across, pattern up) where the two
// cats share a line, SigLIP as a neuron, the shared transformer as a server, the prompt and the answer as tokens, the scores as bars.
// Blue = the understanding route (semantic), green = the generation route (VQ), red = what is lost or mixed up, grey = shared.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const grid = (p) => [[p[0], p[1]], [p[2], p[3]]]
const CAT = [1, 2, 1, 2], DOG = [2, 1, 2, 1], LIGHT = [8, 9, 8, 9], BOOK = [1, 2, 8, 9]
const codes = (p) => p.map((v) => BOOK.indexOf(v))
const pattern = (p) => p[0] - p[1] + p[2] - p[3], mean = (p) => (p[0] + p[1] + p[2] + p[3]) / 4
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const ANIMALS = [[CAT, 'chat sombre', 'start'], [DOG, 'chien sombre', 'start'], [LIGHT, 'chat clair', 'end']]
const DOTS = ANIMALS.flatMap(([p, label, anchor]) => [{ dot: [mean(p), pattern(p)] }, say(mean(p) + (anchor === 'end' ? -0.3 : 0.3), pattern(p) + 0.75, label, null, anchor)])
const LINES = [{ seg: [[0, -2], [10, -2]], color: 'blue', dash: true }, { seg: [[0, 2], [10, 2]], color: 'blue', dash: true }, say(9.9, -2.95, 'motif −2 : chat', 'blue', 'end'), say(9.9, 2.75, 'motif +2 : chien', 'blue', 'end')]
const LOST = [{ arrow: [[mean(LIGHT) - 0.3, -2], [0.12, -2]], color: 'red' }, say(0.3, -2.95, 'luminosité perdue', 'red', 'start')]
const bars = (list) => list.flatMap(([value, label, color, under], i) => [{ bar: [i + 1, value], width: 0.5, color, label }, say(i + 1, -0.07, under)])
const ALL = ['c1', 'd', 'c2']
window.SCENE = {
  nodes: {
    c1: { at: px(-122, 140), kind: 'matrix', cw: 30, rows: grid(CAT), label: 'chat sombre' },
    d: { at: px(0, 140), kind: 'matrix', cw: 30, rows: grid(DOG), label: 'chien sombre' },
    c2: { at: px(122, 140), kind: 'matrix', cw: 30, rows: grid(LIGHT), label: 'chat clair' },
    k1: { at: px(-122, 300), kind: 'matrix', cw: 30, rows: grid(codes(CAT)), label: 'ses codes' },
    kd: { at: px(0, 300), kind: 'matrix', cw: 30, rows: grid(codes(DOG)), label: 'ses codes' },
    k2: { at: px(122, 300), kind: 'matrix', cw: 30, rows: grid(codes(LIGHT)), label: 'ses codes' },
    plot: { at: px(0, 340), kind: 'chart', w: 7.2, h: 4.8, x: [0, 10], y: [-3.6, 3.6], ticks: { y: [-2, 2] }, axes: { x: 'luminosité', y: 'motif' } },
    img: { at: px(-125, 130), kind: 'matrix', cw: 28, rows: grid(LIGHT), label: 'image' },
    sem: { at: px(0, 130), kind: 'neuron', color: 'blue', label: 'SigLIP + MLP' },
    body: { at: px(0, 310), kind: 'server', color: 'grey', label: 'corps partagé' },
    txt: { at: px(125, 290), kind: 'token', text: 'un chat', color: 'blue', label: 'réponse' },
    ask: { at: px(-140, 290), kind: 'token', text: 'un chat clair', label: 'prompt' },
    gen: { at: px(125, 290), kind: 'matrix', cw: 28, rows: grid(codes(LIGHT)), label: 'codes VQ' },
    pix: { at: px(125, 130), kind: 'matrix', cw: 28, rows: grid(LIGHT), label: 'pixels' },
    w1: { at: px(-135, 130), kind: 'token', text: 'Sketch', color: 'green' },
    w2: { at: px(-15, 130), kind: 'token', text: 'a cat and then' },
    w3: { at: px(120, 130), kind: 'token', text: 'describe…', color: 'blue' },
    tab: { at: px(0, 320), kind: 'matrix', cw: 104, rows: [['prompt', 'comprendre', 'générer'], ['Describe…', 2, 0], ['Render…', 0, 1], ['Sketch…', 1, 1]], label: 'mots-clés comptés' },
    score: { at: px(0, 340), kind: 'chart', w: 7, h: 4.6, x: [0.4, 3.6], y: [0, 1], ticks: { y: [0.25, 0.5, 0.75] }, axes: { y: 'GenEval (0 à 1)' } },
  },
  links: [['img', 'sem'], ['sem', 'body'], ['body', 'txt'], ['ask', 'body'], ['body', 'gen'], ['gen', 'pix']],
  metrics: ['Comprendre', 'Redessiner', 'Calcul'],
  legend: { 'comprendre (sémantique)': '#1d5fbf', 'générer (VQ)': '#2e7d32', 'perdu, mêlé': '#c4242a' },
  steps: [
    { name: 'Un encodeur, deux métiers', text: 'Un modèle unifié fait deux métiers avec une image : la <b>comprendre</b> (image → texte) et la <b>générer</b> (texte → image). Chameleon, Transfusion et Show-o font passer l\'image par un seul encodeur pour les deux. Exemple inventé : trois images de 4 pixels, de 0 (noir) à 9 (blanc), où un chat a la colonne de gauche plus sombre que celle de droite, un chien l\'inverse.',
      show: ALL,
      metrics: { Comprendre: '–', Redessiner: '–', Calcul: '–' } },
    { name: 'Le tokenizer VQ garde les pixels', text: 'Rappel : un tokenizer <i>VQ</i> remplace chaque pixel par le numéro de la valeur la plus proche dans une table, le <i>codebook</i> (ici code 0 = 1, code 1 = 2, code 2 = 8, code 3 = 9). Le décodeur relit la table et retrouve chaque pixel : erreur <b>0</b>. Mais le chat sombre et le chien sombre ont les mêmes codes, 0 et 1, et les deux chats n\'en partagent aucun : les codes disent la couleur, pas l\'animal.',
      show: [...ALL, 'k1', 'kd', 'k2'], cells: { k1: { '0,*': 'hot', '1,*': 'hot' }, kd: { '0,*': 'hot', '1,*': 'hot' } }, badge: { kd: 'mêmes codes : 0 et 1' },
      metrics: { Comprendre: ['codes mêlés', 'bad'], Redessiner: ['erreur 0', 'good'], Calcul: '1, 2 → codes 0, 1' } },
    { name: 'L\'encodeur sémantique garde le sens', text: 'Un encodeur <i>sémantique</i> (« qui porte le sens ») comme SigLIP, de la famille de CLIP, est entraîné à rapprocher une image de sa légende : il sort ce que l\'image montre. Notre jouet sort un seul nombre, le motif : p1 − p2 + p3 − p4. Chat sombre : 1 − 2 + 1 − 2 = <b>−2</b> ; chat clair : 8 − 9 + 8 − 9 = −2 aussi ; chien : +2. Les deux chats sont sur la même ligne : comprendre devient facile.',
      show: ['plot'], chart: { plot: [...LINES, ...DOTS] },
      metrics: { Comprendre: ['chats : −2 et −2', 'good'], Redessiner: '–', Calcul: '8 − 9 + 8 − 9 = −2' } },
    { name: 'Mais il ne sait plus redessiner', text: 'Pour générer, il faudrait refaire les pixels à partir de −2. Or −2, c\'est le chat sombre <b>et</b> le chat clair : la luminosité a disparu. Un décodeur ne peut que deviner, par exemple la moyenne des deux, [4,5 ; 5,5 ; 4,5 ; 5,5] : <b>3,5</b> d\'erreur sur chaque pixel, pour l\'un comme pour l\'autre. Aucun des deux encodeurs ne fait bien les deux métiers.',
      show: ['plot'], chart: { plot: [...LINES, ...LOST, ...DOTS] },
      metrics: { Redessiner: ['erreur 3,5', 'bad'], Calcul: '(1 + 8) / 2 = 4,5' } },
    { name: 'Janus : comprendre passe par SigLIP', text: 'L\'idée de Janus puis de Janus-Pro (DeepSeek) : ne plus choisir. Pour une question sur une image, l\'image passe par SigLIP, puis par un petit MLP de deux couches qui met ses vecteurs à la taille du transformer. Ce transformer, le <b>corps partagé</b>, lit ces vecteurs et la question, et écrit la réponse mot après mot. Ici : motif −2, réponse « un chat ».',
      show: ['img', 'sem', 'body', 'txt'], badge: { sem: 'motif −2' }, state: { sem: 'on' },
      flow: [{ path: ['img', 'sem', 'body', 'txt'], kind: 'comprendre (sémantique)' }],
      metrics: { Comprendre: ['par SigLIP', 'good'], Redessiner: '–', Calcul: '−2 → « un chat »' } },
    { name: 'Générer passe par VQ', text: 'Pour « dessine un chat clair », le <b>même</b> transformer lit le prompt et écrit cette fois des codes VQ, un par un, comme il écrirait des mots : 2, 3, 2, 3. Le décodeur VQ relit le codebook : 8, 9, 8, 9, et SigLIP n\'a pas servi. Une image à retoucher entrerait elle aussi par le tokenizer VQ.',
      show: ['ask', 'body', 'gen', 'pix'], cells: { gen: { '0,*': 'ok', '1,*': 'ok' } }, link: { 'gen>pix': 'décodeur' },
      flow: [{ path: ['ask', 'body', 'gen', 'pix'], kind: 'générer (VQ)' }],
      metrics: { Comprendre: '–', Redessiner: ['par VQ', 'good'], Calcul: '2, 3 → 8, 9' } },
    { name: 'Qui choisit la route ?', text: 'Dans le vrai modèle, c\'est la tâche, marquée dans le prompt, qui choisit l\'entrée. Le code du dépôt en fait un jouet : il compte les mots-clés de deux listes (describe, what, why… contre draw, sketch, render…) et garde la plus forte. « Describe what\'s in this image » : 2 contre 0, comprendre. « Sketch a cat and then describe its breed » : 1 contre 1, <b>ambigu</b> ; le jouet fait alors passer l\'image par les deux encodeurs.',
      show: ['w1', 'w2', 'w3', 'tab'], badge: { w1: 'générer : 1', w3: 'comprendre : 1' }, cells: { tab: { '1,1': 'on', '2,2': 'ok', '3,1': 'on', '3,2': 'ok' } },
      metrics: { Comprendre: 'describe', Redessiner: 'sketch', Calcul: '1 contre 1 : ambigu' } },
    { name: 'Même plan, plus grand', text: 'Janus avait déjà ces deux entrées ; Janus-Pro garde le plan et change l\'échelle. D\'après le dépôt : 1,3 → 7 milliards de paramètres, et 26 → 72 millions de paires image-texte à l\'étape d\'entraînement qui mêle les deux métiers, soit 2,8 fois plus. Sur GenEval, un test qui note de 0 à 1 si l\'image générée suit son prompt, le score passe de 0,61 à <b>0,80</b>, devant les 0,67 qu\'il donne pour DALL-E 3. Le prix à payer : deux encodeurs à entraîner et à entretenir.',
      show: ['score'], chart: { score: bars([[0.61, '0,61', 'grey', 'Janus'], [0.67, '0,67', 'grey', 'DALL-E 3'], [0.8, '0,80', 'green', 'Janus-Pro']]) },
      metrics: { Comprendre: '–', Redessiner: ['GenEval 0,80', 'good'], Calcul: '72 / 26 = 2,8' } },
  ],
}
}
