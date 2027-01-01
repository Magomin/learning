// The scene of the lesson: policy iteration (evaluate, improve, again) then value iteration, on one small grid.
// From the repo's lesson: the two algorithms, the sweep V(s) ← r + γ V(s'), the greedy improvement, the stop « the policy no longer changes »,
// the stop « the largest change is under a threshold » (its code uses 0.000001), γ < 1 as the reason it converges.
// Invented here: the grid (3 × 3, goal bottom right, −1 per move, a move into a wall stays in place, no slip, γ = 0.9 ; the repo uses 4 × 4, γ = 0.99 and a slip of 0.1),
// the start policy « always right », a tie that keeps the current arrow, and sweeps that read the previous table (the repo's code updates in place).
// Computed here (.context/rl_calc.js, not the repo's code):
//   policy « always right »: top two rows → −1, −1.9, −2.71, −3.439 … → −1 / (1 − 0.9) = −10 ; bottom row −1.9, −1, goal 0 ; 133 sweeps to a change under 0.000001
//   round 2 (middle row goes down): −2.71, −1.9, −1 ; top row still −10 ; 133 sweeps. Round 3 (top row goes down): 5 sweeps, no arrow changes. Total 271.
//   V* = [−3.439, −2.71, −1.9 / −2.71, −1.9, −1 / −1.9, −1, 0] ; value iteration: largest change 1, 0.9, 0.81, 0.729, 0 → 5 sweeps.
// The picture: the grid, a policy and the values are matrices (an arrow or a number per square), the agent a person, the convergence a curve, the cost bars.
// Red = a square stuck against the wall ; green = a square that is right (its arrow just corrected, or its value final) ; blue = the square being computed.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const R = '→', D = '↓', B = 'but'
const POL1 = [[R, R, R], [R, R, R], [R, R, B]], POL2 = [[R, R, R], [D, D, D], [R, R, B]], POL3 = [[D, D, D], [D, D, D], [R, R, B]]
const V1 = [[-10, -10, -10], [-10, -10, -10], [-1.9, -1, 0]]
const STAR = [[-3.44, -2.71, -1.9], [-2.71, -1.9, -1], [-1.9, -1, 0]]
const SWEEP = [
  [[-1, -1, -1], [-1, -1, -1], [-1, -1, 0]],
  [[-1.9, -1.9, -1.9], [-1.9, -1.9, -1], [-1.9, -1, 0]],
  [[-2.71, -2.71, -1.9], [-2.71, -1.9, -1], [-1.9, -1, 0]],
  STAR,
]
// the squares whose value is already the final one after sweep n: those within n moves of the goal
const right = (n) => Object.fromEntries([0, 1, 2].flatMap((r) => [0, 1, 2].filter((c) => 4 - r - c <= n).map((c) => [`${r},${c}`, 'ok'])))
const stuck = (n) => -10 * (1 - 0.9 ** n)
const grid = (at, label) => ({ at, kind: 'matrix', cw: 54, rows: STAR, label })
window.SCENE = {
  nodes: {
    agent: { at: px(-175, -25), kind: 'person', color: 'blue', label: 'agent' },
    world: { at: px(35, 0), kind: 'matrix', cw: 62, rows: [['départ', '−1', '−1'], ['−1', '−1', '−1'], ['−1', '−1', B]], label: 'la grille' },
    pol: { at: px(-115, 0), kind: 'matrix', cw: 46, rows: POL1, label: 'politique π' },
    val: { at: px(100, 0), kind: 'matrix', cw: 58, rows: V1, label: 'valeurs V' },
    conv: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 40], y: [-11, 0], ticks: { x: [10, 20, 30, 40], y: [-10, -5] }, axes: { x: 'balayages', y: 'V' }, label: 'une case rouge' },
    s1: grid(px(-105, -155), 'balayage 1'), s2: grid(px(105, -155), 'balayage 2'), s3: grid(px(-105, 0), 'balayage 3'), s4: grid(px(105, 0), 'balayage 4'),
    cost: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 5], y: [0, 200], label: 'le coût, en balayages' },
  },
  metrics: ['Tour', 'Balayages', 'V(départ)'],
  steps: [
    { name: 'Les règles sont connues', text: 'Une grille 3 × 3, exemple inventé. L\'<b>état</b> est la case où se tient l\'agent, l\'<b>action</b> une des quatre directions, la <i>reward</i> (la récompense) vaut −1 à chaque déplacement, et pousser contre un mur laisse sur place. Arrivé au but, c\'est fini. La <i>dynamic programming</i> part d\'un avantage : on connaît ces règles d\'avance. Pas besoin de jouer : on peut <b>calculer</b> la meilleure flèche de chaque case.',
      show: ['agent', 'world'], cells: { world: { '0,0': 'on', '2,2': 'ok' } },
      metrics: { Tour: '–', Balayages: '–', 'V(départ)': '?' } },
    { name: 'Une politique : une flèche par case', text: 'Une <b>politique</b> π dit quelle action prendre dans chaque case. On part d\'une mauvaise, exprès : toujours à droite. Sur la rangée du bas, elle mène au but. Partout ailleurs (en rouge), l\'agent finit collé au mur de droite et paie −1 sans fin.',
      show: ['pol'], cells: { pol: { '0,*': 'hot', '1,*': 'hot', '2,2': 'ok' } },
      metrics: { Tour: '1', Balayages: '0', 'V(départ)': '?' } },
    { name: 'Évaluer : un balayage', text: 'Que vaut cette politique ? La <b>valeur</b> V d\'une case est le total des rewards à venir, chaque pas plus lointain compté 0,9 fois moins (le <i>discount</i> γ = 0,9). L\'équation de Bellman la relie à la case où mène la flèche : <b>V(case) ← −1 + 0,9 × V(arrivée)</b>. On part de V = 0 partout et on applique cette ligne à toutes les cases : c\'est un <b>balayage</b>. Le 1ᵉʳ donne −1 partout. Le 2ᵉ : −1 + 0,9 × (−1) = <b>−1,9</b>, sauf la case voisine du but : −1 + 0,9 × 0 = <b>−1</b>.',
      show: ['pol', 'val'], rows: { val: SWEEP[0].map((r, i) => r.map((v, j) => (i === 2 && j === 1 ? -1 : v && -1.9))) }, cells: { pol: { '2,2': 'ok' }, val: { '0,*': 'on', '1,*': 'on', '2,0': 'on', '2,1': 'ok' } }, badge: { val: 'après 2 balayages' },
      metrics: { Tour: '1', Balayages: '2', 'V(départ)': '−1,9' } },
    { name: 'Balayer jusqu\'à ce que rien ne bouge', text: 'Suivons une case rouge, balayage après balayage : −1, −1,9, −2,71, −3,44… Elle descend vers <b>−10</b>, le prix de payer −1 pour toujours : 1 / (1 − 0,9) = 10. L\'écart à −10 est multiplié par 0,9 à chaque balayage : 10, 9, 8,1, 7,29… Il fond toujours, parce que γ est plus petit que 1. On s\'arrête quand le plus grand changement passe sous un seuil : ici 133 balayages pour descendre sous 0,000001.',
      show: ['conv'], chart: { conv: [{ seg: [[0, -10], [40, -10]], dash: true, color: 'grey' }, { text: [33, -9.2], label: 'limite −10', color: 'grey' }, { fn: stuck, color: 'red' }, ...[1, 2, 3, 4].map((n) => ({ dot: [n, stuck(n)], color: 'red', r: 4 })), { text: [9, -4.6], label: '−1 ; −1,9 ; −2,71…', color: 'red', anchor: 'start' }] },
      metrics: { Tour: '1', Balayages: '133', 'V(départ)': ['−10', 'bad'] } },
    { name: 'Améliorer : regarder une case plus loin', text: 'Maintenant qu\'on a V, on corrige la politique : dans chaque case, on essaie les quatre actions et on garde celle qui donne le plus grand −1 + 0,9 × V(arrivée). Case du milieu, à droite : aller à droite vaut −1 + 0,9 × (−10) = −10 ; descendre mène au but, −1 + 0 = <b>−1</b>. On descend. Toute la rangée du milieu bascule (en vert). Celle du haut ne voit que des −10 autour d\'elle : égalité, elle garde sa flèche.',
      show: ['pol', 'val'], rows: { pol: POL2 }, cells: { pol: { '0,*': 'hot', '1,*': 'ok' }, val: { '0,*': 'hot', '1,*': 'hot' } }, badge: { pol: 'corrigée' },
      metrics: { Tour: '1', Balayages: '133', 'V(départ)': ['−10', 'bad'] } },
    { name: 'Recommencer jusqu\'à une politique stable', text: 'Tour 2 : on évalue la nouvelle politique (rangée du milieu : −2,71, −1,9, −1 ; le haut reste à −10), puis on améliore : le haut descend à son tour. Tour 3 : l\'évaluation donne les valeurs affichées, et l\'amélioration ne change plus aucune flèche. C\'est le signal d\'arrêt : la politique est optimale, et V(départ) = −1 − 0,9 − 0,81 − 0,729 = <b>−3,44</b>. Évaluer, améliorer, recommencer : c\'est la <i>policy iteration</i>.',
      show: ['pol', 'val'], rows: { pol: POL3, val: STAR }, cells: { pol: { '0,*': 'ok', '1,*': 'ok', '2,*': 'ok' }, val: right(4) }, badge: { pol: 'stable' },
      metrics: { Tour: '3', Balayages: '271', 'V(départ)': ['−3,44', 'good'] } },
    { name: 'Value iteration : le max dans le balayage', text: 'Raccourci : ne garder aucune politique. À chaque balayage, on prend directement la meilleure des quatre actions : <b>V(case) ← le plus grand des −1 + 0,9 × V(arrivée)</b>. Partie de 0, la bonne valeur se propage depuis le but, un pas plus loin à chaque balayage (en vert, les cases déjà justes). Au 4ᵉ tout est juste ; le 5ᵉ ne change rien, on s\'arrête. La politique se lit à la fin : dans chaque case, la flèche vers la meilleure voisine.',
      show: ['s1', 's2', 's3', 's4'], rows: { s1: SWEEP[0], s2: SWEEP[1], s3: SWEEP[2], s4: SWEEP[3] }, cells: { s1: right(1), s2: right(2), s3: right(3), s4: right(4) },
      metrics: { Tour: '–', Balayages: '5', 'V(départ)': ['−3,44', 'good'] } },
    { name: 'Deux routes, les mêmes valeurs', text: 'Les deux méthodes arrivent au même tableau. Ici la policy iteration a coûté 133 + 133 + 5 = <b>271</b> balayages, à cause des −10 longs à stabiliser ; la value iteration, <b>5</b>. Ce n\'est pas une loi : ailleurs la policy iteration finit souvent en peu de tours. Leur limite commune : il faut connaître les règles, et tenir une valeur par état dans un tableau. Sans les règles, il faudra jouer pour apprendre.',
      show: ['cost'], chart: { cost: [{ bar: [1, 133], label: '133' }, { bar: [2, 133], label: '133' }, { bar: [3, 5], label: '5' }, { bar: [4, 5], color: 'green', label: '5' },
        { text: [1, -15], label: 'tour 1' }, { text: [2, -15], label: 'tour 2' }, { text: [3, -15], label: 'tour 3' }, { text: [4, -15], label: 'value it.', color: 'green' }, { text: [2, 178], label: 'policy iteration : 271' }] },
      metrics: { Tour: '3 contre 0', Balayages: '271 contre 5', 'V(départ)': ['−3,44', 'good'] } },
  ],
}
}
