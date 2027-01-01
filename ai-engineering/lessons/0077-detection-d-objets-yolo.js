// The scene of the lesson: one 128 × 128 image cut in a 4 × 4 grid (stride 32), a dog and a cat. Every figure is an invented example, computed here;
// the rules are the repo's lesson's: centre = (sigmoid(t) + cell) × stride, size = anchor × exp(t), score = objectness × class,
// IoU = common area / union, NMS at 0.45, score threshold 0.25.
// Decode of the cell (column 1, row 1): sigmoid(0) = 0.5, sigmoid(1.1) = 0.75, exp(0.47) = 1.6, exp(0.18) = 1.2, anchor 40 × 40 → box (16, 32)-(80, 80).
// IoU with the true box (20, 36)-(84, 84): 60 × 44 = 2640 over 3072 + 3072 − 2640 = 3504 → 0.75.
// NMS: box 0.90 against 0.75 → IoU 2240 / 4096 = 0.55; against 0.60 → 2160 / 3640 = 0.59; against the cat's 0.80 → 0.
// The picture: the image as a plot in pixels (y downwards, as in an image), each box a rectangle; the cell's 7 numbers as a matrix.
// Green = the truth, blue = a prediction kept, red = a prediction thrown away, yellow = the cell in charge, grey = the anchor.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const box = ([x1, y1, x2, y2], color, dash) => ({ curve: [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]], color, dash })
const fill = ([x1, y1, x2, y2], color) => ({ area: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]], color })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const DOG = [20, 36, 84, 84], CAT = [90, 14, 122, 46]
const A = [16, 32, 80, 80], B = [24, 40, 92, 88], C = [8, 28, 70, 72], D = [88, 12, 120, 44], E = [30, 96, 70, 124]
const truth = [box(DOG, 'green'), say(20, 93, 'chien', 'green'), box(CAT, 'green'), say(122, 55, 'chat', 'green', 'end')]
const cells = [fill([32, 32, 64, 64], 'yellow'), fill([96, 0, 128, 32], 'yellow')]
const image = { at: px(0, 0), kind: 'chart', w: 8, h: 8, x: [0, 128], y: [128, 0] }
window.SCENE = {
  nodes: {
    photo: { ...image, ticks: { x: [0, 128], y: [0, 128] }, label: 'image 128 × 128 pixels' },
    img: { ...image, ticks: { x: [0, 32, 64, 96, 128], y: [0, 32, 64, 96, 128] }, grid: true },
    out: { at: px(0, 110), kind: 'matrix', cw: 46, rows: [['tx', 'ty', 'tw', 'th', 'obj', 'chien', 'chat'], [0, 1.1, 0.47, 0.18, 2.94, 2.94, -2]], label: 'sortie de la cellule (1, 1)' },
  },
  metrics: ['Boîtes', 'Calcul', 'Résultat'],
  legend: { 'vérité': '#2e7d32', 'prédiction gardée': '#1d5fbf', 'prédiction supprimée': '#c4242a' },
  steps: [
    { name: 'Une boîte par objet', text: 'Un classifieur répond un seul mot pour toute l\'image : « chien ». Un détecteur doit dire <b>quoi et où</b>, pour un nombre d\'objets qu\'il ne connaît pas d\'avance. Le « où » est une boîte, donnée par deux coins en pixels : le chien tient entre (20, 36) en haut à gauche et (84, 84) en bas à droite. En vert : la vérité, tracée par un humain.',
      show: ['photo'], chart: { photo: [...truth, { dot: [20, 36], color: 'green', r: 4 }, say(20, 31, '(20, 36)', 'green'), { dot: [84, 84], color: 'green', r: 4 }, say(84, 93, '(84, 84)', 'green', 'end')] },
      metrics: { 'Boîtes': '2 vraies', Calcul: '–', 'Résultat': '–' } },
    { name: 'La grille : qui répond ?', text: 'YOLO découpe l\'image en une grille : ici 4 × 4 cellules de 32 pixels (ce pas de 32 s\'appelle le <i>stride</i>). Règle : un objet appartient à la cellule où tombe son <b>centre</b>. Le centre du chien est (52, 60) : 52 / 32 = 1,6 et 60 / 32 = 1,9, donc colonne 1, ligne 1 (on compte depuis 0). Le chat, centré en (106, 30), revient à la colonne 3, ligne 0.',
      show: ['img'], chart: { img: [...cells, ...truth, { dot: [52, 60], color: 'green' }, say(52, 55, '(52, 60)', 'green', 'middle'), { dot: [106, 30], color: 'green' }] },
      metrics: { 'Boîtes': '2 vraies', Calcul: '52 / 32 = 1,6 → 1', 'Résultat': 'cellule (1, 1)' } },
    { name: 'Sept nombres par cellule', text: 'En un seul passage, le réseau sort pour <b>chaque</b> cellule la même petite liste : 4 nombres de géométrie (tx, ty, tw, th), 1 d\'<i>objectness</i> (« y a-t-il un objet centré ici ? ») et 1 par classe, ici chien et chat. Soit 5 + 2 = 7 nombres, et 4 × 4 × 7 = <b>112</b> pour l\'image. Ce sont des nombres bruts : il reste à les décoder.',
      show: ['img', 'out'], chart: { img: [fill([32, 32, 64, 64], 'yellow'), box(DOG, 'green')] }, cells: { out: { '0,*': 'on' } },
      metrics: { 'Boîtes': '16 cellules', Calcul: '4 × 4 × (5 + 2)', 'Résultat': '112 nombres' } },
    { name: 'Décoder le centre', text: 'La <i>sigmoid</i> écrase n\'importe quel nombre entre 0 et 1 : c\'est la position du centre <b>dans</b> la cellule, qui ne peut donc pas en sortir. sigmoid(0) = 0,5 et sigmoid(1,1) = 0,75. On ajoute le numéro de la cellule et on multiplie par le stride : x = (0,5 + 1) × 32 = <b>48</b>, y = (0,75 + 1) × 32 = <b>56</b>.',
      show: ['img', 'out'], chart: { img: [fill([32, 32, 64, 64], 'yellow'), box(DOG, 'green'), { dot: [48, 56], color: 'blue' }, say(48, 50, '(48, 56)', 'blue', 'middle')] }, cells: { out: { '*,0': 'on', '*,1': 'on' } },
      metrics: { 'Boîtes': '1 centre', Calcul: '(0,5 + 1) × 32', 'Résultat': 'centre (48, 56)' } },
    { name: 'Décoder la taille', text: 'Le réseau ne devine pas la taille à partir de rien : il part d\'un <i>anchor</i>, une boîte type fixée d\'avance (ici 40 × 40, en gris), et dit de combien l\'étirer. exp est l\'exponentielle, toujours positive : une largeur ne peut pas devenir négative. Largeur = 40 × exp(0,47) = 40 × 1,6 = <b>64</b> ; hauteur = 40 × exp(0,18) = 40 × 1,2 = <b>48</b>. La boîte prédite va de (16, 32) à (80, 80).',
      show: ['img', 'out'], chart: { img: [box([28, 36, 68, 76], 'grey', true), say(48, 72, 'anchor 40 × 40', 'grey', 'middle'), box(A, 'blue'), { dot: [48, 56], color: 'blue' }, say(16, 27, 'prédite 64 × 48', 'blue')] }, cells: { out: { '*,2': 'on', '*,3': 'on' } },
      metrics: { 'Boîtes': '1 prédite', Calcul: '40 × 1,6 et 40 × 1,2', 'Résultat': '64 × 48' } },
    { name: 'IoU : la boîte est-elle bonne ?', text: 'L\'<i>IoU</i> (<i>intersection over union</i>) mesure le recouvrement de deux boîtes : surface commune divisée par surface totale couverte. Commun : 60 × 44 = 2 640. Chaque boîte fait 64 × 48 = 3 072, donc total = 3 072 + 3 072 − 2 640 = 3 504 (le commun ne compte qu\'une fois). IoU = 2 640 / 3 504 = <b>0,75</b>. À partir de 0,5, la prédiction compte comme juste.',
      show: ['img'], chart: { img: [fill([20, 36, 80, 80], 'ink'), box(DOG, 'green'), box(A, 'blue'), say(50, 60, 'commun : 2 640', 'ink', 'middle'), say(16, 27, 'prédite', 'blue'), say(84, 93, 'vraie', 'green', 'end')] },
      metrics: { 'Boîtes': 'prédite et vraie', Calcul: '2 640 / 3 504', 'Résultat': ['IoU 0,75', 'good'] } },
    { name: 'Trop de boîtes', text: 'Chaque boîte reçoit un score : objectness × classe, passés par la sigmoid. Ici sigmoid(2,94) = 0,95 deux fois : 0,95 × 0,95 = <b>0,90</b> pour « chien ». Mais les cellules voisines voient aussi le chien et proposent leur boîte : 0,75 et 0,60. Le chat en a une à 0,80. Premier tri : on jette tout score sous 0,25, ici la boîte à 0,10 posée sur du vide.',
      show: ['img'], chart: { img: [box(E, 'red', true), say(30, 92, '0,10', 'red'), box(C, 'blue'), box(B, 'blue'), box(A, 'blue'), box(D, 'blue'), say(8, 24, '0,60', 'blue'), say(80, 24, '0,90', 'blue', 'end'), say(92, 97, '0,75', 'blue', 'end'), say(120, 53, 'chat 0,80', 'blue', 'end')] },
      metrics: { 'Boîtes': '5 proposées', Calcul: '0,95 × 0,95 = 0,90', 'Résultat': '4 au-dessus de 0,25' } },
    { name: 'NMS : une boîte par objet', text: '<i>Non-maximum suppression</i> : on garde la boîte au meilleur score (0,90) et on supprime toute boîte qui la recouvre avec un IoU au-dessus de 0,45, car elle montre le même objet. La 0,75 : IoU 0,55, supprimée. La 0,60 : IoU 0,59, supprimée. Le chat : IoU 0, il reste, et on recommence avec lui. Résultat : <b>deux boîtes, une par animal</b>.',
      show: ['img'], chart: { img: [box(C, 'red', true), box(B, 'red', true), box(A, 'blue'), box(D, 'blue'), say(8, 24, 'IoU 0,59', 'red'), say(80, 24, '0,90', 'blue', 'end'), say(92, 97, 'IoU 0,55', 'red', 'end'), say(120, 53, 'chat 0,80', 'blue', 'end')] },
      metrics: { 'Boîtes': ['2 gardées', 'good'], Calcul: '0,55 et 0,59 > 0,45', 'Résultat': '2 supprimées' } },
  ],
}
}
