// The scene of the lesson: one pixel followed from the sensor to the tensor a pretrained model expects.
// From the repo's lesson: the pixel (210, 140, 30), the two layouts HWC and CHW with transpose(2, 0, 1), the ImageNet mean
// [0.485, 0.456, 0.406] and std [0.229, 0.224, 0.225], the grey weights 0.299 / 0.587 / 0.114.
// Invented here: the 2 × 2 image (its three other pixels) and the grey grid of the first step. Every figure is computed from those.
// The image is drawn as its numbers between brackets; a pixel's three values as three bars. Red, green, blue = the channels R, G, B.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225], PIXEL = [210, 140, 30], HUE = ['red', 'green', 'blue'], LETTER = ['R', 'G', 'B']
const unit = PIXEL.map((v) => v / 255), std = unit.map((v, c) => (v - MEAN[c]) / STD[c])
const fr = (v, digits = 2) => v.toFixed(digits).replace('.', ',').replace('-', '−')
const bars = (values) => values.map((v, c) => ({ bar: [c + 1, v], color: HUE[c], width: 0.62, label: `${LETTER[c]} : ${fr(v)}` }))
const RGB = { '*,0': 'hot', '*,1': 'ok', '*,2': 'on', '*,3': 'hot', '*,4': 'ok', '*,5': 'on' }
const BAND = { area: [[0, -2.12], [4, -2.12], [4, 2.64], [0, 2.64]], color: 'grey' }
window.SCENE = {
  nodes: {
    cam: { at: P(-1.5, 1.6), kind: 'phone', size: 2 },
    grey: { at: P(0.9, 1.8), kind: 'matrix', cw: 56, rows: [[148, 67], [250, 20]], label: 'une mesure par case' },
    hwc: { at: P(0, 1.9), kind: 'matrix', cw: 46, rows: [['R', 'G', 'B', 'R', 'G', 'B'], [210, 140, 30, 30, 60, 200], [250, 250, 250, 20, 20, 20]], label: 'HWC : (2, 2, 3)' },
    r: { at: P(-1.6, 5.3), kind: 'matrix', cw: 46, rows: [[210, 30], [250, 20]], label: 'plan R' },
    g: { at: P(0, 5.3), kind: 'matrix', cw: 46, rows: [[140, 60], [250, 20]], label: 'plan G' },
    b: { at: P(1.6, 5.3), kind: 'matrix', cw: 46, rows: [[30, 200], [250, 20]], label: 'plan B' },
    norm: { at: P(0, 4.7), kind: 'chart', w: 6.4, h: 4.6, x: [0, 4], y: [-2.4, 2.9], ticks: { y: [-2, -1, 1, 2] }, axes: { y: 'valeur du canal' } },
    sum: { at: P(0, 4.7), kind: 'chart', w: 6.4, h: 4.6, x: [0, 5], y: [0, 175], ticks: { y: [50, 100, 150] }, axes: { y: 'part dans le gris' } },
  },
  links: [['cam', 'grey']],
  metrics: ['Shape', 'Type', 'Valeurs'],
  steps: [
    { name: 'Un pixel est une mesure', text: 'Le capteur d\'un appareil photo est une grille de détecteurs. Chacun compte la lumière qu\'il reçoit et rend un entier : un <i>pixel</i>. Sur 8 bits il y a 2<sup>8</sup> = 256 niveaux, de 0 (noir) à 255 (blanc) : le type <code>uint8</code>, un octet par mesure. Une image en gris de 2 × 2 pixels, c\'est donc ce tableau de 4 nombres (exemple inventé).',
      show: ['cam', 'grey'], flow: [['cam', 'grey']], badge: { cam: 'capteur' },
      metrics: { Shape: '(2, 2)', Type: 'uint8', Valeurs: '0 … 255' } },
    { name: 'Trois nombres par pixel', text: 'Pour la couleur, des filtres rouges, verts et bleus couvrent le capteur : chaque pixel porte <b>trois</b> mesures, R, G et B. Celui d\'en haut à gauche vaut (210, 140, 30) : beaucoup de rouge, peu de bleu, un orange. L\'image devient un <i>tensor</i> (un tableau de nombres à plusieurs axes) de <i>shape</i> (sa taille sur chaque axe) (hauteur, largeur, canaux) = (2, 2, 3). C\'est l\'ordre <b>HWC</b> des fichiers, de PIL et d\'OpenCV : les pixels l\'un après l\'autre.',
      show: ['hwc'], cells: { hwc: { '1,0': 'hot', '1,1': 'ok', '1,2': 'on' } }, badge: { hwc: 'pixel (0, 0) = (210, 140, 30)' },
      metrics: { Shape: '(2, 2, 3)' } },
    { name: 'HWC devient CHW', text: 'PyTorch veut les canaux d\'abord : <b>CHW</b>, trois plans entiers, tout le rouge, puis tout le vert, puis tout le bleu. <code>img.transpose(2, 0, 1)</code> met l\'axe 2 (les canaux) en tête : la shape passe de (2, 2, 3) à (3, 2, 2). Aucune valeur ne change, ce sont les mêmes 12 nombres rangés autrement. Le 210 reste en haut à gauche, mais du plan R.',
      show: ['hwc', 'r', 'g', 'b'], cells: { hwc: RGB, r: { '*,0': 'hot', '*,1': 'hot' }, g: { '*,0': 'ok', '*,1': 'ok' }, b: { '*,0': 'on', '*,1': 'on' } }, badge: { g: 'CHW : (3, 2, 2)' },
      metrics: { Shape: '(3, 2, 2)' } },
    { name: 'Diviser par 255', text: 'Un modèle calcule sur des nombres à virgule (<code>float32</code>), pas sur des octets. Première étape, <i>normalize</i> : diviser par 255 pour ramener chaque valeur entre 0 et 1. Notre pixel : 210 / 255 = <b>0,82</b>, 140 / 255 = <b>0,55</b>, 30 / 255 = <b>0,12</b>.',
      show: ['norm'], chart: { norm: [{ area: [[0, 0], [4, 0], [4, 1], [0, 1]], color: 'grey' }, { text: [3.95, 1.12], label: 'entre 0 et 1', color: 'grey', anchor: 'end' }, ...bars(unit)] },
      metrics: { Type: 'float32', Valeurs: '0 … 1' } },
    { name: 'Standardiser, canal par canal', text: 'Deuxième étape, <i>standardize</i> : ôter la moyenne du canal et diviser par son écart-type (son étalement habituel), ceux des images d\'ImageNet sur lesquelles le modèle a appris. Rouge : moyenne 0,485, écart-type 0,229, donc (0,824 − 0,485) / 0,229 = <b>1,48</b>. Vert : (0,549 − 0,456) / 0,224 = <b>0,42</b>. Bleu : (0,118 − 0,406) / 0,225 = <b>−1,28</b>. Zéro veut dire « comme la moyenne » ; tout pixel possible tombe entre −2,12 et 2,64.',
      show: ['norm'], chart: { norm: [BAND, ...unit.map((v, c) => ({ dot: [c + 1, v], color: 'grey', r: 4 })), ...bars(std)] },
      metrics: { Valeurs: ['−2,12 … 2,64', 'good'] } },
    { name: 'Oublier le / 255', text: 'Si tu standardises les octets bruts, le rouge donne (210 − 0,485) / 0,229 = <b>915</b>, le vert 623, le bleu 131 : des centaines de fois hors de la bande grise que le modèle a vue à l\'entraînement. Rien ne plante. Le modèle répond quand même, n\'importe quoi. C\'est la panne muette la plus courante en vision, d\'après le dépôt.',
      show: ['norm'], chart: { norm: [BAND, { text: [3.95, -1.9], label: 'ce que le modèle attend', color: 'grey', anchor: 'end' },
        { arrow: [[1, 0], [1, 1.95]], color: 'red', label: '915' }, { arrow: [[2, 0], [2, 1.95]], color: 'green', label: '623' }, { arrow: [[3, 0], [3, 1.95]], color: 'blue', label: '131' }] },
      metrics: { Valeurs: ['jusqu\'à 915', 'bad'] } },
    { name: 'Le gris est une somme pondérée', text: 'Passer en gris, c\'est réduire trois nombres à un. Pas la moyenne simple : l\'œil est plus sensible au vert, donc le vert pèse plus. Gris = 0,299 × R + 0,587 × G + 0,114 × B = 62,8 + 82,2 + 3,4 = <b>148</b>. La moyenne simple aurait donné 127, un gris trop sombre pour cet orange. D\'autres <i>color spaces</i> (façons de coder une couleur) existent, HSV et YCbCr : ils séparent la luminosité de la teinte.',
      show: ['sum'], chart: { sum: [{ seg: [[0, 126.67], [5, 126.67]], dash: true, color: 'grey' }, { text: [0.15, 111], label: 'moyenne simple : 127', color: 'grey', anchor: 'start' },
        { bar: [1.2, 62.79], color: 'red', width: 0.7, label: 'R : 62,8' }, { bar: [2.2, 82.18], color: 'green', width: 0.7, label: 'G : 82,2' }, { bar: [3.2, 3.42], color: 'blue', width: 0.7, label: 'B : 3,4' }, { bar: [4.3, 148.39], color: 'grey', width: 0.7, label: 'gris : 148' }] },
      metrics: { Shape: '(2, 2)', Type: 'uint8', Valeurs: '0 … 255' } },
  ],
}
}
