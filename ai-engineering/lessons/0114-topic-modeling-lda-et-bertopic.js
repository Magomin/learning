// The scene of the lesson: what a topic is for LDA (a distribution over words, a document being a mixture) and for BERTopic (a cluster of documents).
// From the repo's lesson and its code/main.py: the collapsed Gibbs rule p(topic) ∝ (n_doc + alpha) × (n_word + beta) / (n_topic + V × beta) with alpha = 0.1 and beta = 0.01,
// the mixture (n_doc + alpha) / (length + K × alpha), the BERTopic chain (384-dimension embeddings, UMAP to about 5, HDBSCAN, class-based TF-IDF) and its −1 label.
// The three documents, every count, the 2-D points and the word counts of the last step are an INVENTED example; the figures are recomputed from the rules:
// topic A holds 20 words (fed 6, rates 6, stocks 6, chip 1, model 1, ai 0), topic B 20 (rates 1, stocks 1, chip 6, model 4, ai 8), V = 6;
// for « model » in d3, whose other words are 3 in A and 1 in B: A 3.1 × 1.01 / 20.06 = 0.156, B 1.1 × 4.01 / 20.06 = 0.220, so 42 % and 58 %;
// mixtures: d1 and d2 5.1 / 5.2 = 0.98, d3 3.1 / 5.2 = 0.60 and 2.1 / 5.2 = 0.40.
// A topic is its bars over the words, a mixture two bars per document, a word a token in its topic's colour, the counts a matrix, an embedding a dot on a chart.
// Blue is topic A (finance), yellow topic B (tech), red what has no topic (the word being redrawn, the outlier −1, the word that names no group); a blue cell is what is being read.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const fr = (v, n = 2) => v.toFixed(n).replace('.', ',')
const WORDS = ['fed', 'rates', 'stocks', 'chip', 'model', 'ai']
const under = (names, y) => names.map((label, k) => ({ text: [k + 1, y], label, color: 'grey' }))
const topic = (counts, color) => counts.map((c, k) => ({ bar: [k + 1, c / 20], label: fr(c / 20), color }))
const say = (x, y, label, color) => ({ text: [x, y], label, color, anchor: 'end' })
// two bars per document: blue its share of topic A, yellow of topic B
const mix = (list) => list.flatMap(([a, b], k) => [{ bar: [k + 0.8, a], width: 0.34, label: fr(a), color: 'blue' }, { bar: [k + 1.2, b], width: 0.34, label: fr(b), color: 'yellow' }])
const D3 = [['fed', 'blue', -2.8, 1.2], ['rates', 'blue', -1.1, 1.2], ['stocks', 'blue', 0.8, 1.2], ['chip', 'yellow', 2.6, 1.2]]
const tokens = Object.fromEntries(D3.map(([text, color, x, y]) => ['w_' + text, { at: G(x, y), kind: 'token', text, color }]))
const LINE = Object.keys(tokens)
const COUNTS = [['', 'topic A', 'topic B'], ['dans d3', 3, 1], ['model ailleurs', 1, 4], ['taille topic', 20, 20]]
const ring = (cx, cy, rx, ry) => Array.from({ length: 41 }, (_, i) => [cx + rx * Math.cos(i / 20 * Math.PI), cy + ry * Math.sin(i / 20 * Math.PI)])
const dots = (list, color) => list.map((dot) => ({ dot, color, r: 5 }))
const BARS = { kind: 'chart', w: 8, h: 2.1, x: [0.4, 6.6], y: [0, 0.5], draw: under(WORDS, -0.09) }
window.SCENE = {
  nodes: {
    docs: { at: G(0, 4.4), kind: 'matrix', cw: 270, rows: [['d1 · fed rates stocks rates fed'], ['d2 · ai chip model ai chip'], ['d3 · fed rates stocks chip model']], label: 'Trois textes, sans étiquette' },
    ta: { ...BARS, at: G(0, 3.4) },
    tb: { ...BARS, at: G(0, 7.2) },
    dt: { at: G(0, 3.4), kind: 'matrix', cw: 96, rows: [['', 'A', 'B'], ['d1', '0,98', '0,02'], ['d2', '0,02', '0,98'], ['d3', '0,60', '0,40']] },
    share: { at: G(0, 7.2), kind: 'chart', w: 7.4, h: 2.8, x: [0.4, 3.6], y: [0, 1.25], ticks: { y: [0.5, 1] }, draw: under(['d1', 'd2', 'd3'], -0.19) },
    ...tokens,
    w_q: { at: G(0, 3.1), kind: 'token', text: 'model' },
    w_b: { at: G(0, 2.4), kind: 'token', text: 'model', color: 'yellow' },
    n: { at: G(0, 7), kind: 'matrix', cw: 112, rows: [...COUNTS, ['', '', '']] },
    p: { at: G(0, 10.8), kind: 'chart', w: 5, h: 2.4, x: [0.3, 2.7], y: [0, 0.8], draw: under(['topic A', 'topic B'], -0.13) },
    d3: { at: G(0, 6.8), kind: 'chart', w: 5, h: 3, x: [0.3, 2.7], y: [0, 1], draw: under(['topic A', 'topic B'], -0.13) },
    emb: { at: G(0, 6), kind: 'chart', w: 6.6, h: 5.2, x: [0, 5], y: [0, 4.7] },
    ctf: { at: G(0, 4.2), kind: 'matrix', cw: 104, rows: [['mot', 'groupe 1', 'groupe 2'], ['rates', 12, 0], ['chip', 1, 10], ['new', 9, 8]] },
    n1: { at: G(-1.4, 6.4), kind: 'token', text: 'rates', color: 'blue', label: 'Groupe 1' },
    n2: { at: G(1.4, 6.4), kind: 'token', text: 'chip', color: 'yellow', label: 'Groupe 2' },
  },
  metrics: ['d3 : part de A', 'd3 : part de B', '« model » dans d3'],
  legend: { 'topic A (finance)': '#1d5fbf', 'topic B (tech)': '#b7791f', 'sans topic': '#c4242a' },
  steps: [
    { name: 'Des textes, aucune étiquette', text: 'Tu as 10 000 tickets ou articles et personne ne les a classés. De quoi parlent-ils ? Le <i>topic modeling</i> (trouver les thèmes) répond sans exemple étiqueté. Voici trois textes d\'un corpus inventé, une fois retirés les mots vides (the, a, of…) : d1 parle de finance, d2 de tech, et d3 des deux.',
      show: ['docs'],
      metrics: { 'd3 : part de A': '–', 'd3 : part de B': '–', '« model » dans d3': '–' } },
    { name: 'Un topic : des mots avec leur part', text: 'Pour la méthode <b>LDA</b>, un <i>topic</i> (thème) n\'est pas un nom : c\'est une <b>distribution sur les mots</b>, une part pour chaque mot du vocabulaire, et les parts font 1 au total. Le topic A donne 0,30 à fed, rates et stocks : on y lit « finance ». Le topic B met ai, chip et model en tête : « tech ». C\'est toi qui lis les mots de tête et donnes le nom.',
      show: ['ta', 'tb'],
      chart: { ta: [...topic([6, 6, 6, 1, 1, 0], 'blue'), say(6.6, 0.44, 'topic A', 'blue')], tb: [...topic([0, 1, 1, 6, 4, 8], 'yellow'), say(3.4, 0.44, 'topic B', 'yellow')] } },
    { name: 'Un document : un mélange de topics', text: 'Deuxième sortie de LDA : pour chaque document, sa part de chaque topic, et là aussi la ligne fait 1. d1 est presque tout en A (0,98), d2 presque tout en B. d3 est un <b>mélange</b> : 0,60 de A et 0,40 de B. C\'est ce que LDA sait faire et que peu d\'autres méthodes font : un document peut parler de deux choses.',
      show: ['dt', 'share'], cells: { dt: { '3,*': 'on' } },
      chart: { share: mix([[0.98, 0.02], [0.02, 0.98], [0.6, 0.4]]) },
      metrics: { 'd3 : part de A': '0,60', 'd3 : part de B': '0,40' } },
    { name: 'Chaque mot porte un topic', text: 'D\'où sortent ces parts ? LDA colle un topic sur <b>chaque mot</b> de chaque document, au hasard pour commencer, puis les corrige un par un : c\'est le <i>Gibbs sampling</i>. On en est à « model », dans d3. On lui retire son topic et on compte sans lui : les autres mots de d3 sont 3 en A et 1 en B ; ailleurs dans le corpus, « model » est 1 fois en A et 4 fois en B ; chaque topic tient 20 mots.',
      show: [...LINE, 'w_q', 'n'], state: { w_q: 'hot' }, badge: { w_q: 'quel topic ?' },
      metrics: { 'd3 : part de A': '–', 'd3 : part de B': '–', '« model » dans d3': ['à retirer', 'bad'] } },
    { name: 'Le calcul pour un mot', text: 'Pour chaque topic : <b>(mots du document dans ce topic + 0,1) × (fois où ce mot est dans ce topic + 0,01) / (taille du topic + 0,06)</b>. Les petits ajouts (nommés <i>alpha</i> et <i>beta</i>) évitent qu\'un zéro ferme la porte pour toujours ; 0,06 = 6 mots de vocabulaire × 0,01. A : 3,1 × 1,01 / 20,06 = 0,156. B : 1,1 × 4,01 / 20,06 = 0,220. Ramenés à un total de 1 : <b>42 %</b> pour A, <b>58 %</b> pour B. Le document tire vers A, le mot vers B.',
      show: ['n', 'p'], rows: { n: [...COUNTS, ['résultat', '0,156', '0,220']] }, cells: { n: { '4,*': 'on' } },
      chart: { p: [{ bar: [1, 0.415], label: '42 %', color: 'blue' }, { bar: [2, 0.585], label: '58 %', color: 'yellow' }] },
      metrics: { '« model » dans d3': ['A 42 % · B 58 %', ''] } },
    { name: 'Tirer au sort, et recommencer', text: 'On ne prend pas le plus fort : on <b>tire au sort</b> avec ces chances, ici B. Puis on passe au mot suivant, et on refait le tour de tous les mots des centaines de fois (300 dans le code du dépôt). Les comptes se stabilisent. La part d\'un topic dans d3 se lit alors sur ses 5 mots : A (3 + 0,1) / (5 + 2 × 0,1) = <b>0,60</b>, B 2,1 / 5,2 = <b>0,40</b>. Le mélange de l\'étape 3 vient de là.',
      show: [...LINE, 'w_b', 'd3'],
      chart: { d3: [{ bar: [1, 0.596], label: '0,60', color: 'blue' }, { bar: [2, 0.404], label: '0,40', color: 'yellow' }, say(2.7, 0.92, 'mélange de d3', 'grey')] },
      metrics: { 'd3 : part de A': ['0,60', 'good'], 'd3 : part de B': ['0,40', 'good'], '« model » dans d3': 'topic B' } },
    { name: 'BERTopic : des points qui se groupent', text: 'Autre famille, <b>BERTopic</b> : on ne compte plus les mots. Chaque document devient un vecteur de sens, son <i>embedding</i> (384 nombres), réduit à environ 5 par UMAP ; ici 2, inventés, pour le dessiner. L\'algorithme HDBSCAN repère ensuite les zones denses : chaque groupe est un topic. Un document a <b>un seul</b> topic, pas un mélange, et celui qui reste à l\'écart reçoit l\'étiquette <b>−1</b> : hors de tout groupe.',
      show: ['emb'],
      chart: { emb: [{ curve: ring(1.25, 3, 0.95, 0.85), dash: true, color: 'blue' }, { curve: ring(3.4, 1.2, 1, 0.8), dash: true, color: 'yellow' },
        ...dots([[1.63, 3.15], [1.08, 3.5], [0.67, 3.12], [0.88, 2.59], [1.4, 2.58]], 'blue'), ...dots([[3.9, 1.3], [3.3, 1.65], [2.8, 1.25], [3.1, 0.75], [3.75, 0.8]], 'yellow'),
        { dot: [3.9, 3.5], color: 'red', r: 5, label: '−1' }, { text: [1.25, 4.2], label: 'groupe 1', color: 'blue' }, { text: [3.4, 2.35], label: 'groupe 2', color: 'yellow' }] },
      metrics: { 'd3 : part de A': '–', 'd3 : part de B': '–', '« model » dans d3': '–' } },
    { name: 'Nommer un groupe : c-TF-IDF', text: 'Un groupe de points n\'a pas de mots. BERTopic colle tous les textes d\'un groupe en un seul grand document, puis applique TF-IDF entre groupes (<i>class-based TF-IDF</i>) : un mot compte s\'il est fréquent dans ce groupe et rare dans les autres. Comptes inventés : « rates » (12 contre 0) nomme le groupe 1, « chip » le groupe 2 ; « new », partout, ne nomme rien. Textes courts : BERTopic. Longs textes qui mêlent plusieurs thèmes : LDA.',
      show: ['ctf', 'n1', 'n2'], cells: { ctf: { '1,1': 'on', '2,2': 'on', '3,*': 'hot' } } },
  ],
}
}
