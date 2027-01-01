// The scene of the lesson: the three brakes on overfitting of the repo's lesson, each worked on invented numbers with the repo's formulas.
// 99 % on train and 60 % on test are the repo's opening figures. Everything else is an invented example, computed here:
// Dropout (p = 0.5, inverted scaling): four activations 2, 4, 1, 3 (sum 10); the 2nd and 3rd are zeroed: 2 + 3 = 5; divided by 1 − p: 4 + 6 = 10.
// Weight decay: penalty (λ / 2) × w² with λ = 0.1, so 0.05 × w²: 0.8 at w = 4, 0.2 at w = −2; its slope λ × w: 0.4 and −0.2;
// one step with a learning rate of 0.5: 4 − 0.5 × 0.4 = 3.8 and −2 − 0.5 × (−0.2) = −1.9 (both × 0.95). The arrows are 4 × the slope long.
// BatchNorm on the column 1, 7, 9, 15: mean 8, variance (49 + 1 + 1 + 49) / 4 = 25, deviation 5: −1.4, −0.2, 0.2, 1.4 (the code's eps of 1e-5 left out).
// LayerNorm on the row 1, 7, 1, 7: mean 4, variance 9, deviation 3: −1, 1, −1, 1. RMSNorm on it: √((1 + 49 + 1 + 49) / 4) = 5: 0.2, 1.4, 0.2, 1.4.
// Neurons are neurons, the penalty a curve, the batch a table of numbers (one row per example, one column per feature).
// Blue is what the step computes on, green what comes out right, red what is lost or wrong.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const pen = (w) => 0.05 * w * w
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const BATCH = [['avant', 'f1', 'f2', 'f3', 'f4'], ['ex. 1', 1, 7, 1, 7], ['ex. 2', 7, 2, 4, 3], ['ex. 3', 9, 5, 0, 6], ['ex. 4', 15, 8, 2, 1]]
const ALONE = [BATCH[0], BATCH[1], ...[2, 3, 4].map(() => ['', '', '', '', ''])]
// the table of results: blank but for the cells a step fills
const after = (fill) => BATCH.map((row, r) => row.map((v, c) => (r === 0 ? (c ? v : 'après') : c === 0 ? v : fill(r, c) ?? '·')))
const column = (state) => Object.fromEntries([1, 2, 3, 4].map((r) => [`${r},1`, state]))
const line = (state) => Object.fromEntries([1, 2, 3, 4].map((c) => [`1,${c}`, state]))
const NET = ['h1', 'h2', 'h3', 'h4', 'out'], NORM = ['batch', 'norm']
window.SCENE = {
  nodes: {
    gap: { at: [0, 0], kind: 'chart', w: 8, h: 5.5, x: [0, 3.6], y: [0, 135], ticks: { y: [50, 100] }, axes: { y: 'accuracy (%)' } },
    h1: { at: P(-1.8, -3.4), kind: 'neuron', size: 1.2 },
    h2: { at: P(-0.6, -3.4), kind: 'neuron', size: 1.2 },
    h3: { at: P(0.6, -3.4), kind: 'neuron', size: 1.2 },
    h4: { at: P(1.8, -3.4), kind: 'neuron', size: 1.2 },
    out: { at: P(0, -0.4), kind: 'neuron', size: 1.2, label: 'Sortie : la somme' },
    wd: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [-6, 6], y: [0, 1.4], ticks: { x: [-4, -2, 2, 4], y: [0.2, 0.8] }, axes: { x: 'w', y: 'pénalité' },
      draw: [{ fn: pen, color: 'ink' }] },
    batch: { at: P(0, -3.6), kind: 'matrix', cw: 58, rows: BATCH },
    norm: { at: P(0, 0.9), kind: 'matrix', cw: 58, rows: after(() => null) },
  },
  links: [['h1', 'out'], ['h2', 'out'], ['h3', 'out'], ['h4', 'out'], ['batch', 'norm']],
  metrics: ['Technique', 'À l\'entraînement', 'Au test'],
  steps: [
    { name: 'Par cœur, pas compris', text: 'Un réseau assez gros peut retenir ses exemples par cœur. Le signe : <b>99 %</b> de bonnes réponses (<i>accuracy</i>) sur les données d\'entraînement, <b>60 %</b> sur des données jamais vues, le test. C\'est l\'<i>overfitting</i>, et l\'écart de 39 points est ce qu\'on veut réduire. La <i>regularization</i> regroupe les freins qu\'on met au modèle pour l\'obliger à apprendre la règle plutôt que les exemples.',
      show: ['gap'], chart: { gap: [{ bar: [0.9, 99], color: 'grey', label: 'train : 99 %' }, { bar: [2.1, 60], color: 'red', label: 'test : 60 %' }, { seg: [[1.2, 99], [2.75, 99]], dash: true, color: 'red' }, { seg: [[2.75, 60], [2.75, 99]], color: 'red' }, say(2.85, 77, '39 points', 'red', 'start')] },
      metrics: { Technique: 'aucune', 'À l\'entraînement': '99 %', 'Au test': ['60 %', 'bad'] } },
    { name: 'Dropout : éteindre au hasard', text: 'Quatre neurones sortent 2, 4, 1 et 3 ; pour simplifier, le suivant les additionne : 10. Le <i>dropout</i> met chaque sortie à zéro avec une probabilité p, tirée à nouveau à chaque passage. Ici p = 0,5 et le hasard éteint le 2ᵉ et le 3ᵉ : il reste 2 + 3 = <b>5</b>. Aucun neurone ne peut compter sur un voisin précis : le réseau doit répartir ce qu\'il sait.',
      show: NET, cut: ['h2>out', 'h3>out'], state: { h1: 'on', h4: 'on', h2: 'hot', h3: 'hot' }, badge: { h1: '2', h2: '4 → 0', h3: '1 → 0', h4: '3', out: '5' },
      flow: [['h1', 'out'], ['h4', 'out']],
      metrics: { Technique: 'dropout, p = 0,5', 'À l\'entraînement': ['somme 5', 'bad'], 'Au test': 'somme 10' } },
    { name: 'Diviser par 1 − p', text: 'Au test on n\'éteint rien : la somme vaut 10, le double de ce que la suite du réseau a vu en entraînement. Le remède (<i>inverted dropout</i>) : pendant l\'entraînement, diviser chaque survivant par 1 − p = 0,5. 2 devient 4, 3 devient 6 : somme <b>10</b> ici, et 10 en moyenne sur tous les tirages. Le code du test n\'a alors rien à corriger.',
      show: NET, cut: ['h2>out', 'h3>out'], state: { h1: 'ok', h4: 'ok', h2: 'hot', h3: 'hot', out: 'ok' }, badge: { h1: '2 / 0,5 = 4', h2: '0', h3: '0', h4: '3 / 0,5 = 6', out: '10' },
      flow: [['h1', 'out'], ['h4', 'out']],
      metrics: { 'À l\'entraînement': ['somme 10', 'good'], 'Au test': ['somme 10', 'good'] } },
    { name: 'Weight decay : une amende', text: 'Deuxième frein, sur les poids eux-mêmes. Un réseau qui retient par cœur a souvent quelques poids énormes. On ajoute à la <i>loss</i> (la note d\'erreur) une amende : (λ / 2) × la somme des w², où λ (lambda) est un réglage qu\'on choisit. Avec λ = 0,1, un poids de 4 coûte 0,05 × 16 = <b>0,8</b> ; un poids de −2 coûte 0,05 × 4 = <b>0,2</b>. Deux fois plus gros, quatre fois plus cher.',
      show: ['wd'], chart: { wd: [{ seg: [[4, 0], [4, 0.8]], dash: true, color: 'blue' }, { dot: [4, 0.8], color: 'blue' }, say(3.7, 0.88, 'w = 4 : 0,8', 'blue', 'end'), { seg: [[-2, 0], [-2, 0.2]], dash: true, color: 'blue' }, { dot: [-2, 0.2], color: 'blue' }, say(-2.5, 0.1, 'w = −2 : 0,2', 'blue', 'end')] },
      metrics: { Technique: 'weight decay, λ = 0,1', 'À l\'entraînement': 'loss + amende', 'Au test': 'rien' } },
    { name: 'Chaque pas rétrécit les poids', text: 'La pente de cette amende est λ × w : 0,4 pour le poids de 4, −0,2 pour celui de −2 (les flèches : deux fois plus longue pour le gros poids). La descente de gradient va à l\'opposé de la pente : avec un <i>learning rate</i> (la taille du pas) de 0,5, 4 − 0,5 × 0,4 = <b>3,8</b> et −2 − 0,5 × (−0,2) = <b>−1,9</b>. Les deux vont vers zéro et perdent 5 % : chaque pas rétrécit tous les poids, en plus de ce que la loss demande : seuls restent grands ceux que les données redemandent sans cesse.',
      show: ['wd'], chart: { wd: [{ arrow: [[4, 0.8], [2.4, 0.8]], color: 'green' }, say(3.9, 0.93, '4 → 3,8', 'green', 'end'), { dot: [4, 0.8], color: 'blue' },
        { arrow: [[-2, 0.2], [-1.2, 0.2]], color: 'green' }, say(-2.5, 0.1, '−2 → −1,9', 'green', 'end'), { dot: [-2, 0.2], color: 'blue' }] },
      metrics: { 'À l\'entraînement': ['w × 0,95 par pas', 'good'] } },
    { name: 'BatchNorm : par colonne', text: 'Troisième famille : remettre les nombres à la même échelle entre deux couches. Un <i>batch</i> (le paquet d\'exemples traités ensemble) de 4 exemples, 4 features chacun. <i>Batch normalization</i> prend une <b>colonne</b> : 1, 7, 9, 15. Moyenne 8 ; variance, la moyenne des écarts au carré, (49 + 1 + 1 + 49) / 4 = 25 ; écart-type √25 = 5. Chaque valeur devient (x − 8) / 5 : <b>−1,4 ; −0,2 ; 0,2 ; 1,4</b>. Puis deux nombres appris, γ et β, la remettent à l\'échelle utile : y = γ × x̂ + β.',
      show: NORM, cells: { batch: column('on'), norm: column('ok') }, rows: { norm: after((r, c) => (c === 1 ? ['−1,4', '−0,2', '0,2', '1,4'][r - 1] : null)) },
      metrics: { Technique: 'BatchNorm', 'À l\'entraînement': 'moyenne 8, écart 5', 'Au test': '?' } },
    { name: 'En service, un exemple seul', text: 'Une fois le modèle en service, un exemple arrive seul. Sa « colonne » ne contient que 1 : moyenne 1, variance 0, et (1 − 1) donne <b>0</b> quel que soit l\'exemple. BatchNorm garde donc, pendant l\'entraînement, une moyenne glissante de ses moyennes et variances, et s\'en sert au test : (1 − 8) / 5 = <b>−1,4</b>, comme avant. D\'où <code>model.eval()</code> avant de prédire : il coupe le dropout et fait lire à BatchNorm ses nombres gardés.',
      show: NORM, rows: { batch: ALONE, norm: [['après', 'f1', 'f2', 'f3', 'f4'], ['seul', '0', '·', '·', '·'], ['gardé', '−1,4', '·', '·', '·'], ['', '', '', '', ''], ['', '', '', '', '']] }, cells: { batch: { '1,1': 'on' }, norm: { '1,1': 'hot', '2,1': 'ok' } },
      metrics: { 'À l\'entraînement': 'le batch', 'Au test': ['nombres gardés', 'good'] } },
    { name: 'LayerNorm : par ligne', text: '<i>Layer normalization</i> tourne le calcul d\'un quart de tour : elle prend une <b>ligne</b>, les features d\'un seul exemple. Pour 1, 7, 1, 7 : moyenne 4, variance (9 + 9 + 9 + 9) / 4 = 9, écart-type 3, donc <b>−1 ; 1 ; −1 ; 1</b>. Elle ne regarde jamais les autres exemples : même calcul à l\'entraînement et au test, même avec un batch de 1. C\'est pourquoi les <i>transformers</i>, qui génèrent un texte à la fois, l\'utilisent.',
      show: NORM, cells: { batch: line('on'), norm: line('ok') }, rows: { norm: after((r, c) => (r === 1 ? ['−1', '1', '−1', '1'][c - 1] : null)) },
      metrics: { Technique: 'LayerNorm', 'À l\'entraînement': 'moyenne 4, écart 3', 'Au test': ['le même calcul', 'good'] } },
    { name: 'RMSNorm : sans la moyenne', text: '<i>RMSNorm</i> simplifie encore : on ne soustrait plus la moyenne, on divise seulement par la <i>root mean square</i>, la racine de la moyenne des carrés. √((1 + 49 + 1 + 49) / 4) = √25 = 5, donc <b>0,2 ; 1,4 ; 0,2 ; 1,4</b>. Un calcul et un paramètre de moins (plus de β) pour un résultat équivalent : LLaMA, Mistral et la plupart des LLM récents l\'ont adoptée.',
      show: NORM, cells: { batch: line('on'), norm: line('ok') }, rows: { norm: after((r, c) => (r === 1 ? ['0,2', '1,4', '0,2', '1,4'][c - 1] : null)) },
      metrics: { Technique: 'RMSNorm', 'À l\'entraînement': 'divisé par 5', 'Au test': ['le même calcul', 'good'] } },
  ],
}
}
