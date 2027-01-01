// The scene of the lesson: is model B, 89 %, really better than model A, 87 %? The two averages are the repo's opening
// example; everything else is an invented example: five folds, A = 85, 88, 86, 89, 87 and B = 93, 84, 92, 86, 90 (in %),
// so the differences B − A are +8, −4, +6, −3, +3 points, then a second B whose differences are +2, +3, +1, +2, +2.
// Recomputed here (paired t-test of the repo, sample standard deviation with n − 1): first case mean 2, squares 114,
// s = √28.5 = 5.34, standard error 5.34 / √5 = 2.39, t = 0.84, interval 2 ± 2.776 × 2.39 = [−4.6, +8.6];
// second case s = √0.5 = 0.71, standard error 0.32, t = 6.32, interval 2 ± 0.88 = [+1.1, +2.9].
// 2.776 is the 95 % two-sided value of Student's table for 4 degrees of freedom; the repo's text uses 1.96, the large-sample value.
// Two plots at the same place, one shown per step: the scores per fold, then the differences per fold with their mean and interval.
// Grey: model A. Blue: model B and the differences B − A. Red: an interval that holds 0. Green: one that does not.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const A = [85, 88, 86, 89, 87], B = [93, 84, 92, 86, 90], D1 = [8, -4, 6, -3, 3], D2 = [2, 3, 1, 2, 2]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const sign = (v) => (v > 0 ? '+' : '−') + Math.abs(v)
const SCORES = [{ seg: [[0.6, 87], [5.4, 87]], dash: true, color: 'grey' }, say(5.9, 87, 'A : 87 %', 'grey'), { seg: [[0.6, 89], [5.4, 89]], dash: true, color: 'blue' }, say(5.9, 89, 'B : 89 %', 'blue'),
  ...A.map((v, n) => ({ dot: [n + 1, v], color: 'grey' })), ...B.map((v, n) => ({ dot: [n + 1, v], color: 'blue' }))]
const GAPS = A.flatMap((v, n) => [{ seg: [[n + 1, v], [n + 1, B[n]]], color: 'blue' }, say(n + 1.15, B[n], sign(D1[n]), 'blue')])
const dots = (list, color = 'blue', r = 6) => list.map((v, n) => ({ dot: [n + 1, v], color, r }))
const MEAN = [{ seg: [[0.6, 2], [5.4, 2]], color: 'blue' }, say(0.6, 0.9, 'moyenne +2', 'blue')]
const DEV = D1.flatMap((v, n) => [{ seg: [[n + 1, 2], [n + 1, v]], dash: true, color: 'grey' }, say(n + 1.13, v > 4 ? v - 1.6 : v + 1.2, sign(v - 2), 'grey')])
const BAND = (se) => ({ area: [[0.6, 2 - se], [5.4, 2 - se], [5.4, 2 + se], [0.6, 2 + se]], color: 'blue' })
const interval = (lo, hi, low, top, color, note) => [{ seg: [[5.95, lo], [5.95, hi]], color }, { seg: [[5.8, lo], [6.1, lo]], color }, { seg: [[5.8, hi], [6.1, hi]], color },
  say(6.2, hi, top, color), say(6.2, lo, low, color), say(7.55, -8.4, note, color, 'end')]
window.SCENE = {
  nodes: {
    scores: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 7.6], y: [82, 95], ticks: { x: [1, 2, 3, 4, 5], y: [85, 90] }, axes: { y: 'score en %' }, label: 'les 5 folds', draw: SCORES },
    diff: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 7.6], y: [-9.5, 10.5], ticks: { y: [-5, 5] }, axes: { y: 'écart B − A, en points' }, label: 'les 5 folds, puis l\'intervalle', draw: [say(7.55, -1.1, '0 : B = A', 'ink', 'end')] },
  },
  metrics: ['Écart moyen', 'Standard error', 'Intervalle à 95 %'],
  steps: [
    { name: 'B bat A de 2 points ?', text: 'Deux modèles, notés sur les mêmes 5 morceaux du jeu de test, les <i>folds</i> (exemple inventé). A fait 85, 88, 86, 89 et 87 % : moyenne <b>87 %</b>. B fait 93, 84, 92, 86 et 90 % : moyenne <b>89 %</b>. Tu déploies B ? Pas avant de savoir si ces 2 points sont un vrai écart ou un coup de chance.',
      show: ['scores'],
      metrics: { 'Écart moyen': '+2 points', 'Standard error': '–', 'Intervalle à 95 %': '–' } },
    { name: 'Fold par fold : ça change de sens', text: 'On regarde l\'écart B − A sur chaque fold : <b>+8, −4, +6, −3, +3</b> points. B gagne trois fois et perd deux fois. Comparer fold par fold (un test <i>paired</i>, « apparié ») retire la difficulté propre à chaque fold : il ne reste que la différence entre les modèles.',
      show: ['scores'], chart: { scores: GAPS } },
    { name: 'Cinq écarts, une moyenne', text: 'On ne garde que les cinq écarts. Leur moyenne : (8 − 4 + 6 − 3 + 3) / 5 = 10 / 5 = <b>+2</b> points, la ligne bleue. La ligne du bas, à 0, c\'est « B et A se valent ». Toute la question : la ligne bleue est-elle vraiment au-dessus de 0 ?',
      show: ['diff'], chart: { diff: [...MEAN, ...dots(D1)] },
      metrics: { 'Écart moyen': '+2 points' } },
    { name: 'L\'écart-type : combien ça bouge', text: 'Distance de chaque écart à la moyenne : +6, −6, +4, −5, +1. Au carré : 36 + 36 + 16 + 25 + 1 = 114. On divise par n − 1 = 4 (pas 5 : la moyenne vient déjà de ces 5 mesures) : 28,5. La racine donne l\'<i>écart-type</i> (<i>standard deviation</i>) : s = <b>5,34</b> points. Un fold s\'éloigne typiquement de 5 points de la moyenne.',
      show: ['diff'], chart: { diff: [...MEAN, ...DEV, ...dots(D1)] },
      metrics: { 'Standard error': 's = 5,34' } },
    { name: 'Standard error : la moyenne bouge moins', text: 'Une moyenne de 5 mesures est plus stable qu\'une mesure seule. Son incertitude, la <i>standard error</i>, vaut s / √n = 5,34 / √5 = 5,34 / 2,236 = <b>2,39</b> points : la bande bleue. Quatre fois plus de folds la diviserait par deux.',
      show: ['diff'], chart: { diff: [BAND(2.39), ...MEAN, ...dots(D1), say(5.4, 5.2, '± 2,39', 'blue', 'end')] },
      metrics: { 'Standard error': '2,39' } },
    { name: 'L\'intervalle contient 0 : du bruit', text: 'L\'<i>intervalle de confiance</i> à 95 % : moyenne ± 2,776 × standard error (2,776 se lit dans la table de Student pour 5 mesures ; avec beaucoup de mesures il tombe à 1,96). 2 ± 2,776 × 2,39 = 2 ± 6,63 : de <b>−4,6 à +8,6</b>. Le 0 est dedans : « B et A se valent » reste plausible. Rien n\'est prouvé.',
      show: ['diff'], chart: { diff: [BAND(2.39), ...MEAN, ...dots(D1), ...interval(-4.63, 8.63, '−4,6', '+8,6', 'red', '0 est dedans')] },
      metrics: { 'Intervalle à 95 %': ['−4,6 à +8,6', 'bad'] } },
    { name: 'Même moyenne, écarts serrés : réel', text: 'Un autre B donne +2, +3, +1, +2, +2 : encore +2 de moyenne. Mais s = √(2 / 4) = 0,71, standard error 0,71 / 2,236 = <b>0,32</b>, intervalle 2 ± 2,776 × 0,32 = de <b>+1,1 à +2,9</b>. Le 0 est dehors : ce B est vraiment meilleur. La moyenne seule ne dit rien, c\'est la dispersion qui tranche.',
      show: ['diff'], chart: { diff: [BAND(0.32), ...MEAN, ...dots(D1, 'grey', 3.5), ...dots(D2), ...interval(1.12, 2.88, '+1,1', '+2,9', 'green', '0 est dehors')] },
      metrics: { 'Écart moyen': '+2 points', 'Standard error': '0,32', 'Intervalle à 95 %': ['+1,1 à +2,9', 'good'] } },
  ],
}
}
