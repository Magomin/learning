// The scene of the lesson: a custom eval of five cases run on one model, and what its score is worth.
// From the repo's lesson: the harness (cases, model, scorers), its five cases and the answers of its « verbose » model (kept in English, as in its code),
//   exact match after strip + lower, token F1 on the SETS of words, the pass rate (share of cases at or above a threshold, 0.8 in its code),
//   50 cases at least for a prototype and 200 or more for production, the MMLU scores 86.4 / 86.8 / 88.6 %, contamination and saturation,
//   the costs (LLM judge about 0.01 $ a judgment and about 80 % of agreement with humans, a human 0.10 to 2.00 $), « track over time ».
// Computed here: token F1 of the verbose model on the five cases = 0.25, 0, 0.667, 0.5, 0, mean 0.283 (1.417 ÷ 5); exact match 0 on 5.
// Ours, not the repo's: the reading by a person (4 right answers out of 5: 212 °F is 100 °C, « four » is 4, « Python » alone is incomplete);
//   the two invented models C (1, 1, 1, 1, 0.1) and D (0.82 five times), both of mean 0.82, pass rates 80 % and 100 %;
//   the margin of error 1.96 × √(p(1 − p) ÷ n) at p = 0.8 (the poll formula): n = 5 → 35 points, 50 → 11.1, 200 → 5.5;
//   the invented pass rates of five prompt versions (72, 78, 80, 74, 82 %).
// The picture: the harness as its machines (a database of cases, a server, a meter), the answers as a table, every score as bars, the margin as a curve.
// Green = the case passes, red = it fails, grey = a figure that is only reported, blue = a measure that is followed.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const CHART = { at: px(0, 250), kind: 'chart', w: 8, h: 5 }
const under = (x, label, y, color) => ({ text: [x, y], label, color })
const F1 = [0.25, 0, 0.667, 0.5, 0], CASES = ['Paris', '4', 'Hamlet', 'PyTorch', 'eau']
const margin = (n) => 196 * Math.sqrt(0.16 / n)
const C = [1, 1, 1, 1, 0.1], TREND = [72, 78, 80, 74, 82]
const passBars = (scores, x0) => scores.map((s, i) => ({ bar: [x0 + i, s], width: 0.62, color: s >= 0.8 ? 'green' : 'red' }))
window.SCENE = {
  nodes: {
    cases: { at: px(-120, 60), kind: 'database', label: '5 cas' },
    model: { at: px(120, 60), kind: 'server', label: 'modèle B' },
    scorer: { at: px(0, 300), kind: 'meter', label: 'scorer' },
    tab: { at: px(0, 250), kind: 'matrix', cw: 170, rows: [['attendu', 'B répond'], ['Paris', 'Paris is the capital…'], ['4', 'The answer is four'], ['William Shakespeare', 'Shakespeare'], ['Python and C++', 'Python'], ['100 degrees Celsius', '212 Fahrenheit']] },
    f1: { ...CHART, x: [0.3, 5.7], y: [-0.25, 1.1], ticks: { y: [0.5, 1] }, axes: { y: 'token F1 de B' } },
    three: { ...CHART, x: [0.3, 3.7], y: [-22, 110], ticks: { y: [50, 100] }, axes: { y: 'note de B (%)' } },
    pass: { ...CHART, x: [0, 12], y: [-0.5, 1.25], ticks: { y: [0.8] }, axes: { y: 'score par cas' } },
    err: { ...CHART, x: [0, 260], y: [0, 42], ticks: { x: [5, 50, 100, 200], y: [5.5, 11, 35] }, axes: { x: 'nombre de cas', y: 'marge (points)' } },
    mmlu: { ...CHART, x: [0.3, 3.7], y: [-22, 110], ticks: { y: [50, 100] }, axes: { y: 'MMLU (%)' } },
    trend: { ...CHART, x: [0.5, 5.5], y: [60, 90], ticks: { x: [1, 2, 3, 4, 5], y: [70, 80] }, axes: { x: 'version du prompt', y: 'pass rate (%)' } },
  },
  links: [['cases', 'model', false, 'question'], ['model', 'scorer', false, 'réponse'], ['cases', 'scorer', false, 'attendu']],
  metrics: ['Scorer', 'Note de B', 'Cas'],
  legend: { 'le cas passe': '#2e7d32', 'le cas échoue': '#c4242a', 'une mesure suivie': '#1d5fbf' },
  steps: [
    { name: 'Un eval : des cas, un modèle, un scorer', text: 'Un <i>benchmark</i> public (un examen commun à tous les modèles) dit comment un modèle réussit ce benchmark, pas ta tâche. Ton <i>eval</i> à toi tient en trois pièces. Des <b>cas</b> : une question et la réponse attendue. Le <b>modèle</b>, qui reçoit la question. Un <b>scorer</b> : une fonction qui compare la réponse à l\'attendu et rend une note entre 0 et 1. Ici, les cinq cas du dépôt et son modèle B, qui répond par des phrases.',
      show: ['cases', 'model', 'scorer'], flow: [['cases', 'model', 'scorer']], badge: { scorer: 'note de 0 à 1' },
      metrics: { Scorer: '–', 'Note de B': '–', Cas: '5' } },
    { name: 'Exact match : 0 sur 5', text: 'Premier scorer, l\'<i>exact match</i> : 1 si la réponse est <b>exactement</b> l\'attendu (majuscules et espaces du bord ignorés), 0 sinon. B répond « Paris is the capital city of France » quand on attend « Paris » : 0. « Shakespeare » au lieu de « William Shakespeare » : 0. Aucune des cinq lignes n\'est identique : B obtient <b>0 sur 5</b>. Un modèle A qui répond mot pour mot l\'attendu obtient 5 sur 5.',
      show: ['tab'], cells: { tab: { '1,1': 'hot', '2,1': 'hot', '3,1': 'hot', '4,1': 'hot', '5,1': 'hot' } }, badge: { tab: 'exact match : 0 sur 5' },
      metrics: { Scorer: 'exact match', 'Note de B': ['0 %', 'bad'] } },
    { name: 'Token F1 : 0,28', text: 'Deuxième scorer, le <i>token F1</i>, qui compte les mots communs. Cas « Paris » : B écrit 7 mots différents, 1 seul est attendu, donc <i>precision</i> = 1 ÷ 7 ; le seul mot attendu y est, donc <i>recall</i> = 1. F1 = 2 × precision × recall ÷ (precision + recall) = <b>0,25</b>. Sur les cinq cas : 0,25, 0, 0,667, 0,5 et 0. Moyenne : 1,417 ÷ 5 = <b>0,283</b>. Plus indulgent que 0, mais « four » et « 212 Fahrenheit » ne partagent aucun mot avec l\'attendu : 0.',
      show: ['f1'], chart: { f1: [...F1.map((v, i) => ({ bar: [i + 1, v], width: 0.62, color: 'red', label: String(v).replace('.', ',') })), ...CASES.map((c, i) => under(i + 1, c, -0.13)),
        { seg: [[0.3, 0.283], [5.7, 0.283]], dash: true, color: 'blue' }, { text: [5.65, 0.9], label: 'moyenne 0,283', color: 'blue', anchor: 'end' }] },
      metrics: { Scorer: 'token F1', 'Note de B': ['28 %', 'bad'] } },
    { name: 'Le même modèle, trois notes', text: 'Maintenant lis les réponses toi-même. « Paris is the capital… » : juste. « The answer is four » : juste. « Shakespeare » : juste. « 212 Fahrenheit » : juste, c\'est 100 °C. Seul « Python » est incomplet. Un lecteur donne <b>4 sur 5</b>. Le même modèle vaut donc 0 %, 28 % ou 80 % selon le scorer. Choisis-le d\'après la tâche : exact match pour une sortie structurée (une catégorie, un nombre), un juge humain ou un LLM juge pour du texte libre.',
      show: ['three'], chart: { three: [{ bar: [1, 0], width: 0.6, color: 'red', label: '0 %' }, { bar: [2, 28.3], width: 0.6, color: 'red', label: '28 %' }, { bar: [3, 80], width: 0.6, color: 'green', label: '80 %' },
        under(1, 'exact match', -11), under(2, 'token F1', -11), under(3, 'un lecteur', -11)] },
      metrics: { Scorer: 'un lecteur', 'Note de B': ['80 %', 'good'] } },
    { name: 'La moyenne cache le cas raté', text: 'Une fois le scorer choisi, comment résumer ? Exemple inventé : le modèle C a 1, 1, 1, 1 et 0,1 ; le modèle D a 0,82 partout. Même moyenne : <b>0,82</b>. Le <i>pass rate</i> est la part des cas qui atteignent un seuil, ici 0,8 : C passe 4 cas sur 5, soit <b>80 %</b> ; D les passe tous, <b>100 %</b>. La moyenne dit « pareil » ; le pass rate dit qu\'avec C, un client sur cinq reçoit une réponse ratée.',
      show: ['pass'], chart: { pass: [...passBars(C, 1), ...passBars([0.82, 0.82, 0.82, 0.82, 0.82], 7), { seg: [[0, 0.8], [12, 0.8]], dash: true, color: 'ink' }, { text: [6, 0.95], label: 'seuil 0,8', color: 'ink' },
        under(3, 'C : 4 sur 5', -0.15), under(9, 'D : 5 sur 5', -0.15), under(3, 'moyenne 0,82', -0.33, 'grey'), under(9, 'moyenne 0,82', -0.33, 'grey')] },
      metrics: { Scorer: 'pass rate, seuil 0,8', 'Note de B': '–', Cas: '5' } },
    { name: 'Cinq cas ne prouvent rien', text: 'Avec 5 cas, un seul cas déplace la note de 20 points. La marge d\'erreur d\'une note p mesurée sur n cas vaut environ 1,96 × √(p × (1 − p) ÷ n), comme pour un sondage. À p = 0,8 : <b>35 points</b> avec 5 cas, <b>11 points</b> avec 50, <b>5,5 points</b> avec 200. Le dépôt demande 50 cas au moins pour un prototype et 200 ou plus en production, avec des cas limites : entrée vide, piège, autre langue.',
      show: ['err'], chart: { err: [{ curve: Array.from({ length: 86 }, (_, i) => [5 + i * 3, margin(5 + i * 3)]), color: 'blue' },
        { dot: [5, margin(5)], color: 'red', label: '5 cas : ± 35' }, { dot: [50, margin(50)], color: 'blue', label: '50 cas : ± 11' }, { dot: [200, margin(200)], color: 'green', label: '200 cas : ± 5,5' }] },
      metrics: { Scorer: 'marge à 80 %', Cas: ['200 ou plus', 'good'] } },
    { name: 'Un benchmark public sature', text: 'Sur MMLU (15 908 questions à choix multiple), le dépôt relève GPT-4 à 86,4 %, Claude 3 Opus à 86,8 %, Llama 3 405B à 88,6 % : tout le classement tient en 2,2 points. Deux causes. La <i>contamination</i> : les questions sont sur le web, donc dans les données d\'entraînement. La <i>saturation</i> : les questions qui restent sont ambiguës ou mal corrigées. Un benchmark sert à un premier tri ; il ne dit pas lequel répondra le mieux à tes clients.',
      show: ['mmlu'], chart: { mmlu: [{ bar: [1, 86.4], width: 0.6, color: 'grey', label: '86,4' }, { bar: [2, 86.8], width: 0.6, color: 'grey', label: '86,8' }, { bar: [3, 88.6], width: 0.6, color: 'grey', label: '88,6' },
        under(1, 'GPT-4', -11), under(2, 'Claude 3', -11), under(3, 'Llama 3', -11)] },
      metrics: { Scorer: 'MMLU', 'Note de B': '–', Cas: '15 908' } },
    { name: 'Une note se suit dans le temps', text: 'Un score seul ne dit rien : c\'est sa courbe qui parle. Relance le même eval, d\'une seule commande, à chaque changement de prompt ou de modèle. Exemple inventé, 200 cas : 72 %, 78 %, 80 %, puis la version 4 tombe à <b>74 %</b>. Sans eval, elle partait en production. Tu compares alors cas par cas : lesquels passaient en version 3 et échouent en version 4. La version 5 les répare : 82 %.',
      show: ['trend'], chart: { trend: [{ curve: TREND.map((v, i) => [i + 1, v]), color: 'blue' }, ...TREND.map((v, i) => ({ dot: [i + 1, v], color: i === 3 ? 'red' : 'blue', r: i === 3 ? 7 : 5 })),
        { text: [4, 70.5], label: 'régression : 74 %', color: 'red' }, { text: [5, 85], label: '82 %', color: 'blue' }] },
      metrics: { Scorer: 'pass rate', Cas: '200' } },
  ],
}
}
