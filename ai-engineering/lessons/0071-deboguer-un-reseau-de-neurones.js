// The scene of the lesson: four tests for a network that runs without an error and still does not learn.
// From the repo's lesson: the loss stuck at −ln(1/classes) (0.693 for 2 classes, recomputed); the overfit-one-batch test (8 examples,
// 200 steps, failed above a final loss of 0.1, as in its code); the gradient check (loss(w + eps) − loss(w − eps)) / (2 eps) and its
// relative difference with the thresholds 1e-5 and 1e-3; the gradients per layer 0.05, 0.04, 0.06, 0.05 (healthy) and
// 0.0001, 0.003, 0.02, 0.08 (vanishing; 0.08 / 0.0001 = 800); the learning rate sweep 1e-7: 2.3, 1e-5: 2.3, 1e-3: 1.8, 1e-2: 0.9, 1e-1: 0.5, 1: NaN.
// Invented here, and recomputed: the shape of the passing curve, 0.693 × exp(−step / 30) (under 0.1 from step 59, 0.0009 at step 200);
// the gradient check on loss(w) = (2w − 10)² at w = 3 with eps = 0.5 (the repo's code uses 1e-4): loss 25 at 2.5, 9 at 3.5,
// (9 − 25) / 1 = −16; a backward pass that forgot the × 2 answers −8: relative difference |−8 + 16| / 16 = 0.5.
// One chart per test, all at the same place. Green is healthy, red is the symptom, blue is the measurement taken to check.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const L = (w) => (2 * w - 10) ** 2
const fall = { curve: Array.from({ length: 81 }, (_, i) => [i * 2.5, 0.693 * Math.exp(-i * 2.5 / 30)]), color: 'green' }
const flat = { curve: [[0, 0.693], [200, 0.693]], color: 'red' }
const bar01 = { seg: [[0, 0.1], [200, 0.1]], dash: true, color: 'grey' }
const secant = [{ seg: [[2.5, 25], [3.5, 9]], color: 'blue' }, { dot: [2.5, 25], color: 'blue' }, { dot: [3.5, 9], color: 'blue' }]
const layers = [1, 2, 3, 4].map((k) => say(k, -0.009, 'couche ' + k, 'grey', 'middle'))
const flow = (values, labels, color) => values.map((v, k) => ({ bar: [k + 1, v], width: 0.5, label: labels[k], color }))
// x is log10(learning rate) + 8, so that the loss axis stands on the left
const SWEEP = [[1, 2.3], [3, 2.3], [5, 1.8], [6, 0.9], [7, 0.5]]
const sweep = [{ curve: SWEEP, color: 'ink' }, ...SWEEP.map((p) => ({ dot: p, color: 'ink', r: 4 })), say(8, 0.25, 'NaN', 'red', 'middle'), { seg: [[7.85, 0.55], [8.15, 0.85]], color: 'red' }, { seg: [[7.85, 0.85], [8.15, 0.55]], color: 'red' }]
window.SCENE = {
  nodes: {
    loss: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [0, 210], y: [0, 0.95], ticks: { x: [50, 100, 200], y: [0.1, 0.693] }, axes: { x: 'pas', y: 'loss' } },
    grad: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [1.6, 6.6], y: [0, 40], ticks: { x: [2.5, 3, 3.5, 5], y: [9, 16, 25] }, axes: { x: 'poids w', y: 'loss' },
      draw: [{ curve: Array.from({ length: 41 }, (_, i) => [2 + i * 3.2 / 40, L(2 + i * 3.2 / 40)]), color: 'ink' }] },
    flow: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [0.4, 4.6], y: [0, 0.1], ticks: { y: [0.02, 0.05, 0.08] }, axes: { y: 'gradient moyen' }, draw: layers },
    lr: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [0.3, 8.9], y: [0, 2.9], ticks: { y: [0.5, 0.9, 1.8, 2.3] }, axes: { y: 'loss' },
      draw: [...[[1, '1e-7'], [3, '1e-5'], [5, '0,001'], [6, '0,01'], [7, '0,1'], [8, '1']].map(([x, label]) => say(x, -0.24, label, 'grey', 'middle')), say(8.9, -0.5, 'learning rate', 'grey', 'end')] },
    table: { at: [0, 0], kind: 'matrix', cw: 186, rows: [['symptôme', 'premier geste'], ['loss = −ln(1/classes)', 'vérifier les labels'], ['NaN dès le 1er pas', 'epsilon dans le log'], ['NaN après quelques pas', 'learning rate ÷ 10'], ['train haut, test bas', 'plus de données'], ['gradients tous à 0', 'LeakyReLU']] },
  },
  legend: { sain: '#2e7d32', 'symptôme': '#c4242a', 'mesure de contrôle': '#1d5fbf' },
  metrics: ['Test', 'Mesure', 'Verdict'],
  steps: [
    { name: 'Rien ne plante, rien n\'apprend', text: 'Un programme cassé plante. Un réseau cassé tourne, affiche une <i>loss</i> (la note d\'erreur du modèle) et ne dit rien. Ici, deux classes, et la loss reste à <b>0,693</b>. Ce chiffre n\'est pas un hasard : c\'est −ln(1/2), la loss d\'un modèle qui répond « 50 / 50 » à tout. Avec 10 classes ce serait −ln(1/10) = 2,303. Le modèle ne voit aucun lien entre entrées et <i>labels</i> (les bonnes réponses).',
      show: ['loss'], chart: { loss: [flat, say(100, 0.77, 'bloquée à 0,693 = −ln(1/2)', 'red', 'middle')] },
      metrics: { Test: 'regarder la loss', Mesure: '0,693', Verdict: ['répond au hasard', 'bad'] } },
    { name: 'Le test : apprendre 8 exemples par cœur', text: 'Avant tout long entraînement, le test le plus rentable : <i>overfit one batch</i>. Tu prends un seul petit <i>batch</i> (un paquet de 8 exemples) et tu entraînes 200 pas dessus. Un réseau sain doit les apprendre par cœur : la loss tombe vers 0. Le code du dépôt exige une loss finale sous <b>0,1</b>. Ici elle passe dessous vers le pas 59 : test réussi (courbe inventée pour l\'exemple).',
      show: ['loss'], chart: { loss: [bar01, say(205, 0.14, 'seuil 0,1', 'grey', 'end'), fall, say(60, 0.42, '8 exemples appris', 'green')] },
      metrics: { Test: 'overfit one batch', Mesure: 'loss finale 0,0009', Verdict: ['réussi', 'good'] } },
    { name: 'Test raté : le bug est dans la boucle', text: 'Si la loss reste à 0,693 même sur 8 exemples, inutile d\'accuser le manque de données ou de réglages : quelque chose de fondamental est cassé. Loss mal écrite, <i>backward</i> (le calcul des gradients) faux, optimizer pas branché sur les poids, labels décalés par rapport aux entrées. Trente secondes de test, des heures gagnées.',
      show: ['loss'], chart: { loss: [bar01, say(205, 0.14, 'seuil 0,1', 'grey', 'end'), { ...fall, color: 'grey', dash: true }, flat, say(100, 0.77, 'même 8 exemples : rien', 'red', 'middle')] },
      metrics: { Mesure: 'loss finale 0,693', Verdict: ['raté : bug', 'bad'] } },
    { name: 'Gradient check : mesurer la pente', text: 'Pour savoir si le backward ment, on mesure la pente sans lui. Exemple inventé : loss(w) = (2w − 10)², en w = 3. On décale w d\'un petit <i>eps</i> de chaque côté : loss(3,5) = 9 et loss(2,5) = 25. Pente mesurée : (9 − 25) / (2 × 0,5) = <b>−16</b>. (eps = 0,5 pour le dessin ; le dépôt prend 0,0001.)',
      show: ['grad'], chart: { grad: [...secant, { dot: [3, 16], color: 'ink', r: 4 }, say(3.6, 26, 'pente mesurée : (9 − 25) / 1 = −16', 'blue')] },
      metrics: { Test: 'gradient check', Mesure: 'pente −16', Verdict: '–' } },
    { name: 'Comparer avec le backward', text: 'Ton backward annonce <b>−8</b> : il a oublié le « × 2 » du 2w. Écart relatif : |−8 − (−16)| / 16 = <b>0,5</b>. La règle du dépôt : sous 0,00001 le gradient est juste, au-dessus de 0,001 c\'est presque sûrement un bug. 0,5 : bug trouvé, et tu sais sur quel poids.',
      show: ['grad'], chart: { grad: [...secant, { seg: [[2.3, 21.6], [3.7, 10.4]], dash: true, color: 'red' }, { dot: [3, 16], color: 'red' }, say(3.6, 26, 'mesurée : −16', 'blue'), say(3.6, 21, 'backward : −8, écart 0,5', 'red')] },
      metrics: { Mesure: 'écart relatif 0,5', Verdict: ['backward faux', 'bad'] } },
    { name: 'Le gradient couche par couche', text: 'Le backward est juste mais rien n\'apprend ? Regarde la taille moyenne du gradient dans chaque couche. Réseau sain (chiffres du dépôt) : 0,05 · 0,04 · 0,06 · 0,05. Toutes les couches reçoivent un signal du même ordre : toutes apprennent.',
      show: ['flow'], chart: { flow: flow([0.05, 0.04, 0.06, 0.05], ['0,05', '0,04', '0,06', '0,05'], 'green') },
      metrics: { Test: 'gradient par couche', Mesure: 'rapport 1', Verdict: ['sain', 'good'] } },
    { name: 'Vanishing gradient : l\'entrée n\'apprend plus', text: 'Réseau malade : 0,0001 · 0,003 · 0,02 · 0,08. Le gradient part de la sortie (couche 4) et rétrécit à chaque couche traversée : la première reçoit <b>800 fois moins</b> que la dernière (0,08 / 0,0001). Ses poids ne bougent presque plus. C\'est le <i>vanishing gradient</i> ; remèdes du dépôt : ReLU, connexions résiduelles, normalisation.',
      show: ['flow'], chart: { flow: flow([0.0001, 0.003, 0.02, 0.08], ['0,0001', '0,003', '0,02', '0,08'], 'red') },
      metrics: { Mesure: 'rapport 800', Verdict: ['vanishing', 'bad'] } },
    { name: 'Trouver le learning rate', text: 'Le <i>learning rate</i> (la taille du pas) se cherche par balayage : on le fait grimper de 0,0000001 à 1 en notant la loss. Trop petit : 2,3, rien ne bouge. Chute la plus raide en arrivant à 0,01 (de 1,8 à 0,9). À 1 : NaN, tout explose. Règle du dépôt : prendre <b>dix fois moins</b> que le point de chute la plus raide, donc 0,001.',
      show: ['lr'], chart: { lr: [...sweep, { dot: [6, 0.9], color: 'blue' }, say(6.25, 1.12, 'chute la plus raide', 'blue'), { dot: [5, 1.8], color: 'green', r: 7 }, say(5.3, 1.95, 'à prendre : 0,001', 'green')] },
      metrics: { Test: 'balayage', Mesure: 'raide à 0,01', Verdict: ['prendre 0,001', 'good'] } },
    { name: 'Symptôme, premier geste', text: 'Chaque symptôme a un premier geste. Loss collée à −ln(1/classes) : les labels. NaN dès le premier pas : un ln(0), car le learning rate n\'a encore rien pu casser. NaN après quelques pas : lui, à diviser par 10. Bon en <i>train</i>, mauvais en test : <i>overfitting</i>. Gradients à zéro : des ReLU mortes (leur entrée est toujours négative, elles sortent 0 et ne reçoivent plus de gradient).',
      show: ['table'], cells: { table: { '0,*': 'on' } },
      metrics: { Test: 'lire le symptôme', Mesure: '–', Verdict: 'un geste à la fois' } },
  ],
}
}
