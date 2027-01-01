// The scene of the lesson: LeNet-5 followed layer by layer, then the residual block of ResNet.
// From the repo's lesson: the shapes of LeNet-5 (32 → 28 → 14 → 10 → 5, then 400 → 120 → 84 → 10), its 61 706 parameters
// (recomputed here layer by layer) and the block y = F(x) + x.
// Invented here: the 4x4 grid of the pooling step, the vectors x and F(x), and the two gradient curves
// (a factor of 0,8 per plain layer, of 1 + 0,01 per residual block).
// The picture: a size or a count is a bar, a grid or a vector is numbers between brackets, the gradient is a curve against depth.
// Blue = what the step computes, grey = already seen, red = the network without skip, green = the skip and what it saves.
// px(x, y): a place on screen in pixels, x to the right, y downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const STAGES = ['entrée', 'conv', 'pool', 'conv', 'pool'], SIDE = [32, 28, 14, 10, 5], MAPS = [1, 6, 6, 16, 16]
const LAYERS = ['conv 1', 'conv 2', 'dense 1', 'dense 2', 'dense 3'], PARAMS = [6 * 25 + 6, 16 * 6 * 25 + 16, 400 * 120 + 120, 120 * 84 + 84, 84 * 10 + 10]
const fr = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')
// the first `upto` bars, the last one in blue; every stage keeps its word under the axis
const bars = (values, upto, below) => [
  ...STAGES.map((word, i) => ({ text: [i + 1, below], label: word, color: 'grey' })),
  ...values.slice(0, upto).map((v, i) => ({ bar: [i + 1, v], color: i >= upto - 1 ? 'blue' : 'grey', label: fr(v) })),
]
const plain = (n) => 0.8 ** n, skip = (n) => 1.01 ** n
const POOL = [[1, 3, 2, 0], [5, 7, 4, 2], [0, 2, 6, 8], [2, 4, 6, 4]]
const VX = [2, -1, 3], VF = [0.5, 0.2, -1], add = (a, b) => a.map((v, i) => Math.round((v + b[i]) * 10) / 10)
const stage = { kind: 'chart', w: 7, h: 2.5, x: [0.3, 5.7] }
window.SCENE = {
  nodes: {
    side: { ...stage, at: px(0, 110), y: [0, 48], axes: { y: 'côté de la grille, en pixels' } },
    maps: { ...stage, at: px(0, 265), y: [0, 24], axes: { y: 'nombre de feature maps' } },
    A: { at: px(-40, 200), kind: 'matrix', cw: 44, rows: POOL, label: 'avant : 4 × 4' },
    B: { at: px(170, 170), kind: 'matrix', cw: 44, rows: [[4, 2], [2, 6]], label: 'après : 2 × 2' },
    params: { kind: 'chart', at: px(0, 260), w: 8, h: 5, x: [0.3, 5.7], y: [0, 60000], axes: { y: 'paramètres par couche' } },
    grad: { kind: 'chart', at: px(0, 260), w: 8, h: 5, x: [0, 52], y: [0, 2], ticks: { x: [10, 20, 30, 40, 50], y: [0.5, 1, 1.5] }, axes: { x: 'couches traversées', y: 'gradient' } },
    x: { at: px(80, 40), kind: 'matrix', cw: 50, rows: [VX] },
    F: { at: px(-80, 125), kind: 'matrix', cw: 50, rows: [VF], label: 'F(x)' },
    y: { at: px(80, 210), kind: 'matrix', cw: 50, rows: [add(VX, VF)], label: 'y = F(x) + x' },
  },
  links: [['A', 'B', false, 'moyenne'], ['x', 'F', false, '2 conv'], ['F', 'y', false, '+'], ['x', 'y', false, 'skip']],
  metrics: ['Étape', 'Calcul', 'Résultat'],
  steps: [
    { name: 'LeNet-5 : une image de 32 × 32', text: 'LeNet-5 (1998) lit des chiffres écrits à la main. Il reçoit une image grise de 32 × 32 pixels : une seule grille. Sa recette sert encore à tous les <i>CNN</i> (réseaux à convolutions) : des convolutions qui cherchent des motifs, un <i>pooling</i> qui rétrécit, puis quelques <i>dense layers</i> qui décident.',
      show: ['side', 'maps'], chart: { side: bars(SIDE, 1, -7), maps: bars(MAPS, 1, -3.5) },
      metrics: { 'Étape': 'entrée', Calcul: '–', 'Résultat': '1 × 32 × 32' } },
    { name: 'Conv 5 × 5 : 6 cartes de 28', text: 'Première convolution : 6 kernels de 5 × 5, sans padding. Une fenêtre de 5 tient à 32 − 5 + 1 = <b>28</b> endroits : la grille rétrécit. Chaque kernel écrit sa propre <i>feature map</i> (la carte de ce qu\'il a trouvé) : on passe de 1 grille à <b>6</b>.',
      show: ['side', 'maps'], chart: { side: bars(SIDE, 2, -7), maps: bars(MAPS, 2, -3.5) },
      metrics: { 'Étape': 'conv 5 × 5', Calcul: '32 − 5 + 1 = 28', 'Résultat': '6 × 28 × 28' } },
    { name: 'Pooling : la moyenne de 4 cases', text: 'Le <i>pooling</i> découpe chaque carte en blocs de 2 × 2 et garde un nombre par bloc ; LeNet prend la moyenne. Sur cette grille inventée : (1 + 3 + 5 + 7) / 4 = <b>4</b>. Le côté est divisé par deux, sans aucun poids à apprendre : les cartes de 28 passent à 14.',
      show: ['A', 'B'], cells: { A: { '0,0': 'on', '0,1': 'on', '1,0': 'on', '1,1': 'on' }, B: { '0,0': 'on' } },
      metrics: { 'Étape': 'pool 2 × 2', Calcul: '(1 + 3 + 5 + 7) / 4', 'Résultat': '4' } },
    { name: 'Encore une fois : 16 cartes de 5', text: 'On recommence : conv 5 × 5 avec 16 kernels, 14 − 5 + 1 = <b>10</b>, puis pooling, <b>5</b>. Regarde les deux dessins ensemble : le côté fond (32, 28, 14, 10, 5) pendant que le nombre de cartes monte (1, 6, 16). Moins de « où », plus de « quoi ».',
      show: ['side', 'maps'], chart: { side: bars(SIDE, 5, -7), maps: bars(MAPS, 5, -3.5) },
      metrics: { 'Étape': 'conv puis pool', Calcul: '14 − 5 + 1 = 10', 'Résultat': '16 × 5 × 5' } },
    { name: 'Aplatir et décider', text: 'Les 16 cartes de 5 × 5 sont mises bout à bout : 16 × 5 × 5 = <b>400</b> nombres. Trois dense layers finissent : 400 → 120 → 84 → 10, une sortie par chiffre. Compte les poids : la première dense en a 400 × 120 + 120 = 48 120, soit 78 % des <b>61 706</b> du réseau. Les convolutions ne coûtent presque rien.',
      show: ['params'], chart: { params: [...LAYERS.map((word, i) => ({ text: [i + 1, -5200], label: word, color: 'grey' })), ...PARAMS.map((v, i) => ({ bar: [i + 1, v], color: i === 2 ? 'blue' : 'grey', label: fr(v) }))] },
      metrics: { 'Étape': 'dense layers', Calcul: '400 × 120 + 120', 'Résultat': '48 120 sur 61 706' } },
    { name: 'Plus profond : le gradient s\'éteint', text: 'AlexNet (2012) puis VGG (2014) gagnent en empilant plus de couches. Mais vers 20 à 30 couches simples, même l\'erreur d\'entraînement remonte. La cause : le gradient qui redescend vers les premières couches est un produit, un facteur par couche traversée. Exemple inventé, facteur 0,8 : après 20 couches il reste 0,8<sup>20</sup> = <b>0,012</b>. Les premières couches n\'apprennent plus.',
      show: ['grad'], chart: { grad: [{ fn: plain, color: 'red' }, { dot: [20, plain(20)], color: 'red' }, { text: [21, 0.3], label: '0,012 après 20 couches', color: 'red', anchor: 'start' }, { text: [6, 1.1], label: 'sans skip', color: 'red', anchor: 'start' }] },
      metrics: { 'Étape': 'réseau simple', Calcul: '0,8 × … (20 fois)', 'Résultat': ['0,012', 'bad'] } },
    { name: 'Le bloc résiduel : F(x) + x', text: 'ResNet (2015) change une ligne. Un bloc calcule F(x) avec deux convolutions, puis <b>ajoute son entrée x</b> au résultat : y = F(x) + x. Le fil qui porte x par-dessus les convolutions s\'appelle le <i>skip</i>. Ici : 0,5 + 2 = 2,5 ; 0,2 − 1 = −0,8 ; −1 + 3 = 2. Une ReLU passe ensuite et met le −0,8 à 0.',
      show: ['x', 'F', 'y'], cells: { y: { '0,*': 'on' } }, badge: { x: 'x' },
      metrics: { 'Étape': 'bloc résiduel', Calcul: 'F(x) + x', 'Résultat': '[2,5, −0,8, 2]' } },
    { name: 'Si F ne sert à rien : y = x', text: 'Mets les poids de F à zéro : F(x) = [0, 0, 0] et y = x. Le bloc recopie son entrée, il ne peut rien abîmer. Ajouter un bloc ne rend donc jamais le réseau pire : au pire il ne fait rien, au mieux il corrige un peu. Un peu, répété cent fois, c\'est beaucoup.',
      show: ['x', 'F', 'y'], rows: { F: [[0, 0, 0]], y: [VX] }, cells: { y: { '0,*': 'ok' }, x: { '0,*': 'ok' } }, lit: ['x>y'], badge: { x: 'x' },
      metrics: { 'Étape': 'F à zéro', Calcul: '0 + x', 'Résultat': ['y = x', 'good'] } },
    { name: 'Le gradient a un raccourci', text: 'Dans l\'autre sens, le skip ajoute <b>1</b> au facteur de chaque bloc : il vaut 1 + la pente de F, au lieu de la pente seule. Avec une pente de 0,01 (exemple inventé), 50 blocs donnent 1,01<sup>50</sup> = <b>1,64</b> : le gradient arrive entier en bas. Sans skip, à 0,8 par couche, il en resterait 0,00001. C\'est ce qui rend entraînables 100 couches et plus.',
      show: ['grad'], chart: { grad: [{ fn: plain, color: 'red' }, { text: [6, 0.45], label: 'sans skip', color: 'red', anchor: 'start' }, { fn: skip, color: 'green' }, { dot: [50, skip(50)], color: 'green' }, { text: [49, 1.78], label: 'avec skip : 1,64', color: 'green', anchor: 'end' }] },
      metrics: { 'Étape': '50 blocs', Calcul: '1,01 × … (50 fois)', 'Résultat': ['1,64', 'good'] } },
  ],
}
}
