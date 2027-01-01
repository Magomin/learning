// The scene of the lesson: from a click to a word. One tiny photo (two oranges, one apple) goes through SAM (2023), the Grounded SAM
// cascade, then SAM 3, which returns every matching mask in one pass; then the presence head, one concept per pass, and the RLE of a mask.
// From the repo's lesson: SAM = visual prompts only, Grounded SAM = detector (Grounding DINO) then SAM with errors that add up, SAM 3 (Meta,
// Nov 2025) = a short noun phrase in, all matching masks and instance ids out (Promptable Concept Segmentation), the presence head that
// answers « is it here? » apart from « where? », one concept per forward pass, its splitter (commas, « and ») and its RLE format « 0x9;1x2 ».
// Every figure is an invented example, recomputed with node:
//   the 6 × 8 image: orange 0 = 4 pixels, orange 1 = 4 pixels, apple = 4 pixels
//   cascade: 0.9 × 0.9 = 0.81
//   presence head: the final score is taken here as candidate score × presence score, cut at 0.5 (the repo's lesson only says the two
//     questions are decoupled): oranges 0.90 × 0.95 = 0.86 and 0.80 × 0.95 = 0.76 ; bananas 0.60 × 0.05 = 0.03 ; apples 0.80 × 0.90 = 0.72
//   « oranges, apples and bananas » → 3 concepts → 2 + 1 + 0 = 3 masks
//   RLE of the mask of orange 0, read row after row: 0×9 ; 1×2 ; 0×6 ; 1×2 ; 0×29 → 5 runs, 9 + 2 + 6 + 2 + 29 = 48
// The picture: the photo and its masks as numbers between brackets, the prompts as tokens, the scores as bars, the outputs as tables.
// Yellow = a text prompt, blue = the pixels of a mask that comes out, green = a score that passes the threshold, red = no mask comes out.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',')
const IMG = ['········', '·oo···aa', '·oo···aa', '····oo··', '····oo··', '········'].map((row) => [...row])
const A = [[1, 1], [1, 2], [2, 1], [2, 2]], B = [[3, 4], [3, 5], [4, 4], [4, 5]]
const tint = (cells, state) => Object.fromEntries(cells.map(([r, c]) => [`${r},${c}`, state]))
const write = (cells, value, rows = IMG) => rows.map((row, r) => row.map((v, c) => (cells.some(([y, x]) => y === r && x === c) ? value : v)))
const MASK = IMG.map((row, r) => row.map((_, c) => (A.some(([y, x]) => y === r && x === c) ? 1 : 0)))
// run-length encoding of a mask read row after row: [value, length] pairs
const RUNS = MASK.flat().reduce((runs, v) => { const last = runs[runs.length - 1]; if (last && last[0] === v) last[1]++; else runs.push([v, 1]); return runs }, [])
// one candidate: its own score (grey), then that score × the presence score of its prompt (green if it passes 0.5, red if not)
const candidate = (x, name, score, presence) => [
  { bar: [x - 0.25, score], width: 0.42, color: 'grey', label: fr(score) },
  { bar: [x + 0.25, score * presence], width: 0.42, color: score * presence >= 0.5 ? 'green' : 'red', label: fr(score * presence) },
  { text: [x, -0.09], label: name }]
const scores = [
  ...candidate(1, 'orange 0', 0.9, 0.95), ...candidate(2.2, 'orange 1', 0.8, 0.95), ...candidate(3.4, 'banane ?', 0.6, 0.05),
  { seg: [[0.3, 0.5], [4.3, 0.5]], dash: true, color: 'grey' }, { text: [4.25, 0.55], label: 'seuil 0,5', anchor: 'end', color: 'grey' },
  { text: [1.6, -0.21], label: 'présence 0,95', color: 'green' }, { text: [3.4, -0.21], label: 'présence 0,05', color: 'red' },
  { text: [4.25, 1.24], label: 'gris : score du candidat', anchor: 'end', color: 'grey' }, { text: [4.25, 1.11], label: 'couleur : × présence', anchor: 'end' }]
window.SCENE = {
  nodes: {
    ask: { at: px(0, -10), kind: 'token', text: 'oranges', color: 'yellow' },
    askb: { at: px(0, -10), kind: 'token', text: 'bananas', color: 'yellow' },
    sent: { at: px(0, -10), kind: 'token', text: 'oranges, apples and bananas', color: 'yellow' },
    boxes: { at: px(0, 100), kind: 'matrix', cw: 56, rows: [['boîte', 'x1', 'y1', 'x2', 'y2'], ['orange', 1, 1, 2, 2]] },
    img: { at: px(0, 330), kind: 'matrix', cw: 36, rows: IMG, label: 'photo 6 × 8' },
    scores: { at: px(0, 330), kind: 'chart', w: 6.9, h: 5, x: [0.3, 4.3], y: [0, 1.3], ticks: { y: [0.5, 1] }, draw: [] },
    c1: { at: px(-110, 100), kind: 'token', text: 'oranges', color: 'yellow' },
    c2: { at: px(0, 100), kind: 'token', text: 'apples', color: 'yellow' },
    c3: { at: px(110, 100), kind: 'token', text: 'bananas', color: 'yellow' },
    table: { at: px(0, 330), kind: 'matrix', cw: 96, rows: [['concept', 'présence', 'masques'], ['oranges', '0,95', 2], ['apples', '0,90', 1], ['bananas', '0,05', 0]], label: '3 passages' },
    mask: { at: px(0, 215), kind: 'matrix', cw: 36, rows: MASK, label: 'masque de l\'orange 0' },
    rle: { at: px(0, 330), kind: 'matrix', cw: 58, rows: [RUNS.map(([v, n]) => `${v}×${n}`)], label: 'RLE' },
  },
  links: [['ask', 'boxes', false, 'détecteur'], ['boxes', 'img', false, 'SAM 2'], ['ask', 'img', false, 'SAM 3'], ['askb', 'scores', false, 'SAM 3'],
    ['sent', 'c1'], ['sent', 'c2', false, 'couper'], ['sent', 'c3'], ['c1', 'table'], ['c2', 'table', false, 'SAM 3'], ['c3', 'table']],
  metrics: ['Prompt', 'Modèles', 'Masques'],
  steps: [
    { name: 'Une demande en mots', text: 'Une photo : deux oranges et une pomme. Tu veux le <i>masque</i> de chaque orange, c\'est-à-dire la liste exacte de ses pixels (rappel : la segmentation d\'instances rend un masque par objet). Et tu veux le demander en mots, « oranges », sans avoir entraîné un modèle sur cette classe : c\'est la segmentation à <i>vocabulaire ouvert</i>. Exemple inventé pour tout suivre à la main : 6 × 8 pixels, o pour une orange, a pour la pomme (<i>apple</i>).',
      show: ['ask', 'img'], cut: ['ask>img'], badge: { img: '2 oranges · 1 pomme' },
      metrics: { Prompt: '« oranges »', 'Modèles': '–', Masques: '–' } },
    { name: 'SAM (2023) : un clic, un masque', text: 'Le premier SAM (<i>Segment Anything Model</i>) ne lit pas de texte. Son <i>prompt</i> (ce qu\'on lui donne pour dire quoi faire) est visuel : tu cliques un point (✚) ou tu traces une boîte, et il rend le masque de cet objet-là, en bleu. Pour la seconde orange, il faut un second clic. Et c\'est toi qui sais que c\'est une orange : lui découpe, il ne nomme rien.',
      show: ['img'], rows: { img: write([[1, 1]], '✚') }, cells: { img: tint(A, 'on') }, badge: { img: '1 clic → 1 masque' },
      metrics: { Prompt: '1 clic', 'Modèles': '1', Masques: '1 sur 2' } },
    { name: 'Grounded SAM : deux modèles à la suite', text: 'Pour partir du texte, on a placé un détecteur devant SAM. Grounding DINO lit « oranges » et rend des boîtes ; SAM découpe dans chaque boîte. C\'est une <i>cascade</i> : ce que le premier rate, le second ne le voit jamais. Ici le détecteur n\'a trouvé qu\'une orange : l\'autre, en rouge, n\'aura pas de masque. Les erreurs se multiplient : si chacun réussit 9 fois sur 10, la chaîne réussit 0,9 × 0,9 = <b>0,81</b> (chiffres inventés).',
      show: ['ask', 'boxes', 'img'], cut: ['ask>img'], cells: { boxes: { '1,*': 'on' }, img: { ...tint(A, 'on'), ...tint(B, 'hot') } },
      metrics: { Prompt: '« oranges »', 'Modèles': ['2 à la suite', 'bad'], Masques: ['1 sur 2', 'bad'] } },
    { name: 'SAM 3 : un seul passage', text: 'SAM 3 (Meta, novembre 2025) fait tout en une fois. Tu donnes l\'image et un <i>concept prompt</i>, un court groupe de mots comme « oranges ». Il rend le masque de <b>toutes</b> les oranges, chacun avec son numéro d\'instance : 0 et 1 ici. La pomme reste hors des masques. Cette tâche s\'appelle <i>Promptable Concept Segmentation</i> : plus de boîtes intermédiaires, plus de clic par objet.',
      show: ['ask', 'img'], rows: { img: write(B, 1, write(A, 0)) }, cells: { img: { ...tint(A, 'on'), ...tint(B, 'on') } },
      metrics: { 'Modèles': ['1', 'good'], Masques: ['2 sur 2 · n° 0 et 1', 'good'] } },
    { name: 'Presence head : est-ce que c\'est là ?', text: 'Demande « bananas » sur la même photo. Un candidat y ressemble un peu : score 0,60, au-dessus du seuil de 0,5. Seul, ce score donnerait un faux masque. La <i>presence head</i> répond à part à une autre question, pour l\'image entière : « y a-t-il une banane ici ? » Réponse : 0,05. Dans cet exemple inventé on multiplie : 0,60 × 0,05 = <b>0,03</b>, rejeté. Pour « oranges », présence 0,95 : 0,90 et 0,80 deviennent 0,86 et 0,76, gardés.',
      show: ['askb', 'scores'], chart: { scores },
      metrics: { Prompt: '« bananas »', Masques: ['0, et c\'est juste', 'good'] } },
    { name: 'Un concept par passage', text: 'Un concept prompt n\'est pas une phrase entière, et SAM 3 traite un seul concept par passage. « oranges, apples and bananas » en contient trois : on coupe aux virgules et aux « and », puis on lance le modèle une fois par morceau. Trois passages : 2 masques, 1 masque, 0 masque, soit <b>3</b> au total. Chaque masque garde son concept, son numéro d\'instance et son score.',
      show: ['sent', 'c1', 'c2', 'c3', 'table'], cells: { table: { '1,2': 'on', '2,2': 'on', '3,2': 'hot' } },
      metrics: { Prompt: '3 concepts', 'Modèles': '1, lancé 3 fois', Masques: '2 + 1 + 0 = 3' } },
    { name: 'Ranger un masque : le RLE', text: 'Un masque, c\'est un 0 ou un 1 par pixel : 48 nombres ici, des millions sur une vraie photo. On le lit ligne après ligne et on note des plages : 9 zéros, 2 uns, 6 zéros, 2 uns, 29 zéros. C\'est le <i>run-length encoding</i> (RLE) : <b>5 plages</b> au lieu de 48 nombres, et 9 + 2 + 6 + 2 + 29 = 48, rien n\'est perdu. Le même format sert pour SAM 3, SAM 2 et Grounded SAM : la suite de ton programme ne change pas quand tu changes de modèle.',
      show: ['mask', 'rle'], cells: { mask: tint(A, 'on'), rle: { '0,1': 'on', '0,3': 'on' } }, badge: { mask: '48 nombres', rle: '5 plages' },
      metrics: { Prompt: '–', 'Modèles': '–', Masques: '48 nombres → 5 plages' } },
  ],
}
}
