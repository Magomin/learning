// The scene of the lesson: the context window as a budget of tokens, and the four moves that spend it well.
// From the repo's lesson: the coding assistant's breakdown (system prompt 500, 50 tools 8 000, retrieved docs 4 000, 10 turns of history 6 000,
// query 200, generation 4 000 = 22 700 tokens, 18 % of 128 000); lost in the middle as it quotes Liu et al. 2023 (one relevant document among 20:
// 85-90 % right when it is first or last, 60-70 % at position 10); the reordering of its code on its demo scores (A 0.95, B 0.60, C 0.20, D 0.80, E 0.50
// → A, B, C, E, D); its registry of 10 tools with their token costs (1 580 in all) and its keyword sort, which keeps the 5 « code » tools (710) for
// « Fix the bug in auth.py »; the history rule of its code (over 5 000 tokens and more than 4 turns: the 2 oldest become a summary);
// « 10 chunks retrieved, 3 relevant » and « tools from 8 000 tokens to 1 000 ».
// INVENTED here: turns of exactly 600 tokens each, the 60-token summary, chunks of 400 tokens each. The dashed curve between the three measured
// ranges of lost in the middle is only a guide for the eye, not data.
// Recomputed: 22 700 / 128 000 = 17.7 %; 10 × 600 = 6 000 → 8 × 600 + 60 = 4 860; 3 × 400 = 1 200; 500 + 1 000 + 1 200 + 4 860 + 200 + 4 000 = 11 760 (52 % of 22 700).
// The budget is bars, the reading of the window a curve, the order of the documents bars by place, the tools a table, the turns bars.
// Green is what is kept or well placed, red what is dropped, wasted or badly read.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color = 'grey', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const PARTS = ['system', 'outils', 'docs', 'historique', 'question', 'réponse']
const BEFORE = [0.5, 8, 4, 6, 0.2, 4], AFTER = [0.5, 1, 1.2, 4.86, 0.2, 4]
const k = (v) => (v * 1000).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')
const budget = (tone = {}) => BEFORE.map((v, i) => ({ bar: [i + 1, v], label: k(v), color: tone[i] || 'grey' }))
const places = (order, scores, tone) => order.map((d, i) => ({ bar: [i + 1, scores[i]], label: d + ' · ' + String(scores[i]).replace('.', ','), color: tone[i] || 'grey' }))
const u = (x) => 65 + 22.5 * ((x - 10.5) / 9.5) ** 2
const TOOLS = [['outil', 'tokens'], ['read_file', 120], ['write_file', 150], ['search_code', 130], ['run_command', 140], ['create_calendar_event', 180], ['list_emails', 160], ['send_email', 200], ['web_search', 140], ['query_database', 170], ['generate_chart', 190]]
const KEPT = [1, 2, 3, 4, 9]
const sorted = Object.fromEntries(TOOLS.slice(1).map((_, i) => [`${i + 1},*`, KEPT.includes(i + 1) ? 'ok' : 'hot']))
window.SCENE = {
  nodes: {
    budget: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 6.6], y: [0, 9.6], ticks: { y: [2, 4, 6, 8] }, axes: { y: 'milliers de tokens' },
      draw: PARTS.map((p, i) => say(i + 1, i % 2 ? -1.45 : -0.75, p)) },
    lost: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 21.5], y: [50, 100], ticks: { x: [1, 10, 20], y: [60, 70, 85, 90] }, axes: { y: '% de bonnes réponses' }, label: 'Rang du bon document parmi 20' },
    order: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 5.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, axes: { y: 'score' },
      draw: [1, 2, 3, 4, 5].map((n) => say(n, -0.09, n === 1 ? 'début' : n === 5 ? 'fin' : n === 3 ? 'milieu' : '')) },
    tools: { at: [0, -0.5], kind: 'matrix', cw: 170, rows: TOOLS, label: 'Question : « Fix the bug in auth.py »' },
    turns: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 10.7], y: [0, 900], ticks: { y: [600] }, label: 'Tokens par tour, du plus vieux au plus récent' },
  },
  metrics: ['Tokens comptés', 'Part de la fenêtre', 'Geste'],
  legend: { 'gardé, bien placé': '#2e7d32', 'jeté, gâché, mal lu': '#c4242a' },
  steps: [
    { name: 'La fenêtre est un budget', text: 'Le <i>context</i> est tout ce que le modèle lit à un appel : ses règles (<i>system prompt</i>), les définitions de ses outils, les documents ramenés, l\'historique, la question ; et il faut garder de la place pour la réponse. Le compte du dépôt pour un assistant de code : 500 + 8 000 + 4 000 + 6 000 + 200 + 4 000 = <b>22 700 tokens</b>, 18 % d\'une fenêtre de 128 000. Tout cela est renvoyé et repayé à chaque appel.',
      show: ['budget'], chart: { budget: budget() },
      metrics: { 'Tokens comptés': '22 700', 'Part de la fenêtre': '18 %', Geste: '–' } },
    { name: 'Le milieu est mal lu', text: 'Il reste 82 % de place, mais la remplir ne sert à rien : un modèle ne lit pas sa fenêtre d\'un œil égal. La mesure que cite le dépôt (Liu et al., 2023) : un bon document caché parmi 20. Placé premier ou dernier, 85 à 90 % de bonnes réponses ; au rang 10, <b>60 à 70 %</b>. C\'est le <i>lost in the middle</i>. Chaque token sans rapport pousse quelque chose d\'utile vers ce creux.',
      show: ['lost'], chart: { lost: [{ curve: Array.from({ length: 39 }, (_, i) => [1 + i / 2, u(1 + i / 2)]), dash: true, color: 'grey' },
        { seg: [[1, 85], [1, 90]], color: 'green' }, { dot: [1, 85], color: 'green', r: 4 }, { dot: [1, 90], color: 'green', r: 4, label: '85 à 90 %' },
        { seg: [[20, 85], [20, 90]], color: 'green' }, { dot: [20, 85], color: 'green', r: 4 }, { dot: [20, 90], color: 'green', r: 4 }, say(19.6, 94, '85 à 90 %', 'green', 'end'),
        { seg: [[10, 60], [10, 70]], color: 'red' }, { dot: [10, 60], color: 'red', r: 4 }, { dot: [10, 70], color: 'red', r: 4, label: '60 à 70 %' }] },
      metrics: { Geste: 'mesurer' } },
    { name: 'Trié du meilleur au pire', text: 'Cinq documents ramenés, avec leur score de pertinence (l\'exemple du code du dépôt) : A 0,95, B 0,60, C 0,20, D 0,80, E 0,50. Le réflexe est de les ranger du meilleur au pire : A, D, B, E, C. Défaut : la dernière place, une des deux mieux lues, est donnée au pire document, et D, le deuxième meilleur, glisse déjà vers le milieu.',
      show: ['order'], chart: { order: places(['A', 'D', 'B', 'E', 'C'], [0.95, 0.8, 0.6, 0.5, 0.2], { 0: 'green', 4: 'red' }) },
      metrics: { Geste: 'trier' } },
    { name: 'Les meilleurs aux deux bouts', text: 'La règle du dépôt : dans la liste triée, on prend un document sur deux. Les rangs 1, 3, 5 (A, B, C) vont devant, dans cet ordre ; les rangs 2 et 4 (D, E) vont derrière, retournés : E puis D. Résultat : <b>A, B, C, E, D</b>. Les deux meilleurs tiennent les deux bouts, le pire est au milieu, là où il gêne le moins.',
      show: ['order'], chart: { order: places(['A', 'B', 'C', 'E', 'D'], [0.95, 0.6, 0.2, 0.5, 0.8], { 0: 'green', 4: 'green' }) },
      metrics: { Geste: 'réordonner' } },
    { name: 'N\'envoyer que les outils utiles', text: 'Chaque outil coûte sa définition à chaque appel. Les 10 outils du code du dépôt pèsent 1 580 tokens. Pour « Fix the bug in auth.py », un tri par mots-clés reconnaît une question de code (le mot « bug ») et ne garde que les 5 outils rangés sous « code » : 120 + 150 + 130 + 140 + 170 = <b>710 tokens</b>. L\'agenda et les mails restent dehors : moins de tokens, et moins d\'occasions de choisir le mauvais outil.',
      show: ['tools'], cells: { tools: sorted },
      metrics: { 'Tokens comptés': 'outils : 710', 'Part de la fenêtre': '–', Geste: 'trier les outils' } },
    { name: 'Résumer les vieux tours', text: 'L\'historique grossit d\'un tour à chaque échange. La règle du code du dépôt : tant qu\'il dépasse 5 000 tokens et compte plus de 4 tours, les 2 plus vieux sont remplacés par un résumé. Avec 10 tours de 600 tokens (chiffres inventés) : 6 000, trop. Les tours 1 et 2 deviennent un résumé de 60 tokens ; il reste 8 × 600 = 4 800, la règle s\'arrête. Historique : <b>4 860</b>. Le détail des vieux tours est perdu : c\'est le prix.',
      show: ['turns'], chart: { turns: [...Array.from({ length: 10 }, (_, i) => ({ bar: [i + 1, 600], color: i < 2 ? 'red' : 'grey' })), { bar: [1.5, 60], width: 0.28, color: 'green' },
        say(1.5, 690, 'tours 1 et 2 → résumé de 60', 'red', 'start'), say(10.5, 830, '10 × 600 = 6 000  →  8 × 600 + 60 = 4 860', 'ink', 'end')] },
      metrics: { 'Tokens comptés': 'historique : 4 860', Geste: 'résumer' } },
    { name: 'Le budget après', text: 'On applique tout à l\'assistant du début. Outils triés : 8 000 → 1 000 (l\'ordre de grandeur du dépôt pour 50 outils). Documents filtrés : sur 10 morceaux ramenés, 3 répondent à la question, soit 4 000 → 1 200. Historique résumé : 6 000 → 4 860. Total : <b>11 760 tokens</b> au lieu de 22 700, la moitié. Même modèle, même question : ce qui a changé, c\'est ce qu\'on lui donne à lire, et dans quel ordre.',
      show: ['budget'], chart: { budget: [...BEFORE.map((v, i) => ({ bar: [i + 0.78, v], width: 0.4, color: AFTER[i] < v ? 'red' : 'grey' })), ...AFTER.map((v, i) => ({ bar: [i + 1.22, v], width: 0.4, color: AFTER[i] < BEFORE[i] ? 'green' : 'grey' })), ...AFTER.flatMap((v, i) => (v < BEFORE[i] ? [say(i + 1.03, v + 0.3, k(v), 'green', 'start')] : []))] },
      metrics: { 'Tokens comptés': ['11 760', 'good'], 'Part de la fenêtre': '9 %', Geste: 'assembler' } },
  ],
}
}
