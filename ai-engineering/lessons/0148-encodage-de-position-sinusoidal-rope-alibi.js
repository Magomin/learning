// The scene of the lesson: three ways to tell attention where a token stands, each with its own small computation.
// Sinusoidal: PE(pos) = [sin(pos), cos(pos), sin(pos/10), cos(pos/10), …], the repo's formula with d = 8 (frequencies 1, 1/10, 1/100, 1/1000),
// the first four positions and dimensions its demo prints; the embedding [1, 0, 2, 1] of « chat » is invented.
// RoPE: the repo's rotation x' = x cos a − y sin a, y' = x sin a + y cos a with a = pos × θ. θ = 30° per position and q = k = [2, 0] are invented
// so the arrows can be computed by hand (the real first pair turns 1 radian per position).
// ALiBi: score − m × |i − j| with m = 0.25, the repo's first slope for 4 heads (2^(−8 × 1/4)); the four equal scores of 2 are invented.
// The picture: the waves as curves, the table as a matrix, q and k as arrows on a plane, the penalties as a matrix over the bars of the weights.
// Blue is the token we follow (its row, its query, its weights), yellow a key, red the fast wave, green the slow one.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const fr = (v, digits = 2) => v.toFixed(digits).replace('.', ',').replace('-', '−')
const fast = Math.sin, slow = (pos) => Math.sin(pos / 10)
const line = (pos) => [Math.sin(pos), Math.cos(pos), Math.sin(pos / 10), Math.cos(pos / 10)]
const CHAT = [1, 0, 2, 1], TABLE = [['', 'sin', 'cos', 'sin', 'cos'], ...[0, 1, 2, 3].map((pos) => ['pos ' + pos, ...line(pos).map((v) => fr(v))])]
const WAVES = { '*,1': 'hot', '*,2': 'hot', '*,3': 'ok', '*,4': 'ok' }
const turn = (deg, length = 2) => [length * Math.cos(deg * Math.PI / 180), length * Math.sin(deg * Math.PI / 180)]
const arc = (from, to, radius) => Array.from({ length: 31 }, (_, i) => turn(from + (to - from) * i / 30, radius))
const CIRCLE = { curve: arc(0, 180, 2), color: 'grey', dash: true }
const vec = (deg, color, dash) => ({ arrow: [[0, 0], turn(deg)], color, dash })
const word = (at, label, color, anchor) => ({ text: at, label, color, anchor })
const gap = (from, to) => [{ curve: arc(from, to, 0.7), color: 'ink' }, word(turn((from + to) / 2, 1.1), '60°')]
const M = 0.25, BIAS = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => -M * Math.abs(i - j)))
const softmax = (list) => { const e = list.map(Math.exp), sum = e.reduce((a, b) => a + b); return e.map((v) => v / sum) }
const AFTER = softmax(BIAS[3].map((b) => 2 + b)), pct = (v) => Math.round(v * 100) + ' %'
const CW = 80
const nodes = {
  ondes: { at: P(0, 6), kind: 'chart', w: 8, h: 4.4, x: [0, 13], y: [-1.45, 1.45], ticks: { x: [5, 10], y: [-1, 1] }, label: 'une onde par colonne' },
  table: { at: P(0, 3.4), kind: 'matrix', cw: 62, rows: TABLE },
  chat: { at: P(0, 4.45), kind: 'matrix', cw: 62, rows: [['chat', ...CHAT]], label: 'embedding' },
  somme: { at: P(0, 6.1), kind: 'matrix', cw: 62, rows: [['somme', ...CHAT.map((v, i) => fr(v + line(2)[i]))]], label: '« chat » en position 2' },
  plan: { at: P(0, 6), kind: 'chart', w: 7, h: 4.3, x: [-2.6, 2.6], y: [-0.6, 2.6], ticks: { x: [-1, 1], y: [1] }, label: 'q et k tournent' },
  biais: { at: P(0, 3.2), kind: 'matrix', cw: CW, rows: BIAS.map((row) => row.map((v) => (v ? fr(v) : '0'))), label: 'pénalités' },
  poids: { at: P(0, 6.9), kind: 'chart', w: 4 * CW / 44, h: 2.6, x: [0.5, 4.5], y: [0, 0.5], ticks: { y: [0.25, 0.5] }, label: 'poids du token 3' },
}
const A = ['a1', 'a2', 'a3'], B = ['b1', 'b2', 'b3']
;['chat', 'mange', 'souris'].forEach((text, n) => {
  nodes[A[n]] = { at: P((n - 1) * 1.25, 1), kind: 'token', text }
  nodes[B[2 - n]] = { at: P((1 - n) * 1.25, 3.2), kind: 'token', text }
})
const dots = (fn, list, color) => list.map((pos) => ({ dot: [pos, fn(pos)], color, r: 5 }))
const FAST = { fn: fast, color: 'red' }, SLOW = { fn: slow, color: 'green' }
window.SCENE = {
  nodes,
  metrics: ['Méthode', 'Agit sur', 'Chiffre'],
  legend: { 'le token suivi': '#1d5fbf', 'une key': '#b7791f', 'onde rapide': '#c4242a', 'onde lente': '#2e7d32' },
  steps: [
    { name: 'L\'attention ne voit pas l\'ordre', text: '« chat mange souris » et « souris mange chat » : deux phrases, le même sac de mots. Rappel : le score d\'attention entre deux tokens est le produit scalaire de leurs vecteurs, q · k. Rien n\'y parle de leur place. « mange » reçoit donc exactement les mêmes poids dans les deux phrases : le modèle ne sait pas qui mange qui.',
      show: [...A, ...B], state: { a2: 'on', b2: 'on' }, badge: { a2: 'mêmes poids', b2: 'mêmes poids' },
      metrics: { Méthode: 'aucune', 'Agit sur': '–', Chiffre: ['ordre invisible', 'bad'] } },
    { name: 'Sinusoïdal : une onde rapide', text: 'Première réponse, celle du transformer de 2017 : donner à chaque position un vecteur de nombres, le <i>positional encoding</i>. Sa première case est sin(pos) : le sinus, une onde qui oscille entre −1 et 1. Positions 0, 1, 2, 3 : <b>0</b>, <b>0,84</b>, <b>0,91</b>, <b>0,14</b>. Deux voisins reçoivent des nombres bien différents.',
      show: ['ondes'], chart: { ondes: [FAST, ...dots(fast, [0, 1, 2, 3], 'red'), word([1.5, 0.45], '0,84', 'red'), word([2.1, 1.22], '0,91', 'red'), word([3.35, 0.2], '0,14', 'red', 'start'), word([7.85, 1.22], 'onde rapide', 'red')] },
      metrics: { Méthode: 'sinusoïdal', 'Agit sur': 'l\'embedding', Chiffre: 'sin(1) = 0,84' } },
    { name: 'Une onde lente à côté', text: 'L\'onde rapide refait un tour toutes les 6,28 positions : elle donne −0,96 à la position 5 et −1,00 à la position 11, presque pareil. On lui ajoute donc des ondes de plus en plus lentes : la paire de cases numéro i oscille à la fréquence 1 ÷ 10000<sup>2i/d</sup>, d étant la taille du vecteur. Avec d = 8 : 1, 1/10, 1/100, 1/1000. L\'onde sin(pos ÷ 10) sépare les deux positions : <b>0,48</b> et <b>0,89</b>.',
      show: ['ondes'], chart: { ondes: [FAST, SLOW, ...dots(fast, [5, 11], 'red'), ...dots(slow, [5, 11], 'green'), word([5, -1.32], '−0,96', 'red'), word([11, -1.32], '−1,00', 'red'), word([5.25, 0.2], '0,48', 'green', 'start'), word([10.9, 1.13], '0,89', 'green', 'end'), word([1.6, 1.27], 'onde rapide', 'red'), word([4.3, 0.85], 'onde lente', 'green')] },
      metrics: { Chiffre: 'pos 5 ≠ pos 11' } },
    { name: 'La table, ajoutée à l\'embedding', text: 'Chaque onde vient en paire, sin et cos (la même onde, décalée d\'un quart de tour). Une position reçoit donc une ligne : [sin pos, cos pos, sin pos/10, cos pos/10, …]. On l\'ajoute case par case à l\'<i>embedding</i> du token, avant l\'attention. « chat » = [1, 0, 2, 1] (inventé) en position 2 devient <b>[1,91 ; −0,42 ; 2,20 ; 1,98]</b> : le même mot n\'a plus le même vecteur selon sa place.',
      show: ['table', 'chat', 'somme'], cells: { table: { ...WAVES, '3,0': 'on' }, somme: { '0,*': 'on' } },
      metrics: { Chiffre: 'chat + ligne 2' } },
    { name: 'RoPE : tourner au lieu d\'ajouter', text: '<i>RoPE</i> (<i>rotary position embedding</i>) laisse les embeddings tranquilles : il fait tourner les vecteurs <i>query</i> et <i>key</i> juste avant le score. Un token en position pos tourne de pos × θ. Ici θ = 30° par position (inventé pour le dessin). q = [2, 0] en position 1 tourne de 30° : [2 × cos 30°, 2 × sin 30°] = <b>[1,73 ; 1]</b>. Sa longueur ne change pas, seule sa direction dit où il est.',
      show: ['plan'], chart: { plan: [CIRCLE, vec(0, 'grey', true), word([2, -0.5], 'q, départ', 'grey', 'end'), vec(30, 'blue'), word([2.5, 1.25], 'q : 30°', 'blue', 'end')] },
      metrics: { Méthode: 'RoPE', 'Agit sur': 'q et k', Chiffre: '30° par position' } },
    { name: 'Le score lit un écart', text: 'La key d\'un autre token, k = [2, 0] elle aussi, est en position 3 : elle tourne de 90° et devient <b>[0, 2]</b>. Score : q · k = 1,73 × 0 + 1 × 2 = <b>2</b>. Sans rotation il vaudrait 2 × 2 = 4. Les 60° qui séparent les deux flèches, ce sont les 2 positions d\'écart.',
      show: ['plan'], chart: { plan: [CIRCLE, vec(30, 'blue'), word([2.5, 1.25], 'q : 30°', 'blue', 'end'), vec(90, 'yellow'), word([0.15, 2.35], 'k : 90°', 'yellow', 'start'), ...gap(30, 90)] },
      metrics: { Chiffre: 'score 2' } },
    { name: 'Même écart, même score', text: 'Décale les deux tokens de 3 places : positions 4 et 6. q tourne de 120° : [−1 ; 1,73]. k tourne de 180° : [−2, 0]. Score : (−1) × (−2) + 1,73 × 0 = <b>2</b>, encore. Les deux flèches ont bougé, l\'angle entre elles non : le score ne dépend que de l\'écart. Dans un vrai modèle le vecteur est coupé en paires de cases, chacune tournant à sa vitesse (1 radian, soit 57°, par position pour la première).',
      show: ['plan'], chart: { plan: [CIRCLE, vec(30, 'grey', true), vec(90, 'grey', true), vec(120, 'blue'), word([-1.15, 2.1], 'q : 120°', 'blue', 'end'), vec(180, 'yellow'), word([-2.5, -0.5], 'k : 180°', 'yellow', 'start'), ...gap(120, 180)] },
      metrics: { Chiffre: ['score 2, encore', 'good'] } },
    { name: 'ALiBi : une pénalité de distance', text: '<i>ALiBi</i> ne touche à aucun vecteur : il retire des points au score selon la distance. Score entre le token i et le token j : le score habituel, moins m × |i − j|, où |i − j| est la distance entre les deux places. Avec m = 0,25 (la première pente du dépôt pour 4 têtes), le token 3, dernière ligne, perd 0,75 vers le token 0 et rien vers lui-même.',
      show: ['biais'], cells: { biais: { '3,*': 'on' } }, badge: { biais: 'm = 0,25' },
      metrics: { Méthode: 'ALiBi', 'Agit sur': 'le score', Chiffre: '−0,25 par place' } },
    { name: 'Les proches pèsent plus', text: 'Exemple inventé : le token 3 a le même score, 2, avec les quatre tokens. Sans pénalité, softmax donne 25 % à chacun (les barres grises). Avec : 1,25, 1,5, 1,75 et 2, soit <b>17 %</b>, <b>21 %</b>, <b>27 %</b>, <b>35 %</b>. Chaque tête a sa pente (0,25, puis 0,0625…) : certaines regardent près, d\'autres loin. La règle ne parle que de distance : elle tient sur des textes plus longs qu\'à l\'entraînement.',
      show: ['biais', 'poids'], cells: { biais: { '3,*': 'on' } },
      chart: { poids: AFTER.flatMap((v, n) => [{ bar: [n + 0.8, 0.25], color: 'grey', width: 0.36, }, { bar: [n + 1.2, v], color: 'blue', width: 0.36, label: pct(v) }]) },
      metrics: { Chiffre: '35 % au plus proche' } },
  ],
}
}
