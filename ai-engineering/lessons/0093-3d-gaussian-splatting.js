// The scene of the lesson: one pixel rendered by 3D Gaussian Splatting, on a single row of pixels so that a Gaussian is a bell curve.
// The rule is the repo's lesson: alpha = opacity × exp(−0.5 × (d / sigma)²), the Gaussians sorted by depth, pixel = sum of alpha × T × colour,
// T = product of (1 − alpha) of those in front; then gradient descent on every parameter, and densification (split, clone, prune).
// The repo's figures used in the text: about 30,000 iterations, about 100,000 Gaussians at the start, 1 to 5 million at the end.
// Invented here: the three Gaussians (centres, widths, opacities, depths, grey levels), the pixel looked at (4) and the photo's value (0.9).
// Every share and every pixel value below is computed from them; exp(−0.5) = 0.61 is rounded so that B leaves 0.5 × 0.61 = 0.3.
// The picture: the Gaussians as bell curves on a chart, what each leaves on the pixel as a table, the shares of the pixel as bars.
// Red = Gaussian A, blue = B, green = C, grey = what is left over or what was there before.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const bell = (centre, sigma, opacity) => (x) => opacity * Math.exp(-0.5 * ((x - centre) / sigma) ** 2)
const A = bell(4, 1, 0.6), B = bell(5, 1, 0.5), C = bell(4, 2.5, 0.9), A7 = bell(4, 1, 0.7)
const G = { A: { color: 'red', tint: 'hot', depth: '1 m', grey: 1 }, B: { color: 'blue', tint: 'on', depth: '2 m', grey: 0.2 }, C: { color: 'green', tint: 'ok', depth: '3 m', grey: 0.5 } }
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',')
const PIXEL = { seg: [[4, 0], [4, 1.02]], dash: true, color: 'grey' }
const curves = (a = A) => [{ fn: C, color: 'green' }, { text: [1.1, 0.62], label: 'C', color: 'green' }, { fn: B, color: 'blue' }, { text: [6.25, 0.36], label: 'B', color: 'blue' },
  { fn: a, color: 'red' }, { text: [3.1, 0.6], label: 'A', color: 'red' }, PIXEL, { text: [4.1, 1.06], label: 'pixel 4', anchor: 'start' }, { dot: [4, C(4)], color: 'green', r: 4 }, { dot: [4, B(4)], color: 'blue', r: 4 }, { dot: [4, a(4)], color: 'red', r: 4 }]
// the table of what each Gaussian leaves on pixel 4, in the order they are composited
const table = (order, alpha = {}) => [['', 'prof.', 'α', 'gris'], ...order.map((n) => [n, G[n].depth, alpha[n] ?? { A: 0.6, B: 0.3, C: 0.9 }[n], G[n].grey])]
const tints = (order) => Object.fromEntries(order.map((n, i) => [`${i + 1},0`, G[n].tint]))
// the shares of the pixel: each Gaussian takes alpha × what is left, in order; the last bar is what is left for the background
const shares = (list, rest = true) => {
  let T = 1
  const bars = list.flatMap(([n, alpha], i) => { const share = T * alpha; T *= 1 - alpha; return [{ bar: [i + 1, share], color: G[n].color, label: fr(share) }, { text: [i + 1, -0.1], label: n, color: G[n].color }] })
  return rest ? [...bars, { bar: [4, T], color: 'grey', label: fr(T) }, { text: [4, -0.1], label: 'reste', color: 'grey' }] : bars
}
window.SCENE = {
  nodes: {
    bells: { at: px(0, 0), kind: 'chart', w: 9, h: 3.2, x: [0, 8], y: [0, 1.1], ticks: { x: [2, 4, 6], y: [0.5, 1] }, axes: { x: 'pixels' } },
    table: { at: px(-120, 172), kind: 'matrix', cw: 40, rows: table(['A', 'B', 'C']), label: 'au pixel 4' },
    parts: { at: px(98, 172), kind: 'chart', w: 5, h: 2.7, x: [0.4, 4.6], y: [0, 1], label: 'parts du pixel' },
  },
  metrics: ['Gaussienne', 'Calcul', 'Pixel'],
  steps: [
    { name: 'Une scène faite de taches floues', text: 'Le <i>3D Gaussian Splatting</i> (3DGS) décrit une scène par des millions de taches floues posées dans l\'espace, des <b>gaussiennes</b>. Vue d\'une caméra, chacune s\'écrase (<i>splat</i>) en tache floue sur l\'écran. Regarde-en une le long d\'une seule ligne de pixels : c\'est une cloche. Elle a un centre (le pixel 4), une largeur σ (sigma, ici 1 pixel), une opacité (0,6, la hauteur du sommet) et une couleur, ici un simple niveau de gris de 0 (noir) à 1 (blanc). Tous les chiffres de la scène sont inventés.',
      show: ['bells'],
      chart: { bells: [{ fn: A, color: 'red' }, { seg: [[4, 0], [4, 0.6]], dash: true, color: 'grey' }, { text: [4, -0.07], label: 'centre' }, { dot: [4, 0.6], color: 'red', label: 'opacité 0,6' },
        { seg: [[4, A(5)], [5, A(5)]], color: 'ink', label: 'σ = 1' }] },
      metrics: { Gaussienne: 'A', Calcul: '–', Pixel: '–' } },
    { name: 'Ce qu\'elle dépose sur un pixel', text: 'Sur un pixel, une gaussienne dépose <b>α (alpha) = opacité × cloche</b>. La cloche vaut exp(−½ × (d / σ)²), où d est la distance du pixel au centre et exp(x) le nombre e ≈ 2,718 à la puissance x : 1 au centre, 0,61 à une largeur σ, 0,14 à deux. Au pixel 4, A est centrée : α = 0,6 × 1 = <b>0,6</b>. B, d\'opacité 0,5, est centrée un pixel plus loin : α = 0,5 × 0,61 = <b>0,3</b>.',
      show: ['bells'],
      chart: { bells: [{ fn: B, color: 'blue' }, { fn: A, color: 'red' }, PIXEL, { text: [4.1, 1.06], label: 'pixel 4', anchor: 'start' },
        { seg: [[0, 0.6], [4, 0.6]], dash: true, color: 'red' }, { text: [0.15, 0.71], label: 'A : α = 0,6', color: 'red', anchor: 'start' }, { dot: [4, 0.6], color: 'red' },
        { seg: [[0, B(4)], [4, B(4)]], dash: true, color: 'blue' }, { text: [0.15, 0.41], label: 'B : α = 0,3', color: 'blue', anchor: 'start' }, { dot: [4, B(4)], color: 'blue' }] },
      metrics: { Gaussienne: 'B', Calcul: '0,5 × 0,61', Pixel: 'α = 0,3' } },
    { name: 'Trier du plus proche au plus loin', text: 'Une troisième gaussienne, C, large comme un mur de fond, dépose α = 0,9 sur ce pixel. Trois taches couvrent donc le pixel 4 : laquelle cache laquelle ? Chacune a une profondeur, sa distance à la caméra. On les <b>trie</b> de la plus proche à la plus lointaine : A (1 m), B (2 m), C (3 m). Ce tri est refait pour chaque point de vue.',
      show: ['bells', 'table'], chart: { bells: curves() }, cells: { table: tints(['A', 'B', 'C']) },
      metrics: { Gaussienne: 'A, B, C', Calcul: 'tri par profondeur', Pixel: '–' } },
    { name: 'La plus proche se sert en premier', text: 'Le pixel a un budget de 1 : la <i>transmittance</i> T, la part de lumière qui passe encore. A est devant : elle prend α × T = 0,6 × 1 = <b>0,6</b> du pixel et y met son gris, 0,6 × 1 = 0,6. Pour celles de derrière il reste T = 1 − 0,6 = <b>0,4</b>.',
      chart: { bells: curves(), parts: shares([['A', 0.6]]) }, cells: { table: { ...tints(['A', 'B', 'C']), '1,2': 'hot', '1,3': 'hot' } },
      metrics: { Gaussienne: 'A', Calcul: '0,6 × 1 × gris 1', Pixel: '0,6 pour l\'instant' } },
    { name: 'Les suivantes se partagent le reste', text: 'B prend 0,3 de ce qui reste : 0,3 × 0,4 = <b>0,12</b>, et T tombe à 0,4 × 0,7 = 0,28. C prend 0,9 × 0,28 = <b>0,252</b> ; il reste 0,028 pour le fond. Le pixel est la somme des parts, chacune fois son gris : 0,6 × 1 + 0,12 × 0,2 + 0,252 × 0,5 = <b>0,75</b>. C\'est l\'<i>alpha compositing</i>, toute la formule du rendu : pixel = somme des α × T × couleur.',
      chart: { bells: curves(), parts: shares([['A', 0.6], ['B', 0.3], ['C', 0.9]]) }, cells: { table: tints(['A', 'B', 'C']) },
      metrics: { Gaussienne: 'A, B, C', Calcul: '0,6 + 0,024 + 0,126', Pixel: ['0,75', 'good'] } },
    { name: 'L\'ordre change le pixel', text: 'Mêmes gaussiennes, caméra de l\'autre côté : l\'ordre s\'inverse, C est devant. Elle prend 0,9 d\'entrée ; B n\'a plus que 0,3 × 0,1 = 0,03 et A 0,6 × 0,07 = 0,042. Pixel : 0,9 × 0,5 + 0,03 × 0,2 + 0,042 × 1 = <b>0,5</b> au lieu de 0,75. Voilà pourquoi on trie à chaque vue, et pourquoi une tache parasite devant la caméra (un <i>floater</i>) gâche l\'image.',
      chart: { bells: curves(), parts: shares([['C', 0.9], ['B', 0.3], ['A', 0.6]]) }, rows: { table: table(['C', 'B', 'A']) }, cells: { table: tints(['C', 'B', 'A']) }, badge: { table: 'ordre inversé' },
      metrics: { Gaussienne: 'C, B, A', Calcul: '0,45 + 0,006 + 0,042', Pixel: ['0,5', 'bad'] } },
    { name: 'Apprendre : la photo corrige', text: 'Sur la vraie photo ce pixel vaut 0,9 ; on a rendu 0,75. Essai : monter l\'opacité de A de 0,6 à 0,7. Pixel : 0,7 × 1 + 0,09 × 0,2 + 0,189 × 0,5 = <b>0,81</b>, plus près de la photo. Le rendu n\'est fait que de produits, de sommes et d\'exp : on sait calculer la pente de l\'erreur pour chaque centre, largeur, opacité et couleur. On les corrige tous par descente de gradient (un petit pas à l\'opposé de la pente), environ 30 000 fois selon le dépôt.',
      chart: { bells: [{ fn: A, color: 'grey', dash: true }, ...curves(A7)], parts: shares([['A', 0.7], ['B', 0.3], ['C', 0.9]]) },
      rows: { table: table(['A', 'B', 'C'], { A: 0.7 }) }, cells: { table: { ...tints(['A', 'B', 'C']), '1,2': 'hot' } },
      metrics: { Gaussienne: 'A : 0,6 → 0,7', Calcul: 'photo : 0,9', Pixel: ['0,75 → 0,81', 'good'] } },
    { name: 'Ajouter et retirer des gaussiennes', text: 'Un nombre fixe de gaussiennes ne suffit pas. Pendant l\'entraînement, là où la pente reste forte : une grosse gaussienne est coupée en deux petites (<i>split</i>), une petite est dupliquée (<i>clone</i>). Celle dont l\'opacité tombe presque à zéro est supprimée (<i>prune</i>). C\'est la <i>densification</i> : selon le dépôt, une scène part d\'environ 100 000 gaussiennes et finit entre 1 et 5 millions.',
      show: ['bells'],
      chart: { bells: [{ fn: bell(1.7, 1, 0.7), color: 'grey', dash: true }, { fn: bell(1.1, 0.45, 0.75), color: 'ink' }, { fn: bell(2.3, 0.45, 0.75), color: 'ink' }, { text: [1.7, 0.92], label: 'split : 1 → 2' },
        { fn: bell(4.3, 0.3, 0.6), color: 'ink' }, { fn: bell(5, 0.3, 0.6), color: 'ink' }, { arrow: [[4.4, 0.7], [4.95, 0.7]], color: 'ink' }, { text: [4.65, 0.92], label: 'clone : + 1' },
        { fn: bell(7, 0.5, 0.1), color: 'grey', dash: true }, { text: [7, 0.2], label: 'prune', color: 'grey' }] },
      metrics: { Gaussienne: '100 000 → millions', Calcul: 'split, clone, prune', Pixel: '–' } },
  ],
}
}
