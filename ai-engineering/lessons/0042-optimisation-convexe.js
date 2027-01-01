// The scene of the lesson: what convex means, and what it buys. Two invented losses, every figure computed from them:
// the bowl f(x) = x² (slope 2x, second derivative 2) and the two-valley g(x) = x⁴/4 − x³/3 − x² + 3
// (slope x³ − x² − 2x = x(x − 2)(x + 1), second derivative 3x² − 2x − 2; valleys g(−1) = 2.58 and g(2) = 0.33, bump g(0) = 3).
// The rules are the repo's lesson: the chord test, the second-derivative test, gradient descent x ← x − lr × slope, Newton x ← x − slope ÷ second derivative.
// Gradient descent on g with lr 0.1: from −2 it goes −1.2, −1.123, … to −1; from 1 it goes 1.2, 1.411, 1.612, … to 2. Newton on g from 0.5 lands on 0, the bump.
// The picture is the curve itself, one chart per function at the same place. Green: what holds or wins (chord above, the lowest valley). Red: what fails or traps.
// Blue: gradient descent's steps. Yellow: Newton's jump. Grey: a reference.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const f = (x) => x * x, g = (x) => x ** 4 / 4 - x ** 3 / 3 - x * x + 3, g1 = (x) => x ** 3 - x * x - 2 * x
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const F = { fn: f, color: 'ink' }, G = { fn: g, color: 'ink' }
// gradient descent from x0: its n first positions
const walk = (slope, lr, x0, n) => Array.from({ length: n }).reduce((xs) => [...xs, xs[xs.length - 1] - lr * slope(xs[xs.length - 1])], [x0])
// a walk drawn on its curve: an arrow per step, a dot per stop, the last one larger and in the colour of its fate
const track = (fn, xs, end = 'blue') => [...xs.slice(1).map((x, i) => ({ arrow: [[xs[i], fn(xs[i])], [x, fn(x)]], color: 'blue' })), ...xs.map((x, i) => (i === xs.length - 1 ? { dot: [x, fn(x)], color: end } : { dot: [x, fn(x)], color: 'blue', r: 3.5 }))]
const chord = (fn, a, b, at, color) => [{ seg: [[a, fn(a)], [b, fn(b)]], color }, { dot: [a, fn(a)], color, r: 4 }, { dot: [b, fn(b)], color, r: 4 },
  { seg: [[at, fn(at)], [at, fn(a) + (fn(b) - fn(a)) * (at - a) / (b - a)]], dash: true, color }]
const LEFT = walk(g1, 0.1, -2, 40), RIGHT = walk(g1, 0.1, 1, 40)
window.SCENE = {
  nodes: {
    bowl: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-3.5, 3.5], y: [0, 10.5], ticks: { x: [-2, -1, 1, 2, 3], y: [1, 9] }, axes: { x: 'x', y: 'loss' }, label: 'f(x) = x²' },
    hills: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-2.3, 3.2], y: [0, 6.2], ticks: { x: [-2, -1, 1, 2, 3], y: [0.33, 2.58] }, axes: { x: 'x', y: 'loss' }, label: 'g(x) = x⁴/4 − x³/3 − x² + 3' },
  },
  metrics: ['Fonction', 'Méthode', 'Arrivée'],
  steps: [
    { name: 'Une cuvette : la corde au-dessus', text: 'Une <i>loss</i> en forme de cuvette : f(x) = x² (exemple inventé). Prends deux points de la courbe, en x = −1 et x = 3, et tends une corde entre eux. En x = 1 la corde est à 5, la courbe à 1. Quels que soient les deux points choisis, la corde ne passe jamais sous la courbe : la fonction est <b><i>convex</i></b>.',
      show: ['bowl'], chart: { bowl: [F, ...chord(f, -1, 3, 1, 'green'), say(0.85, 5.7, 'corde : 5', 'green', 'end'), say(1.15, 1.6, 'courbe : 1', 'ink')] },
      metrics: { Fonction: ['convex', 'good'], Méthode: '–', Arrivée: '–' } },
    { name: 'Deux vallées : la corde dessous', text: 'Autre loss inventée, g, avec deux creux : en x = −1 (loss 2,58) et en x = 2 (loss 0,33), séparés par une bosse en x = 0 (loss 3). Tends la corde d\'un creux à l\'autre : en x = 0 elle est à 1,83 et la courbe à 3. La courbe dépasse la corde : g n\'est <b>pas convex</b>.',
      show: ['hills'], chart: { hills: [G, ...chord(g, -1, 2, 0, 'red'), say(0.12, 3.45, 'courbe : 3', 'ink'), say(-0.12, 1.2, 'corde : 1,83', 'red', 'end')] },
      metrics: { Fonction: ['non convex', 'bad'] } },
    { name: 'Le test sans dessin', text: 'La pente de la pente, la <b>dérivée seconde</b>, dit dans quel sens la courbe se courbe : positive, vers le haut. Pour f : pente 2x, dérivée seconde <b>2</b>, positive partout, donc convex. Pour g : pente x³ − x² − 2x, dérivée seconde 3x² − 2x − 2. En x = 0 elle vaut <b>−2</b> : la courbe se courbe vers le bas. Elle est négative de x = −0,55 à x = 1,22, la zone rouge.',
      show: ['hills'], chart: { hills: [{ area: [[-0.549, 0], [1.215, 0], [1.215, 6.2], [-0.549, 6.2]], color: 'red' }, G, say(0.33, 4.6, 'dérivée seconde', 'red', 'middle'), say(0.33, 4.15, 'négative', 'red', 'middle')] },
      metrics: { Fonction: ['non convex', 'bad'], Méthode: 'dérivée seconde' } },
    { name: 'Cuvette : un seul fond', text: 'Ce que la convexité achète. <i>Gradient descent</i> fait x ← x − <i>learning rate</i> × pente. Sur f avec un learning rate de 0,25 : x − 0,25 × 2x = x ÷ 2. Parti de 3 : 1,5 puis 0,75. Parti de −2 : −1 puis −0,5. Les deux départs descendent vers le même fond, x = 0 : une fonction convex n\'a pas de faux creux.',
      show: ['bowl'], chart: { bowl: [F, ...track(f, [3, 1.5, 0.75]), ...track(f, [-2, -1, -0.5]), say(2.7, 9.5, 'départ 3', 'blue', 'end'), say(-2.15, 4.6, 'départ −2', 'blue', 'end'), { dot: [0, 0], color: 'green', r: 5 }, say(0, 2.9, 'même fond', 'green', 'middle')] },
      metrics: { Fonction: ['convex', 'good'], Méthode: 'gradient descent', Arrivée: ['x = 0', 'good'] } },
    { name: 'Deux vallées, départ à gauche', text: 'Même méthode sur g, learning rate 0,1, départ x = −2. Pente : (−2)³ − (−2)² − 2 × (−2) = −8 − 4 + 4 = −8. Pas : −2 − 0,1 × (−8) = <b>−1,2</b>. Puis −1,12 ; −1,08 ; et on s\'arrête en x = −1, loss <b>2,58</b>. La pente y vaut 0 : pour gradient descent c\'est fini. C\'est un <i>local minimum</i>, un creux qui n\'est pas le plus bas.',
      show: ['hills'], chart: { hills: [G, ...track(g, [LEFT[0], LEFT[1], LEFT[40]], 'red'), say(-1.9, 5.75, 'départ −2', 'blue'), say(-1, 1.95, 'coincé : 2,58', 'red', 'middle')] },
      metrics: { Fonction: ['non convex', 'bad'], Méthode: 'gradient descent', Arrivée: ['x = −1, loss 2,58', 'bad'] } },
    { name: 'Même réglage, départ à droite', text: 'Départ x = 1, même learning rate. Pente : 1 − 1 − 2 = −2. Pas : 1 + 0,2 = <b>1,2</b>, puis 1,41 ; 1,61 ; 1,78 ; et on arrive en x = 2, loss <b>0,33</b> : le <i>global minimum</i>. Seul le point de départ a changé. La loss d\'un réseau de neurones est non convex : deux entraînements peuvent finir à deux loss différentes. Régression linéaire et régression logistique, elles, sont convex.',
      show: ['hills'], chart: { hills: [G, { dot: [-1, g(-1)], color: 'red', r: 4 }, ...track(g, [...RIGHT.slice(0, 5), RIGHT[40]], 'green'), say(1.15, 2.3, 'départ 1', 'blue'), say(2, 1.5, 'fond : 0,33', 'green', 'middle')] },
      metrics: { Arrivée: ['x = 2, loss 0,33', 'good'] } },
    { name: 'Newton : un saut au fond', text: 'La méthode de Newton remplace le learning rate par la courbure : x ← x − pente ÷ dérivée seconde. Sur f, parti de 3 : 3 − 6 ÷ 2 = <b>0</b>. Le fond en un saut. Gradient descent avec un learning rate de 0,1 fait 2,4 ; 1,92 ; 1,54… et met 26 pas pour passer sous 0,01. Sur une cuvette qui n\'est pas une parabole, Newton met quelques sauts au lieu d\'un.',
      show: ['bowl'], chart: { bowl: [F, ...walk((x) => 2 * x, 0.1, 3, 7).map((x) => ({ dot: [x, f(x)], color: 'blue', r: 3.5 })), say(2.25, 3.2, 'gradient descent', 'blue'), { arrow: [[3, 9], [0.06, 0.25]], color: 'yellow' }, { dot: [0, 0], color: 'yellow' }, say(1.4, 6.2, 'Newton', 'yellow', 'end')] },
      metrics: { Fonction: ['convex', 'good'], Méthode: 'Newton', Arrivée: ['x = 0 en 1 saut', 'good'] } },
    { name: 'Newton sur une bosse', text: 'Sur g, parti de x = 0,5 : pente −1,125, dérivée seconde −2,25. Saut : 0,5 − (−1,125 ÷ −2,25) = 0,5 − 0,5 = <b>0</b>, le sommet de la bosse. Newton cherche une pente nulle, pas un point bas : hors d\'une fonction convex, il peut grimper. Et pour un million de poids, le tableau des dérivées secondes (la <i>Hessian</i>) a mille milliards de cases. Le deep learning reste donc sur gradient descent.',
      show: ['hills'], chart: { hills: [{ area: [[-0.549, 0], [1.215, 0], [1.215, 6.2], [-0.549, 6.2]], color: 'red' }, G, { dot: [0.5, g(0.5)], color: 'grey', r: 4 }, { arrow: [[0.5, g(0.5)], [0.03, 2.99]], color: 'yellow' }, { dot: [0, 3], color: 'red' }, say(-0.12, 3.5, 'sommet : 3', 'red', 'end'), say(0.75, 2.95, 'départ 0,5', 'grey')] },
      metrics: { Fonction: ['non convex', 'bad'], Méthode: 'Newton', Arrivée: ['x = 0, le sommet', 'bad'] } },
  ],
}
}
