// The scene of the lesson: one vector through a transformer block, then what the decoder block adds.
// From the repo's lesson: the wiring x + sublayer(norm(x)) (pre-norm), RMSNorm (divide by the root of the mean of the squares),
// the FFN expanded 4 times, the causal mask, cross-attention (Q from the decoder, K and V from the encoder), the count 4·d² for
// attention, « gradients vanish past ~6 layers » without residuals, and d = 512 with an expansion of 4 (its first exercise).
// Invented here, and said so in the text: the vector of « chat » x = [8, −4, 4, 2] (RMS 5), what attention returns a = [1, 1, −1, −1],
// what the FFN returns f = [−1, 1, 0, 2], the scores 1, 2, 3 under the mask, the cross-attention weights, and the « half of the
// gradient per layer » of step 5 (0.5^6 = 0.0156). Recomputed: x + a = [9, −3, 3, 1] (RMS 5 again), x + a + f = [8, −2, 3, 3],
// softmax(1, 2) = 0.27, 0.73, softmax(1, 2, 3) = 0.09, 0.24, 0.67, 4 × 512² = 1 048 576, 8 × 512² = 2 097 152.
// The picture: a vector is a column of numbers; the residual is the straight link along the bottom, the sublayer the detour above it.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const col = (v) => v.map((x) => [x])
const rms = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length)
const norm = (v) => v.map((x) => Math.round(x / rms(v) * 100) / 100)
const plus = (u, v) => u.map((x, n) => x + v[n])
const X = [8, -4, 4, 2], A = [1, 1, -1, -1], X1 = plus(X, A), F = [-1, 1, 0, 2], X2 = plus(X1, F)
const vec = (c, r, v, label) => ({ at: P(c, r), kind: 'matrix', cw: 56, rows: col(v), label })
const BLUE = 'le vecteur du token', GREEN = 'ce qu\'une sous-couche ajoute'
const HEAD = ['', 'the', 'cat', 'sleeps'], SRC = ['le', 'chat', 'dort']
const halves = Array.from({ length: 13 }, (_, n) => [n, 0.5 ** n])
const nodes = {
  x: vec(0, 4.6, X, 'x'), n1: vec(0.9, 0, norm(X), 'norm(x)'), a: vec(2.4, 0, A, 'a'), x1: vec(3.3, 4.6, X1, 'x + a'),
  y: vec(0, 4.6, X1, 'x'), n2: vec(0.9, 0, norm(X1), 'norm(x)'), f: vec(2.4, 0, F, 'f'), x2: vec(3.3, 4.6, X2, 'x + f'),
  grad: { at: P(1.65, 4.6), kind: 'chart', w: 6.5, h: 5, x: [0, 12.6], y: [0, 1.25], ticks: { x: [2, 4, 6, 8, 10, 12], y: [0.5, 1] }, axes: { x: 'couches', y: 'gradient restant' } },
  scores: { at: P(1.65, 0.4), kind: 'matrix', cw: 62, rows: [HEAD, ['the', 1, '−∞', '−∞'], ['cat', 1, 2, '−∞'], ['sleeps', 1, 2, 3]], label: 'scores, futur masqué' },
  weights: { at: P(1.65, 4.6), kind: 'matrix', cw: 62, rows: [HEAD, ['the', 1, 0, 0], ['cat', 0.27, 0.73, 0], ['sleeps', 0.09, 0.24, 0.67]], label: 'poids après softmax' },
  enc: { at: P(0.85, 0.6), kind: 'neuron', size: 1.2, color: 'white', label: 'encoder : K, V' },
  dec: { at: P(3.2, 0.6), kind: 'neuron', size: 1.2, color: 'white', label: 'decoder : Q' },
  cross: { at: P(1.65, 4.6), kind: 'matrix', cw: 62, rows: [['', ...SRC], ['the', 0.7, 0.2, 0.1], ['cat', 0.1, 0.8, 0.1]], label: 'poids de cross-attention' },
  params: { at: P(1.65, 4.6), kind: 'chart', w: 6.5, h: 5, x: [0.4, 3.6], y: [-0.45, 2.7], ticks: { y: [1, 2] }, axes: { y: 'millions de poids' } },
}
SRC.forEach((word, n) => { nodes[word] = { at: P(0.85 * n, -1.5), kind: 'token', color: 'white', text: word } })
const STEP1 = { le: P(0.65, 0.6), chat: P(1.65, 0.6), dort: P(2.65, 0.6), x: P(1.65, 4.6) }
window.SCENE = {
  nodes,
  links: [['x', 'n1'], ['n1', 'a'], ['a', 'x1'], ['x', 'x1', false, 'tel quel'], ['y', 'n2'], ['n2', 'f'], ['f', 'x2'], ['y', 'x2', false, 'tel quel'],
    ['le', 'enc'], ['chat', 'enc'], ['dort', 'enc'], ['enc', 'dec']],
  metrics: ['Bloc', 'Sous-couche', 'Vecteur de « chat »'],
  legend: { [BLUE]: '#1d5fbf', [GREEN]: '#2e7d32', 'masqué ou perdu': '#c4242a' },
  steps: [
    { name: 'Un bloc, puis des dizaines', text: 'L\'attention fait emprunter à chaque <i>token</i> (un mot ou un bout de mot) de l\'information aux autres. Une seule couche ne suffit pas pour une langue : on en empile 6, 12, 32. Pour que la pile tienne, chaque couche est emballée dans un <b>bloc</b>, qui reçoit un vecteur par token et en rend un de même taille. Suis celui de « chat » : x = [8 ; −4 ; 4 ; 2], un exemple inventé (un vrai compte 512 à 4096 nombres).',
      show: [...SRC, 'x'], at: STEP1, state: { chat: 'on' }, cells: { x: { '*,0': 'on' } }, badge: { x: 'vecteur de « chat »' },
      metrics: { Bloc: 'encoder', 'Sous-couche': '–', 'Vecteur de « chat »': '[8 ; −4 ; 4 ; 2]' } },
    { name: 'D\'abord normaliser', text: 'De couche en couche les nombres gonflent ou s\'écrasent, et l\'entraînement déraille. Avant chaque calcul on ramène donc le vecteur à une taille standard. <i>RMSNorm</i> le divise par sa RMS, la racine de la moyenne des carrés : √((64 + 16 + 16 + 4) / 4) = √25 = <b>5</b>. On obtient [1,6 ; −0,8 ; 0,8 ; 0,4]. Normaliser avant le calcul, et non après, s\'appelle <i>pre-norm</i>.',
      show: ['x', 'n1'], cells: { x: { '*,0': 'on' } }, badge: { n1: '÷ 5' }, flow: [{ path: ['x', 'n1'], kind: BLUE }],
      metrics: { 'Sous-couche': 'RMSNorm', 'Vecteur de « chat »': '[8 ; −4 ; 4 ; 2]' } },
    { name: 'L\'attention rend une correction', text: 'L\'attention lit la copie normalisée, pas x. Elle compare « chat » à « le » et à « dort » et rend ce que « chat » leur emprunte : ici a = [1 ; 1 ; −1 ; −1], inventé pour l\'exemple. Ce n\'est pas le nouveau vecteur de « chat » : c\'est une <b>correction</b> à lui apporter.',
      show: ['x', 'n1', 'a'], cells: { x: { '*,0': 'on' }, a: { '*,0': 'ok' } }, badge: { n1: '÷ 5', a: 'attention' }, state: { a: 'ok' }, flow: [{ path: ['n1', 'a'], kind: GREEN }],
      metrics: { 'Sous-couche': 'attention' } },
    { name: 'Residual : x + a', text: 'On n\'écrase pas x : on lui <b>ajoute</b> la correction. x + a = [8 + 1 ; −4 + 1 ; 4 − 1 ; 2 − 1] = <b>[9 ; −3 ; 3 ; 1]</b>. C\'est la <i>residual connection</i> : x passe tel quel par une voie directe, et la sous-couche n\'y dépose que sa part. Toute la règle : x ← x + attention(norm(x)).',
      show: ['x', 'n1', 'a', 'x1'], cells: { x: { '*,0': 'on' }, a: { '*,0': 'ok' }, x1: { '*,0': 'on' } }, badge: { n1: '÷ 5', a: 'attention', x1: 'x + a' }, state: { a: 'ok', x1: 'on' }, lit: ['x>x1'],
      flow: [{ path: ['x', 'x1'], kind: BLUE }, { path: ['a', 'x1'], kind: GREEN }],
      metrics: { 'Sous-couche': 'attention + residual', 'Vecteur de « chat »': '[9 ; −3 ; 3 ; 1]' } },
    { name: 'Pourquoi une voie directe', text: 'À l\'entraînement, le signal de correction (le <i>gradient</i>) redescend la pile, couche après couche. Exemple inventé : si chaque couche n\'en laisse passer que la moitié, il en reste 0,5 × 0,5 × … six fois = <b>1,6 %</b> après 6 couches, et les premières n\'apprennent plus. Sur la voie directe du residual il n\'est multiplié par rien : il arrive entier. Le dépôt situe la panne vers 6 couches sans residual.',
      show: ['grad'], chart: { grad: [{ curve: halves, color: 'red' }, ...halves.slice(0, 7).map((p) => ({ dot: p, color: 'red', r: 4 })), { dot: halves[6], color: 'red' }, { text: [12.4, 0.3], label: '6 couches : 1,6 %', color: 'red', anchor: 'end' }, { text: [1.6, 0.62], label: 'sans residual', color: 'red', anchor: 'start' },
        { seg: [[0, 1], [12.6, 1]], color: 'blue' }, { text: [12.4, 1.12], label: 'voie directe : 100 %', color: 'blue', anchor: 'end' }] },
      metrics: { 'Sous-couche': 'residual', 'Vecteur de « chat »': '–' } },
    { name: 'FFN : chaque token seul', text: 'Deuxième sous-couche, même emballage. On normalise [9 ; −3 ; 3 ; 1], de RMS 5 encore : [1,8 ; −0,6 ; 0,6 ; 0,2]. Le <i>feed-forward network</i> (FFN) est un petit réseau à deux couches, appliqué à chaque token séparément : il élargit le vecteur à 4 fois sa taille (4 → 16 nombres), met les négatifs à zéro, puis revient à 4. Il rend f = [−1 ; 1 ; 0 ; 2] (inventé), et x + f = <b>[8 ; −2 ; 3 ; 3]</b>. Le bloc de l\'encoder est fini.',
      show: ['y', 'n2', 'f', 'x2'], cells: { y: { '*,0': 'on' }, f: { '*,0': 'ok' }, x2: { '*,0': 'on' } }, badge: { n2: '÷ 5', f: 'FFN', x2: 'x + f' }, state: { f: 'ok', x2: 'on' }, lit: ['y>x2'],
      flow: [{ path: ['y', 'x2'], kind: BLUE }, { path: ['n2', 'f', 'x2'], kind: GREEN }],
      metrics: { 'Sous-couche': 'FFN + residual', 'Vecteur de « chat »': '[8 ; −2 ; 3 ; 3]' } },
    { name: 'Decoder : le masque causal', text: 'Le <i>decoder</i> écrit la traduction mot après mot. À l\'entraînement il reçoit toute la phrase cible d\'un coup : sans précaution, « cat » lirait « sleeps », la réponse qu\'il doit deviner. Le <b>masque causal</b> remplace par −∞ le score de chaque mot à venir, avant le <i>softmax</i> (chaque score s devient e<sup>s</sup>, divisé par le total ; e ≈ 2,718). Or e<sup>−∞</sup> = 0. Scores inventés 1, 2, 3 : « cat » ne partage qu\'entre e¹ = 2,72 et e² = 7,39, soit <b>27 % et 73 %</b>.',
      show: ['scores', 'weights'], cells: { scores: { '1,2': 'hot', '1,3': 'hot', '2,3': 'hot' }, weights: { '1,2': 'hot', '1,3': 'hot', '2,3': 'hot', '2,1': 'on', '2,2': 'on' } },
      metrics: { Bloc: 'decoder', 'Sous-couche': 'attention masquée', 'Vecteur de « chat »': '–' } },
    { name: 'Cross-attention : le seul pont', text: 'Le bloc du decoder a une troisième sous-couche, placée entre les deux autres : la <i>cross-attention</i>. Les questions (<i>queries</i>) viennent du decoder ; les <i>keys</i> et les <i>values</i>, ce qu\'on compare et ce qu\'on emprunte, viennent de la sortie de l\'encoder. Le tableau de poids a une ligne par mot écrit et une colonne par mot source : ici 2 × 3, poids inventés. C\'est le <b>seul endroit</b> où la phrase source entre dans le decoder. Un GPT, decoder seul, n\'a pas cette sous-couche.',
      show: [...SRC, 'enc', 'dec', 'cross'], badge: { dec: 'the, cat' }, state: { dec: 'on' }, cells: { cross: { '1,1': 'ok', '2,2': 'ok' } }, lit: ['enc>dec'],
      flow: [{ path: ['enc', 'dec'], kind: GREEN }],
      metrics: { 'Sous-couche': 'cross-attention' } },
    { name: 'Où logent les paramètres', text: 'Compte les poids d\'un bloc quand le vecteur a d = 512 nombres. L\'attention a 4 matrices de 512 × 512 (Q, K, V et la sortie) : 4 × 512² = <b>1,05 million</b>. Le FFN, élargi 4 fois, a deux matrices de 512 × 2048 : 8 × 512² = <b>2,10 millions</b>, le double. Bloc de l\'encoder : 3,15 millions. Bloc du decoder, avec sa cross-attention en plus : 4,19 millions. Les normalisations ne pèsent presque rien.',
      show: ['params'], chart: { params: [{ bar: [1, 1.05], label: '1,05' }, { bar: [2, 2.1], label: '2,10' }, { bar: [3, 1.05], label: '1,05' },
        { text: [1, -0.25], label: 'attention' }, { text: [2, -0.25], label: 'FFN' }, { text: [3, -0.25], label: 'cross-att.' }] },
      metrics: { Bloc: 'd = 512', 'Sous-couche': 'FFN : 2 × l\'attention', 'Vecteur de « chat »': '–' } },
  ],
}
}
