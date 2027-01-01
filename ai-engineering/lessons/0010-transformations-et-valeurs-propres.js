// The scene of the lesson: what A = [[2, 1], [1, 2]] does to the plane. A and its eigenvectors (1, 1) with eigenvalue 3
// and (1, -1) with eigenvalue 1 are the example of the repo's lesson; every image is recomputed in the steps.
// The picture is the plane itself: each vector is an arrow from the origin, A is a matrix whose columns light up. The last step
// swaps the plane for a wider one, so that (9, 9) and (27, 27) fit.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const vec = (x, y, color, label) => ({ arrow: [[0, 0], [x, y]], color, label })
const E1 = vec(1, 0, 'blue', 'e₁'), E2 = vec(0, 1, 'yellow', 'e₂'), OLD1 = vec(1, 0, 'grey', 'e₁'), OLD2 = vec(0, 1, 'grey', 'e₂')
const F1 = vec(2, 1, 'blue', 'A @ e₁ = (2, 1)'), F2 = vec(1, 2, 'yellow', 'A @ e₂ = (1, 2)')
const V = vec(1, 1, 'ink'), VN = { text: [1.15, 0.82], label: 'v = (1, 1)', anchor: 'start' }, U = vec(1, -1, 'red', 'A @ u = u = (1, −1)')
const NEAR = ['A', 'plane'], FAR = ['A', 'far']
window.SCENE = {
  nodes: {
    A: { at: P(-3, -2.2), kind: 'matrix', rows: [[2, 1], [1, 2]], size: 1.5, label: 'A' },
    plane: { at: P(0, 0), kind: 'chart', w: 7, h: 7, x: [-1, 4], y: [-1.5, 3.5], grid: true, ticks: { x: [1, 2, 3], y: [-1, 1, 2, 3] }, axes: { x: 'x', y: 'y' } },
    far: { at: P(0, 0), kind: 'chart', w: 7, h: 7, x: [-4, 31], y: [-4, 31], grid: true, ticks: { x: [18, 27], y: [9, 18, 27] }, axes: { x: 'x', y: 'y' } },
  },
  metrics: ['Vecteur', 'A @ vecteur', 'Direction'],
  steps: [
    { name: 'Une matrice, un plan', text: 'Une matrice 2 × 2 n\'est pas qu\'une grille : c\'est une machine qui déplace chaque point du plan. Voici <b>A</b> et les deux vecteurs de base, e₁ = (1, 0) et e₂ = (0, 1). Question : où A les envoie-t-elle ?',
      show: NEAR, chart: { plane: [E1, E2] },
      metrics: { Vecteur: '–', 'A @ vecteur': '–', Direction: '–' } },
    { name: 'e₁ tombe sur la colonne 1', text: 'A @ e₁ = (2 × 1 + 1 × 0, 1 × 1 + 2 × 0) = <b>(2, 1)</b>. C\'est exactement la première colonne de A. e₁ s\'est allongé et a tourné.',
      show: NEAR, cells: { A: { '*,0': 'on' } }, chart: { plane: [OLD1, E2, F1] },
      metrics: { Vecteur: '(1, 0)', 'A @ vecteur': '(2, 1)', Direction: 'tournée' } },
    { name: 'e₂ tombe sur la colonne 2', text: 'A @ e₂ = (2 × 0 + 1 × 1, 1 × 0 + 2 × 1) = <b>(1, 2)</b> : la deuxième colonne. Lire une matrice, c\'est ça : ses colonnes disent où atterrissent les vecteurs de base, et tout le reste du plan suit.',
      show: NEAR, cells: { A: { '*,1': 'on' } }, chart: { plane: [OLD1, OLD2, F1, F2] },
      metrics: { Vecteur: '(0, 1)', 'A @ vecteur': '(1, 2)' } },
    { name: 'Une direction qui ne tourne pas', text: 'e₁ et e₂ ont tourné tous les deux. Essaie v = (1, 1) : A @ v = (2 + 1, 1 + 2) = <b>(3, 3)</b> = 3 × (1, 1). Même direction, trois fois plus long : v est un <i>eigenvector</i> de A, et 3 son <i>eigenvalue</i>.',
      show: NEAR, chart: { plane: [vec(3, 3, 'green', 'A @ v = (3, 3)'), V, VN] },
      metrics: { Vecteur: '(1, 1)', 'A @ vecteur': '(3, 3)', Direction: ['gardée, × 3', 'good'] } },
    { name: 'Une direction laissée intacte', text: 'Autre essai, u = (1, −1) : A @ u = (2 − 1, 1 − 2) = <b>(1, −1)</b>. u ne bouge pas du tout : c\'est le deuxième eigenvector, d\'eigenvalue 1. A étire donc le plan par 3 le long de v et ne touche pas à la direction de u.',
      show: NEAR, chart: { plane: [vec(3, 3, 'green', '3 × v'), V, VN, U] },
      metrics: { Vecteur: '(1, −1)', 'A @ vecteur': '(1, −1)', Direction: ['gardée, × 1', 'good'] } },
    { name: 'L\'aire est multipliée par 3', text: 'Le carré posé sur e₁ et e₂, d\'aire 1, devient le parallélogramme posé sur (2, 1) et (1, 2). Son aire est le <i>determinant</i> : 2 × 2 − 1 × 1 = <b>3</b>. C\'est aussi le produit des deux eigenvalues, 3 × 1.',
      show: NEAR, chart: { plane: [{ area: [[0, 0], [2, 1], [3, 3], [1, 2]], color: 'blue' }, { area: [[0, 0], [1, 0], [1, 1], [0, 1]], color: 'ink' }, OLD1, OLD2, vec(2, 1, 'blue', '(2, 1)'), vec(1, 2, 'yellow', '(1, 2)'), { text: [0.45, 0.72], label: 'aire 1', anchor: 'start' }, { text: [1.9, 1.75], label: 'aire 3', color: 'blue' }] },
      metrics: { Vecteur: 'carré, aire 1', 'A @ vecteur': 'aire 3', Direction: '–' } },
    { name: 'Appliquer A encore et encore', text: 'Une deuxième fois : A @ (3, 3) = (6 + 3, 3 + 6) = <b>(9, 9)</b>, soit 3² × v. Dix fois : 3¹⁰ = 59 049 fois v, alors que u n\'a pas bougé. Une eigenvalue plus grande que 1 fait exploser sa direction, plus petite que 1 elle l\'éteint.',
      show: FAR, chart: { far: [vec(27, 27, 'red', '(27, 27)'), vec(9, 9, 'yellow', '(9, 9)'), vec(3, 3, 'green', '(3, 3)'), vec(1, 1, 'ink'), vec(1, -1, 'red'), { text: [2.5, -1.6], label: 'u reste (1, −1)', color: 'red', anchor: 'start' }] },
      metrics: { Vecteur: '(3, 3)', 'A @ vecteur': ['(9, 9)', 'bad'], Direction: 'gardée, × 3' } },
  ],
}
}
