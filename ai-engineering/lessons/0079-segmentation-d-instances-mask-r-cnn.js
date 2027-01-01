// The scene of the lesson: Mask R-CNN followed on one box, from the feature map to the mask.
// The mechanism is the repo's lesson's: RoIPool rounds the box, RoIAlign reads at the exact place by bilinear interpolation,
// the mask head gives probabilities cut at 0.5, labels start at 1 (0 is the background).
// Every figure is an invented example, recomputed with node:
//   two cats that touch: 9 + 8 = 17 pixels
//   box 20 → 84 px, stride 16 → 1.25 → 5.25 cells ; rounded 1 → 5 : 0.25 cell × 16 = 4 px off
//   2 × 2 bins of 2 cells, one reading at each centre: 2.25 and 4.25
//   reading at (2.25, 2.25): top 4 + 0.25 × (8 − 4) = 5, bottom 8 + 0.25 × (12 − 8) = 9, then 5 + 0.25 × (9 − 5) = 6 ; the four readings: 6, 4, 7, 2
//   mask head: 9 of the 16 probabilities are above 0.5
// The repo's code also takes 0.5 off every coordinate (it aims at the centre of a cell) and may read several points per bin: left out here.
// The picture: the masks and the outputs as numbers between brackets, the feature map as a plot of its values with the box drawn on it.
// Blue = the object we follow, its exact box and where RoIAlign reads ; red = the rounded box of RoIPool ; green = a value computed.
// px(x, y): a place on screen in pixels. T and Z turn (column, row) of the feature map into a point of a plot (rows go downwards).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const F = [[0, 1, 1, 0, 1, 0], [1, 2, 3, 2, 1, 0], [0, 3, 4, 8, 6, 2], [1, 5, 8, 12, 1, 1], [0, 4, 10, 6, 1, 1], [0, 1, 1, 1, 5, 5]]
const T = (x, y) => [x + 1, 6 - y]
const Z = (x, y) => [x, 5 - y]
const values = F.flatMap((row, r) => row.map((v, c) => ({ text: T(c, r), label: String(v), color: 'grey' })))
const rect = (a, b, color, dash) => [[a, a, b, a], [b, a, b, b], [b, b, a, b], [a, b, a, a]].map(([x1, y1, x2, y2]) => ({ seg: [T(x1, y1), T(x2, y2)], color, dash }))
const exact = rect(1.25, 5.25, 'blue'), rounded = rect(1, 5, 'red', true)
const bins = [{ seg: [T(3.25, 1.25), T(3.25, 5.25)], color: 'blue', dash: true }, { seg: [T(1.25, 3.25), T(5.25, 3.25)], color: 'blue', dash: true }]
const reads = [[2.25, 2.25], [4.25, 2.25], [2.25, 4.25], [4.25, 4.25]]
const points = (color) => reads.map(([x, y]) => ({ dot: T(x, y), color, r: 5 }))
const say = (label, color) => ({ text: T(3.25, -0.62), label, color })
const SEM = ['··1·····', '·11111··', '·111111·', '·11·111·', '········'].map((row) => [...row])
const only = (keep) => SEM.map((row) => row.map((v, c) => (v === '1' && keep(c) ? 1 : '·')))
const tint = (rows) => Object.fromEntries(rows.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v === '·' ? null : 'on'])).filter(([, v]) => v))
const M1 = only((c) => c <= 3), M2 = only((c) => c >= 4)
const PROBA = [[0.1, 0.7, 0.8, 0.2], [0.6, 0.9, 0.9, 0.4], [0.7, 0.9, 0.8, 0.3], [0.2, 0.6, 0.4, 0.1]]
const BIN = PROBA.map((row) => row.map((v) => (v > 0.5 ? 1 : '·')))
const corner = (x, y) => ({ dot: Z(x, y), color: 'grey', r: 5, label: String(F[y][x]) })
const corners = [corner(2, 2), corner(3, 2), corner(2, 3), corner(3, 3)]
window.SCENE = {
  nodes: {
    sem: { at: px(0, 240), kind: 'matrix', cw: 36, rows: SEM, label: 'masque « chat »' },
    m1: { at: px(0, 170), kind: 'matrix', cw: 36, rows: M1, label: 'masque du chat 1' },
    m2: { at: px(0, 400), kind: 'matrix', cw: 36, rows: M2, label: 'masque du chat 2' },
    fmap: { at: px(0, 330), kind: 'chart', w: 7.5, h: 7.5, x: [0.2, 6.8], y: [0.2, 6.8], draw: [], label: 'feature map 6 × 6' },
    zoom: { at: px(0, 330), kind: 'chart', w: 7.5, h: 7.5, x: [1.75, 3.35], y: [1.7, 3.3], draw: [], label: 'zoom : 4 cases voisines' },
    out: { at: px(0, 455), kind: 'matrix', cw: 44, rows: [[6, 4], [7, 2]], label: 'sortie 2 × 2' },
    proba: { at: px(0, 170), kind: 'matrix', cw: 50, size: 1.15, rows: PROBA, label: 'probabilités' },
    mask: { at: px(0, 400), kind: 'matrix', cw: 50, size: 1.15, rows: BIN, label: 'masque' },
    table: { at: px(0, 250), kind: 'matrix', cw: 72, size: 1.1, rows: [['objet', 'label', 'score', 'pixels'], [1, 1, 0.98, 9], [2, 1, 0.95, 8]], label: 'une ligne par objet' },
  },
  links: [['proba', 'mask', false, '> 0,5 ?']],
  legend: { 'objet suivi, boîte exacte': '#c9dcf4', 'boîte arrondie': '#f4c4bb', 'valeur calculée': '#cfe8cf' },
  metrics: ['Bord de la boîte', 'Décalage', 'Valeur lue'],
  steps: [
    { name: 'Un seul masque pour deux chats', text: 'La <i>segmentation sémantique</i> (leçon précédente) donne une classe à chaque pixel. Ici deux chats se touchent : les 17 pixels disent tous « chat », en une seule tache. Impossible de dire où finit l\'un et où commence l\'autre, donc impossible de les compter. (Tous les chiffres de cette scène sont un exemple inventé.)',
      show: ['sem'], cells: { sem: tint(SEM) }, badge: { sem: '17 pixels, combien de chats ?' },
      metrics: { 'Bord de la boîte': '–', 'Décalage': '–', 'Valeur lue': '–' } },
    { name: 'Un masque par objet', text: 'La <i>segmentation d\'instances</i> rend un masque <b>par objet</b> : 9 pixels pour le chat 1, 8 pour le chat 2. Même classe, deux masques. On peut compter, suivre et mesurer chaque chat. Mask R-CNN y arrive en deux temps : trouver chaque objet avec une boîte, puis dessiner un masque dans chaque boîte.',
      show: ['m1', 'm2'], cells: { m1: tint(M1), m2: tint(M2) }, badge: { m1: '9 pixels', m2: '8 pixels' } },
    { name: 'La boîte tombe entre les cases', text: 'Le réseau ne travaille pas sur les pixels mais sur une <i>feature map</i> : la grille de nombres qu\'un CNN tire de l\'image. Ici elle est 16 fois plus petite que l\'image (<i>stride</i> 16) : une case pour 16 pixels. La boîte du chat 1 va du pixel 20 au pixel 84 : 20 / 16 = <b>1,25</b> et 84 / 16 = <b>5,25</b>. Ses bords tombent entre deux cases.',
      show: ['fmap'], chart: { fmap: [...exact, ...values, say('boîte : 1,25 → 5,25', 'blue')] },
      metrics: { 'Bord de la boîte': '1,25', 'Décalage': '0 px' } },
    { name: 'RoIPool : arrondir, et rater de 4 pixels', text: 'L\'ancienne méthode, <i>RoIPool</i>, arrondit : 1,25 devient 1 et 5,25 devient 5. La boîte lue (en rouge) a glissé de 0,25 case. Ramené à l\'image : 0,25 × 16 = <b>4 pixels</b>. Pour une classe, peu importe. Pour un masque, c\'est un contour dessiné 4 pixels à côté de l\'objet.',
      show: ['fmap'], chart: { fmap: [...exact, ...rounded, ...values, say('arrondie : 1 → 5', 'red')] },
      metrics: { 'Bord de la boîte': ['1', 'bad'], 'Décalage': ['4 px', 'bad'] } },
    { name: 'RoIAlign : lire au bon endroit', text: '<i>RoIAlign</i> n\'arrondit rien. Il coupe la boîte exacte en une grille de taille fixe, ici 2 × 2 (7 × 7 ou 14 × 14 en vrai) : chaque part fait (5,25 − 1,25) / 2 = 2 cases. Il lit une valeur au centre de chaque part : en 2,25 et en 4,25. Ces points tombent entre les cases : il faut une valeur là où il n\'y a pas de case.',
      show: ['fmap'], chart: { fmap: [...exact, ...bins, ...values, ...points('blue'), say('4 points de lecture', 'blue')] },
      metrics: { 'Bord de la boîte': ['1,25', 'good'], 'Décalage': ['0 px', 'good'] } },
    { name: 'Entre quatre cases : l\'interpolation', text: 'Le point (2,25 ; 2,25) a quatre voisines : 4 et 8 en haut, 8 et 12 en bas. Il est à un quart du chemin vers la droite. En haut : 4 + 0,25 × (8 − 4) = <b>5</b>. En bas : 8 + 0,25 × (12 − 8) = <b>9</b>. Il est aussi à un quart du chemin vers le bas : 5 + 0,25 × (9 − 5) = <b>6</b>. C\'est l\'<i>interpolation bilinéaire</i> : plus une case est proche, plus elle pèse.',
      show: ['zoom'], chart: { zoom: [{ seg: [Z(2, 2), Z(3, 2)], color: 'grey' }, { seg: [Z(2, 3), Z(3, 3)], color: 'grey' }, { seg: [Z(2.25, 2), Z(2.25, 3)], color: 'blue', dash: true }, ...corners,
        { dot: Z(2.25, 2), color: 'blue', r: 5, label: 'haut : 5' }, { dot: Z(2.25, 3), color: 'blue', r: 5, label: 'bas : 9' }, { dot: Z(2.25, 2.25), color: 'green', r: 7, label: 'lu : 6' }] },
      metrics: { 'Valeur lue': '6' } },
    { name: 'Quatre lectures, une grille fixe', text: 'Même calcul aux trois autres points : 4, 7 et 2. La boîte devient une grille 2 × 2, lue pile sous l\'objet. Grande ou petite, chaque boîte sort à la même taille : la suite du réseau peut la lire. Comme on n\'arrondit plus, le masque colle à l\'objet.',
      show: ['fmap', 'out'], chart: { fmap: [...exact, ...bins, ...values, ...points('green'), say('lus : 6, 4, 7, 2', 'green')] }, cells: { out: { '*,0': 'ok', '*,1': 'ok' } },
      metrics: { 'Valeur lue': ['6, 4, 7, 2', 'good'] } },
    { name: 'La tête masque : des probabilités, un seuil', text: 'Sur cette grille, une petite branche du réseau, la <i>mask head</i>, rend pour chaque pixel la probabilité d\'appartenir à l\'objet (une grille 4 × 4 ici, 28 × 28 en vrai). On garde les pixels <b>au-dessus de 0,5</b> : 9 sur 16. Le masque est ensuite étiré à la taille de la boîte. En vrai il y a une grille par classe : on ne lit que celle de la classe annoncée pour la boîte.',
      show: ['proba', 'mask'], cells: { proba: tint(BIN), mask: tint(BIN) }, badge: { mask: '9 pixels gardés' },
      metrics: { 'Bord de la boîte': '–', 'Décalage': '–', 'Valeur lue': '–' } },
    { name: 'Ce que le modèle rend', text: 'Pour chaque objet : une boîte, un <i>label</i> (le numéro de sa classe), un score de confiance et un masque. Deux chats : deux lignes, même label. Le label <b>0</b> est réservé au fond, « aucun objet » : les vraies classes commencent à 1. Pour ré-entraîner le modèle sur 4 classes à toi, tu lui annonces donc 4 + 1 = <b>5</b> classes.',
      show: ['table'], cells: { table: { '1,*': 'on', '2,*': 'on' } }, badge: { table: 'label 1 = chat · 0 = fond' } },
  ],
}
}
