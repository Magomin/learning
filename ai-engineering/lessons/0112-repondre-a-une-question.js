// The scene of the lesson: answering a question from documents. Retrieve the passages, let a reader pick the answer span, score the answer.
// From the repo's lesson and its code/main.py: the question « When was the first iPhone released? », the four passages, the toy retrieval score
// (for each distinct word of the question found in the passage, its count there / (1 + passage length / 10)), top_k = 2, Exact Match, token F1 and their five cases.
// Recomputed here from those formulas: scores P1 2.00, P2 1.05, P3 0, P4 2.35 (the iPod passage comes first); F1 1, 0.67, 1, 0.5, 0.
// The start and end scores of the reader (steps 4 to 6) are INVENTED: the repo prints none.
// The people and machines are their models, the corpus a list between brackets, the scores bars, the metrics a matrix.
// Green: the right passage, the right answer. Red: the wrong one. Blue: « the answer starts here ». Yellow: « the answer ends here ».
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const fr = (v) => v.toFixed(2).replace('.', ',')
const CORPUS = [['P1 · Apple Inc. released the first'], ['iPhone on June 29, 2007.'], ['P2 · Macworld 2007 featured the iPhone'], ['announcement by Steve Jobs.'],
  ['P3 · Android launched in 2008 as'], ['Google\'s mobile operating system.'], ['P4 · The first iPod was released'], ['in 2001.']]
const QUESTION = [['Q · When was the first iPhone released?']]
const SCORES = [2, 2 / 1.9, 0, 4 / 1.7]
const rank = (upTo, tone = []) => [
  ...SCORES.map((v, k) => ({ bar: [k + 1, k < upTo ? v : 0], width: 0.55, label: k < upTo ? fr(v) : '', color: tone[k] || 'white' })),
  ...SCORES.map((v, k) => ({ text: [k + 1, -0.5], label: 'P' + (k + 1), color: 'grey' })),
]
// one pair of bars per word: blue = start score, yellow = end score; the words stand under the axis, on three levels so that they do not touch
const reader = (words, start, end, named) => [
  ...words.flatMap((w, k) => [
    { bar: [k + 1 - 0.2, start[k]], width: 0.36, color: 'blue', label: named.includes('s' + k) ? fr(start[k]).replace(/0$/, '') : '' },
    { bar: [k + 1 + 0.2, end[k]], width: 0.36, color: 'yellow', label: named.includes('e' + k) ? fr(end[k]).replace(/0$/, '') : '' },
    { text: [k + 1, -0.65 - 0.85 * (k % 3)], label: w, color: 'grey' },
  ]),
]
const P1 = ['apple', 'inc', 'released', 'the', 'first', 'iphone', 'on', 'june', '29', '2007']
const S1 = [0.2, 0.1, 0.4, 0.8, 1.5, 0.9, 0.6, 4.6, 1.8, 1.2], E1 = [0.1, 0.3, 0.2, 0.1, 0.3, 1.6, 0.2, 0.9, 2.2, 4.1]
const P4 = ['(rien)', 'the', 'first', 'ipod', 'was', 'released', 'in', '2001']
const S4 = [3.8, 0.3, 0.6, 0.5, 0.2, 0.4, 0.9, 3.0], E4 = [3.4, 0.1, 0.2, 0.6, 0.1, 0.3, 0.2, 2.9]
const band = (from, to, color, label) => [{ area: [[from - 0.45, 0], [to + 0.45, 0], [to + 0.45, 5.4], [from - 0.45, 5.4]], color }, { text: [(from + to) / 2, 5.9], label, color }]
const EVAL = [['réponse', 'EM', 'F1'], ['June 29, 2007', '1', '1'], ['June 29th, 2007', '0', '0,67'], ['29 June 2007', '0', '1'], ['2007', '0', '0,50'], ['2008', '0', '0']]
const PROMPT = [['Contexte : P4, P1'], ['Question : When was the first iPhone…'], ['Consigne : réponds avec ce contexte,'], ['sinon dis « I don\'t know »']]
window.SCENE = {
  nodes: {
    user: { at: G(-3.6, 2), kind: 'person', size: 1.8, label: 'Utilisateur' },
    llm: { at: G(3.6, 2), kind: 'server', color: 'grey', label: 'Modèle (LLM)' },
    store: { at: G(0, 4.8), kind: 'database', color: 'grey', label: 'Corpus' },
    prompt: { at: G(0, 9.2), kind: 'matrix', cw: 350, rows: PROMPT, label: 'Prompt envoyé au modèle' },
    corpus: { at: G(0, 5.6), kind: 'matrix', cw: 350, rows: CORPUS, label: 'Corpus : 4 passages' },
    rank: { at: G(0, 9.6), kind: 'chart', w: 7, h: 2.8, x: [0.4, 4.6], y: [0, 3] },
    q: { at: G(0, 1.5), kind: 'matrix', cw: 350, rows: QUESTION },
    span: { at: G(0, 6.6), kind: 'chart', w: 8, h: 4, x: [0.3, 10.7], y: [0, 6.5], ticks: { y: [2, 4] } },
    score: { at: G(0, 6.6), kind: 'matrix', cw: 124, rows: EVAL },
  },
  links: [['user', 'llm', 'both'], ['user', 'store'], ['store', 'llm']],
  metrics: ['Passages lus', 'Réponse', 'Note du span'],
  steps: [
    { name: 'Répondre de mémoire', text: 'Question : « When was the first iPhone released? » Réponse attendue : June 29, 2007. Un <i>LLM</i> seul répond avec ce que ses poids ont retenu à l\'entraînement : c\'est le <i>closed-book</i> (livre fermé). C\'est rapide, et souvent juste sur un fait très répété. Sur un fait rare ou récent, il invente avec le même aplomb, et rien ne permet de vérifier.',
      show: ['user', 'llm'], state: { llm: 'hot' }, badge: { llm: 'de mémoire : 2007 ?' }, flow: [{ path: ['user', 'llm'] }],
      metrics: { 'Passages lus': '0', Réponse: ['de mémoire', 'bad'], 'Note du span': '–' } },
    { name: 'Chercher avant de répondre', text: 'Autre voie : garder des textes, le <b>corpus</b> (ici les 4 passages du dépôt), et trouver d\'abord lequel lire. C\'est le travail du <i>retriever</i>. Celui du dépôt, volontairement simple, note chaque passage : <b>mots de la question présents dans le passage / (1 + longueur du passage / 10)</b>. P1 contient the, first, iphone et released, et compte 10 mots : 4 / (1 + 1) = <b>2,00</b>.',
      show: ['corpus', 'rank'], cells: { corpus: { '0,0': 'ok', '1,0': 'ok' } }, chart: { rank: rank(1, ['green']) },
      metrics: { 'Passages lus': '–', Réponse: '–' } },
    { name: 'Le mauvais passage arrive premier', text: 'P2 : the et iphone, sur 9 mots, 2 / 1,9 = 1,05. P3 : aucun mot, 0. P4, qui parle de l\'iPod : the, first, was et released, sur 7 mots, 4 / 1,7 = <b>2,35</b>. Il passe devant P1 : compter des mots ne dit pas de quoi parle un texte. On garde donc les <i>k</i> meilleurs, ici k = 2 : P4 et P1. Avec k = 1, la date ne serait jamais lue, et aucun lecteur ne rattrape un passage absent.',
      show: ['corpus', 'rank'], cells: { corpus: { '0,0': 'ok', '1,0': 'ok', '6,0': 'hot', '7,0': 'hot' } }, chart: { rank: rank(4, ['green', 'white', 'white', 'red']) },
      metrics: { 'Passages lus': 'P4, P1' } },
    { name: 'Le lecteur note chaque mot', text: 'Le <i>reader</i> (lecteur) extractif est un modèle de la famille BERT. Il lit la question et un passage ensemble, puis donne deux notes à chaque mot du passage : à quel point la réponse <b>commence</b> ici (bleu), à quel point elle <b>finit</b> ici (jaune). Notes inventées pour l\'exemple, sur P1 : le début le plus probable est « June » (4,6), la fin la plus probable « 2007 » (4,1).',
      show: ['q', 'span'], chart: { span: [...reader(P1, S1, E1, ['s7', 'e9']), { text: [0.5, 6], label: 'bleu : début · jaune : fin', color: 'grey', anchor: 'start' }] } },
    { name: 'Le meilleur span', text: 'La réponse est un <i>span</i> : une suite de mots du passage, d\'un début à une fin. On prend la paire (début, fin) dont la somme des deux notes est la plus haute, la fin ne pouvant pas venir avant le début. June → 2007 : 4,6 + 4,1 = <b>8,7</b>. « 2007 » seul : 1,2 + 4,1 = 5,3. Le lecteur rend « June 29, 2007 », recopié du passage : il ne peut pas inventer une date qui n\'y est pas.',
      show: ['q', 'span'], chart: { span: [...band(8, 10, 'green', 'June 29, 2007 : 8,7'), ...reader(P1, S1, E1, ['s7', 'e9'])] },
      metrics: { Réponse: ['June 29, 2007', 'good'], 'Note du span': '4,6 + 4,1 = 8,7' } },
    { name: 'Quand le passage ne répond pas', text: 'Même question, posée sur P4, le passage de l\'iPod. Un lecteur entraîné sur SQuAD 2.0, un jeu de questions dont certaines n\'ont pas de réponse, note aussi une case « rien », placée avant le premier mot. Notes inventées : rien, 3,8 + 3,4 = <b>7,2</b> ; meilleur span, « 2001 », 3,0 + 2,9 = 5,9. Le vide gagne. Attention : selon le dépôt, le pipeline de Hugging Face rend quand même « 2001 » tant qu\'on n\'ajoute pas <code>handle_impossible_answer=True</code>.',
      show: ['q', 'span'], chart: { span: [...band(1, 1, 'green', 'rien : 7,2'), ...band(8, 8, 'red', '2001 : 5,9'), ...reader(P4, S4, E4, [])] },
      metrics: { 'Passages lus': 'P4 seul', Réponse: 'pas de réponse', 'Note du span': ['5,9 < 7,2', 'bad'] } },
    { name: 'Noter les réponses : EM et F1', text: '<i>Exact Match</i> (EM) : 1 si la réponse, mise en minuscules et sans ponctuation, est exactement celle attendue (ici « June 29, 2007 »), sinon 0. <b>F1</b> donne une note partielle. Avec P = mots communs / mots de la réponse et R = mots communs / mots attendus, F1 = 2 × P × R / (P + R). « 2007 » : P = 1, R = 1/3, F1 = <b>0,50</b>. « June 29th, 2007 » : 2 mots communs sur 3, F1 = 0,67, et EM = 0 pour deux lettres. « 29 June 2007 » : F1 = 1, car F1 ignore l\'ordre.',
      show: ['score'], cells: { score: { '1,1': 'ok', '2,1': 'hot', '3,1': 'hot', '4,1': 'hot', '5,1': 'hot', '1,2': 'ok', '3,2': 'ok', '5,2': 'hot' } },
      metrics: { 'Passages lus': '–', Réponse: '–', 'Note du span': '–' } },
    { name: 'Le RAG : chercher puis rédiger', text: 'Aujourd\'hui le lecteur est le plus souvent un LLM. Les passages trouvés sont collés dans son <i>prompt</i> (le texte qu\'on lui envoie), avec la question et une consigne : répondre seulement avec ce contexte, sinon dire « I don\'t know ». C\'est le <i>RAG</i>, <i>retrieval-augmented generation</i> : chercher, puis rédiger. La réponse est une phrase appuyée sur P1, et le modèle a le droit de dire qu\'il ne sait pas.',
      show: ['user', 'store', 'llm', 'prompt'], state: { llm: 'ok' }, badge: { llm: 'June 29, 2007 (P1)' }, cells: { prompt: { '0,0': 'ok' } },
      flow: [{ path: ['user', 'store'] }, { path: ['store', 'llm'] }, { path: ['llm', 'user'] }],
      metrics: { 'Passages lus': 'P4, P1', Réponse: ['June 29, 2007', 'good'] } },
  ],
}
}
