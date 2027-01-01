// The scene of the lesson: solving a linear system by elimination, then least squares, then what near-parallel equations do.
// From the repo's lesson: the system 2x + y = 5, x − y = 1 (written here 2a + b = 5, a − b = 1, so that the unknowns keep one name
// through the scene), and the four points (1, 3), (2, 5), (3, 6), (4, 8) with their normal equations [[4, 10], [10, 30]] · [a, b] = [22, 63].
// Recomputed here: the line is y = 1.5 + 1.6x (the repo's page prints 1.7 for the slope; 63 − 2.5 × 22 = 8 and 30 − 2.5 × 10 = 5 give 8 ÷ 5 = 1.6),
// its gaps are +0.1, −0.3, +0.3, −0.1 and their squares sum to 0.2.
// Invented here: the near-parallel pair a + b = 2, a + 1.1b = 2.1 (solution (1, 1); with 2.2 it jumps to (0, 2)); condition numbers 42 and 1.8 computed from the singular values.
// The picture: each equation is a line on a chart (blue the first, green the second), the solution a red dot where they cross; the system is the matrix under it.
// For least squares the chart is the data plane: the points, the red line found, the yellow gaps. Grey is what was there before.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const HEAD = ['a', 'b', '', '']
const sys = (r1, r2) => [HEAD, [r1[0], r1[1], '=', r1[2]], [r2[0], r2[1], '=', r2[2]]]
const E1 = { fn: (a) => 5 - 2 * a, color: 'blue' }, E2 = { fn: (a) => a - 1, color: 'green' }
const N1 = { fn: (a) => 2 - a, color: 'blue' }, near = (c, color, dash) => ({ fn: (a) => (c - a) / 1.1, color, dash })
const PTS = [[1, 3], [2, 5], [3, 6], [4, 8]], dots = PTS.map((p) => ({ dot: p, color: 'ink', r: 5 }))
const fit = (x) => 1.5 + 1.6 * x
window.SCENE = {
  nodes: {
    lines: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [-0.5, 4], y: [-1.5, 5.5], ticks: { x: [1, 2, 3], y: [1, 3] }, axes: { x: 'a', y: 'b' } },
    close: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [-0.6, 2.6], y: [-0.3, 3], ticks: { x: [1, 2], y: [1, 2] }, axes: { x: 'a', y: 'b' } },
    data: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [0, 5], y: [0, 10], ticks: { x: [1, 2, 3, 4], y: [3, 5, 6, 8] }, axes: { x: 'x', y: 'y' } },
    aug: { at: [3.5, 3.5], kind: 'matrix', cw: 50, rows: sys([2, 1, 5], [1, -1, 1]), label: 'le système' },
    four: { at: [4.3, 4.3], kind: 'matrix', cw: 50, rows: [HEAD, [1, 1, '=', 3], [1, 2, '=', 5], [1, 3, '=', 6], [1, 4, '=', 8]], label: 'une équation par point' },
  },
  metrics: ['Équations', 'Inconnues', 'Solution'],
  steps: [
    { name: 'Deux équations, deux droites', text: 'On cherche deux nombres a et b qui vérifient à la fois <b>2a + b = 5</b> et <b>a − b = 1</b>. Chaque équation est une droite : tous les couples (a, b) qui la vérifient. La solution est le point où les deux se croisent. Le tableau range les mêmes équations : une ligne par équation, une colonne par inconnue.',
      show: ['lines', 'aug'], chart: { lines: [E1, E2, say(0.75, 4.4, '2a + b = 5', 'blue'), say(3.05, 1.35, 'a − b = 1', 'green')] },
      metrics: { Équations: '2', Inconnues: '2', Solution: '?' } },
    { name: 'Éliminer a de la ligne 2', text: 'On retire de la ligne 2 assez de fois la ligne 1 pour que son a disparaisse : 1 ÷ 2 = <b>0,5 fois</b>. a : 1 − 0,5 × 2 = 0. b : −1 − 0,5 × 1 = −1,5. Côté droit : 1 − 0,5 × 5 = −1,5. Il reste <b>−1,5b = −1,5</b>, une équation à une seule inconnue. Sur le dessin la droite verte a tourné, mais elle passe toujours par le même croisement.',
      show: ['lines', 'aug'], rows: { aug: sys([2, 1, 5], [0, -1.5, -1.5]) }, cells: { aug: { '2,*': 'on' } }, badge: { aug: 'ligne 2 − 0,5 × ligne 1' },
      chart: { lines: [E1, { ...E2, color: 'grey', dash: true }, { fn: () => 1, color: 'green' }, say(0.75, 4.4, '2a + b = 5', 'blue'), say(3.9, 1.35, '−1,5b = −1,5', 'green', 'end')] } },
    { name: 'Remonter : b, puis a', text: 'La ligne 2 donne b : −1,5 ÷ −1,5 = <b>1</b>. On le reporte dans la ligne 1 : 2a + 1 = 5, donc <b>a = 2</b>. Vérification dans l\'équation de départ : 2 − 1 = 1. C\'est l\'élimination de Gauss : on vide le dessous colonne par colonne, puis on remonte de la dernière ligne à la première. Avec 1 000 inconnues, même méthode.',
      show: ['lines', 'aug'], rows: { aug: sys([2, 1, 5], [0, -1.5, -1.5]) }, cells: { aug: { '1,*': 'ok', '2,*': 'ok' } },
      chart: { lines: [E1, { fn: () => 1, color: 'green' }, { seg: [[2, -1.5], [2, 1]], dash: true, color: 'red' }, { dot: [2, 1], color: 'red' }, say(2.2, 1.45, 'a = 2, b = 1', 'red')] },
      metrics: { Solution: ['a = 2, b = 1', 'good'] } },
    { name: 'Quatre mesures, deux inconnues', text: 'En <i>machine learning</i> on a plus d\'équations que d\'inconnues. Quatre points mesurés, et on cherche une droite y = a + b × x. Chaque point donne une équation : a + 1b = 3, a + 2b = 5, a + 3b = 6, a + 4b = 8. Les deux premières donnent a = 1 et b = 2, mais cette droite prédit 7 en x = 3 où la mesure dit 6. <b>Aucune droite ne passe par les quatre.</b>',
      show: ['data', 'four'], cells: { four: { '1,*': 'ok', '2,*': 'ok', '3,*': 'hot', '4,*': 'hot' } },
      chart: { data: [{ fn: (x) => 1 + 2 * x, color: 'grey', dash: true }, ...dots, say(2.45, 8.6, 'y = 1 + 2x', 'grey', 'end'), say(3.15, 5.5, 'raté', 'ink'), say(4.15, 7.5, 'raté', 'ink')] },
      metrics: { Équations: ['4', 'bad'], Solution: ['aucune exacte', 'bad'] } },
    { name: 'Le moins faux : least squares', text: 'Faute de solution exacte, on prend la droite dont la somme des écarts au carré est la plus petite : <i>least squares</i>. Ce minimum vérifie deux équations, les <i>normal equations</i>, qu\'on remplit avec des sommes. Ligne 1 : 4 points, somme des x = 10, somme des y = 22. Ligne 2 : somme des x = 10, somme des x² = 30, somme des x × y = 63. On est revenu à deux équations, deux inconnues.',
      show: ['data', 'aug'], rows: { aug: sys([4, 10, 22], [10, 30, 63]) }, badge: { aug: 'normal equations' },
      chart: { data: dots },
      metrics: { Équations: '2', Solution: '?' } },
    { name: 'La même élimination', text: 'Ligne 2 − <b>2,5</b> × ligne 1 (10 ÷ 4 = 2,5). b : 30 − 2,5 × 10 = 5. Côté droit : 63 − 2,5 × 22 = 8. Donc 5b = 8, <b>b = 1,6</b>. On remonte : 4a + 10 × 1,6 = 22, donc 4a = 6, <b>a = 1,5</b>. La droite est y = 1,5 + 1,6x.',
      show: ['data', 'aug'], rows: { aug: sys([4, 10, 22], [0, 5, 8]) }, cells: { aug: { '2,*': 'on' } }, badge: { aug: 'ligne 2 − 2,5 × ligne 1' },
      chart: { data: [{ fn: fit, color: 'red' }, ...dots, say(2.6, 8.8, 'y = 1,5 + 1,6x', 'red', 'end')] },
      metrics: { Solution: ['a = 1,5, b = 1,6', 'good'] } },
    { name: 'Les écarts qui restent', text: 'La droite prédit 3,1 ; 4,7 ; 6,3 ; 7,9 pour des mesures de 3 ; 5 ; 6 ; 8. Écarts : +0,1 ; −0,3 ; +0,3 ; −0,1. Leurs carrés font 0,01 + 0,09 + 0,09 + 0,01 = <b>0,2</b>, et aucune autre droite ne fait moins (la grise faisait 0 + 0 + 1 + 1 = 2). Tu viens de faire une régression linéaire sans gradient descent : une seule résolution.',
      show: ['data', 'aug'], rows: { aug: sys([4, 10, 22], [0, 5, 8]) }, cells: { aug: { '1,*': 'ok', '2,*': 'ok' } },
      chart: { data: [{ fn: (x) => 1 + 2 * x, color: 'grey', dash: true }, { fn: fit, color: 'red' }, ...PTS.map(([x, y]) => ({ seg: [[x, y], [x, fit(x)]], color: 'yellow' })), ...dots,
        say(1.12, 2.1, '+0,1', 'yellow'), say(2.12, 5.7, '−0,3', 'yellow', 'end'), say(3.12, 5.3, '+0,3', 'yellow'), say(4.12, 8.9, '−0,1', 'yellow', 'end')] },
      metrics: { Solution: ['écarts² : 0,2', 'good'] } },
    { name: 'Deux droites presque parallèles', text: 'Autre système : a + b = 2 et a + 1,1b = 2,1. L\'élimination marche pareil : ligne 2 − ligne 1 donne 0,1b = 0,1, donc b = 1 et a = 1. Mais regarde le dessin : les deux droites se touchent presque partout. Le croisement est mal défini.',
      show: ['close', 'aug'], rows: { aug: sys([1, 1, 2], [1, 1.1, 2.1]) },
      chart: { close: [N1, near(2.1, 'green'), { dot: [1, 1], color: 'red' }, say(1.1, 1.25, 'a = 1, b = 1', 'red'), say(1.5, 2.65, 'a + b = 2', 'blue'), say(1.5, 2.3, 'a + 1,1b = 2,1', 'green')] },
      metrics: { Solution: 'a = 1, b = 1' } },
    { name: 'Un rien bouge tout', text: 'Une mesure un peu bruitée : 2,1 devient <b>2,2</b>. Alors 0,1b = 0,2, donc b = 2 et a = 0. La droite verte a glissé d\'un cheveu et la solution a sauté de (1, 1) à (0, 2). Ce système est mal conditionné : son <i>condition number</i> vaut 42, contre 1,8 pour le premier. En pratique : deux colonnes de données presque identiques. Le remède, la régression <i>ridge</i>, ajoute un petit nombre sur la diagonale.',
      show: ['close', 'aug'], rows: { aug: sys([1, 1, 2], [1, 1.1, 2.2]) }, cells: { aug: { '2,3': 'hot' } }, badge: { aug: '2,1 → 2,2' },
      chart: { close: [N1, near(2.1, 'grey', true), near(2.2, 'green'), { dot: [1, 1], color: 'grey', r: 4 }, { arrow: [[0.93, 1.07], [0.08, 1.92]], color: 'red' }, { dot: [0, 2], color: 'red' }, say(0.12, 2.3, 'a = 0, b = 2', 'red'), say(1.1, 1.25, 'avant', 'grey')] },
      metrics: { Solution: ['a = 0, b = 2', 'bad'] } },
  ],
}
}
