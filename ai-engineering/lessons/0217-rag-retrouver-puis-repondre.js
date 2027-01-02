// The scene of the lesson: one question through a RAG pipeline (index, embed the question, top-k, augment the prompt, generate).
// The pipeline, the prompt's two instructions, « k = 5 to 10 », « 256 to 512 tokens per chunk » and « $1,000 to $100,000+ per fine-tuning run »
// are the repo's lesson. The shop's wiki, its four chunks, the two questions and the answers are an INVENTED example.
// The cosines are recomputed with the repo's TF-IDF (tf = count / length, idf = ln((N + 1) / (df + 1)) + 1, N = 4 chunks):
// idf retour 1.511, entreprise 1.916, standard 1.511, sous and jours 1.223, every other word 1.916.
// « retour entreprise » against c2: dot ∝ 1.511² + 1.916² = 5.954, lengths ∝ √5.954 = 2.440 and √12.617 = 3.552, cosine 5.954 / (2.440 × 3.552) = 0.687 (47°);
// against c1 0.279, c3 and c4 0 (90°). The prompt numbers its sources [1], [2] where the repo writes [Source 1], [Source 2]. « garantie standard » (garantie is in no chunk): c1 0.451, c3 0.393, c2 and c4 0.
// Budget: 5 chunks × 512 tokens = 2 560 tokens.
// The chunks and the prompt are matrices (lists of lines), the vectors arrows, the scores bars, the store a database, the model a server.
// Blue is the question, green what is kept and right, red what is wrong, grey what is left out.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const rad = (deg, r = 1) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)]
const arrow = (deg, label, color) => ({ arrow: [[0, 0], rad(deg)], label, color })
const under = (names) => names.map((label, k) => ({ text: [k + 1, -0.07], label, color: 'grey' }))
const bars = (values, colors) => values.map((v, k) => ({ bar: [k + 1, Math.max(v, 0.008)], label: String(v).replace('.', ','), color: colors[k] }))
const CUT = [{ seg: [[2.5, 0], [2.5, 0.8]], dash: true, color: 'grey' }, { text: [2.65, 0.74], label: 'k = 2 : on coupe ici', color: 'grey', anchor: 'start' }]
const CHUNKS = ['c1 · retour standard sous 30 jours', 'c2 · retour entreprise sous 60 jours', 'c3 · livraison standard en 5 jours', 'c4 · support par mail sous 24 h']
const PROMPT = ['Réponds d\'après le contexte SEUL.', 'Sinon, dis que tu ne sais pas.', '[1] retour entreprise sous 60 jours', '[2] retour standard sous 30 jours', 'Question : retour entreprise ?']
const BARS = { at: G(0, 7.3), kind: 'chart', w: 7, h: 4.4, x: [0.3, 4.7], y: [0, 0.85], ticks: { y: [0.25, 0.5, 0.75] }, axes: { y: 'cosinus avec la question' } }
window.SCENE = {
  nodes: {
    chunks: { at: G(0, 7.6), kind: 'matrix', cw: 300, rows: CHUNKS.map((c) => [c]), label: 'Le wiki de la boutique' },
    prompt: { at: G(0, 7.6), kind: 'matrix', cw: 320, rows: PROMPT.map((p) => [p]), label: 'Le prompt' },
    vec: { at: G(0, 7.3), kind: 'chart', w: 7.1, h: 5.5, x: [-0.1, 1.45], y: [-0.05, 1.15] },
    top: { ...BARS, draw: under(['c2', 'c1', 'c3', 'c4']) },
    off: { ...BARS, draw: under(['c1', 'c3', 'c2', 'c4']) },
    user: { at: G(-3, 1.9), kind: 'person', size: 2, label: 'Toi' },
    store: { at: G(-0.4, 2.5), kind: 'database', color: 'yellow', label: 'Vector store' },
    llm: { at: G(3, 2.3), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
  },
  links: [['user', 'llm', 'both'], ['chunks', 'store'], ['prompt', 'llm']],
  metrics: ['Chunks indexés', 'Dans le prompt', 'Réponse'],
  legend: { 'la question': '#1d5fbf', 'gardé, juste': '#2e7d32', 'faux': '#c4242a' },
  steps: [
    { name: 'Le modèle seul invente', text: 'Tu demandes à un <i>LLM</i> (le modèle de langage) : « retour entreprise ? », le délai pour renvoyer une commande passée par une entreprise. La règle est dans le wiki de la boutique (exemple inventé) : 60 jours. Le modèle n\'a jamais lu ce wiki. Il répond « 30 jours », la règle la plus courante ailleurs, avec aplomb.',
      show: ['user', 'llm', 'chunks'], cells: { chunks: { '1,0': 'ok' } }, state: { llm: 'hot' }, badge: { llm: '« 30 jours »' }, flow: [{ path: ['user', 'llm'], kind: 'la question' }],
      metrics: { 'Chunks indexés': '0', 'Dans le prompt': '–', Réponse: ['30 jours', 'bad'] } },
    { name: 'Indexer : une fois, à l\'avance', text: 'Le <i>RAG</i> (<i>Retrieval-Augmented Generation</i>, générer à partir de ce qu\'on a retrouvé) laisse le modèle tel quel et lui apporte les bons passages. D\'abord l\'<b>indexation</b>, faite à l\'avance : le wiki est découpé en <i>chunks</i> (morceaux), ici quatre. Chacun reçoit un vecteur, son <i>embedding</i>. Vecteurs et textes sont rangés dans un <i>vector store</i>.',
      show: ['chunks', 'store'], badge: { store: '4 vecteurs' }, state: { store: 'on' }, flow: [{ path: ['chunks', 'store'] }],
      metrics: { 'Chunks indexés': '4', Réponse: '–' } },
    { name: 'La question devient un vecteur', text: 'À chaque question, la recette qui a servi pour les chunks la change en vecteur : une flèche. Deux textes qui parlent de la même chose donnent deux flèches de direction proche, et le <b>cosinus</b> de leur angle le mesure : 1 pour la même direction, 0 pour rien en commun. Ici, avec le TF-IDF du dépôt : c2 est à 47° de la question, cosinus <b>0,69</b> ; c4 à 90°, cosinus <b>0</b>.',
      show: ['vec'],
      chart: { vec: [arrow(90, 'c4 · cosinus 0', 'grey'), arrow(47, 'c2 · cosinus 0,69', 'green'), arrow(0, 'question', 'blue'),
        { curve: Array.from({ length: 9 }, (_, i) => rad(47 * i / 8, 0.42)), dash: true, color: 'green' }, { text: rad(23, 0.55), label: '47°', color: 'green' }] } },
    { name: 'Top-k : garder les plus proches', text: 'Le store compare la question aux quatre vecteurs et rend les <b>k</b> meilleurs. Ici k = 2 : c2 (0,69) et c1 (0,28). c3 et c4, à 0, restent dehors. C\'est le <i>retrieval</i>, la recherche : un classement, pas encore une réponse. Note que c1 parle du retour standard : proche de la question, mais ce n\'est pas la bonne règle.',
      show: ['top'],
      chart: { top: [...bars([0.69, 0.28, 0, 0], ['green', 'green', 'grey', 'grey']), ...CUT] },
      metrics: { 'Dans le prompt': 'c2, c1' } },
    { name: 'Augmenter : les chunks dans le prompt', text: 'Le programme écrit alors le <i>prompt</i>, le texte envoyé au modèle : une consigne, les chunks retrouvés numérotés [1] et [2], puis la question. La consigne dit deux choses : réponds <b>seulement</b> d\'après le contexte, et si l\'information n\'y est pas, dis-le. C\'est le « augmented » de RAG.',
      show: ['prompt'], cells: { prompt: { '2,0': 'ok', '3,0': 'ok', '4,0': 'on' } } },
    { name: 'Générer : une réponse qui cite', text: 'Le modèle lit ce prompt et répond : « 60 jours [1] ». Ses poids n\'ont pas bougé : c\'est son contexte qui a changé, le temps d\'une question. Et tu peux vérifier, parce que la source citée est un passage que tu peux ouvrir.',
      show: ['prompt', 'llm', 'user'], cells: { prompt: { '2,0': 'ok' } }, state: { llm: 'ok' }, badge: { llm: '60 jours [1]' },
      flow: [{ path: ['prompt', 'llm', 'user'], kind: 'gardé, juste' }],
      metrics: { Réponse: ['60 jours', 'good'] } },
    { name: 'La recherche rend toujours k chunks', text: 'Autre question : « garantie standard ? ». Le wiki ne dit rien de la garantie, mais le mot « standard » suffit : c1 (0,45) et c3 (0,39) sortent en tête. Le top-k rend <b>toujours</b> k chunks, bons ou pas. C\'est la consigne du prompt qui protège : le modèle doit dire « je n\'ai pas l\'information » au lieu de broder à partir du retour et de la livraison.',
      show: ['off'],
      chart: { off: [...bars([0.45, 0.39, 0, 0], ['red', 'red', 'grey', 'grey']), ...CUT] },
      metrics: { 'Dans le prompt': ['c1, c3', 'bad'], Réponse: 'je ne sais pas' } },
    { name: 'Le document change, pas le modèle', text: 'La règle passe à 90 jours. Tu remplaces c2 et tu recalcules <b>un</b> vecteur : c\'est fait en quelques minutes, et le modèle n\'est pas touché. Avec du <i>fine-tuning</i> (réentraîner le modèle sur le wiki), il faudrait repayer un entraînement à chaque changement, 1 000 à 100 000 $ selon le dépôt. Reste à tenir le budget du prompt : k = 5 chunks de 512 tokens, c\'est 5 × 512 = 2 560 tokens par question.',
      show: ['chunks', 'store', 'llm'], rows: { chunks: CHUNKS.map((c, k) => [k === 1 ? 'c2 · retour entreprise sous 90 jours' : c]) }, cells: { chunks: { '1,0': 'on' } },
      state: { store: 'on' }, badge: { store: '1 vecteur refait', llm: 'poids inchangés' }, flow: [{ path: ['chunks', 'store'] }],
      metrics: { 'Chunks indexés': '4', 'Dans le prompt': '–', Réponse: '–' } },
  ],
}
}
