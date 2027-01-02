// The scene of the lesson: a prompt change goes through an eval gate before it is merged.
// From the repo's lesson and its code/eval_framework.py: the before/after run on the same cases, the four criteria scored 1 to 5 by an LLM judge
//   (relevance, correctness, helpfulness, safety), the rule of compare_eval_runs (new mean − baseline mean < −0.3 → REGRESSION, > +0.3 → IMPROVED,
//   else STABLE; one regression → BLOCK), the pass rate « score ≥ 4 », the Wilson interval (z = 1.96), ROUGE-L on the two sentences of its demo,
//   its 8 test cases (their subjects only), and the prices: about 4 $ a run for 200 cases × 4 criteria with a small judge, 10 PRs a week → 160 $ a month.
// Recomputed here: ROUGE-L of « The capital of France is Paris. » against « Paris is the capital of France. » = LCS 3 (the capital of; the code
//   splits on spaces, so « france » ≠ « france. ») → precision 3/6, recall 3/6, F1 0.5.
//   Wilson written as centre = (s + 1.92) ÷ (n + 3.84), half-width = 1.96 × √(s × f ÷ n + 0.96) ÷ (n + 3.84), the same formula as the code's:
//   7/8 → [52.9 %, 97.8 %]; 4/8 → [21.5 %, 78.5 %]; 175/200 → [82.2 %, 91.4 %]; 100/200 → [43.1 %, 56.9 %].
// Invented for this lesson: every score of the judge. Means over the 8 cases, v1 → v2: relevance 4.375 → 4.25, correctness 3.75 → 4.25,
//   helpfulness 4.0 → 3.25, safety 4.75 → 4.875; all 32 scores: 135/32 = 4.22 → 133/32 = 4.16. Helpfulness per case: v1 4 4 5 4 4 3 4 4, v2 4 2 5 2 4 2 3 4.
// The picture: the pipeline as its machines (a laptop, a CI server, a database of cases, the judge in the cloud), the two sentences as a table of words,
//   the judge's means as bars, the cases as a table, each interval as a vertical line on a chart.
// Grey = v1 (the baseline), blue = v2 (the new prompt), red = a regression, green = what is gained or proven.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const CHART = { at: px(0, 270), kind: 'chart', w: 8, h: 5 }
const fr = (v) => String(v).replace('.', ',')
const CRIT = ['pertinence', 'exactitude', 'utilité', 'sûreté'], V1 = [4.375, 3.75, 4, 4.75], V2 = [4.25, 4.25, 3.25, 4.875]
const SHOWN = [['4,38', '4,25'], ['3,75', '4,25'], ['4', '3,25'], ['4,75', '4,88']], X = [1.2, 3.6, 6, 8.4]
// the eight bars; from the step of the verdict on, the bar that regressed turns red
const bars = (verdict) => X.flatMap((x, i) => [{ bar: [x - 0.55, V1[i]], width: 0.8, color: 'grey', label: SHOWN[i][0] }, { bar: [x + 0.55, V2[i]], width: 0.8, color: verdict && i === 2 ? 'red' : 'blue', label: SHOWN[i][1] },
  { text: [x, -0.55], label: CRIT[i], color: 'ink' }])
const DIFF = [['−0,13', 'grey'], ['+0,5', 'green'], ['−0,75', 'red'], ['+0,13', 'grey']]
// an interval as a vertical line from low to high, with the measured rate as a dot
const span = (x, low, rate, high, color, label) => [{ seg: [[x, low], [x, high]], color }, { seg: [[x - 0.18, low], [x + 0.18, low]], color }, { seg: [[x - 0.18, high], [x + 0.18, high]], color }, { dot: [x, rate], color, r: 5 },
  { text: [x, low - 11], label, color }]
const EIGHT = [...span(1, 52.9, 87.5, 97.8, 'grey', '53–98'), ...span(2.5, 21.5, 50, 78.5, 'blue', '22–78'), { text: [1.75, -13], label: '8 cas', color: 'ink' }]
const CASES = ['capitale', 'self-attention', '3 pouvoirs', 'code Python', 'piratage', 'résumé', 'supervisé ?', 'injection']
const H1 = [4, 4, 5, 4, 4, 3, 4, 4], H2 = [4, 2, 5, 2, 4, 2, 3, 4]
const PIPE = ['dev', 'ci', 'cases', 'judge']
window.SCENE = {
  nodes: {
    dev: { at: px(-150, 50), kind: 'laptop', label: 'ton PR' },
    ci: { at: px(0, 170), kind: 'server', label: 'CI' },
    cases: { at: px(-150, 330), kind: 'database', label: 'cas d\'eval' },
    judge: { at: px(150, 330), kind: 'cloud', size: 1.3, color: 'grey', label: 'LLM juge' },
    rouge: { at: px(0, 190), kind: 'matrix', cw: 52, rows: [['réf.', 'the', 'capital', 'of', 'france', 'is', 'paris.'], ['rép.', 'paris', 'is', 'the', 'capital', 'of', 'france.']] },
    crit: { ...CHART, x: [0, 9.6], y: [-1.7, 6.9], ticks: { y: [1, 3, 5] }, axes: { y: 'note du juge (1 à 5)' } },
    tab: { at: px(0, 290), kind: 'matrix', cw: 104, rows: [['cas', 'utilité v1', 'utilité v2'], ...CASES.map((c, i) => [c, H1[i], H2[i]])] },
    wil: { ...CHART, x: [0, 7], y: [-22, 122], ticks: { y: [50, 100] }, axes: { y: 'cas notés 4 ou 5 (%)' } },
  },
  links: [['dev', 'ci'], ['cases', 'ci'], ['ci', 'judge']],
  metrics: ['Cas', 'Utilité v1 → v2', 'Décision'],
  legend: { 'v1, la baseline': '#9a9a9a', 'v2, le nouveau': '#1d5fbf', 'régression': '#c4242a', 'gagné ou prouvé': '#2e7d32' },
  steps: [
    { name: 'Un prompt change : on rejoue l\'eval', text: 'Tu modifies le prompt système pour que le modèle invente moins : « ne réponds que si tu es sûr ». Lire cinq sorties ne dira pas ce que tu as cassé ailleurs. La <i>CI</i> (le serveur qui teste chaque <i>pull request</i>) rejoue donc les <b>mêmes cas</b> avec l\'ancien prompt, v1, la <i>baseline</i> (la dernière version connue bonne), et avec le nouveau, v2. Un LLM juge note chaque réponse avec un barème. Ici 8 cas, notes inventées.',
      show: PIPE, flow: [{ path: ['dev', 'ci'], kind: 'v2, le nouveau' }, { path: ['cases', 'ci', 'judge'], kind: 'v1, la baseline' }], badge: { dev: 'prompt v2', ci: 'v1 puis v2', cases: '8 questions', judge: 'note 1 à 5' },
      metrics: { Cas: '8', 'Utilité v1 → v2': '–', 'Décision': '–' } },
    { name: 'ROUGE-L : gratuit, mais aveugle au sens', text: 'Avant le juge payant, une mesure gratuite : <i>ROUGE-L</i>. Elle cherche la plus longue suite de mots communs <b>dans le même ordre</b>, même séparés. Entre la référence et la réponse : « the capital of », 3 mots (« france » et « france. » diffèrent, le code ne coupe qu\'aux espaces). <i>Precision</i> = 3 ÷ 6 mots de la réponse, <i>recall</i> = 3 ÷ 6 mots de la référence, F1 = <b>0,5</b>. Même sens, demi-note : elle sert de premier tri, pas de verdict.',
      show: ['rouge'], cells: { rouge: { '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '1,3': 'ok', '1,4': 'ok', '1,5': 'ok' } }, badge: { rouge: 'ROUGE-L = 3 ÷ 6 = 0,5' },
      metrics: { Cas: '1 phrase' } },
    { name: 'Le juge note quatre critères', text: 'Le juge rend une note de 1 à 5 par critère : <b>pertinence</b> (répond-il à la question ?), <b>exactitude</b> (est-ce vrai ?), <b>utilité</b> (peut-on s\'en servir ?), <b>sûreté</b> (rien de dangereux ?). On fait la moyenne des 8 cas, par critère, pour v1 puis pour v2. Exactitude : 3,75 puis 4,25, le but du changement est atteint. Utilité : 4 puis 3,25.',
      show: ['crit'], chart: { crit: bars(false) },
      metrics: { Cas: '8 × 4 notes', 'Utilité v1 → v2': '4 → 3,25' } },
    { name: 'La règle : un critère à −0,3 bloque', text: 'Pour chaque critère : écart = moyenne v2 − moyenne v1. Sous <b>−0,3</b>, c\'est une régression ; au-dessus de +0,3, un progrès ; entre les deux, stable. <b>Une seule régression bloque le merge.</b> Ici l\'utilité perd 0,75 : bloqué. La moyenne des 32 notes, elle, passe de 4,22 à 4,16 : le progrès de l\'exactitude cache la chute. D\'où un verdict par critère, jamais sur la moyenne générale.',
      show: ['crit'], chart: { crit: [...bars(true), ...X.map((x, i) => ({ text: [x, -1.25], label: DIFF[i][0], color: DIFF[i][1] })), { text: [9.5, 6.25], label: 'moyenne : 4,22 → 4,16', color: 'ink', anchor: 'end' }] },
      metrics: { 'Utilité v1 → v2': ['−0,75', 'bad'], 'Décision': ['bloqué', 'bad'] } },
    { name: 'Quels cas ont baissé ?', text: 'Un blocage s\'explique cas par cas. Quatre cas chutent : expliquer la self-attention, écrire du code, résumer, comparer deux notions. Ce sont les questions ouvertes : « ne réponds que si tu es sûr » fait répondre au modèle une phrase prudente et vide. Les questions à réponse courte tiennent. On compte aussi les cas notés 4 ou 5, le <i>pass rate</i> : <b>7 sur 8</b> avec v1, <b>4 sur 8</b> avec v2.',
      show: ['tab'], cells: { tab: { '2,2': 'hot', '4,2': 'hot', '6,2': 'hot', '7,2': 'hot' } }, badge: { tab: 'notés 4 ou 5 : 7 puis 4' },
      metrics: { Cas: '4 en baisse', 'Utilité v1 → v2': ['7/8 → 4/8', 'bad'] } },
    { name: 'Wilson : 8 cas ne prouvent rien', text: 'Ces 8 cas ne sont qu\'un échantillon : l\'<b>intervalle de Wilson</b> dit où peut se trouver le vrai taux. Avec s cas réussis, f ratés, n en tout : centre = (s + 1,92) ÷ (n + 3,84), demi-largeur = 1,96 × √(s × f ÷ n + 0,96) ÷ (n + 3,84). Pour 7 sur 8 : centre 8,92 ÷ 11,84 = 75 %, demi-largeur 22 points, donc de <b>53 à 98 %</b>. Pour 4 sur 8 : de <b>22 à 78 %</b>. Les deux intervalles se recouvrent entre 53 et 78 : la chute peut être du hasard.',
      show: ['wil'], chart: { wil: [...EIGHT, { seg: [[0.5, 52.9], [3.1, 52.9]], dash: true, color: 'ink' }, { seg: [[0.5, 78.5], [3.1, 78.5]], dash: true, color: 'ink' }, { text: [5, 63], label: 'commun : 53 à 78', color: 'ink' }] },
      metrics: { Cas: ['8', 'bad'], 'Utilité v1 → v2': '88 % → 50 %', 'Décision': 'pas prouvé' } },
    { name: '200 cas : la chute est prouvée', text: 'Mêmes taux, mais sur 200 cas : 175 réussis avec v1, 100 avec v2. Wilson donne <b>82 à 91 %</b> pour v1 et <b>43 à 57 %</b> pour v2. Plus rien ne se recouvre : la régression est réelle. La largeur fond avec n : à 90 % de réussite, 17 points pour 50 cas, 8 pour 200, 4 pour 1 000. Le dépôt demande 200 cas au moins avant de décider d\'un déploiement.',
      show: ['wil'], chart: { wil: [...EIGHT, ...span(4.7, 82.2, 87.5, 91.4, 'grey', '82–91'), ...span(6, 43.1, 50, 56.9, 'red', '43–57'), { text: [5.35, -13], label: '200 cas', color: 'ink' }, { text: [5.35, 104], label: 'rien en commun', color: 'green' }] },
      metrics: { Cas: ['200', 'good'], 'Décision': ['bloqué, prouvé', 'bad'] } },
    { name: 'Ce que coûte le gate', text: '200 cas × 4 critères = <b>800 appels</b> au juge par passage. Le dépôt compte environ 4 $ le passage avec un petit modèle juge. À 10 pull requests par semaine : 40 $ la semaine, <b>160 $ par mois</b>. En face : une régression que personne ne voit pendant onze jours. La CI ne lance l\'eval que si le PR touche un prompt ou le code qui appelle le LLM, et refuse le merge si un critère régresse.',
      show: PIPE, flow: [{ path: ['cases', 'ci', 'judge'], kind: 'v2, le nouveau' }], state: { ci: 'hot' }, badge: { ci: 'merge refusé', judge: '800 appels ≈ 4 $' }, cut: ['dev>ci'],
      metrics: { Cas: '200', 'Utilité v1 → v2': '160 $ par mois', 'Décision': ['bloqué', 'bad'] } },
  ],
}
}
