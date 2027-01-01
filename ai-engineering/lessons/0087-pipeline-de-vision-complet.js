// The scene of the lesson: one photo followed through a vision pipeline, from the upload to the JSON answer.
// From the repo's lesson and its code/main.py: the 600 x 400 image and its three boxes (60, 40, 240, 240) score 0.92,
// (300, 120, 540, 360) score 0.85, (120, 240, 270, 340) score 0.71; the clamp (max 0, min width and height); the 32-pixel minimum crop
// and the 224 x 224 resize of its docs; the contract (score in [0, 1], class_id >= 0); the 400 answer "cannot decode image";
// the CPU ranges (preprocess about 3 ms, detect 300 to 500 ms, classify 20 to 40 ms) and the GPU range of the detector (20 to 40 ms).
// Invented here: the shelf and its class names (lait, jus), boxes 3 (440, 40, 460, 52) and 4 (520, -30, 650, 90) with their scores,
// the score 1.3 of the contract step, and the timings 3 / 400 / 30 ms then 3 / 30 / 30 ms picked inside the repo's ranges.
// Computed: crops 180 x 200, 240 x 240, 150 x 100, 20 x 12, and 80 x 90 after the clamp; box 1 as (centre, size) = (420, 240, 240, 240);
// 3 + 400 + 30 = 433 ms, 400 / 433 = 92 %; 3 + 30 + 30 = 63 ms, 30 / 63 = 48 %, 433 / 63 = 6.9.
// The picture: the image is a plot in pixels (y downwards) with each box drawn on it, the detections a table, the contract a table,
// the timings bars; the client, the service and the two models are their models.
// Blue = what the step reads, red = what is wrong, green = what was put right, grey = left aside.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const BOXES = [[60, 40, 240, 240], [300, 120, 540, 360], [120, 240, 270, 340], [440, 40, 460, 52], [520, -30, 650, 90]]
const SCORES = ['0,92', '0,85', '0,71', '0,55', '0,64']
const rect = ([x1, y1, x2, y2], color, dash) => ({ curve: [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]], color, dash })
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// box n with its number in its middle
const box = (n, color) => [rect(BOXES[n], color), say((BOXES[n][0] + BOXES[n][2]) / 2, (BOXES[n][1] + BOXES[n][3]) / 2, String(n), color)]
const HEAD = ['n°', 'x1', 'y1', 'x2', 'y2', 'score', 'classe']
// the table of detections: the first `count` boxes, with the classes known so far
const table = (count, classes, fix = {}) => [HEAD, ...BOXES.map((b, n) => (n < count ? [n, ...(fix[n] || b), SCORES[n], classes[n] || '·'] : ['', '', '', '', '', '', '']))]
const CLAMPED = [520, 0, 600, 90]
const bars = (ms, colors, below) => ['prétraitement', 'detector', 'classifier'].flatMap((stage, n) => [{ bar: [0.7 + n * 1.3, ms[n]], color: colors[n], label: `${ms[n]} ms`, width: 0.8 }, say(0.7 + n * 1.3, below, stage)])
window.SCENE = {
  nodes: {
    phone: { at: px(0, 210), kind: 'phone', size: 1.3, label: 'Client' },
    det: { at: px(-125, 400), kind: 'neuron', size: 1.5, label: 'Detector' },
    cls: { at: px(125, 400), kind: 'neuron', size: 1.5, label: 'Classifier' },
    img: { at: px(0, 230), kind: 'chart', w: 7.5, h: 5, x: [0, 690], y: [400, -60], ticks: { x: [0, 300, 600], y: [0, 200, 400] }, axes: { x: 'x', y: 'y ↓' }, label: 'image 600 × 400',
      draw: [{ area: [[0, 0], [600, 0], [600, 400], [0, 400]], color: 'grey' }, { seg: [[0, 0], [600, 0]] }, { seg: [[600, 0], [600, 400]] }] },
    dets: { at: px(0, 485), kind: 'matrix', cw: 50, rows: table(0, []), label: 'détections' },
    contract: { at: px(0, 300), kind: 'matrix', cw: 124, rows: [['champ', 'reçu', 'verdict'], ['score', '0,92', 'accepté'], ['score', '1,3', 'refusé'], ['box', '420 240 240 240', 'accepté'], ['box, x2 > x1', '420 240 240 240', 'refusé']], label: 'contrat' },
    phone2: { at: px(-115, 320), kind: 'phone', size: 1.6, label: 'Client' },
    srv: { at: px(115, 320), kind: 'server', label: 'Service' },
    cpu: { at: px(0, 420), kind: 'chart', w: 8, h: 6, x: [0, 4], y: [0, 480], ticks: { y: [200, 400] }, axes: { y: 'ms' } },
    gpu: { at: px(0, 420), kind: 'chart', w: 8, h: 6, x: [0, 4], y: [0, 72], ticks: { y: [30, 60] }, axes: { y: 'ms' } },
  },
  links: [['phone', 'det', false, 'photo'], ['det', 'cls', false, 'boîtes'], ['cls', 'phone', false, 'JSON'], ['phone2', 'srv', 'both']],
  metrics: ['Détections', 'Classifiées', 'Temps total'],
  steps: [
    { name: 'Une chaîne, pas un modèle', text: 'Un produit de vision est une chaîne. Le client envoie une photo ; un <i>detector</i> (le modèle qui trouve les objets et rend une boîte autour de chacun) passe ses boîtes à un <i>classifier</i> (le modèle qui nomme ce qu\'il y a dans chaque boîte) ; la réponse repart en <i>JSON</i>, un texte structuré qu\'un programme sait lire. Les deux modèles coûtent le temps de calcul. Les bugs, eux, vivent entre les modèles. On suit une photo de rayon de 600 × 400 pixels, de bout en bout.',
      show: ['phone', 'det', 'cls'], flow: [['phone', 'det', 'cls', 'phone']],
      metrics: { 'Détections': '–', 'Classifiées': '–', 'Temps total': '–' } },
    { name: 'Le detector rend trois boîtes', text: 'La photo est décodée en une grille de pixels, puis le detector rend trois boîtes. Chacune tient en quatre nombres : (x1, y1) le coin en haut à gauche, (x2, y2) le coin en bas à droite, en pixels, y comptant vers le bas. Plus un score entre 0 et 1, sa confiance. La boîte 0 va de (60, 40) à (240, 240), score 0,92.',
      show: ['img', 'dets'], chart: { img: [...box(0, 'blue'), ...box(1, 'blue'), ...box(2, 'blue')] }, rows: { dets: table(3, []) },
      metrics: { 'Détections': '3', 'Classifiées': '0' } },
    { name: 'Découper, puis classer', text: 'Pour chaque boîte on découpe ce morceau de l\'image : le <i>crop</i>. Boîte 0 : 240 − 60 = 180 pixels de large, 240 − 40 = 200 de haut. Le classifier veut une taille fixe : chaque crop est redimensionné en 224 × 224, puis les trois partent ensemble, en un seul appel (un <i>batch</i>). Il rend un nom par crop (noms inventés ici) : lait, jus, lait.',
      show: ['img', 'dets'], chart: { img: [...box(1, 'grey'), ...box(2, 'grey'), ...box(0, 'blue'), say(150, 200, '180 × 200', 'blue')] },
      rows: { dets: table(3, ['lait', 'jus', 'lait']) }, cells: { dets: { '1,*': 'on', '1,6': 'ok', '2,6': 'ok', '3,6': 'ok' } },
      metrics: { 'Classifiées': '3' } },
    { name: 'Une boîte trop petite', text: 'Quatrième boîte (inventée), la n° 3 : (440, 40, 460, 52), soit 20 × 12 pixels. Agrandie en 224 × 224 ce ne serait qu\'une bouillie, que le classifier nommerait quand même. Règle du dépôt : sous 32 pixels de large ou de haut, on ne classe pas. La boîte reste dans les détections, sans classification : 4 détections, 3 classifications.',
      show: ['img', 'dets'], chart: { img: [...box(0, 'grey'), ...box(1, 'grey'), ...box(2, 'grey'), rect(BOXES[3], 'blue'), say(450, 84, 'n° 3 : 20 × 12', 'blue')] },
      rows: { dets: table(4, ['lait', 'jus', 'lait', 'aucune']) }, cells: { dets: { '4,*': 'on' } },
      metrics: { 'Détections': '4' } },
    { name: 'Une boîte qui dépasse', text: 'Cinquième boîte (inventée), la n° 4 : (520, −30, 650, 90). Elle sort de l\'image en haut et à droite. En Python un indice négatif compte depuis la fin : la découpe part de la ligne 370 et revient <b>vide</b> sans rien signaler, et le problème ressort plus loin, loin de sa cause. Le remède est le <i>clamp</i> : rien sous 0, rien au-delà de l\'image. La boîte devient (520, 0, 600, 90), un crop de 80 × 90. Sa classification est la 4<sup>e</sup> de la liste mais concerne la boîte n° 4 : chaque classification porte donc le numéro de sa boîte, <code>detection_index</code>.',
      show: ['img', 'dets'], chart: { img: [...box(0, 'grey'), ...box(1, 'grey'), ...box(2, 'grey'), rect(BOXES[3], 'grey'), rect(BOXES[4], 'red', true), rect(CLAMPED, 'green'), say(560, 45, '4', 'green'), say(688, 112, '80 × 90', 'green', 'end')] },
      rows: { dets: table(5, ['lait', 'jus', 'lait', 'aucune', 'jus'], { 4: CLAMPED }) }, cells: { dets: { '5,2': 'ok', '5,3': 'ok', '5,6': 'ok' } },
      metrics: { 'Détections': '5', 'Classifiées': '4' } },
    { name: 'Le contrat entre deux étapes', text: 'Entre deux étapes, un <i>data contract</i> : un objet typé avec ses règles, que <i>Pydantic</i> (une bibliothèque Python) vérifie à chaque passage. Celui du dépôt exige un score entre 0 et 1 : un score de 1,3 est refusé à la frontière, tout de suite, avec le nom du champ. Mais un contrat n\'attrape que ce qu\'il énonce. Si le detector envoie la boîte 1 en (centre x, centre y, largeur, hauteur), soit (420, 240, 240, 240), ce sont quatre nombres : accepté. Ajoute la règle x2 &gt; x1 : 240 &gt; 420 est faux, refusé.',
      show: ['det', 'cls', 'contract'], cells: { contract: { '2,1': 'hot', '3,1': 'hot', '3,2': 'hot', '4,1': 'hot', '4,2': 'ok' } }, flow: [['det', 'cls']] },
    { name: 'Chaque panne a un nom', text: 'Un client envoie un fichier abîmé. Le service ne doit ni planter ni répondre 500 (« panne du serveur », qui ne dit rien) : il répond <b>400</b> (« ta requête est mauvaise ») avec un motif précis, « cannot decode image ». Même esprit partout : zéro détection rend une liste vide, pas une erreur ; un modèle qui ne se charge pas arrête le service au démarrage, pas à la première requête.',
      show: ['phone2', 'srv'], state: { phone2: 'hot' }, badge: { phone2: 'fichier abîmé', srv: '400 : cannot decode image' }, flow: [['phone2', 'srv', 'phone2']] },
    { name: 'Où part le temps', text: 'On chronomètre chaque étape. Ordres de grandeur du dépôt sur CPU (le processeur ordinaire) : prétraitement environ 3 ms, detector 300 à 500 ms, classifier 20 à 40 ms. Prenons 3, 400 et 30, un exemple inventé dans ces fourchettes : total <b>433 ms</b>, dont 400 / 433 = 92 % dans le detector. Commencer ailleurs ne sert à rien : diviser le temps du classifier par deux ferait gagner 15 ms sur 433.',
      show: ['cpu'], chart: { cpu: bars([3, 400, 30], ['grey', 'red', 'grey'], -32) },
      metrics: { 'Détections': '–', 'Classifiées': '–', 'Temps total': ['433 ms', 'bad'] } },
    { name: 'Le goulot se déplace', text: 'On met le detector sur GPU (une carte graphique) : 30 ms, dans la fourchette du dépôt (20 à 40). Total : 3 + 30 + 30 = <b>63 ms</b>, presque sept fois moins. Mais le detector ne pèse plus que 30 / 63 = 48 %, à égalité avec le classifier resté sur CPU. Le goulot a bougé : après chaque gain on mesure à nouveau, on ne devine pas.',
      show: ['gpu'], chart: { gpu: [...bars([3, 30, 30], ['grey', 'green', 'red'], -4.8), say(3.9, 66, 'detector : 400 → 30 ms', 'green', 'end')] },
      metrics: { 'Temps total': ['63 ms', 'good'] } },
  ],
}
}
