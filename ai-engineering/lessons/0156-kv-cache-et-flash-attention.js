// The scene of the lesson: the model has written « Le chat dort ici » one token at a time, and « ici » must now look at the four tokens.
// The mechanisms are the repo's (its code/main.py): the KV cache (each token's key and value computed once and kept; the count
// 1 + 2 + … + N against N, 55 against 10 for N = 10, 5050 against 100 for N = 100), the size of the cache
// (2 × KV heads × d_head × bytes per number, per token and per layer) and Flash Attention's softmax by tiles with running sums.
// The vectors are an invented example (2 numbers per key, 1 per value, one head, no division by √d): the keys, the values and the
// queries below; every figure of the sentence is computed from them. Two simplifications, said in the text: the score is q · k without
// the division by √d, and the running sum is kept without the running maximum the real kernel also keeps.
// The figures of step 6 (8 KV heads, d_head 128, 80 layers, 10 GiB at 32K tokens, 40 GiB at 128K, the 40 GB card) and the two
// memory speeds of step 8 are the repo's lesson's.
// The picture: the words as tokens; under each its key then its value, a column of the grid; the scores as a row; the weights as bars
// under each token; the two bills as curves. Blue is what is computed at this step, green what is kept and read again, red what is wasted.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const CW = 80, STEP = CW / (2 * Math.cos(Math.PI / 6) * 44)
const WORDS = ['Le', 'chat', 'dort', 'ici'], IDS = ['le', 'chat', 'dort', 'ici']
const KEYS = [[2, 0], [1, -1], [0, 1], [1, 2]], VALUES = [1, 0, 2, 4], QUERIES = [[1, 0], [0, 1], [2, 1], [1, 1]], Q = QUERIES[3]
const dot = (q, k) => q[0] * k[0] + q[1] * k[1]
const S = KEYS.map((k) => dot(Q, k)), E = S.map(Math.exp), SUM = E.reduce((a, b) => a + b), WEIGHTS = E.map((v) => v / SUM)
const r2 = (v) => Math.round(v * 100) / 100, pct = (v) => Math.round(v * 100) + ' %'
const TILE1 = [r2(E[0] + E[1]), r2(E[0] * VALUES[0] + E[1] * VALUES[1])], TILE2 = [r2(SUM), r2(E.reduce((sum, v, n) => sum + v * VALUES[n], 0))]
const TABLE = QUERIES.map((q, i) => KEYS.map((k, j) => (j <= i ? dot(q, k) : '')))
const naive = (n) => n * (n + 1) / 2
const LAYER = 2 * 8 * 128 * 2, GIB = (tokens) => LAYER * 80 * tokens / 2 ** 30
const nodes = {
  q: { at: P(-2.8, 2.3), kind: 'matrix', rows: Q.map((v) => [v]), label: 'query' },
  K: { at: P(0, 2.3), kind: 'matrix', cw: CW, rows: [0, 1].map((d) => KEYS.map((k) => k[d])), label: 'keys' },
  V: { at: P(0, 3.7), kind: 'matrix', cw: CW, rows: [VALUES], label: 'values' },
  s: { at: P(0, 5.2), kind: 'matrix', cw: CW, rows: [S], label: 'scores q · k' },
  run: { at: P(-3.15, 5.6), kind: 'matrix', cw: 58, rows: [[0], [0]], label: 'sommes' },
  poids: { at: P(0, 8.8), kind: 'chart', w: 4 * CW / 44, h: 2.4, x: [0.5, 4.5], y: [0, 1], ticks: { y: [0.5, 1] }, label: 'poids de « ici »' },
  table: { at: P(0, 3.7), kind: 'matrix', cw: CW, rows: TABLE, label: 'scores N × N' },
  cout: { at: P(0, 7.8), kind: 'chart', w: 7.4, h: 5.4, x: [0, 10.8], y: [0, 62], ticks: { x: [2, 4, 6, 8, 10], y: [10, 55] }, axes: { x: 'tokens générés', y: 'calculs de K, V' } },
  mem: { at: P(0, 7.8), kind: 'chart', w: 7.4, h: 5.4, x: [0, 140], y: [0, 50], ticks: { x: [32, 64, 128], y: [10, 20, 40] }, axes: { x: 'milliers de tokens', y: 'Gio' } },
}
IDS.forEach((id, n) => { nodes[id] = { at: P((n - 1.5) * STEP, 0), kind: 'token', text: WORDS[n] } })
const weights = WEIGHTS.map((v, n) => ({ bar: [n + 1, v], color: n === 3 ? 'blue' : 'grey', label: pct(v) }))
const ALL = { '*,0': 'hot', '*,1': 'hot', '*,2': 'hot', '*,3': 'hot' }, KEPT = { '*,0': 'ok', '*,1': 'ok', '*,2': 'ok', '*,3': 'on' }
const ASK = { ici: 'on' }, SENTENCE = [...IDS, 'q', 'K', 'V']
window.SCENE = {
  nodes,
  metrics: ['K, V calculés', 'Comparaisons q · k', 'Mémoire'],
  legend: { 'calculé à cette étape': '#1d5fbf', 'gardé, relu': '#2e7d32', 'gaspillé': '#c4242a' },
  steps: [
    { name: 'Un token à la fois', text: 'Un modèle écrit un <i>token</i> (morceau de mot) à la fois, et repasse tout le texte à chaque fois. Rappel : dans l\'attention, chaque token fabrique une <i>key</i> (son étiquette) et une <i>value</i> (ce qu\'il apporte) ; le dernier token pose sa question, la <i>query</i>, à toutes les keys. Ici « Le chat dort ici » : sous chaque token, sa key (2 nombres) et sa value (1 nombre). Un exemple inventé.',
      show: SENTENCE, state: ASK, badge: { ici: 'dernier token' },
      metrics: { 'K, V calculés': '–', 'Comparaisons q · k': '–', Mémoire: '–' } },
    { name: 'Sans cache : tout refaire', text: 'Le décodeur naïf recalcule la key et la value de <b>tous</b> les tokens à chaque nouveau token. Quand « Le » était seul : 1 calcul. À « chat » : 2. À « dort » : 3. À « ici » : 4. En tout 1 + 2 + 3 + 4 = <b>10</b> calculs pour 4 tokens, et « Le » a été refait 4 fois.',
      show: SENTENCE, cells: { K: ALL, V: ALL }, badge: { le: '4 fois', chat: '3 fois', dort: '2 fois', ici: '1 fois' },
      metrics: { 'K, V calculés': ['10', 'bad'] } },
    { name: 'Le passé ne bouge pas', text: 'Or un token ne regarde que ceux d\'avant lui. Ajouter « ici » ne change donc rien à « Le », « chat » ou « dort » : leur key et leur value sortent identiques à chaque fois. Le <i>KV cache</i> les garde en mémoire. À chaque nouveau token on ne calcule plus qu\'<b>une</b> colonne, la sienne, et on la range avec les autres : 4 calculs au lieu de 10.',
      show: SENTENCE, state: ASK, cells: { K: KEPT, V: KEPT }, badge: { le: '1 fois', chat: '1 fois', dort: '1 fois', ici: '1 fois' },
      metrics: { 'K, V calculés': ['4', 'good'] } },
    { name: 'Une query contre le cache', text: 'Reste la question de « ici » : q = [1 ; 1]. Score de chaque token : q · key, soit 2, 0, 1 et 1 × 1 + 1 × 2 = <b>3</b> (la division par √d est sautée ici). Le <i>softmax</i> (e<sup>score</sup> ÷ somme des e<sup>score</sup>, e ≈ 2,718) donne 24 %, 3 %, 9 % et <b>64 %</b>. Sortie : les values pesées par ces poids, ≈ 3,0. Ces 4 comparaisons restent à faire, cache ou pas : le cache économise les keys et les values, pas les comparaisons.',
      show: [...SENTENCE, 's', 'poids'], state: ASK, cells: { K: KEPT, V: KEPT, s: { '0,*': 'on' } }, chart: { poids: weights },
      metrics: { 'Comparaisons q · k': '4' } },
    { name: 'La facture : 55 contre 10', text: 'Pour N tokens, sans cache : 1 + 2 + … + N = N × (N + 1) ÷ 2 calculs de K et V, une courbe qui se redresse. Avec cache : N, une droite. Pour 10 tokens, <b>55</b> contre <b>10</b>. Pour 100 tokens, 5 050 contre 100 : cinquante fois moins. Plus la réponse est longue, plus le cache paie.',
      show: ['cout'],
      chart: { cout: [{ fn: naive, color: 'red' }, { fn: (n) => n, color: 'green' }, { dot: [10, 55], color: 'red' }, { text: [9.7, 56], label: 'sans cache : 55', color: 'red', anchor: 'end' }, { dot: [10, 10], color: 'green' }, { text: [9.8, 17], label: 'avec cache : 10', color: 'green', anchor: 'end' }] },
      metrics: { 'K, V calculés': '55 → 10', 'Comparaisons q · k': '55' } },
    { name: 'Le prix : la mémoire', text: 'Le cache se paie en mémoire GPU. Par token et par couche : 2 (K et V) × têtes KV × nombres par tête × octets par nombre. Pour Llama 3 70B, d\'après le dépôt : 2 × 8 × 128 × 2 = 4 096 octets, fois 80 couches = 320 Kio par token. À 32 768 tokens de contexte : <b>10 Gio</b>. À 131 072 : <b>40 Gio</b>, à peu près toute une carte graphique de 40 Go, pour une seule conversation.',
      show: ['mem'],
      chart: { mem: [{ seg: [[0, 40], [140, 40]], dash: true, color: 'red', label: 'carte de 40 Go' }, { fn: (k) => GIB(k * 1024), color: 'ink' }, { dot: [32, GIB(32768)], color: 'green' }, { text: [37, 5.5], label: '10 Gio', color: 'green', anchor: 'start' }, { dot: [128, GIB(131072)], color: 'red' }, { text: [126, 45], label: '40 Gio', color: 'red', anchor: 'end' }] },
      metrics: { 'K, V calculés': '–', 'Comparaisons q · k': '–', Mémoire: ['10 Gio à 32K', 'bad'] } },
    { name: 'Autre gaspillage : le tableau N × N', text: 'Deuxième problème, dans l\'attention elle-même. Quand le modèle lit un texte d\'un coup, chaque token pose sa question à ceux d\'avant : un tableau de N × N scores. L\'attention classique l\'écrit en entier dans la grande mémoire du GPU, le relit pour le softmax, réécrit, relit. Pour 4 tokens, 16 cases ; pour 2 000 tokens, 4 millions. Ces allers-retours coûtent plus de temps que le calcul.',
      show: [...IDS, 'table'], cells: { table: ALL },
      metrics: { Mémoire: ['N × N cases', 'bad'] } },
    { name: 'Flash Attention : une tuile', text: '<i>Flash Attention</i> découpe le travail en tuiles assez petites pour la mémoire rapide de la puce, dix fois plus rapide d\'après le dépôt. Reprenons « ici » avec des tuiles de 2 tokens. Tuile 1, « Le » et « chat », scores 2 et 0 : on ne garde que deux sommes. Somme des e<sup>score</sup> : 7,39 + 1 = <b>8,39</b>. Somme des e<sup>score</sup> × value : 7,39 × 1 + 1 × 0 = <b>7,39</b>. Puis on oublie la tuile.',
      show: [...IDS, 'V', 's', 'run'], state: ASK, cells: { V: { '0,0': 'on', '0,1': 'on' }, s: { '0,0': 'on', '0,1': 'on' }, run: { '*,0': 'ok' } }, rows: { run: [[TILE1[0]], [TILE1[1]]] },
      metrics: { Mémoire: '1 tuile + 2 sommes' } },
    { name: 'Tuile 2 : le même résultat', text: 'Tuile 2, « dort » et « ici », scores 1 et 3 : la première somme gagne 2,72 + 20,09 et passe à <b>31,19</b> ; la seconde gagne 2,72 × 2 + 20,09 × 4 et passe à <b>93,17</b>. Sortie : 93,17 ÷ 31,19 ≈ <b>3,0</b>, la même qu\'en un bloc. Ce n\'est pas une approximation, et le tableau entier n\'a jamais été écrit. Le vrai code garde aussi le plus grand score vu, pour que e<sup>score</sup> ne déborde pas.',
      show: [...IDS, 'V', 's', 'run', 'poids'], state: ASK, cells: { V: { '0,2': 'on', '0,3': 'on' }, s: { '0,2': 'on', '0,3': 'on' }, run: { '*,0': 'ok' } }, rows: { run: [[TILE2[0]], [TILE2[1]]] }, chart: { poids: weights },
      metrics: { Mémoire: ['1 tuile + 2 sommes', 'good'] } },
  ],
}
}
