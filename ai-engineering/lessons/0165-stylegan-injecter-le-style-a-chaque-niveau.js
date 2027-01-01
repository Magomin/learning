// The scene of the lesson: one feature map followed through AdaIN, the operation StyleGAN uses to inject a style w at every level.
// From the repo's lesson: the mapping network (8 layers, z and w of 512 numbers), the learned constant 4 x 4 input, AdaIN = scale x (x - mean) / std + bias
// with scale and bias projected from w, the resolutions 4 to 1024 with two AdaIN each, the noise added per layer, the truncation trick w' = mean + psi x (w - mean), psi about 0.7.
// Invented here (recomputed with node): z, w and w of two numbers, the 2 x 2 feature map, the projection, the noise, the mean w and the cloud around it, the cut of the style mixing after 8 x 8.
//   map 3, 9, 11, 17: mean 10, std 5 (deviations -7, -1, 1, 7 ; squares 49, 1, 1, 49 ; mean 25) ; normalised -1.4, -0.2, 0.2, 1.4
//   w = (1 ; -0.5): scale = 1.5 x 1 + (-1) x (-0.5) = 2 ; bias = 0.5 x 1 + (-1) x (-0.5) = 1 ; AdaIN gives -1.8, 0.6, 1.4, 3.8 (mean 1, std 2)
//   the same map doubled minus 5: 1, 13, 17, 29, mean 15, std 10: same normalised map, same output
//   noise 0.5, -1, 1.5, -0.5 times 0.1: -1.75, 0.5, 1.55, 3.75 (mean 1.01, std 1.98)
//   truncation: mean w (0.4 ; 0.2), psi 0.7: (0.82 ; -0.29)
// The picture: vectors and maps as numbers between brackets, the mapping network as a neuron, a map's mean and spread as a bar on an axis,
// the levels as a table, w as points on a plane.
// Blue = style A (w and what it sets) ; green = style B ; red = what is drawn at random ; grey = the map before its style.
// px(x, y): a place on screen in pixels (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const all = (tint) => ({ '*,0': tint, '*,1': tint })
const X = [[3, 9], [11, 17]], X2 = [[1, 13], [17, 29]], NORM = [[-1.4, -0.2], [0.2, 1.4]], OUT = [[-1.8, 0.6], [1.4, 3.8]]
const NOISE = [[0.5, -1], [1.5, -0.5]], NOISY = [[-1.75, 0.5], [1.55, 3.75]]
// a map on the axis: its four numbers as small points, a bar from mean - std to mean + std, the mean as a large point
const row = (y, rows, mean, std, color, label) => [{ seg: [[mean - std, y], [mean + std, y]], color }, ...rows.flat().map((v) => ({ dot: [v, y], color, r: 3 })),
  { dot: [mean, y], color, r: 6 }, { text: [1, y + 0.4], label, color, anchor: 'start' }]
const before = row(2.8, X, 10, 5, 'grey', 'avant : 10 ± 5')
const normed = row(1.7, NORM, 0, 1, 'ink', 'normalisée : 0 ± 1')
const styled = row(0.6, OUT, 1, 2, 'blue', 'après AdaIN : 1 ± 2')
const cloud = [[0.3, 0.1], [0.1, 0.35], [0.45, -0.2], [0.2, -0.4], [0.5, 0.3], [0.05, 0.12], [0.3, -0.3]].flatMap(([a, b]) => [[0.4 + a, 0.2 + b], [0.4 - a, 0.2 - b]]).map((p) => ({ dot: p, color: 'grey', r: 3 }))
window.SCENE = {
  nodes: {
    z: { at: px(-150, 70), kind: 'matrix', cw: 58, rows: [[0.3], [-1.2]], label: 'bruit z' },
    map: { at: px(-47, 59), kind: 'neuron', size: 0.9, label: 'mapping' },
    proj: { at: px(-62, 70), kind: 'matrix', cw: 58, rows: [[1.5, -1], [0.5, -1]], label: 'projection' },
    w: { at: px(55, 70), kind: 'matrix', cw: 58, rows: [[1], [-0.5]], label: 'style w' },
    sb: { at: px(160, 70), kind: 'matrix', cw: 58, rows: [[2], [1]], label: 'scale · bias' },
    x: { at: px(-145, 200), kind: 'matrix', cw: 58, rows: X, label: 'feature map' },
    norm: { at: px(0, 200), kind: 'matrix', cw: 58, rows: NORM, label: 'normalisée' },
    out: { at: px(145, 200), kind: 'matrix', cw: 58, rows: OUT, label: 'après AdaIN' },
    nIn: { at: px(-145, 200), kind: 'matrix', cw: 58, rows: OUT, label: 'après AdaIN' },
    nEps: { at: px(0, 200), kind: 'matrix', cw: 58, rows: NOISE, label: 'bruit tiré' },
    nOut: { at: px(145, 200), kind: 'matrix', cw: 58, rows: NOISY, label: 'avec bruit' },
    stats: { at: px(0, 450), kind: 'chart', w: 9, h: 4.5, x: [-4, 31], y: [0, 3.6], ticks: { x: [0, 10, 20, 30] } },
    wa: { at: px(-90, 150), kind: 'matrix', cw: 58, rows: [[1], [-0.5]], label: 'style A' },
    wb: { at: px(90, 150), kind: 'matrix', cw: 58, rows: [[0.5], [0.25]], label: 'style B' },
    mix: { at: px(0, 450), kind: 'matrix', cw: 120, rows: [['niveau', 'style lu'], ['4 × 4', 'A'], ['8 × 8', 'A'], ['16 × 16', 'B'], ['32 × 32', 'B'], ['…', 'B'], ['1024 × 1024', 'B']] },
    trunc: { at: px(0, 450), kind: 'chart', w: 9, h: 5.5, x: [-0.4, 1.4], y: [-0.8, 0.8], ticks: { x: [1], y: [-0.5] }, axes: { x: 'w₁', y: 'w₂' } },
  },
  links: [['z', 'map'], ['map', 'w'], ['w', 'sb']],
  legend: { 'style A': '#cfe0f7', 'style B': '#cdeed6', 'tiré au hasard': '#ffd0c9' },
  metrics: ['Moyenne de la carte', 'Écart-type', 'Scale · bias'],
  steps: [
    { name: 'z passe d\'abord par un mapping', text: "Le générateur d'un GAN (vu avec les GANs) transforme un <i>bruit</i> z, des nombres tirés au hasard, en image. Dans un GAN classique, z entre en bas du réseau et règle tout à la fois : la pose, la lumière, l'identité, le fond. Bouger un seul nombre de z change les quatre. StyleGAN (Karras et al., 2019) ne donne plus z aux couches : un <i>mapping network</i>, un petit réseau de 8 couches, le traduit d'abord en un autre vecteur, <b>w</b>, le « style ». En vrai z et w ont 512 nombres ; ici 2, inventés comme tous les chiffres de cette scène.",
      show: ['z', 'map', 'w'], cells: { z: { '*,0': 'hot' }, w: { '*,0': 'on' } },
      metrics: { 'Moyenne de la carte': '–', 'Écart-type': '–', 'Scale · bias': '–' } },
    { name: 'Une feature map, deux statistiques', text: "Le réseau qui dessine part d'une grille constante apprise de 4 × 4, pas de z. Chaque convolution y produit des <i>feature maps</i> : des grilles de nombres, une par motif cherché. En voici une de 2 × 2 : 3, 9, 11, 17. Sa <b>moyenne</b> vaut 40 / 4 = <b>10</b>. Son <b>écart-type</b>, la distance typique à la moyenne : écarts −7, −1, 1, 7 ; carrés 49, 1, 1, 49 ; leur moyenne 25 ; racine = <b>5</b>. Sur l'axe : les quatre nombres, et une barre qui va de moyenne − écart-type à moyenne + écart-type, notée 10 ± 5.",
      show: ['x', 'stats'], chart: { stats: before },
      metrics: { 'Moyenne de la carte': '10', 'Écart-type': '5' } },
    { name: 'Normaliser : effacer ces statistiques', text: "On retire la moyenne et on divise par l'écart-type : <b>(x − 10) / 5</b>. Le 3 devient (3 − 10) / 5 = <b>−1,4</b>, le 17 devient 1,4. La carte normalisée a une moyenne de 0 et un écart-type de 1. L'ordre des cases est gardé (la plus forte reste la plus forte), mais le niveau et l'ampleur d'origine ont disparu.",
      show: ['x', 'norm', 'stats'], chart: { stats: [...before, ...normed] },
      metrics: { 'Moyenne de la carte': '0', 'Écart-type': '1' } },
    { name: 'w donne un scale et un bias', text: "Le style entre ici. Une <i>projection</i>, une ligne de poids appris par nombre à produire, tire de w deux nombres pour cette carte. Le <b>scale</b> (l'ampleur) : 1,5 × 1 + (−1) × (−0,5) = <b>2</b>. Le <b>bias</b> (le niveau) : 0,5 × 1 + (−1) × (−0,5) = <b>1</b>. Chaque feature map de chaque niveau a sa propre projection : le même w leur donne à chacune un scale et un bias différents.",
      show: ['proj', 'w', 'sb', 'x', 'norm', 'stats'], cells: { w: { '*,0': 'on' }, sb: { '*,0': 'on' } }, chart: { stats: [...before, ...normed] },
      metrics: { 'Scale · bias': '2 · 1' } },
    { name: 'AdaIN : normaliser, puis restyler', text: "<i>AdaIN</i> (<i>adaptive instance normalization</i>) fait les deux gestes à la suite : <b>sortie = scale × normalisée + bias</b>. En haut à gauche : 2 × (−1,4) + 1 = <b>−1,8</b> ; en bas à droite : 2 × 1,4 + 1 = 3,8. Regarde l'axe : la carte a maintenant une moyenne de 1, le bias, et un écart-type de 2, le scale. Pour StyleGAN, le « style » d'une carte, ce sont ces deux statistiques, et c'est w qui les écrit.",
      show: ['proj', 'w', 'sb', 'x', 'norm', 'out', 'stats'], cells: { w: { '*,0': 'on' }, sb: { '*,0': 'on' }, out: all('on') }, chart: { stats: [...before, ...normed, ...styled] },
      metrics: { 'Moyenne de la carte': ['1', 'good'], 'Écart-type': ['2', 'good'] } },
    { name: 'Ce qui entrait est effacé', text: "Change la carte d'entrée : la même doublée, moins 5, soit 1, 13, 17, 29. Moyenne 15, écart-type 10. Normalisée : (1 − 15) / 10 = −1,4… exactement la même grille qu'avant, donc exactement la même sortie. La normalisation jette le niveau et l'ampleur laissés par les couches d'avant. Le style d'un niveau ne dépend donc que du w lu <b>à ce niveau</b>.",
      show: ['proj', 'w', 'sb', 'x', 'norm', 'out', 'stats'], rows: { x: X2 }, cells: { w: { '*,0': 'on' }, sb: { '*,0': 'on' }, out: all('on') }, badge: { x: '× 2, − 5' },
      chart: { stats: [...row(2.8, X2, 15, 10, 'grey', 'avant : 15 ± 10'), ...normed, ...styled] },
      metrics: { 'Moyenne de la carte': '1', 'Écart-type': '2' } },
    { name: 'Style mixing : deux w, une image', text: "Puisque chaque niveau relit w, on peut en donner deux. La résolution double de 4 × 4 à 1024 × 1024 : 9 niveaux, 2 AdaIN chacun, 18 lectures de w. Les premiers niveaux, grossiers, posent la pose et l'identité ; les suivants, fins, la lumière et la couleur. Avec w<sub>A</sub> en haut du tableau et w<sub>B</sub> ensuite, on obtient la personne de A sous l'éclairage de B. (La coupure après 8 × 8 est un exemple.)",
      show: ['wa', 'wb', 'mix'], cells: { wa: { '*,0': 'on' }, wb: { '*,0': 'ok' }, mix: { '1,*': 'on', '2,*': 'on', '3,*': 'ok', '4,*': 'ok', '5,*': 'ok', '6,*': 'ok' } },
      metrics: { 'Moyenne de la carte': '–', 'Écart-type': '–', 'Scale · bias': '18 lectures de w' } },
    { name: 'Un bruit par couche : le détail', text: "Après chaque AdaIN, on ajoute à chaque case un nombre tiré au hasard, multiplié par une dose apprise, ici 0,1. En haut à gauche : −1,8 + 0,1 × 0,5 = <b>−1,75</b>. La moyenne passe de 1 à 1,01 et l'écart-type de 2 à 1,98 : le style ne bouge presque pas. Ce bruit ne règle que le détail qui peut tomber n'importe comment : les pores de la peau, les mèches. Même w et autre tirage : même visage, autres mèches.",
      show: ['nIn', 'nEps', 'nOut', 'stats'], cells: { nIn: all('on'), nEps: all('hot') },
      chart: { stats: [...row(2.2, OUT, 1, 2, 'blue', 'après AdaIN : 1 ± 2'), ...row(0.8, NOISY, 1.01, 1.98, 'red', 'avec bruit : 1,01 ± 1,98')] },
      metrics: { 'Moyenne de la carte': '1,01', 'Écart-type': '1,98', 'Scale · bias': '2 · 1' } },
    { name: 'Truncation trick : le bouton ψ', text: "Chaque point gris est le w d'un z tiré au hasard ; leur moyenne est w̄. Loin de w̄, le générateur a vu peu d'exemples et rate plus souvent. À la génération on rapproche donc w de la moyenne : <b>w′ = w̄ + ψ × (w − w̄)</b>, avec ψ (psi) entre 0 et 1. Ici w̄ = (0,4 ; 0,2) et ψ = 0,7 : 0,4 + 0,7 × 0,6 = <b>0,82</b> et 0,2 + 0,7 × (−0,7) = <b>−0,29</b>. ψ = 1 garde toute la variété ; ψ = 0 rend toujours le même visage moyen. Presque toutes les démos prennent 0,7.",
      show: ['trunc'],
      chart: { trunc: [...cloud, { arrow: [[0.4, 0.2], [1, -0.5]], color: 'blue' }, { dot: [0.4, 0.2], color: 'ink' }, { text: [0.4, 0.36], label: 'w̄ (0,4 ; 0,2)', color: 'ink', anchor: 'middle' },
        { dot: [1, -0.5], color: 'blue', r: 4 }, { text: [1.04, -0.64], label: 'w (ψ = 1)', color: 'blue', anchor: 'middle' },
        { dot: [0.82, -0.29], color: 'blue' }, { text: [0.9, -0.24], label: 'ψ = 0,7', color: 'blue', anchor: 'start' }, { text: [0.76, -0.38], label: '(0,82 ; −0,29)', color: 'blue', anchor: 'end' }] },
      metrics: { 'Moyenne de la carte': '–', 'Écart-type': '–', 'Scale · bias': 'ψ = 0,7' } },
  ],
}
}
