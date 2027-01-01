// The scene of the lesson: one question, two passages, scored by the three views an embedding model can give (dense, sparse, multi-vector), and a dense vector cut the Matryoshka way.
// From the repo's lesson: the three views and MaxSim, « truncate then re-normalize », 3 072 dimensions = 12 KB per vector, 1 536 → 256 safe and → 64 not,
// the three-tier pattern with its top 50, and the fusion weights 0.4 / 0.2 / 0.4.
// INVENTED here: the question « pump e42 », the two passages, the 4-dimension vectors, the sparse weights and the token similarities. Every figure is recomputed from them:
// q = [0.7, 0.5, 0.5, 0.1], A = [0.2, 0.4, 0.4, 0.8], B = [0.8, 0.4, 0.4, 0.2], all of length 1; dot products q·B = 0.98, q·A = 0.62;
// cut to 2 dimensions and brought back to length 1: q (0.814, 0.581), B (0.894, 0.447), A (0.447, 0.894); cosines 0.988 and 0.884; cut to 1 dimension: every cosine is 1;
// 3 072 × 4 bytes = 12 288 bytes = 12 KB, × 100 million = 1 228.8 GB; sparse 2.0 × 1.8 = 3.6; MaxSim 0.6 + 0.9 = 1.5 and 0.9 + 0.3 = 1.2.
// These invented vectors only show the arithmetic of the cut: they come from no trained model.
// A vector is a row of a matrix, then an arrow; sizes and cosines are bars; the sparse vector is a column of weights; MaxSim is a grid; the indexes are databases.
// Blue is passage A, yellow passage B, green what is kept, red what is cut.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const QUERY = ['q', 'qp', 'qe']
const arc = Array.from({ length: 31 }, (_, i) => [Math.cos(i * Math.PI / 60), Math.sin(i * Math.PI / 60)])
const under = (labels, y, xs) => labels.map((label, k) => ({ text: [xs[k], y], label, color: 'grey' }))
const HEAD = ['', '1', '2', '3', '4', 'cos']
const FULL = [HEAD, ['q', 0.7, 0.5, 0.5, 0.1, '–'], ['A', 0.2, 0.4, 0.4, 0.8, '0,62'], ['B', 0.8, 0.4, 0.4, 0.2, '0,98']]
const CUT = { '*,1': 'ok', '*,2': 'ok', '*,3': 'hot', '*,4': 'hot' }
window.SCENE = {
  nodes: {
    q: { at: G(-2.5, 1), kind: 'token', text: 'question', color: 'grey' },
    qp: { at: G(-0.4, 1), kind: 'token', text: 'pump' },
    qe: { at: G(1.3, 1), kind: 'token', text: 'e42' },
    docs: { at: G(0, 3.2), kind: 'matrix', cw: 300, rows: [['A · e42 : low pressure'], ['B · circulator stopped']], label: 'Deux passages' },
    vecs: { at: G(0, 7.4), kind: 'matrix', cw: 52, rows: FULL, label: 'Un vecteur chacun' },
    cost: { at: G(0, 7), kind: 'chart', w: 7, h: 4.6, x: [0.3, 4.7], y: [0, 14.5], ticks: { y: [4, 8, 12] }, axes: { y: 'Ko par passage' }, draw: under(['3 072', '1 536', '768', '256'], -1.3, [1, 2, 3, 4]) },
    plane: { at: G(0, 8.6), kind: 'chart', w: 5.72, h: 4.68, x: [0, 1.32], y: [0, 1.08], ticks: { x: [0.5, 1], y: [0.5, 1] }, draw: [{ curve: arc, dash: true, color: 'grey' }, { text: [1.03, 0.1], label: 'longueur 1', color: 'grey', anchor: 'start' }] },
    trim: { at: G(0, 7), kind: 'chart', w: 7.4, h: 4.6, x: [0.2, 6.9], y: [0, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'cosinus' }, draw: under(['4 gardées', '2 gardées', '1 gardée'], -0.12, [1.35, 3.55, 5.75]) },
    sp: { at: G(0, 8), kind: 'matrix', cw: 80, rows: [['mot', 'q', 'A', 'B'], ['pump', '1,0', 0, 0], ['e42', '2,0', 1.8, 0], ['low', 0, 0.6, 0], ['pressure', 0, 1.1, 0], ['circulator', 0, 0, 1.4], ['stopped', 0, 0, 1.2], ['…', 0, 0, 0]], label: 'Un poids par mot' },
    ga: { at: G(0, 4.6), kind: 'matrix', cw: 80, rows: [['', 'e42', 'low', 'pressure'], ['pump', 0.1, 0.2, 0.6], ['e42', 0.9, 0.1, 0.2]], label: 'A : 0,6 + 0,9 = 1,5' },
    gb: { at: G(0, 7.8), kind: 'matrix', cw: 96, rows: [['', 'circulator', 'stopped'], ['pump', 0.9, 0.3], ['e42', 0.1, 0.3]], label: 'B : 0,9 + 0,3 = 1,2' },
    dense: { at: G(-2.3, 4.8), kind: 'database', label: 'Index dense' },
    sparse: { at: G(2.3, 4.8), kind: 'database', label: 'Index sparse' },
    multi: { at: G(0, 9.8), kind: 'database', color: 'green', label: 'Multi-vector' },
  },
  links: [['q', 'dense'], ['qe', 'sparse'], ['dense', 'multi'], ['sparse', 'multi']],
  metrics: ['Vue', 'Passage A', 'Passage B'],
  legend: { 'passage A': '#1d5fbf', 'passage B': '#b7791f', 'gardé': '#2e7d32', 'coupé': '#c4242a' },
  steps: [
    { name: 'Un vecteur par passage', text: 'Word2Vec donnait un vecteur par mot. Un modèle d\'<i>embedding</i> d\'aujourd\'hui lit un passage entier et rend <b>un seul vecteur</b> : c\'est la vue <i>dense</i>. Ici 4 nombres au lieu de 1 024, inventés, et chaque vecteur a une longueur de 1 : le cosinus se réduit alors au produit scalaire, on multiplie position par position et on additionne. Question et B : 0,7 × 0,8 + 0,5 × 0,4 + 0,5 × 0,4 + 0,1 × 0,2 = <b>0,98</b>. Question et A : 0,62. Le modèle rapproche « pump » de « circulator », mais « e42 » n\'est pour lui qu\'un code sans sens.',
      show: [...QUERY, 'docs', 'vecs'], cells: { vecs: { '3,5': 'ok' } },
      metrics: { Vue: 'dense', 'Passage A': '0,62', 'Passage B': ['0,98', 'good'] } },
    { name: 'Le prix d\'un vecteur', text: 'Un vrai vecteur est long : 3 072 nombres pour les plus gros modèles que cite le dépôt, 4 octets chacun. 3 072 × 4 = <b>12 288 octets</b>, soit 12 Ko par passage ; pour 100 millions de passages, environ 1 230 Go. La place suit le nombre de dimensions : quatre fois moins de dimensions (768), quatre fois moins de place (3 Ko). Mais peut-on couper un vecteur sans le casser ?',
      show: ['cost'],
      chart: { cost: [{ bar: [1, 12], label: '12 Ko' }, { bar: [2, 6], label: '6 Ko' }, { bar: [3, 3], label: '3 Ko', color: 'green' }, { bar: [4, 1], label: '1 Ko' }, { text: [4.7, 13.2], label: 'dimensions × 4 octets', color: 'grey', anchor: 'end' }] } },
    { name: 'Matryoshka : garder le début', text: 'Certains modèles sont entraînés pour que leurs premières dimensions forment déjà, seules, un bon vecteur, comme une poupée russe dans une plus grande : c\'est le <i>Matryoshka Representation Learning</i>. On peut alors jeter la fin. Ici on garde 2 dimensions sur 4 ; deux nombres, c\'est une flèche qu\'on peut dessiner. Mais les flèches coupées sont trop courtes : aucune n\'atteint plus le cercle de longueur 1.',
      show: ['vecs', 'plane'], at: { vecs: G(0, 2.6) }, cells: { vecs: CUT }, rows: { vecs: FULL.map((r, i) => (i ? [...r.slice(0, 5), '?'] : r)) },
      chart: { plane: [{ arrow: [[0, 0], [0.2, 0.4]], label: 'A', color: 'blue' }, { arrow: [[0, 0], [0.8, 0.4]], color: 'yellow' }, { text: [0.86, 0.3], label: 'B', color: 'yellow', anchor: 'start' }, { arrow: [[0, 0], [0.7, 0.5]], label: 'question', color: 'ink' }] },
      metrics: { Vue: 'dense, 2 dim.', 'Passage A': '?', 'Passage B': '?' } },
    { name: 'Remettre à la longueur 1', text: 'On divise chaque flèche par sa longueur. Question : √(0,7² + 0,5²) = 0,86, donc (0,7 ; 0,5) devient (0,814 ; 0,581). Puis le même produit scalaire qu\'avant. B : 0,814 × 0,894 + 0,581 × 0,447 = <b>0,99</b>. A : <b>0,88</b>. B reste devant, pour moitié moins de place. Mais l\'écart entre les deux a fondu : 0,36 avec 4 dimensions, 0,11 avec 2.',
      show: ['vecs', 'plane'], at: { vecs: G(0, 2.6) }, cells: { vecs: { '*,1': 'ok', '*,2': 'ok', '3,5': 'ok' } },
      rows: { vecs: [HEAD, ['q', '0,814', '0,581', '', '', '–'], ['A', '0,447', '0,894', '', '', '0,88'], ['B', '0,894', '0,447', '', '', '0,99']] },
      chart: { plane: [{ arrow: [[0, 0], [0.447, 0.894]], label: 'A · 0,88', color: 'blue' }, { arrow: [[0, 0], [0.894, 0.447]], color: 'yellow' }, { text: [0.93, 0.36], label: 'B · 0,99', color: 'yellow', anchor: 'start' }, { arrow: [[0, 0], [0.814, 0.581]], label: 'question', color: 'ink' }] },
      metrics: { 'Passage A': '0,88', 'Passage B': ['0,99', 'good'] } },
    { name: 'Couper trop', text: 'Ne garde qu\'une dimension : 0,7, 0,2 et 0,8, ramenés à la longueur 1, valent tous 1. Tous les cosinus valent 1 et plus rien ne sépare A de B. Moins on garde de dimensions, moins les passages se distinguent. L\'ordre de grandeur du dépôt : passer de 1 536 à 256 dimensions est en général sans danger, descendre à 64 ne l\'est pas, et un modèle qui n\'a pas été entraîné en Matryoshka se dégrade dès la première coupe. On le vérifie sur ses propres questions.',
      show: ['trim'],
      chart: { trim: [{ bar: [1, 0.62], label: '0,62', color: 'blue' }, { bar: [1.7, 0.98], label: '0,98', color: 'yellow' }, { bar: [3.2, 0.884], label: '0,88', color: 'blue' }, { bar: [3.9, 0.988], label: '0,99', color: 'yellow' }, { bar: [5.4, 1], label: '1', color: 'blue' }, { bar: [6.1, 1], label: '1', color: 'yellow' },
        { text: [5.75, 1.2], label: 'écart : 0', color: 'red' }] },
      metrics: { Vue: 'dense, 1 dim.', 'Passage A': ['1', 'bad'], 'Passage B': ['1', 'bad'] } },
    { name: 'Sparse : un poids par mot', text: 'Deuxième vue, <i>sparse</i> (creuse) : le modèle donne un poids à chaque mot de son vocabulaire, une case par mot, presque toutes à zéro. Le score additionne, pour chaque mot commun, poids dans la question × poids dans le passage. Ici (poids inventés) le seul mot commun avec A est e42 : 2,0 × 1,8 = <b>3,6</b>. B n\'a aucun mot commun : <b>0</b>. C\'est l\'inverse du dense : le code exact est retrouvé, le synonyme est raté.',
      show: [...QUERY, 'sp'], cells: { sp: { '2,1': 'ok', '2,2': 'ok' } }, state: { qe: 'on' },
      metrics: { Vue: 'sparse', 'Passage A': ['3,6', 'good'], 'Passage B': ['0', 'bad'] } },
    { name: 'Multi-vector : MaxSim', text: 'Troisième vue, <i>multi-vector</i> : un vecteur par <i>token</i> (un mot ou un morceau de mot), et plus un seul par passage. Le score s\'appelle <b>MaxSim</b> : pour chaque token de la question, on garde sa meilleure ressemblance avec un token du passage, et on additionne (ressemblances inventées). A : 0,6 + 0,9 = <b>1,5</b>. B : 0,9 + 0,3 = <b>1,2</b>. Cette vue voit le code exact et le synonyme. Son prix : un passage de 200 tokens pèse 200 vecteurs au lieu d\'un.',
      show: [...QUERY, 'ga', 'gb'], cells: { ga: { '1,3': 'ok', '2,1': 'ok' }, gb: { '1,1': 'ok', '2,2': 'ok' } },
      metrics: { Vue: 'multi-vector', 'Passage A': ['1,5', 'good'], 'Passage B': '1,2' } },
    { name: 'Trois étages', text: 'En production on empile les trois. Le dense fait le premier tri, rapide. Le sparse rattrape les mots exacts, et on fusionne les deux classements par leurs rangs (la fusion RRF). Le multi-vector, cher, ne reclasse que les 50 premiers. Un modèle comme BGE-M3 sort les trois vues d\'une seule lecture ; le dépôt additionne alors les trois scores avec des poids à régler : 0,4 × dense + 0,2 × sparse + 0,4 × multi-vector.',
      show: [...QUERY, 'dense', 'sparse', 'multi'], badge: { dense: '1 vecteur', sparse: 'poids par mot', multi: 'top 50' },
      flow: [{ path: ['q', 'dense', 'multi'], kind: 'gardé' }, { path: ['qe', 'sparse', 'multi'], kind: 'gardé' }],
      metrics: { Vue: 'les trois' } },
  ],
}
}
