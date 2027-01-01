// The scene of the lesson. An invented example: twelve days of sales, V below. The notions (differencing, lag features,
// walk-forward validation, the « same as yesterday » baseline) are the repo's lesson's; every figure is computed from V.
// Differences: 3, −1, 4, 1, 3, 3, 1, 1, 3, 1, 4. Mean of days 1–6: 24.67, of days 7–12: 37; mean of the first five differences 2, of the last five 2.
// Random split, test days 2, 5, 8, 10, each predicted by the mean of its two neighbours: 21, 28, 34, 37, errors 2, 1, 0, 1, MAE 1.0.
// The same days from the day before only: errors 3, 1, 1, 3, MAE 2.0.
// Walk-forward, three folds (train 1–6, 1–8, 1–10; test the two next days). Model: the day before + the mean rise of the train,
// which is (30 − 20)/5 = (34 − 20)/7 = (38 − 20)/9 = 2. Predictions 32, 35, 36, 37, 40, 41, errors 1, 1, 1, 1, 1, 2, MAE 7/6 = 1.17.
// « Same as yesterday » on those six days: errors 3, 1, 1, 3, 1, 4, MAE 13/6 = 2.17.
// Three pictures at the same place, one per step: the series (chart), its differences (bars), the table of lag features (matrix).
// Colours: blue = train, red = test, green = a prediction, grey = not seen yet.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const V = [20, 23, 22, 26, 27, 30, 33, 34, 35, 38, 39, 43]
const D = V.slice(1).map((v, i) => v - V[i])
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
// the twelve days, each in the colour its day has in this step
const days = (color) => V.map((v, i) => ({ dot: [i + 1, v], color: color(i + 1), r: 5 }))
const zone = (a, b, color) => ({ area: [[a - 0.5, 16], [b + 0.5, 16], [b + 0.5, 48], [a - 0.5, 48]], color })
const guess = (day, value) => ({ dot: [day, value], color: 'green', r: 4.5 })
const KEY = [say(0.6, 43.6, 'train', 'blue'), say(0.6, 41.2, 'test', 'red'), say(0.6, 38.8, 'prédiction', 'green')]
const TEST = [2, 5, 8, 10]
const split = (d) => (TEST.includes(d) ? 'red' : 'blue')
const PRED = [32, 35, 36, 37, 40, 41]
window.SCENE = {
  nodes: {
    serie: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 13], y: [16, 48], ticks: { x: [1, 3, 6, 9, 12], y: [20, 30, 40] }, axes: { x: 'jour', y: 'ventes' },
      draw: [{ curve: V.map((v, i) => [i + 1, v]), color: 'grey' }] },
    diff: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 14.5], y: [-2, 7], ticks: { x: [2, 6, 7, 12], y: [2, 4] }, axes: { x: 'jour', y: 'hausse' },
      draw: D.map((d, i) => ({ bar: [i + 2, d], color: 'grey', label: String(d).replace('-', '−') })) },
    lags: { at: [-1, -1], kind: 'matrix', cw: 64, size: 1.25, rows: [['lag_2', 'lag_1', 'cible'], [20, 23, 22], [23, 22, 26], [22, 26, 27], [26, 27, 30], ['…', '…', '…']], label: 'une ligne par jour' },
  },
  metrics: ['Découpage', 'Prédiction', 'MAE'],
  steps: [
    { name: 'Une série : l\'ordre compte', text: 'Douze jours de ventes, un exemple inventé : 20, 23, 22, 26… jusqu\'à 43. C\'est une <i>time series</i> (série temporelle) : des valeurs rangées dans le temps. Chaque jour dépend de la veille, donc on ne peut pas mélanger les lignes comme dans un tableau ordinaire.',
      show: ['serie'], chart: { serie: [...days(() => 'ink'), say(1.3, 18.3, 'jour 1 : 20'), say(11.7, 44.8, 'jour 12 : 43', 'ink', 'end')] },
      metrics: { Découpage: '–', Prédiction: '–', MAE: '–' } },
    { name: 'La moyenne dérive', text: 'Moyenne des jours 1 à 6 : <b>24,67</b>. Des jours 7 à 12 : <b>37</b>. La série monte (un <i>trend</i>, une tendance), donc sa moyenne change avec le temps : elle n\'est pas <i>stationary</i> (stationnaire). Un modèle qui a appris « autour de 25 » sera faux la semaine suivante.',
      show: ['serie'], chart: { serie: [...days(() => 'ink'), { seg: [[0.5, 24.67], [6.5, 24.67]], dash: true }, say(0.6, 28.4, 'moyenne 24,67'), { seg: [[6.5, 37], [12.5, 37]], dash: true }, say(6.6, 40.3, 'moyenne 37')] } },
    { name: 'Différencier : garder la hausse', text: 'Le remède, le <i>differencing</i> : remplacer chaque valeur par sa hausse depuis la veille. 23 − 20 = <b>3</b>, 22 − 23 = <b>−1</b>, 26 − 22 = <b>4</b>… Moyenne des cinq premières hausses : 2. Des cinq dernières : 2. La tendance a disparu, cette série-là est stationnaire.',
      show: ['diff'], chart: { diff: [{ seg: [[1.5, 2], [6.5, 2]], dash: true }, { seg: [[7.5, 2], [12.5, 2]], dash: true }, say(12.6, 6.1, 'moyenne 2 au début, 2 à la fin', 'ink', 'end')] } },
    { name: 'Lag features : un tableau', text: 'Un modèle veut des colonnes d\'entrée et une cible. On les fabrique avec le passé : <b>lag_1</b> est la valeur de la veille, <b>lag_2</b> celle de l\'avant-veille. Jour 3 : lag_2 = 20, lag_1 = 23, cible 22. Avec deux lags, les jours 1 et 2 n\'ont pas de ligne. La cible ne doit jamais se retrouver dans ses propres entrées.',
      show: ['lags'], cells: { lags: { '0,*': 'on', '1,2': 'ok', '2,2': 'ok', '3,2': 'ok', '4,2': 'ok' } }, badge: { lags: 'jours 3, 4, 5, 6…' } },
    { name: 'Split au hasard : trop beau', text: 'On tire quatre jours de test au hasard : 2, 5, 8 et 10. Un modèle peut alors deviner chacun par la moyenne de ses deux voisins connus : jour 8, (33 + 35) / 2 = <b>34</b>, pile. Erreurs 2, 1, 0, 1 : leur moyenne, la <b>MAE</b>, vaut <b>1,0</b>. Mais pour prédire le jour 8 il a lu le jour 9.',
      show: ['serie'], chart: { serie: [...TEST.map((d) => ({ seg: [[d - 1, V[d - 2]], [d + 1, V[d]]], dash: true, color: 'green' })), ...days(split), guess(2, 21), guess(5, 28), guess(8, 34), guess(10, 37), say(8.3, 30.5, '(33 + 35) / 2 = 34', 'green'), ...KEY] },
      metrics: { Découpage: 'au hasard', Prédiction: 'moyenne des voisins', MAE: ['1,0', 'bad'] } },
    { name: 'Sans le futur : le double', text: 'Le vrai jour 8, on le prédit le soir du jour 7 : le jour 9 n\'existe pas encore. Il reste la veille. Mêmes quatre jours, « comme hier » : erreurs |23 − 20| = 3, puis 1, 1, 3. MAE <b>2,0</b>, le double. Le split au hasard avait laissé le futur fuir dans le train.',
      show: ['serie'], chart: { serie: [...TEST.map((d) => ({ arrow: [[d - 1, V[d - 2]], [d, V[d - 2]]], color: 'green' })), ...days(split), say(2.5, 19.3, '|23 − 20| = 3', 'red'), ...KEY] },
      metrics: { Découpage: 'sans le futur', Prédiction: 'comme hier', MAE: '2,0' } },
    { name: 'Walk-forward : le train avant', text: 'La <i>walk-forward validation</i> coupe dans le temps : train = jours 1 à 6, test = jours 7 et 8. Le modèle apprend la hausse moyenne du train, (30 − 20) / 5 = <b>2</b>, et prédit « la veille + 2 ». Jour 7 : 30 + 2 = 32 (vrai 33). Jour 8 : 33 + 2 = 35 (vrai 34). La veille est connue le jour où on prédit ; rien d\'autre ne vient du test.',
      show: ['serie'], chart: { serie: [zone(1, 6, 'blue'), zone(7, 8, 'red'), { seg: [[1, 20], [6, 30]], dash: true, color: 'blue' }, say(3.4, 19.3, '+2 par jour', 'blue'), ...days((d) => (d <= 6 ? 'blue' : d <= 8 ? 'red' : 'grey')), guess(7, 32), guess(8, 35), ...KEY, say(12.6, 30, 'pas encore vu', 'grey', 'end')] },
      metrics: { Découpage: 'walk-forward, fold 1', Prédiction: 'la veille + 2', MAE: '1,0' } },
    { name: 'Trois folds, une note honnête', text: 'On avance : train 1 à 8, test 9 et 10 ; puis train 1 à 10, test 11 et 12. La hausse moyenne reste 2. Erreurs sur les six jours de test : 1, 1, 1, 1, 1, 2, MAE <b>1,17</b>. La <i>baseline</i> « comme hier » sur ces mêmes jours : 3, 1, 1, 3, 1, 4, MAE 2,17. Le modèle la bat : il a appris quelque chose.',
      show: ['serie'], chart: { serie: [zone(1, 6, 'blue'), zone(7, 12, 'red'), { seg: [[8.5, 16], [8.5, 48]], dash: true, color: 'red' }, { seg: [[10.5, 16], [10.5, 48]], dash: true, color: 'red' },
        say(7.5, 46.4, 'fold 1', 'red'), say(9.5, 46.4, 'fold 2', 'red'), say(11.5, 46.4, 'fold 3', 'red'), ...days((d) => (d <= 6 ? 'blue' : 'red')), ...PRED.map((p, i) => guess(i + 7, p)), ...KEY] },
      metrics: { Découpage: 'walk-forward, 3 folds', Prédiction: 'la veille + 2', MAE: ['1,17 (hier : 2,17)', 'good'] } },
  ],
}
}
