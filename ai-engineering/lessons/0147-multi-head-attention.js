// The scene of the lesson: the token « son » of « Léa lit son livre » has two links to follow, and one head gives it one set of weights.
// The mechanism is the repo's: cut q, k and v in n_heads pieces of d_head = d_model / n_heads, one scaled dot-product attention
// per piece (score / √d_head, softmax, weighted sum of the values), concatenate, multiply by W_o.
// Every vector is an invented example (d_model = 4, 2 heads): q, the keys, the values and W_o below. Every figure is computed from them.
// The last step's four sizes (768/12, 1024/16, 2048/16, 8192/64) are the table of the repo's lesson.
// The picture: the words as tokens; under each its key (then its value) as a column of the grid, the rows tinted by head;
// the weights as bars under each token; blue is head 1, green head 2, red the token that asks.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const CW = 80, STEP = CW / (2 * Math.cos(Math.PI / 6) * 44)
const WORDS = ['Léa', 'lit', 'son', 'livre'], IDS = ['lea', 'lit', 'son', 'livre']
const Q = [2, 0, 0, 2], KEYS = [[2, 1, 0, 0], [0, 1, 0, 1], [0, 1, 1, 0], [0, 0, 1, 2]], VALUES = [[4, 0, 0, 0], [0, 2, 2, 0], [2, 2, 0, 0], [0, 4, 4, 2]]
const WO = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, -1, 0], [0, 1, 0, -1]]
const softmax = (list) => { const e = list.map(Math.exp), sum = e.reduce((a, b) => a + b); return e.map((v) => v / sum) }
const scores = (from, to) => KEYS.map((k) => k.slice(from, to).reduce((sum, v, i) => sum + v * Q[from + i], 0))
const weights = (from, to) => softmax(scores(from, to).map((s) => s / Math.sqrt(to - from)))
const ONE = weights(0, 4), H1 = weights(0, 2), H2 = weights(2, 4)
const out = (w, d) => w.reduce((sum, v, n) => sum + v * VALUES[n][d], 0)
const r1 = (v) => Math.round(v * 10) / 10
const CAT = [out(H1, 0), out(H1, 1), out(H2, 2), out(H2, 3)].map(r1), FIN = WO.map((row) => r1(row.reduce((sum, v, i) => sum + v * CAT[i], 0)))
const pct = (v) => Math.round(v * 100) + ' %'
const column = (list) => list.map((v) => [v]), columns = (vectors) => [0, 1, 2, 3].map((d) => vectors.map((v) => v[d]))
const bars = (list, color, shift = 0, width = 0.6, only) => list.map((v, n) => ({ bar: [n + 1 + shift, v], color, width, label: only == null || only === n ? pct(v) : null }))
const CUT = { '0,*': 'on', '1,*': 'on', '2,*': 'ok', '3,*': 'ok' }
const TOP = { '0,*': 'on', '1,*': 'on' }, BOTTOM = { '2,*': 'ok', '3,*': 'ok' }
const nodes = {
  q: { at: P(-2.8, 3.64), kind: 'matrix', rows: column(Q), label: 'query' },
  K: { at: P(0, 3.64), kind: 'matrix', cw: CW, rows: columns(KEYS), label: 'keys' },
  V: { at: P(0, 3.64), kind: 'matrix', cw: CW, rows: columns(VALUES), label: 'values' },
  sortie: { at: P(-2.8, 3.64), kind: 'matrix', cw: 44, rows: column(CAT), label: 'collés' },
  s: { at: P(0, 5.3), kind: 'matrix', cw: CW, rows: [scores(0, 4)], label: 'scores q · k' },
  poids: { at: P(0, 8.9), kind: 'chart', w: 4 * CW / 44, h: 2.6, x: [0.5, 4.5], y: [0, 1], ticks: { y: [0.5, 1] }, label: 'poids de « son »' },
  Wo: { at: P(-0.7, 3.64), kind: 'matrix', rows: WO, label: 'W_o' },
  fin: { at: P(1.45, 3.64), kind: 'matrix', cw: 48, rows: column(FIN), label: 'sortie' },
  tailles: { at: P(0, 6), kind: 'chart', w: 4 * CW / 44, h: 4.4, x: [0.5, 4.5], y: [-30, 150], ticks: { y: [64, 128] }, label: 'taille d\'une tête' },
}
IDS.forEach((id, n) => { nodes[id] = { at: P((n - 1.5) * STEP, 0), kind: 'token', text: WORDS[n] } })
const GRID = [...IDS, 'q', 'K', 's'], ASK = { son: 'hot' }
const SIZES = [['768 ÷ 12', 64], ['1024 ÷ 16', 64], ['2048 ÷ 16', 128], ['8192 ÷ 64', 128]]
window.SCENE = {
  nodes,
  links: [['sortie', 'Wo', false, '×'], ['Wo', 'fin', false, '=']],
  metrics: ['Têtes', 'd_head', '« son » regarde'],
  legend: { 'tête 1': '#1d5fbf', 'tête 2': '#2e7d32', 'le token qui demande': '#c4242a' },
  steps: [
    { name: 'Un mot, deux liens', text: 'Dans « Léa lit son livre », le <i>token</i> « son » a deux choses à trouver : à qui est le livre (« Léa ») et ce qui est possédé (« livre »). Rappel : l\'attention donne à un token des poids qui font 100 % sur tous les tokens, et il emprunte à chacun selon son poids. Un seul jeu de poids pour deux questions : voilà le problème.',
      show: IDS, state: ASK, badge: { son: 'à qui ? quoi ?' },
      metrics: { Têtes: '–', d_head: '–', '« son » regarde': '–' } },
    { name: 'Une question, quatre réponses', text: '« son » pose sa question avec un vecteur <i>query</i>, q = [2, 0, 0, 2]. Chaque token répond par un vecteur <i>key</i> : sa colonne dans la grille. Le score est le produit scalaire q · k. Pour « Léa » : 2 × 2 + 0 × 1 + 0 × 0 + 2 × 0 = <b>4</b>. Pour « livre » : 0 + 0 + 0 + 2 × 2 = <b>4</b>. Tous ces vecteurs sont un exemple inventé, en 4 dimensions.',
      show: GRID, state: ASK,
      metrics: { Têtes: '1', d_head: '4' } },
    { name: 'Une tête : un partage flou', text: 'Avec une seule tête, on divise les scores par √4 = 2 (la racine du nombre de dimensions) : 2, 1, 0, 2. Puis <i>softmax</i> : chaque score s devient e<sup>s</sup> (e ≈ 2,718), divisé par la somme des quatre. Résultat : <b>40 %</b> pour « Léa » et <b>40 %</b> pour « livre ». Les deux liens sont fondus en une seule moyenne.',
      show: [...GRID, 'poids'], state: ASK, chart: { poids: bars(ONE, 'grey') },
      metrics: { '« son » regarde': ['40 % et 40 %', 'bad'] } },
    { name: 'Couper en deux têtes', text: 'L\'idée du <i>multi-head attention</i> : couper chaque vecteur en morceaux, et laisser chaque morceau faire sa propre attention. Ici 2 têtes (<i>heads</i>) : la tête 1 prend les dimensions 1 et 2, la tête 2 les dimensions 3 et 4. Si d_model est la taille du vecteur d\'un token (ici 4), une tête mesure d_head = d_model ÷ nombre de têtes = 4 ÷ 2 = <b>2</b>.',
      show: GRID, state: ASK, cells: { q: CUT, K: CUT }, rows: { s: [['?', '?', '?', '?']] }, badge: { q: '2 + 2' },
      metrics: { Têtes: '2', d_head: '2', '« son » regarde': '–' } },
    { name: 'Tête 1 : « Léa »', text: 'La tête 1 ne voit que le haut : sa query est [2, 0]. Scores : « Léa » 2 × 2 + 0 × 1 = <b>4</b>, les trois autres 0. On divise par √2 ≈ 1,41, car la tête n\'a que 2 dimensions : 2,83, 0, 0, 0. Softmax : <b>85 %</b> pour « Léa », 5 % pour chacun des autres. Cette tête répond à « à qui ? ».',
      show: [...GRID, 'poids'], state: { ...ASK, lea: 'on' }, cells: { q: TOP, K: TOP, s: { '0,*': 'on' } }, rows: { s: [scores(0, 2)] }, chart: { poids: bars(H1, 'blue') },
      metrics: { '« son » regarde': 'Léa 85 %' } },
    { name: 'Tête 2 : « livre »', text: 'La tête 2 ne voit que le bas : sa query est [0, 2]. Scores : « lit » 2, « livre » <b>4</b>, les autres 0. Après la division par √2 et softmax : <b>73 %</b> pour « livre », 18 % pour « lit », 4 % pour « Léa » et pour « son » (arrondis). Deux têtes, deux jeux de poids, chacun fait 100 % de son côté.',
      show: [...GRID, 'poids'], state: { ...ASK, livre: 'ok' }, cells: { q: BOTTOM, K: BOTTOM, s: { '0,*': 'ok' } }, rows: { s: [scores(2, 4)] }, chart: { poids: [...bars(H1, 'blue', -0.2, 0.36, 0), ...bars(H2, 'green', 0.2, 0.36)] },
      metrics: { '« son » regarde': ['85 % et 73 %', 'good'] } },
    { name: 'Chaque tête rapporte 2 nombres', text: 'Chaque token apporte aussi un vecteur <i>value</i>, coupé pareil. La tête 1 fait la moyenne pesée des moitiés hautes : 0,85 × [4, 0] + 0,05 × [0, 2] + 0,05 × [2, 2] + 0,05 × [0, 4] = <b>[3,5 ; 0,4]</b>, presque la value de « Léa ». La tête 2 fait de même en bas : [3,3 ; 1,5], presque celle de « livre ». On colle les deux bouts : 4 nombres.',
      show: [...IDS, 'V', 'sortie', 'poids'], state: { ...ASK, lea: 'on', livre: 'ok' }, cells: { V: CUT, sortie: CUT }, chart: { poids: [...bars(H1, 'blue', -0.2, 0.36, 0), ...bars(H2, 'green', 0.2, 0.36, 3)] } },
    { name: 'W_o mélange les têtes', text: 'Jusqu\'ici les têtes ne se sont pas parlé. Une dernière matrice apprise, W<sub>o</sub>, les mélange : chaque nombre de la sortie est le produit scalaire d\'une ligne de W<sub>o</sub> avec les 4 nombres collés. Ligne 1, [1, 0, 1, 0] : 3,5 + 3,3 = <b>6,8</b>, du « Léa » et du « livre » dans le même nombre. Ce W<sub>o</sub> est inventé pour que le calcul se voie.',
      show: ['sortie', 'Wo', 'fin'], cells: { sortie: CUT, Wo: { '0,*': 'hot' }, fin: { '0,0': 'hot' } }, badge: { fin: 'nouveau « son »' } },
    { name: 'Plus de têtes, même prix', text: 'Ajouter des têtes ne coûte aucun paramètre : les matrices qui fabriquent q, k et v gardent leur taille, on découpe seulement leur résultat en plus de morceaux. Le dépôt donne les tailles de vrais modèles : 768 ÷ 12 = <b>64</b>, 1024 ÷ 16 = 64, 2048 ÷ 16 = <b>128</b>, 8192 ÷ 64 = 128. d_head tombe presque toujours sur 64 ou 128.',
      show: ['tailles'], chart: { tailles: SIZES.flatMap(([text, size], n) => [{ bar: [n + 1, size], color: 'grey', label: String(size) }, { text: [n + 1, -18], label: text }]) },
      metrics: { Têtes: '12 à 64', d_head: '64 ou 128', '« son » regarde': '–' } },
  ],
}
}
