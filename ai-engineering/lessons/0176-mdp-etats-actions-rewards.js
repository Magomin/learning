// The scene of the lesson: the repo's GridWorld, followed from its five objects to the value of a state.
// From the repo's lesson and its code: the 4 × 4 grid, start top-left, goal bottom-right, four actions, a wall leaves the agent in place,
// −1 per step until the goal, the best return −6, the uniform random policy, the return with its discount γ, the horizon 1 / (1 − γ)
// (10 steps for 0,9 and 100 for 0,99) and the Bellman equation.
// Invented here: the blue policy (right while it can, then down) and the one red draw of 10 steps.
// Computed here: −59,4, the mean return of the random policy from the start without a step limit (the Bellman equation iterated with γ = 1;
// the repo says « around −60 to −80 »); the weights 0,9^t and their sum 4,69; 0,9^10 = 0,35 and 0,99^100 = 0,37; the values of the blue policy.
// The world is a grid drawn on a chart, a move an arrow from cell to cell, the agent a person; the weights are bars, the fading of a reward a curve.
// Blue is the agent and the path it chooses, green the goal, red a path drawn at random.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const fr = (v, d = 2) => String(Number(v.toFixed(d))).replace('.', ',').replace('-', '−')
const mid = ([r, c]) => [c + 0.5, 3.5 - r]
const cellArea = ([r, c], color) => ({ area: [[c, 4 - r], [c + 1, 4 - r], [c + 1, 3 - r], [c, 3 - r]], color })
const LINES = [1, 2, 3].flatMap((k) => [{ seg: [[k, 0], [k, 4]], color: 'grey' }, { seg: [[0, k], [4, k]], color: 'grey' }])
const FRAME = [{ seg: [[0, 4], [4, 4]] }, { seg: [[4, 0], [4, 4]] }]
const GOAL = [cellArea([3, 3], 'green'), { text: mid([3, 3]), label: 'but', color: 'green' }]
// an arrow from a cell towards the next, stopped short of both centres
const move = (a, b, color, label) => { const [ax, ay] = mid(a), [bx, by] = mid(b); return { arrow: [[ax + (bx - ax) * 0.2, ay + (by - ay) * 0.2], [ax + (bx - ax) * 0.8, ay + (by - ay) * 0.8]], color, label } }
const path = (cells, color, label) => cells.slice(1).flatMap((cell, n) => { const [ax, ay] = mid(cells[n]), [bx, by] = mid(cell); return [move(cells[n], cell, color), ...(label ? [{ text: ay === by ? [(ax + bx) / 2, ay - 0.27] : [ax + 0.27, (ay + by) / 2 + 0.12], label, color }] : [])] })
const agent = (cell, label) => ({ dot: mid(cell), color: 'blue', label })
const DIRECT = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3]]
const DRAW = [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 1], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]]
const CELLS = [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => [r, c]))
const GAMMA = 0.9, WEIGHTS = DIRECT.slice(1).map((_, t) => GAMMA ** t), RETURN = -WEIGHTS.reduce((a, b) => a + b, 0)
// the value of a cell under the blue policy: −1 per step for the steps left, each weighted by γ
const left = ([r, c]) => 3 - r + 3 - c
const value = (cell) => -Array.from({ length: left(cell) }, (_, t) => GAMMA ** t).reduce((a, b) => a + b, 0)
const fade = (g, to) => Array.from({ length: to + 1 }, (_, t) => [t, g ** t])
window.SCENE = {
  nodes: {
    agent: { at: G(-4.3, 3.3), kind: 'person', label: 'agent' },
    world: { at: G(0.7, 5.2), kind: 'chart', w: 5.2, h: 5.2, x: [0, 4], y: [0, 4], draw: [...LINES, ...FRAME], label: 'le monde : une grille 4 × 4' },
    weights: { at: G(-0.4, 5.2), kind: 'chart', w: 7, h: 4.2, x: [0.4, 6.6], y: [0, 1.15], ticks: { y: [0.5, 1] }, label: 'poids de chaque reward, γ = 0,9' },
    fading: { at: G(-0.4, 5.2), kind: 'chart', w: 7, h: 4.2, x: [0, 112], y: [0, 1.1], ticks: { x: [10, 50, 100], y: [0.5, 1] }, label: 'poids d\'une reward selon son éloignement, en pas' },
  },
  links: [['agent', 'world', true]],
  metrics: ['Pas', 'γ', 'Return'],
  legend: { 'l\'agent et le chemin qu\'il choisit': '#1d5fbf', 'le but': '#2e7d32', 'un chemin tiré au hasard': '#c4242a' },
  steps: [
    { name: 'Pas de corrigé, juste une note', text: 'Jusqu\'ici, on entraînait un modèle avec des exemples et leurs bonnes réponses. En <i>reinforcement learning</i> (apprentissage par renforcement), personne ne donne la bonne réponse : un <b>agent</b> agit dans un monde, et reçoit après chaque geste un seul nombre, la <i>reward</i> (récompense). Exemple du dépôt : une grille 4 × 4. L\'agent part en haut à gauche et doit atteindre la case « but », en bas à droite.',
      show: ['agent', 'world'], badge: { agent: 'un geste, une note' },
      chart: { world: [...GOAL, agent([0, 0])] },
      metrics: { Pas: '–', γ: '–', Return: '–' } },
    { name: 'État : ce qu\'il faut savoir pour décider', text: 'L\'<b>état</b> (<i>state</i>) est tout ce dont l\'agent a besoin pour choisir son geste. Ici : la case où il se trouve, notée ligne, colonne. La grille a donc 16 états, et l\'agent est dans l\'état 0,0. Aux échecs, l\'état serait l\'échiquier entier ; pour un LLM, tout le texte déjà écrit.',
      show: ['agent', 'world'], badge: { agent: 'où suis-je ?' },
      chart: { world: [...GOAL, cellArea([0, 0], 'blue'), ...CELLS.filter(([r, c]) => r + c < 6).map(([r, c]) => ({ text: [c + 0.5, 3.22 - r], label: `${r},${c}`, color: 'grey' })), { dot: [0.5, 3.62], color: 'blue' }] } },
    { name: 'Action et transition', text: 'Dans chaque état, l\'agent choisit une <b>action</b> parmi quatre : haut, bas, gauche, droite. La <b>transition</b> dit où l\'action mène : depuis 0,0, « droite » mène en 0,1 et « bas » en 1,0 ; « haut » et « gauche » butent sur le mur, il reste sur place (flèches grises). La case suivante ne dépend que de la case actuelle et de l\'action, pas du chemin d\'avant : c\'est la propriété de <b>Markov</b>.',
      show: ['agent', 'world'], badge: { agent: '4 actions' },
      chart: { world: [...GOAL, move([0, 0], [0, 1], 'blue', 'droite'), move([0, 0], [1, 0], 'blue', 'bas'),
        { arrow: [[0.5, 3.62], [0.5, 3.93]], color: 'grey' }, { arrow: [[0.38, 3.5], [0.07, 3.5]], color: 'grey' }, agent([0, 0])] } },
    { name: 'Reward : −1 par pas', text: 'Chaque pas rapporte une reward de <b>−1</b>, jusqu\'à la case but, où l\'<i>episode</i> (une partie, du départ à l\'arrivée) s\'arrête. Le seul moyen de perdre peu est donc d\'arriver vite. Trois pas à droite, trois pas en bas : 6 pas, total <b>−6</b>. Aucun chemin ne fait mieux.',
      show: ['agent', 'world'], badge: { agent: '−1 par pas' },
      chart: { world: [...GOAL, ...path(DIRECT, 'blue', '−1'), agent([0, 0])] },
      metrics: { Pas: '6', Return: ['−6', 'good'] } },
    { name: 'Policy : la règle de conduite', text: 'Une <b>policy</b> (politique) dit, pour chaque état, quelle action prendre, ou avec quelles probabilités. En bleu, « à droite tant qu\'on peut, puis en bas » : −6. En rouge, un tirage de la policy au hasard, 25 % par action : 10 pas, donc −10. Et c\'est un tirage chanceux : en moyenne, le hasard met 59,4 pas (calculé ici). Apprendre, c\'est passer de la rouge à la bleue.',
      show: ['agent', 'world'], badge: { agent: 'choisi −6 · hasard −10' },
      chart: { world: [...GOAL, ...path(DIRECT, 'blue'), ...path(DRAW, 'red'), agent([0, 0])] },
      metrics: { Pas: '10', Return: ['−10', 'bad'] } },
    { name: 'Return : le total, avec remise', text: 'Le <b>return</b> est le total des rewards à venir. On y compte moins ce qui arrive tard : la reward du pas suivant est multipliée par γ (gamma, le <i>discount</i>, un nombre entre 0 et 1), celle d\'après par γ × γ, et ainsi de suite. Avec γ = 0,9, les poids des 6 pas du chemin bleu sont 1, 0,9, 0,81… Son return vaut −(1 + 0,9 + 0,81 + 0,73 + 0,66 + 0,59) = <b>−4,69</b>.',
      show: ['weights'],
      chart: { weights: WEIGHTS.flatMap((w, t) => [{ bar: [t + 1, w], color: 'blue', label: fr(w) }, { text: [t + 1, -0.09], label: `pas ${t + 1}` }]) },
      metrics: { Pas: '6', γ: '0,9', Return: fr(RETURN) } },
    { name: 'γ règle jusqu\'où l\'agent regarde', text: 'Après t pas, le poids vaut γ multiplié t fois par lui-même. Avec γ = 0,9 il tombe à 0,35 au bout de 10 pas ; avec γ = 0,99, il faut 100 pas pour tomber à 0,37. Règle du dépôt : l\'agent regarde à environ <b>1 / (1 − γ)</b> pas devant lui, 10 pour 0,9 et 100 pour 0,99. Avec un γ trop bas, il ne voit que le gain immédiat.',
      show: ['fading'],
      chart: { fading: [{ curve: fade(0.9, 112) }, { curve: fade(0.99, 112), dash: true },
        { dot: [10, 0.9 ** 10], label: 'γ = 0,9 : 10 pas' }, { dot: [100, 0.99 ** 100] }, { text: [101, 0.2], label: 'γ = 0,99 : 100 pas', anchor: 'end' }] },
      metrics: { Pas: '–', γ: '0,9 ou 0,99', Return: '–' } },
    { name: 'Valeur d\'un état : l\'équation de Bellman', text: 'La <b>valeur</b> d\'un état est le return attendu en partant de là et en suivant la policy (ici la bleue, γ = 0,9). Juste au-dessus du but : −1. Une case plus haut : −1 + 0,9 × (−1) = <b>−1,9</b>. Encore une : −1 + 0,9 × (−1,9) = <b>−2,71</b>. C\'est l\'équation de <b>Bellman</b> : valeur = reward du pas + γ × valeur de la case d\'arrivée. Au départ, on retrouve −4,69.',
      show: ['agent', 'world'], badge: { agent: 'départ : −4,69' },
      chart: { world: [...GOAL, ...CELLS.filter((cell) => left(cell)).map((cell) => ({ text: mid(cell), label: fr(value(cell)), color: cell[1] === 3 ? 'blue' : undefined }))] },
      metrics: { Pas: '6', γ: '0,9', Return: fr(RETURN) } },
  ],
}
}
