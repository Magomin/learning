// The scene of the lesson: PCA by hand, the five steps of the repo's lesson (center, covariance, eigenvectors, sort, project).
// An invented example: four examples with two features, (1, 1), (3, 2), (4, 1), (4, 4). Mean (3, 2); centered: (−2, −1), (0, 0), (1, −1), (1, 2).
// Covariance, divided by n − 1 = 3 as np.cov does in the repo's code: [[2, 1], [1, 2]], the matrix of lesson 0010: eigenvalues 3 along (1, 1) and 1 along (1, −1).
// Projections on (1, 1)/√2: −2.12, 0, 0, 2.12 (variance 3). Rebuilt points: (−1.5, −1.5), (0, 0), (0, 0), (1.5, 1.5); squared errors 0.5 + 0 + 2 + 0.5 = 3, over 3 = 1, the dropped eigenvalue.
// The table of step 8 (eigenvalues 4.73, 2.51, 1.12, 0.89 and their shares) is the repo's. The two rings of step 9 are drawn here, after the repo's « concentric circles ».
// Colours: blue a data point, red the first direction (PC1), yellow the second (PC2), green what is kept after projecting, grey what is past.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const RAW = [[1, 1], [3, 2], [4, 1], [4, 4]], PTS = [[-2, -1], [0, 0], [1, -1], [1, 2]], PROJ = [[-1.5, -1.5], [0, 0], [0, 0], [1.5, 1.5]]
const tag = ([x, y]) => `(${x}, ${y})`.replace(/-/g, '−')
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const dots = (list, color = 'blue', labels) => list.map((p) => ({ dot: p, color, r: 6, label: labels ? tag(p) : undefined }))
// the centered points with their coordinates: the two on the row −1 are named under the point, clear of the axis numbers
const NAMED = [...dots(PTS), ...PTS.map(([x, y]) => (y < 0 ? say(x, y - 0.6, tag([x, y]), 'blue', 'middle') : say(x + 0.2, y + 0.3, tag([x, y]), 'blue')))]
const PC1 = [{ seg: [[-3.2, -3.2], [3.2, 3.2]], dash: true, color: 'red' }, say(3.3, 2.45, 'PC1', 'red', 'end')]
const PC2 = [{ seg: [[-2.2, 2.2], [2.2, -2.2]], dash: true, color: 'yellow' }, say(-2.3, 2.75, 'PC2', 'yellow')]
const ring = (n, r, color, turn = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(turn + i / n * 2 * Math.PI), r * Math.sin(turn + i / n * 2 * Math.PI)]).flatMap(([x, y]) => [{ dot: [x, y], color, r: 5 }, { dot: [x, -3], color, r: 4.5 }])
const SHARE = [0.473, 0.251, 0.112, 0.089], CUMUL = [0.473, 0.724, 0.836, 0.925]
window.SCENE = {
  nodes: {
    raw: { at: P(0, 0), kind: 'chart', w: 7, h: 7, x: [-0.5, 5.5], y: [-0.5, 5.5], grid: true, ticks: { x: [1, 2, 3, 4, 5], y: [1, 2, 3, 4, 5] }, axes: { x: 'feature 1', y: 'feature 2' } },
    plane: { at: P(0, 0), kind: 'chart', w: 7, h: 7, x: [-3.5, 3.5], y: [-3.5, 3.5], grid: true, ticks: { x: [-2, -1, 1, 2], y: [-2, -1, 1, 2] } },
    C: { at: P(3.35, -4.4), kind: 'matrix', rows: [[2, 1], [1, 2]], size: 1.5, label: 'covariance' },
    share: { at: P(3.35, 0), kind: 'chart', w: 2.6, h: 3, x: [0.3, 2.7], y: [0, 1.15], label: 'part de variance' },
    cumul: { at: P(0, 0), kind: 'chart', w: 7, h: 6, x: [0.3, 4.7], y: [0, 1.1], ticks: { x: [1, 2, 3, 4], y: [0.5, 0.95] }, label: 'variance gardée selon le nombre d\'axes (dépôt)' },
    rings: { at: P(0, 0), kind: 'chart', w: 7, h: 7.7, x: [-3.5, 3.5], y: [-4.2, 3.5] },
  },
  metrics: ['Nombres par exemple', 'Valeurs propres', 'Variance gardée'],
  steps: [
    { name: 'Quatre exemples, deux features', text: 'Une image de chiffre manuscrit, c\'est 784 <i>features</i> (les nombres qui décrivent un exemple) : impossible à dessiner, et beaucoup se répètent. La <b>PCA</b> en garde moins en perdant le moins possible. On la déroule en petit : quatre exemples inventés, deux features chacun, à réduire à <b>un seul nombre</b>.',
      show: ['raw'], chart: { raw: dots(RAW, 'blue', true) },
      metrics: { 'Nombres par exemple': '2', 'Valeurs propres': '–', 'Variance gardée': '–' } },
    { name: 'Centrer : ôter la moyenne', text: 'Moyenne de la feature 1 : (1 + 3 + 4 + 4) / 4 = <b>3</b>. De la feature 2 : (1 + 2 + 1 + 4) / 4 = <b>2</b>. On ôte (3, 2) à chaque point : (1, 1) devient (−2, −1), (3, 2) devient (0, 0). Le nuage est le même, posé autour de zéro.',
      show: ['plane'], chart: { plane: NAMED } },
    { name: 'Covariance : qui bouge avec qui', text: 'La <b>variance</b> d\'une feature mesure son étalement : la somme de ses carrés, divisée par n − 1 = 3. Feature 1 : (4 + 0 + 1 + 1) / 3 = <b>2</b> ; feature 2, pareil : 2. La <b>covariance</b> fait la même chose avec les produits feature 1 × feature 2 : (2 + 0 − 1 + 2) / 3 = <b>1</b>. Positive : elles montent ensemble.',
      show: ['plane', 'C'], chart: { plane: NAMED }, cells: { C: { '0,1': 'on', '1,0': 'on' } }, badge: { C: 'variances 2, covariance 1' } },
    { name: 'PC1 : la direction la plus étalée', text: 'Un <i>eigenvector</i> (vecteur propre) d\'une matrice est une direction qu\'elle étire sans la tourner. Ici : [[2, 1], [1, 2]] @ (1, 1) = (3, 3) = <b>3</b> × (1, 1). La direction (1, 1) est la <b>première composante principale</b>, PC1, et son <i>eigenvalue</i> 3 est la variance du nuage le long d\'elle.',
      show: ['plane', 'C'], chart: { plane: [...PC1, { arrow: [[0, 0], [1, 1]], color: 'red' }, ...dots(PTS)] }, badge: { C: '@ (1, 1) = (3, 3)' },
      metrics: { 'Valeurs propres': '3' } },
    { name: 'PC2, et le partage', text: 'L\'autre eigenvector est (1, −1), perpendiculaire, d\'eigenvalue <b>1</b> : [[2, 1], [1, 2]] @ (1, −1) = (1, −1). Le nuage est trois fois plus étalé le long de PC1. Part de PC1 : 3 / (3 + 1) = <b>75 %</b> de la variance ; PC2 : 25 %. C\'est l\'<i>explained variance ratio</i>.',
      show: ['plane', 'C', 'share'], chart: { plane: [...PC1, ...PC2, { arrow: [[0, 0], [1, 1]], color: 'red' }, { arrow: [[0, 0], [1, -1]], color: 'yellow' }, ...dots(PTS)],
        share: [{ bar: [1, 0.75], color: 'red', label: '75 %' }, { bar: [2, 0.25], color: 'yellow', label: '25 %' }, say(1, -0.13, 'PC1', 'red', 'middle'), say(2, -0.13, 'PC2', 'yellow', 'middle')] },
      badge: { C: '@ (1, −1) = (1, −1)' },
      metrics: { 'Valeurs propres': '3 et 1' } },
    { name: 'Projeter : un nombre par point', text: 'On ramène (1, 1) à la longueur 1 : (0,71 ; 0,71). Le nouveau nombre de chaque point est son <i>dot product</i> avec cette direction : z = 0,71 × feature 1 + 0,71 × feature 2. Pour (1, 2) : 0,71 × 3 = <b>2,12</b>. Pour (−2, −1) : <b>−2,12</b>. Les deux autres : 0. Deux nombres par exemple sont devenus un.',
      show: ['plane'], chart: { plane: [...PC1, ...PTS.map((p, i) => ({ seg: [p, PROJ[i]], dash: true, color: 'green' })), ...dots(PTS), ...dots([PROJ[0], PROJ[1], PROJ[3]], 'green'),
        say(1.75, 1.2, 'z = 2,12', 'green'), say(-1.25, -1.45, '−2,12', 'green'), say(-0.25, 0.3, 'z = 0', 'green', 'end')] },
      metrics: { 'Nombres par exemple': ['1', 'good'], 'Variance gardée': '75 %' } },
    { name: 'Ce qu\'on a perdu', text: 'Revenir en arrière : z × (0,71 ; 0,71). Le point (1, 2) revient en (1,5 ; 1,5), pas chez lui ; (0, 0) et (1, −1) reviennent <b>tous deux</b> en (0, 0) : on ne les distingue plus. Erreur au carré, sommée : 0,5 + 0 + 2 + 0,5 = 3, divisée par 3 : <b>1</b>. C\'est exactement l\'eigenvalue qu\'on a jetée.',
      show: ['plane'], chart: { plane: [...PC1, ...PTS.map((p, i) => ({ seg: [p, PROJ[i]], color: 'grey' })), ...dots(PTS, 'grey'), ...dots([PROJ[0], PROJ[1], PROJ[3]], 'green'),
        say(1.75, 1.2, '(1,5 ; 1,5)', 'green'), say(-0.25, 0.35, 'deux points ici', 'green', 'end'), say(1, 2.5, '(1, 2)', 'grey', 'middle')] },
      metrics: { 'Variance gardée': '75 %', 'Valeurs propres': '3 gardée, 1 jetée' } },
    { name: 'Combien d\'axes garder', text: 'Avec beaucoup de features, on trie les eigenvalues et on cumule leurs parts. Dans le tableau du dépôt : 4,73 ; 2,51 ; 1,12 ; 0,89 sur un total de 10, soit 47,3 %, puis 72,4 %, 83,6 %, 92,5 % en cumulé. On garde assez d\'axes pour passer un seuil, souvent <b>95 %</b> : ici quatre ne suffisent pas encore.',
      show: ['cumul'], chart: { cumul: [...SHARE.map((s, i) => ({ bar: [i + 1, s], color: 'red', width: 0.5 })), { curve: CUMUL.map((c, i) => [i + 1, c]), color: 'green' }, ...CUMUL.map((c, i) => ({ dot: [i + 1, c], color: 'green', r: 4.5 })),
        say(1.12, 0.52, '47,3 %', 'green'), say(2.1, 0.66, '72,4 %', 'green'), say(3.1, 0.77, '83,6 %', 'green'), say(4.1, 0.86, '92,5 %', 'green'),
        { seg: [[0.3, 0.95], [4.7, 0.95]], dash: true, color: 'ink' }, say(0.4, 1.02, 'seuil 95 %', 'ink', 'start')] },
      metrics: { 'Nombres par exemple': '4 sur 10 ?', 'Valeurs propres': '4,73 · 2,51 · 1,12 · 0,89', 'Variance gardée': ['92,5 %', 'bad'] } },
    { name: 'Quand une droite ne suffit pas', text: 'La PCA ne sait que tourner les axes et en jeter. Deux anneaux l\'un dans l\'autre : projetés sur n\'importe quelle droite, ils se mélangent. <b>t-SNE</b> et <b>UMAP</b> font autre chose : ils placent les points en 2D pour que les voisins restent voisins. Bons pour <b>regarder</b> des groupes ; avec t-SNE la distance entre deux groupes ne veut rien dire.',
      show: ['rings'], chart: { rings: [{ seg: [[-3.3, -3], [3.3, -3]], color: 'grey' }, ...ring(10, 2.4, 'blue'), ...ring(6, 0.9, 'ink', 0.5), say(-3.4, 3.1, 'deux anneaux', 'ink', 'start'), say(-0.2, -3.75, 'projetés : mélangés', 'ink', 'end')] },
      metrics: { 'Nombres par exemple': '–', 'Valeurs propres': '–', 'Variance gardée': '–' } },
  ],
}
}
