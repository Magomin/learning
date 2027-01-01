// The scene of the lesson: Monte Carlo evaluation of a policy, from one episode to a thousand, then the need to explore.
// From the repo's lesson and its code/main.py: an episode as a list of (state, action, reward) ; the return computed backwards, G = r + γ × G of the next step ;
// first-visit (only the first visit of a state in an episode counts) against every-visit ; the running mean V ← V + (G − V) / n ;
// a state the policy never visits keeps no estimate ; ε-greedy as coded there (with probability ε an action drawn among all four, else the best known) ; Monte Carlo control on Q(s, a).
// Invented here: the grid (3 × 3, squares numbered 1 to 8, goal bottom right, −1 per move, a move into a wall stays in place, γ = 0.9 ; the repo uses 4 × 4 and γ = 0.99),
// the episode 1 → 2 → 5 → 2 → 3 → 6 → goal, and the two next ones (4 moves, 12 moves).
// Computed here (.context/rl_mc.js and rl_calc.js, not the repo's code):
//   an episode of n moves gives the start G = −(1 − 0.9ⁿ) / 0.1: n = 1 … 6 → −1, −1.9, −2.71, −3.439, −4.0951, −4.68559 ; n = 12 → −7.1757
//   running mean of the start: −4.6856 → −4.0623 → −5.1001
//   1 000 episodes of the uniform random policy = those three, then 997 drawn with a seeded generator (mulberry32, seed 3): mean −7.17 after 10, −7.96 after 100, −8.17 after 1 000 ;
//   standard deviation 1.885 ; longest episode 149 moves ; returns per slice of 1: 27, 62, 71, 101, 118, 133, 488.
//   exact value of the start under that policy, by sweeps with the rules: −8.165.
//   ε = 0.1, 4 actions: best 0.9 + 0.1 / 4 = 0.925, each other 0.025.
// The picture: the agent a person, the grid and the tables matrices, an episode a path of arrows on the grid, a mean a curve, the returns their bars.
// Grey = one episode's return ; blue = what is being computed (a G, the running mean) ; green = what is kept or exact ; red = what is left out or never visited.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const at = (n) => [(n - 1) % 3 + 0.5, 2.5 - Math.floor((n - 1) / 3)] // the centre of square n on the path chart ; 9 is the goal
const frame = [[[0, 1], [3, 1]], [[0, 2], [3, 2]], [[1, 0], [1, 3]], [[2, 0], [2, 3]], [[0, 3], [3, 3]], [[3, 0], [3, 3]]].map((seg) => ({ seg, color: 'grey' }))
const names = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ text: [at(n)[0] - 0.36, at(n)[1] + 0.3], label: String(n), color: 'grey' }))
// a move from square a to square b, drawn between their centres and pushed aside by dx so that a return trip shows two arrows
const move = (a, b, step, dx = 0) => {
  const [ax, ay] = at(a), [bx, by] = at(b), p = (t) => [ax + (bx - ax) * t + dx, ay + (by - ay) * t]
  return [{ arrow: [p(0.22), p(0.78)], color: 'blue' }, { text: [p(0.32)[0] + (ax === bx ? (dx < 0 ? -0.15 : 0.15) : 0), p(0.32)[1] + (ay === by ? 0.15 : 0)], label: String(step), color: 'blue' }]
}
const EPISODE = [...move(1, 2, 1), ...move(2, 5, 2, -0.14), ...move(5, 2, 3, 0.14), ...move(2, 3, 4), ...move(3, 6, 5), ...move(6, 9, 6)]
const HEAD = ['pas', 'case', 'reward', 'G']
const TABLE = [HEAD, [1, 1, -1, '−4,69'], [2, 2, -1, '−4,10'], [3, 5, -1, '−3,44'], [4, 2, -1, '−2,71'], [5, 3, -1, '−1,90'], [6, 6, -1, '−1,00']]
const RUN = [[1, -4.69], [2, -4.06], [3, -5.1], [5, -6.16], [7, -6.45], [10, -7.17], [15, -7.01], [20, -6.97], [30, -7.49], [40, -7.71], [50, -7.84], [75, -7.87], [100, -7.96], [150, -8.04], [200, -8], [300, -8.12], [400, -8.18], [500, -8.12], [600, -8.13], [700, -8.16], [800, -8.19], [900, -8.19], [1000, -8.17]]
const SLICES = [27, 62, 71, 101, 118, 133, 488] // returns between −3 and −4, −4 and −5 … −9 and −10
window.SCENE = {
  nodes: {
    agent: { at: px(-170, -25), kind: 'person', color: 'blue', label: 'agent' },
    world: { at: px(35, 0), kind: 'matrix', cw: 52, rows: [[1, 2, 3], [4, 5, 6], [7, 8, 'but']], label: 'la grille' },
    path: { at: px(0, 0), kind: 'chart', w: 6, h: 6, x: [0, 3], y: [0, 3], label: 'un épisode', draw: [...frame, ...names, { text: [2.5, 0.42], label: 'but', color: 'green' }] },
    table: { at: px(0, 0), kind: 'matrix', cw: 58, rows: TABLE, label: 'l\'épisode, pas à pas' },
    mean: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 4], y: [-8.5, -2], ticks: { x: [1, 2, 3], y: [-7, -5, -3] }, axes: { x: 'épisodes', y: 'return' }, label: 'V(départ), 3 épisodes' },
    long: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 1000], y: [-10, -4], ticks: { x: [250, 500, 750, 1000], y: [-8, -6] }, axes: { x: 'épisodes', y: 'moyenne' }, label: 'V(départ), 1 000 épisodes' },
    hist: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [-10.6, -2.4], y: [0, 560], ticks: { x: [-10, -8, -6, -4] }, label: '1 000 returns G du départ' },
    seen: { at: px(0, 0), kind: 'matrix', cw: 62, rows: [[1000, 0, 0], [1000, 0, 0], [1000, 1000, 'but']], label: 'visites par case' },
    eps: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 5], y: [0, 1.15], label: 'ε = 0,1 : qui est jouée ?' },
  },
  metrics: ['Épisodes', 'G du départ', 'V(départ) estimée'],
  steps: [
    { name: 'Plus de règles : il reste à jouer', text: 'La <i>dynamic programming</i> calculait la valeur de chaque case parce qu\'elle connaissait les règles : où mène chaque action, ce qu\'elle rapporte. Le plus souvent, on ne les a pas. L\'agent peut seulement <b>jouer</b> : partir de la case 1, choisir une direction, voir où il atterrit et la <i>reward</i> (la récompense) reçue. Grille inventée : −1 à chaque déplacement, un mur laisse sur place, le but arrête la partie. Sa <b>politique</b> (sa règle de choix) ici : une direction au hasard à chaque pas.',
      show: ['agent', 'world'], cells: { world: { '0,0': 'on', '2,2': 'ok' } },
      metrics: { 'Épisodes': '0', 'G du départ': '–', 'V(départ) estimée': '?' } },
    { name: 'Un épisode', text: 'Un <b>épisode</b> est une partie entière, du départ au but. En voici un : 1 → 2 → 5 → 2 → 3 → 6 → but. Six déplacements, donc six rewards de −1. L\'agent n\'en garde que la liste : les cases traversées, les actions prises, les rewards reçues. La méthode <i>Monte Carlo</i> apprend de cette liste et de rien d\'autre.',
      show: ['path'], chart: { path: EPISODE },
      metrics: { 'Épisodes': '1', 'G du départ': '?', 'V(départ) estimée': '?' } },
    { name: 'Le return, calculé à rebours', text: 'Le <i>return</i> G d\'un pas est le total des rewards reçues à partir de lui, chacune comptée 0,9 fois moins que la précédente (le <i>discount</i> γ = 0,9). On le calcule en remontant depuis la fin : <b>G = reward + 0,9 × G du pas suivant</b>. Dernier pas : −1. Avant-dernier : −1 + 0,9 × (−1) = −1,9. Puis −2,71, −3,44, −4,10, et <b>−4,69</b> pour le départ. Un seul passage sur l\'épisode suffit.',
      show: ['table'], cells: { table: { '1,3': 'on', '2,3': 'on', '3,3': 'on', '4,3': 'on', '5,3': 'on', '6,3': 'on' } }, badge: { table: 'de bas en haut' },
      metrics: { 'Épisodes': '1', 'G du départ': '−4,69', 'V(départ) estimée': '?' } },
    { name: 'Première visite', text: 'Chaque G est une mesure de la <b>valeur</b> de sa case : ce que la politique rapporte à partir de là. La case 2 a été visitée deux fois : au pas 2 (G = −4,10) et au pas 4 (G = −2,71). La règle <i>first-visit</i> ne garde que la première visite de chaque case dans un épisode (en vert) et laisse l\'autre (en rouge). La variante <i>every-visit</i> garde les deux. Avec beaucoup d\'épisodes, les deux règles arrivent à la même valeur.',
      show: ['table'], cells: { table: { '1,*': 'ok', '2,*': 'ok', '3,*': 'ok', '4,*': 'hot', '5,*': 'ok', '6,*': 'ok' } }, badge: { table: 'case 2 : une seule mesure' },
      metrics: { 'Épisodes': '1', 'G du départ': '−4,69', 'V(départ) estimée': '−4,69' } },
    { name: 'La valeur : une moyenne tenue à jour', text: 'Une seule mesure ne suffit pas : la valeur est le return <b>moyen</b>. On tient cette moyenne à jour sans rien stocker : <b>V ← V + (G − V) / n</b>, où n compte les returns reçus. Pour le départ, après le 1ᵉʳ épisode : −4,69. Le 2ᵉ dure 4 pas, G = −3,44 : −4,69 + (−3,44 + 4,69) / 2 = <b>−4,06</b>. Le 3ᵉ dure 12 pas, G = −7,18 : −4,06 + (−7,18 + 4,06) / 3 = <b>−5,10</b>.',
      show: ['mean'], chart: { mean: [{ curve: [[1, -4.69], [2, -4.06], [3, -5.1]], color: 'blue' }, ...[[1, -4.69], [2, -3.44], [3, -7.18]].map((dot) => ({ dot, color: 'grey', r: 5 })), { dot: [3, -5.1], color: 'blue', r: 5, label: 'moyenne −5,10' }, { text: [2, -3.05], label: 'G = −3,44', color: 'grey' }, { text: [2.86, -7.18], label: 'G = −7,18', color: 'grey', anchor: 'end' }, { text: [1, -4.3], label: 'G = −4,69', color: 'grey' }] },
      metrics: { 'Épisodes': '3', 'G du départ': '−7,18', 'V(départ) estimée': '−5,10' } },
    { name: 'Mille épisodes : la moyenne se pose', text: 'On continue jusqu\'à 1 000 épisodes de la politique au hasard (un tirage fait pour cette leçon). La moyenne bouge beaucoup au début, puis se pose : −7,17 après 10 épisodes, −7,96 après 100, <b>−8,17</b> après 1 000. La valeur exacte, calculée par dynamic programming avec les règles, est −8,17 (en vert). Monte Carlo y arrive sans jamais avoir lu les règles.',
      show: ['long'], chart: { long: [{ seg: [[0, -8.165], [1000, -8.165]], dash: true, color: 'green' }, { text: [760, -8.75], label: 'exact : −8,17', color: 'green' }, { curve: RUN, color: 'blue' }, { text: [140, -5.2], label: 'moyenne des G', color: 'blue', anchor: 'start' }] },
      metrics: { 'Épisodes': '1 000', 'G du départ': '–', 'V(départ) estimée': ['−8,17', 'good'] } },
    { name: 'Le prix : des returns très dispersés', text: 'Chaque épisode donne un return différent : 4 pas pour le plus court (−3,44), 149 pour le plus long de ce tirage (presque −10). Voici les 1 000 returns du départ, rangés par tranches. Leur <b>écart-type</b>, l\'écart habituel autour de la moyenne, vaut 1,9. L\'erreur de la moyenne vaut à peu près 1,9 divisé par la racine carrée du nombre d\'épisodes : 0,19 après 100 épisodes, 0,06 après 1 000. Pour une erreur 10 fois plus petite, il faut 100 fois plus d\'épisodes.',
      show: ['hist'], chart: { hist: [...SLICES.map((count, i) => ({ bar: [-3.5 - i, count], width: 0.9, label: String(count) })), { seg: [[-8.17, 185], [-8.17, 330]], dash: true, color: 'blue' }, { text: [-7.9, 350], label: 'moyenne −8,17', color: 'blue', anchor: 'start' }] },
      metrics: { 'Épisodes': '1 000', 'G du départ': 'de −10 à −3,44', 'V(départ) estimée': '−8,17 ± 0,06' } },
    { name: 'Une case jamais visitée reste inconnue', text: 'Autre piège. Si l\'agent suit une politique sans hasard (ici : descendre deux fois, puis aller à droite), il repasse toujours par les mêmes cases : 1, 4, 7, 8. Après 1 000 épisodes, les quatre autres n\'ont reçu aucun return (en rouge) : on ne sait rien d\'elles. La dynamic programming balayait toutes les cases ; Monte Carlo ne connaît que celles où la politique l\'emmène. Il faut <b>explorer</b>.',
      show: ['seen'], cells: { seen: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '2,1': 'ok', '0,1': 'hot', '0,2': 'hot', '1,1': 'hot', '1,2': 'hot' } }, badge: { seen: '4 cases sans mesure' },
      metrics: { 'Épisodes': '1 000', 'G du départ': '−3,44', 'V(départ) estimée': '−3,44' } },
    { name: 'ε-greedy : explorer un peu, toujours', text: 'Le remède courant s\'appelle <i>ε-greedy</i>. Avec une probabilité ε (epsilon, un petit nombre), l\'agent tire son action au hasard parmi les quatre ; sinon il prend la meilleure connue. Avec ε = 0,1 : la meilleure est jouée 0,9 + 0,1 / 4 = <b>92,5 %</b> du temps, chacune des trois autres <b>2,5 %</b>. Pour améliorer la politique sans les règles, on tient une moyenne des returns par couple (case, action), notée Q, et on rejoue en ε-greedy sur Q : c\'est le <i>Monte Carlo control</i>.',
      show: ['eps'], chart: { eps: [{ bar: [1, 0.925], color: 'green', label: '92,5 %' }, ...[2, 3, 4].map((x) => ({ bar: [x, 0.025], label: '2,5 %' })), { text: [1, -0.08], label: 'la meilleure', color: 'green' }, { text: [3, -0.08], label: 'les trois autres' }] },
      metrics: { 'Épisodes': '–', 'G du départ': '–', 'V(départ) estimée': '–' } },
  ],
}
}
