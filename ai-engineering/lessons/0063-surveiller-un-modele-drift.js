// The scene of the lesson: a payment-risk model in production, and what tells that it no longer fits the world.
// An invented example: four bins that each hold 25 % of the reference amounts (the repo uses ten deciles), and a current window
// that puts 10, 15, 25 and 50 % in them. PSI = sum of (current − reference) × ln(current / reference), the repo's formula:
// 0.137 + 0.051 + 0 + 0.173 = 0.362. The bin edges 87, 100 and 113 € are the quartiles of a normal law of mean 100, deviation 20.
// From the repo's simulated stream: amounts of mean 100 and deviation 20, then mean 118 and deviation 24; a label boundary at 120, then at 105;
// windows of 500 events, labels 500 events late, the concept drift at event 6500. Recomputed here with the normal law:
// share above 120: 16 % then 47 %; share between 105 and 120: 24 %, so an ideal model at 120 falls from an accuracy of 1 to 0.76.
// The timeline is an idealised computation without noise: the window that ends at event t holds the predictions t − 1000 to t − 500.
// False alarms, the repo's figure: 50 features × 24 checks × alpha 0.05 = 60 a day; with Bonferroni, alpha 0.05 / 50: 1.2 a day.
// A distribution is its bars or its curve, the delay a timeline, the summary a table. Grey is the reference, blue the current window, red an error or an alert, green what is fine.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const pdf = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
const REF = pdf(100, 20), NOW = pdf(118, 24)
const under = (f, a, b) => [[a, 0], ...Array.from({ length: 31 }, (_, i) => [a + (b - a) * i / 30, f(a + (b - a) * i / 30)]), [b, 0]]
const BINS = ['< 87 €', '87 à 100', '100 à 113', '> 113 €'].map((name, i) => say(i + 0.5, -0.05, name))
const CUR = [0.10, 0.15, 0.25, 0.50], TERMS = ['0,137', '0,051', '0', '0,173']
const ref = (label) => [0, 1, 2, 3].map((i) => ({ bar: [i + 0.22, 0.25], width: 0.34, label }))
const cur = CUR.map((v, i) => ({ bar: [i + 0.72, v], width: 0.46, color: 'blue', label: Math.round(v * 100) + ' %' }))
const TABLE = [['Dérive', 'Vue par', 'Action'], ['covariate', 'entrées', 'surveiller'], ['prior', 'prédictions', 'recalibrer'], ['concept', 'labels', 'nouveaux labels']]
window.SCENE = {
  nodes: {
    client: { at: P(-2.1, -2), kind: 'phone', size: 1.3, label: 'Paiement' },
    model: { at: P(-0.7, -2), kind: 'server', label: 'Modèle' },
    board: { at: P(0.7, -2), kind: 'screen', label: 'Supervision' },
    labels: { at: P(2.1, -2), kind: 'database', label: 'Labels' },
    bins: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 4], y: [0, 0.64], ticks: { y: [0.25, 0.5] }, axes: { y: 'part des paiements' } },
    dens: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [40, 190], y: [0, 0.024], ticks: { x: [100, 120] }, draw: [say(190, -0.0012, 'montant (€)', 'ink', 'end')] },
    time: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [6000, 8000], y: [0.6, 1.1], ticks: { x: [6500, 7000, 7500], y: [0.76, 1] }, axes: { x: 'paiements', y: 'accuracy' } },
    alarms: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 3], y: [0, 72], ticks: { y: [60] }, axes: { y: 'fausses alertes par jour' } },
    table: { at: P(0, -1.6), kind: 'matrix', cw: 125, rows: TABLE },
  },
  links: [['client', 'model'], ['model', 'board'], ['labels', 'board']],
  metrics: ['PSI', 'Entrées', 'Accuracy'],
  legend: { 'référence': '#9a9a9a', 'fenêtre courante': '#1d5fbf', 'erreur, alerte': '#c4242a' },
  steps: [
    { name: 'Le service répond, le modèle se trompe', text: 'Un modèle de risque note chaque paiement : fraude ou pas. Deux mois plus tard, une campagne amène des clients aux paniers plus gros ; quatre mois plus tard, les fraudeurs changent de méthode. Pendant tout ce temps le service répond HTTP 200, la latence est normale, aucun log d\'erreur. Un modèle en production se dégrade sans message d\'erreur, et la vraie réponse (le <i>label</i> : ce paiement était-il une fraude ?) n\'arrive que des semaines après.',
      show: ['client', 'model', 'board', 'labels'], state: { model: 'ok', labels: 'hot' }, badge: { model: 'HTTP 200', board: 'latence OK', labels: 'en retard' }, cut: ['labels>board'],
      flow: [['client', 'model', 'board']],
      metrics: { PSI: '–', 'Entrées': '–', Accuracy: '–' } },
    { name: 'Une référence, en tranches', text: 'Pour voir que les données bougent sans attendre les labels, on compare deux échantillons. Le premier est la <b>référence</b> : les montants vus à l\'entraînement. On les coupe en tranches qui en contiennent chacune la même part. Exemple inventé : quatre tranches de 25 % (en pratique, dix de 10 %).',
      show: ['bins'], chart: { bins: [...BINS, ...ref('25 %')] } },
    { name: 'La fenêtre courante', text: 'Le second est la <b>fenêtre courante</b> : les derniers paiements, par exemple les 500 derniers. On compte quelle part tombe dans chaque tranche de la référence : 10 %, 15 %, 25 %, 50 %. Les gros paniers ont doublé. La distribution des entrées a changé : c\'est un <i>data drift</i>. Reste à le résumer en un nombre.',
      show: ['bins'], chart: { bins: [...BINS, ...ref(), ...cur] },
      metrics: { 'Entrées': 'gros paniers × 2' } },
    { name: 'Le PSI, tranche par tranche', text: 'Le <i>Population Stability Index</i> additionne un terme par tranche : (part courante − part de référence) × ln(part courante / part de référence), ln étant le logarithme naturel de la calculatrice. Première tranche : (0,10 − 0,25) × ln(0,10 / 0,25) = −0,15 × −0,916 = <b>0,137</b>. Puis 0,051 ; 0 pour la tranche qui n\'a pas bougé ; 0,25 × ln(2) = 0,173. Total : <b>0,362</b>. Lecture d\'usage : sous 0,1 stable, de 0,1 à 0,25 décalage modéré, au-dessus de 0,25 décalage net. C\'est une convention, pas un test.',
      show: ['bins'], chart: { bins: [...BINS, ...ref(), ...cur, ...CUR.map((v, i) => say(i + 0.72, v + 0.075, TERMS[i], 'red')), say(1.5, 0.5, 'PSI = 0,362', 'red')] },
      metrics: { PSI: ['0,362', 'bad'], 'Entrées': ['dérive nette', 'bad'] } },
    { name: 'Covariate drift : la règle tient', text: 'Ce décalage est un <i>covariate drift</i> : seules les entrées changent. Chiffres du flux simulé du dépôt : les montants passent d\'une moyenne de 100 € à 118 €, et la fraude reste « au-dessus de 120 € ». La part des paiements au-dessus de 120 passe de 16 % à 47 %, mais pour chaque montant la bonne réponse est la même : un modèle qui a appris cette frontière reste juste. Un PSI élevé n\'annonce donc pas forcément une panne.',
      show: ['dens'], chart: { dens: [{ area: under(NOW, 120, 190), color: 'blue' }, { fn: REF, color: 'grey' }, { fn: NOW, color: 'blue' }, { seg: [[120, 0], [120, 0.0225]], dash: true, color: 'ink' }, say(123, 0.0215, 'fraude au-dessus de 120 €', 'ink', 'start'), say(150, 0.0125, '16 % → 47 %', 'blue', 'start')] },
      metrics: { Accuracy: ['stable', 'good'] } },
    { name: 'Concept drift : la frontière bouge', text: 'Autre changement du même flux : les montants reviennent à leur distribution d\'origine, mais la frontière passe de 120 à 105 €. Le même panier n\'a plus la même réponse : c\'est un <i>concept drift</i>. Les entrées n\'ont pas bougé, le PSI reste près de 0, les moniteurs d\'entrées se taisent. Pourtant le modèle, resté à 120, classe mal tout ce qui tombe entre 105 et 120 : <b>24 %</b> des paiements. Seuls les labels peuvent le montrer.',
      show: ['dens'], chart: { dens: [{ area: under(REF, 105, 120), color: 'red' }, { fn: REF, color: 'blue' }, { seg: [[120, 0], [120, 0.0225]], dash: true, color: 'grey' }, { seg: [[105, 0], [105, 0.0225]], color: 'red' }, say(102, 0.0215, 'frontière : 105 €', 'red', 'end'), say(123, 0.0215, 'modèle : 120 €', 'grey', 'start'), say(124, 0.0135, '24 % mal classés', 'red', 'start')] },
      metrics: { PSI: ['≈ 0', 'good'], 'Entrées': 'inchangées', Accuracy: ['1 → 0,76', 'bad'] } },
    { name: 'Les labels arrivent tard', text: 'On suit donc aussi l\'<i>accuracy</i>, la part de réponses justes, sur les paiements dont le label est arrivé. Calcul idéalisé, sans bruit, avec les réglages du dépôt : labels en retard de 500 paiements, fenêtre de 500. La frontière change au paiement 6500 et la vraie accuracy tombe d\'un coup de 1 à 0,76. La mesure ne commence à baisser qu\'au paiement 7000, quand les premiers labels d\'après arrivent, et n\'atteint 0,76 qu\'à 7500. Mille paiements passent avant de voir toute la chute.',
      show: ['time'], chart: { time: [{ curve: [[6000, 1], [6500, 1], [6500, 0.76], [8000, 0.76]], dash: true, color: 'red' }, { curve: [[6000, 1], [7000, 1], [7500, 0.76], [8000, 0.76]], color: 'blue' },
        say(6520, 0.71, 'vraie accuracy', 'red', 'start'), say(7120, 1.03, 'accuracy mesurée', 'blue', 'start'), { arrow: [[6500, 0.9], [7000, 0.9]], color: 'ink' }, say(6750, 0.93, 'retard : 500', 'ink')] },
      metrics: { Accuracy: ['vue à 7500', 'bad'] } },
    { name: 'Trop d\'alertes tue l\'alerte', text: 'Chaque test statistique a un seuil, <i>alpha</i> : la part de fausses alarmes acceptée quand rien n\'a changé. Surveille 50 <i>features</i> (les colonnes d\'entrée) toutes les heures avec alpha = 0,05 : 50 × 24 × 0,05 = <b>60 fausses alertes par jour</b>. Plus personne ne les lit. Correction de Bonferroni : diviser alpha par le nombre de tests, 0,05 / 50 = 0,001, soit 1,2 par jour. On exige en plus un écart assez grand, pas seulement un test « significatif », et deux fenêtres de suite en dérive.',
      show: ['alarms'], chart: { alarms: [{ bar: [0.8, 60], color: 'red', label: '60', width: 0.8 }, say(0.8, -6, 'alpha 0,05'), { bar: [2.2, 1.2], color: 'green', label: '1,2', width: 0.8 }, say(2.2, -6, 'alpha 0,05 / 50')] },
      metrics: { PSI: '–', 'Entrées': '–', Accuracy: '–' } },
    { name: 'Quelle dérive, quelle action', text: 'Trois dérives, trois réponses. <i>Covariate drift</i> avec une accuracy stable : on surveille, et on réentraîne sur des données récentes si le trafic part vers des zones peu vues à l\'entraînement. <i>Prior drift</i> : la part de fraudes change (elle double pendant une attaque) sans que la fraude change d\'allure ; on recalibre les scores ou on déplace le seuil. <i>Concept drift</i> : il faut d\'abord de nouveaux labels ; réentraîner sur les anciens réapprend l\'ancienne règle.',
      show: ['table'], cells: { table: { '0,*': 'on', '3,*': 'hot' } } },
  ],
}
}
