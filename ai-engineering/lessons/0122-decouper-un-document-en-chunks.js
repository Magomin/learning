// The scene of the lesson: one small document cut into chunks five ways, and what each way does to one question.
// From the repo's lesson and code: fixed chunking with its step = size − overlap, the recursive splitter and its separators (blank line, newline, « . », space),
// semantic chunking (cosine between neighbouring sentences, cut under a threshold, 0.6 in its docs), parent-document with parents returned once,
// contextual retrieval, and the figures it quotes: 69 % against 54 %, 35-50 %, the chunk sizes by kind of question, « recursive 512, no overlap, recall@5 on 50 questions ».
// INVENTED here: the 80-character document, the question, the sizes 20 and 5, the three cosines (0.35, 0.72, 0.41) and the context sentence. Recomputed by program:
// paragraphs of 19, 39 and 18 characters with 2 characters of blank line between them; sentences at 0–19, 21–42, 43–60, 62–80;
// fixed(20): 4 chunks, the cut at 40 falls inside « basse »; fixed(20, overlap 5): starts 0, 15, 30, 45, 60, 75 = 6 chunks, the last one « r Q3. »;
// recursive(20): 19, then 39 split at « . » into 20 and 17, then 18 = 4 chunks; recursive(40) gives the three paragraphs, the parents.
// The document is a ruler (a chart: sentences above, chunks below) and its chunks a matrix of text; the cosines are bars; the vector store and the LLM are their models.
// Blue is a chunk, red what is broken, green what answers the question, yellow the context that is added.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const P = ['Pompe P1 : 12 m3/h.', 'E42 : pression basse. Vérifier le vase.', 'Arrêt : couper Q3.']
const KIDS = ['Pompe P1 : 12 m3/h.', 'E42 : pression basse', 'Vérifier le vase.', 'Arrêt : couper Q3.']
const col = (list) => list.map((t) => [t])
const SENT = [[0, 19], [21, 42], [43, 60], [62, 80]].map(([a, b], k) => ({ seg: [[a, 2.5], [b, 2.5]], color: 'grey', label: `${k + 1}` }))
const chunk = (a, b, y = 1.1, color = 'blue', label) => [{ seg: [[a, y], [b, y]], color, label }, { dot: [a, y], color, r: 3 }, { dot: [b, y], color, r: 3 }]
const ROWS = [{ text: [-26, 2.38], label: 'phrases', color: 'grey', anchor: 'start' }, { text: [-26, 0.98], label: 'chunks', color: 'blue', anchor: 'start' }, { text: [-26, -0.42], label: 'caractère', color: 'grey', anchor: 'start' }]
const cut = (x, color = 'grey') => ({ seg: [[x, 0.1], [x, 2.3]], dash: true, color })
window.SCENE = {
  nodes: {
    q: { at: G(-2.6, 1), kind: 'token', text: 'question', color: 'grey' },
    qt: { at: G(0.8, 1), kind: 'token', text: 'E42 : que faire ?' },
    doc: { at: G(0, 3.8), kind: 'matrix', cw: 320, rows: col(P), label: 'Le document' },
    store: { at: G(0, 8), kind: 'database', label: 'Vector store' },
    ruler: { at: G(0, 4.4), kind: 'chart', w: 8.6, h: 3.2, x: [-27, 83], y: [0, 3.3], ticks: { x: [20, 40, 60, 80] }, draw: [...SENT, ...ROWS] },
    cm: { at: G(0, 8.6), kind: 'matrix', cw: 300, rows: col(KIDS), label: 'Les chunks' },
    ov: { at: G(0, 9.9), kind: 'matrix', cw: 300, rows: col(['Pompe P1 : 12 m3/h.', '3/h. E42 : pression', 'ssion basse. Vérifie', 'rifier le vase. Arr', 'Arrêt : couper Q3.', 'r Q3.']), label: 'Les chunks' },
    sim: { at: G(0, 5.4), kind: 'chart', w: 7, h: 3.8, x: [0.3, 3.7], y: [0, 1], ticks: { y: [0.5, 1] },
      axes: { y: 'cosinus' },
      draw: [...[1, 2, 3].map((k) => ({ text: [k, -0.09], label: `${k} et ${k + 1}`, color: 'grey' })), { text: [2, -0.28], label: 'phrases voisines', color: 'grey' }] },
    par: { at: G(0, 9.2), kind: 'matrix', cw: 320, rows: col(P), label: 'Trois chunks' },
    kids: { at: G(0, 4.8), kind: 'matrix', cw: 300, rows: col(KIDS), label: 'Enfants' },
    pars: { at: G(0, 8.6), kind: 'matrix', cw: 320, rows: col(P), label: 'Parents' },
    llm: { at: G(0, 6.4), kind: 'server', label: 'LLM' },
    ctx: { at: G(0, 9), kind: 'token', text: 'Alarme E42 de la pompe P1.', color: 'yellow' },
    orph: { at: G(0, 9.9), kind: 'token', text: 'Vérifier le vase.', color: 'blue' },
    sz: { at: G(0, 6), kind: 'chart', w: 8, h: 4, x: [0, 2250], y: [0, 4], ticks: { x: [256, 512, 1024, 2048] }, axes: { x: 'tokens' } },
  },
  links: [['doc', 'store'], ['kids', 'pars'], ['doc', 'llm'], ['llm', 'ctx']],
  metrics: ['Stratégie', 'Chunks', 'Phrases entières'],
  legend: { 'chunk': '#1d5fbf', 'cassé': '#c4242a', 'répond': '#2e7d32', 'contexte ajouté': '#b7791f' },
  steps: [
    { name: 'Un document, une question', text: 'Un modèle d\'embedding change un texte en un vecteur, et la recherche compare ce vecteur à celui de la question. Mais un document entier dans un seul vecteur, c\'est tout mélangé : la pompe, l\'alarme et l\'arrêt. Et au-delà de sa longueur maximale, le modèle coupe sans prévenir. On découpe donc le document en morceaux, les <i>chunks</i> : chacun aura son vecteur dans le <i>vector store</i>, la base qui garde les vecteurs. Document inventé, 80 caractères, et une question : « E42 : que faire ? ».',
      show: ['q', 'qt', 'doc', 'store'], flow: [{ path: ['doc', 'store'], kind: 'chunk' }], badge: { store: '1 vecteur par chunk' },
      metrics: { 'Stratégie': '–', Chunks: '–', 'Phrases entières': '–' } },
    { name: 'Fixed : tous les 20 caractères', text: 'Le plus simple : un chunk tous les N caractères, ici N = 20 (en vrai on compte plutôt en tokens, 512 par exemple). 80 / 20 = <b>4 chunks</b>. La coupe ne regarde pas le texte : celle du caractère 40 tombe au milieu de « basse ». La question sur E42 trouvera « E42 : pression bass », et la consigne « Vérifier le vase » est dans le chunk d\'à côté.',
      show: ['ruler', 'cm'], rows: { cm: col(['Pompe P1 : 12 m3/h.', 'E42 : pression bass', 'e. Vérifier le vase.', 'Arrêt : couper Q3.']) }, cells: { cm: { '1,0': 'hot', '2,0': 'hot' } },
      chart: { ruler: [cut(20), cut(40, 'red'), cut(60), ...chunk(0, 20, 1.1, 'blue', '1'), ...chunk(20, 40, 1.1, 'blue', '2'), ...chunk(40, 60, 1.1, 'blue', '3'), ...chunk(60, 80, 1.1, 'blue', '4'), { dot: [40, 2.5], color: 'red' }, { text: [40, 0.45], label: 'bass | e', color: 'red' }] },
      metrics: { 'Stratégie': 'fixed 20', Chunks: '4', 'Phrases entières': ['3 sur 4', 'bad'] } },
    { name: 'Overlap : se chevaucher', text: 'Remède habituel : l\'<i>overlap</i>, chaque chunk reprend la fin du précédent. Avec 5 caractères repris, on avance de 20 − 5 = 15 : départs à 0, 15, 30, 45, 60 et 75, soit <b>6 chunks</b> au lieu de 4, 50 % d\'index en plus. Ici ça n\'arrange rien : les phrases 2 et 3 ne sont entières dans aucun chunk, et le dernier, « r Q3. », ne veut rien dire. Le dépôt cite des mesures de 2026 où l\'overlap n\'apporte souvent aucun gain : on mesure avant d\'en mettre.',
      show: ['ruler', 'ov'], cells: { ov: { '1,0': 'hot', '2,0': 'hot', '3,0': 'hot', '5,0': 'hot' } },
      chart: { ruler: [...chunk(0, 20, 1.6), ...chunk(15, 35, 1), ...chunk(30, 50, 1.6), ...chunk(45, 65, 1), ...chunk(60, 80, 1.6), ...chunk(75, 80, 1, 'red'), { text: [77, 0.35], label: 'r Q3.', color: 'red' }, { text: [17.5, 0.35], label: '5 repris', color: 'blue' }] },
      metrics: { 'Stratégie': 'fixed 20, overlap 5', Chunks: ['6', 'bad'], 'Phrases entières': ['2 sur 4', 'bad'] } },
    { name: 'Recursive : couper aux frontières', text: 'La stratégie par défaut : on essaie les séparateurs du plus fort au plus faible, ligne vide, retour à la ligne, « . », espace, et on ne descend d\'un cran que pour un morceau encore trop grand. Ligne vide : trois paragraphes de 19, 39 et 18 caractères. 19 et 18 tiennent dans 20. Le 39 est trop grand : on le recoupe au « . », en 20 et 17. <b>4 chunks</b>, aucune phrase coupée. Deux voisins qui tiendraient ensemble dans la taille seraient recollés.',
      show: ['ruler', 'cm'],
      chart: { ruler: [cut(20), cut(42), cut(61), ...chunk(0, 19, 1.1, 'blue', '19'), ...chunk(21, 41, 1.1, 'blue', '20'), ...chunk(43, 60, 1.1, 'blue', '17'), ...chunk(62, 80, 1.1, 'blue', '18')] },
      metrics: { 'Stratégie': 'recursive 20', Chunks: '4', 'Phrases entières': ['4 sur 4', 'good'] } },
    { name: 'Semantic : couper où le sujet change', text: 'Autre idée : laisser le sens décider. On calcule l\'embedding de chaque phrase, puis le cosinus entre deux phrases voisines ; sous un seuil, ici 0,6, on coupe. Cosinus inventés : 0,35, 0,72, 0,41. Les phrases 2 et 3 restent ensemble : <b>3 chunks</b>, et la consigne reste collée à son alarme. C\'est plus lent et pas toujours meilleur : le dépôt cite une étude où le recursive à 512 tokens fait 69 % de bonnes réponses contre 54 % pour le semantic. Seuil trop haut : des miettes, d\'où une taille minimale.',
      show: ['sim', 'par'], cells: { par: { '1,0': 'ok' } },
      chart: { sim: [{ seg: [[0.3, 0.6], [3.7, 0.6]], dash: true, color: 'grey' }, { text: [3.7, 0.66], label: 'seuil 0,6', color: 'grey', anchor: 'end' }, { bar: [1, 0.35], label: '0,35', color: 'blue', width: 0.8 }, { bar: [2, 0.72], label: '0,72', color: 'green', width: 0.8 }, { bar: [3, 0.41], label: '0,41', color: 'blue', width: 0.8 },
        { text: [1, 0.15], label: 'coupe', color: 'blue' }, { text: [2, 0.33], label: 'ensemble', color: 'green' }, { text: [3, 0.18], label: 'coupe', color: 'blue' }] },
      metrics: { 'Stratégie': 'semantic 0,6', Chunks: '3', 'Phrases entières': ['4 sur 4', 'good'] } },
    { name: 'Parent-document : chercher petit, rendre grand', text: 'Un petit chunk se retrouve bien mais il lui manque le contexte ; un grand, c\'est l\'inverse. On garde les deux : des <b>enfants</b> de 20 caractères pour chercher, et leur <b>parent</b>, ici le paragraphe, pour répondre. La question trouve l\'enfant « E42 : pression basse » ; on rend son parent, qui contient « Vérifier le vase ». Si deux enfants trouvés ont le même parent, on ne le rend qu\'une fois.',
      show: ['q', 'qt', 'kids', 'pars'], cells: { kids: { '1,0': 'on' }, pars: { '1,0': 'ok' } }, state: { qt: 'on' },
      flow: [{ path: ['kids', 'pars'], kind: 'répond' }],
      metrics: { 'Stratégie': 'parent-document', Chunks: '4 enfants, 3 parents' } },
    { name: 'Contextual retrieval : situer le chunk', text: 'Reste un chunk orphelin : « Vérifier le vase. » ne contient aucun mot de la question. Le <i>contextual retrieval</i> demande à un LLM, qui lit le document entier, d\'écrire une phrase qui situe chaque chunk, et la colle devant avant de calculer l\'embedding. « Alarme E42 de la pompe P1. Vérifier le vase. » : maintenant le chunk parle d\'E42. Le dépôt cite 35 à 50 % de mieux sur la recherche dans le test d\'Anthropic. Le prix : un appel au LLM par chunk, au moment d\'indexer.',
      show: ['doc', 'llm', 'ctx', 'orph'], at: { doc: G(0, 3.4) }, flow: [{ path: ['doc', 'llm', 'ctx'], kind: 'contexte ajouté' }],
      metrics: { 'Stratégie': 'contextual', Chunks: '4, situés' } },
    { name: 'Quelle taille ?', text: 'La taille se règle sur le genre de question (en tokens, d\'un benchmark que cite le dépôt) : 256 à 512 pour un fait précis, 512 à 1 024 pour une analyse qui croise plusieurs passages, 1 024 à 2 048 pour comprendre une section entière. Assez grand pour contenir la réponse et ce qui l\'entoure, assez petit pour ne pas la noyer. Le départ conseillé : recursive, 512 tokens, sans overlap ; puis on mesure, sur une cinquantaine de vraies questions, si le bon chunk sort dans les 5 premiers (<i>recall@5</i>).',
      show: ['sz'],
      chart: { sz: [...chunk(256, 512, 3, 'blue', 'fait précis'), ...chunk(512, 1024, 2, 'blue', 'analyse'), ...chunk(1024, 2048, 1, 'blue', 'section entière'), { dot: [512, 0], color: 'green' }, { text: [560, 0.4], label: 'départ : 512', color: 'green', anchor: 'start' }] },
      metrics: { 'Stratégie': 'recursive 512', Chunks: 'à mesurer', 'Phrases entières': '–' } },
  ],
}
}
