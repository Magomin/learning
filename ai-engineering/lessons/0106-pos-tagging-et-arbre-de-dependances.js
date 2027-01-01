// The scene of the lesson: POS tagging, then the dependency tree. The training corpus is the six tagged sentences (26 words, 7 tags)
// of the repo's code/main.py; the two methods (most frequent tag, bigram HMM decoded by Viterbi, counts smoothed with 0,01) are the repo's.
// The sentence « The dog chased mice » is invented for this lesson; every figure is recomputed here from the six sentences with those rules:
// counts of the two tables, the three candidate scores for « chased » (211, 9 and 0,001 millionths), the Viterbi table (natural logs, 4 tags of the 7 shown).
// The tree (chased = root, dog = nsubj, mice = obj, The = det) is an analysis by hand with the usual relation names, not a parser's output.
// Each word is a token with its tag as badge; the counts and the Viterbi scores are a matrix; the candidates are bars; the tree is tokens joined by their links.
// Blue = what the step looks at, green = right or kept, red = wrong. P(column, row): a place on screen.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const WORDS = ['The', 'dog', 'chased', 'mice']
const nodes = {}
WORDS.forEach((text, n) => { nodes['w' + n] = { at: P(n * 1.6, 0), kind: 'token', text } })
const SEEN = [['', 'The', 'dog', 'chased', 'mice'], ['DET', 4, 0, 0, 0], ['NOUN', 0, 1, 0, 1], ['VERB', 0, 0, 0, 0], ['AUX', 0, 0, 0, 0]]
const NEXT = [['↓ puis →', 'DET', 'NOUN', 'VERB', 'AUX'], ['début', 4, 2, 0, 0], ['DET', 0, 5, 0, 0], ['NOUN', 0, 0, 5, 1], ['VERB', 0, 1, 0, 0]]
const BEST = [['', 'The', 'dog', 'chased', 'mice'], ['DET', -0.9, -13.7, -16.5, -21.3], ['NOUN', -7.9, -3.3, -15.6, -13.9], ['VERB', -12.7, -13.5, -10.1, -21.2], ['AUX', -11.2, -12.0, -10.2, -19.7]]
nodes.table = { at: P(2.4, 5.2), kind: 'matrix', cw: 62, rows: SEEN }
nodes.bars = { at: P(2.4, 4.8), kind: 'chart', w: 6, h: 2.8, x: [0, 4.2], y: [0, 280], ticks: { y: [100, 200] }, axes: { y: 'millionièmes' } }
nodes.d2 = { at: P(2.4, 2.3), kind: 'token', text: 'chased' }
nodes.d1 = { at: P(0.6, 4.6), kind: 'token', text: 'dog' }
nodes.d3 = { at: P(4.2, 4.6), kind: 'token', text: 'mice' }
nodes.d0 = { at: P(0, 6.9), kind: 'token', text: 'The' }
const W = ['w0', 'w1', 'w2', 'w3'], TREE = ['d0', 'd1', 'd2', 'd3']
const tags = (list) => Object.fromEntries(W.map((id, n) => [id, list[n]]))
const RIGHT = tags(['DET', 'NOUN', 'VERB', 'NOUN']), allOk = { w0: 'ok', w1: 'ok', w2: 'ok', w3: 'ok' }
window.SCENE = {
  nodes,
  links: [['d2', 'd1', false, 'nsubj'], ['d2', 'd3', false, 'obj'], ['d1', 'd0', false, 'det']],
  metrics: ['Méthode', 'Tags justes', 'Liens de l\'arbre'],
  legend: { 'regardé': '#1d5fbf', 'juste, retenu': '#2e7d32', 'faux': '#c4242a' },
  steps: [
    { name: 'Une étiquette par mot', text: 'Le <i>POS tagging</i> (<i>part of speech</i>, la nature du mot) colle à chaque mot sa catégorie grammaticale : DET pour un déterminant, NOUN pour un nom, VERB pour un verbe. Pour « The dog chased mice », on attend DET, NOUN, VERB, NOUN. Sans ces tags, impossible de ramener « chased » à « chase » ou de trouver qui fait quoi.',
      show: W, badge: RIGHT,
      metrics: { 'Méthode': '–', 'Tags justes': '–', 'Liens de l\'arbre': '–' } },
    { name: 'Le tag le plus fréquent', text: 'Le tagger le plus simple : chaque mot reçoit le tag qu\'il a eu le plus souvent dans les phrases d\'entraînement (ici 6 phrases, 26 mots). « The » y est 4 fois DET, « dog » et « mice » sont NOUN. « chased » n\'y figure pas : il reçoit le tag le plus courant de tous, NOUN (9 mots sur 26). Faux.',
      show: [...W, 'table'], rows: { table: SEEN }, cells: { table: { '*,3': 'hot' } }, badge: { ...tags(['DET', 'NOUN', 'NOUN', 'NOUN']), table: 'mot vu avec ce tag' }, state: { w0: 'ok', w1: 'ok', w2: 'hot', w3: 'ok' },
      metrics: { 'Méthode': 'tag fréquent', 'Tags justes': ['3 sur 4', 'bad'] } },
    { name: 'Compter ce qui suit quoi', text: 'Le mot seul ne suffit pas : on compte aussi quel tag suit quel tag dans les 6 phrases. Après un NOUN viennent 5 fois un VERB, 1 fois un AUX (auxiliaire), 3 fois la fin de phrase, et jamais un autre NOUN. Le tag NOUN pour « chased », juste après « dog », est donc très suspect. (La table montre 4 tags sur 7.)',
      show: [...W, 'table'], rows: { table: NEXT }, cells: { table: { '3,3': 'ok', '3,2': 'hot' } }, badge: { ...tags(['DET', 'NOUN', '?', 'NOUN']), table: 'tag suivi de ce tag' }, state: { w2: 'on' } },
    { name: 'Le score d\'une suite', text: 'Un <i>HMM</i> (<i>Hidden Markov Model</i>) note une suite de tags. À chaque mot il multiplie deux chances : ce tag après le précédent (<i>transition</i>), ce mot sous ce tag (<i>emission</i>). Un compte de 0 est remplacé par 0,01 pour ne pas tout annuler. Pour « chased » entre deux NOUN, VERB donne 0,552 × 0,00193 × 0,199 ≈ 211 millionièmes ; AUX 9 ; NOUN presque 0.',
      show: [...W, 'bars'], badge: tags(['DET', 'NOUN', '?', 'NOUN']), state: { w2: 'on' },
      chart: { bars: [{ bar: [1.5, 211.4], label: '211', color: 'green' }, { bar: [2.5, 8.65], label: '9' }, { bar: [3.5, 0.0013], label: '0,001', color: 'red' }, { text: [1.5, -32], label: 'VERB' }, { text: [2.5, -32], label: 'AUX' }, { text: [3.5, -32], label: 'NOUN' }] },
      metrics: { 'Méthode': 'HMM', 'Tags justes': '–' } },
    { name: 'Viterbi : une table, pas toutes les suites', text: 'Avec 7 tags et 4 mots il y a 7⁴ = 2 401 suites à noter. <i>Viterbi</i> remplit plutôt une table : pour chaque mot et chaque tag, le score du meilleur chemin qui y arrive, tiré de la colonne d\'avant. On additionne des logarithmes au lieu de multiplier de très petits nombres : le moins négatif gagne. Case VERB de « chased » : −3,25 (NOUN de « dog ») − 0,59 (transition) − 6,25 (emission) ≈ −10,1.',
      show: [...W, 'table'], rows: { table: BEST }, cells: { table: { '2,2': 'ok', '3,3': 'on' } }, badge: { ...tags(['DET', 'NOUN', '?', 'NOUN']), table: 'score du meilleur chemin' }, state: { w2: 'on' } },
    { name: 'Remonter le chemin', text: 'À « chased », AUX (−10,2) talonne VERB (−10,1). C\'est « mice » qui tranche : dans les 6 phrases un NOUN suit un VERB 1 fois sur 5, jamais un AUX. On part de la meilleure case de la dernière colonne (NOUN, −13,9) et on remonte d\'où chaque score est venu : NOUN, VERB, NOUN, DET. Les 4 tags sont justes.',
      show: [...W, 'table'], rows: { table: BEST }, cells: { table: { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok', '2,4': 'ok', '4,3': 'hot' } }, badge: { ...RIGHT, table: 'score du meilleur chemin' }, state: allOk,
      metrics: { 'Tags justes': ['4 sur 4', 'good'] } },
    { name: 'L\'arbre de dépendances', text: 'Les tags ne disent pas qui fait quoi. Le <i>dependency parsing</i> donne à chaque mot une seule tête (<i>head</i>), le mot dont il dépend, et nomme le lien. Le verbe « chased » est la racine (ROOT). « dog » est son sujet (nsubj), « mice » son objet (obj), « The » le déterminant (det) de « dog ». 4 mots, donc 3 liens : tous sauf la racine.',
      show: [...W, ...TREE], badge: { ...RIGHT, d2: 'ROOT' }, state: { d2: 'on' },
      metrics: { 'Liens de l\'arbre': '3' } },
    { name: 'Lire l\'arbre', text: 'On lit l\'arbre pour en tirer des faits : sujet, verbe, objet = (dog, chased, mice). C\'est ce qui sert à extraire des informations d\'un texte ou à vérifier une phrase écrite par un LLM. En pratique tu n\'écris pas le parser : une bibliothèque comme spaCy rend pour chaque mot son tag, son lien et sa tête.',
      show: [...W, ...TREE], badge: { ...RIGHT, d2: 'verbe' }, state: { d1: 'ok', d2: 'ok', d3: 'ok' }, link: { 'd2>d1': 'sujet', 'd2>d3': 'objet' }, lit: ['d2>d1', 'd2>d3'] },
  ],
}
}
