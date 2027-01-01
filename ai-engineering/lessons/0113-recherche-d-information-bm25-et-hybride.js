// The scene of the lesson: one question through a hybrid search (BM25, dense, RRF, rerank).
// The formulas and their settings are those of the repo's lesson and code/main.py: BM25 with k1 = 1.5 and b = 0.75,
// IDF = ln(1 + (N − df + 0.5) / (df + 0.5)), RRF = sum of 1 / (60 + rank) with ranks counted from 1; 384 dimensions and « top 30 then top 5 » are its figures too.
// The four documents, the question, the 2-D arrows of the dense step and the order the reranker gives are an INVENTED example; every figure is recomputed from the formulas:
// lengths 4, 8, 4, 4 (mean 5); IDF pump ln 2 = 0.693, fails and e42 ln 3.33 = 1.204;
// term part f × 2.5 / (f + 1.5 × (0.25 + 0.75 × length / 5)): 1.099 for f = 1 in 4 words, 1.619 for f = 4 in 8 words (1.818 at mean length);
// BM25 d4 2.085, d1 1.323, d2 1.122, d3 0; cosines (angles 12°, 18°, 38°, 42° from the question) 0.978, 0.951, 0.788, 0.743;
// RRF over the first 2 of each list: d4 1/61 + 1/62 = 0.0325, d3 1/61 = 0.0164, d1 1/62 = 0.0161.
// Unlike the repo's rank(), a document that scores 0 is not listed by BM25 here: an inverted index never reaches it.
// Words are tokens, the documents and the inverted index matrices, the saturation a curve, the scores bars, the embeddings arrows, the reranker a server.
// Blue is BM25 (the words), yellow the dense search (the meaning), green what is kept, red what is missed.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const DOCS = ['d1 · e42 means low pressure', 'd2 · pump 1 pump 2 pump 3 pump 4', 'd3 · circulator stopped check fuse', 'd4 · pump fails when dry']
const QUERY = ['q', 'qp', 'qf', 'qe']
const part = (norm) => (f) => f * 2.5 / (f + 1.5 * norm)
const rad = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)]
const arrow = (deg, label, color) => ({ arrow: [[0, 0], rad(deg)], label, color })
const under = (names, y) => names.map((label, k) => ({ text: [k + 1, y], label, color: 'grey' }))
const BOX = { at: G(0, 7.2), kind: 'chart', w: 7, h: 4.6 }
window.SCENE = {
  nodes: {
    q: { at: G(-2.9, 1.2), kind: 'token', text: 'question', color: 'grey' },
    qp: { at: G(-0.8, 1.2), kind: 'token', text: 'pump' },
    qf: { at: G(0.9, 1.2), kind: 'token', text: 'fails' },
    qe: { at: G(2.55, 1.2), kind: 'token', text: 'e42' },
    docs: { at: G(0, 5.2), kind: 'matrix', cw: 300, rows: DOCS.map((d) => [d]), label: 'Les quatre fiches' },
    index: { at: G(0, 6.6), kind: 'matrix', cw: 120, rows: [['mot', 'fiches'], ['pump', 'd2, d4'], ['fails', 'd4'], ['e42', 'd1'], ['circulator', 'd3'], ['low', 'd1']], label: 'Inverted index' },
    sat: { ...BOX, x: [0, 6.5], y: [0, 2.9], ticks: { x: [1, 2, 3, 4, 5, 6], y: [1, 2] }, axes: { x: 'f : fois dans la fiche', y: 'note' } },
    bm: { ...BOX, x: [0.3, 4.7], y: [0, 2.6], ticks: { y: [1, 2] }, draw: under(['d4', 'd1', 'd2', 'd3'], -0.22) },
    vec: { at: G(0, 8), kind: 'chart', w: 6.4, h: 5.6, x: [0, 1.4], y: [0, 1.22] },
    rrf: { at: G(0, 4.6), kind: 'matrix', cw: 78, rows: [['', 'BM25', 'dense', 'RRF'], ['d4', '1/61', '1/62', '0,0325'], ['d3', '–', '1/61', '0,0164'], ['d1', '1/62', '–', '0,0161']] },
    sum: { at: G(0, 8.6), kind: 'chart', w: 6, h: 2.8, x: [0.3, 3.7], y: [0, 0.042], draw: under(['d4', 'd3', 'd1'], -0.0055) },
    pool: { at: G(-2.7, 4), kind: 'matrix', cw: 64, rows: [['d4'], ['d3'], ['d1']], label: 'Candidates' },
    rer: { at: G(0, 4), kind: 'server', color: 'green', label: 'Cross-encoder' },
    top: { at: G(2.7, 4), kind: 'matrix', cw: 64, rows: [['d1'], ['d4'], ['d3']], label: 'Reclassées' },
  },
  links: [['pool', 'rer'], ['rer', 'top']],
  metrics: ['BM25 trouve', 'Dense trouve', 'Après fusion'],
  legend: { 'BM25 (les mots)': '#1d5fbf', 'dense (le sens)': '#b7791f', 'gardé': '#2e7d32', 'manqué': '#c4242a' },
  steps: [
    { name: 'Une question, quatre fiches', text: 'Tu tapes « pump fails e42 » dans la recherche d\'une documentation de quatre fiches, d1 à d4 (exemple inventé). Trois peuvent t\'aider : d4 parle d\'une pompe en panne, d1 explique le code e42, et d3 décrit une pompe arrêtée mais l\'appelle « circulator ». d2 est un catalogue. Dans quel ordre un moteur de recherche va-t-il les sortir ?',
      show: [...QUERY, 'docs'],
      metrics: { 'BM25 trouve': '–', 'Dense trouve': '–', 'Après fusion': '–' } },
    { name: 'L\'index inversé', text: 'Relire toutes les fiches à chaque question serait trop lent. On prépare une fois un <i>inverted index</i> (index inversé) : pour chaque mot, la liste des fiches qui le contiennent. La question n\'ouvre que trois lignes : pump → d2, d4 ; fails → d4 ; e42 → d1. d3 ne partage aucun mot avec la question : elle n\'est même pas candidate.',
      show: [...QUERY, 'index'], cells: { index: { '1,*': 'on', '2,*': 'on', '3,*': 'on', '4,*': 'hot' } }, state: { qp: 'on', qf: 'on', qe: 'on' },
      metrics: { 'BM25 trouve': 'd1, d2, d4' } },
    { name: 'Répéter rapporte de moins en moins', text: 'Il faut maintenant noter les candidates. La recette s\'appelle <b>BM25</b>, la suite de TF-IDF. Premier ingrédient : f, le nombre de fois où le mot est dans la fiche. La note ne monte pas en ligne droite : pour une fiche de longueur moyenne, elle vaut <b>f × 2,5 / (f + 1,5)</b>. 1 fois donne 1 ; 4 fois donnent 1,82, pas 4 ; et jamais plus de 2,5. Le 1,5 est le réglage <i>k1</i>, et 2,5 vaut k1 + 1 : c\'est la saturation.',
      show: ['sat'],
      chart: { sat: [{ seg: [[0, 2.5], [6.5, 2.5]], dash: true, color: 'grey', label: 'plafond 2,5' }, { fn: part(1), color: 'blue' }, { dot: [1, 1], color: 'blue' }, { text: [1.3, 0.8], label: '1 fois : 1', color: 'blue', anchor: 'start' }, { dot: [4, part(1)(4)], color: 'blue' }, { text: [4, 1.5], label: '4 fois : 1,82', color: 'blue', anchor: 'start' }] } },
    { name: 'Une fiche longue est freinée', text: 'd2 fait 8 mots, la moyenne est de 5. Une fiche longue contient plus de mots par sa seule longueur : BM25 grossit donc le 1,5 du bas, qui devient 1,5 × (0,25 + 0,75 × 8/5) = 2,175. Les 4 « pump » de d2 tombent à 4 × 2,5 / (4 + 2,175) = <b>1,62</b>. d4, 4 mots, est plus courte que la moyenne : son seul « pump » vaut 2,5 / (1 + 1,275) = <b>1,10</b>. Le 0,75 est le réglage <i>b</i> : à 0, la longueur ne compte plus.',
      show: ['sat'],
      chart: { sat: [{ fn: part(1), color: 'grey', dash: true }, { fn: part(0.85), color: 'blue' }, { fn: part(1.45), color: 'blue' }, { dot: [1, part(0.85)(1)], color: 'blue' }, { dot: [4, part(1.45)(4)], color: 'blue' },
        { text: [1.4, 0.6], label: 'd4, 4 mots : 1,10', color: 'blue', anchor: 'start' }, { text: [4.1, 1.2], label: 'd2, 8 mots : 1,62', color: 'blue', anchor: 'start' }] } },
    { name: 'Le mot rare pèse plus : le score', text: 'Deuxième ingrédient, le poids du mot : <b>IDF = ln(1 + (N − df + 0,5) / (df + 0,5))</b>, avec N = 4 fiches, df le nombre de fiches qui ont le mot, ln la touche de la calculatrice. pump (2 fiches) : ln 2 = 0,69. fails et e42 (1 fiche) : ln 3,33 = 1,20. Le score d\'une fiche additionne, pour chaque mot de la question, IDF × la note d\'avant. d4 : (0,69 + 1,20) × 1,10 = <b>2,08</b>. d1 : 1,20 × 1,10 = <b>1,32</b>. d2 : 0,69 × 1,62 = <b>1,12</b>. d3 : rien.',
      show: [...QUERY, 'bm'], state: { qp: 'on', qf: 'on', qe: 'on' },
      chart: { bm: [{ bar: [1, 2.085], label: '2,08', color: 'blue' }, { bar: [2, 1.323], label: '1,32', color: 'blue' }, { bar: [3, 1.122], label: '1,12', color: 'blue' }, { bar: [4, 0.015], label: '0', color: 'red' }, { text: [4.7, 2.4], label: 'score BM25', color: 'blue', anchor: 'end' }] },
      metrics: { 'BM25 trouve': 'd4, d1, d2' } },
    { name: 'Dense : comparer le sens', text: 'Pour rattraper d3, on compare le sens et plus les mots. Un modèle, le <i>bi-encoder</i>, change la question et chaque fiche en vecteur, une flèche ; deux textes de sens proche donnent deux flèches de direction proche, ce que mesure le cosinus (1 = même direction). Flèches inventées, en 2 dimensions au lieu de 384. « circulator stopped » passe en tête… et d1 tombe dernière : pour le modèle, « e42 » est un code sans sens.',
      show: ['vec'],
      chart: { vec: [arrow(3, 'd1 · 0,74', 'red'), arrow(83, 'd2 · 0,79', 'grey'), arrow(63, 'd4 · 0,95', 'yellow'), arrow(33, 'd3 · 0,98', 'yellow'), arrow(45, 'question', 'ink')] },
      metrics: { 'Dense trouve': 'd3, d4, d2, d1' } },
    { name: 'RRF : additionner des rangs', text: 'Deux classements, deux échelles : un score BM25 de 2,08 et un cosinus de 0,98 ne s\'additionnent pas. La <i>Reciprocal Rank Fusion</i> (RRF) ne regarde que les rangs : chaque liste donne <b>1 / (60 + rang)</b> à ses fiches, et on additionne. On garde ici les 2 premières de chaque liste. d4 : 1/61 + 1/62 = <b>0,0325</b>. d3 : 1/61 = 0,0164. d1 : 1/62 = 0,0161. Les trois fiches utiles sont là : aucune des deux listes ne les avait toutes.',
      show: ['rrf', 'sum'], cells: { rrf: { '*,1': 'on', '*,3': 'ok' } },
      chart: { sum: [{ bar: [1, 0.0325], label: '0,0325', color: 'green' }, { bar: [2, 0.0164], label: '0,0164', color: 'green' }, { bar: [3, 0.0161], label: '0,0161', color: 'green' }, { text: [3.7, 0.038], label: 'somme RRF', color: 'green', anchor: 'end' }] },
      metrics: { 'BM25 trouve': 'd4, d1', 'Dense trouve': 'd3, d4', 'Après fusion': ['d4, d3, d1', 'good'] } },
    { name: 'Le reranker relit les candidates', text: 'Dernier étage, le plus précis et le plus lent : un <i>cross-encoder</i> lit la question et une fiche ensemble, et note la paire. Trop lent pour toute la base, il ne repasse que sur les candidates de la fusion : les 30 premières dans le dépôt, pour en garder 5. Ici (ordre inventé) il remonte d1, la seule qui explique e42. Une fiche absente des candidates est perdue : on mesure donc d\'abord le <i>Recall@k</i>, la part des questions dont la bonne fiche est dans les k premières.',
      show: ['pool', 'rer', 'top'], cells: { top: { '0,0': 'ok' } }, badge: { rer: 'question + fiche' },
      flow: [{ path: ['pool', 'rer', 'top'], kind: 'gardé' }],
      metrics: { 'Après fusion': ['d1, d4, d3', 'good'] } },
  ],
}
}
