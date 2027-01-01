// The scene of the lesson: f(x, y) = x² + 3xy + y² at the point (1, 2), the function of the repo's lesson
// (its gradient there is [8, 7]). The nudges of 0.1 and 0.01 and the step with a learning rate of 0.01 are computed here.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const BASE = { x: 'x = 1', y: 'y = 2', t1: '1', t2: '6', t3: '4', out: 'f = 11' }
const MAIN = ['x', 'y', 't1', 't2', 't3', 'sum', 'out']
window.SCENE = {
  nodes: {
    gx: { at: P(-1.9, 0), kind: 'cell', color: 'green', text: '8', label: '∂f/∂x' },
    gy: { at: P(-1.9, 5.2), kind: 'cell', color: 'green', text: '7', label: '∂f/∂y' },
    x: { at: P(0, 0), kind: 'cell', color: 'blue', text: 'x' },
    y: { at: P(0, 5.2), kind: 'cell', color: 'blue', text: 'y' },
    t1: { at: P(2.2, 0), text: 'x²' },
    t2: { at: P(3.1, 2.6), text: '3xy' },
    t3: { at: P(2.2, 5.2), text: 'y²' },
    sum: { at: P(5.3, 2.6), text: '+' },
    out: { at: P(7.1, 2.6), kind: 'cell', color: 'yellow', text: 'f' },
  },
  links: [['x', 't1'], ['x', 't2'], ['y', 't2'], ['y', 't3'], ['t1', 'sum'], ['t2', 'sum'], ['t3', 'sum'], ['sum', 'out']],
  metrics: ['Point (x, y)', 'f', 'Pente'],
  legend: { 'ce qui change': '#1d5fbf' },
  steps: [
    { name: 'Deux boutons, une sortie', text: 'f(x, y) = x² + 3xy + y². Au point (1, 2) : 1 + 6 + 4 = <b>11</b>. Question : f dépend de deux boutons ; dans quel sens tourner chacun, et lequel pèse le plus ?',
      show: MAIN, badge: BASE,
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '?' } },
    { name: 'On pousse x seul : 1,1', text: 'On gèle y à 2 et on pousse x de 0,1. x² passe à 1,21 et 3xy à 6,6 ; y² ne voit rien. f = 1,21 + 6,6 + 4 = <b>11,81</b>.',
      show: MAIN, badge: { ...BASE, x: 'x = 1,1', t1: '1,21', t2: '6,6', out: 'f = 11,81' }, state: { x: 'hot', t1: 'on', t2: 'on', out: 'on' },
      flow: [{ path: ['x', 't1', 'sum', 'out'], kind: 'ce qui change' }, { path: ['x', 't2', 'sum'], kind: 'ce qui change' }],
      metrics: { 'Point (x, y)': '(1,1 ; 2)', f: '11,81' } },
    { name: 'La pente en x : 8', text: 'f a monté de 0,81 pour un coup de pouce de 0,1 : pente 0,81 / 0,1 = 8,1. Avec 0,01, f vaut 11,0801 : pente 8,01. Plus le coup de pouce est petit, plus on approche de <b>8</b> : c\'est la <i>partial derivative</i> ∂f/∂x = 2x + 3y = 2 + 6.',
      show: [...MAIN, 'gx'], badge: BASE, state: { gx: 'ok' },
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '∂f/∂x = 8' } },
    { name: 'On pousse y seul : 2,1', text: 'On remet x à 1, on le gèle, et c\'est y qu\'on pousse de 0,1. Cette fois x² ne voit rien : 3xy passe à 6,3 et y² à 4,41. f = 1 + 6,3 + 4,41 = <b>11,71</b>.',
      show: [...MAIN, 'gx'], badge: { ...BASE, y: 'y = 2,1', t2: '6,3', t3: '4,41', out: 'f = 11,71' }, state: { y: 'hot', t2: 'on', t3: 'on', out: 'on' },
      flow: [{ path: ['y', 't3', 'sum', 'out'], kind: 'ce qui change' }, { path: ['y', 't2', 'sum'], kind: 'ce qui change' }],
      metrics: { 'Point (x, y)': '(1 ; 2,1)', f: '11,71' } },
    { name: 'La pente en y : 7', text: 'f a monté de 0,71 pour 0,1 : pente 7,1, qui tend vers <b>7</b> quand le coup de pouce rétrécit. C\'est ∂f/∂y = 3x + 2y = 3 + 4. Une pente par bouton, chacune mesurée en gelant l\'autre.',
      show: [...MAIN, 'gx', 'gy'], badge: BASE, state: { gy: 'ok' },
      metrics: { 'Point (x, y)': '(1 ; 2)', f: '11', Pente: '∂f/∂y = 7' } },
    { name: 'Le gradient : [8, 7]', text: 'On range les deux pentes dans un vecteur : ∇f = <b>[8, 7]</b>. C\'est le <i>gradient</i> : une pente par entrée, donc un million de nombres pour un million de <i>weights</i>. Il pointe vers là où f monte le plus vite.',
      show: [...MAIN, 'gx', 'gy'], badge: BASE, state: { gx: 'ok', gy: 'ok' },
      metrics: { Pente: ['∇f = [8, 7]', 'good'] } },
    { name: 'Un pas à contre-pente', text: 'Pour faire baisser f, on recule un peu le long du gradient, avec un <i>learning rate</i> de 0,01 : x = 1 − 0,01 × 8 = 0,92 et y = 2 − 0,01 × 7 = 1,93. f = 0,85 + 5,33 + 3,72 = <b>9,90</b> : elle est descendue de 11 à 9,90.',
      show: [...MAIN, 'gx', 'gy'], badge: { x: 'x = 0,92', y: 'y = 1,93', t1: '0,85', t2: '5,33', t3: '3,72', out: 'f = 9,90' }, state: { x: 'on', y: 'on', out: 'ok' },
      flow: [{ path: ['gx', 'x'], kind: 'ce qui change' }, { path: ['gy', 'y'], kind: 'ce qui change' }],
      metrics: { 'Point (x, y)': '(0,92 ; 1,93)', f: ['9,90', 'good'] } },
  ],
}
}
