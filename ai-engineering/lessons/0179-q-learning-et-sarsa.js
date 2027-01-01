// The scene of the lesson: one transition corrected by Q-learning, then by SARSA, then what each learns beside a cliff.
// From the repo's lesson: the two update rules (target r + γ × max Q(s', ·) for Q-learning, r + γ × Q(s', a') for SARSA, target r alone at a terminal state),
// α = 0.1 and ε = 0.1 (the defaults of its code), the cliff-walking contrast (Q-learning along the edge, SARSA one row away), the maximization bias.
// Invented here: the 3 × 4 world (start D, goal G, two cliff cells at −100 that end the episode, −1 per step), γ = 0.9, the two rows of the Q-table
// (values « in the middle of learning »), the four noisy estimates of the last step.
// Computed here from them: −2.8, 1.2, −3.88, −91, −87, −12.7. Simulated here (my own twenty lines, 1 000 runs of 500 episodes, Q at 0 to start):
// Q-learning's greedy path follows the edge in 1 000 runs of 1 000, SARSA's takes the top row in 927; the two curves (mean total per episode, blocks of 25 episodes);
// over the last 100 episodes 7.8 falls for Q-learning, 3.3 for SARSA.
// The picture: the world as a grid of cells, the Q-table as numbers between brackets (its first row names the actions), the agent as a person,
// the totals per episode as two curves, the noisy estimates as bars.
// Blue = where the agent is and the value being corrected, green = the best (the goal, the value the max picks), red = the cliff and what leads to it.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const WORLD = [['·', '·', '·', '·'], ['·', 'B', 'C', '·'], ['D', '−100', '−100', 'G']]
const LAND = { '2,1': 'hot', '2,2': 'hot', '2,3': 'ok' }
const HEAD = ['', '↑', '↓', '←', '→']
const table = (b) => [HEAD, ['B', -6, -100, -7, b], ['C', -5, -100, -6, -2]]
const EDGE = [['·', '·', '·', '·'], ['→', '→', '→', '↓'], ['↑', '−100', '−100', 'G']]
const SAFE = [['→', '→', '→', '↓'], ['↑', '·', '·', '↓'], ['↑', '−100', '−100', 'G']]
const QL = [-55.8, -26.4, -18.1, -14.5, -13.5, -13.6, -13, -13, -13.3, -13.1, -13.2, -13.2, -13.3, -13, -13.2, -13, -13.1, -12.9, -13.1, -13.2]
const SA = [-54.6, -24.8, -18, -15.1, -13.8, -12.6, -12, -11.6, -11, -11.1, -11, -10.8, -11.1, -10.8, -10.8, -10.7, -10.7, -11, -10.8, -10.7]
const line = (blocks) => blocks.map((v, i) => [i * 25 + 12.5, v])
const NOISY = [0.8, -0.5, 0.3, -0.6]
window.SCENE = {
  nodes: {
    agent: { at: px(-150, 84), kind: 'person', size: 1.7, label: 'agent' },
    grille: { at: px(0, 90), kind: 'matrix', cw: 46, rows: WORLD, label: 'le monde' },
    q: { at: px(0, 266), kind: 'matrix', cw: 46, rows: table(-4), label: 'table Q' },
    gq: { at: px(0, 90), kind: 'matrix', cw: 46, rows: EDGE, label: 'Q-learning' },
    gs: { at: px(0, 266), kind: 'matrix', cw: 46, rows: SAFE, label: 'SARSA' },
    courbe: { at: px(0, 266), kind: 'chart', w: 8, h: 5, x: [0, 500], y: [-30, -5], ticks: { x: [100, 200, 300, 400], y: [-25, -20, -15, -10] }, axes: { x: 'épisodes', y: 'total par épisode' } },
    biais: { at: px(0, 266), kind: 'chart', w: 8, h: 5, x: [0.3, 4.7], y: [-1.1, 1.3], ticks: { y: [-1, 1] }, axes: { y: 'valeur estimée' } },
  },
  metrics: ['Cible', 'Erreur TD', 'Q(B, →)'],
  legend: { 'l\'agent, la valeur corrigée': '#1d5fbf', 'le meilleur': '#2e7d32', 'la falaise': '#c4242a' },
  steps: [
    { name: 'Corriger sans attendre la fin', text: 'Un monde inventé de 3 × 4 cases : l\'agent part de D et doit rejoindre G. Chaque pas coûte <b>−1</b> ; les deux cases rouges sont une falaise : y tomber coûte <b>−100</b> et arrête l\'épisode. La méthode Monte Carlo attend la fin de l\'épisode pour corriger ses estimations. Le <i>temporal difference</i> (TD, « différence dans le temps ») corrige après <b>chaque pas</b>, avec ce qu\'il vient de voir.',
      show: ['agent', 'grille'], cells: { grille: { ...LAND, '2,0': 'on' } }, badge: { grille: 'D : départ, G : arrivée' },
      metrics: { Cible: '–', 'Erreur TD': '–', 'Q(B, →)': '–' } },
    { name: 'Un pas, quatre informations', text: 'L\'agent est en B, va à droite, reçoit −1 et arrive en C. C\'est tout ce dont TD a besoin : l\'état, l\'action, la récompense, l\'état suivant. La table Q range, pour chaque état et chaque action, le total de récompenses attendu ensuite (valeurs inventées, en plein apprentissage). Elle dit <b>Q(B, →) = −4</b> : c\'est ce nombre qu\'on va corriger.',
      show: ['grille', 'q'], cells: { grille: { ...LAND, '1,1': 'on', '1,2': 'on' }, q: { '1,4': 'on' } }, badge: { grille: 'B → C : −1' },
      metrics: { 'Q(B, →)': '−4' } },
    { name: 'La cible : un pas vrai, le reste estimé', text: 'Que valait vraiment ce pas ? La récompense reçue, plus ce qu\'on attend depuis C. Q-learning prend la <b>meilleure</b> action de C, ici −2, rabattue par γ = 0,9 (le <i>discount</i>, qui compte moins le futur) : cible = −1 + 0,9 × (−2) = <b>−2,8</b>. La cible s\'appuie sur une estimation de la table elle-même : c\'est le <i>bootstrapping</i>.',
      show: ['grille', 'q'], cells: { grille: { ...LAND, '1,1': 'on', '1,2': 'on' }, q: { '1,4': 'on', '2,4': 'ok' } }, badge: { q: 'max de la ligne C : −2' },
      metrics: { Cible: '−2,8' } },
    { name: 'Avancer d\'un dixième vers la cible', text: 'L\'<i>erreur TD</i> est l\'écart entre la cible et l\'ancienne valeur : −2,8 − (−4) = <b>1,2</b>. On n\'en prend qu\'une part α = 0,1 (le <i>learning rate</i>), car la cible est bruitée : Q(B, →) ← −4 + 0,1 × 1,2 = <b>−3,88</b>. Toute la règle de <i>Q-learning</i> : Q ← Q + α × (r + γ × max − Q).',
      show: ['grille', 'q'], rows: { q: table(-3.88) }, cells: { grille: { ...LAND, '1,1': 'on', '1,2': 'on' }, q: { '1,4': 'on', '2,4': 'ok' } }, badge: { q: '−4 devient −3,88' },
      metrics: { 'Erreur TD': '1,2', 'Q(B, →)': ['−3,88', 'good'] } },
    { name: 'SARSA : l\'action vraiment faite', text: 'L\'agent explore : une fois sur dix (ε = 0,1) il joue au hasard. Arrivé en C, il tire ↓, vers la falaise. <i>SARSA</i> met dans la cible la valeur de l\'action <b>réellement faite</b> ensuite, pas la meilleure : −1 + 0,9 × (−100) = <b>−91</b>. Erreur −87, et Q(B, →) ← −4 + 0,1 × (−87) = <b>−12,7</b>. S\'il avait tiré →, SARSA aurait trouvé −3,88 comme Q-learning.',
      show: ['grille', 'q'], rows: { q: table(-12.7) }, cells: { grille: { ...LAND, '1,1': 'on', '1,2': 'on' }, q: { '1,4': 'on', '2,2': 'hot' } }, badge: { q: 'action faite en C : ↓' },
      metrics: { Cible: ['−91', 'bad'], 'Erreur TD': '−87', 'Q(B, →)': ['−12,7', 'bad'] } },
    { name: 'Deux règles, deux chemins', text: 'On entraîne les deux 500 épisodes (simulation faite ici, 1 000 fois). Q-learning apprend toujours le chemin au ras de la falaise : 5 pas, le plus court. Sa cible suppose qu\'on jouera le mieux possible ensuite : il est <i>off-policy</i>, il apprend une autre conduite que celle qu\'il suit. SARSA prend la rangée du haut 927 fois sur 1 000 : 7 pas, mais loin du bord. Il est <i>on-policy</i> : ses valeurs comptent ses propres pas au hasard.',
      show: ['gq', 'gs'], cells: { gq: { ...LAND, '2,0': 'on', '1,*': 'on' }, gs: { ...LAND, '2,0': 'on', '1,0': 'on', '0,*': 'on', '1,3': 'on' } }, badge: { gq: '5 pas', gs: '7 pas' },
      metrics: { Cible: '–', 'Erreur TD': '–', 'Q(B, →)': '–' } },
    { name: 'Pendant qu\'on explore, SARSA gagne', text: 'Le total moyen par épisode, exploration comprise. Q-learning plafonne à <b>−13,1</b> : au ras du bord, un pas au hasard suffit pour tomber, 7,8 fois sur 100 épisodes. SARSA finit à <b>−10,8</b>, avec 3,3 chutes sur 100. Si on coupe l\'exploration, le chemin de Q-learning vaut −5 et celui de SARSA −7 : Q-learning a appris le meilleur chemin, SARSA le plus sûr tant qu\'on explore.',
      show: ['courbe'],
      chart: { courbe: [{ curve: line(QL), color: 'ink' }, { curve: line(SA), color: 'ink', dash: true },
        { text: [490, -8], label: 'SARSA (pointillé) : −10,8', anchor: 'end' }, { text: [490, -16.5], label: 'Q-learning : −13,1', anchor: 'end' }] },
      metrics: { Cible: '–', 'Erreur TD': '–', 'Q(B, →)': '–' } },
    { name: 'Le max voit trop beau', text: 'Dernier piège. Quatre actions valent toutes 0 en vérité, mais après peu d\'essais la table les estime à 0,8, −0,5, 0,3 et −0,6 (exemple inventé). Le max de Q-learning retient <b>0,8</b> : toujours l\'estimation la plus chanceuse, donc une cible trop haute. C\'est le <i>maximization bias</i>. Le remède, Double Q-learning : deux tables, l\'une choisit l\'action, l\'autre donne sa valeur.',
      show: ['biais'],
      chart: { biais: [...NOISY.map((v, i) => ({ bar: [i + 1, v], color: v === 0.8 ? 'green' : 'grey', label: String(v).replace('.', ',').replace('-', '−') })),
        ...['↑', '↓', '←', '→'].map((a, i) => ({ text: [i + 1, -0.95], label: a })), { text: [4.6, 1.1], label: 'vraie valeur de chacune : 0', anchor: 'end' }] },
      metrics: { Cible: ['0,8 au lieu de 0', 'bad'] } },
  ],
}
}
