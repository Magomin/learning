// The scene of the lesson: one actor-critic update by hand, on the episode of the REINFORCE lesson.
// From the repo's lesson: the actor (the policy) and the critic (a value V per state), the TD advantage δ = r + γ V(s′) − V(s), the advantage G − V(s) it replaces,
// the actor's update with δ as multiplier, the critic's update V(s) += lr × δ, two learning rates, A2C (one batch over N copies) and A3C (workers that push without waiting).
// Invented here: the grid (2 × 2, start A top left, goal bottom right, −1 per move, a wall keeps you in place ; the repo uses 4 × 4), γ = 1 (the repo: 0.99),
// learning rates 0.1 (actor) and 0.2 (critic) (the repo: 0.05 and 0.1), the episode A → right → B, B → up (wall), B → down → goal,
// a critic already right for the policy « one chance in four each »: V(A) = −8, V(B) = V(C) = −6 (solved by hand: E_B = 2 + E_A / 2, E_A = 2 + E_B).
// Computed here (.context/rl181/sim.js, not the repo's code):
//   RUNS: the returns of 8 episodes played at random (20 000 of them average −7.96 ; after « A, right » the return goes from −2 to −56)
//   δ = +1, −1, +5 ; G − V = +5, +4, +5 ; in B: scores ↑ −0.2, ↓ +0.4, ← → −0.1 → probabilities 0.199, 0.362, 0.220, 0.220 ; V(A) −7.8, V(B) −5.2
//   PLAIN / AC: mean return per block of 10 episodes, episodes 41 to 200, over 500 trainings: REINFORCE without baseline against an actor-critic
//   (δ as multiplier, critic starting at 0, every δ of an episode computed before its updates, no entropy bonus, no normalisation).
// The picture: the returns and a policy are bars, the two learners neurons, the grid, the values and the episode matrices (first row = header), the learning two curves,
// the copies of the agent persons around the server that holds the parameters.
// Blue = the actor, the action taken ; yellow = the critic ; green = better than expected ; red = worse than expected.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v, plus) => (v > 0 && plus ? '+' : '') + String(v).replace('.', ',').replace('-', '−')
const ACT = ['↑ haut', '↓ bas', '← gauche', '→ droite']
const RUNS = [-20, -6, -14, -5, -3, -8, -27, -4]
const PLAIN = [-2.49, -2.44, -2.41, -2.36, -2.35, -2.32, -2.32, -2.31, -2.29, -2.29, -2.29, -2.28, -2.27, -2.26, -2.27, -2.26]
const AC = [-2.41, -2.3, -2.27, -2.23, -2.19, -2.18, -2.17, -2.14, -2.13, -2.12, -2.11, -2.11, -2.09, -2.09, -2.08, -2.08]
const blocks = (list) => list.map((g, i) => [45 + 10 * i, g])
const copy = (n) => ({ at: px(-150 + 100 * n, -215), kind: 'person', color: 'blue', label: 'copie ' + (n + 1) })
window.SCENE = {
  nodes: {
    runs: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0.4, 8.6], y: [-30, 3], ticks: { y: [-8, -20] }, label: 'le return de 8 épisodes, même politique' },
    st: { at: px(-150, -95), kind: 'token', text: 'case B' },
    actor: { at: px(-15, -150), kind: 'neuron', color: 'blue', label: 'actor' },
    critic: { at: px(-15, -30), kind: 'neuron', color: 'yellow', label: 'critic' },
    piOut: { at: px(135, -150), kind: 'token', text: '4 probabilités' },
    vOut: { at: px(135, -30), kind: 'token', text: 'V(B) = −6' },
    world: { at: px(-95, -60), kind: 'matrix', cw: 62, rows: [['A', 'B'], ['C', 'but']], label: 'la grille' },
    val: { at: px(95, -60), kind: 'matrix', cw: 62, rows: [[-8, -6], [-6, 0]], label: 'le critic : V' },
    ep: { at: px(0, -50), kind: 'matrix', cw: 58, rows: [['état', 'action', 'V(s)', 'V(s′)', 'δ'], ['A', '→', -8, -6, '+1'], ['B', '↑ mur', -6, -6, '−1'], ['B', '↓', -6, 0, '+5']], label: 'l\'épisode, jugé pas par pas' },
    pi: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [0.4, 4.6], y: [0, 0.5], ticks: { y: [0.1, 0.25, 0.4] }, axes: { y: 'probabilité' }, label: 'la politique dans la case B' },
    two: { at: px(0, -50), kind: 'matrix', cw: 72, rows: [['action', 'G', 'G − V(s)', 'δ'], ['A →', -3, '+5', '+1'], ['B ↑ mur', -2, '+4', '−1'], ['B ↓', -1, '+5', '+5']], label: 'deux façons de juger' },
    learn: { at: px(0, 0), kind: 'chart', w: 8, h: 5.5, x: [40, 205], y: [-2.6, -1.93], ticks: { x: [50, 100, 150, 200], y: [-2.5, -2.25, -2] }, axes: { x: 'épisodes', y: 'return moyen' }, label: 'le return moyen de 500 entraînements' },
    w1: copy(0), w2: copy(1), w3: copy(2), w4: copy(3),
    srv: { at: px(0, 0), kind: 'server', label: 'actor + critic' },
  },
  links: [['st', 'actor'], ['st', 'critic'], ['actor', 'piOut'], ['critic', 'vOut'], ['w1', 'srv'], ['w2', 'srv'], ['w3', 'srv'], ['w4', 'srv']],
  metrics: ['Multiplicateur', 'P(↓) en B', 'V(B)'],
  steps: [
    { name: 'Le return, un juge bruyant', text: 'REINFORCE multiplie chaque mise à jour par le <i>return</i> G, le total des <i>rewards</i> (récompenses) reçues après l\'action. Exemple inventé : une grille 2 × 2, départ en A, −1 par déplacement, un mur laisse sur place, et une politique qui tire ses quatre actions à une chance sur quatre. Huit épisodes, la même politique : des returns de <b>−3 à −27</b>, alors que la moyenne sur beaucoup d\'épisodes est de −8. Un multiplicateur pareil fait avancer en zigzag.',
      show: ['runs'], chart: { runs: [{ seg: [[0.4, -8], [8.6, -8]], dash: true, color: 'grey' }, { text: [4.5, -23], label: 'tirets : la moyenne, −8', color: 'grey' }, ...RUNS.map((g, i) => ({ bar: [i + 1, g], color: g > -8 ? 'green' : g < -8 ? 'red' : 'grey' })), ...RUNS.map((g, i) => ({ text: [i + 1, g - 2.2], label: fr(g) }))] },
      metrics: { Multiplicateur: ['G : −3 à −27', 'bad'], 'P(↓) en B': '0,25', 'V(B)': '–' } },
    { name: 'Deux apprenants : actor et critic', text: 'L\'idée : ne plus juger une action sur tout ce qui a suivi, mais la comparer à ce qu\'on attendait. Il faut donc quelqu\'un qui sache ce qu\'on attend. L\'<b>actor</b> est la politique : il reçoit l\'état et rend une probabilité par action. Le <b>critic</b> reçoit le même état et rend un seul nombre, <b>V</b> : le return moyen qu\'on obtient en partant de là. En vrai ce sont deux réseaux de neurones ; sur notre grille, deux tableaux.',
      show: ['st', 'actor', 'critic', 'piOut', 'vOut'], lit: ['st>actor', 'st>critic', 'actor>piOut', 'critic>vOut'],
      metrics: { Multiplicateur: '?', 'V(B)': '−6' } },
    { name: 'Ce que dit le critic', text: 'Un critic bien réglé pour notre politique au hasard dit : <b>V(B) = −6</b> et <b>V(A) = −8</b>. Lecture : depuis B, il faut en moyenne 6 pas pour atteindre le but, depuis A, 8. Ça se vérifie : en A, deux tirages sur quatre butent contre un mur, donc 2 pas en moyenne pour en sortir, puis les 6 de B ou de C. Le but vaut 0 : plus rien à payer.',
      show: ['world', 'val'], cells: { world: { '0,0': 'on', '1,1': 'ok' }, val: { '1,1': 'ok' } },
      metrics: { 'V(B)': '−6' } },
    { name: 'L\'avantage : mieux ou pire que prévu', text: 'Après chaque pas, on compare : <b>δ = reward + V(arrivée) − V(départ)</b> (ici sans <i>discount</i> : γ = 1). C\'est l\'erreur TD, prise comme <i>advantage</i>, l\'avantage de l\'action. Un épisode : A → B donne −1 + (−6) − (−8) = <b>+1</b>, on s\'est rapproché. B ↑ mur : −1 + (−6) − (−6) = <b>−1</b>, un pas perdu. B ↓ but : −1 + 0 − (−6) = <b>+5</b>, bien mieux que les 6 pas attendus.',
      show: ['ep'], cells: { ep: { '1,4': 'ok', '2,4': 'hot', '3,4': 'ok' } },
      metrics: { Multiplicateur: 'δ : +1, −1, +5' } },
    { name: 'L\'actor suit δ', text: 'La règle de REINFORCE reste la même, avec δ à la place de G : score ← score + <i>learning rate</i> × δ × (1 pour l\'action prise, 0 pour les autres, moins les probabilités). En B, learning rate 0,1 : le ↑ (δ = −1) retire à son score 0,1 × 1 × 0,75 = 0,075 ; le ↓ (δ = +5) ajoute au sien 0,1 × 5 × 0,75 = 0,375. Tous comptes faits : ↑ −0,2, ↓ +0,4, ← et → −0,1. Après softmax, ↓ passe de 0,25 à <b>0,362</b>. Avec G (−2 et −1), il serait tombé à 0,243.',
      show: ['pi'], chart: { pi: [{ seg: [[0.5, 0.25], [4.5, 0.25]], dash: true, color: 'grey' }, ...[0.199, 0.362, 0.22, 0.22].map((p, i) => ({ bar: [i + 1, p], color: i === 1 ? 'green' : 'red', label: fr(p) })), ...ACT.map((a, i) => ({ text: [i + 1, -0.03], label: a, color: i === 1 ? 'blue' : 'ink' })), { text: [3, 0.43], label: 'scores : −0,2, +0,4, −0,1, −0,1' }] },
      metrics: { Multiplicateur: 'δ : −1 puis +5', 'P(↓) en B': ['0,362', 'good'] } },
    { name: 'Le critic se corrige aussi', text: 'Le même δ sert au critic : <b>V(départ) ← V(départ) + learning rate × δ</b>, avec son propre learning rate, ici 0,2. A : −8 + 0,2 × 1 = <b>−7,8</b>. B, visité deux fois : −6 + 0,2 × (−1) + 0,2 × 5 = <b>−5,2</b>. Le critic remonte : l\'épisode a été plus court que prévu. Et il doit suivre : l\'actor vient de s\'améliorer, B vaut vraiment plus qu\'avant. Les deux apprennent en même temps, chacun à partir de l\'autre.',
      show: ['world', 'val'], rows: { val: [[-7.8, -5.2], [-6, 0]] }, cells: { world: { '0,0': 'on', '0,1': 'on', '1,1': 'ok' }, val: { '0,0': 'ok', '0,1': 'ok' } }, badge: { val: 'corrigé' },
      metrics: { 'V(B)': ['−5,2', 'good'] } },
    { name: 'Pourquoi δ plutôt que G − V', text: 'On pouvait aussi garder le return et lui retirer V : G − V(départ). Même épisode : +5, <b>+4</b>, +5. Le ↑ dans le mur est félicité, parce que le tirage suivant a eu de la chance. δ ne regarde qu\'un pas : −1. Rejoué 20 000 fois au hasard, le return après « A, → » va de −2 à −56 ; δ vaut +1 à chaque fois. Le prix : δ croit le critic. Un critic neuf, à 0 partout, donne δ = −1 à tous les pas, donc aucune information.',
      show: ['two'], cells: { two: { '2,2': 'hot', '2,3': 'ok' } },
      metrics: { Multiplicateur: 'G − V : +4 ; δ : −1' } },
    { name: 'Ce que ça change sur 200 épisodes', text: 'Les deux méthodes rejouées ici 500 fois sur cette grille, le critic parti de 0. Passé le démarrage, l\'actor-critic (en bleu) reste au-dessus de REINFORCE sans baseline (en gris) : return moyen des épisodes 191 à 200, <b>−2,08</b> contre <b>−2,26</b>, pour un idéal de −2. L\'écart est petit parce que la grille est minuscule ; il grandit avec la longueur des épisodes, car c\'est elle qui disperse les returns.',
      show: ['learn'], chart: { learn: [{ seg: [[40, -2], [205, -2]], dash: true, color: 'green' }, { text: [180, -1.96], label: 'idéal : −2', color: 'green' }, { curve: blocks(PLAIN), color: 'grey' }, { text: [150, -2.36], label: 'REINFORCE : −2,26', color: 'grey' }, { curve: blocks(AC), color: 'blue' }, { text: [120, -2.07], label: 'actor-critic : −2,08', color: 'blue' }] },
      metrics: { Multiplicateur: 'δ', 'P(↓) en B': '–', 'V(B)': '–' } },
    { name: 'A2C et A3C : plusieurs copies à la fois', text: 'Dernier ingrédient : faire jouer plusieurs copies de l\'agent, chacune dans sa grille. Elles vivent des épisodes différents, ce qui varie les exemples. <b>A2C</b> : toutes avancent de quelques pas, on réunit leurs δ en un seul lot, et on fait une seule mise à jour de l\'actor et du critic. <b>A3C</b>, la version d\'origine : chaque copie calcule sa correction et l\'envoie dès qu\'elle est prête, sans attendre les autres. Le dépôt donne A2C comme le choix courant : un lot entier convient aux cartes graphiques.',
      show: ['w1', 'w2', 'w3', 'w4', 'srv'], lit: ['w1>srv', 'w2>srv', 'w3>srv', 'w4>srv'], flow: [['w1', 'srv'], ['w2', 'srv'], ['w3', 'srv'], ['w4', 'srv']], badge: { srv: 'un lot, une mise à jour' },
      metrics: { Multiplicateur: 'δ de 4 copies' } },
  ],
}
}
