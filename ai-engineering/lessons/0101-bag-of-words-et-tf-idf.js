// The scene of the lesson. The three documents (the cat sat / the dog sat / the cat ran) are the example of the repo's lesson, with its formulas:
// TF = count / length of the document, IDF = ln((N + 1) / (df + 1)) + 1, then each row divided by its L2 length.
// The repo prints no figure for them; recomputed here: df 3, 2, 2, 1, 1; IDF 1, 1.288, 1.288, 1.693, 1.693;
// TF-IDF of d2 [0.333, 0, 0.429, 0.564, 0], length 0.784, normalized [0.425, 0, 0.548, 0.720, 0];
// cosines d1–d2 0.544 and d2–d3 0.181 (0.667 and 0.333 on the raw counts).
// The last step, « dog bites man » / « man bites dog », is an invented example.
// Words are tokens, the count table a matrix whose first row names the columns, the weights bars standing above the column of their word
// (the charts' x range is set so that word k falls on matrix column k).
// Red is « the », the word every document holds; green the words one document holds; white bars are plain counts, blue ones TF-IDF; a blue cell is what is being read.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const VOCAB = ['the', 'cat', 'sat', 'dog', 'ran'], HEAD = ['', ...VOCAB], TONE = ['red', 'grey', 'grey', 'green', 'green']
const DOCS = [['the', 'cat', 'sat'], ['the', 'dog', 'sat'], ['the', 'cat', 'ran']]
const EMPTY = [HEAD, ['d1', '', '', '', '', ''], ['d2', '', '', '', '', ''], ['d3', '', '', '', '', '']]
const COUNTS = [HEAD, ['d1', 1, 1, 1, 0, 0], ['d2', 1, 0, 1, 1, 0], ['d3', 1, 1, 0, 0, 1]]
const UNIT = [HEAD, ['d1', '0,481', '0,620', '0,620', '0', '0'], ['d2', '0,425', '0', '0,548', '0,720', '0'], ['d3', '0,425', '0,548', '0', '0', '0,720']]
const tokens = {}
DOCS.forEach((doc, r) => {
  tokens['l' + r] = { at: G(-2.55, 1.2 + r * 1.05), kind: 'token', text: 'd' + (r + 1), color: 'grey' }
  doc.forEach((word, c) => { tokens['t' + r + c] = { at: G(-0.85 + c * 1.7, 1.2 + r * 1.05), kind: 'token', text: word } })
})
;[['A', 'dog', 'bites', 'man'], ['B', 'man', 'bites', 'dog']].forEach(([id, ...doc], r) => {
  tokens['m' + r] = { at: G(-2.55, 1.7 + r * 1.05), kind: 'token', text: id, color: 'grey' }
  doc.forEach((word, c) => { tokens['u' + r + c] = { at: G(-0.85 + c * 1.7, 1.7 + r * 1.05), kind: 'token', text: word } })
})
const CORPUS = Object.keys(tokens).filter((id) => id[0] === 'l' || id[0] === 't'), PAIR = Object.keys(tokens).filter((id) => id[0] === 'm' || id[0] === 'u')
const D2 = { t10: 'on', t11: 'on', t12: 'on' }
const under = (names, y) => names.map((label, k) => ({ text: [k + 1, y], label, color: 'grey' }))
const say = (x, y, label, color = 'grey') => ({ text: [x, y], label, color, anchor: 'end' })
const fr = (v) => (v ? v.toFixed(3).replace('.', ',') : '')
// one bar per word, in the word's colour; dx shifts it when a white bar of counts stands beside it
const bars = (values, labels, dx = 0, width = 0.6) => values.map((v, k) => ({ bar: [k + 1 + dx, v], width, label: labels[k], color: TONE[k] }))
const DF = [3, 2, 2, 1, 1], IDF = DF.map((d) => Math.log(4 / (d + 1)) + 1)
const plain = (labelled) => DF.map((d, k) => ({ bar: [k + (labelled ? 1 : 0.8), d], width: labelled ? 0.5 : 0.34, label: labelled ? String(d) : '', color: 'white' }))
const W2 = [1, 0, 1, 1, 0].map((c, k) => c / 3 * IDF[k]), LEN = Math.hypot(...W2), N2 = W2.map((w) => w / LEN)
// a pair of bars per pair of documents: white on the raw counts, blue on TF-IDF
const pairs = (list) => list.flatMap(([raw, weighted], k) => [{ bar: [k + 0.8, raw], width: 0.34, label: raw.toFixed(2).replace('.', ','), color: 'white' }, { bar: [k + 1.2, weighted], width: 0.34, label: weighted.toFixed(2).replace('.', ','), color: 'blue' }])
const BOX = { at: G(0, 3.6), kind: 'chart', w: 7, h: 3.4 }, OVER = [1 - 76 / 52, 1 - 76 / 52 + 308 / 52]
window.SCENE = {
  nodes: {
    ...tokens,
    bow: { at: G(0, 7.35), kind: 'matrix', cw: 52, rows: EMPTY },
    same: { at: G(0, 7.35), kind: 'matrix', cw: 52, rows: [['', 'dog', 'bites', 'man'], ['A', 1, 1, 1], ['B', 1, 1, 1]] },
    freq: { ...BOX, x: OVER, y: [0, 4.4], ticks: { y: [1, 2, 3] } },
    weights: { ...BOX, x: OVER, y: [0, 1.1], ticks: { y: [0.25, 0.5, 0.75] } },
    cos: { ...BOX, x: [0.4, 3.6], y: [0, 1.35], ticks: { y: [0.5, 1] }, draw: under(['d1–d2', 'd1–d3', 'd2–d3'], -0.19) },
  },
  metrics: ['« the » dans d2', '« dog » dans d2', 'Cosinus d2–d3'],
  steps: [
    { name: 'Trois phrases, zéro nombre', text: 'Un modèle ne calcule que sur des nombres, et il lui faut une liste de même longueur pour chaque texte, court ou long. Voici trois phrases, d1, d2 et d3, déjà découpées en <i>tokens</i> (ici, les mots un par un). Comment en faire trois listes de nombres comparables ?',
      show: CORPUS,
      metrics: { '« the » dans d2': '–', '« dog » dans d2': '–', 'Cosinus d2–d3': '–' } },
    { name: 'Le vocabulaire : cinq colonnes', text: 'On relève chaque mot différent, dans l\'ordre où on le rencontre : the, cat, sat, dog, ran. C\'est le <b>vocabulaire</b>. Il a 5 mots : chaque phrase deviendra donc une ligne de 5 nombres, une colonne par mot.',
      show: [...CORPUS, 'bow'], cells: { bow: { '0,*': 'on' } } },
    { name: 'Compter : le bag of words', text: 'Dans chaque case, combien de fois ce mot est dans cette phrase. d2, « the dog sat », donne <b>[1, 0, 1, 1, 0]</b>. C\'est le <i>bag of words</i> (sac de mots) : on garde les comptes, on jette l\'ordre. « sat dog the » donnerait exactement la même ligne.',
      show: [...CORPUS, 'bow'], rows: { bow: COUNTS }, cells: { bow: { '2,*': 'on' } }, state: D2,
      metrics: { '« the » dans d2': '1', '« dog » dans d2': '1' } },
    { name: '« the » est partout', text: 'Dans d2, « the » et « dog » comptent autant : 1 chacun. Pourtant « the » est dans les trois phrases et ne distingue rien. On compte donc, pour chaque mot, dans combien de documents il apparaît : sa <i>document frequency</i>, <b>df</b>. the : 3 ; cat et sat : 2 ; dog et ran : 1.',
      show: ['bow', 'freq'], rows: { bow: COUNTS }, cells: { bow: { '*,1': 'hot', '*,4': 'ok', '*,5': 'ok' } },
      chart: { freq: [...plain(true), say(OVER[1], 4.1, 'df : nombre de documents')] } },
    { name: 'IDF : le mot rare pèse plus', text: 'De df on tire un poids qui monte quand le mot se fait rare, l\'<i>inverse document frequency</i> : <b>IDF = ln((N + 1) / (df + 1)) + 1</b>, avec N = 3 documents et ln la touche de la calculatrice. the : ln(4/4) + 1 = <b>1</b>. cat, sat : ln(4/3) + 1 = <b>1,29</b>. dog, ran : ln(4/2) + 1 = <b>1,69</b>. Les « + 1 » évitent une division par zéro et un poids nul.',
      show: ['bow', 'freq'], rows: { bow: COUNTS }, cells: { bow: { '*,1': 'hot', '*,4': 'ok', '*,5': 'ok' } },
      chart: { freq: [...plain(false), ...bars(IDF, ['1', '1,29', '1,29', '1,69', '1,69'], 0.2, 0.34), say(OVER[1], 4.1, 'blanc : df · couleur : IDF')] },
      metrics: { '« the » dans d2': 'IDF 1', '« dog » dans d2': 'IDF 1,69' } },
    { name: 'TF × IDF, pour d2', text: 'La <i>term frequency</i>, <b>TF</b>, est le compte divisé par la longueur de la phrase : dans d2, 1/3 = 0,333 pour chaque mot présent. On multiplie par l\'IDF. the : 0,333 × 1 = <b>0,333</b>. sat : 0,333 × 1,29 = <b>0,429</b>. dog : 0,333 × 1,69 = <b>0,564</b>. Même compte au départ, mais « dog », que d2 est seule à contenir, pèse maintenant le plus.',
      show: ['bow', 'weights'], rows: { bow: COUNTS }, cells: { bow: { '2,*': 'on' } },
      chart: { weights: [...bars(W2, W2.map(fr)), say(OVER[1], 1.03, 'd2 : TF × IDF')] },
      metrics: { '« the » dans d2': '0,333', '« dog » dans d2': ['0,564', 'good'] } },
    { name: 'Ramener chaque ligne à 1', text: 'Avant de comparer deux lignes, on les met à la même taille : sinon le résultat dépendrait de la grosseur des nombres, pas seulement des mots partagés. On divise chaque ligne par sa longueur, la racine de la somme des carrés : pour d2, √(0,333² + 0,429² + 0,564²) = 0,784, d\'où <b>[0,425 ; 0 ; 0,548 ; 0,720 ; 0]</b>. C\'est la normalisation <i>L2</i> : toutes les lignes ont maintenant la longueur 1.',
      show: ['bow', 'weights'], rows: { bow: UNIT }, cells: { bow: { '2,*': 'on' } },
      chart: { weights: [...bars(N2, N2.map(fr)), say(OVER[1], 1.03, 'd2 : divisé par 0,784')] },
      metrics: { '« the » dans d2': '0,425', '« dog » dans d2': ['0,720', 'good'] } },
    { name: 'Comparer deux phrases', text: 'Pour deux lignes de longueur 1, on multiplie case par case et on additionne : c\'est la <i>cosine similarity</i>, 1 pour la même direction, 0 pour rien en commun. d1 et d2 partagent the et sat : 0,481 × 0,425 + 0,620 × 0,548 = <b>0,54</b>. d2 et d3 ne partagent que « the » : 0,425 × 0,425 = <b>0,18</b>. Sur les comptes bruts c\'était 0,67 et 0,33 : TF-IDF a retiré son crédit au mot que tout le monde a.',
      show: ['bow', 'cos'], rows: { bow: UNIT }, cells: { bow: { '2,1': 'hot', '3,1': 'hot' } },
      chart: { cos: [...pairs([[2 / 3, 0.5443], [2 / 3, 0.5443], [1 / 3, 0.181]]), say(3.6, 1.26, 'blanc : comptes · bleu : TF-IDF')] },
      metrics: { '« the » dans d2': '0,425', '« dog » dans d2': '0,720', 'Cosinus d2–d3': ['0,18', 'good'] } },
    { name: 'Ce que le sac ne voit pas', text: 'Exemple inventé : « dog bites man » et « man bites dog ». Mêmes mots, mêmes comptes, donc la même ligne et un cosinus de <b>1</b>, alors que le sens est inversé. Le sac ignore aussi que « dog » et « puppy » se ressemblent : ce sont deux colonnes sans rapport. Ce manque, les <i>embeddings</i> de la leçon suivante le comblent.',
      show: [...PAIR, 'same'], cells: { same: { '1,*': 'hot', '2,*': 'hot' } }, badge: { same: 'même ligne : cosinus 1' }, state: { same: 'hot' },
      metrics: { '« the » dans d2': '–', '« dog » dans d2': '–', 'Cosinus d2–d3': ['A–B : 1', 'bad'] } },
  ],
}
}
