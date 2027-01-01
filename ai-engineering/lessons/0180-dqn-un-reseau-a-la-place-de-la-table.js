// The scene of the lesson: a network takes the place of the Q-table, its target runs away, and the two fixes of DQN hold it.
// From the repo's lesson: the 4 × 4 GridWorld (16 states one-hot, 4 actions, −1 per step), an Atari frame of 210 × 160 × 3 = 100 800 numbers,
// about 10^43 chess states, the loss (r + γ × max Q(s', ·; frozen copy) − Q(s, a))², target = r alone at a terminal state, the replay buffer
// (about 10^6 transitions for Atari) and the target network (copied every 10 000 steps for Atari), Double DQN (the online network picks, the copy evaluates).
// From its code: 32 hidden units, batches of 32, a buffer of 2 000, a copy every 200 steps.
// Invented here: γ = 0.9, every Q value in the tables and the columns, the toy of steps 4, 5 and 7 (a network of one weight w, Q(s) = w × 1, Q(s') = w × 2,
// every reward 0 so every true value is 0, learning rate 0.1, w = 1 to start, a copy every 5 updates), the five transitions listed in the buffer.
// Computed here from them: 64, −1.9, 1.1, 1.21, −2.44, and the three series of the toy (the loops below are the whole computation):
// alone, w × 1.08 per update (2.16 after 10, target 3.89); frozen, the target 1.8 then 2.39; with the end transition in the batch, targets 1.8, 0.92, 0.47 and w → 0.
// The picture: the table and the network's outputs as numbers between brackets, the network as neurons, the toy as curves (Q and its target),
// the buffer as a database and its list, the agent as a person.
// Blue = what the network says (the Q being corrected), green = the target, red = what runs away.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const col = (values) => ['↑', '↓', '←', '→'].map((a, i) => [a, values[i]])
const QS = [-3.4, -3.2, -3.7, -3], QN = [-2.5, -1, -2.8, -1.6], ONLINE = [-2.2, -1.9, -2.6, -1.4]
// The toy. alone: the target is computed with the weight being updated. frozen: with a copy refreshed every 5 updates.
// mixed: frozen, and each batch also holds the transition s' → end, whose target is its reward alone, 0.
const run = (steps, every, mixed) => {
  const q = [], target = []
  for (let n = 0, w = 1, copy = 1; n <= steps; n++) {
    if (every ? n % every === 0 : true) copy = w
    if (n && every && n % every === 0) target.push([n, target[target.length - 1][1]])
    q.push([n, w]); target.push([n, 1.8 * copy])
    w += mixed ? 0.1 * ((1.8 * copy - w) * 1 + (0 - 2 * w) * 2) / 2 : 0.1 * (1.8 * copy - w)
  }
  return { q, target }
}
const ALONE = run(10, 0), FROZEN = run(10, 5), MIXED = run(15, 5, true)
const LIST = [['case 1, →, −1, case 2'], ['case 2, ↓, −1, case 6'], ['case 6, ←, −1, case 5'], ['…'], ['case 15, →, −1, fin']]
const NET = ['etat', 'h1', 'h2', 'h3', 'qs'], TOY = ['tx', 'nw', 'tq', 'toy'], LOOP = ['agent', 'buf', 'online', 'copie']
window.SCENE = {
  nodes: {
    table: { at: px(0, 200), kind: 'matrix', cw: 50, rows: [['', '↑', '↓', '←', '→'], ['case 1', -5.2, -4.7, -5.2, -4.7], ['case 2', -4.7, -4.1, -5.2, -4.1], ['…', '…', '…', '…', '…'], ['case 15', -1.9, -1.9, -2.7, -1]], label: 'table Q' },
    etat: { at: px(-125, 200), kind: 'matrix', cw: 42, rows: [[0], [1], [0], ['…']], label: 'état s' },
    h1: { at: px(0, 88), kind: 'neuron', size: 0.9 },
    h2: { at: px(0, 150), kind: 'neuron', size: 0.9 },
    h3: { at: px(0, 212), kind: 'neuron', size: 0.9, label: 'réseau' },
    qs: { at: px(125, 200), kind: 'matrix', cw: 42, rows: col(QS), label: 'Q(s, ·)' },
    a: { at: px(-85, 200), kind: 'matrix', cw: 46, rows: col(QS), label: 'Q(s, ·)' },
    b: { at: px(85, 200), kind: 'matrix', cw: 46, rows: col(QN), label: 'Q(s′, ·)' },
    tx: { at: px(-115, -8), kind: 'token', text: 'x' },
    nw: { at: px(0, -2), kind: 'neuron', size: 0.8 },
    tq: { at: px(115, -8), kind: 'token', text: 'Q = w × x' },
    toy: { at: px(0, 266), kind: 'chart', w: 8, h: 5, x: [0, 10], y: [0, 4.2], ticks: { x: [5, 10], y: [1, 2, 3, 4] }, axes: { x: 'mises à jour', y: 'valeur' } },
    fin: { at: px(0, 266), kind: 'chart', w: 8, h: 5, x: [0, 15], y: [0, 2.1], ticks: { x: [5, 10, 15], y: [1, 2] }, axes: { y: 'valeur' } },
    stock: { at: px(0, 20), kind: 'database', color: 'blue', label: 'replay buffer' },
    liste: { at: px(0, 285), kind: 'matrix', cw: 210, rows: LIST, label: 'transitions gardées' },
    agent: { at: px(-130, 40), kind: 'person', size: 1.7 },
    buf: { at: px(0, 245), kind: 'database', color: 'blue', label: 'replay buffer' },
    online: { at: px(130, 40), kind: 'neuron' },
    copie: { at: px(130, 265), kind: 'neuron', color: 'green', label: 'copie gelée' },
    c: { at: px(-85, 200), kind: 'matrix', cw: 46, rows: col(ONLINE), label: 'réseau' },
    d: { at: px(85, 200), kind: 'matrix', cw: 46, rows: col(QN), label: 'copie gelée' },
  },
  links: [['etat', 'h1'], ['etat', 'h2'], ['etat', 'h3'], ['h1', 'qs'], ['h2', 'qs'], ['h3', 'qs'], ['tx', 'nw'], ['nw', 'tq'],
    ['online', 'agent', false, 'action'], ['agent', 'buf', false, 'transition'], ['buf', 'online', false, 'batch'], ['online', 'copie', false, 'copie']],
  metrics: ['Q du réseau', 'Cible', 'Écart'],
  legend: { 'ce que dit le réseau': '#1d5fbf', 'la cible': '#2e7d32', 'ce qui dérape': '#c4242a' },
  steps: [
    { name: 'La table ne tient plus', text: 'Q-learning range une valeur par état et par action. Sur une grille de 4 × 4 cases avec 4 actions, cela fait 16 × 4 = <b>64</b> cases (valeurs inventées ici) : facile. Mais une image d\'un jeu Atari, c\'est 210 × 160 pixels × 3 couleurs = <b>100 800</b> nombres pour décrire un seul état, et les échecs comptent environ 10⁴³ positions. Aucune table n\'a autant de lignes.',
      show: ['table'], cells: { table: { '3,*': 'hot' } }, badge: { table: '16 lignes × 4 actions' },
      metrics: { 'Q du réseau': '–', Cible: '–', 'Écart': '–' } },
    { name: 'Un réseau à la place', text: 'Le <i>deep Q-network</i> (DQN) remplace la table par un réseau de neurones. On lui donne l\'état (ici 16 nombres, un 1 sur la case occupée) ; il sort d\'un coup <b>une valeur par action</b>. L\'agent joue la plus haute, ici → à −3. Les mêmes poids servent pour tous les états : deux états qui se ressemblent reçoivent des valeurs proches, même si l\'un n\'a jamais été vu.',
      show: NET, cells: { etat: { '1,0': 'on' }, qs: { '3,*': 'on' } }, badge: { qs: 'la plus haute : →' }, flow: [['etat', 'h2', 'qs']],
      metrics: { 'Q du réseau': '−3' } },
    { name: 'La cible et la loss', text: 'Une transition : depuis s, l\'action →, la récompense −1, l\'arrivée en s′. Comme en Q-learning, la cible est la récompense plus la meilleure valeur de s′, rabattue par γ = 0,9 : −1 + 0,9 × (−1) = <b>−1,9</b>. Le réseau disait −3. La <i>loss</i> (l\'erreur à réduire) est le carré de l\'écart : 1,1² = <b>1,21</b>. On ne réécrit pas une case : une descente de gradient bouge un peu tous les poids pour que Q(s, →) monte vers −1,9.',
      show: ['a', 'b'], cells: { a: { '3,*': 'on' }, b: { '1,*': 'ok' } }, badge: { a: 'Q(s, →) = −3', b: 'max : −1' },
      metrics: { Cible: '−1,9', 'Écart': '1,1' } },
    { name: 'Le piège : la cible se sauve', text: 'Ces poids partagés ont un prix. Prends le plus petit réseau possible (jouet inventé) : un seul poids w, Q = w × x, avec x = 1 pour s et x = 2 pour s′. Toutes les récompenses valent 0, donc la vraie valeur est 0. Avec w = 1 : Q(s) = 1, cible = 0,9 × 2 × w = <b>1,8</b>. On monte w vers la cible, à 1,08, et la cible monte aussi, à 1,94. Elle vaut toujours 1,8 fois Q : après 10 mises à jour, Q = 2,16 et la cible 3,89. Le réseau court après sa propre queue.',
      show: TOY, chart: { toy: [{ curve: ALONE.target, color: 'green' }, { curve: ALONE.q, color: 'blue' },
        { text: [9.8, 3.2], label: 'cible', color: 'green', anchor: 'end' }, { text: [9.8, 1.55], label: 'Q(s)', color: 'blue', anchor: 'end' }, { text: [0.3, 0.25], label: 'vraie valeur : 0', anchor: 'start' }] },
      badge: { nw: 'w = 1, puis 1,08…' }, state: { nw: 'hot' },
      metrics: { 'Q du réseau': ['2,16', 'bad'], Cible: ['3,89', 'bad'], 'Écart': ['1,73, grandit', 'bad'] } },
    { name: 'Geler la cible', text: 'Premier remède, le <i>target network</i> : une <b>copie gelée</b> du réseau calcule la cible, et on ne la recopie que de temps en temps (ici toutes les 5 mises à jour ; 10 000 pas pour Atari). Entre deux copies la cible ne bouge plus : 1,8. Q s\'en approche enfin, l\'écart passe de 0,8 à 0,47. À la copie, la cible saute à 2,39 puis se fige de nouveau. Dans ce jouet elle remonte encore à chaque copie : le gel rend la cible atteignable, il ne suffit pas seul.',
      show: TOY, chart: { toy: [{ curve: ALONE.target, color: 'grey', dash: true }, { curve: FROZEN.target, color: 'green' }, { curve: FROZEN.q, color: 'blue' },
        { text: [4.8, 2.02], label: 'cible gelée : 1,8', color: 'green', anchor: 'end' }, { text: [9.8, 2.62], label: '2,39', color: 'green', anchor: 'end' }, { text: [9.8, 1.25], label: 'Q(s)', color: 'blue', anchor: 'end' }, { text: [7.4, 3.75], label: 'avant', anchor: 'end' }] },
      badge: { nw: 'copie : w = 1' },
      metrics: { 'Q du réseau': '1,33', Cible: '1,8 puis 2,39', 'Écart': '0,47' } },
    { name: 'Garder et mélanger les transitions', text: 'Second remède, le <i>replay buffer</i> : chaque transition vécue est rangée dans une mémoire (environ un million pour Atari, 2 000 dans le code du dépôt). À chaque mise à jour on en tire un <i>batch</i> (un paquet, ici 32) <b>au hasard</b>. Deux pas de suite se ressemblent presque trait pour trait : apprendre dans l\'ordre tire le réseau toujours du même côté. Le tirage mélange l\'ancien et le récent, et une transition rare, comme l\'arrivée au but, ressert plusieurs fois.',
      show: ['stock', 'liste'], cells: { liste: { '1,0': 'on', '4,0': 'on' } }, badge: { liste: 'tirées au hasard' },
      metrics: { 'Q du réseau': '–', Cible: '–', 'Écart': '–' } },
    { name: 'La fin d\'épisode ramène au vrai', text: 'Retour au jouet, avec un batch de deux transitions : s → s′, et s′ → fin. Quand l\'épisode s\'arrête, la cible est la récompense seule, ici <b>0</b>, sans aucune estimation : un point fixe qui tire w vers le bas. À chaque copie la cible de s → s′ redescend : 1,8, puis 0,92, puis 0,47. Q(s) suit vers la vraie valeur, 0. Cible gelée et transitions mélangées : c\'est l\'ensemble qui tient.',
      show: ['fin'], chart: { fin: [{ curve: MIXED.target, color: 'green' }, { curve: MIXED.q, color: 'blue' },
        { text: [2.5, 1.92], label: 'cible : 1,8', color: 'green' }, { text: [14.8, 1.5], label: 'copie : toutes les 5', anchor: 'end' }, { text: [7.5, 1.04], label: '0,92', color: 'green' }, { text: [12.5, 0.59], label: '0,47', color: 'green' }, { text: [3.6, 0.42], label: 'Q(s)', color: 'blue', anchor: 'end' }] },
      metrics: { 'Q du réseau': ['0,13', 'good'], Cible: '0,24', 'Écart': ['0,11, fond', 'good'] } },
    { name: 'La boucle entière', text: 'L\'agent joue l\'action que le réseau note le mieux (ou une au hasard, de moins en moins souvent). La transition va dans le buffer. On tire 32 transitions, la copie gelée calcule leurs cibles, et une descente de gradient corrige le réseau. Tous les 200 pas dans le code du dépôt, le réseau est recopié dans la copie gelée.',
      show: LOOP, state: { online: 'on', copie: 'ok' }, badge: { agent: 'agent', online: 'réseau' }, flow: [['agent', 'buf', 'online']],
      metrics: { 'Q du réseau': '–', Cible: '–', 'Écart': '–' } },
    { name: 'Double DQN : l\'un choisit, l\'autre note', text: 'Le max retient l\'estimation la plus chanceuse, donc la cible est trop haute. <i>Double DQN</i> sépare les rôles : le réseau <b>choisit</b> la meilleure action de s′ (→, qu\'il note −1,4), la copie gelée <b>donne sa valeur</b> (−1,6). Cible : −1 + 0,9 × (−1,6) = <b>−2,44</b>, au lieu de −1,9 avec le max de la copie. Une ligne de code à changer ; le dépôt conseille de l\'utiliser par défaut.',
      show: ['c', 'd'], cells: { c: { '3,*': 'on' }, d: { '3,*': 'ok', '1,*': 'hot' } }, badge: { c: 'choisit →', d: 'valeur de → : −1,6' },
      metrics: { 'Q du réseau': '−3', Cible: ['−2,44', 'good'], 'Écart': '0,56' } },
  ],
}
}
