// The scene of the lesson: what « the nearest vector » means, and how to find it without comparing everything.
// From the repo's lesson: the three measures (dot product, cosine, L2 distance) and « normalized vectors: dot product and cosine give the same ranking »,
// brute force = 1 million vectors × 1 536 numbers = 1.5 billion multiply-adds per query, HNSW (layers, long links on top, greedy descent, 95-99 % recall),
// binary quantization (sign → 1 bit, Hamming distance, 6 144 bytes → 192 bytes, 32 times less, 10 million vectors: 61 GB, rescore the first hits with the full vectors).
// INVENTED here, to be drawn and recomputed by hand: the 2-number vectors q = (4, 3), a = (8, 6), b = (3, 4), c = (0, 5);
// the 12 points of the graph, their links and the question at (9.4, 4.3); the 6-number vector of the last step and the bits of a and b.
// Recomputed: dot 50, 24, 15; cosine 1, 0.96, 0.6; L2 5, 1.41, 4.47; at length 1: L2 0, 0.28, 0.89 (L2² = 2 − 2 × cosine);
// distances to the question: A 8.6, E 5.0, J 1.6, L 3.4, K 0.8, I 2.7; 6 distances computed out of 12; Hamming 1 and 4; 61.44 GB → 1.92 GB.
// A vector is an arrow on a chart, a stored vector a point, a link of the graph a segment, the bits a matrix.
// Blue is the question and the way it takes, green the document ranked first, red the one a measure ranks last or a bit that differs.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const O = [0, 0], Q = [4, 3], DOCS = { a: [8, 6], b: [3, 4], c: [0, 5] }
const say = (x, y, label, color = 'ink', anchor = 'start') => ({ text: [x, y], label, color, anchor })
// the three documents then the question on top; tone: { a: 'green', … }, notes: { a: '50', … }
const arrows = (tone = {}, notes = {}) => [
  ...Object.entries(DOCS).map(([k, v]) => ({ arrow: [O, v], color: tone[k] || 'ink', label: k + (notes[k] ? ' · ' + notes[k] : '') })),
  { arrow: [O, Q], color: 'blue' }, say(4.25, 2.45, 'q', 'blue')]
const gap = (k, label, color) => ({ seg: [Q, DOCS[k]], dash: true, color, label })
const arc = Array.from({ length: 31 }, (_, i) => [Math.cos(i * Math.PI / 60), Math.sin(i * Math.PI / 60)])

const P = { A: [1, 6], B: [2.5, 4.5], C: [1, 2.5], D: [3, 1.5], E: [4.5, 3.5], F: [4.5, 6], G: [6, 1.5], H: [6.5, 4.5], I: [7.5, 6.2], J: [8.5, 3], K: [9, 5], L: [8.5, 1] }
const QQ = [9.4, 4.3]
const SHORT = ['AB', 'AF', 'BC', 'BE', 'CD', 'DE', 'DG', 'EF', 'EH', 'FI', 'GL', 'GH', 'HI', 'JL', 'JK', 'KI']
const pts = (big = {}) => Object.entries(P).map(([k, p]) => ({ dot: p, r: big[k] ? 7 : 4, color: big[k] || 'grey', label: big[k] ? k : null }))
const edges = (list, color = 'grey') => list.map((e) => ({ seg: [P[e[0]], P[e[1]]], color }))
const hop = (a, b) => ({ arrow: [P[a], P[b]], color: 'blue' })
const ask = [{ dot: QQ, color: 'blue', r: 7 }, say(9.65, 4.3, 'question', 'blue')]

const HEAD = ['', '1', '2', '3', '4', '5', '6', 'écart']
const BITS = [HEAD, ['q', '0,4', '−0,1', '0,7', '−0,5', '0,2', '−0,3', ''], ['bits q', 1, 0, 1, 0, 1, 0, '–'], ['bits a', 1, 0, 1, 1, 1, 0, '1'], ['bits b', 0, 1, 1, 0, 0, 1, '4']]
window.SCENE = {
  nodes: {
    vec: { at: [0, 0], kind: 'chart', w: 9, h: 7, x: [-0.5, 9.5], y: [0, 7.78], ticks: { x: [3, 4, 8], y: [3, 4, 5, 6] } },
    unit: { at: [0, 0], kind: 'chart', w: 9, h: 7, x: [-0.1, 1.4], y: [0, 1.167], ticks: { x: [0.6, 0.8, 1], y: [0.6, 0.8, 1] },
      draw: [{ curve: arc, dash: true, color: 'grey' }, say(1.03, 0.12, 'longueur 1', 'grey')] },
    graph: { at: [0, 0], kind: 'chart', w: 9, h: 6.3, x: [0, 11.4], y: [0, 7.98], label: '12 vecteurs rangés, un point chacun' },
    bits: { at: [0, -0.6], kind: 'matrix', cw: 54, rows: BITS, label: 'Un bit par nombre : son signe' },
  },
  metrics: ['Mesure', 'Classement', 'Calculs'],
  legend: { 'la question': '#1d5fbf', 'classé premier': '#2e7d32', 'classé dernier, ou bit différent': '#c4242a' },
  steps: [
    { name: 'Un texte, une flèche', text: 'Un modèle d\'<i>embedding</i> rend pour chaque texte un vecteur, une liste de nombres ; chercher par le sens, c\'est trouver les vecteurs rangés les plus proches de celui de la question. Ici 2 nombres au lieu de 1 536, inventés pour se dessiner : la question q = (4 ; 3) et trois documents a = (8 ; 6), b = (3 ; 4), c = (0 ; 5). Reste à dire ce que « proche » veut dire : il y a trois mesures, et elles ne classent pas pareil.',
      show: ['vec'], chart: { vec: arrows() },
      metrics: { Mesure: '–', Classement: '?', Calculs: '–' } },
    { name: 'Dot product : la longueur compte', text: 'Le <i>dot product</i> (produit scalaire) multiplie nombre par nombre et additionne ; plus il est grand, plus c\'est proche. q·a = 4 × 8 + 3 × 6 = <b>50</b>, q·b = 4 × 3 + 3 × 4 = <b>24</b>, q·c = 4 × 0 + 3 × 5 = <b>15</b>. a gagne, mais en partie parce que sa flèche est longue : un vecteur deux fois plus long double son score sans rien dire de plus.',
      show: ['vec'], chart: { vec: arrows({ a: 'green' }, { a: '50', b: '24', c: '15' }) },
      metrics: { Mesure: 'dot product', Classement: 'a, b, c' } },
    { name: 'Cosinus : seule la direction', text: 'Le <i>cosine similarity</i> divise le dot product par les deux longueurs (q, b et c mesurent 5, a mesure 10). a : 50 ÷ (5 × 10) = <b>1</b> ; b : 24 ÷ 25 = <b>0,96</b> ; c : 15 ÷ 25 = <b>0,6</b>. Il ne reste que l\'angle entre les flèches : 1 pour la même direction, 0 pour un angle droit. a pointe exactement comme q, d\'où son 1.',
      show: ['vec'], chart: { vec: arrows({ a: 'green' }, { a: '1', b: '0,96', c: '0,6' }) },
      metrics: { Mesure: 'cosinus', Classement: 'a, b, c' } },
    { name: 'Distance L2 : a passe dernier', text: 'La distance <i>L2</i> (euclidienne) est l\'écart en ligne droite entre les pointes ; ici le plus petit gagne. q–a : √(4² + 3²) = <b>5</b> ; q–b : √(1² + 1²) = <b>1,41</b> ; q–c : √(4² + 2²) = <b>4,47</b>. Classement b, c, a : le document qui dit la même chose que la question, seulement « plus fort », arrive dernier. La longueur a faussé la mesure.',
      show: ['vec'], chart: { vec: [...arrows({ b: 'green', a: 'red' }), gap('a', '5', 'red'), gap('b', null, 'green'), say(3.7, 3.95, '1,41', 'green'), gap('c', '4,47', 'ink')] },
      metrics: { Mesure: 'distance L2', Classement: ['b, c, a', 'bad'] } },
    { name: 'Longueur 1 : les trois s\'accordent', text: 'On divise chaque vecteur par sa longueur : c\'est <i>normaliser</i>. Toutes les pointes tombent sur le cercle, et a = (0,8 ; 0,6) se pose sur q. Le dot product vaut alors le cosinus (1 ; 0,96 ; 0,6), et la distance L2 donne 0 ; 0,28 ; 0,89, soit √(2 − 2 × cosinus). Même classement a, b, c pour les trois. D\'où la règle : normaliser une fois au rangement, puis prendre le dot product, le moins cher à calculer.',
      show: ['unit'], chart: { unit: [{ arrow: [O, [0, 1]], color: 'ink', label: 'c · 0,6' }, { arrow: [O, [0.6, 0.8]], color: 'ink', label: 'b · 0,96' }, { arrow: [O, [0.8, 0.6]], color: 'green' }, { arrow: [O, [0.8, 0.6]], color: 'blue', dash: true }, say(0.86, 0.6, 'q et a · 1', 'green')] },
      metrics: { Mesure: 'les trois', Classement: ['a, b, c', 'good'] } },
    { name: 'Tout comparer : trop lent', text: 'Chercher le plus proche en comparant la question à <b>chaque</b> vecteur rangé marche toujours : c\'est la <i>brute force</i>. Ici 12 points, 12 calculs. Mais le compte du dépôt pour un vrai index : 1 million de vecteurs de 1 536 nombres, c\'est 1 000 000 × 1 536 = <b>1,5 milliard</b> de multiplications pour une seule question.',
      show: ['graph'], chart: { graph: [...Object.values(P).map((p) => ({ seg: [QQ, p], dash: true, color: 'blue' })), ...pts({ K: 'green' }), ...ask] },
      metrics: { Mesure: 'dot product', Classement: 'K le plus proche', Calculs: ['12 sur 12', 'bad'] } },
    { name: 'HNSW : l\'étage des grands sauts', text: 'Une <i>vector database</i> range les vecteurs dans un graphe à étages, <i>HNSW</i>. En haut, peu de points, reliés par de longs liens : ici A, E et J. On entre par A (distance à la question : 8,6) et on va chez le voisin le plus proche de la question tant qu\'il en existe un plus proche : E (5,0), puis J (1,6). J n\'a pas de meilleur voisin à cet étage : on descend. 3 calculs.',
      show: ['graph'], chart: { graph: [...edges(['AE', 'EJ']), ...pts({ A: 'ink', E: 'ink', J: 'ink' }), hop('A', 'E'), hop('E', 'J'), ...ask] },
      metrics: { Mesure: 'étage du haut', Classement: 'A → E → J', Calculs: '3' } },
    { name: 'L\'étage du bas : les voisins', text: 'En bas, tous les points, chacun relié à ses voisins. On repart de J : ses voisins L (3,4) et K (<b>0,8</b>), on va en K ; le voisin de K, I (2,7), n\'est pas plus proche : on s\'arrête, réponse K. 6 calculs au lieu de 12, et l\'écart se creuse avec la taille : des millisecondes au lieu de secondes sur 10 millions de vecteurs, selon le dépôt. Le prix : la marche peut s\'arrêter à côté du vrai plus proche (95 à 99 % retrouvés).',
      show: ['graph'], chart: { graph: [...edges(SHORT), ...pts({ J: 'ink', L: 'ink', I: 'ink', K: 'green' }), hop('J', 'K'), ...ask] },
      metrics: { Mesure: 'étage du bas', Classement: 'J → K', Calculs: ['6 sur 12', 'good'] } },
    { name: 'Un bit par nombre', text: 'Reste la place : 1 536 nombres × 4 octets = 6 144 octets par vecteur, 61 Go pour 10 millions. La <i>binary quantization</i> ne garde de chaque nombre que son signe : positif 1, négatif 0. 1 536 bits = <b>192 octets</b>, 32 fois moins. On compare en comptant les bits différents (distance de <i>Hamming</i>) : a en a 1, b en a 4, a est le plus proche. C\'est grossier : on s\'en sert pour un premier tri, puis on reclasse les premiers avec les vrais vecteurs.',
      show: ['bits'], cells: { bits: { '2,*': 'on', '3,4': 'hot', '4,1': 'hot', '4,2': 'hot', '4,5': 'hot', '4,6': 'hot', '3,7': 'ok' } },
      metrics: { Mesure: 'Hamming', Classement: 'a (1), b (4)', Calculs: '192 octets' } },
  ],
}
}
