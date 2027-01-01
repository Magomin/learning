// The scene of the lesson: f(x, y) = x² + 3xy + y² at the point (1, 2), the function of the repo's lesson
// (its gradient there is [8, 7]). The nudges of 0.1 and 0.01 and the step with a learning rate of 0.01 are computed here.
// Two plots cut f through that point: one along x with y frozen at 2, one along y with x frozen at 1; a partial derivative is the slope
// of its cut. The last two steps look at the plane (x, y) from above: the grey lines join the points where f has the same value
// (y solved from f = c), the gradient is an arrow drawn at 0.03 of its length, the step is drawn at its true length.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const f = (x, y) => x * x + 3 * x * y + y * y
const alongX = (x) => f(x, 2), alongY = (y) => f(1, y)
const level = (c) => (x) => (-3 * x + Math.sqrt(5 * x * x + 4 * c)) / 2
// a point of a cut; its words go below it on the right, or above it on the left, clear of the rising curve
const here = (t, cut, color, label, above) => [{ dot: [t, cut(t)], color }, { text: above ? [t - 0.02, cut(t) + 0.5] : [t + 0.03, cut(t) - 0.65], label, color, anchor: above ? 'end' : 'start' }]
// the run and the rise of one nudge of 0.1, from t to t + 0.1
const nudge = (t, cut, rise) => [{ seg: [[t, cut(t)], [t + 0.1, cut(t)]], color: 'red' }, { text: [t + 0.05, cut(t) - 0.55], label: '+0,1', color: 'red' }, { seg: [[t + 0.1, cut(t)], [t + 0.1, cut(t + 0.1)]], color: 'red' }, { text: [t + 0.115, (cut(t) + cut(t + 0.1)) / 2], label: rise, color: 'red', anchor: 'start' }]
const tangent = (t, cut, slope) => ({ seg: [[t - 0.28, cut(t) - 0.28 * slope], [t + 0.28, cut(t) + 0.28 * slope]], dash: true, color: 'green' })
// f is the same with x and y swapped, so level(c) also gives the x of a point of the line from its y: the words sit at height y
const contour = (c, y) => [{ fn: level(c), color: 'grey' }, { text: [level(c)(y) + 0.012, y], label: 'f = ' + c, color: 'grey', anchor: 'start' }]
const CUTS = ['cutX', 'cutY'], ABOVE = ['plane', 'grad']
const X0 = here(1, alongX, 'ink', 'f = 11'), Y0 = here(2, alongY, 'ink', 'f = 11')
const SLOPE_X = [tangent(1, alongX, 8), ...here(1, alongX, 'green', 'pente 8')], SLOPE_Y = [tangent(2, alongY, 7), ...here(2, alongY, 'green', 'pente 7')]
const LEVELS = [...contour(9, 1.8), ...contour(11, 1.82), ...contour(13, 2.25)], GRAD = { arrow: [[1, 2], [1.24, 2.21]], color: 'red', label: '∇f = [8, 7]' }
window.SCENE = {
  nodes: {
    cutX: { at: P(-1.85, 0), kind: 'chart', w: 5.6, h: 5.4, x: [0.7, 1.5], y: [8, 16], ticks: { x: [0.8, 1, 1.2, 1.4], y: [10, 12, 14] }, axes: { x: 'x', y: 'f' }, label: 'x bouge, y gelé à 2',
      draw: [{ fn: alongX, color: 'blue' }] },
    cutY: { at: P(1.85, 0), kind: 'chart', w: 5.6, h: 5.4, x: [1.7, 2.5], y: [8, 16], ticks: { x: [1.8, 2, 2.2, 2.4], y: [10, 12, 14] }, axes: { x: 'y', y: 'f' }, label: 'y bouge, x gelé à 1',
      draw: [{ fn: alongY, color: 'blue' }] },
    plane: { at: P(0.6, 0), kind: 'chart', w: 6, h: 6, x: [0.7, 1.3], y: [1.7, 2.3], ticks: { x: [0.8, 1, 1.2], y: [1.8, 2, 2.2] }, axes: { x: 'x', y: 'y' }, label: 'le plan (x, y) vu de dessus' },
    grad: { at: P(-2.6, -2), kind: 'matrix', rows: [[8], [7]], size: 1.4, label: '∇f' },
  },
  metrics: ['Point (x, y)', 'f', 'Pente'],
  steps: [
    { name: 'Deux boutons, une sortie', text: 'f(x, y) = x² + 3xy + y². Au point (1, 2) : 1 + 6 + 4 = <b>11</b>. Question : f dépend de deux boutons ; dans quel sens tourner chacun, et lequel pèse le plus ?',
      show: CUTS, chart: { cutX: X0, cutY: Y0 },
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '?' } },
    { name: 'On pousse x seul : 1,1', text: 'On gèle y à 2 et on pousse x de 0,1. x² passe à 1,21 et 3xy à 6,6 ; y² ne voit rien. f = 1,21 + 6,6 + 4 = <b>11,81</b>.',
      show: CUTS, chart: { cutX: [...nudge(1, alongX, '+0,81'), ...here(1, alongX, 'grey'), ...here(1.1, alongX, 'red', 'f = 11,81', true)], cutY: here(2, alongY, 'grey') },
      metrics: { 'Point (x, y)': '(1,1 ; 2)', f: '11,81' } },
    { name: 'La pente en x : 8', text: 'f a monté de 0,81 pour un coup de pouce de 0,1 : pente 0,81 / 0,1 = 8,1. Avec 0,01, f vaut 11,0801 : pente 8,01. Plus le coup de pouce est petit, plus on approche de <b>8</b> : c\'est la <i>partial derivative</i> ∂f/∂x = 2x + 3y = 2 + 6.',
      show: CUTS, chart: { cutX: SLOPE_X, cutY: here(2, alongY, 'grey') },
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '∂f/∂x = 8' } },
    { name: 'On pousse y seul : 2,1', text: 'On remet x à 1, on le gèle, et c\'est y qu\'on pousse de 0,1. Cette fois x² ne voit rien : 3xy passe à 6,3 et y² à 4,41. f = 1 + 6,3 + 4,41 = <b>11,71</b>.',
      show: CUTS, chart: { cutX: SLOPE_X, cutY: [...nudge(2, alongY, '+0,71'), ...here(2, alongY, 'grey'), ...here(2.1, alongY, 'red', 'f = 11,71', true)] },
      metrics: { 'Point (x, y)': '(1 ; 2,1)', f: '11,71' } },
    { name: 'La pente en y : 7', text: 'f a monté de 0,71 pour 0,1 : pente 7,1, qui tend vers <b>7</b> quand le coup de pouce rétrécit. C\'est ∂f/∂y = 3x + 2y = 3 + 4. Une pente par bouton, chacune mesurée en gelant l\'autre.',
      show: CUTS, chart: { cutX: SLOPE_X, cutY: SLOPE_Y },
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '∂f/∂y = 7' } },
    { name: 'Le gradient : [8, 7]', text: 'On range les deux pentes dans un vecteur : ∇f = <b>[8, 7]</b>. C\'est le <i>gradient</i> : une pente par entrée, donc un million de nombres pour un million de <i>weights</i> (les nombres réglables du modèle). Il pointe vers là où f monte le plus vite.',
      show: ABOVE, cells: { grad: { '*,0': 'ok' } }, chart: { plane: [...LEVELS, GRAD, { dot: [1, 2], color: 'ink' }, { text: [1.035, 1.99], label: '(1 ; 2)', anchor: 'start' }] },
      metrics: { Pente: ['∇f = [8, 7]', 'good'] } },
    { name: 'Un pas à contre-pente', text: 'Pour faire baisser f, on recule un peu le long du gradient, d\'une petite fraction de chaque pente, le <i>learning rate</i>, ici 0,01 : x = 1 − 0,01 × 8 = 0,92 et y = 2 − 0,01 × 7 = 1,93. f = 0,85 + 5,33 + 3,72 = <b>9,90</b> : elle est descendue de 11 à 9,90.',
      show: ABOVE, chart: { plane: [...LEVELS, { ...GRAD, color: 'grey' }, { arrow: [[1, 2], [0.92, 1.93]], color: 'green' }, { dot: [1, 2], color: 'grey', r: 4 }, { dot: [0.92, 1.93], color: 'green' }, { text: [0.93, 1.885], label: 'f = 9,90', color: 'green', anchor: 'start' }] },
      metrics: { 'Point (x, y)': '(0,92 ; 1,93)', f: ['9,90', 'good'] } },
  ],
}
}
