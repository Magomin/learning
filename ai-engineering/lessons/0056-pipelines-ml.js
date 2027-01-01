// The scene of the lesson: one pipeline, a scaler then a model, followed from its fit to production. An invented example:
// six customers' ages, four to train (20, 20, 40, 40) and two to test (40, 80). Standardising is (age − mean) / standard deviation,
// the population one, as np.std in the repo's code. Train alone: mean 30, deviation 10. All six: mean 40, deviation 20.
// Every scaled value comes from those two lines. The three runs of the tracking table are invented too.
// The scaler is drawn as what a fitted scaler is, two numbers between brackets; the model as a neuron; the customer and the server as their models.
// Blue is what fit learns, green what transform applies, red the leak.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const col = (...values) => values.map((v) => [v])
const CLEAN = { scaler: col('moyenne 30', 'écart-type 10') }, FIT = 'fit : apprend', APPLY = 'transform : applique', LEAK = 'fuite'
const RUNS = [['run', 'lr', 'accuracy', 'état'], ['1', '0,01', '0,84', ''], ['2', '0,1', '0,88', ''], ['3', '1', '0,71', '']]
window.SCENE = {
  nodes: {
    train: { at: P(0, 2), kind: 'matrix', cw: 50, rows: col(20, 20, 40, 40), label: 'Train' },
    test: { at: P(0, 5.3), kind: 'matrix', cw: 50, rows: col(40, 80), label: 'Test' },
    scaler: { at: P(1.9, 1.3), kind: 'matrix', cw: 118, rows: col('moyenne ?', 'écart-type ?'), label: 'Scaler' },
    model: { at: P(3.8, 1.3), kind: 'neuron', color: 'grey', label: 'Modèle' },
    client: { at: P(0, 5.3), kind: 'person', size: 1.8, label: 'Client' },
    server: { at: P(3.8, 6.4), kind: 'server', label: 'Serveur' },
    runs: { at: P(1.9, 6.3), kind: 'matrix', cw: 84, rows: RUNS, label: 'Registre des runs' },
  },
  links: [['train', 'scaler'], ['test', 'scaler'], ['scaler', 'model'], ['client', 'scaler'], ['model', 'runs']],
  metrics: ['Moyenne', 'Écart-type', 'Vu par le fit'],
  legend: { [FIT]: '#1d5fbf', [APPLY]: '#2e7d32', [LEAK]: '#c4242a' },
  steps: [
    { name: 'Des âges bruts', text: 'Exemple inventé : prédire si un client achète, d\'après son âge. Quatre clients servent à entraîner (le <i>train</i>), deux sont mis de côté pour noter le modèle (le <i>test</i>). Un modèle apprend mal sur des nombres bruts : on les <b>standardise</b>, (âge − moyenne) / écart-type, l\'écart-type étant l\'écart typique à la moyenne. Toute la question : la moyenne de qui ?',
      show: ['train', 'test', 'scaler', 'model'], cut: ['test>scaler'],
      metrics: { Moyenne: '?', 'Écart-type': '?', 'Vu par le fit': '–' } },
    { name: 'fit : le scaler apprend', text: 'Le <i>scaler</i> est l\'outil qui standardise. Son <i>fit</i> calcule deux nombres, sur le train seul : moyenne (20 + 20 + 40 + 40) / 4 = <b>30</b> ; chaque âge en est à 10, donc écart-type <b>10</b>. Un scaler entraîné, ce n\'est rien d\'autre que ces deux nombres.',
      show: ['train', 'test', 'scaler', 'model'], rows: CLEAN, cut: ['test>scaler'], cells: { scaler: { '*,0': 'on' }, train: { '*,0': 'on' } }, flow: [{ path: ['train', 'scaler'], kind: FIT }],
      metrics: { Moyenne: '30', 'Écart-type': '10', 'Vu par le fit': ['train seul', 'good'] } },
    { name: 'transform : le train passe', text: 'Son <i>transform</i> applique la formule avec ces deux nombres : (20 − 30) / 10 = <b>−1</b>, (40 − 30) / 10 = <b>1</b>. Le modèle s\'entraîne sur −1, −1, 1, 1. Un <i>pipeline</i> est cette chaîne rangée dans un seul objet : <code>pipe.fit(train)</code> fait le fit et le transform du scaler, puis entraîne le modèle.',
      show: ['train', 'test', 'scaler', 'model'], rows: { ...CLEAN, train: col('−1', '−1', '1', '1') }, cut: ['test>scaler'], cells: { train: { '*,0': 'ok' } }, state: { model: 'on' }, badge: { model: 'apprend' },
      flow: [{ path: ['train', 'scaler', 'model'], kind: APPLY }] },
    { name: 'Le test passe, sans nouveau fit', text: '<code>pipe.predict(test)</code> n\'appelle que transform, avec les <b>mêmes</b> 30 et 10 : (40 − 30) / 10 = <b>1</b> ; (80 − 30) / 10 = <b>5</b>. Ce 5 est énorme, et c\'est juste : le modèle n\'a jamais vu un client pareil, comme cela arrivera en production. La note sur le test est honnête.',
      show: ['train', 'test', 'scaler', 'model'], rows: { ...CLEAN, train: col('−1', '−1', '1', '1'), test: col('1', '5') }, cells: { test: { '*,0': 'ok' } }, badge: { model: 'prédit' },
      flow: [{ path: ['test', 'scaler', 'model'], kind: APPLY }] },
    { name: 'La fuite : fit sur tout', text: 'L\'erreur classique : standardiser tout le tableau, puis le couper. Moyenne des six âges : 240 / 6 = <b>40</b>, écart-type <b>20</b>. Le train devient −1, −1, 0, 0 et le client de 80 ans tombe à 2 : il a tiré la moyenne vers lui. Le modèle s\'est entraîné sur des nombres fabriqués avec le test. C\'est le <i>data leakage</i> : la note sur le test est trop belle, et tu ne le découvres qu\'en production.',
      show: ['train', 'test', 'scaler', 'model'], rows: { scaler: col('moyenne 40', 'écart-type 20'), train: col('−1', '−1', '0', '0'), test: col('0', '2') }, cells: { scaler: { '*,0': 'hot' }, train: { '*,0': 'hot' }, test: { '*,0': 'hot' } },
      flow: [{ path: ['train', 'scaler'], kind: FIT }, { path: ['test', 'scaler'], kind: LEAK }],
      metrics: { Moyenne: ['40', 'bad'], 'Écart-type': ['20', 'bad'], 'Vu par le fit': ['train + test', 'bad'] } },
    { name: 'En production : le même objet', text: 'Le pipeline entraîné proprement s\'enregistre en un fichier (<code>joblib.dump</code>) et le serveur le recharge tel quel. Un client de 50 ans arrive : (50 − 30) / 10 = <b>2</b>, avec les nombres du train, puis le modèle. Recopier la formule à la main côté serveur, c\'est risquer deux calculs qui divergent en silence : le <i>training/serving skew</i>.',
      show: ['client', 'scaler', 'model', 'server'], rows: CLEAN, cells: { scaler: { '*,0': 'ok' } }, state: { server: 'ok' }, badge: { client: '50 ans', model: 'reçoit 2', server: 'pipeline.joblib' },
      flow: [{ path: ['client', 'scaler', 'model'], kind: APPLY }],
      metrics: { Moyenne: '30', 'Écart-type': '10', 'Vu par le fit': ['train seul', 'good'] } },
    { name: 'Noter chaque essai', text: 'Un pipeline rend un entraînement reproductible ; encore faut-il savoir lequel tu as lancé. L\'<i>experiment tracking</i> (MLflow, Weights &amp; Biases) écrit une ligne par essai, un <i>run</i> : ses réglages, sa note, et le pipeline lui-même. Ici trois runs inventés, un par <i>learning rate</i>.',
      show: ['scaler', 'model', 'runs'], rows: CLEAN, badge: { model: 'run 3 : 0,71' },
      flow: [['model', 'runs']] },
    { name: 'Promouvoir, et pouvoir revenir', text: 'Le <i>model registry</i> numérote les versions et leur donne un état. Le run 2, le meilleur (0,88), passe en Production ; l\'ancien est archivé, et y revenir n\'est qu\'un changement d\'étiquette (<i>rollback</i>). Pour rejouer un run à l\'identique il faut aussi ses données (DVC les versionne à côté de git), ses dépendances figées et sa <i>seed</i>, le point de départ du hasard.',
      show: ['scaler', 'model', 'runs'], rows: { ...CLEAN, runs: [RUNS[0], ['1', '0,01', '0,84', 'Archived'], ['2', '0,1', '0,88', 'Production'], RUNS[3]] }, cells: { runs: { '2,*': 'ok' } }, badge: { model: 'run 2 en service' } },
  ],
}
}
