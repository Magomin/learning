// The scene of the lesson, in two halves. (1) PointNet's idea from the repo's lesson: the same computation on every point, then a max over the points,
// so the order of the points cannot matter. (2) NeRF's rendering of one pixel, with the repo's formulas: opacity = 1 − exp(−σ × δ),
// weight = opacity × the light that got through the points before, pixel = Σ weight × colour.
// Every figure is an invented example, computed below: a cloud of 4 points seen from above, the two features x + y and x − y (a real PointNet learns
// its features), and a ray of 4 points one unit apart (δ = 1) with densities 0, 0,69, 3, 3 and grey levels 0,2, 0,8, 0,4, 1.
// The picture: the cloud and the ray as plots, the features as numbers between brackets, opacities and weights as bars.
// Blue = the point being read, green = what is kept (the max, the pixel), red = what is hidden behind something opaque.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000
const CLOUD = { A: [1, 2], B: [3, 1], C: [2, 4], D: [4, 3] }
const feats = ([x, y]) => [x + y, x - y]
const table = (order, f, head) => [head, ...order.map((id) => [id, ...f(CLOUD[id])])]
const ORDER = ['A', 'B', 'C', 'D'], MIXED = ['C', 'A', 'D', 'B']
const best = [0, 1].map((k) => Math.max(...ORDER.map((id) => feats(CLOUD[id])[k])))
// the cells of the features table that hold a column's max, whatever the order of the lines
const winners = (order) => Object.fromEntries([0, 1].map((k) => [`${order.findIndex((id) => feats(CLOUD[id])[k] === best[k]) + 1},${k + 1}`, 'ok']))
const dots = (hot) => ORDER.map((id) => ({ dot: CLOUD[id], color: id === hot ? 'blue' : 'ink', label: id }))

const SIGMA = [0, 0.69, 3, 3], GREY = [0.2, 0.8, 0.4, 1]
const alpha = SIGMA.map((s) => r2(1 - Math.exp(-s)))
const through = alpha.map((_, i) => alpha.slice(0, i).reduce((t, a) => t * (1 - a), 1))   // the light left when the ray reaches point i
const weight = alpha.map((a, i) => r3(a * through[i])), part = weight.map((w, i) => r3(w * GREY[i]))
const pixel = r2(part.reduce((a, b) => a + b, 0)), PHOTO = 0.7
const fr = (v) => String(v).replace('.', ',')
const CAM = [0.5, 1], XS = [1.8, 3.1, 4.4, 5.7], on = (x) => [x, CAM[1] + 0.4 * (x - CAM[0])]
const ring = Array.from({ length: 41 }, (_, i) => [5.05 + 1.05 * Math.cos(i / 20 * Math.PI), on(5.05)[1] + 1.05 * Math.sin(i / 20 * Math.PI)])
const ray = (labels, hot) => [{ curve: ring, dash: true, color: 'grey' }, { text: [5.05, 4.15], label: 'objet', color: 'grey' },
  { arrow: [CAM, on(6.6)], color: 'grey' }, { dot: CAM, color: 'ink', r: 7 }, { text: [1, 0.5], label: 'caméra' },
  ...XS.flatMap((x, i) => [{ dot: on(x), color: i === hot ? 'red' : 'blue', r: [4, 6, 9, 9][i] },
    // a label above the ray for points 1 and 3, below it for 2 and 4: side by side they would run into each other
    { text: i % 2 ? [x + (i === 3 ? -0.15 : 0.2), on(x)[1] - 0.6] : [x - 0.2, on(x)[1] + 0.5], label: labels[i], color: i === hot ? 'red' : 'blue' }])]
const bars = (values, colors) => values.map((v, i) => ({ bar: [i + 1, v], color: colors[i], label: fr(v) }))
window.SCENE = {
  nodes: {
    cloud: { at: px(0, 190), kind: 'chart', w: 5, h: 4, x: [0, 5], y: [0, 5], ticks: { x: [1, 2, 3, 4], y: [1, 2, 3, 4] }, axes: { x: 'x', y: 'y' } },
    PT: { at: px(-90, 385), kind: 'matrix', cw: 34, rows: table(ORDER, (p) => p, ['', 'x', 'y']), label: 'les points' },
    H: { at: px(75, 385), kind: 'matrix', cw: 48, rows: table(ORDER, feats, ['', 'x+y', 'x−y']), label: 'features' },
    G: { at: px(75, 450), kind: 'matrix', cw: 48, rows: [['max', ...best]], label: 'le nuage entier' },
    ray: { at: px(0, 190), kind: 'chart', w: 7, h: 4, x: [0, 7], y: [0, 4.5] },
    bars: { at: px(0, 420), kind: 'chart', w: 7, h: 3.6, x: [0.3, 4.7], y: [0, 1.2], ticks: { x: [1, 2, 3, 4] } },
    cmp: { at: px(0, 420), kind: 'chart', w: 7, h: 3.6, x: [0.3, 4.7], y: [0, 1.2] },
  },
  metrics: ['Entrée', 'Calcul', 'Sortie'],
  steps: [
    { name: 'Un nuage de points', text: 'Un LIDAR (un télémètre laser qui balaie) ne rend pas une image : il rend un <i>point cloud</i>, un nuage de points, chacun avec ses coordonnées. Ici un exemple inventé de 4 points vus de dessus. Pas de grille de pixels, et <b>pas d\'ordre</b> : A, B, C, D ou D, C, B, A, c\'est le même objet. Un réseau qui lit une liste doit donc donner la même réponse dans tous les ordres.',
      show: ['cloud', 'PT'], chart: { cloud: dots() },
      metrics: { 'Entrée': '4 points', Calcul: '–', Sortie: '–' } },
    { name: 'Le même calcul pour chaque point', text: 'Première moitié de l\'idée de PointNet : on applique <b>le même petit réseau</b> à chaque point, séparément. Il en sort des <i>features</i> (des nombres qui décrivent le point). Ici deux features inventées : x + y et x − y. Pour A (1, 2) : 1 + 2 = <b>3</b> et 1 − 2 = <b>−1</b>.',
      show: ['cloud', 'PT', 'H'], chart: { cloud: dots('A') }, cells: { PT: { '1,*': 'on' }, H: { '1,*': 'on' } },
      metrics: { 'Entrée': 'A (1, 2)', Calcul: '1 + 2 et 1 − 2', Sortie: '3 et −1' } },
    { name: 'Le max de chaque colonne', text: 'Seconde moitié : pour résumer le nuage, on garde le <b>plus grand</b> nombre de chaque colonne. Pour x + y : 7, donné par D. Pour x − y : 2, donné par B. Ce vecteur (7, 2) décrit le nuage entier ; c\'est lui qu\'un classifieur lit pour dire « chaise » ou « table ».',
      show: ['cloud', 'PT', 'H', 'G'], chart: { cloud: dots() }, cells: { H: winners(ORDER), G: { '0,1': 'ok', '0,2': 'ok' } },
      metrics: { 'Entrée': '4 lignes', Calcul: 'max par colonne', Sortie: ['(7, 2)', 'good'] } },
    { name: 'Mélanger : même résultat', text: 'On présente les points dans un autre ordre : C, A, D, B. Chaque ligne bouge, mais le plus grand d\'une colonne reste le plus grand : toujours <b>(7, 2)</b>. Et avec 4 points ou 4 000, le vecteur garde la même taille. Le max est une fonction <i>symétrique</i> : l\'ordre de ce qu\'on lui donne ne compte pas.',
      show: ['cloud', 'PT', 'H', 'G'], chart: { cloud: dots() },
      rows: { PT: table(MIXED, (p) => p, ['', 'x', 'y']), H: table(MIXED, feats, ['', 'x+y', 'x−y']) }, cells: { H: winners(MIXED), G: { '0,1': 'ok', '0,2': 'ok' } },
      metrics: { 'Entrée': 'C, A, D, B', Sortie: ['(7, 2)', 'good'] } },
    { name: 'NeRF : un rayon par pixel', text: 'Autre façon de tenir une scène en 3D : un réseau à qui on demande, pour un endroit (x, y, z), « quelle <b>densité</b> de matière et quelle couleur ici ? ». C\'est un <i>NeRF</i>. Pour calculer un pixel, on tire un rayon depuis la caméra et on interroge le réseau en quelques points. Ici 4 points, densités inventées : 0 dans le vide, 0,69 dans une fumée légère, 3 et 3 dans l\'objet.',
      show: ['ray'], chart: { ray: ray(['σ = 0', 'σ = 0,69', 'σ = 3', 'σ = 3']) },
      metrics: { 'Entrée': '1 rayon, 4 points', Calcul: '–', Sortie: '–' } },
    { name: 'De la densité à l\'opacité', text: 'La densité se note σ (sigma). L\'<i>opacité</i> d\'un point est la part de lumière qu\'il arrête : 1 − exp(−σ × δ), où δ (delta) est la distance jusqu\'au point suivant, ici 1, et exp(−a) vaut e, soit 2,718, à la puissance −a. Vide : 1 − 1 = <b>0</b>. Fumée : 1 − 0,5 = <b>0,5</b>. Objet : 1 − 0,05 = <b>0,95</b>.',
      show: ['ray', 'bars'], chart: { ray: ray(['1', '2', '3', '4']), bars: [...bars(alpha, ['blue', 'blue', 'blue', 'blue']), { text: [0.45, 1.12], label: 'opacité', anchor: 'start' }] },
      metrics: { 'Entrée': 'σ = 0 · 0,69 · 3 · 3', Calcul: '1 − exp(−σ)', Sortie: alpha.map(fr).join(' · ') } },
    { name: 'Ce qui est derrière compte moins', text: 'Un point ne pèse que sur la lumière <b>encore là</b> quand le rayon l\'atteint. Point 2 : rien avant lui, poids 0,5. Point 3 : la fumée a laissé passer la moitié, 0,5 × 0,95 = <b>0,475</b>. Point 4 : il reste 0,5 × 0,05 = 0,025 de lumière, poids 0,025 × 0,95 = <b>0,024</b>. Aussi dense que le point 3, il est caché derrière lui.',
      show: ['ray', 'bars'], chart: { ray: ray(['1', '2', '3', '4'], 3), bars: [...bars(weight, ['blue', 'blue', 'blue', 'red']), { text: [0.45, 1.12], label: 'poids', anchor: 'start' }] },
      metrics: { 'Entrée': 'opacités', Calcul: 'opacité × reste', Sortie: weight.map(fr).join(' · ') } },
    { name: 'La couleur du pixel', text: 'Le réseau donne aussi une couleur par point ; ici un niveau de gris, de 0 (noir) à 1 (blanc) : 0,2, puis 0,8, 0,4 et 1. Le pixel est la somme des poids × couleurs : 0,5 × 0,8 + 0,475 × 0,4 + 0,024 × 1 = 0,4 + 0,19 + 0,024 = <b>0,61</b>. C\'est le <i>volumetric rendering</i> (rendu en volume).',
      show: ['ray', 'bars'], chart: { ray: ray(['1', '2', '3', '4']), bars: [...bars(part, ['green', 'green', 'green', 'green']), { text: [0.45, 1.12], label: 'poids × couleur', anchor: 'start' }] },
      metrics: { 'Entrée': 'gris 0,8 · 0,4 · 1', Calcul: part.slice(1).map(fr).join(' + '), Sortie: [fr(pixel), 'good'] } },
    { name: 'Apprendre à partir de photos', text: 'Sur la vraie photo prise de cet endroit, ce pixel vaut 0,70. L\'écart au carré, (0,61 − 0,70)² = <b>0,0081</b>, est la <i>loss</i> (l\'erreur à réduire) : elle corrige les poids du réseau, rayon après rayon, photo après photo. Personne ne lui donne jamais la forme en 3D : elle finit rangée dans ses poids, parce que c\'est la seule façon de retrouver toutes les photos.',
      show: ['ray', 'cmp'], chart: { ray: ray(['1', '2', '3', '4']), cmp: [{ bar: [1.5, pixel], color: 'green', label: 'rendu ' + fr(pixel) }, { bar: [3.5, PHOTO], color: 'grey', label: 'photo 0,70' }] },
      metrics: { 'Entrée': '0,61 et 0,70', Calcul: '(0,61 − 0,70)²', Sortie: fr(r3((pixel - PHOTO) ** 2 * 10) / 10) } },
  ],
}
}
