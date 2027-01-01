// The scene of the lesson: one feature, purchases_30d (purchases over the last 30 days), and its two readers.
// Steps 1 to 3 are the repo's own table: one user, weekly rows (day 7: 4, day 14: 3, day 21: 1, day 28: 0), a label on day 16.
// The TTL of 10 days is the repo demo's. Invented here: the requests on days 30 and 45 (ages 30 − 28 = 2 and 45 − 28 = 17),
// the purchases on days 100, 118 and 125 read on day 130 (window of the repo's code, day > 130 − 30: days 101 to 130, 2 purchases;
// with day >= 130 − 30: days 100 to 130, 3 purchases), and the five logged requests (1 differs of 5 = 20 %, mean gap 1 / 5 = 0.2).
// The defaults 365 and −1 and the 1 % alert threshold are the repo's.
// The history is drawn as what it is, values along time on a plot; the stores, the model and the server as their models.
// Blue is the moment of the question, green a row read rightly, red a wrong read.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const ROWS = [[7, 4], [14, 3], [21, 1], [28, 0]]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
// the weekly rows; pick: { day: colour } for the rows a step points at
const rows = (pick = {}) => ROWS.flatMap(([d, v]) => [{ dot: [d, v], color: pick[d] || 'grey', r: pick[d] ? 7 : 4.5 }, say(d - 1, v + 0.3, String(v), pick[d] || 'grey', 'end')])
const moment = (day, label) => [{ seg: [[day, 0], [day, 5]], dash: true, color: 'blue' }, say(day + 0.7, 4.7, label, 'blue')]
const BUYS = [100, 118, 125]
const buys = (red) => BUYS.map((d) => ({ dot: [d, 1], color: d === 100 && red ? 'red' : d === 100 ? 'grey' : 'green' }))
const FLOW = ['reg', 'off', 'on', 'train', 'serve']
window.SCENE = {
  nodes: {
    hist: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [0, 48], y: [0, 5], ticks: { x: [7, 14, 21, 28], y: [1, 2, 3, 4] }, axes: { x: 'jour', y: 'achats sur 30 j' } },
    win: { at: [0, 0], kind: 'chart', w: 9, h: 5.5, x: [96, 134], y: [0, 3], ticks: { x: [100, 118, 125, 130] }, axes: { x: 'jour' }, label: 'les achats d\'un client, lus au jour 130' },
    two: { at: P(0, -1.3), kind: 'matrix', cw: 104, rows: [['', 'training', 'serving'], ['fenêtre 30 j', '2', '3'], ['jamais acheté', '365', '−1']], label: 'La même feature, deux codes' },
    log: { at: P(0, -0.6), kind: 'matrix', cw: 88, rows: [['requête', 'training', 'serving'], ['1', '2', '3'], ['2', '0', '0'], ['3', '4', '4'], ['4', '1', '1'], ['5', '3', '3']], label: 'Features loggées' },
    reg: { at: P(-2, -3.4), kind: 'matrix', cw: 118, rows: [['fenêtre : 30 j'], ['défaut : 365']], label: 'Une définition' },
    off: { at: P(0, -3.6), kind: 'database', color: 'grey' },
    train: { at: P(2, -3.6), kind: 'neuron', color: 'grey' },
    on: { at: P(0, -0.6), kind: 'database', color: 'grey', label: 'Online store' },
    serve: { at: P(2, -0.6), kind: 'server', label: 'Serving' },
  },
  links: [['reg', 'off'], ['off', 'train'], ['off', 'on'], ['on', 'serve']],
  metrics: ['Qui lit', 'Ligne lue', 'Valeur'],
  steps: [
    { name: 'Un label, un historique', text: 'On veut prédire si un client va arrêter d\'acheter. Une <i>feature</i> (une mesure donnée au modèle) : <b>purchases_30d</b>, ses achats des 30 derniers jours, recalculée chaque semaine. Le <i>label</i> (la réponse connue) est daté du <b>jour 16</b> : a-t-il acheté dans les 30 jours suivants, du 17 au 46 ? Pour l\'entraînement il faut coller une ligne de l\'historique à ce label. Laquelle ?',
      show: ['hist'], chart: { hist: [{ area: [[17, 0], [46, 0], [46, 5], [17, 5]], color: 'blue' }, say(31.5, 3.6, 'ce que le label demande :', 'blue', 'middle'), say(31.5, 3.1, 'jours 17 à 46', 'blue', 'middle'), ...rows(), ...moment(16, 'label : jour 16')] },
      metrics: { 'Qui lit': 'training', 'Ligne lue': '?', Valeur: '?' } },
    { name: 'Le join naïf lit le futur', text: 'Un <i>join</i> colle deux tables par une clé. Le join naïf ne regarde que le client, pas la date : il prend la ligne la plus récente, celle du <b>jour 28</b>, qui vaut 0. Or ce 0 compte les jours d\'après le label : le client a déjà cessé d\'acheter. La feature contient la réponse. Le modèle aura une belle note à l\'entraînement, et en production, où le futur n\'existe pas, il tombera.',
      show: ['hist'], chart: { hist: [{ area: [[16, 0], [48, 0], [48, 5], [16, 5]], color: 'red' }, ...rows({ 28: 'red' }), ...moment(16, 'label : jour 16'), say(29.5, 1.1, 'lue : 12 jours trop tard', 'red')] },
      metrics: { 'Ligne lue': ['jour 28', 'bad'], Valeur: ['0', 'bad'] } },
    { name: 'Le join point-in-time', text: 'La règle juste, pour chaque label : 1) garder les lignes du même client datées <b>au plus tard</b> du jour du label (ici 7 et 14 ; 21 et 28 sont du futur) ; 2) prendre la plus récente : <b>jour 14, valeur 3</b>. C\'est ce que le modèle aurait vraiment su le jour 16. On l\'appelle <i>point-in-time join</i> : un join « à la date de ».',
      show: ['hist'], chart: { hist: [{ area: [[16, 0], [48, 0], [48, 5], [16, 5]], color: 'grey' }, say(33, 3.3, 'futur : interdit', 'grey', 'middle'), ...rows({ 14: 'green' }), ...moment(16, 'label : jour 16'), say(12.6, 4.1, 'lue', 'green', 'end')] },
      metrics: { 'Ligne lue': ['jour 14', 'good'], Valeur: ['3', 'good'] } },
    { name: 'Le serving lit la dernière valeur', text: 'Le second lecteur est le <i>serving</i> : le modèle en service, qui répond à une requête <b>maintenant</b>. Jour 30 : rien n\'est du futur, la bonne ligne est la dernière, jour 28, valeur 0. Pour répondre en quelques millisecondes on ne fouille pas l\'historique : un <i>online store</i> garde une seule ligne par client, la plus récente.',
      show: ['hist'], chart: { hist: [...rows({ 28: 'green' }), ...moment(30, 'requête : jour 30'), say(29.3, 1, 'online store : 0', 'green')] },
      metrics: { 'Qui lit': 'serving', 'Ligne lue': ['jour 28', 'good'], Valeur: '0' } },
    { name: 'TTL : trop vieux, donc absent', text: 'Exemple inventé : le calcul hebdomadaire tombe en panne après le jour 28. Au jour 45, la dernière ligne a 45 − 28 = <b>17 jours</b>. Le <i>TTL</i> (<i>time to live</i>, l\'âge maximal d\'une valeur) est de 10 jours : 17 &gt; 10, la valeur compte comme absente et le lecteur prend la valeur par défaut écrite dans la définition. Le join de l\'entraînement applique le même test : jour du label − jour de la ligne.',
      show: ['hist'], chart: { hist: [...rows({ 28: 'red' }), ...moment(45, ''), say(44.3, 4.7, 'requête : jour 45', 'blue', 'end'), { seg: [[28, 1.2], [45, 1.2]], color: 'red' }, say(36.5, 1.75, '17 j > TTL 10', 'red', 'middle')] },
      metrics: { 'Ligne lue': ['périmée', 'bad'], Valeur: 'défaut' } },
    { name: 'Deux codes, deux fenêtres', text: 'Autre panne : une seconde équipe a réécrit le calcul pour le serving. Un client a acheté les jours 100, 118 et 125 ; on lit au jour 130. Le code de l\'entraînement garde les jours <b>101 à 130</b>, 30 jours : <b>2 achats</b>. Celui du serving a un ≥ à la place d\'un &gt; et garde aussi le jour 100, 31 jours : <b>3 achats</b>. Même nom, deux valeurs : c\'est le <i>training-serving skew</i>.',
      show: ['win'], chart: { win: [{ area: [[100.5, 0], [130.5, 0], [130.5, 2.1], [100.5, 2.1]], color: 'green' }, { area: [[99.5, 0], [100.5, 0], [100.5, 2.1], [99.5, 2.1]], color: 'red' }, { seg: [[130, 0], [130, 2.6]], dash: true, color: 'blue' }, say(129.5, 2.75, 'lecture : jour 130', 'blue', 'end'),
        ...buys(true), say(115.5, 1.75, 'training : 101 à 130 → 2', 'green', 'middle'), say(99.3, 2.4, 'serving : + jour 100 → 3', 'red')] },
      metrics: { 'Qui lit': 'les deux', 'Ligne lue': '–', Valeur: ['2 ou 3', 'bad'] } },
    { name: 'Deux codes, deux défauts', text: 'Même désaccord sur une autre feature, le nombre de jours depuis le dernier achat. Pour un client qui n\'a jamais acheté, l\'entraînement a écrit <b>365</b> ; le code du serving renvoie <b>−1</b>. Le modèle a appris « 365 = inconnu » et reçoit un −1 qu\'il n\'a jamais vu : il le lit comme un achat tout récent. Rare (les nouveaux clients seulement), mais l\'écart est énorme.',
      show: ['two'], cells: { two: { '1,1': 'ok', '1,2': 'hot', '2,1': 'ok', '2,2': 'hot' } },
      metrics: { Valeur: ['365 ou −1', 'bad'] } },
    { name: 'Une définition, deux stores', text: 'Le remède est le <i>feature store</i>. La feature est définie <b>une seule fois</b> (calcul, fenêtre, défaut, TTL) dans un registre. Ce code remplit l\'<i>offline store</i>, tout l\'historique daté, que l\'entraînement lit par le join point-in-time. Un job, la <i>materialization</i>, recopie la dernière valeur de chaque client dans l\'online store, que lit le serving. Plus de second code à garder d\'accord.',
      show: FLOW, cells: { reg: { '*,0': 'on' } }, state: { off: 'on', on: 'on' }, badge: { off: 'Offline store', train: 'Training' }, flow: [['reg', 'off', 'train'], ['off', 'on', 'serve']],
      metrics: { 'Qui lit': 'les deux', 'Ligne lue': 'la même', Valeur: ['la même', 'good'] } },
    { name: 'Vérifier : logger et comparer', text: 'Pour savoir si les deux lecteurs sont d\'accord, on enregistre les features vues par le serving et on recalcule, par le chemin de l\'entraînement, la valeur du même client à la même date. Ici 5 requêtes inventées : 1 diffère, soit 1 / 5 = <b>20 %</b>, écart moyen (1 + 0 + 0 + 0 + 0) / 5 = <b>0,2</b>. Le code du dépôt alerte au-delà de 1 % de valeurs différentes.',
      show: ['log'], cells: { log: { '1,1': 'hot', '1,2': 'hot', '2,*': 'ok', '3,*': 'ok', '4,*': 'ok', '5,*': 'ok', '0,*': 'on' } },
      metrics: { 'Qui lit': 'skew check', 'Ligne lue': '5 requêtes', Valeur: ['20 % diffèrent', 'bad'] } },
  ],
}
}
