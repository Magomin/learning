// The scene of the lesson: two agents that learn in the same world, followed on one small game.
// From the repo's lesson: the Markov game (a joint action, a shared reward when the agents cooperate), non-stationarity, independent Q-learning,
// the joint Q-table and its |A|² = 16 cells for two agents of four actions, « policy chasing », CTDE (a centralized critic, decentralized actors), self-play and league play.
// Invented here: the game (two robots carry a plank ; both by the bridge +10, both by the detour +4, one each way −20), played in one move,
// the learning rate 0.5, the start at Q = 0 and the order of the moves. The repo's own example is a grid its code trains for 1500 episodes: not run here.
// Computed here with Q ← Q + 0.5 × (reward − Q):
//   move 1 (bridge, detour) −20 → Q1(bridge) = −10, Q2(detour) = −10 ; move 2 (detour, bridge) −20 → all four at −10
//   move 3 (detour, detour) +4 → Q(detour) = −3, then 0.5, 2.25, 3.125 … towards 4 ; the bridge alone from there: −10 → −15 ; both on the bridge once: −10 → 0, still under the detour
//   joint table after one try of each pair: 5, −10, −10, 2 ; cells of a joint table of four actions: 16, 64, 256, 1024 for 2 to 5 agents, 1 048 576 for 10.
// The picture: each agent is a person, the game and every Q-table a matrix (its first row and column are its headers), the two values of one action bars,
// the team's reward a curve, the size of the joint table bars. Blue = agent 1, yellow = agent 2 ; red = the plank falls (−20) ; green = the best the team can get.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const pair = (a, b, c, d) => [['', '2 : pont', '2 : détour'], ['1 : pont', a, b], ['1 : détour', c, d]]
const own = (pont, detour) => [['pont', pont], ['détour', detour]]
const REWARDS = [-20, -20, 4, 4, 4, 4, 4, 4]
const both = ['a1', 'a2', 'q1', 'q2']
window.SCENE = {
  nodes: {
    game: { at: px(0, -120), kind: 'matrix', cw: 86, rows: pair(10, -20, -20, 4), label: 'reward commune' },
    a1: { at: px(-95, 45), kind: 'person', size: 1.5, color: 'blue', label: 'agent 1' },
    a2: { at: px(95, 45), kind: 'person', size: 1.5, color: 'yellow', label: 'agent 2' },
    two: { at: px(0, 40), kind: 'chart', w: 8, h: 5.6, x: [0, 3], y: [-25, 15], ticks: { y: [-20, 10] }, label: 'agent 1 joue « pont »' },
    q1: { at: px(-95, -120), kind: 'matrix', cw: 62, rows: own(0, 0), label: 'Q de l\'agent 1' },
    q2: { at: px(95, -120), kind: 'matrix', cw: 62, rows: own(0, 0), label: 'Q de l\'agent 2' },
    team: { at: px(0, 40), kind: 'chart', w: 8, h: 5.6, x: [0, 9], y: [-25, 15], ticks: { x: [1, 2, 3, 4, 5, 6, 7, 8], y: [-20, 4, 10] }, axes: { x: 'coup' }, label: 'reward de l\'équipe' },
    joint: { at: px(0, -120), kind: 'matrix', cw: 86, rows: pair(5, -10, -10, 2), label: 'Q jointe' },
    size: { at: px(0, 40), kind: 'chart', w: 8, h: 5.6, x: [0, 6], y: [0, 1250], axes: { x: 'agents' }, label: 'cases de la table jointe' },
    me: { at: px(-95, -95), kind: 'person', size: 1.5, color: 'blue', label: 'l\'agent' },
    copy: { at: px(95, -95), kind: 'person', size: 1.5, color: 'grey', label: 'sa copie d\'hier' },
    league: { at: px(-40, 45), kind: 'crowd', label: 'league : anciennes versions' },
  },
  links: [['joint', 'a1'], ['joint', 'a2'], ['me', 'copy', 'both'], ['league', 'copy']],
  metrics: ['Coup', 'Joué (1, 2)', 'Reward'],
  steps: [
    { name: 'Deux agents, une seule reward', text: 'Jusqu\'ici un agent était seul face à son monde : un état, une action, une <i>reward</i> (la récompense). Ici deux robots portent une planche, exemple inventé. Chacun choisit seul, au même instant : le <b>pont</b> ou le <b>détour</b>. La reward dépend de la <b>paire</b> d\'actions (l\'<i>action jointe</i>) et elle est la même pour les deux : +10 si les deux prennent le pont, +4 pour le détour, −20 si chacun part de son côté et que la planche tombe. C\'est un <i>Markov game</i>, un MDP à plusieurs.',
      show: ['game', 'a1', 'a2'], cells: { game: { '1,1': 'ok', '1,2': 'hot', '2,1': 'hot' } },
      metrics: { Coup: '–', 'Joué (1, 2)': '–', Reward: '–' } },
    { name: 'La même action, deux valeurs', text: 'Mets-toi à la place de l\'agent 1. Que vaut « pont » ? <b>+10</b> si l\'autre prend le pont, <b>−20</b> s\'il prend le détour. Même état, même action, deux réponses. Or l\'autre apprend, donc il change : le monde de l\'agent 1 bouge sous ses pieds. On dit qu\'il est <b>non stationnaire</b>. La garantie du Q-learning (finir par trouver les bonnes valeurs) supposait un monde qui répond toujours pareil : elle tombe.',
      show: ['two'], chart: { two: [{ bar: [1, 10], color: 'green', label: '+10' }, { bar: [2, -20], color: 'red' }, { text: [2, -22.5], label: '−20', color: 'red' }, { text: [1, -3], label: 'si 2 : pont' }, { text: [2, 2.5], label: 'si 2 : détour' }] } },
    { name: 'Independent Q : chacun sa table', text: 'Le plus simple : chaque agent fait son Q-learning dans son coin et traite l\'autre comme un morceau du décor. Une table par agent, une valeur par action, 0 au départ. Le jeu se joue en un coup, donc la règle est courte : <b>Q ← Q + 0,5 × (reward − Q)</b>, avec un <i>learning rate</i> de 0,5. Coup 1 : l\'agent 1 tente le pont, l\'agent 2 le détour. La planche tombe : −20. Chacun note son action : 0 + 0,5 × (−20 − 0) = <b>−10</b>.',
      show: both, rows: { q1: own(-10, 0), q2: own(0, -10) }, cells: { q1: { '0,*': 'hot' }, q2: { '1,*': 'hot' } }, badge: { a1: 'pont', a2: 'détour' },
      metrics: { Coup: '1', 'Joué (1, 2)': 'pont, détour', Reward: ['−20', 'bad'] } },
    { name: 'Ils se croisent', text: 'Coup 2 : chacun prend l\'action qui a la meilleure valeur dans sa table. L\'agent 1 lit −10 pour le pont et 0 pour le détour : il passe au <b>détour</b>. L\'agent 2 fait le raisonnement inverse et passe au <b>pont</b>. La planche retombe : −20, et tout vaut −10. Chacun a répondu à ce que l\'autre faisait au coup d\'avant, mais l\'autre a changé en même temps. C\'est le <i>policy chasing</i> : deux agents qui se poursuivent.',
      show: both, rows: { q1: own(-10, -10), q2: own(-10, -10) }, cells: { q1: { '1,*': 'hot' }, q2: { '0,*': 'hot' } }, badge: { a1: 'détour', a2: 'pont' },
      metrics: { Coup: '2', 'Joué (1, 2)': 'détour, pont', Reward: ['−20', 'bad'] } },
    { name: 'Coincés sur le détour', text: 'Coup 3 : égalité partout, ils tirent au sort et tombent tous deux sur le détour. +4 : Q(détour) = −10 + 0,5 × (4 + 10) = <b>−3</b>, puis 0,5, puis 2,25… vers 4. Le pont, lui, reste à −10 : plus personne ne le choisit. Et si l\'agent 1 l\'essaie seul, la planche tombe et sa note descend à −15. L\'équipe touche 4 à chaque coup alors que 10 existe : aucun des deux ne peut sortir de là <b>tout seul</b>.',
      show: ['team'], chart: { team: [{ seg: [[0, 10], [9, 10]], dash: true, color: 'green' }, { text: [6.5, 11.5], label: 'possible : +10', color: 'green' }, { curve: REWARDS.map((r, n) => [n + 1, r]), color: 'ink' },
        ...REWARDS.map((r, n) => ({ dot: [n + 1, r], color: r < 0 ? 'red' : 'ink', r: 5 })), { text: [2.6, -17], label: 'la planche tombe', color: 'red', anchor: 'start' }, { text: [6, 6.6], label: 'bloqués à +4' }] },
      metrics: { Coup: '3 à 8', 'Joué (1, 2)': 'détour, détour', Reward: '+4' } },
    { name: 'Une seule table pour la paire', text: 'Le remède évident : un seul apprenant qui voit tout et tient une table <b>jointe</b>, une case par paire d\'actions. Même règle, même learning rate. Après un essai de chaque paire : 0,5 × 10 = <b>5</b>, 0,5 × (−20) = −10 deux fois, 0,5 × 4 = 2. « Pont avec pont » et « pont avec détour » sont deux cases distinctes : plus de confusion. La meilleure case dit aux deux quoi faire : le pont, ensemble.',
      show: ['joint'], cells: { joint: { '1,1': 'ok', '1,2': 'hot', '2,1': 'hot' } }, badge: { joint: 'meilleure case : 5' },
      metrics: { Coup: '4 essais', 'Joué (1, 2)': 'pont, pont', Reward: ['+10', 'good'] } },
    { name: 'Le prix : la table explose', text: 'Cette table a autant de cases que de paires possibles. Avec 4 actions par agent, comme dans la grille du dépôt : 4 × 4 = <b>16</b> cases à deux, 64 à trois, 256 à quatre, 1 024 à cinq. À dix agents : 4¹⁰ = 1 048 576. Chaque agent de plus multiplie tout par 4. Et il faudrait un chef qui voit tout et commande chacun à chaque instant, ce qu\'un robot sur le terrain n\'a pas.',
      show: ['size'], chart: { size: [{ bar: [1, 16], label: '16' }, { bar: [2, 64], label: '64' }, { bar: [3, 256], label: '256' }, { bar: [4, 1024], color: 'red', label: '1 024' },
        ...[2, 3, 4, 5].map((n, k) => ({ text: [k + 1, -70], label: String(n) }))] },
      metrics: { Coup: '–', 'Joué (1, 2)': '–', Reward: '–' } },
    { name: 'CTDE : s\'entraîner ensemble, agir seul', text: 'Le compromis qui domine : <i>centralized training, decentralized execution</i>. Pendant l\'entraînement, un <b>critique</b> (le juge de l\'actor-critic) voit l\'état entier et les actions de tous, comme la table jointe : il dit à chaque agent ce que valait <b>la paire</b>. Chaque agent garde sa propre politique, qui ne lit que ce que lui observe. Une fois déployé, le critique disparaît : chacun joue « pont » sans rien demander. MAPPO, c\'est PPO avec ce critique partagé.',
      show: ['joint', 'a1', 'a2'], cells: { joint: { '1,1': 'ok' } }, badge: { joint: 'critique, à l\'entraînement', a1: 'pont', a2: 'pont' }, lit: ['joint>a1', 'joint>a2'],
      metrics: { Coup: 'déployé', 'Joué (1, 2)': 'pont, pont', Reward: ['+10', 'good'] } },
    { name: 'Adversaires : self-play et league', text: 'Quand les agents s\'affrontent (ce que l\'un gagne, l\'autre le perd), la recette change : le <i>self-play</i>. L\'agent joue contre une copie de lui-même prise un peu plus tôt, toujours à son niveau : c\'est la recette d\'AlphaZero. Son piège : des stratégies qui tournent en rond comme pierre-feuille-ciseaux. La <i>league</i> y répond : on garde une population d\'anciennes versions et on tire l\'adversaire dedans, comme AlphaStar.',
      show: ['me', 'copy', 'league'], link: { 'me>copy': 'joue contre' },
      metrics: { Coup: '–', 'Joué (1, 2)': '–', Reward: '–' } },
  ],
}
}
