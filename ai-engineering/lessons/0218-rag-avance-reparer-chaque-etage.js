// The scene of the lesson: one question through an advanced RAG, one stage per step (HyDE, metadata filter, hybrid search fused by RRF,
// cross-encoder reranker), then its two measures (Recall@k, faithfulness).
// From the repo's lesson: the failure « close is not useful » (a chunk with the figure that does not use the question's words), the 2 million chunks,
// HyDE and its 500 to 2 000 ms, RRF = sum of 1 / (60 + rank) with its two cases (ranks 1 and 5: 1/61 + 1/65 = 0.0318; ranks 3 and 2: 1/63 + 1/62 = 0.0320, recomputed),
// « top 50 then top 5 », « a cross-encoder is 100 to 1 000 times slower », Recall@k as the mean over the questions of hits / relevant (its code),
// faithfulness as grounded sentences / sentences (its code).
// INVENTED: the question, the chunks and their texts, the cosines 0.82 … 0.72 of the first five, the angles of the arrows (question 52° from the right chunk,
// cos 0.62; imagined answer 20°, cos 0.94), the filter that keeps 40 000 chunks, 20 ms per pair (50 pairs = 1 s, 40 000 pairs = 800 s),
// the four test questions (1/1, 1/2, 0/1, 2/2: mean 2.5 / 4 = 0.625) and the four sentences of the answer (3 / 4 = 0.75).
// The funnel's bars are log10 of the counts (6.30, 4.60, 1.70, 0.70): the step's text says the scale is squeezed.
// Scores and counts are bars, embeddings arrows, tables matrices, the machines their models.
// Blue is the question, yellow the imagined answer, green the right chunk and what is kept or grounded, red what is close but useless or invented.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const rad = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)]
const arrow = (deg, label, color) => ({ arrow: [[0, 0], rad(deg)], label, color })
const under = (labels, y) => labels.map((label, k) => ({ text: [k + 1, y], label, color: 'grey' }))
const bar = (k, v, label, color) => ({ bar: [k, v], label, color })
window.SCENE = {
  nodes: {
    near: { at: G(0, 7.3), kind: 'chart', w: 7.2, h: 4.6, x: [0.3, 6.7], y: [0, 1.05], ticks: { y: [0.5, 1] }, axes: { y: 'cosinus avec la question' }, draw: under(['1er', '2e', '3e', '4e', '5e', '9e'], -0.08) },
    hyde: { at: G(0, 7.3), kind: 'chart', w: 7.1, h: 5.5, x: [-0.1, 1.45], y: [-0.05, 1.15] },
    meta: { at: G(0, 6), kind: 'matrix', cw: 112, rows: [['chunk', 'catégorie', 'date'], ['recettes T3', 'finance', '2026-10'], ['stratégie CA', 'finance', '2024-02'], ['avis sur le CA', 'blog', '2026-09'], ['prévisions CA', 'finance', '2026-08']], label: 'Chunks et metadata' },
    rrf: { at: G(0, 5.4), kind: 'matrix', cw: 86, rows: [['chunk', 'vecteurs', 'BM25', 'somme'], ['A', '1er : 1/61', '5e : 1/65', '0,0318'], ['B', '3e : 1/63', '2e : 1/62', '0,0320']], label: 'RRF : 1 / (60 + rang)' },
    funnel: { at: G(0, 7.3), kind: 'chart', w: 7, h: 4.8, x: [0.3, 4.7], y: [0, 7.4], axes: { y: 'chunks restants' }, draw: under(['base', 'filtre', 'fusion', 'reranker'], -0.55) },
    recall: { at: G(0, 6), kind: 'matrix', cw: 80, rows: [['question', 'utiles', 'trouvés', 'recall'], ['q1', 1, 1, 1], ['q2', 2, 1, 0.5], ['q3', 1, 0, 0], ['q4', 2, 2, 1]], label: 'Top-5 de chaque question' },
    faith: { at: G(0, 6), kind: 'matrix', cw: 170, rows: [['phrase de la réponse', 'dans les chunks ?'], ['T3 : 47,2 M€', 'oui'], ['+8 % sur un an', 'oui'], ['C\'est un record', 'non'], ['Abonnements en tête', 'oui']], label: 'La réponse, phrase par phrase' },
    user: { at: G(-3, 1.9), kind: 'person', size: 2, label: 'Toi' },
    llm: { at: G(3, 2.3), kind: 'server', label: 'LLM' },
    store: { at: G(-3, 6.8), kind: 'database', label: 'Recherche hybride' },
    rer: { at: G(2.2, 6.8), kind: 'server', label: 'Reranker' },
  },
  links: [['user', 'llm', 'both'], ['llm', 'store', false, 'HyDE'], ['store', 'rer', false, '50 chunks'], ['rer', 'llm', false, '5 chunks']],
  metrics: ['Candidats', 'Recall@5', 'Faithfulness'],
  legend: { question: '#1d5fbf', 'imaginée': '#b7791f', 'bon, gardé': '#2e7d32', 'à écarter': '#c4242a' },
  steps: [
    { name: 'Proche n\'est pas utile', text: 'Un RAG simple garde les 5 chunks les plus proches de la question. Tu demandes « chiffre d\'affaires du dernier trimestre ? » à une base de 2 000 000 de chunks (exemple inventé). Les cinq premiers parlent tous de chiffre d\'affaires : stratégie, prévisions, avis. Aucun ne donne le nombre. Le bon chunk, « recettes T3 : 47,2 M€ », n\'emploie pas les mots de la question : cosinus 0,62, 9<sup>e</sup>. Ressembler à la question n\'est pas y répondre.',
      show: ['near'],
      chart: { near: [bar(1, 0.82, '0,82', 'red'), bar(2, 0.79, '0,79', 'red'), bar(3, 0.77, '0,77', 'red'), bar(4, 0.74, '0,74', 'red'), bar(5, 0.72, '0,72', 'red'), bar(6, 0.62, '0,62', 'green'),
        { seg: [[5.5, 0], [5.5, 1]], dash: true, color: 'grey' }, { text: [5.4, 0.98], label: 'top-5', color: 'grey', anchor: 'end' }, { text: [5.65, 0.8], label: 'le bon', color: 'green', anchor: 'start' }] },
      metrics: { Candidats: '2 000 000', 'Recall@5': '–', Faithfulness: '–' } },
    { name: 'HyDE : chercher avec une réponse imaginée', text: 'Une question et sa réponse ne s\'écrivent pas pareil. <i>HyDE</i> (<i>Hypothetical Document Embeddings</i>) demande d\'abord à un LLM d\'imaginer une réponse : « Au T3, les recettes ont atteint 50 M€ ». Le chiffre est faux, peu importe : c\'est cette phrase qu\'on change en vecteur pour chercher. Sa flèche est à 20° du bon chunk (cosinus <b>0,94</b>) ; celle de la question en était à 52° (0,62). Prix : un appel au LLM de plus, 500 à 2 000 ms selon le dépôt.',
      show: ['hyde'],
      chart: { hyde: [arrow(8, 'question · 0,62', 'blue'), arrow(60, 'le bon chunk', 'green'), arrow(40, 'réponse imaginée · 0,94', 'yellow')] } },
    { name: 'Filtrer avant de chercher', text: 'Chaque chunk est rangé avec ses <i>metadata</i> (ses étiquettes) : catégorie, date, source. « Dernier trimestre » devient un filtre : catégorie = finance, date à partir de 2026-07. Le plan de 2024 et le billet de blog sortent <b>avant</b> tout calcul de cosinus. Il reste 40 000 chunks sur 2 000 000 : moins de travail, moins de faux amis. Les prévisions passent le filtre : il ne fait pas tout.',
      show: ['meta'], cells: { meta: { '1,*': 'ok', '4,*': 'ok', '2,2': 'hot', '3,1': 'hot' } },
      metrics: { Candidats: '40 000' } },
    { name: 'Deux recherches, un seul classement', text: 'Les vecteurs ratent un mot exact comme « T3 » ou un code d\'erreur ; la recherche par mots-clés, <i>BM25</i>, rate les reformulations. On lance les deux, et on fusionne avec <i>RRF</i> : chaque liste donne 1 / (60 + rang) à ses chunks, on additionne. A, 1<sup>er</sup> et 5<sup>e</sup> : 1/61 + 1/65 = <b>0,0318</b>. B, 3<sup>e</sup> et 2<sup>e</sup> : 1/63 + 1/62 = <b>0,0320</b>. B passe devant : bien placé deux fois vaut mieux que premier une seule fois. On garde les 50 premiers.',
      show: ['rrf'], cells: { rrf: { '2,*': 'ok' } },
      metrics: { Candidats: '50' } },
    { name: 'Reranker : 50 lus, 5 gardés', text: 'Dernier tri : un <i>cross-encoder</i> lit la question et un chunk <b>ensemble</b>, et note la paire. Plus juste, mais 100 à 1 000 fois plus lent qu\'un cosinus, dit le dépôt. À 20 ms la paire (chiffre inventé) : 50 candidats = 1 seconde ; les 40 000 chunks filtrés = 800 secondes. D\'où l\'entonnoir : chaque étage coûte plus cher et travaille sur moins de chunks. Les barres sont tassées : un cran de hauteur vaut × 10.',
      show: ['funnel'],
      chart: { funnel: [bar(1, 6.301, '2 000 000', 'grey'), bar(2, 4.602, '40 000', 'grey'), bar(3, 1.699, '50', 'grey'), bar(4, 0.699, '5', 'green')] },
      metrics: { Candidats: ['5', 'good'] } },
    { name: 'Mesurer la recherche : Recall@k', text: 'Sans mesure, tu règles à l\'aveugle. Prépare des questions de test dont tu connais les chunks utiles. Pour chacune : chunks utiles présents dans le top-5, divisé par chunks utiles. Ici 1/1, 1/2, 0/1 et 2/2, soit 1 ; 0,5 ; 0 ; 1. La moyenne, 2,5 / 4 = <b>0,625</b>, est le <i>Recall@5</i>. Pour q3, le modèle ne verra jamais le bon chunk : aucun prompt ne rattrape ça.',
      show: ['recall'], cells: { recall: { '3,*': 'hot', '1,3': 'ok', '4,3': 'ok' } },
      metrics: { 'Recall@5': '0,625' } },
    { name: 'Mesurer la réponse : faithfulness', text: 'Deuxième mesure, sur la réponse : chaque phrase est-elle appuyée par les chunks du prompt ? Ici 3 phrases sur 4 : la <i>faithfulness</i> (fidélité) vaut 3 / 4 = <b>0,75</b>. « C\'est un record » n\'est dans aucun chunk : le modèle l\'a ajouté. Méfie-toi d\'un contrôle qui compte seulement les mots communs, comme le code du dépôt : « sous 90 jours » face à un chunk qui dit « sous 60 jours » passerait, presque tous les mots y sont.',
      show: ['faith'], cells: { faith: { '1,1': 'ok', '2,1': 'ok', '4,1': 'ok', '3,*': 'hot' } },
      metrics: { Faithfulness: '0,75' } },
    { name: 'Quel étage réparer ?', text: 'Le pipeline entier : ta question, la réponse imaginée, la recherche hybride sur les chunks filtrés, 50 candidats, le reranker, 5 chunks, la réponse. Les deux mesures disent où est la panne. Recall@5 bas : le bon chunk n\'arrive pas, répare la recherche (filtre, HyDE, mots-clés, découpage). Recall@5 bon et faithfulness basse : le bon chunk est là et le modèle brode, répare le prompt ou la génération.',
      show: ['user', 'llm', 'store', 'rer'], badge: { store: 'Recall@5', llm: 'faithfulness' }, state: { store: 'on', llm: 'on' },
      flow: [{ path: ['user', 'llm', 'store', 'rer', 'llm', 'user'], kind: 'question' }] },
  ],
}
}
