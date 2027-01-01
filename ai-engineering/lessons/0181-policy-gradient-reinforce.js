// The scene of the lesson: REINFORCE on one episode, by hand.
// From the repo's lesson: the policy with one score per (state, action) passed through a softmax, the return counted from each step (reward-to-go),
// the update score += lr × G × (1 for the action taken, 0 for the others, minus the probabilities), the baseline subtracted from G, −1 per move, a wall that keeps you in place.
// Invented here: the grid (2 × 2, start top left, goal bottom right ; the repo uses 4 × 4), γ = 1 (the repo: 0.99), lr = 0.1 (the repo: 0.05), scores starting at 0,
// the episode A → right → B, B → up (wall), B → down → goal, and the baseline taken as the mean of that episode's three returns (the repo keeps a running mean over past episodes).
// Computed here (.context/rl181/sim.js, not the repo's code):
//   returns −3, −2, −1 ; in B after the episode: scores ↑ −0.125, ↓ −0.025, ← → +0.075 → probabilities 0.220, 0.243, 0.269, 0.269
//   with the baseline −2: advantages −1, 0, +1 ; in B: ↓ +0.075, the others −0.025 → 0.269 against 0.244
//   MEAN: the return of each of the first 60 episodes, averaged over 500 trainings of this REINFORCE (no baseline) ; ONE: one of those trainings. Uniform policy: 8 moves on average.
// The picture: the grid and the tables are matrices (first row = header), the agent a person, a policy its bars, the learning a curve.
// Blue = the action taken ; red = what goes down ; green = what goes up, or the goal.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const ACT = ['↑ haut', '↓ bas', '← gauche', '→ droite']
const names = (y, taken) => ACT.map((a, i) => ({ text: [i + 1, y], label: a, color: i === taken ? 'blue' : 'ink' }))
const bars = (values, colors, plus) => values.map((v, i) => ({ bar: [i + 1, v], color: colors[i], label: (v > 0 && plus ? '+' : '') + v.toFixed(3).replace(/0+$/, '').replace('.', ',').replace('-', '−') }))
const quarter = { seg: [[0.5, 0.25], [4.5, 0.25]], dash: true, color: 'grey' }
const HEAD = ['état', 'action', 'reward', 'G']
const MEAN = [-7.53, -7.41, -7.72, -7.83, -7.04, -6.84, -6.41, -5.74, -5.26, -5.05, -4.58, -4.54, -4.4, -3.92, -3.78, -3.41, -3.47, -3.4, -3.29, -3.24, -3.02, -2.99, -3.01, -3.38, -2.77, -2.77, -2.73, -2.81, -2.68, -2.73, -2.57, -2.73, -2.54, -2.62, -2.56, -2.65, -2.56, -2.49, -2.51, -2.64, -2.49, -2.56, -2.51, -2.53, -2.49, -2.48, -2.47, -2.48, -2.49, -2.44, -2.44, -2.41, -2.44, -2.45, -2.42, -2.42, -2.48, -2.44, -2.44, -2.45]
const ONE = [-6, -8, -3, -2, -7, -3, -4, -4, -3, -6, -5, -4, -11, -9, -2, -2, -5, -2, -7, -2, -3, -2, -2, -5, -5, -8, -2, -3, -2, -2, -2, -3, -2, -2, -2, -3, -2, -2, -3, -2, -2, -3, -2, -2, -4, -2, -2, -2, -2, -3, -2, -2, -2, -3, -2, -3, -2, -2, -2, -2]
const line = (list) => list.map((g, i) => [i + 1, g])
window.SCENE = {
  nodes: {
    agent: { at: px(-125, -188), kind: 'person', color: 'blue', label: 'agent' },
    world: { at: px(20, -188), kind: 'matrix', cw: 62, rows: [['A', 'B'], ['C', 'but']], label: 'la grille' },
    scores: { at: px(0, 0), kind: 'matrix', cw: 46, rows: [['', '↑', '↓', '←', '→'], ['A', 0, 0, 0, 0], ['B', 0, 0, 0, 0], ['C', 0, 0, 0, 0]], label: 'les scores' },
    ep: { at: px(0, 0), kind: 'matrix', cw: 62, rows: [HEAD, ['A', '→', -1, '?'], ['B', '↑ mur', -1, '?'], ['B', '↓', -1, '?']], label: 'l\'épisode' },
    pi: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0.4, 4.6], y: [0, 0.4], ticks: { y: [0.1, 0.2, 0.3] }, axes: { y: 'probabilité' }, label: 'la politique dans la case B' },
    dir: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0.4, 4.6], y: [-0.6, 1], ticks: { y: [-0.25, 0.75] }, label: 'le sens : action prise − probabilités' },
    chg: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0.4, 4.6], y: [-0.11, 0.06], ticks: { y: [-0.075, 0.025] }, label: 'ce qu\'on ajoute aux scores de B' },
    learn: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0, 62], y: [-12, -1], ticks: { x: [20, 40, 60], y: [-8, -2] }, axes: { x: 'épisodes', y: 'return' }, label: 'le return, épisode après épisode' },
  },
  metrics: ['Return G', 'Multiplicateur', 'P(↓) en B'],
  steps: [
    { name: 'Régler la politique elle-même', text: 'Jusqu\'ici l\'agent apprenait des valeurs (le tableau Q, puis un réseau avec DQN) et prenait l\'action de plus grande valeur. Le <i>policy gradient</i> saute cet intermédiaire : ce qu\'on règle, c\'est la <b>politique</b>, la règle qui choisit l\'action. Exemple inventé : une grille 2 × 2, départ en A, −1 par déplacement, pousser un mur laisse sur place. La politique tient dans un tableau de <b>scores</b>, un par case et par action, tous à 0 au début.',
      show: ['agent', 'world', 'scores'], cells: { world: { '0,0': 'on', '1,1': 'ok' } },
      metrics: { 'Return G': '–', Multiplicateur: '–', 'P(↓) en B': '?' } },
    { name: 'Des scores aux probabilités', text: 'Les scores d\'une case passent par un <i>softmax</i> : chaque score devient son exponentielle, puis on divise par leur total, ce qui donne quatre parts positives qui font 1. Quatre scores égaux : <b>0,25</b> chacun. L\'agent ne prend pas la plus grande part : il <b>tire au sort</b> selon ces parts. Un score qui monte rend son action plus fréquente, sans jamais interdire les autres.',
      show: ['pi'], chart: { pi: [...bars([0.25, 0.25, 0.25, 0.25], ['grey', 'grey', 'grey', 'grey']), ...names(-0.024), { text: [2.5, 0.36], label: 'scores : 0, 0, 0, 0' }] },
      metrics: { 'P(↓) en B': '0,25' } },
    { name: 'Jouer un épisode entier', text: 'L\'agent joue jusqu\'au but en tirant chaque action au sort, et on note tout. En A il tire → : il arrive en B, <i>reward</i> (récompense) −1. En B il tire ↑ : un mur, il reste en B, −1. En B il tire ↓ : le but, −1. Trois pas, alors que deux suffisaient : le ↑ était perdu.',
      show: ['agent', 'world', 'ep'], cells: { world: { '0,0': 'on', '0,1': 'on', '1,1': 'ok' }, ep: { '1,1': 'on', '2,1': 'on', '3,1': 'on' } },
      metrics: { 'Return G': '?' } },
    { name: 'Le return de chaque pas', text: 'Pour juger une action, on additionne les rewards reçues <b>à partir d\'elle</b> jusqu\'à la fin : c\'est son <i>return</i> G (ici sans <i>discount</i> : γ = 1). Le → de A : −1 − 1 − 1 = <b>−3</b>. Le ↑ : −1 − 1 = <b>−2</b>. Le ↓ : <b>−1</b>. Ce qui s\'est passé avant une action ne compte pas pour elle : elle n\'y est pour rien.',
      show: ['agent', 'world', 'ep'], rows: { ep: [HEAD, ['A', '→', -1, -3], ['B', '↑ mur', -1, -2], ['B', '↓', -1, -1]] }, cells: { world: { '0,0': 'on', '0,1': 'on', '1,1': 'ok' }, ep: { '1,3': 'hot', '2,3': 'hot', '3,3': 'hot' } },
      metrics: { 'Return G': '−3, −2, −1' } },
    { name: 'Le sens : rendre l\'action prise plus probable', text: 'Prenons le dernier pas : en B, l\'agent a tiré ↓. Dans quel sens bouger les quatre scores de B pour que ↓ sorte plus souvent ? Avec un softmax la réponse est courte : <b>1 pour l\'action prise, 0 pour les autres, moins les probabilités</b>. Pour ↓ : 1 − 0,25 = <b>+0,75</b>. Pour les trois autres : 0 − 0,25 = <b>−0,25</b>. Cette liste de quatre nombres, c\'est le gradient de log π des formules.',
      show: ['dir'], chart: { dir: [...bars([-0.25, 0.75, -0.25, -0.25], ['grey', 'blue', 'grey', 'grey'], true), ...names(-0.45, 1)] },
      metrics: { 'Return G': '−1', Multiplicateur: '–' } },
    { name: 'La force : le return', text: 'REINFORCE multiplie ce sens par le return : <b>score ← score + <i>learning rate</i> × G × sens</b>. Un bon return pousse fort vers l\'action prise ; un return négatif pousse à l\'opposé. Ici G = −1 et le learning rate vaut 0,1. Pour ↓ : 0,1 × (−1) × 0,75 = <b>−0,075</b>. Pour les autres : 0,1 × (−1) × (−0,25) = <b>+0,025</b>.',
      show: ['chg'], chart: { chg: [...bars([0.025, -0.075, 0.025, 0.025], ['green', 'red', 'green', 'green'], true), ...names(-0.095, 1)] },
      metrics: { 'Return G': '−1', Multiplicateur: 'G = −1' } },
    { name: 'Tout est négatif : la bonne action baisse', text: 'On fait pareil pour les deux autres pas, et on additionne. Le ↑ (G = −2) retire 0,15 à ↑ et donne 0,05 aux autres. Scores de B après l\'épisode : ↑ −0,125, ↓ −0,025, ← et → +0,075. Après softmax, ↓ tombe de 0,25 à <b>0,243</b>, alors que c\'est le seul chemin vers le but. La cause : ici tous les returns sont négatifs, donc toute action jouée est punie, et celles qu\'on n\'a pas jouées montent.',
      show: ['pi'], chart: { pi: [quarter, ...bars([0.22, 0.243, 0.269, 0.269], ['red', 'red', 'green', 'green']), ...names(-0.024, 1), { text: [2.5, 0.36], label: 'scores : −0,125, −0,025, +0,075, +0,075' }] },
      metrics: { 'Return G': '−3, −2, −1', Multiplicateur: 'G', 'P(↓) en B': ['0,243', 'bad'] } },
    { name: 'La baseline : juger par rapport à la moyenne', text: 'Le remède : retirer à chaque return une <i>baseline</i>, un return « normal ». Prenons la moyenne des trois : −2. Il reste −3 + 2 = <b>−1</b>, −2 + 2 = <b>0</b>, −1 + 2 = <b>+1</b> : pire, pareil ou mieux que la moyenne. En B, ↓ gagne 0,1 × 1 × 0,75 = +0,075 et monte à <b>0,269</b> ; le ↑ compte pour 0. Et ça ne fausse rien : pondéré par les chances de chaque tirage, le sens s\'annule, 0,25 × 0,75 + 0,75 × (−0,25) = 0.',
      show: ['pi'], chart: { pi: [quarter, ...bars([0.244, 0.269, 0.244, 0.244], ['red', 'green', 'red', 'red']), ...names(-0.024, 1), { text: [2.5, 0.36], label: 'G − baseline : −1, 0, +1' }] },
      metrics: { 'Return G': '−3, −2, −1', Multiplicateur: 'G − (−2)', 'P(↓) en B': ['0,269', 'good'] } },
    { name: 'Des centaines d\'épisodes', text: 'Un épisode ne prouve rien ; la moyenne de beaucoup pousse du bon côté. REINFORCE sans baseline, rejoué ici 500 fois : le return moyen (en bleu) part de −7,5 et arrive vers −2,4 au 60ᵉ épisode, pour un idéal de −2 (en vert). Un entraînement seul (en gris) zigzague : −2 au 4ᵉ épisode, −11 au 13ᵉ. C\'est le défaut de la méthode : des returns très dispersés, et des épisodes qui ne servent qu\'une fois.',
      show: ['learn'], chart: { learn: [{ seg: [[0, -2], [62, -2]], dash: true, color: 'green' }, { text: [52, -1.55], label: 'idéal : −2', color: 'green' }, { curve: line(ONE), color: 'grey' }, { text: [15, -10.6], label: 'un entraînement', color: 'grey', anchor: 'start' }, { curve: line(MEAN), color: 'blue' }, { text: [30, -5.2], label: 'moyenne de 500', color: 'blue', anchor: 'start' }] },
      metrics: { 'Return G': ['−7,5 → −2,4', 'good'], Multiplicateur: 'G', 'P(↓) en B': '–' } },
  ],
}
}
