// The scene of the lesson: one word problem solved four ways, each costing more calls to the model than the one before.
// From the repo's lesson: the problem of the 48 apples and its five sampled paths (four say 24, one says 27), the few-shot example
// of the robe (2 bolts of blue, half as much white: 3), the format « The answer is [number] », the GSM8K figures of GPT-4o
// (78 % zero-shot, 91 % zero-shot CoT, 95 % few-shot CoT), the escalation rule of code/advanced_prompting.py
// (confidence >= 0.8 and the temperature-0 answer equal to the vote, else tree-of-thought with breadth 3, depth 2, the 2 best kept),
// and the scores 0.8 / 0.3 / 0.9 then 0.7 and 0.95 of its tree.
// Invented here: the wrong direct answer « 27 » of the two first steps, the four other scores of the tree's second level
// (0.6, 0.5, 0.4, 0.8), and the model of step 7 (every path right with the same chance, independently, the wrong ones all
// agreeing on one wrong answer). Recomputed: majority of N right, at 70 % per path: 70 · 78,4 · 83,7 · 87,4 · 90,1 % for N = 1, 3, 5, 7, 9 ;
// at 40 %: 40 · 35,2 · 31,7 · 29,0 · 26,7 %. Calls of the tree, counted on the code: 3 + 3, then 2 × 3 written + 6 scored = 18.
// The picture: the prompt and what the model writes are a list between brackets, one line per row; the votes and the accuracies are bars;
// the tree is drawn as a tree on a chart. Green = right or kept, red = wrong or cut, blue = the lines the step adds.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const page = (...lines) => ({ page: [0, 1, 2, 3, 4, 5].map((n) => [lines[n] || '']) })
const Q1 = 'Q · 48 pommes. 1/3 vendu lundi,', Q2 = '1/4 du reste mardi. Il en reste ?'
const PATHS = [['1 · 48 − 16 = 32. 32 − 8 = 24'], ['2 · 1/3 de 48 = 16. 32 − 8 = 24'], ['3 · 48 / 3 = 16. 32 / 4 = 8. 24'], ['4 · 48 − 12 = 36. 36 − 9 = 27'], ['5 · 48 × 2/3 = 32. 32 × 3/4 = 24']]
const under = (x, y, label, color) => ({ text: [x, y], label, color })
const VOTES = [{ bar: [1, 4], color: 'green', label: '4 voix' }, { bar: [2, 1], color: 'red', label: '1 voix' }, under(1, -0.45, 'réponse 24'), under(2, -0.45, 'réponse 27')]
const majority = (p, n) => { let sum = 0; for (let k = (n + 1) / 2; k <= n; k++) { let ways = 1; for (let i = 0; i < k; i++) ways = ways * (n - i) / (i + 1); sum += ways * p ** k * (1 - p) ** (n - k) } return sum }
const NS = [1, 3, 5, 7, 9]
const line = (p, color, label) => [{ curve: NS.map((n) => [n, majority(p, n)]), color }, ...NS.map((n) => ({ dot: [n, majority(p, n)], color, r: 4 })), { text: [9.8, majority(p, 9) + 0.09], label, color, anchor: 'end' }]
// the tree: the root, three first thoughts, then three continuations of each of the two kept
const ROOT = [3.8, 3.1], FIRST = [[1.8, 2, 'a : 0,8', 'green', 'end'], [3.8, 2, 'b : 0,3', 'red', 'start'], [5.8, 2, 'c : 0,9', 'green', 'start']]
const NEXT = [[0.9, 0.7, 0], [1.8, 0.6, 0], [2.7, 0.5, 0], [4.9, 0.95, 2], [5.8, 0.4, 2], [6.7, 0.8, 2]]
const first = [under(3.8, 3.32, 'le problème'), ...FIRST.flatMap(([x, y, label, color, anchor]) => [{ seg: [ROOT, [x, y]], color: 'grey' }, { dot: [x, y], color, r: 7 }, { text: [x + (anchor === 'end' ? -0.22 : 0.22), y], label, color, anchor }]), { dot: ROOT, color: 'ink', r: 7 }]
const next = NEXT.flatMap(([x, score, parent]) => [{ seg: [[FIRST[parent][0], 2], [x, 0.8]], color: 'grey' }, { dot: [x, 0.8], color: score === 0.95 ? 'green' : 'grey', r: score === 0.95 ? 8 : 5 }, under(x, 0.42, String(score).replace('.', ','), score === 0.95 ? 'green' : 'grey')])
window.SCENE = {
  nodes: {
    model: { at: P(0, 1.2), kind: 'server', color: 'blue', label: 'Modèle (LLM)' },
    page: { at: P(0, 8), kind: 'matrix', cw: 340, rows: [[''], [''], [''], [''], [''], ['']], label: 'le prompt, puis ce que le modèle écrit' },
    gain: { at: P(0, 7.6), kind: 'chart', w: 7.5, h: 4.6, x: [0.55, 3.45], y: [0, 100], ticks: { y: [50, 100] }, label: 'GSM8K, GPT-4o : % de problèmes réussis' },
    paths: { at: P(0, 3.6), kind: 'matrix', cw: 340, rows: PATHS, label: '5 chemins tirés, même prompt' },
    votes: { at: P(0, 8.6), kind: 'chart', w: 7.5, h: 3, x: [0.4, 2.6], y: [0, 5], ticks: { y: [1, 2, 3, 4, 5] }, label: 'le vote : une voix par chemin' },
    maj: { at: P(0, 7.6), kind: 'chart', w: 7.5, h: 5, x: [0, 10], y: [0, 1], ticks: { x: NS, y: [0.4, 0.7, 1] }, grid: true, axes: { x: 'N chemins', y: 'vote juste' }, label: 'chance que la majorité ait raison' },
    tree: { at: P(0, 7.6), kind: 'chart', w: 7.5, h: 5.4, x: [0, 7.4], y: [0, 3.6], label: 'l\'arbre : une note par pensée' },
  },
  links: [['model', 'page']],
  metrics: ['Technique', 'Appels au modèle', 'Réponse'],
  legend: { 'juste ou gardé': '#2e7d32', 'faux ou coupé': '#c4242a' },
  steps: [
    { name: 'Zero-shot : la question seule', text: 'Le problème du dépôt : 48 pommes, un tiers vendu lundi, un quart du reste mardi. Tu poses la question seule, sans exemple (<i>zero-shot</i>). Le modèle doit sortir le résultat d\'un seul jet, sans brouillon : ici il écrit 27 (exemple inventé), qui est faux, et dans une phrase dont tu ne choisis pas la forme.',
      show: ['model', 'page'], rows: page(Q1, Q2, 'A · Il reste 27 pommes.'), cells: { page: { '2,0': 'hot' } }, flow: [{ path: ['model', 'page'] }],
      metrics: { Technique: 'zero-shot', 'Appels au modèle': '1', Réponse: ['27', 'bad'] } },
    { name: 'Few-shot : montrer la forme', text: '<i>Few-shot</i> : tu places avant la question quelques exemples déjà résolus. Le modèle copie leur forme : la réponse finit par « The answer is … », une ligne qu\'un programme sait lire. Le dépôt conseille 3 à 5 exemples, proches de la question. Mais l\'exemple ne montre que le résultat : le calcul reste caché, et la réponse reste 27.',
      show: ['model', 'page'], rows: page('Q · 2 bleus + moitié moins de blancs ?', 'A · The answer is 3.', Q1, Q2, 'A · The answer is 27.'), cells: { page: { '0,0': 'on', '1,0': 'on', '4,0': 'hot' } }, flow: [{ path: ['model', 'page'] }],
      metrics: { Technique: 'few-shot', Réponse: ['27, lisible', 'bad'] } },
    { name: 'Chain-of-thought : le brouillon', text: 'Dans l\'exemple, tu écris aussi le calcul. Le modèle fait pareil : c\'est le <i>chain-of-thought</i> (CoT), la chaîne de pensée. Un modèle écrit un morceau à la fois, et chaque morceau écrit est relu pour écrire le suivant : « 48 / 3 = 16 » sert à écrire « 48 − 16 = 32 », et ainsi de suite jusqu\'à <b>24</b>. Le brouillon est le calcul.',
      show: ['model', 'page'], rows: page('Q · 2 bleus + moitié moins de blancs ?', 'A · 2 / 2 = 1. 2 + 1 = 3. The answer is 3.', 'Q · 48 pommes, 1/3 puis 1/4 du reste ?', 'A · 48 / 3 = 16. 48 − 16 = 32.', '32 / 4 = 8. 32 − 8 = 24.', 'The answer is 24.'), cells: { page: { '1,0': 'on', '3,0': 'on', '4,0': 'on', '5,0': 'ok' } }, flow: [{ path: ['model', 'page'] }],
      metrics: { Technique: 'few-shot CoT', Réponse: ['24', 'good'] } },
    { name: 'Ce que le brouillon rapporte', text: 'Sur GSM8K, 8 500 problèmes de maths d\'école, le dépôt donne pour GPT-4o : <b>78 %</b> de réussite en zero-shot, <b>91 %</b> en ajoutant seulement « Let\'s think step by step » (<i>zero-shot CoT</i>), <b>95 %</b> avec des exemples qui montrent le calcul. Même modèle, un seul appel à chaque fois. Le prix : 50 à 200 tokens de plus par réponse, perdus si la question est simple.',
      show: ['gain'], chart: { gain: [{ bar: [1, 78], label: '78 %' }, { bar: [2, 91], label: '91 %' }, { bar: [3, 95], label: '95 %' }, under(1, -7, 'zero-shot'), under(2, -7, 'zero-shot CoT'), under(3, -7, 'few-shot CoT')] },
      metrics: { Technique: '3 prompts', 'Appels au modèle': '1 chacun', Réponse: '–' } },
    { name: 'Self-consistency : cinq chemins', text: 'Un seul brouillon peut contenir une erreur. <i>Self-consistency</i> : tu envoies le même prompt 5 fois, avec une température de 0,7 pour que le tirage des tokens varie. Cinq brouillons différents : quatre arrivent à 24, le quatrième prend 12 pour le tiers de 48 et arrive à 27. Tu ne lis que la dernière ligne de chacun et tu comptes les voix : <b>24</b> gagne.',
      show: ['paths', 'votes'], cells: { paths: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'hot', '4,0': 'ok' } }, chart: { votes: VOTES },
      metrics: { Technique: 'self-consistency', 'Appels au modèle': '5', Réponse: ['24', 'good'] } },
    { name: 'La part de voix sert de confiance', text: 'Confiance = voix du gagnant / réponses lues = 4 / 5 = <b>0,8</b>. Le code du dépôt accepte la réponse si deux choses sont vraies : la confiance atteint 0,8, et l\'appel unique à température 0 (celui de l\'étape 3) donne la même réponse. Ici 0,8 et 24 = 24 : accepté, pour 1 + 5 = <b>6 appels</b>. Sinon, il passe à la technique suivante.',
      show: ['paths', 'votes'], cells: { paths: { '0,0': 'ok', '1,0': 'ok', '2,0': 'ok', '3,0': 'hot', '4,0': 'ok' } }, chart: { votes: [...VOTES, { seg: [[0.4, 4], [2.6, 4]], dash: true, color: 'ink' }, under(2, 4.5, 'seuil : 4 voix sur 5')] },
      metrics: { 'Appels au modèle': '1 + 5 = 6', Réponse: ['24, confiance 0,8', 'good'] } },
    { name: 'Quand le vote aide, quand il nuit', text: 'Compte simple, inventé ici : chaque chemin est juste 7 fois sur 10, sans lien avec les autres. Avec 3 chemins, la majorité est juste dans 0,7³ + 3 × 0,7² × 0,3 = <b>78,4 %</b> des cas ; avec 5, 83,7 %. Chaque chemin ajouté rapporte moins. Et si chaque chemin n\'est juste que 4 fois sur 10, le vote <b>descend</b> : 35,2 % à 3, 31,7 % à 5. Voter efface les erreurs rares, pas une erreur que le modèle fait presque toujours.',
      show: ['maj'], chart: { maj: [...line(0.7, 'green', 'chemin juste à 70 %'), ...line(0.4, 'red', 'chemin juste à 40 %')] },
      metrics: { Technique: 'vote à N chemins', 'Appels au modèle': 'N', Réponse: '–' } },
    { name: 'Tree-of-thought : noter et couper', text: 'Quand le vote ne tranche pas : <i>tree-of-thought</i> (ToT), l\'arbre de pensées. Le modèle écrit 3 débuts de solution différents (3 appels), puis il note chacun de 0 à 1 (3 appels de plus : c\'est lui le juge). Notes du dépôt : 0,8 · 0,3 · 0,9. Le code garde les 2 meilleurs, a et c, et abandonne b.',
      show: ['tree'], chart: { tree: first },
      metrics: { Technique: 'tree-of-thought', 'Appels au modèle': '3 + 3 = 6', Réponse: '–' } },
    { name: 'Prolonger les meilleurs, compter les appels', text: 'Chaque pensée gardée est prolongée de 3 façons, et chaque suite est notée : 2 × 3 = 6 appels pour écrire, 6 pour noter. La suite notée 0,95 donne la réponse. Total de l\'arbre : 6 + 12 = <b>18 appels</b>. Pour un problème difficile, le code du dépôt dépense donc 1 + 5 + 18 = 24 appels ; pour un facile, 6. On monte d\'un cran seulement quand le cran d\'avant échoue.',
      show: ['tree'], chart: { tree: [...next, ...first] },
      metrics: { 'Appels au modèle': ['6 + 12 = 18', 'bad'], Réponse: 'la suite 0,95' } },
  ],
}
}
