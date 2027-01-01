// The scene of the lesson. An invented example: 20 transactions, 17 normal and 3 frauds, each a point with two measures.
// The three frauds sit at the repo's three minority points, (1 ; 2), (1,5 ; 2,5), (2 ; 1,5), and the first synthetic point is the repo's:
// x1 + 0,4 × (x2 − x1) = (1,2 ; 2,2). The 13 other synthetic points are placed here along the same three segments.
// Class weights, the repo's formula total / (2 × count): 20 / 34 = 0,59 and 20 / 6 = 3,33; 17 × 0,59 = 3 × 3,33 = 10.
// The probabilities of the last three steps are invented. Recomputed: threshold 0,5 → TP 1, FP 0, FN 2, accuracy 0,90, F1 0,50;
// 0,3 → TP 2, FP 1, FN 1, accuracy 0,90, F1 0,67; 0,1 → TP 3, FP 4, FN 0, accuracy 0,80, precision 0,43, F1 0,60. Costs at 100 per miss, 1 per alarm: 200, 101, 4.
// Four plots at the same place, one shown per step. blue = normal, red = fraud, green = a synthetic point, yellow = what the model flags.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const FRAUD = [[1, 2], [1.5, 2.5], [2, 1.5]]
const NORMAL = [[3.2, 3.6], [3.6, 2.4], [3.9, 4.3], [4.2, 3.1], [4.4, 1.6], [4.7, 3.9], [4.9, 2.6], [5.2, 4.5], [5.3, 1.9], [5.5, 3.3], [5.8, 2.5], [6, 4.1], [6.2, 1.4], [6.4, 3], [6.7, 3.8], [6.9, 2.2], [3.4, 1.2]]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const between = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
// 14 synthetic points: the repo's (x1 → x2, t = 0,4) first, then the others along the three segments
const EDGES = [[0, 1], [1, 2], [0, 2]]
const SYNTH = [between(FRAUD[0], FRAUD[1], 0.4), ...EDGES.flatMap(([a, b], e) => [0.15, 0.65, 0.85, 0.5].slice(0, e === 2 ? 3 : 4).map((t) => between(FRAUD[a], FRAUD[b], t))), between(FRAUD[0], FRAUD[2], 0.3), between(FRAUD[1], FRAUD[2], 0.3)]
const cloud = (r = 6) => [...NORMAL.map((p) => ({ dot: p, color: 'blue', r })), ...FRAUD.map((p) => ({ dot: p, color: 'red', r }))]
const KEY = [say(0.25, 4.3, 'bleu : normale', 'blue'), say(0.25, 3.9, 'rouge : fraude', 'red')]
// the model's probability of fraud for each transaction; the 13 lowest normal ones are stacked on two rows
const P_FRAUD = [0.62, 0.35, 0.15], P_HIGH = [0.40, 0.22, 0.18, 0.12], P_LOW = [0.02, 0.03, 0.03, 0.04, 0.04, 0.05, 0.05, 0.06, 0.06, 0.07, 0.08, 0.08, 0.09]
const fr = (v) => String(v.toFixed(2)).replace('.', ',')
const line = (t) => [
  { area: [[t, 0], [0.75, 0], [0.75, 3], [t, 3]], color: 'yellow' }, { seg: [[t, 0], [t, 3]], color: 'ink' }, say(t + 0.01, 2.9, 'seuil ' + fr(t).replace(/0$/, '') + ' : signalé →', 'ink'),
  ...P_LOW.map((p, i) => ({ dot: [p, P_LOW[i - 1] === p ? 0.72 : 1], color: 'blue', r: 4 })),
  ...P_HIGH.map((p, i) => ({ dot: [p, 1], color: 'blue', r: 6 })), ...P_HIGH.map((p, i) => say(p, i === 2 ? 0.5 : 1.22, fr(p), 'blue', 'middle')),
  ...P_FRAUD.map((p) => ({ dot: [p, 2], color: 'red', r: 6 })), ...P_FRAUD.map((p) => say(p, 2.22, fr(p), 'red', 'middle')),
  say(0.01, 1.6, 'normales', 'blue'), say(0.01, 2.6, 'fraudes', 'red')]
window.SCENE = {
  nodes: {
    pts: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 7.5], y: [0, 5], ticks: { x: [1, 2, 3, 4, 5, 6, 7], y: [1, 2, 3, 4] }, axes: { x: 'mesure 1', y: 'mesure 2' } },
    zoom: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.25, 3.25], y: [1, 3], ticks: { x: [1, 1.5, 2, 2.5], y: [1.5, 2, 2.5] }, axes: { x: 'mesure 1', y: 'mesure 2' }, label: 'les trois fraudes, vues de près' },
    bal: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 6], y: [0, 20], ticks: { y: [5, 10, 15] } },
    prob: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 0.75], y: [0, 3], ticks: { x: [0.1, 0.3, 0.5, 0.7] }, label: 'probabilité de fraude donnée par le modèle' },
  },
  metrics: ['Accuracy', 'Recall', 'F1'],
  steps: [
    { name: 'Vingt transactions, trois fraudes', text: 'Vingt transactions bancaires, un exemple inventé. Chacune est un point, placé par deux mesures. <b>17 sont normales, 3 sont des fraudes</b> : 15 % seulement. Quand une classe est beaucoup plus rare que l\'autre, on parle de données déséquilibrées, et c\'est presque toujours la classe rare qui nous intéresse.',
      show: ['pts'], chart: { pts: [...cloud(), ...KEY] },
      metrics: { Accuracy: '–', Recall: '–', F1: '–' } },
    { name: 'Toujours « normale » : 85 %', text: 'Un modèle paresseux répond « normale » à tout. Il a raison 17 fois sur 20 : <i>accuracy</i> (part de bonnes réponses) = <b>85 %</b>. Mais son <i>recall</i>, la part des vraies fraudes qu\'il attrape, vaut 0 / 3 = <b>0</b>. L\'accuracy compte les 17 cas faciles et cache les 3 qui comptent.',
      show: ['pts'], chart: { pts: [{ area: [[0, 0], [7.5, 0], [7.5, 5], [0, 5]], color: 'grey' }, ...cloud(), say(7.3, 0.75, 'tout est « normale »', 'ink', 'end'), say(0.25, 0.75, '3 fraudes ratées', 'red')] },
      metrics: { Accuracy: ['85 %', 'bad'], Recall: ['0 / 3', 'bad'], F1: '0' } },
    { name: 'Recopier les fraudes', text: 'Première parade, le <i>random oversampling</i> : on recopie les fraudes jusqu\'à en avoir autant que de normales. Il en manque 14 : chaque fraude se retrouve 5 ou 6 fois dans les données. Simple, mais le modèle revoit exactement les trois mêmes points et risque de les apprendre par cœur (<i>overfitting</i>).',
      show: ['zoom'], chart: { zoom: [{ dot: FRAUD[0], color: 'red', r: 12, label: '× 6' }, { dot: FRAUD[1], color: 'red', r: 12, label: '× 6' }, { dot: FRAUD[2], color: 'red', r: 12, label: '× 5' }, say(3.2, 2.85, '3 + 14 copies = 17', 'red', 'end')] },
      metrics: { Accuracy: '–', Recall: '–', F1: '–' } },
    { name: 'SMOTE : un point entre deux', text: '<b>SMOTE</b> fabrique des fraudes neuves au lieu de copier. On prend une fraude x, ici (1 ; 2), une fraude voisine, ici (1,5 ; 2,5), et un nombre t tiré au hasard entre 0 et 1, ici 0,4. Nouveau point = x + t × (voisin − x) = (1 + 0,4 × 0,5 ; 2 + 0,4 × 0,5) = <b>(1,2 ; 2,2)</b> : à 40 % du chemin entre les deux.',
      show: ['zoom'], chart: { zoom: [{ seg: [FRAUD[0], FRAUD[1]], dash: true, color: 'grey' }, ...FRAUD.map((p) => ({ dot: p, color: 'red', r: 8 })), say(0.93, 1.93, 'x (1 ; 2)', 'red', 'end'), say(1.6, 2.55, 'voisin (1,5 ; 2,5)', 'red'), { dot: SYNTH[0], color: 'green', r: 8 }, say(1.28, 2.13, 'nouveau (1,2 ; 2,2)', 'green'), say(3.2, 2.85, 't = 0,4', 'ink', 'end')] } },
    { name: 'Quatorze points neufs', text: 'On recommence 14 fois, avec une fraude, un voisin et un t différents à chaque tirage : 17 contre 17. Les points neufs restent dans la zone des fraudes, sans doublon. Limite : si une fraude traîne au milieu des normales, SMOTE sème des fausses fraudes sur le chemin qui y mène.',
      show: ['pts'], chart: { pts: [...NORMAL.map((p) => ({ dot: p, color: 'blue', r: 6 })), ...SYNTH.map((p) => ({ dot: p, color: 'green', r: 4 })), ...FRAUD.map((p) => ({ dot: p, color: 'red', r: 6 })), ...KEY, say(0.25, 0.75, 'vert : 14 synthétiques', 'green')] } },
    { name: 'Class weights : peser au lieu de copier', text: 'Autre parade, sans toucher aux données : chaque erreur est multipliée par le poids de sa classe dans la <i>loss</i> (la note d\'erreur que l\'entraînement fait baisser). Poids = total / (2 × nombre dans la classe). Normales : 20 / 34 = <b>0,59</b>. Fraudes : 20 / 6 = <b>3,33</b>. Rater une fraude coûte autant que rater 5,7 normales, et les deux classes pèsent pareil : 17 × 0,59 = 3 × 3,33 = 10.',
      show: ['bal'], chart: { bal: [{ bar: [1, 17], color: 'blue', label: '17' }, { bar: [2, 3], color: 'red', label: '3' }, say(1.5, -1.6, 'nombre', 'ink', 'middle'),
        { bar: [3.7, 10], color: 'blue', label: '17 × 0,59' }, { bar: [5.1, 10], color: 'red', label: '3 × 3,33' }, say(4.4, -1.6, 'poids total : 10 et 10', 'ink', 'middle'), say(5.9, 18.5, 'poids : normale 0,59 · fraude 3,33', 'ink', 'end')] } },
    { name: 'Le seuil 0,5 rate deux fraudes', text: 'Troisième levier, après l\'entraînement. Le modèle donne à chaque transaction une probabilité de fraude (chiffres inventés) et on signale celles qui dépassent un seuil, 0,5 par défaut. Ici une seule fraude passe : recall 1 / 3. Aucune fausse alerte, donc <i>precision</i> (part des alertes qui sont de vraies fraudes) = 1. <b>F1</b> = 2 × precision × recall / (precision + recall) = <b>0,50</b>.',
      show: ['prob'], chart: { prob: line(0.5) },
      metrics: { Accuracy: '90 %', Recall: ['1 / 3', 'bad'], F1: '0,50' } },
    { name: 'Seuil 0,3 : le meilleur F1', text: 'Rien n\'oblige à garder 0,5. À <b>0,3</b>, deux fraudes passent (0,62 et 0,35) et une normale aussi (0,40) : recall 2 / 3, precision 2 / 3, F1 = <b>0,67</b>. L\'accuracy, elle, n\'a pas bougé : 18 bonnes réponses sur 20 avant comme après. On essaie ainsi tous les seuils sur des données de validation et on garde le meilleur.',
      show: ['prob'], chart: { prob: line(0.3) },
      metrics: { Accuracy: '90 %', Recall: '2 / 3', F1: ['0,67', 'good'] } },
    { name: 'Seuil 0,1 : tout attraper', text: 'À <b>0,1</b> les trois fraudes sont prises, recall 1, mais quatre normales sont signalées à tort : precision 3 / 7 = 0,43, F1 = 0,60. Moins bon ? Pas si une fraude ratée coûte 100 et une fausse alerte 1 : le seuil 0,5 coûte 200, le seuil 0,3 coûte 101, celui-ci <b>4</b>. Le bon seuil dépend de ce que coûte chaque erreur.',
      show: ['prob'], chart: { prob: line(0.1) },
      metrics: { Accuracy: '80 %', Recall: ['3 / 3', 'good'], F1: '0,60' } },
  ],
}
}
