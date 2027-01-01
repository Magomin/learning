// The scene of the lesson: a GAN on plain numbers. One fake number is followed while the judge's answer pushes it along the line.
// From the repo's lesson and its code: the real numbers in two piles (centres −2 and +2, standard deviation 0.4, half each), the noise z of 4 numbers,
// the signal sent back to G, (D − 1) through D's weights (non-saturating loss −ln D), the count of each pile on 400 fakes with the alarm under 50,
// and « one pass against the 20 to 50 steps of diffusion, 1 to 4 once distilled ».
// Invented here: the judge of the moment D(x) = σ(x) (one neuron, weight 1), the fake that starts at −1, the learning rate 1,
// the fakes that start around −1 (standard deviation 0.3), the counts 12 / 388 and 203 / 197. Recomputed with node:
//   share of the real numbers per slice of width 1: 5.3 % · 39.4 % · 5.3 % around each centre, 0.01 % around 0 ; their mean is 0
//   σ(−1) = 0.269, σ(−2) = 0.119, σ(2) = 0.881 ; slope (0.269 − 1) × 1 = −0.73 ; x = −1 + 0.73 = −0.27 ; σ(−0.27) = 0.43
//   far away, x = −4: σ = 0.018 ; slope of −ln D: (0.018 − 1) = −0.98 ; slope of ln(1 − D): −0.018 ; 0.982 / 0.018 = 55
//   flat judge, weight 0: (0.5 − 1) × 0 = 0
// The picture: the numbers as bars on the line, the judge as its curve D(x) above the same line, G and D as neurons.
// Green = the real numbers ; blue = the generator and its fakes ; yellow = the judge D ; red = what goes wrong ; grey = the form that is not used.
// px(x, y): a place on screen in pixels (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const sig = (v) => 1 / (1 + Math.exp(-v))
const pct = (v) => Math.round(v * 100) + ' %'
const REAL = { '-3': 0.053, '-2': 0.394, '-1': 0.053, 1: 0.053, 2: 0.394, 3: 0.053 }
const START = { '-2': 0.048, '-1': 0.904, 0: 0.048 }
const STUCK = { '-2': 0.03, 1: 0.05, 2: 0.87, 3: 0.05 }
const bars = (shares, color, shift, named) => Object.entries(shares).map(([c, v]) => ({ bar: [+c + shift, v], width: 0.38, color, label: named && v > 0.3 ? pct(v) : null }))
const real = bars(REAL, 'green', -0.2), realNamed = bars(REAL, 'green', -0.2, true)
const fakes = (shares, named) => bars(shares, 'blue', 0.2, named)
const curve = { fn: sig, color: 'yellow' }
const on = (x, color, label) => ({ dot: [x, sig(x)], color, label })
window.SCENE = {
  nodes: {
    z: { at: px(-150, 0), kind: 'token', text: 'z', label: 'bruit' },
    G: { at: px(-20, 0), kind: 'neuron', color: 'blue', label: 'générateur G' },
    D: { at: px(130, 0), kind: 'neuron', color: 'yellow', label: 'juge D' },
    judge: { at: px(0, 196), kind: 'chart', w: 9, h: 2.5, x: [-4.5, 4.5], y: [0, 1.2], ticks: { y: [1] }, axes: { y: 'note D(x)' } },
    line: { at: px(0, 362), kind: 'chart', w: 9, h: 3, x: [-4.5, 4.5], y: [0, 1.15], ticks: { x: [-4, -2, 0, 2, 4] }, axes: { y: 'part des nombres' } },
    passes: { at: px(0, 362), kind: 'chart', w: 9, h: 5, x: [0.4, 3.6], y: [0, 62], ticks: { y: [20, 50] }, axes: { y: 'passages dans le réseau' } },
  },
  links: [['z', 'G'], ['G', 'D', false, 'x']],
  legend: { 'vrais nombres': '#cfe8cf', 'G et ses faux': '#c9dcf4', 'juge D': '#f6e3a6' },
  metrics: ['Faux suivi', 'Note D(x)', 'Pente pour G', 'Petit tas'],
  steps: [
    { name: 'Le piège de la moyenne', text: 'Tes vrais nombres forment deux tas, autour de −2 et de +2 (barres vertes : la part des nombres dans chaque tranche). Un modèle qu\'on entraîne à coller au plus près de tous répond leur moyenne : <b>0</b>, là où il n\'y a presque aucun vrai nombre. Sur des images, ça donne du flou : la moyenne de plusieurs visages possibles. Il faut une loss qui récompense « ça a l\'air vrai », et personne ne sait l\'écrire : on va l\'apprendre.',
      show: ['line'], chart: { line: [...realNamed, { seg: [[0, 0], [0, 0.6]], dash: true, color: 'red' }, { text: [0, 0.72], label: 'moyenne : 0', color: 'red' }] },
      metrics: { 'Faux suivi': '–', 'Note D(x)': '–', 'Pente pour G': '–', 'Petit tas': '–' } },
    { name: 'G : du bruit à un nombre', text: 'Le <i>générateur</i> G est un réseau : il reçoit du <i>bruit</i> z (4 nombres tirés au hasard) et rend un nombre x. Chaque tirage donne un autre x : G fabrique donc toute une répartition, les barres bleues. Au début elle tombe mal, autour de −1. On va suivre un de ses faux : <b>x = −1</b>. (Les deux tas viennent du dépôt ; le point de départ et le juge qui suit sont un exemple inventé.)',
      show: ['z', 'G', 'line'], badge: { G: 'x = −1' }, chart: { line: [...real, ...fakes(START, true)] },
      metrics: { 'Faux suivi': 'x = −1' } },
    { name: 'D : une note pour chaque x', text: 'Le <i>discriminateur</i> D est un juge : pour chaque x il rend la probabilité que x soit un vrai. Ici D est un seul neurone de poids w = 1 : D(x) = σ(1 × x), où la <i>sigmoid</i> σ(v) = 1 / (1 + e<sup>−v</sup>) écrase tout nombre entre 0 et 1. Sa courbe dit « plus c\'est à droite, plus c\'est vrai » : <b>0,88</b> pour le tas de +2, <b>0,27</b> pour notre faux. Ce juge est grossier : il note 0,12 le vrai tas de −2.',
      show: ['z', 'G', 'D', 'judge', 'line'], badge: { G: 'x = −1', D: 'D(−1) = 0,27' },
      chart: { line: [...real, ...fakes(START)], judge: [curve, on(2, 'green', '0,88'), on(-2, 'green'), { text: [-2.3, 0.36], label: '0,12', color: 'green', anchor: 'end' }, on(-1, 'blue'), { text: [-0.75, 0.1], label: '0,27', color: 'blue', anchor: 'start' }] },
      metrics: { 'Note D(x)': '0,27' } },
    { name: 'Le signal passe à travers D', text: 'G ne voit jamais un vrai nombre. Sa loss est −ln(D(x)) : petite quand le juge est trompé. Sa pente par rapport à x se calcule en traversant D : <b>(D(x) − 1) × w</b> = (0,27 − 1) × 1 = <b>−0,73</b>. Négative : monter x fait baisser la loss. Un pas de <i>learning rate</i> 1 : x = −1 − 1 × (−0,73) = <b>−0,27</b>, et la note monte à 0,43. (En vrai ce sont les poids de G qu\'on corrige pour que x sorte plus grand.)',
      show: ['z', 'G', 'D', 'judge', 'line'], badge: { G: 'x = −0,27', D: 'D = 0,43' }, lit: ['G>D'],
      chart: { line: [...real, ...fakes(START)], judge: [curve, { dot: [-1, sig(-1)], color: 'grey', r: 4 }, { arrow: [[-1, sig(-1)], [-0.27, sig(-0.27)]], color: 'blue' }, on(-0.27, 'blue', '0,43'), { text: [-2.6, 0.62], label: 'pente −0,73', color: 'blue' }] },
      metrics: { 'Faux suivi': 'x = −0,27', 'Note D(x)': '0,43', 'Pente pour G': '−0,73' } },
    { name: 'Pourquoi −ln(D) et pas ln(1 − D)', text: 'Prends un faux très loin, x = −4 : D le note <b>0,018</b>, sûr de lui. Avec −ln(D(x)), la pente vaut (0,018 − 1) × 1 = <b>−0,98</b> : G est poussé fort. La formule d\'origine faisait minimiser ln(1 − D(x)) ; sa pente vaut −D(x) × w = <b>−0,018</b>, environ 55 fois moins. Plus le juge est sûr, moins G apprend : c\'est le <i>vanishing gradient</i>, la pente qui s\'éteint. D\'où la forme <i>non-saturating</i>, −ln(D).',
      show: ['z', 'G', 'D', 'judge', 'line'], badge: { G: 'x = −4', D: 'D = 0,018' },
      chart: { line: [...real, ...fakes(START)], judge: [curve, on(-4, 'blue'), { arrow: [[-4, 0.85], [-3.02, 0.85]], color: 'blue' }, { text: [-2.85, 0.85], label: '−ln(D) : 0,98', color: 'blue', anchor: 'start' },
        { dot: [-4, 0.42], color: 'grey', r: 4 }, { text: [-3.7, 0.42], label: 'ln(1 − D) : 0,018', color: 'grey', anchor: 'start' }] },
      metrics: { 'Faux suivi': 'x = −4', 'Note D(x)': '0,018', 'Pente pour G': '−0,98' } },
    { name: 'Mode collapse : un tas affamé', text: 'Avec ce juge, tous les faux sont poussés du même côté : G ne fabrique plus que le tas de +2. C\'est le <i>mode collapse</i>. Le tas de −2 n\'est plus fabriqué, donc D n\'y voit plus aucun faux à corriger, et rien ne ramène G là-bas. La mesure du dépôt : tirer 400 faux et compter chaque tas. Ici <b>12</b> sous 0 et 388 au-dessus : le petit tas est sous 50, alarme.',
      show: ['z', 'G', 'D', 'judge', 'line'], state: { G: 'hot' }, badge: { G: '388 sur 400 à droite' },
      chart: { line: [...real, ...fakes(STUCK, true), { text: [-2, 0.62], label: 'faux : 12 sur 400', color: 'red' }], judge: [curve] },
      metrics: { 'Faux suivi': '–', 'Note D(x)': '–', 'Pente pour G': '–', 'Petit tas': ['12 sur 400', 'bad'] } },
    { name: 'L\'équilibre : une courbe plate', text: 'Quand tout va bien, on alterne un pas pour D et un pas pour G, et les barres bleues finissent par recouvrir les vertes : 203 faux sous 0, 197 au-dessus. D ne peut plus que deviner : <b>0,5</b> partout. Sa courbe est plate, son poids w vaut 0, et la pente renvoyée à G vaut (0,5 − 1) × 0 = <b>0</b>. G ne reçoit plus rien et s\'arrête : il a appris la répartition sans qu\'on l\'écrive jamais.',
      show: ['z', 'G', 'D', 'judge', 'line'], badge: { D: 'D = 0,5 partout' },
      chart: { line: [...real, ...fakes(REAL)], judge: [{ seg: [[-4.5, 0.5], [4.5, 0.5]], color: 'yellow' }, { text: [0, 0.68], label: 'D(x) = 0,5 : il devine', color: 'yellow' }] },
      metrics: { 'Note D(x)': ['0,5', 'good'], 'Pente pour G': '0', 'Petit tas': ['197 sur 400', 'good'] } },
    { name: 'Ce qui reste des GANs : un seul passage', text: 'Pour fabriquer, un GAN fait <b>un</b> passage dans G. Les modèles de <i>diffusion</i>, qui ont pris sa place pour les images en général, en font 20 à 50. D\'où l\'usage actuel cité par le dépôt : on reprend un juge D pour <i>distiller</i> un modèle de diffusion, lui apprendre à sortir son image en 1 à 4 passages (SDXL-Turbo). Le GAN seul reste le plus net sur un domaine étroit, les visages (StyleGAN).',
      show: ['passes'], chart: { passes: [{ bar: [1, 1], width: 0.5, color: 'blue', label: '1' }, { bar: [2, 4], width: 0.5, color: 'blue', label: '1 à 4' }, { bar: [3, 50], width: 0.5, color: 'grey', label: '20 à 50' },
        { text: [1, -4], label: 'GAN' }, { text: [2, -4], label: 'diffusion distillée' }, { text: [3, -4], label: 'diffusion' }] },
      metrics: { 'Faux suivi': '–', 'Note D(x)': '–', 'Pente pour G': '–', 'Petit tas': '–' } },
  ],
}
}
