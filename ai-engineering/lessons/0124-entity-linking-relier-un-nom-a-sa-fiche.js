// The scene of the lesson: entity linking. The two sentences (« Jordan's work on variational inference shaped machine learning. »,
// « Jordan scored 45 points against the Lakers last night. »), the four candidates of « Jordan », their descriptions, their priors
// (0,50 / 0,20 / 0,20 / 0,10) and the formula score = Jaccard + 0,1 × prior are those of the repo's code/main.py.
// Every Jaccard and every score is recomputed from them in .context/calc-0124.py (our own lines, not the repo's code):
// sentence 1: Jaccard 1/17, 1/16, 1/17, 3/14 → scores 0,109 / 0,083 / 0,079 / 0,224 ; sentence 2: Jaccard 1/17, 1/16, 1/17, 1/16 → 0,109 / 0,083 / 0,079 / 0,073.
// « 99 % de désambiguïsation sur 80 % de rappel » is the repo's example; the product 79 % is computed here (the repo rounds it to 80 %).
// Invented for this lesson: the mention « Novalis », a name the base does not hold.
// A word is a token, the knowledge base a database, the candidates a matrix, the scores bars.
// Blue = the mention, green = the right entry (and the words that point to it), red = a wrong choice. P(column, row): a place on screen.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const COL = 76.2, wide = (text) => Math.max(44, text.length * 8.5 + 26)
const nodes = { m: { at: P(0.35, 0), kind: 'token', text: 'Jordan' }, nil: { at: P(0.35, 0), kind: 'token', text: 'Novalis' } }
// a row of words, left-aligned under « Jordan », 10 px apart
const row = (key, words, r) => words.reduce((left, text, n) => { nodes[key + n] = { at: P((left + wide(text) / 2) / COL, r), kind: 'token', text }; return left + wide(text) + 10 }, -12)
row('a', ['\'s', 'work', 'on', 'variational'], 2.0); row('a4', ['inference', 'shaped', 'machine', 'learning'], 3.15)
row('b', ['scored', '45', 'points', 'against'], 2.0); row('b4', ['the', 'Lakers', 'last', 'night'], 3.15)
const ids = (key) => ['m', ...[0, 1, 2, 3].flatMap((n) => [key + n, key + '4' + n])]
const S1 = ids('a'), S2 = ids('b')
const HEAD = ['fiche', 'prior', 'Jaccard', 'score'], NAMES = ['basketteur', 'pays', 'acteur', 'chercheur']
const cands = (...columns) => ({ cands: [HEAD, ...NAMES.map((name, n) => [name, ...[0, 1, 2].map((c) => columns[c]?.[n] ?? '')])] })
const PRIOR = ['0,50', '0,20', '0,20', '0,10'], JAC = ['0,059', '0,063', '0,059', '0,214'], SCORE = ['0,109', '0,083', '0,079', '0,224']
const names = NAMES.map((label, n) => ({ text: [n + 0.5, -0.03], label }))
nodes.db = { at: P(3.0, -0.3), kind: 'database', label: 'Base (KB)' }
nodes.cands = { at: P(2.4, 7.25), kind: 'matrix', cw: 92, rows: [HEAD, ...NAMES.map((name) => [name, '', '', ''])], label: 'Candidats' }
nodes.bars = { at: P(2.4, 7.0), kind: 'chart', w: 8.4, h: 3.2, x: [0, 4], y: [0, 0.25], ticks: { y: [0.1, 0.2] }, axes: { y: 'score' } }
nodes.pipe = { at: P(2.4, 7.0), kind: 'chart', w: 8.4, h: 3.2, x: [0, 3], y: [0, 100], ticks: { y: [50, 100] }, axes: { y: '%' } }
window.SCENE = {
  nodes,
  links: [['m', 'db'], ['nil', 'db']],
  metrics: ['Candidats', 'Meilleur score', 'Fiche choisie'],
  legend: { 'la mention': '#1d5fbf', 'bonne fiche': '#2e7d32', 'mauvais choix': '#c4242a' },
  steps: [
    { name: 'Jordan, mais lequel ?', text: 'Phrase du dépôt : « Jordan\'s work on variational inference shaped machine learning. » La NER (leçon sur les entités nommées) dit que « Jordan » est une personne. Elle ne dit pas laquelle : le basketteur, l\'acteur, le chercheur ? L\'<i>entity linking</i> rattache une mention à une seule fiche d\'une base de connaissances (<i>knowledge base</i>, KB), comme Wikipedia ou Wikidata.',
      show: S1, state: { m: 'on' }, badge: { m: 'PER' },
      metrics: { Candidats: '–', 'Meilleur score': '–', 'Fiche choisie': '–' } },
    { name: 'D\'abord, les candidats', text: 'Première étape, <i>candidate generation</i> : on cherche le mot « jordan » dans un <i>alias index</i>, une table qui donne, pour chaque nom écrit, les fiches qui peuvent porter ce nom. La base du dépôt en rend quatre : Michael Jordan le basketteur, la Jordanie, l\'acteur Michael B. Jordan et le chercheur Michael I. Jordan.',
      show: [...S1, 'db', 'cands'], state: { m: 'on' }, badge: { db: 'alias « jordan »' }, rows: cands(),
      metrics: { Candidats: '4' } },
    { name: 'Le prior : la fiche la plus courante', text: 'Chaque candidat a un <i>prior</i> : la part des fois où ce nom, dans des textes déjà reliés, désigne cette fiche. Ici 0,50 pour le basketteur, 0,10 pour le chercheur. Choisir le plus courant sans lire la phrase donne le basketteur. C\'est souvent juste, et faux ici : la phrase parle de <i>machine learning</i>.',
      show: [...S1, 'db', 'cands'], state: { m: 'on' }, rows: cands(PRIOR), cells: { cands: { '1,*': 'hot' } },
      metrics: { 'Fiche choisie': ['basketteur', 'bad'] } },
    { name: 'Le contexte : les mots en commun', text: 'Deuxième étape, la <i>disambiguation</i> : comparer la phrase à la description de chaque fiche. Le <i>Jaccard</i> compte les mots communs, divisés par tous les mots différents des deux textes. Chercheur : 3 mots communs (jordan, machine, learning) sur 14, soit 0,214. Basketteur : 1 seul (jordan) sur 17, soit 0,059.',
      show: [...S1, 'cands'], state: { m: 'on', a42: 'ok', a43: 'ok' }, rows: cands(PRIOR, JAC), cells: { cands: { '4,2': 'ok' } },
      metrics: { 'Fiche choisie': '–' } },
    { name: 'Le score : contexte + 0,1 × prior', text: 'Le dépôt additionne les deux : score = Jaccard + 0,1 × prior. Basketteur : 0,059 + 0,050 = 0,109. Chercheur : 0,214 + 0,010 = <b>0,224</b>. Le chercheur gagne : deux mots de contexte pèsent plus que toute la célébrité du basketteur.',
      show: [...S1, 'bars'], state: { m: 'on', a42: 'ok', a43: 'ok' },
      chart: { bars: [...SCORE.map((label, n) => ({ bar: [n + 0.5, Number(label.replace(',', '.'))], color: n === 3 ? 'green' : 'white', label })), ...names] },
      metrics: { 'Meilleur score': '0,224', 'Fiche choisie': ['chercheur', 'good'] } },
    { name: 'Quand le contexte se tait', text: 'Autre phrase du dépôt : « Jordan scored 45 points against the Lakers last night. » Aucun mot en commun avec les descriptions, à part « jordan » : les quatre Jaccard sont collés, de 0,059 à 0,063 (barres grises). Seul le prior départage, et il a raison : basketteur, 0,109. Revers : dans un article sur le chercheur sans mot commun, il dirait aussi « basketteur ». C\'est le <i>popularity bias</i>.',
      show: [...S2, 'bars'], state: { m: 'on' },
      chart: { bars: [...[0.059, 0.063, 0.059, 0.063].map((y, n) => ({ bar: [n + 0.32, y], width: 0.3, color: 'grey' })), ...['0,109', '0,083', '0,079', '0,073'].map((label, n) => ({ bar: [n + 0.68, Number(label.replace(',', '.'))], width: 0.3, color: n ? 'white' : 'green', label })), ...names, { text: [2.6, 0.2], label: 'gris : Jaccard seul' }] },
      metrics: { 'Meilleur score': '0,109', 'Fiche choisie': ['basketteur', 'good'] } },
    { name: 'NIL : aucune fiche', text: 'Exemple inventé : « Novalis », une entreprise créée le mois dernier. L\'index ne rend aucun candidat. La bonne réponse est <b>NIL</b> : « pas dans la base ». Un système qui répond toujours quelque chose colle une fausse fiche à chaque nom nouveau ; on lui donne donc le droit de dire NIL, aussi quand le meilleur score est trop bas.',
      show: ['nil', 'db', 'cands'], state: { nil: 'on' }, badge: { nil: 'NIL', db: '0 candidat' },
      rows: { cands: [HEAD, ['aucune', '–', '–', '–'], ['', '', '', ''], ['', '', '', ''], ['', '', '', '']] },
      metrics: { Candidats: ['0', 'bad'], 'Meilleur score': '–', 'Fiche choisie': 'NIL' } },
    { name: 'Deux mesures, un produit', text: 'On mesure les deux étapes à part. Le rappel des candidats : la bonne fiche est-elle dans la liste ? La justesse de la désambiguïsation : quand elle y est, est-elle choisie ? L\'exemple du dépôt : 80 % de rappel, 99 % de justesse. Le tout vaut 0,80 × 0,99 = <b>79 %</b> : une fiche absente des candidats ne peut pas être choisie.',
      show: ['m', 'db', 'pipe'], state: { m: 'on' },
      chart: { pipe: [{ bar: [0.5, 80], label: '80 %' }, { bar: [1.5, 99], label: '99 %' }, { bar: [2.5, 79.2], label: '79 %' }, { text: [0.5, -12], label: 'candidats' }, { text: [1.5, -12], label: 'choix' }, { text: [2.5, -12], label: 'le tout' }] },
      metrics: { Candidats: '–', 'Meilleur score': '–', 'Fiche choisie': '–' } },
  ],
}
}
