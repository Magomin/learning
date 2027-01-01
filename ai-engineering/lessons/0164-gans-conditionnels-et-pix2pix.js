// The scene of the lesson: a GAN that is told what to make. First a label (the repo's code), then a whole image (Pix2Pix).
// From the repo's lesson and its code: the condition appended as a one-hot to the input of G and of D (noise of 4 numbers, 2 classes:
// G reads 6 numbers, D reads 3), class 0 around −2 and class 1 around +2 (standard deviation 0.3), the check of the mean per class,
// D judging the pair, the grid of notes of PatchGAN that is averaged, loss of G = −ln D(x, G(x)) + λ × L1 with λ = 100.
// Invented here: the notes of D on the three pairs, the eight samples, the 4 × 4 images, the four notes of the patches. Recomputed with node:
//   share of one class per slice of width 1 (σ 0.3): 2.4 % · 45.2 % · 2.4 % of all the real numbers
//   class 0, healthy: (−2.5 − 2.1 − 1.8 − 1.6) / 4 = −2.0 ; label ignored: (−2.3 − 1.9 + 1.8 + 2.2) / 4 = −0.05
//   L1: 4 pixels off by 0.4 among 16 → 1.6 / 16 = 0.1 ; × 100 = 10
//   notes (0.9 + 0.8 + 0.2 + 0.9) / 4 = 0.7 ; −ln 0.7 = 0.36 ; loss of G = 0.36 + 10 = 10.36
// The picture: a number as a dot on the line, a condition and an image as numbers between brackets, G and D as neurons, the loss as bars.
// Green = the real data and the target ; blue = what G makes ; yellow = the judge D ; red = what is wrong.
// px(x, y): a place on screen in pixels (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const PILES = [-3, -2, -1, 1, 2, 3].map((c) => ({ bar: [c, Math.abs(c) === 2 ? 0.452 : 0.024], width: 0.5, color: 'green' }))
const classes = [{ text: [-2, -0.44], label: 'classe 0', color: 'green' }, { text: [2, -0.44], label: 'classe 1', color: 'green' }]
const dots = (xs, y, color) => xs.map((x) => ({ dot: [x, y], color, r: 5 }))
const SKETCH = [[1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1]]
const TARGET = [[1, 1, 1, 1], [1, 0.8, 0.8, 1], [1, 0.8, 0.8, 1], [1, 1, 1, 1]]
const MADE = [[1, 1, 1, 1], [1, 0.8, 0.8, 1], [0.6, 0.4, 0.8, 1], [0.6, 0.6, 1, 1]]
const corner = (tint) => ({ '2,0': tint, '2,1': tint, '3,0': tint, '3,1': tint })
const image = (at, rows, label) => ({ at, kind: 'matrix', cw: 30, rows, label })
window.SCENE = {
  nodes: {
    z: { at: px(-150, 0), kind: 'token', text: 'z', label: 'bruit' },
    G: { at: px(-20, 0), kind: 'neuron', color: 'blue', label: 'G' },
    D: { at: px(130, 0), kind: 'neuron', color: 'yellow', label: 'juge D' },
    c: { at: px(55, -78), kind: 'matrix', cw: 34, rows: [[1, 0]] },
    line: { at: px(0, 285), kind: 'chart', w: 9, h: 3.4, x: [-4.5, 4.5], y: [0, 1.5], ticks: { x: [-4, -2, 0, 2, 4] }, axes: { y: 'part des nombres' } },
    pairs: { at: px(0, 250), kind: 'matrix', cw: 74, rows: [['x', 'classe c', 'note D'], [-2, 0, 0.9], [2, 1, 0.9], [2, 0, 0.1]], label: 'paires (x, c)' },
    sketch: image(px(-140, 120), SKETCH, 'croquis x'),
    gen: { at: px(0, 82), kind: 'neuron', color: 'blue', label: 'G (U-Net)' },
    made: image(px(140, 120), MADE, 'sortie G(x)'),
    target: image(px(140, 300), TARGET, 'cible y'),
    dis: { at: px(0, 262), kind: 'neuron', color: 'yellow', label: 'D (PatchGAN)' },
    notes: { at: px(-140, 285), kind: 'matrix', cw: 42, rows: [[0.9, 0.8], [0.2, 0.9]], label: 'notes de D' },
    loss: { at: px(0, 300), kind: 'chart', w: 8, h: 5.5, x: [0.4, 3.6], y: [0, 12.5], ticks: { y: [5, 10] }, axes: { y: 'loss de G' } },
  },
  links: [['z', 'G'], ['c', 'G'], ['c', 'D'], ['G', 'D', false, 'x'], ['sketch', 'gen'], ['gen', 'made'], ['sketch', 'dis'], ['made', 'dis'], ['dis', 'notes']],
  legend: { 'vrai, cible': '#cfe8cf', 'fabriqué par G': '#c9dcf4', 'juge D': '#f6e3a6', 'faux': '#f4c4bb' },
  metrics: ['Entrée de G', 'Entrée de D', 'L1', 'Loss de G'],
  steps: [
    { name: 'Un GAN tire au hasard', text: 'Un GAN apprend à fabriquer des données qui ont l\'air vraies : son <i>générateur</i> G transforme du <i>bruit</i> z (4 nombres au hasard) en un nombre x. Ici les vrais nombres forment deux classes : la classe 0 autour de −2, la classe 1 autour de +2. G sait tomber dans les deux tas, mais c\'est le bruit qui décide lequel. Tu ne peux pas commander. (Les deux classes viennent du code du dépôt ; les tirages et les notes de cette scène sont un exemple inventé.)',
      show: ['z', 'G', 'line'], chart: { line: [...PILES, ...classes, ...dots([-2.2, 1.8], 0.85, 'blue'), { text: [0, 1.1], label: 'lequel ? au hasard', color: 'blue' }] },
      metrics: { 'Entrée de G': '4 nombres', 'Entrée de D': '–', L1: '–', 'Loss de G': '–' } },
    { name: 'La condition entre dans G', text: 'On ajoute une <i>condition</i> c : ce qu\'on demande. Pour une classe, on l\'écrit en <i>one-hot</i>, une case par classe et un seul 1 : [1, 0] pour la classe 0, [0, 1] pour la classe 1. On colle ces cases à la suite du bruit : G lit 4 + 2 = <b>6</b> nombres. Même réseau, une entrée de plus. Avec c = [1, 0], il doit tomber autour de −2.',
      show: ['z', 'G', 'c', 'line'], cut: ['c>D'], badge: { c: 'condition c' }, cells: { c: { '0,0': 'on' } },
      chart: { line: [...PILES, ...classes, ...dots([-2.2], 0.85, 'blue'), { text: [-2.2, 1.02], label: 'c = [1, 0]', color: 'blue' }] },
      metrics: { 'Entrée de G': '4 + 2 = 6' } },
    { name: 'D juge la paire', text: 'Le juge, le <i>discriminateur</i> D, reçoit lui aussi la condition : il lit x et c, 1 + 2 = <b>3</b> nombres, et note la <b>paire</b>. Un vrai −2 avec la classe 0 : 0,9. Un +2 avec la classe 0 : <b>0,1</b>. Ce +2 a l\'air d\'un vrai nombre, mais il ne va pas avec ce qu\'on a demandé. Si D ne voyait pas c, il laisserait passer cette paire, et G n\'aurait aucune raison d\'écouter la condition.',
      show: ['z', 'G', 'c', 'D', 'pairs'], badge: { c: 'condition c' }, cells: { pairs: { '1,*': 'ok', '2,*': 'ok', '3,*': 'hot' } },
      metrics: { 'Entrée de D': '1 + 2 = 3' } },
    { name: 'Vérifier classe par classe', text: 'Le contrôle du dépôt : demander une classe, tirer des faux, calculer leur moyenne. Classe 0, quatre tirages : −2,5 ; −2,1 ; −1,8 ; −1,6. Moyenne <b>−2,0</b> : c\'est la cible. Un G qui ignore la condition sortirait −2,3 ; −1,9 ; 1,8 ; 2,2 : chaque nombre a l\'air vrai, mais la moyenne vaut <b>−0,05</b>, loin de −2. On ne le voit qu\'en regardant classe par classe.',
      show: ['z', 'G', 'c', 'D', 'line'], badge: { c: 'condition c' },
      chart: { line: [...PILES, ...classes, ...dots([-2.5, -2.1, -1.8, -1.6], 1.15, 'blue'), { text: [-1.2, 1.15], label: 'moyenne −2,0', color: 'blue', anchor: 'start' },
        ...dots([-2.3, -1.9, 1.8, 2.2], 0.85, 'red'), { seg: [[-0.05, 0.76], [-0.05, 0.94]], color: 'red' }, { text: [0, 0.55], label: 'moyenne −0,05', color: 'red' }] } },
    { name: 'Pix2Pix : la condition est une image', text: 'Même idée, mais la condition est une image entière : un croquis x, et G doit rendre l\'image remplie. On apprend sur des <b>paires</b> (croquis, vraie image y). G est un <i>U-Net</i> : un réseau qui rétrécit l\'image puis la regrossit, avec des raccourcis qui font passer les contours tels quels. Ici, la sortie est bonne partout sauf dans le coin en bas à gauche.',
      show: ['sketch', 'gen', 'made', 'target'], cells: { sketch: {}, made: corner('hot'), target: corner('ok') },
      metrics: { 'Entrée de G': 'le croquis x', 'Entrée de D': '–' } },
    { name: 'L1 : coller à la cible', text: 'Comme on a la vraie image y, on peut mesurer l\'écart : la <i>L1</i>, la moyenne des écarts pixel par pixel, sans signe. Ici 4 pixels s\'écartent de 0,4 (1 contre 0,6, 0,8 contre 0,4), les 12 autres de 0 : (4 × 0,4) / 16 = <b>0,1</b>. Seule, la L1 donne des images fidèles mais molles : quand plusieurs images sont possibles, elle pousse vers un entre-deux.',
      show: ['sketch', 'gen', 'made', 'target'], cells: { made: corner('hot'), target: corner('ok') }, badge: { made: '4 pixels à 0,4 près' },
      metrics: { L1: '0,1' } },
    { name: 'PatchGAN : une note par morceau', text: 'Le juge de Pix2Pix reçoit la paire (croquis, sortie) et ne rend pas une note mais une <b>grille</b> : chaque case juge un morceau de l\'image (environ 70 × 70 pixels en vrai, un quart de l\'image ici). Trois morceaux passent, celui d\'en bas à gauche est noté <b>0,2</b>. On fait la moyenne : (0,9 + 0,8 + 0,2 + 0,9) / 4 = <b>0,7</b>. L\'idée : le réalisme se juge de près, morceau par morceau.',
      show: ['sketch', 'gen', 'made', 'dis', 'notes'], cells: { made: corner('hot'), notes: { '1,0': 'hot' } }, badge: { notes: 'moyenne 0,7' },
      metrics: { 'Entrée de D': 'x et G(x)' } },
    { name: 'La loss de G : les deux ensemble', text: 'G doit tromper le juge <b>et</b> coller à la cible : loss de G = −ln(note moyenne) + λ × L1, avec λ (lambda, le poids de la L1) = 100 dans Pix2Pix. Ici −ln(0,7) + 100 × 0,1 = 0,36 + 10 = <b>10,36</b>. La L1 tient l\'image près de la cible, le juge lui donne sa netteté. λ trop bas : des images crédibles mais infidèles. λ trop haut : du flou.',
      show: ['loss'], chart: { loss: [{ bar: [1, 0.36], width: 0.5, color: 'yellow', label: '0,36' }, { bar: [2, 10], width: 0.5, color: 'green', label: '10' }, { bar: [3, 10.36], width: 0.5, color: 'blue', label: '10,36' },
        { text: [1, -0.9], label: '−ln(0,7)' }, { text: [2, -0.9], label: '100 × L1' }, { text: [3, -0.9], label: 'loss de G' }] },
      metrics: { 'Entrée de G': '–', 'Entrée de D': '–', 'Loss de G': '10,36' } },
  ],
}
}
