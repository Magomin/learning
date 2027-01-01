// The scene of the lesson: the three ways of the repo's lesson to combine models, each worked on an invented example.
// Vote: three independent models right 60 % of the time; 3, 2, 1, 0 of them right = 21.6, 43.2, 28.8, 6.4 %, so the majority is right 64.8 % (the repo's formula, computed here).
// Bagging: three bootstrap draws of 6 examples (Python, random.seed(1), random.choices(range(1, 7), k=6), sorted); three invented predictions 13, 6, 11 whose mean is 10.
// Boosting (gradient boosting, squared error): y = 2, 2, 5, 11 at x = 1..4, start at the mean 5, stumps fitted to the residuals, learning rate 0.5.
// Computed by program: residuals −3, −3, 0, 6 (MSE 13.5); stump x ≤ 3 → −2, else +6; predictions 4, 4, 4, 8 (MSE 4.5); stump x ≤ 2 → −2, else +2; predictions 3, 3, 5, 9 (MSE 1.5).
// Stacking: three invented probabilities 0.9, 0.4, 0.6 and invented weights 0.5, 0.3, 0.2 → 0.69.
// The picture: the vote is a distribution (bars), a bootstrap draw a row of a matrix, boosting a plot (black dots = the data, blue = what the ensemble predicts,
// red = what is left to explain, green = the correction a tree brings), stacking three answers entering a neuron. Green = right, red = wrong, in the vote too.
// P(column, row) and G(x, y): places on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const COUNT = [0, 1, 2, 3].map((n) => say(n + 1, -5.5, n + (n > 1 ? ' justes' : ' juste'), 'ink'))
const votes = (list) => [...COUNT, ...list.map(([n, v, label]) => ({ bar: [n + 1, v], width: 0.6, color: n > 1 ? 'green' : 'red', label }))]
const XS = [1, 2, 3, 4], YS = [2, 2, 5, 11]
const DATA = XS.map((x, k) => ({ dot: [x, YS[k]], color: 'ink', r: 5 }))
const stairs = (F, color) => F.map((v, k) => ({ seg: [[XS[k] - 0.36, v], [XS[k] + 0.36, v]], color }))
const left = (F) => F.flatMap((v, k) => (YS[k] === v ? [say(XS[k] + 0.12, v + 0.7, '0', 'red', 'start')] : [{ seg: [[XS[k], v], [XS[k], YS[k]]], color: 'red' }, say(XS[k] + 0.12, (v + YS[k]) / 2 - 0.2, (YS[k] > v ? '+' : '−') + Math.abs(YS[k] - v), 'red', 'start')]))
const moves = (from, to) => from.map((v, k) => ({ arrow: [[XS[k] - 0.2, v], [XS[k] - 0.2, to[k]]], color: 'green' }))
const split = (x, a, b) => [{ seg: [[x, 0], [x, 12]], dash: true, color: 'grey' }, say(x - 0.12, 0.8, a, 'green', 'end'), say(x + 0.12, 0.8, b, 'green', 'start')]
const F0 = [5, 5, 5, 5], F1 = [4, 4, 4, 8], F2 = [3, 3, 5, 9]
const STACK = ['a', 'b', 'c', 'meta', 'out']
window.SCENE = {
  nodes: {
    vote: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 4.7], y: [0, 70], ticks: { y: [20, 40, 60] }, axes: { y: '% des cas' }, draw: [] },
    boot: { at: P(0, -4.5), kind: 'matrix', cw: 58, rows: [['données', 1, 2, 3, 4, 5, 6], ['tirage 1', 1, 2, 3, 3, 5, 6], ['tirage 2', 1, 1, 3, 4, 5, 6], ['tirage 3', 1, 2, 3, 5, 5, 6]] },
    avg: { at: [0, 0], kind: 'chart', w: 9, h: 3.4, x: [0.3, 5.7], y: [0, 21], ticks: { y: [10] }, axes: { y: 'prédiction' },
      draw: [say(1, -2.2, 'n° 1'), say(2, -2.2, 'n° 2'), say(3, -2.2, 'n° 3'), say(4.2, -2.2, 'moyenne')] },
    boost: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 4.7], y: [0, 12.5], ticks: { x: XS, y: [5, 10] }, axes: { y: 'y' }, draw: [say(4.7, -1.5, 'x', 'ink', 'end')] },
    a: { at: G(-4, -4.6), kind: 'token', text: 'arbre : 0,9' },
    b: { at: G(-4, -2.9), kind: 'token', text: 'k-NN : 0,4' },
    c: { at: G(-4, -1.2), kind: 'token', text: 'logistique : 0,6' },
    meta: { at: G(1.9, -2.5), kind: 'neuron', size: 1.1, label: 'meta-learner' },
    out: { at: G(4.6, -2.9), kind: 'token', text: '0,69', color: 'blue' },
  },
  links: [['a', 'meta', false, '× 0,5'], ['b', 'meta', false, '× 0,3'], ['c', 'meta', false, '× 0,2'], ['meta', 'out']],
  metrics: ['Méthode', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Trois modèles moyens, un vote', text: 'Un <i>ensemble</i> combine plusieurs modèles. Prends-en trois qui ont chacun raison 60 % du temps et qui se trompent indépendamment, puis fais-les voter. Les trois justes : 0,6 × 0,6 × 0,6 = 21,6 %. Deux justes, un faux : 0,6 × 0,6 × 0,4 = 14,4 %, fois 3 (trois choix pour celui qui se trompe) = 43,2 %. La majorité a donc raison 21,6 + 43,2 = <b>64,8 %</b> du temps : mieux que chacun seul.',
      show: ['vote'], chart: { vote: [...votes([[0, 6.4, '6,4 %'], [1, 28.8, '28,8 %'], [2, 43.2, '43,2 %'], [3, 21.6, '21,6 %']]), say(3.5, 60, 'majorité juste : 64,8 %', 'green')] },
      metrics: { 'Méthode': 'vote', Calcul: '43,2 + 21,6', 'Résultat': ['64,8 %', 'good'] } },
    { name: 'Trois copies : rien gagné', text: 'Si les trois modèles sont des copies, ils se trompent ensemble : tous justes dans 60 % des cas, tous faux dans 40 %. Le vote retombe à <b>60 %</b>. Tout le gain vient d\'erreurs <b>différentes</b> d\'un modèle à l\'autre. Le reste de la leçon, ce sont trois façons de fabriquer cette diversité.',
      show: ['vote'], chart: { vote: [...votes([[0, 40, '40 %'], [3, 60, '60 %']]), say(2.5, 50, 'vote juste : 60 %', 'ink')] },
      metrics: { Calcul: 'trois copies', 'Résultat': ['60 %', 'bad'] } },
    { name: 'Bagging : un tirage par modèle', text: 'Le <i>bagging</i> fabrique la diversité avec un seul paquet de données. Pour chaque modèle, on tire au sort autant d\'exemples qu\'il y en a, <b>avec remise</b> : un exemple peut sortir deux fois, un autre pas du tout. C\'est un tirage <i>bootstrap</i>. Ici 6 exemples et 3 tirages, rangés : le tirage 1 a deux fois le 3 et pas de 4, le tirage 2 deux fois le 1 et pas de 2.',
      show: ['boot'],
      metrics: { 'Méthode': 'bagging', Calcul: '3 tirages', 'Résultat': '–' } },
    { name: 'Bagging : la moyenne calme les écarts', text: 'Chaque tirage entraîne son modèle : un arbre profond, qui colle trop à ses exemples. Pour le même cas, les trois répondent <b>13, 6 et 11</b> (inventé) alors que la vraie valeur est 10 : erreurs de 3, 4 et 1. Leur moyenne : (13 + 6 + 11) / 3 = <b>10</b>. Les erreurs partaient dans des sens différents et se compensent. Un <i>random forest</i> est un bagging d\'arbres.',
      show: ['boot', 'avg'], chart: { avg: [{ seg: [[0.3, 10], [5.7, 10]], dash: true, color: 'ink' }, say(5.7, 12.2, 'vrai : 10', 'ink', 'end'), { bar: [1, 13], width: 0.5, color: 'blue', label: '13' }, { bar: [2, 6], width: 0.5, color: 'blue', label: '6' }, { bar: [3, 11], width: 0.5, color: 'blue', label: '11' }, { bar: [4.2, 10], width: 0.5, color: 'green', label: '10' }] },
      metrics: { Calcul: '(13 + 6 + 11) / 3', 'Résultat': ['10', 'good'] } },
    { name: 'Boosting : partir de la moyenne', text: 'Le <i>boosting</i> fait l\'inverse : des modèles faibles, entraînés l\'un après l\'autre, chacun corrige ce que les précédents laissent. Quatre points (inventés) : y = 2, 2, 5 et 11. Première prédiction : leur moyenne, <b>5</b>, pour tout le monde. Ce qui reste à expliquer, les <i>residuals</i> (y − prédiction) : −3, −3, 0 et +6. L\'erreur, la moyenne de leurs carrés (MSE) : (9 + 9 + 0 + 36) / 4 = <b>13,5</b>.',
      show: ['boost'], chart: { boost: [...stairs(F0, 'blue'), ...left(F0), ...DATA, say(0.45, 6.1, 'prédiction 5', 'blue', 'start')] },
      metrics: { 'Méthode': 'boosting', Calcul: 'restes −3, −3, 0, +6', 'Résultat': ['MSE 13,5', 'bad'] } },
    { name: 'Un petit arbre apprend les restes', text: 'On entraîne un arbre à une seule question (un <i>stump</i>) non pas sur y, mais sur les <b>restes</b>. Sa meilleure question ici : « x ≤ 3 ? ». De chaque côté il répond la moyenne des restes : (−3 − 3 + 0) / 3 = <b>−2</b> à gauche, <b>+6</b> à droite.',
      show: ['boost'], chart: { boost: [...stairs(F0, 'blue'), ...left(F0), ...DATA, ...split(3.5, 'x ≤ 3 : −2', 'sinon : +6')] },
      metrics: { Calcul: 'stump : −2 | +6' } },
    { name: 'Un demi-pas : MSE 4,5', text: 'On n\'ajoute qu\'une part de la correction, le <i>learning rate</i>, ici 0,5. Nouvelle prédiction : 5 + 0,5 × (−2) = <b>4</b> pour les trois premiers points, 5 + 0,5 × 6 = <b>8</b> pour le dernier. Nouveaux restes : −2, −2, +1, +3. MSE : (4 + 4 + 1 + 9) / 4 = <b>4,5</b>, trois fois moins.',
      show: ['boost'], chart: { boost: [...stairs(F0, 'grey'), ...moves(F0, F1), ...stairs(F1, 'blue'), ...left(F1), ...DATA] },
      metrics: { Calcul: '5 + 0,5 × correction', 'Résultat': 'MSE 4,5' } },
    { name: 'Deuxième arbre : MSE 1,5', text: 'Même geste sur les nouveaux restes. Le stump choisit « x ≤ 2 ? » : −2 à gauche, (1 + 3) / 2 = +2 à droite. Demi-pas : 4 − 1 = <b>3</b> pour les deux premiers points, puis 4 + 1 = <b>5</b> et 8 + 1 = <b>9</b>. MSE : (1 + 1 + 0 + 4) / 4 = <b>1,5</b>. C\'est le <i>gradient boosting</i> : chaque arbre enlève de l\'erreur de fond. Mais trop d\'arbres finissent par apprendre le bruit.',
      show: ['boost'], chart: { boost: [...stairs(F1, 'grey'), ...moves(F1, F2), ...stairs(F2, 'blue'), ...left(F2), ...DATA, ...split(2.5, 'x ≤ 2 : −2', 'sinon : +2')] },
      metrics: { Calcul: 'stump : −2 | +2', 'Résultat': ['MSE 1,5', 'good'] } },
    { name: 'Stacking : un modèle pèse les autres', text: 'Le <i>stacking</i> entraîne des modèles de familles différentes, puis un dernier modèle, le <i>meta-learner</i>, qui apprend à qui se fier. Exemple inventé : trois modèles donnent 0,9, 0,4 et 0,6 de probabilité, et le meta-learner a appris les poids 0,5, 0,3 et 0,2 : 0,5 × 0,9 + 0,3 × 0,4 + 0,2 × 0,6 = <b>0,69</b>. Il apprend ses poids sur des prédictions faites sur des exemples que les modèles n\'ont pas vus.',
      show: STACK,
      metrics: { 'Méthode': 'stacking', Calcul: '0,45 + 0,12 + 0,12', 'Résultat': '0,69' } },
  ],
}
}
