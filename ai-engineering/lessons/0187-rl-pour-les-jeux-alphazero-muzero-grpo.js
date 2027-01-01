// The scene of the lesson: one loop (play against yourself, search, learn from the search) seen in AlphaZero, MuZero and GRPO.
// From the repo's lesson: the loop, the network f(s) → (p, v), the PUCT score Q + c · p · √N ÷ (1 + N of the move), the visit counts of the search
// as the target of the policy, the loss (v − z)² − π · log p, MuZero's three learnt functions h, g, f, GRPO's group-relative advantage
// (reward − mean of the group) ÷ standard deviation of the group (its code divides by G, not G − 1), no critic and no search, a verifier that answers 1 or 0.
// Invented here and computed with my own lines (the repo's code was read, not run): the position and its three moves A, B, C, the prior 0.6 / 0.3 / 0.1,
// v = 0.2, c = 1, the 16 simulations (N = 11, 4, 1 ; Q = 0.10, 0.30, −0.20), the 100 visits 20 / 70 / 10, the won game z = +1, the latent numbers,
// the question 17 × 3 and its four answers (the repo's code draws groups of 8).
//   PUCT with √16 = 4: A 0.10 + 0.6 × 4 ÷ 12 = 0.30 ; B 0.30 + 0.3 × 4 ÷ 5 = 0.54 ; C −0.20 + 0.1 × 4 ÷ 2 = 0.00.
//   value error (0.2 − 1)² = 0.64.
//   rewards 1, 0, 0, 0: mean 0.25 ; squared gaps 0.5625 + 3 × 0.0625 = 0.75, ÷ 4 = 0.1875, root 0.433 ; advantages 0.75 ÷ 0.433 = 1.73 and −0.25 ÷ 0.433 = −0.58.
// The picture: the game is a board (a matrix), the players are persons, the network a neuron, a prior and the visits are bars, the PUCT scores a table,
// a latent state a row of numbers, the answers of the LLM tokens, the verifier a server, the advantages bars.
// Grey = what the network said before searching ; blue = what the step points at (the move chosen, what differs from AlphaZero) ; green = right, or what the search found ; red = wrong.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color = 'ink') => ({ text: [x, y], label, color })
const BOARD = [['A', 'O', ''], ['C', 'X', ''], ['B', '', '']]
const PRIOR = [0.6, 0.3, 0.1], VISITS = [0.2, 0.7, 0.1], MOVES = ['A', 'B', 'C']
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const names = (y) => MOVES.map((m, k) => say(k + 1, y, m))
const answer = (text, c) => ({ at: P(c, 2.7), kind: 'token', text })
window.SCENE = {
  nodes: {
    agent: { at: P(-1.6, 3.4), kind: 'person', size: 1.6, color: 'blue', label: 'l\'agent' },
    copy: { at: P(1.6, 3.4), kind: 'person', size: 1.6, label: 'sa copie' },
    board: { at: P(0, 2.2), kind: 'matrix', cw: 40, rows: BOARD, label: 'la position' },
    net: { at: P(-1.2, 1.6), kind: 'neuron', size: 1.3, label: 'réseau' },
    value: { at: P(1.1, 1.4), kind: 'token', text: 'v = +0,2' },
    prior: { at: P(0.3, 6.6), kind: 'chart', w: 5, h: 2.8, x: [0.4, 3.6], y: [0, 0.85], label: 'prior p' },
    puct: { at: P(0, 4), kind: 'matrix', cw: 58, rows: [['coup', 'p', 'N', 'Q', 'score'], ['A', '0,6', 11, '0,10', '0,30'], ['B', '0,3', 4, '0,30', '0,54'], ['C', '0,1', 1, '−0,20', '0,00']], label: 'score = Q + p × √16 ÷ (1 + N)' },
    both: { at: P(0, 6), kind: 'chart', w: 7, h: 4.4, x: [0.4, 3.6], y: [0, 0.85], axes: { y: 'part' }, label: 'avant et après la recherche' },
    end: { at: P(0, 6), kind: 'chart', w: 7, h: 4.4, x: [0, 4], y: [-1.15, 1.3], ticks: { y: [-1, 1] }, axes: { y: 'résultat' }, label: 'ce coup-là, puis la fin' },
    obs: { at: P(-1.5, 2.6), kind: 'matrix', cw: 40, rows: BOARD, label: 'ce qu\'on voit' },
    lat: { at: P(1.3, 2.2), kind: 'matrix', cw: 52, rows: [[0.3, -1.2, 0.8]], label: 'état latent' },
    lat2: { at: P(1.3, 5.8), kind: 'matrix', cw: 52, rows: [[0.5, -0.9, 1.1]], label: 'latent suivant' },
    out: { at: P(-1.5, 5.6), kind: 'token', text: 'p et v' },
    ask: { at: P(0, 0.8), kind: 'token', text: 'Combien font 17 × 3 ?' },
    a1: answer('51', -1.5), a2: answer('41', -0.5), a3: answer('54', 0.5), a4: answer('21', 1.5),
    check: { at: P(0, 5.2), kind: 'server', color: 'yellow', label: 'vérificateur' },
    adv: { at: P(0, 6), kind: 'chart', w: 7, h: 4.4, x: [0.4, 4.6], y: [-1.1, 2.3], ticks: { y: [-1, 1, 2] }, axes: { y: 'avantage' }, label: 'reward comparée au groupe' },
    table: { at: P(0, 5), kind: 'matrix', cw: 88, rows: [['', 'AlphaZero', 'MuZero', 'GRPO'], ['coup', 'une pièce', 'une pièce', 'un token'], ['règles', 'connues', 'apprises', 'aucune'], ['recherche', 'MCTS', 'MCTS', 'aucune'], ['signal', 'victoire', 'victoire', 'vérifié']], label: 'la même boucle, trois terrains' },
  },
  links: [['agent', 'board', 'both'], ['copy', 'board', 'both'], ['net', 'prior'], ['net', 'value'], ['obs', 'lat', false, 'h'], ['lat', 'lat2', false, 'g'], ['lat', 'out', false, 'f']],
  metrics: ['Méthode', 'Recherche', 'Signal'],
  steps: [
    { name: 'Un jeu, et soi-même comme adversaire', text: 'Un jeu donne au <i>reinforcement learning</i> tout ce qu\'il veut : des règles exactes (le jeu est son propre simulateur), une reward nette à la fin (+1 gagné, 0 nul, −1 perdu) et autant de parties qu\'on veut. L\'agent joue contre une copie de lui-même : le <i>self-play</i>. La recette tient en trois gestes, répétés : <b>jouer contre soi, chercher avant chaque coup, apprendre de ce que la recherche a trouvé</b>. Ici une position inventée, où X doit choisir entre les cases A, B et C.',
      show: ['agent', 'copy', 'board'], cells: { board: { '0,0': 'on', '1,0': 'on', '2,0': 'on' } },
      metrics: { 'Méthode': 'self-play', Recherche: '–', Signal: '+1 / 0 / −1' } },
    { name: 'Le réseau : une intuition et un pronostic', text: 'AlphaZero (2017) a un seul réseau. Il regarde la position et rend deux choses. Le <i>prior</i> p (l\'a priori) : une part pour chaque coup légal, son intuition de où chercher. Ici A 0,6, B 0,3, C 0,1. Et la valeur v, son pronostic de la fin de partie entre −1 et +1 : ici <b>+0,2</b>, plutôt gagnant. Au début ces chiffres ne valent rien : personne ne lui a montré une partie.',
      show: ['net', 'value', 'prior'], chart: { prior: [...PRIOR.map((v, k) => ({ bar: [k + 1, v], label: fr(v) })), ...names(-0.1)] },
      metrics: { 'Méthode': 'AlphaZero', Recherche: 'pas encore', Signal: '–' } },
    { name: 'Chercher : quel coup essayer ensuite', text: 'Avant de jouer, l\'agent essaie des suites de coups dans sa tête, une à une : c\'est <i>MCTS</i> (<i>Monte Carlo Tree Search</i>). Pour chaque coup il tient N, le nombre d\'essais, et Q, le résultat moyen de ces essais. Il essaie ensuite le coup au plus grand <b>score = Q + p × √(total des essais) ÷ (1 + N du coup)</b>. Après 16 essais, √16 = 4. A : 0,10 + 0,6 × 4 ÷ 12 = 0,30. B : 0,30 + 0,3 × 4 ÷ 5 = <b>0,54</b>. C : 0,00. Le 17ᵉ essai va à B : bon résultat moyen, et encore peu essayé.',
      show: ['puct'], cells: { puct: { '2,*': 'on' } },
      metrics: { 'Méthode': 'AlphaZero', Recherche: '16 essais', Signal: '–' } },
    { name: 'La recherche corrige l\'intuition', text: 'Après 100 essais, on compte où ils sont allés : A 20, B 70, C 10. Ces parts, 0,2 / 0,7 / 0,1, sont une politique <b>meilleure</b> que le prior, qui misait sur A : la recherche a regardé plus loin que l\'intuition. L\'agent joue B. Et ces parts deviennent la <b>cible</b> du réseau : il est entraîné pour que son prior, la prochaine fois, ressemble à ce que la recherche a trouvé.',
      show: ['both'], chart: { both: [...PRIOR.map((v, k) => ({ bar: [k + 0.82, v], width: 0.3, label: fr(v) })), ...VISITS.map((v, k) => ({ bar: [k + 1.18, v], width: 0.3, color: 'green', label: fr(v) })), ...names(-0.06), say(3.05, 0.62, 'gris : le prior', 'grey'), say(3.05, 0.54, 'vert : les essais', 'green')] },
      metrics: { 'Méthode': 'AlphaZero', Recherche: '100 essais', Signal: 'cible : 0,2 / 0,7 / 0,1' } },
    { name: 'La fin de partie corrige le pronostic', text: 'La partie se termine : X a gagné, donc z = <b>+1</b>. Pour chaque position de la partie, la valeur v est tirée vers z. Ici le réseau avait dit 0,2 : son erreur est (0,2 − 1)² = <b>0,64</b>. Deux cibles en tout, donc : le prior vers les parts de la recherche, la valeur vers le résultat. Aucune partie humaine, aucune règle de stratégie écrite à la main.',
      show: ['end'], chart: { end: [{ seg: [[0, 1], [4, 1]], dash: true, color: 'green' }, say(3, 1.13, 'z = +1 : gagné', 'green'), { arrow: [[1.5, 0.2], [1.5, 0.97]], color: 'red' }, say(2.6, 0.78, 'erreur² = 0,64', 'red'), { dot: [1.5, 0.2], color: 'grey', label: 'v = 0,2' }] },
      metrics: { 'Méthode': 'AlphaZero', Recherche: 'MCTS', Signal: ['z = +1', 'good'] } },
    { name: 'MuZero : les règles aussi s\'apprennent', text: 'AlphaZero a besoin des règles pour essayer des coups dans sa tête. MuZero (2019) s\'en passe : il apprend trois fonctions. <b>h</b> résume ce qu\'on voit en un <b>état latent</b>, quelques nombres (inventés ici). <b>g</b> prend cet état et un coup, et prédit l\'état latent suivant et la reward. <b>f</b> rend p et v, comme avant. La recherche se fait alors dans ces nombres, sans jamais demander au vrai jeu. Même boucle, et elle marche aussi sur les jeux Atari, dont on n\'a pas les règles.',
      show: ['obs', 'lat', 'lat2', 'out'], cells: { lat: { '0,*': 'on' } }, badge: { lat2: 'après le coup B' },
      metrics: { 'Méthode': 'MuZero', Recherche: 'MCTS, en latent', Signal: 'victoire' } },
    { name: 'GRPO : le jeu devient une question', text: 'DeepSeek-R1 (2025) reprend la boucle pour faire raisonner un <i>LLM</i>. La partie : répondre à une question. Un coup : un token. Gagner : un <b>vérificateur</b>, un simple programme, compare la réponse finale au bon résultat et rend 1 ou 0. Pas de MCTS : pour une question, le modèle écrit un <b>groupe</b> de réponses, ici 4. Une seule est juste : rewards 1, 0, 0, 0.',
      show: ['ask', 'a1', 'a2', 'a3', 'a4', 'check'], state: { a1: 'ok', a2: 'hot', a3: 'hot', a4: 'hot' }, badge: { a1: '1', a2: '0', a3: '0', a4: '0' },
      metrics: { 'Méthode': 'GRPO', Recherche: 'aucune', Signal: '1 ou 0' } },
    { name: 'L\'avantage, mesuré dans le groupe', text: 'Rappel : un <i>policy gradient</i> rend une réponse plus probable si elle a fait mieux qu\'attendu, et PPO apprenait un second réseau, le <i>critic</i>, pour dire ce « attendu ». GRPO prend à la place la <b>moyenne du groupe</b> : 0,25. Puis il divise par l\'écart-type du groupe, la taille habituelle d\'un écart à la moyenne : 0,433. La bonne réponse : (1 − 0,25) ÷ 0,433 = <b>+1,73</b>. Les trois autres : (0 − 0,25) ÷ 0,433 = <b>−0,58</b>. Plus de critic à entraîner.',
      show: ['adv'], chart: { adv: [{ bar: [1, 1.73], color: 'green', label: '+1,73' }, ...[2, 3, 4].map((x) => ({ bar: [x, -0.58], color: 'red', label: '−0,58' })), say(1, -0.25, '51'), say(2, -0.95, '41'), say(3, -0.95, '54'), say(4, -0.95, '21'), say(3.3, 1.7, 'moyenne 0,25 · écart-type 0,433')] },
      metrics: { 'Méthode': 'GRPO', Recherche: 'aucune', Signal: ['+1,73 / −0,58', 'good'] } },
    { name: 'Une boucle, trois terrains', text: 'Les trois jouent, améliorent leur politique, puis l\'apprennent. Ce qui change : d\'où viennent les règles, s\'il y a une recherche, et qui dit « gagné ». Go et échecs gardent MCTS. Le raisonnement d\'un LLM s\'en passe pour l\'instant, et tout y repose sur le vérificateur : s\'il laisse passer une réponse fausse, le modèle apprend à la produire.',
      show: ['table'], cells: { table: { '2,2': 'on', '1,3': 'on', '2,3': 'on', '3,3': 'on', '4,3': 'on' } },
      metrics: { 'Méthode': 'les trois', Recherche: 'MCTS ou aucune', Signal: 'victoire ou vérifié' } },
  ],
}
}
