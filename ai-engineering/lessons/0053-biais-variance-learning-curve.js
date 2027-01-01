// The scene of the lesson: the decomposition of the repo's lesson, expected error = bias² + variance (+ noise), worked by hand at one point.
// An invented example: the truth is f(x) = 10 × sin(πx / 4), so f(2) = 10. The same model is trained on four different sets and asked for x = 2:
// rigid (a straight line) 6, 7, 6, 5 → mean 6, bias² 16, variance 0.5, total 16.5; supple 14, 6, 12, 8 → mean 10, bias² 0, variance 10, total 10;
// in between 9, 11, 10, 8 → mean 9.5, bias² 0.25, variance 1.25, total 1.5. Each total equals the mean of (prediction − 10)², recomputed by program.
// The two learning curves are invented shapes too (their formulas are below); the figures read on them are computed from those formulas.
// The picture: the truth is the black curve, each trained model a grey curve, its prediction at x = 2 a blue dot. Red = bias, green = variance, everywhere.
// Four plots at the same place, one shown per step. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const f = (x) => 10 * Math.sin(Math.PI * x / 4)
const RIGID = [[6, 0.4], [7, -0.3], [6, -0.5], [5, 0.2]].map(([v, s]) => (x) => v + s * (x - 2))
const SUPPLE = [[4, 1.3], [-4, 1.7], [2, 1.9], [-2, 1.5]].map(([d, w]) => (x) => f(x) + d * Math.cos(w * Math.PI * (x - 2)))
const MIDDLE = [[0.9, 0.5], [1.1, -0.4], [1, 0.3], [0.8, -0.5]].map(([s, t]) => (x) => s * f(x) + t * (x - 2))
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const TRUTH = [{ seg: [[2, 0], [2, 16]], dash: true, color: 'grey' }, { dot: [2, 10], color: 'ink', r: 5 }, say(1.88, 11.2, 'vrai : 10', 'ink', 'end')]
// the four trained models and what each answers at x = 2 (the dots stand side by side so that two equal answers both show)
const trained = (fns, values) => [...fns.map((fn) => ({ fn, color: 'grey' })), ...TRUTH.slice(0, 2), ...values.map((v, k) => ({ dot: [2 + (k - 1.5) * 0.11, v], color: 'blue', r: 5 }))]
const mean = (m, label) => [{ seg: [[1.65, m], [2.35, m]], color: 'blue' }, say(2.42, m - 1.3, label, 'blue')]
const bias = (m, label) => [...(m === 10 ? [] : [{ arrow: [[2.6, 10], [2.6, m]], color: 'red' }]), say(2.75, m === 10 ? 11.6 : (10 + m) / 2 + 0.4, label, 'red')]
const variance = (lo, hi, label) => [{ seg: [[1.5, lo], [1.5, hi]], color: 'green' }, { seg: [[1.4, lo], [1.6, lo]], color: 'green' }, { seg: [[1.4, hi], [1.6, hi]], color: 'green' }, say(1.36, (lo + hi) / 2, label, 'green', 'end')]
const FIT = { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 4], y: [0, 16], ticks: { x: [2], y: [5, 10, 15] }, axes: { y: 'prédiction' } }
// learning curves: the error on the training set (dashed) and on the validation set (solid) against the number of examples
const trainB = (n) => 6 - 4.5 * Math.exp(-n / 50), valB = (n) => 6.6 + 5 * Math.exp(-n / 50)
const trainV = (n) => 0.3 + 1.2 * (1 - Math.exp(-n / 200)), valV = (n) => 2 + 7 * Math.exp(-n / 150)
const from20 = (fn) => Array.from({ length: 81 }, (_, i) => [20 + 5 * i, fn(20 + 5 * i)])
const LC = { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 475], y: [0, 12], ticks: { x: [100, 200, 400], y: [2, 6] }, axes: { x: 'exemples', y: 'erreur' } }
const gap = (n, label, anchor = 'start') => [{ seg: [[n, trainV(n)], [n, valV(n)]], color: 'green' }, say(n + (anchor === 'end' ? -8 : 8), (trainV(n) + valV(n)) / 2, label, 'green', anchor)]
window.SCENE = {
  nodes: {
    fit: { ...FIT, draw: [{ fn: f, color: 'ink' }, say(4, -1.1, 'entrée x', 'ink', 'end')] },
    u: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.5, 3.6], y: [0, 20], ticks: { y: [5, 10, 15] }, axes: { y: 'erreur' },
      draw: ['rigide', 'entre les deux', 'souple'].map((word, n) => say(n + 1, -1.6, word, 'ink', 'middle')) },
    lcB: { ...LC, draw: [{ curve: from20(trainB), dash: true, color: 'ink' }, { curve: from20(valB), color: 'ink' }, say(70, 9.3, 'validation', 'ink'), say(70, 3.6, 'train', 'ink')] },
    lcV: { ...LC, draw: [{ curve: from20(trainV), dash: true, color: 'ink' }, { curve: from20(valV), color: 'ink' }, say(70, 7.6, 'validation', 'ink'), say(40, 1.6, 'train', 'ink')] },
  },
  metrics: ['Biais²', 'Variance', 'Total'],
  steps: [
    { name: 'Une vérité, quatre entraînements', text: 'Ici on connaît la vraie courbe (exemple inventé) : en x = 2 la bonne réponse est <b>10</b>. Dans la vraie vie tu ne la vois jamais : tu n\'as qu\'un paquet d\'exemples, avec du bruit. On entraîne donc le même modèle quatre fois, chaque fois sur un paquet différent, et on regarde ce que chaque version prédit en x = 2.',
      show: ['fit'], chart: { fit: [...TRUTH, say(3.05, 9.3, 'la vraie courbe', 'ink')] },
      metrics: { 'Biais²': '–', Variance: '–', Total: '–' } },
    { name: 'Modèle rigide : quatre droites', text: 'Premier modèle : une droite. Elle est trop raide pour suivre la bosse. Les quatre versions se ressemblent et prédisent <b>6, 7, 6 et 5</b> en x = 2. Leur moyenne : (6 + 7 + 6 + 5) / 4 = <b>6</b>.',
      show: ['fit'], chart: { fit: [...trained(RIGID, [6, 7, 6, 5]), ...mean(6, 'moyenne 6'), TRUTH[2]] } },
    { name: 'Biais : la moyenne vise à côté', text: 'Le <b>biais</b> est l\'écart entre cette moyenne et la vérité : 6 − 10 = <b>−4</b>. On le compte au carré : <b>16</b>. C\'est une erreur de fond : les quatre versions se trompent dans le même sens, et mille exemples de plus n\'y changeraient rien. On dit que le modèle fait de l\'<i>underfitting</i> (il n\'apprend pas assez).',
      show: ['fit'], chart: { fit: [...trained(RIGID, [6, 7, 6, 5]), ...mean(6, 'moyenne 6'), TRUTH[2], ...bias(6, 'biais −4')] },
      metrics: { 'Biais²': ['16', 'bad'] } },
    { name: 'Variance : elles bougent peu', text: 'La <b>variance</b> dit combien les versions s\'écartent de leur propre moyenne. Écarts à 6 : 0, 1, 0, −1 ; au carré : 0, 1, 0, 1 ; en moyenne <b>0,5</b>. L\'erreur attendue est la somme : biais² + variance = 16 + 0,5 = <b>16,5</b>. Vérifie : les erreurs au carré des quatre prédictions, 16, 9, 16 et 25, font bien 16,5 en moyenne.',
      show: ['fit'], chart: { fit: [...trained(RIGID, [6, 7, 6, 5]), ...mean(6, 'moyenne 6'), TRUTH[2], ...bias(6, 'biais² 16'), ...variance(5, 7, 'variance 0,5')] },
      metrics: { 'Biais²': '16', Variance: '0,5', Total: ['16,5', 'bad'] } },
    { name: 'Modèle souple : quatre courbes nerveuses', text: 'Deuxième modèle : une courbe qui a le droit de se tordre autant qu\'elle veut. Elle passe par chaque exemple, bruit compris, donc chaque paquet donne une courbe différente : <b>14, 6, 12 et 8</b>. Moyenne 10 : biais <b>0</b>. Mais les écarts à 10 sont 4, −4, 2, −2 ; au carré 16, 16, 4, 4 ; variance <b>10</b>. C\'est l\'<i>overfitting</i> (il apprend le bruit par cœur).',
      show: ['fit'], chart: { fit: [...trained(SUPPLE, [14, 6, 12, 8]), ...mean(10, 'moyenne 10'), ...bias(10, 'biais 0'), ...variance(6, 14, 'variance 10')] },
      metrics: { 'Biais²': ['0', 'good'], Variance: ['10', 'bad'], Total: '10' } },
    { name: 'Entre les deux : 1,5', text: 'Troisième modèle, assez souple pour la bosse mais pas pour le bruit : <b>9, 11, 10 et 8</b>. Moyenne 9,5 : biais −0,5, au carré <b>0,25</b>. Écarts à 9,5 : −0,5, 1,5, 0,5, −1,5 ; au carré 0,25, 2,25, 0,25, 2,25 ; variance <b>1,25</b>. Total : <b>1,5</b>, bien mieux que 16,5 et que 10.',
      show: ['fit'], chart: { fit: [...trained(MIDDLE, [9, 11, 10, 8]), ...mean(9.5, 'moyenne 9,5'), ...bias(10, 'biais² 0,25'), ...variance(8, 11, 'variance 1,25')] },
      metrics: { 'Biais²': '0,25', Variance: '1,25', Total: ['1,5', 'good'] } },
    { name: 'Le compromis : une courbe en U', text: 'Mets les trois modèles côte à côte. Plus le modèle est souple, plus le biais² tombe (16, 0,25, 0) et plus la variance grimpe (0,5, 1,25, 10). Leur somme descend puis remonte : le bon modèle est au creux. S\'y ajoute toujours le <b>bruit</b> des données, qu\'aucun modèle ne peut enlever.',
      show: ['u'], chart: { u: [{ curve: [[1, 16], [2, 0.25], [3, 0]], color: 'red' }, say(1.32, 13.4, 'biais²', 'red'), { curve: [[1, 0.5], [2, 1.25], [3, 10]], color: 'green' }, say(2.85, 5.6, 'variance', 'green'),
        { curve: [[1, 16.5], [2, 1.5], [3, 10]], color: 'ink' }, { dot: [1, 16.5], color: 'ink', label: 'total 16,5' }, { dot: [2, 1.5], color: 'ink' }, say(2.1, 5.4, 'total 1,5', 'ink', 'middle'), { dot: [3, 10], color: 'ink', label: '10' }] },
      metrics: { 'Biais²': '16 → 0', Variance: '0,5 → 10', Total: 'creux à 1,5' } },
    { name: 'En vrai : deux erreurs à lire', text: 'Tu n\'as qu\'un paquet de données : tu ne peux pas refaire quatre entraînements ni voir la vérité. Tu lis donc deux erreurs : celle sur le <i>train</i> (les exemples appris) et celle sur la <i>validation</i> (des exemples mis de côté). La <i>learning curve</i> les trace quand on donne de plus en plus d\'exemples. Ici (courbes inventées) elles se rejoignent <b>haut</b>, vers 6 : c\'est du <b>biais</b>. Plus de données ne servira à rien : il faut un modèle plus souple.',
      show: ['lcB'], chart: { lcB: [{ arrow: [[250, 0], [250, 5.85]], color: 'red' }, say(242, 2.6, 'plancher haut', 'red', 'end'), say(420, 8.3, 'écart petit : biais', 'red', 'end')] },
      metrics: { 'Biais²': ['haut', 'bad'], Variance: 'basse', Total: 'train 6,0 · val 6,6' } },
    { name: 'Grand écart : variance', text: 'Autre modèle. L\'erreur de train est très basse, celle de validation bien plus haute : il récite ses exemples et se perd sur les nouveaux. Ce <b>grand écart</b> signe la <b>variance</b>. L\'écart se referme quand les exemples arrivent : 4,8 à 100 exemples, 1,1 à 400. Ici, plus de données aide ; sinon, on bride le modèle (<i>regularization</i>) ou on en prend un plus simple.',
      show: ['lcV'], chart: { lcV: [...gap(100, 'écart 4,8'), ...gap(400, 'écart 1,1', 'end')] },
      metrics: { 'Biais²': 'bas', Variance: ['haute', 'bad'], Total: 'train 1,3 · val 2,5' } },
  ],
}
}
