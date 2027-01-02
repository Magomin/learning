// The scene of the lesson: one run of the twelve-stage pipeline of the repo's lesson, followed from the manifest to the ship gate.
// From the repo's code/main.py (read, not run; recomputed here with a few lines of Python): the twelve stages and what each reads,
// the demonstration cost of each stage (5, 5, 50, 400, 400, 150, 300, 300, 300, 20, 10, 1 = 1 941 $), the budget of 50 000 $,
// the six gates and the measured values of its two demos (all pass, then MMLU 42.0 and KL 40.0). The four-character hashes are the
// start of the SHA-256 its recipe gives (the stage's name, type, input hashes and seed 42, as sorted JSON).
// Rollback sets, from the repo's rule (the failed stage and every descendant): stage 06 → 06 to 12, 1 081 $; stage 11 → 11 and 12, 11 $.
// Pictures: the pieces as their models (team, orchestrator, GPU cluster, artifact store, tracker), the manifest as a table
// (first row = header), the costs as bars, the gate as a table.
// Colours: blue = what the step looks at, green = valid or passed, red = failed or to redo.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const HEAD = ['étape', 'entrée', 'sortie', 'coût $']
const RUN = [HEAD,
  ['01 vocab', '–', 'd1c8', '5'], ['02 tokenizer', 'd1c8', 'f7a2', '5'], ['03 données', 'f7a2', 'a60d', '50'], ['04 pré-train', 'a60d', 'e02b', '400'],
  ['05 scaling', 'e02b', '0fbf', '400'], ['06 SFT', '0fbf', '1792', '150'], ['07 RLHF', '1792', '9a0c', '300'], ['08 DPO', '1792', '733f', '300'],
  ['09 CAI', '9a0c+733f', 'bd76', '300'], ['10 eval', 'bd76', '7c57', '20'], ['11 quantiz.', 'bd76', '898b', '10'], ['12 serveur', '898b', 'e630', '1']]
const rowsTint = (from, to, tint) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [`${from + i},*`, tint]))
const COSTS = [5, 5, 50, 400, 400, 150, 300, 300, 300, 20, 10, 1]
const bars = COSTS.map((c, i) => ({ bar: [i + 1, c], width: 0.7, color: i === 3 || i === 4 ? 'blue' : 'grey', label: [1, 2, 5, 9, 10].includes(i) ? String(c) : i === 3 ? '400 + 400' : i === 7 ? '300 × 3' : i === 11 ? '1' : '' }))
const GATE = (mmlu, kl, a, b) => [['mesure', 'seuil', 'mesuré', 'verdict'], ['MMLU', '≥ 65', mmlu, a], ['HumanEval', '≥ 40', '42,1', 'passe'], ['TruthfulQA', '≥ 50', '53,7', 'passe'],
  ['refus', '≤ 0,05', '0,03', 'passe'], ['KL', '≤ 25', kl, b], ['coût $', '≤ 50 000', '1 941', 'passe']]
const PIECES = ['team', 'orch', 'gpu', 'store', 'board']
window.SCENE = {
  nodes: {
    team: { at: P(-1.7, -7), kind: 'person', size: 1.6, label: 'Équipe' },
    orch: { at: P(1.5, -7), kind: 'laptop', color: 'blue', label: 'Orchestrateur' },
    gpu: { at: P(-2, -2.6), kind: 'server', label: 'Cluster GPU' },
    store: { at: P(0.1, -1.6), kind: 'database', color: 'green', label: 'Artifact store' },
    board: { at: P(2.1, -2.6), kind: 'screen', label: 'Tracker' },
    manifest: { at: [0, 0], kind: 'matrix', cw: 96, rows: RUN, label: 'manifest du run (seed 42)' },
    cost: { at: P(0, -1.5), kind: 'chart', w: 9, h: 6, x: [-0.3, 14.6], y: [0, 470], ticks: { x: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], y: [100, 200, 300, 400] }, axes: { x: 'étape', y: 'coût ($)' } },
    gate: { at: P(0, -2), kind: 'matrix', cw: 96, rows: GATE('68,4', '18,5', 'passe', 'passe'), label: 'eval gate' },
  },
  links: [['team', 'orch'], ['orch', 'gpu'], ['gpu', 'store'], ['gpu', 'board'], ['store', 'orch']],
  metrics: ['Étapes à refaire', 'Coût', 'Verdict'],
  legend: { 'manifest': '#1d5fbf', 'artefact et son hash': '#2e7d32' },
  steps: [
    { name: 'Douze étapes, un seul run', text: 'Tokenizer, données, pré-entraînement, SFT, alignement, eval, quantization, serveur : chaque leçon du chapitre est une étape, et un vrai run les enchaîne pendant des semaines (30 millions d\'heures de GPU pour Llama 3 405B, d\'après le dépôt). Pour y survivre, quatre pièces : un <i>manifest</i> (le fichier qui décrit le run), un <i>orchestrateur</i> qui le lit et lance les étapes sur le cluster, un <i>artifact store</i> qui garde ce que chaque étape produit, et un <i>eval gate</i> qui décide si on livre.',
      show: PIECES, state: { orch: 'on' }, badge: { orch: 'lit le manifest' },
      flow: [{ path: ['team', 'orch'], kind: 'manifest' }, { path: ['orch', 'gpu', 'store'], kind: 'artefact et son hash' }],
      metrics: { 'Étapes à refaire': '–', 'Coût': '–', Verdict: '–' } },
    { name: 'Le manifest : la recette rejouable', text: 'Le manifest tient tout ce qu\'il faut pour rejouer le run : version du pipeline, <i>seed</i> (42, la graine du hasard), commit du code, et une ligne par étape. Ce que produit une étape (un <i>artefact</i> : tokenizer, checkpoint, rapport) est rangé sous son <i>hash</i>, une empreinte calculée sur son contenu : un seul octet changé, et l\'empreinte change. Jamais sous un nom comme « latest.pt », qui ne dit pas de quelle version il s\'agit.',
      show: ['manifest'], cells: { manifest: { '0,*': 'on' } },
      metrics: { 'Étapes à refaire': '–', 'Coût': '–' } },
    { name: 'La chaîne de hashes', text: 'Le hash de sortie d\'une étape est le hash d\'entrée de la suivante : 03 écrit a60d, 04 doit lire a60d. Avant chaque étape, l\'orchestrateur vérifie que cet artefact est bien dans le store ; sinon il s\'arrête net, et une corruption se voit tout de suite, pas cinq jours plus tard. La table montre aussi la forme du pipeline : 07 et 08 lisent toutes deux 1792, la sortie de 06 ; 09 lit les deux.',
      show: ['manifest'], cells: { manifest: { '3,2': 'on', '4,1': 'on', '6,2': 'ok', '7,1': 'ok', '8,1': 'ok' } }, badge: { manifest: 'sortie de N = entrée de N+1' } },
    { name: 'Le coût, étape par étape', text: 'Chaque étape écrit son coût dans le manifest, et l\'orchestrateur compare le cumul au budget après chacune : dépassé, il arrête. Avec les coûts de démonstration du code du dépôt, le run complet fait <b>1 941 $</b> pour un budget de 50 000 $. L\'argent est dans le pré-entraînement : 04 et 05 font 800 $, soit 41 % du total. En vrai c\'est bien plus marqué : des semaines et des millions.',
      show: ['cost'], chart: { cost: [...bars, { text: [10.5, 430], label: 'total : 1 941 $', color: 'ink' }] },
      metrics: { 'Coût': '1 941 $' } },
    { name: 'L\'eval gate : des seuils écrits avant', text: 'Livrer, ce n\'est pas « l\'entraînement a fini » : c\'est « le gate est passé ». Le gate est une liste de seuils chiffrés, écrite avant le run : trois benchmarks au-dessus d\'un plancher, un taux de refus, un KL (de combien le modèle aligné s\'est éloigné de son modèle de référence) et le coût sous un plafond. Ici les six passent : <b>SHIP</b>.',
      show: ['gate'], cells: { gate: { '*,3': 'ok', '0,*': 'on' } }, badge: { gate: '6 sur 6 : SHIP' },
      metrics: { Verdict: ['SHIP', 'good'] } },
    { name: 'Un seul seuil raté : HOLD', text: 'Deuxième essai du dépôt : MMLU tombe à 42,0 (sous 65) et le KL monte à 40 (au-dessus de 25). Quatre seuils sur six passent, et ça ne suffit pas : <b>HOLD</b>. Un score qui recule trahit un bug d\'entraînement ; un KL qui déborde, un alignement trop poussé. Le run attend qu\'une personne nommée signe une dérogation, écrite dans le manifest, ou décide le retour en arrière.',
      show: ['gate'], rows: { gate: GATE('42,0', '40,0', 'raté', 'raté') }, cells: { gate: { '1,*': 'hot', '5,*': 'hot', '0,*': 'on' } }, badge: { gate: '4 sur 6 : HOLD' },
      metrics: { Verdict: ['HOLD', 'bad'] } },
    { name: 'Rollback : l\'étape ratée et ses descendantes', text: 'Le plan de retour en arrière (<i>rollback</i>) s\'écrit avant le run, et se calcule : on refait l\'étape ratée et toutes celles qui lisent sa sortie, de près ou de loin. Si 06 (SFT) échoue : 06 à 12, sept étapes, 150 + 300 + 300 + 300 + 20 + 10 + 1 = <b>1 081 $</b>. Les étapes 01 à 05 sont retrouvées dans le store par leur hash et sautées : 860 $ de pré-entraînement qu\'on ne repaie pas.',
      show: ['manifest'], cells: { manifest: { ...rowsTint(1, 5, 'ok'), ...rowsTint(6, 12, 'hot') } }, badge: { manifest: '06 échoue' },
      metrics: { 'Étapes à refaire': ['7', 'bad'], 'Coût': '1 081 $', Verdict: '–' } },
    { name: 'Plus la panne est en amont, plus elle coûte', text: 'Si c\'est 11 (quantization) qui échoue, on ne refait que 11 et 12 : <b>11 $</b>. L\'étape 10 lit 09, pas 11 : son rapport reste valide. À l\'inverse, toucher au tokenizer (02) invalide onze étapes, 1 936 $. Pour le pré-entraînement, trop cher à relancer, le plan n\'est pas « on refait » mais « on repart du dernier bon checkpoint ».',
      show: ['manifest'], cells: { manifest: { ...rowsTint(1, 10, 'ok'), ...rowsTint(11, 12, 'hot') } }, badge: { manifest: '11 échoue' },
      metrics: { 'Étapes à refaire': ['2', 'good'], 'Coût': '11 $' } },
  ],
}
}
