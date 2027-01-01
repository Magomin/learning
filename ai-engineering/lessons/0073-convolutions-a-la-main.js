// The scene of the lesson: one 3x3 kernel slid over a 5x5 image. The image X and the kernel K = [[1, 0, -1], [2, 0, -2], [1, 0, -1]]
// are the worked example of the repo's lesson; every output (3x3 without padding, 5x5 with padding 1, 2x2 with stride 2) is recomputed here.
// The image of step 6 (dark on the left, bright on the right) is invented here.
// The picture: the image, the kernel, the nine products and the output as numbers between brackets.
// Blue = the window the kernel is reading, green = the output cell it writes, red = the zeros added by the padding.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a matrix stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const X = [[1, 2, 0, 1, 2], [0, 1, 3, 1, 0], [2, 1, 0, 2, 1], [1, 0, 2, 1, 3], [2, 1, 1, 0, 1]]
const K = [[1, 0, -1], [2, 0, -2], [1, 0, -1]]
const EDGE = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 1, 1])
const padded = [0, 1, 2, 3, 4, 5, 6].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => X[r - 1]?.[c - 1] ?? 0))
const conv = (img, stride = 1) => {
  const n = Math.floor((img.length - 3) / stride) + 1, range = Array.from({ length: n }, (_, i) => i * stride)
  return range.map((r) => range.map((c) => K.reduce((sum, row, a) => sum + row.reduce((s, k, b) => s + k * img[r + a][c + b], 0), 0)))
}
const products = (img, r, c) => K.map((row, a) => row.map((k, b) => k * img[r + a][c + b]))
// the 3x3 window whose top-left corner is (r, c)
const win = (r, c) => Object.fromEntries([0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => [`${r + a},${c + b}`, 'on'])))
const Y = conv(X), blank = (rows, keep) => rows.map((row, r) => row.map((v, c) => (keep(r, c) ? v : '·')))
window.SCENE = {
  nodes: {
    X: { at: px(0, 210), kind: 'matrix', rows: X, label: 'image 5 × 5' },
    Xp: { at: px(0, 210), kind: 'matrix', cw: 30, rows: padded, label: 'image + zéros : 7 × 7' },
    K: { at: px(205, 180), kind: 'matrix', rows: K, label: 'kernel' },
    prod: { at: px(-50, 380), kind: 'matrix', cw: 44, rows: products(X, 0, 0), label: 'fenêtre × kernel' },
    Y: { at: px(200, 380), kind: 'matrix', cw: 44, rows: Y, label: 'sortie 3 × 3' },
    Y5: { at: px(226, 210), kind: 'matrix', cw: 34, rows: conv(padded), label: 'sortie 5 × 5' },
    Y2: { at: px(205, 330), kind: 'matrix', cw: 44, rows: conv(X, 2), label: 'sortie 2 × 2' },
  },
  links: [['prod', 'Y', false, 'somme']],
  metrics: ['Fenêtre', 'Calcul', 'Sortie'],
  steps: [
    { name: 'Une image, un kernel', text: 'Une image en gris est une grille de nombres : la luminosité de chaque pixel. Une <i>dense layer</i> (une couche où chaque neurone a un poids par entrée) demanderait 150 528 poids par neurone pour une photo couleur de 224 × 224. La convolution prend à la place un <i>kernel</i> : une petite grille de <b>9 poids</b>, qu\'on va promener sur l\'image.',
      show: ['X', 'K'],
      metrics: { 'Fenêtre': '–', Calcul: '–', Sortie: '–' } },
    { name: 'Poser et multiplier', text: 'On pose le kernel sur le coin en haut à gauche : il couvre une fenêtre de 3 × 3 pixels. Chaque pixel est multiplié par le poids posé dessus : 1 × 1 = 1, 3 × (−2) = −6, 2 × 1 = 2. La colonne du milieu du kernel vaut 0 : ces pixels ne comptent pas.',
      show: ['X', 'K', 'prod'], cells: { X: win(0, 0), prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on' } },
      metrics: { 'Fenêtre': 'haut, gauche', Calcul: '9 produits' } },
    { name: 'Additionner : −3', text: 'On additionne les neuf produits : 1 − 6 + 2 = <b>−3</b>. Ce nombre devient la case en haut à gauche de la sortie. Une pose du kernel = un <i>dot product</i> (produits puis somme) = un seul nombre.',
      show: ['X', 'K', 'prod', 'Y'], cells: { X: win(0, 0), prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on' }, Y: { '0,0': 'ok' } }, rows: { Y: blank(Y, (r, c) => r === 0 && c === 0) },
      metrics: { Calcul: '1 − 6 + 2', Sortie: '−3' } },
    { name: 'Glisser d\'une case : 0', text: 'Le kernel glisse d\'un pixel vers la droite, avec les <b>mêmes 9 poids</b>. Nouveaux produits : 2 − 1 + 2 − 2 + 1 − 2 = <b>0</b>, deuxième case de la sortie. C\'est tout le geste : poser, multiplier, additionner, glisser.',
      show: ['X', 'K', 'prod', 'Y'], cells: { X: win(0, 1), prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on' }, Y: { '0,1': 'ok' } }, rows: { prod: products(X, 0, 1), Y: blank(Y, (r, c) => r === 0 && c < 2) },
      metrics: { 'Fenêtre': 'un cran à droite', Calcul: '2 − 1 + 2 − 2 + 1 − 2', Sortie: '0' } },
    { name: 'Neuf poses : sortie 3 × 3', text: 'Sur 5 pixels de large, une fenêtre de 3 tient à 3 endroits : 5 − 3 + 1 = <b>3</b>. Pareil en hauteur : 9 poses, 9 nombres. Cette grille de sortie s\'appelle une <i>feature map</i> : la carte de ce que le kernel a trouvé, endroit par endroit. Ici la dernière pose, en bas à droite, donne −3.',
      show: ['X', 'K', 'prod', 'Y'], cells: { X: win(2, 2), prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on' }, Y: { '2,2': 'ok' } }, rows: { prod: products(X, 2, 2) },
      metrics: { 'Fenêtre': 'bas, droite', Calcul: '5 − 3 + 1 = 3', Sortie: ['3 × 3', 'good'] } },
    { name: 'Ce que ce kernel voit : un bord', text: 'Autre image, inventée : sombre (0) à gauche, claire (1) à droite. Là où la fenêtre est toute sombre, la sortie vaut 0. Là où elle chevauche le bord : 0 − (1 + 2 + 1) = <b>−4</b>. Ce kernel compare la gauche à la droite : il répond seulement où la luminosité change, donc sur un bord vertical.',
      show: ['X', 'K', 'prod', 'Y'], cells: { X: win(0, 1), prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on' }, Y: { '0,1': 'ok' } }, rows: { X: EDGE, prod: products(EDGE, 0, 1), Y: conv(EDGE) },
      metrics: { 'Fenêtre': 'sur le bord', Calcul: '0 − 1 − 2 − 1', Sortie: '−4' } },
    { name: 'Padding : garder la taille', text: 'Retour à la première image. Chaque convolution la rétrécit : 5 devient 3. Le <i>padding</i> ajoute un cadre de zéros : l\'image passe à 7 × 7, et 7 − 3 + 1 = <b>5</b>, la taille de départ. Le kernel peut alors se centrer sur le pixel du coin : cette pose donne −4 − 1 = −5.',
      show: ['Xp', 'Y5'], cells: { Xp: { '0,*': 'hot', '6,*': 'hot', '*,0': 'hot', '*,6': 'hot', '1,1': 'on', '1,2': 'on', '2,1': 'on', '2,2': 'on' }, Y5: { '0,0': 'ok' } },
      metrics: { 'Fenêtre': 'centrée sur le coin', Calcul: '7 − 3 + 1 = 5', Sortie: ['5 × 5', 'good'] } },
    { name: 'Stride 2 : sauter une case', text: 'Le <i>stride</i> est la longueur du saut entre deux poses. Avec un stride de 2 et sans padding, le kernel ne se pose plus qu\'à 4 endroits (en bleu, le coin en haut à gauche de chaque pose) : (5 − 3) / 2 + 1 = <b>2</b>. La sortie est 2 × 2 : c\'est la façon courante de réduire une image dans un réseau. La formule complète : (taille − kernel + 2 × padding) / stride, arrondi vers le bas, + 1.',
      show: ['X', 'K', 'Y2'], cells: { X: { '0,0': 'on', '0,2': 'on', '2,0': 'on', '2,2': 'on' } }, badge: { X: 'coin des 4 poses' },
      metrics: { 'Fenêtre': '4 poses', Calcul: '(5 − 3) / 2 + 1 = 2', Sortie: ['2 × 2', 'good'] } },
  ],
}
}
