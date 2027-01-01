// The scene of the lesson: what A = [[2, 1], [1, 2]] does to the plane. A and its eigenvectors (1, 1) with eigenvalue 3
// and (1, -1) with eigenvalue 1 are the example of the repo's lesson; every image is recomputed in the steps.
// Q(x, y): the point (x, y) of the plane, y upwards, the same length on screen for one unit of x and of y.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const Q = (x, y) => P(0.82 * x, -1.41 * y)
const dot = (x, y, color, label) => ({ at: Q(x, y), kind: 'cell', size: 0.36, color, label })
const M = ['a11', 'a12', 'a21', 'a22']
window.SCENE = {
  nodes: {
    a11: { at: P(-2.05, -2.3), kind: 'cell', size: 0.75, color: 'blue', text: '2' },
    a12: { at: P(-1.19, -2.3), kind: 'cell', size: 0.75, color: 'yellow', text: '1' },
    a21: { at: P(-2.05, -1.44), kind: 'cell', size: 0.75, color: 'blue', text: '1' },
    a22: { at: P(-1.19, -1.44), kind: 'cell', size: 0.75, color: 'yellow', text: '2', label: 'A' },
    o: dot(0, 0, 'ink', 'O'),
    e1: dot(1, 0, 'blue', '(1, 0)'),
    e2: dot(0, 1, 'yellow', '(0, 1)'),
    f1: dot(2, 1, 'blue', '(2, 1)'),
    f2: dot(1, 2, 'yellow', '(1, 2)'),
    v: dot(1, 1, 'green', '(1, 1)'),
    v3: dot(3, 3, 'green', '(3, 3)'),
    u: dot(1, -1, 'white', '(1, −1)'),
  },
  links: [['o', 'e1'], ['o', 'e2'], ['o', 'f1'], ['o', 'f2'], ['o', 'v'], ['o', 'v3'], ['o', 'u'], ['e1', 'v'], ['e2', 'v'], ['f1', 'v3'], ['f2', 'v3']],
  metrics: ['Vecteur', 'A @ vecteur', 'Direction'],
  steps: [
    { name: 'Une matrice, un plan', text: 'Une matrice 2 × 2 n\'est pas qu\'une grille : c\'est une machine qui déplace chaque point du plan. Voici <b>A</b> et les deux vecteurs de base, e₁ = (1, 0) et e₂ = (0, 1). Question : où A les envoie-t-elle ?',
      show: [...M, 'o', 'e1', 'e2'], badge: { e1: 'e₁', e2: 'e₂' },
      metrics: { Vecteur: '–', 'A @ vecteur': '–', Direction: '–' } },
    { name: 'e₁ tombe sur la colonne 1', text: 'A @ e₁ = (2 × 1 + 1 × 0, 1 × 1 + 2 × 0) = <b>(2, 1)</b>. C\'est exactement la première colonne de A. e₁ s\'est allongé et a tourné.',
      show: [...M, 'o', 'e1', 'e2', 'f1'], state: { a11: 'on', a21: 'on', e1: 'off', f1: 'on' }, badge: { e1: 'e₁', e2: 'e₂', f1: 'A @ e₁' },
      metrics: { Vecteur: '(1, 0)', 'A @ vecteur': '(2, 1)', Direction: 'tournée' } },
    { name: 'e₂ tombe sur la colonne 2', text: 'A @ e₂ = (2 × 0 + 1 × 1, 1 × 0 + 2 × 1) = <b>(1, 2)</b> : la deuxième colonne. Lire une matrice, c\'est ça : ses colonnes disent où atterrissent les vecteurs de base, et tout le reste du plan suit.',
      show: [...M, 'o', 'e1', 'e2', 'f1', 'f2'], state: { a12: 'on', a22: 'on', e1: 'off', e2: 'off', f2: 'on' }, badge: { e1: 'e₁', e2: 'e₂', f1: 'A @ e₁', f2: 'A @ e₂' },
      metrics: { Vecteur: '(0, 1)', 'A @ vecteur': '(1, 2)' } },
    { name: 'Une direction qui ne tourne pas', text: 'e₁ et e₂ ont tourné tous les deux. Essaie v = (1, 1) : A @ v = (2 + 1, 1 + 2) = <b>(3, 3)</b> = 3 × (1, 1). Même direction, trois fois plus long : v est un <i>eigenvector</i> de A, et 3 son <i>eigenvalue</i>.',
      show: [...M, 'o', 'v', 'v3'], state: { v3: 'ok' }, badge: { v: 'v', v3: 'A @ v = 3 × v' }, cut: ['e1>v', 'e2>v', 'f1>v3', 'f2>v3'],
      metrics: { Vecteur: '(1, 1)', 'A @ vecteur': '(3, 3)', Direction: ['gardée, × 3', 'good'] } },
    { name: 'Une direction laissée intacte', text: 'Autre essai, u = (1, −1) : A @ u = (2 − 1, 1 − 2) = <b>(1, −1)</b>. u ne bouge pas du tout : c\'est le deuxième eigenvector, d\'eigenvalue 1. A étire donc le plan par 3 le long de v et ne touche pas à la direction de u.',
      show: [...M, 'o', 'v', 'v3', 'u'], state: { u: 'ok' }, badge: { v: 'v', v3: '3 × v', u: 'A @ u = u' }, cut: ['e1>v', 'e2>v', 'f1>v3', 'f2>v3'],
      metrics: { Vecteur: '(1, −1)', 'A @ vecteur': '(1, −1)', Direction: ['gardée, × 1', 'good'] } },
    { name: 'L\'aire est multipliée par 3', text: 'Le carré posé sur e₁ et e₂, d\'aire 1, devient le parallélogramme posé sur (2, 1) et (1, 2). Son aire est le <i>determinant</i> : 2 × 2 − 1 × 1 = <b>3</b>. C\'est aussi le produit des deux eigenvalues, 3 × 1.',
      show: [...M, 'o', 'e1', 'e2', 'v', 'f1', 'f2', 'v3'], state: { e1: 'off', e2: 'off', v: 'off' }, cut: ['o>v', 'o>v3'],
      metrics: { Vecteur: 'carré, aire 1', 'A @ vecteur': 'aire 3', Direction: '–' } },
    { name: 'Appliquer A encore et encore', text: 'Une deuxième fois : A @ (3, 3) = (6 + 3, 3 + 6) = <b>(9, 9)</b>, soit 3² × v. Dix fois : 3¹⁰ = 59 049 fois v, alors que u n\'a pas bougé. Une eigenvalue plus grande que 1 fait exploser sa direction, plus petite que 1 elle l\'éteint.',
      show: [...M, 'o', 'v', 'v3', 'u'], state: { v3: 'hot' }, badge: { v: 'v', v3: 'puis (9, 9), (27, 27)…', u: 'u reste là' }, cut: ['e1>v', 'e2>v', 'f1>v3', 'f2>v3'],
      metrics: { Vecteur: '(3, 3)', 'A @ vecteur': ['(9, 9)', 'bad'], Direction: 'gardée, × 3' } },
  ],
}
}
