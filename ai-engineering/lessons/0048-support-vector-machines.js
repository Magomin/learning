// The scene of the lesson: a linear support vector machine on eight invented points, four of class +1 (blue) and four of class −1 (yellow).
// The formulas are the repo's lesson: score f(x) = w · x + b, street width 2 / ‖w‖, hinge loss max(0, 1 − y f), cost ½‖w‖² + C × sum of hinge losses.
// The points are chosen so the widest street can be checked by hand: it runs from (1, 1) to (3, 3), so w = (0.5, 0.5), b = −2,
// ‖w‖ = 0.707, width 2.83; the scores are 1, 2.5, 2.25, 1.5 for the blue points and −1, −1.25, −1.25, −1.6 for the yellow ones.
// The intruder, a blue point at (2.5, 2.5), scores 0.5 and pays a hinge loss of 0.5. The narrow street that leaves it outside has
// w = (2/3, 2/3), b = −7/3, width 2.12 and ½‖w‖² = 0.44; the wide one costs 0.25 + C × 0.5. All recomputed here.
// Three plots at the same place, one shown per step: plane (the points and the street), hinge (the loss against y × f),
// lift (one measure x that no threshold separates, and the same points with x² as a second measure).
// Colours: blue class +1, yellow class −1, green the street and its support vectors, red what costs (a loss), grey what is set aside.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const POS = [[3, 3], [4, 5], [5, 3.5], [4.5, 2.5]], NEG = [[1, 1], [0, 1.5], [1.5, 0], [0.5, 0.3]], IN = [2.5, 2.5]
const dots = (list, color, r = 6) => list.map((p) => ({ dot: p, color, r }))
const POINTS = [...dots(POS, 'blue'), ...dots(NEG, 'yellow')]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the line x₁ + x₂ = s, and the band between two of them (the plot clips both)
const line = (s, color, dash) => ({ seg: [[-2, s + 2], [s + 2, -2]], color, dash })
const band = (a, b, color = 'green') => ({ area: [[-5, a + 5], [a + 5, -5], [b + 5, -5], [-5, b + 5]], color })
const STREET = [band(2, 6), line(2, 'green', true), line(6, 'green', true), line(4, 'green')]
const SV = [{ dot: [1, 1], color: 'green', r: 11 }, { dot: [3, 3], color: 'green', r: 11 }]
const hinge = (m) => Math.max(0, 1 - m)
const PLANE = ['plane']
window.SCENE = {
  nodes: {
    plane: { at: [0, 0], kind: 'chart', w: 8, h: 7, x: [-1.5, 6.5], y: [-0.6, 6.4], ticks: { x: [1, 3, 5], y: [1, 3, 5] }, axes: { x: 'x₁', y: 'x₂' } },
    hinge: { at: [0, 0], kind: 'chart', w: 8, h: 6, x: [-2.3, 3.5], y: [0, 4.1], ticks: { x: [-2, -1, 1, 2, 3], y: [1, 2, 3] }, axes: { x: 'y × f', y: 'hinge loss' },
      draw: [{ fn: hinge, color: 'ink' }] },
    lift: { at: [0, 0], kind: 'chart', w: 8, h: 6, x: [-4.2, 4.2], y: [-1.2, 10.8], ticks: { x: [-3, -1, 1, 3], y: [1, 5, 9] }, axes: { x: 'x', y: 'x²' } },
  },
  metrics: ['Largeur de la rue', 'Score f', 'Hinge loss'],
  steps: [
    { name: 'Mille droites séparent', text: 'Deux classes de points inventés, chacun avec deux mesures x₁ et x₂ : les bleus (classe +1) et les jaunes (classe −1). On cherche une droite qui les sépare. Ces trois-là y arrivent, et il y en a une infinité. Laquelle garder ? Une droite qui frôle un point se trompera dès qu\'un nouveau point tombera un peu à côté.',
      show: PLANE, chart: { plane: [{ seg: [[2, -0.6], [2, 6.4]], color: 'grey' }, { seg: [[-1.5, 2], [6.5, 2]], color: 'grey' }, line(4, 'grey'), ...POINTS, say(4.4, 5.3, 'bleus +1', 'blue', 'start'), say(-1.45, 2.6, 'jaunes −1', 'yellow', 'start')] },
      metrics: { 'Largeur de la rue': '?', 'Score f': '–', 'Hinge loss': '–' } },
    { name: 'La rue la plus large', text: 'Une <i>support vector machine</i> (SVM) garde la droite qui laisse la rue la plus large entre les deux classes : la <i>margin</i> (marge). Ici la rue touche le point jaune (1 ; 1) d\'un côté, le point bleu (3 ; 3) de l\'autre, et la frontière passe au milieu. Un nouveau point un peu décalé reste du bon côté.',
      show: PLANE, chart: { plane: [...STREET, ...POINTS, say(-1.45, 3.85, 'la rue', 'green', 'start')] },
      metrics: { 'Largeur de la rue': 'la plus large' } },
    { name: 'Le score : w · x + b', text: 'La droite s\'écrit avec un score : <b>f(x) = w · x + b</b>, ici 0,5 × x₁ + 0,5 × x₂ − 2. Son signe donne la classe. Pour (4 ; 5) : 2 + 2,5 − 2 = <b>2,5</b>, bleu. Pour (0 ; 1,5) : 0,75 − 2 = <b>−1,25</b>, jaune. w et b sont réglés pour que f vaille 0 sur la frontière, +1 et −1 sur les deux bords de la rue.',
      show: PLANE, chart: { plane: [...STREET, ...POINTS, say(1.1, 5.3, 'f = +1', 'green', 'start'), say(-1.45, 5.8, 'f = 0', 'green', 'start'), say(-1.45, 3.8, 'f = −1', 'green', 'start'), say(4.3, 5, 'f = 2,5', 'blue', 'start'), say(-0.15, 1.95, 'f = −1,25', 'yellow', 'end')] },
      metrics: { 'Score f': '2,5 et −1,25' } },
    { name: 'Largeur : 2 / ‖w‖', text: 'La largeur de la rue vaut <b>2 / ‖w‖</b>, où ‖w‖ est la longueur du vecteur w : √(0,5² + 0,5²) = 0,707. Donc 2 / 0,707 = <b>2,83</b>, la distance de (1 ; 1) à (3 ; 3). Rue large veut dire w petit. Entraîner une SVM, c\'est chercher le plus petit w qui garde chaque point hors de la rue, du bon côté : y × f ≥ 1, où y est son label, +1 ou −1.',
      show: PLANE, chart: { plane: [...STREET, ...POINTS, { arrow: [[1, 1], [3, 3]], color: 'ink' }, { arrow: [[3, 3], [1, 1]], color: 'ink' }, say(1.75, 1.4, '2,83', 'ink', 'start')] },
      metrics: { 'Largeur de la rue': ['2,83', 'good'], 'Score f': '–' } },
    { name: 'Les support vectors', text: 'Seuls les points posés sur les bords, (1 ; 1) et (3 ; 3), cerclés de vert, tiennent la rue : ce sont les <i>support vectors</i>. Pour eux y × f = 1 pile. Déplace le point bleu (4 ; 5) en (5,5 ; 5) : la frontière ne bouge pas d\'un millimètre. Enlève un support vector, et toute la rue se redessine.',
      show: PLANE, chart: { plane: [...STREET, ...SV, ...dots(POS.filter((p) => p[1] !== 5), 'blue'), ...dots(NEG, 'yellow'), { dot: [4, 5], color: 'grey' }, { arrow: [[4, 5], [5.35, 5]], color: 'grey' }, { dot: [5.5, 5], color: 'blue' }, say(4.75, 5.35, 'rien ne change', 'grey'),
        say(6.45, 4.3, 'support vectors', 'green', 'end')] } },
    { name: 'Un intrus dans la rue', text: 'Les vraies données débordent. Un point bleu arrive en (2,5 ; 2,5) : f = 1,25 + 1,25 − 2 = <b>0,5</b>. Bon côté, mais dans la rue. La <i>soft margin</i> (marge souple) le tolère et lui fait payer une amende, la <i>hinge loss</i> : le plus grand de 0 et de 1 − y × f, ici 1 − 0,5 = <b>0,5</b>.',
      show: PLANE, chart: { plane: [...STREET, ...POINTS, { dot: IN, color: 'red', r: 11 }, { dot: IN, color: 'blue' }, say(2.25, 3.05, 'f = 0,5', 'red', 'end')] },
      metrics: { 'Score f': '0,5', 'Hinge loss': ['0,5', 'bad'] } },
    { name: 'La hinge loss, point par point', text: 'Voici l\'amende selon y × f, le score compté positif quand le point est du bon côté. Au-delà du bord, y × f ≥ 1 : <b>zéro</b>, et c\'est le cas de nos huit points. Dans la rue elle monte en ligne droite : 0,5 pour l\'intrus. Du mauvais côté elle dépasse 1 : un point à y × f = −1 paierait <b>2</b>.',
      show: ['hinge'], chart: { hinge: [{ area: [[0, 0], [1, 0], [1, 3.7], [0, 3.7]], color: 'green' }, { seg: [[1, 0], [1, 3.7]], dash: true, color: 'green' }, say(1.1, 3.3, 'bord de la rue', 'green', 'start'), say(-1.25, 0.35, 'mauvais côté', 'grey'),
        ...[1, 2.5, 2.25, 1.5].map((m) => ({ dot: [m, 0], color: 'blue', r: 5 })), ...[1.25, 1.6].map((m) => ({ dot: [m, 0], color: 'yellow', r: 5 })), say(2.1, 0.55, 'huit points : 0', 'ink'),
        { dot: [0.5, 0.5], color: 'red' }, say(1.1, 1.05, 'intrus : 0,5', 'red', 'start'), { dot: [-1, 2], color: 'grey' }, say(-1.2, 1.75, 'amende 2', 'grey', 'end')] } },
    { name: 'C : le prix d\'une amende', text: 'On minimise <b>½ ‖w‖² + C × la somme des amendes</b>. Rue large avec l\'intrus dedans : 0,25 + C × 0,5. Rue étroite qui le laisse dehors (largeur 2,12) : 0,44, sans amende. Avec <b>C = 1</b> : 0,75 contre 0,44, l\'étroite gagne. Avec <b>C = 0,1</b> : 0,30 contre 0,44, la large gagne. Grand C colle aux données, petit C tolère des intrus.',
      show: PLANE, chart: { plane: [band(2, 6), line(2, 'green', true), line(6, 'green', true), line(5, 'ink', true), line(3.5, 'ink'), ...POINTS, { dot: IN, color: 'red', r: 11 }, { dot: IN, color: 'blue' },
        say(6.4, 6, 'large : 2,83', 'green', 'end'), say(6.4, 4.4, 'étroite : 2,12', 'ink', 'end')] },
      metrics: { 'Largeur de la rue': '2,83 ou 2,12', 'Score f': '–', 'Hinge loss': '0,5 ou 0' } },
    { name: 'Pas de droite ? Une feature de plus', text: 'Autre exemple inventé, une seule mesure x : jaunes en −3 et 3, bleus en −1, 0 et 1. Aucun seuil ne les sépare. Ajoute la feature x² : les jaunes montent à 9, les bleus restent à 1 ou moins, et la droite x² = 5 passe au milieu. Un <i>kernel</i> obtient le même effet sans construire la feature : c\'est le <i>kernel trick</i>.',
      show: ['lift'], chart: { lift: [{ fn: (x) => x * x, color: 'grey', dash: true }, { area: [[-4.2, 1], [4.2, 1], [4.2, 9], [-4.2, 9]], color: 'green' }, { seg: [[-4.2, 5], [4.2, 5]], color: 'green' }, say(2, 5.6, 'x² = 5', 'green'),
        ...[-3, 3].flatMap((x) => [{ seg: [[x, 0], [x, 9]], dash: true, color: 'grey' }, { dot: [x, 0], color: 'yellow', r: 4 }, { dot: [x, 9], color: 'yellow', r: 7 }]),
        ...[-1, 0, 1].flatMap((x) => [{ seg: [[x, 0], [x, x * x]], dash: true, color: 'grey' }, { dot: [x, 0], color: 'blue', r: 4 }, { dot: [x, x * x], color: 'blue', r: 7 }])] },
      metrics: { 'Largeur de la rue': '–', 'Hinge loss': '–' } },
  ],
}
}
