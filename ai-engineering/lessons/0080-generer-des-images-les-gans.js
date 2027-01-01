// The scene of the lesson: a GAN followed through the notes its judge gives, and the two losses computed from them.
// The formulas are the repo's lesson's: loss of D = −ln D(real) − ln(1 − D(fake)), loss of G = −ln D(fake) (non-saturating),
// the original form ln(1 − D(fake)), the equilibrium where D answers 0.5, and the signatures of the failures.
// Every figure is an invented example (the images, the notes of D, the four kinds of shapes), recomputed with node:
//   D(real) 0.9, D(fake) 0.1 → loss D = 0.105 + 0.105 = 0.21 ; loss G = −ln 0.1 = 2.30 ; at 0.5 it would be 0.69
//   D(fake) from 0.1 to 0.2: −ln goes 2.30 → 1.61 (down 0.69) ; ln(1 − p) goes −0.105 → −0.223 (down 0.12) : about 6 times less
//   after some rounds, 0.8 and 0.3 → loss D = 0.223 + 0.357 = 0.58 ; loss G = 1.20
//   equilibrium 0.5 and 0.5 → loss D = 2 × 0.693 = 1.39 ; loss G = 0.69
//   D wins, 0.99 and 0.01 → loss D = 0.02 ; loss G = 4.61
// The picture: the noise and the images as numbers between brackets, the notes of the judge as bars, a loss as its curve.
// Green = the real images ; blue = the generator and what it makes ; red = a failure ; grey = the form of the loss that is not used.
// px(x, y): a place on screen in pixels (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',')
const REAL = [[0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0]]
const NOISE = [[0.4, 0.6, 0.5, 0.3], [0.7, 0.5, 0.4, 0.6], [0.3, 0.6, 0.5, 0.4], [0.5, 0.4, 0.6, 0.5]]
const BETTER = [[0.2, 0.7, 0.8, 0.3], [0.8, 0.3, 0.2, 0.7], [0.7, 0.2, 0.3, 0.8], [0.3, 0.8, 0.7, 0.2]]
const GOOD = [[0, 1, 0.9, 0], [1, 0.1, 0, 1], [0.9, 0, 0.1, 1], [0, 1, 1, 0.1]]
const lit = (rows, tint) => Object.fromEntries(rows.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v >= 0.7 ? tint : null])).filter(([, v]) => v))
const notes = (real, fake, color = 'blue') => [{ bar: [1, real], width: 0.5, color: 'green', label: fr(real) }, { bar: [2, fake], width: 0.5, color, label: fr(fake) },
  { text: [1, -0.1], label: 'vraie' }, { text: [2, -0.1], label: 'fausse' }]
const half = { seg: [[0.45, 0.5], [2.55, 0.5]], dash: true, color: 'grey' }
const used = { curve: Array.from({ length: 50 }, (_, i) => [0.02 + i * 0.02, -Math.log(0.02 + i * 0.02)]), color: 'blue' }
const origin = { curve: Array.from({ length: 48 }, (_, i) => [i * 0.02, Math.log(1 - i * 0.02)]), color: 'grey', dash: true }
const on = (p, f) => [p, f(p)]
const nonSat = (p) => -Math.log(p), sat = (p) => Math.log(1 - p)
const KINDS = ['rond', 'carré', 'triangle', 'étoile']
const kinds = (made, color) => [...KINDS.flatMap((k, i) => [{ bar: [i + 0.8, 0.25], width: 0.34, color: 'green' }, { bar: [i + 1.2, made[i]], width: 0.34, color, label: made[i] ? fr(made[i] * 100) + ' %' : '0' }, { text: [i + 1, -0.1], label: k }]),
  { text: [4.5, 0.33], label: 'vraies : 25 %', color: 'green', anchor: 'end' }]
const image = (at, rows, label) => ({ at, kind: 'matrix', cw: 36, rows, label })
window.SCENE = {
  nodes: {
    z: { at: px(-125, 260), kind: 'matrix', cw: 56, rows: [[0.3], [-1.2], [0.8], [-0.5]], label: 'bruit z' },
    first: image(px(75, 260), NOISE, 'image fabriquée'),
    real: image(px(-100, 130), REAL, 'vraie image'),
    fake: image(px(100, 130), NOISE, 'fausse image'),
    bars: { at: px(0, 400), kind: 'chart', w: 9, h: 4.5, x: [0.4, 2.6], y: [0, 1.4], ticks: { y: [0.5, 1] }, draw: [{ text: [1.5, 1.3], label: 'notes du juge D' }] },
    curve: { at: px(0, 400), kind: 'chart', w: 9, h: 7.5, x: [0, 1], y: [-1.6, 3.7], ticks: { x: [0.1, 0.2, 0.5, 1], y: [1, 2, 3] }, axes: { y: 'loss de G' }, draw: [{ text: [1, 1.5], label: 'note de D pour la fausse →', anchor: 'end' }] },
    modes: { at: px(0, 400), kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, draw: [{ text: [2.8, 1.13], label: 'part de chaque forme' }] },
  },
  links: [['z', 'first', false, 'G']],
  legend: { 'vraies images': '#cfe8cf', 'générateur G': '#c9dcf4', panne: '#f4c4bb' },
  metrics: ['Notes de D', 'Loss de D', 'Loss de G'],
  steps: [
    { name: 'Du bruit à une image', text: 'Générer, c\'est fabriquer une image neuve qui ressemble aux vraies (ici des anneaux de 4 × 4 pixels). Il n\'y a pas de bonne réponse à laquelle la comparer. Le <i>générateur</i> G est un réseau qui reçoit du <i>bruit</i> z, quelques nombres tirés au hasard, et rend une image. Au début ses poids sont au hasard : l\'image est une bouillie grise. (Tous les chiffres de cette scène sont un exemple inventé.)',
      show: ['z', 'first'], badge: { first: 'rien de reconnaissable' },
      metrics: { 'Notes de D': '–', 'Loss de D': '–', 'Loss de G': '–' } },
    { name: 'Un juge : le discriminateur', text: 'Qui dit à G s\'il a bien travaillé ? Un second réseau, le <i>discriminateur</i> D : il reçoit une image et rend une note entre 0 et 1, la probabilité qu\'elle soit vraie. Ici <b>0,9</b> pour la vraie et <b>0,1</b> pour la fausse : il a raison. Sa loss est la <i>cross-entropy</i> d\'un classifieur (−ln de la probabilité donnée à la bonne réponse, ln à la calculatrice) : −ln(0,9) − ln(1 − 0,1) = 0,105 + 0,105 = <b>0,21</b>.',
      show: ['real', 'fake', 'bars'], cells: { real: lit(REAL, 'ok') }, chart: { bars: notes(0.9, 0.1) },
      metrics: { 'Notes de D': '0,9 · 0,1', 'Loss de D': ['0,21', 'good'] } },
    { name: 'La loss de G : tromper le juge', text: 'G veut l\'inverse : que D note ses fausses images comme vraies. Sa loss est <b>−ln(D(fausse))</b>. Avec une note de 0,1 : −ln(0,1) = <b>2,30</b>, c\'est mauvais. Si la note montait à 0,5, la loss tomberait à 0,69. G ne voit jamais une vraie image : il n\'apprend que par la note du juge.',
      show: ['curve'], chart: { curve: [used, { dot: on(0.5, nonSat), color: 'grey', r: 5, label: 'note 0,5 : loss 0,69' }, { dot: on(0.1, nonSat), color: 'blue', label: 'note 0,1 : loss 2,30' }] },
      metrics: { 'Loss de G': ['2,30', 'bad'] } },
    { name: 'Pourquoi cette forme de loss', text: 'La formule d\'origine faisait minimiser ln(1 − D(fausse)) à G (en gris). Regarde le début, quand D rejette tout. Si la note passe de 0,1 à 0,2, la forme grise ne baisse que de <b>0,12</b> : presque plate, G reçoit à peine un signal. La forme −ln(D(fausse)) baisse de <b>0,69</b>, près de six fois plus. On l\'appelle <i>non-saturating</i> (qui ne s\'aplatit pas) : c\'est elle qu\'on utilise.',
      show: ['curve'], chart: { curve: [origin, used, { arrow: [on(0.1, nonSat), on(0.2, nonSat)], color: 'blue' }, { arrow: [on(0.1, sat), on(0.2, sat)], color: 'grey' },
        { text: [0.26, 2.0], label: 'utilisée : baisse de 0,69', color: 'blue', anchor: 'start' }, { text: [0.08, -1.2], label: 'd\'origine : baisse de 0,12', color: 'grey', anchor: 'start' }] } },
    { name: 'Un tour : D, puis G', text: 'À chaque lot d\'images, deux pas. D d\'abord : on lui montre des vraies et des fausses, on corrige <b>ses</b> poids, ceux de G restent figés. Puis G : on corrige <b>ses</b> poids pour faire monter la note de ses fausses. Après quelques tours, l\'anneau se devine. Le juge hésite davantage : 0,8 et 0,3. Sa loss monte à 0,22 + 0,36 = <b>0,58</b>, celle de G descend à −ln(0,3) = <b>1,20</b>.',
      show: ['real', 'fake', 'bars'], rows: { fake: BETTER }, cells: { real: lit(REAL, 'ok'), fake: lit(BETTER, 'on') }, chart: { bars: notes(0.8, 0.3) }, badge: { fake: 'l\'anneau se devine' },
      metrics: { 'Notes de D': '0,8 · 0,3', 'Loss de D': '0,58', 'Loss de G': '1,20' } },
    { name: 'L\'équilibre : le juge à 0,5', text: 'Quand les fausses ressemblent aux vraies, D ne peut plus que deviner : <b>0,5</b> partout. Sa loss vaut alors 2 × −ln(0,5) = <b>1,39</b>, celle de G <b>0,69</b>. Ici, une loss qui ne tombe pas à zéro est une bonne nouvelle : des loss qui tournent autour de ces valeurs, avec des images qui s\'améliorent, c\'est un GAN en bonne santé.',
      show: ['real', 'fake', 'bars'], rows: { fake: GOOD }, cells: { real: lit(REAL, 'ok'), fake: lit(GOOD, 'on') }, chart: { bars: [half, ...notes(0.5, 0.5), { text: [1.5, 0.62], label: 'D devine', color: 'grey' }] }, badge: { fake: 'presque un vrai' },
      metrics: { 'Notes de D': ['0,5 · 0,5', 'good'], 'Loss de D': '1,39', 'Loss de G': ['0,69', 'good'] } },
    { name: 'Panne : le juge gagne trop', text: 'Si D devient trop fort trop vite, il note 0,99 les vraies et 0,01 les fausses. Sa loss touche zéro (<b>0,02</b>), celle de G reste énorme (<b>4,61</b>) et ne bouge plus : tout ce que G essaie est rejeté pareil, il n\'a plus rien pour s\'orienter. Remèdes cités : un D plus petit, un <i>learning rate</i> (la taille du pas) plus bas pour D, ou la <i>spectral norm</i>, une normalisation des poids de D qui l\'empêche de trancher trop net.',
      show: ['real', 'fake', 'bars'], cells: { real: lit(REAL, 'ok') }, chart: { bars: notes(0.99, 0.01, 'red') }, badge: { fake: 'toujours de la bouillie' },
      metrics: { 'Notes de D': ['0,99 · 0,01', 'bad'], 'Loss de D': '0,02', 'Loss de G': ['4,61', 'bad'] } },
    { name: 'Panne : mode collapse', text: 'Les vraies images montrent quatre formes, 25 % chacune. G a trouvé un rond qui trompe le juge, et ne produit plus que lui : <b>100 %</b> de ronds, aucune autre forme. C\'est le <i>mode collapse</i>. Chaque image est réussie, mais la variété a disparu, et les loss ne le crient pas. D\'où la règle : à chaque <i>epoch</i> (un passage sur toutes les images), regarder une grille de 64 images générées.',
      show: ['modes'], chart: { modes: kinds([1, 0, 0, 0], 'red') },
      metrics: { 'Notes de D': '–', 'Loss de D': '–', 'Loss de G': '–' } },
  ],
}
}
