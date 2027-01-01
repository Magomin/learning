// The scene of the lesson. a = [1, 2, 3] and b = [4, 5, 6] are the example of the repo's lesson (a · b = 32, cosine 0.9746);
// c and d are invented here to show a zero and a negative result.
// Top: the two vectors as arrows, seen in the
// plane that holds them both, with their true lengths and the true angle between them (computed below from the dot product).
// Bottom: each vector as a column of numbers, and the column of their products.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const dot = (u, v) => u.reduce((sum, x, n) => sum + x * v[n], 0), len = (u) => Math.sqrt(dot(u, u))
const a = [1, 2, 3], V = { b: [4, 5, 6], c: [2, -1, 0], d: [-4, -5, -6] }
const TILT = -25 * Math.PI / 180 // a is drawn 25° below the horizontal, which keeps every arrow off the axes
const arrow = (length, angle, color, label) => ({ arrow: [[0, 0], [length * Math.cos(angle), length * Math.sin(angle)]], color, label })
// The dot product gives the angle but not its side: d is turned the other way round, so that it lands opposite b.
const SIDE = { b: 1, c: 1, d: -1 }
const plane = (other, color, note) => [
  arrow(len(a), TILT, 'blue'), { text: [len(a) * Math.cos(TILT) + 0.45, len(a) * Math.sin(TILT) - 0.1], label: 'a', color: 'blue', anchor: 'start' },
  arrow(len(V[other]), TILT + SIDE[other] * Math.acos(dot(a, V[other]) / (len(a) * len(V[other]))), color, other),
  ...(note ? [{ text: [0.5, -3.2], label: note, color, anchor: 'start' }] : []),
]
const col = (v) => v.map((x) => [x])
window.SCENE = {
  nodes: {
    a: { at: G(-2, 3.1), kind: 'matrix', rows: col(a), label: 'a' },
    b: { at: G(-0.4, 3.1), kind: 'matrix', rows: col(V.b), label: 'b' },
    c: { at: G(-0.4, 3.1), kind: 'matrix', rows: col(V.c), label: 'c' },
    d: { at: G(-0.4, 3.1), kind: 'matrix', rows: col(V.d), label: 'd' },
    p: { at: G(1.8, 3.1), kind: 'matrix', cw: 50, rows: [[''], [''], ['']], label: 'produits' },
    plane: { at: G(0, 0), kind: 'chart', w: 8, h: 3.2, x: [-9, 9], y: [-3.6, 3.6],
      draw: [{ text: [-8.8, 3.3], label: 'vus dans leur plan commun', color: 'grey', anchor: 'start' }] },
  },
  metrics: ['Calcul', 'Produit scalaire', 'Lecture'],
  steps: [
    { name: 'Deux listes de nombres', text: 'Un <i>vector</i> est une liste de nombres : un mot, une image, un utilisateur deviennent chacun une liste. Voici <b>a</b> et <b>b</b>. Question : se ressemblent-ils ? Il faut un seul nombre pour le dire.',
      show: ['a', 'b', 'plane'], chart: { plane: plane('b', 'yellow') },
      metrics: { Calcul: '–', 'Produit scalaire': '–', Lecture: '–' } },
    { name: 'Première paire : 1 × 4', text: 'On prend les deux nombres à la même position et on les multiplie. Première position : 1 × 4 = <b>4</b>.',
      show: ['a', 'b', 'p', 'plane'], chart: { plane: plane('b', 'yellow') }, rows: { p: [[4], [''], ['']] }, cells: { a: { '0,0': 'on' }, b: { '0,0': 'on' }, p: { '0,0': 'on' } },
      metrics: { Calcul: '1 × 4 = 4' } },
    { name: 'Deuxième paire : 2 × 5', text: 'Même geste à la deuxième position : 2 × 5 = <b>10</b>. Chaque position travaille seule, sans regarder les autres.',
      show: ['a', 'b', 'p', 'plane'], chart: { plane: plane('b', 'yellow') }, rows: { p: [[4], [10], ['']] }, cells: { a: { '1,0': 'on' }, b: { '1,0': 'on' }, p: { '1,0': 'on' } },
      metrics: { Calcul: '2 × 5 = 10' } },
    { name: 'Troisième paire : 3 × 6', text: 'Dernière position : 3 × 6 = <b>18</b>. On a maintenant un produit par position.',
      show: ['a', 'b', 'p', 'plane'], chart: { plane: plane('b', 'yellow') }, rows: { p: [[4], [10], [18]] }, cells: { a: { '2,0': 'on' }, b: { '2,0': 'on' }, p: { '2,0': 'on' } },
      metrics: { Calcul: '3 × 6 = 18' } },
    { name: 'On additionne : 32', text: '4 + 10 + 18 = <b>32</b>. Ce total est le <i>dot product</i> (produit scalaire), noté a · b. Il est grand et positif : là où a est grand, b l\'est aussi. Les deux vecteurs pointent du même côté.',
      show: ['a', 'b', 'p', 'plane'], chart: { plane: plane('b', 'green', 'a · b = 32 : même côté') }, rows: { p: [[4], [10], [18]] }, cells: { p: { '*,0': 'ok' } }, badge: { p: '4 + 10 + 18 = 32' }, state: { p: 'ok' },
      metrics: { Calcul: '4 + 10 + 18', 'Produit scalaire': ['32', 'good'], Lecture: 'même côté' } },
    { name: 'Un autre vecteur : 0', text: 'On remplace b par <b>c</b> = [2, −1, 0]. Les produits valent 2, −2 et 0 : ils s\'annulent. Un produit scalaire nul dit que les deux vecteurs sont <b>perpendiculaires</b> : ils n\'ont rien en commun.',
      show: ['a', 'c', 'p', 'plane'], chart: { plane: plane('c', 'ink', 'a · c = 0 : angle droit') }, rows: { p: [[2], [-2], [0]] }, badge: { p: '2 − 2 + 0 = 0' },
      metrics: { Calcul: '2 − 2 + 0', 'Produit scalaire': '0', Lecture: 'perpendiculaires' } },
    { name: 'Le vecteur opposé : −32', text: 'Maintenant <b>d</b> = [−4, −5, −6], l\'exact opposé de b. Chaque produit change de signe : −4 − 10 − 18 = <b>−32</b>. Négatif : les deux vecteurs pointent dans des sens opposés.',
      show: ['a', 'd', 'p', 'plane'], chart: { plane: plane('d', 'red', 'a · d = −32 : sens opposés') }, rows: { p: [[-4], [-10], [-18]] }, cells: { p: { '*,0': 'hot' } }, badge: { p: '−4 − 10 − 18 = −32' }, state: { p: 'hot' },
      metrics: { Calcul: '−4 − 10 − 18', 'Produit scalaire': ['−32', 'bad'], Lecture: 'sens opposés' } },
    { name: 'Sans la longueur : 0,97', text: 'Retour à b. 32 dépend aussi de la longueur des vecteurs : doubler b doublerait le résultat. On divise donc par les deux longueurs, |a| = √14 ≈ 3,74 et |b| = √77 ≈ 8,77 : 32 / (3,74 × 8,77) ≈ <b>0,97</b>. C\'est la <i>cosine similarity</i>, entre −1 et 1 : ici presque la même direction.',
      show: ['a', 'b', 'p', 'plane'], chart: { plane: [...plane('b', 'green', '|a| ≈ 3,74 et |b| ≈ 8,77'), { text: [0.5, -2.55], label: 'cosinus ≈ 0,97', color: 'green', anchor: 'start' }] },
      rows: { p: [[4], [10], [18]] }, cells: { p: { '*,0': 'ok' } }, badge: { p: '32 / (3,74 × 8,77) ≈ 0,97' }, state: { p: 'ok' },
      metrics: { Calcul: '32 / 32,83', 'Produit scalaire': '32', Lecture: 'cosinus 0,97' } },
  ],
}
}
