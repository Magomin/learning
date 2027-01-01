// The scene of the lesson: one churn model followed from the request to production, as in the repo's lesson.
// The repo's figures, recomputed here from its code/main.py prices (0.40 $ per million batch predictions, 0.25 $ per million lookups,
// a one-hour batch job, 0.50 $ per replica-hour, 200 QPS per replica, 2 replicas at least, 4 ms lookup, 35 ms online):
//   churn, 2,000,000 clients, 300,000 requests a day, peak 40 QPS, 24 h staleness: batch 24 / 23 = 1.04 runs, 0.83 + 0.075 = 0.91 $; online 2 × 0.50 × 24 = 24 $.
//   feed, 5,000,000 users, 2,000,000 requests a day, peak 120 QPS, 2 h staleness: batch 24 runs, 48 + 0.50 = 48.50 $; online 24 $.
// An invented example: the 100 clients of the baseline steps (20 leave; the rule flags 20 and is right on 10; the model flags 25 and is right on 15).
// F1 = 2 TP / (2 TP + FP + FN): rule 20 / 40 = 0.50, model 30 / 45 = 0.667, lift 0.167. The minimum lift 0.02 is the default of the repo's code.
// Each thing is its model (database, neuron, server, person, crowd), the design doc a table, the scores and the costs bars on a chart.
// Blue is batch, yellow online, green the model under test, red what goes wrong.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const BATCH = 'batch', ONLINE = 'online', LOOP = 'boucle', NEW = 'modèle testé'
const base = (rule) => [{ bar: [0.7, 0], label: '0', width: 0.8 }, say(0.7, -0.07, 'majorité'), { bar: [2, 0.5], label: rule, width: 0.8 }, say(2, -0.07, 'règle')]
const CHURN = [{ bar: [0.85, 0.91], color: 'blue', label: '0,91 $', width: 0.75 }, { bar: [1.75, 24], color: 'yellow', label: '24 $', width: 0.75 }, say(1.3, -5, 'churn · 24 h')]
const KEY = [say(0.2, 44, 'bleu : batch', 'blue', 'start'), say(0.2, 39, 'jaune : online', 'yellow', 'start')]
window.SCENE = {
  nodes: {
    data: { at: P(-2.1, -0.7), kind: 'database', label: 'Données' },
    model: { at: P(-0.7, -0.7), kind: 'neuron', color: 'green', label: 'Modèle' },
    scores: { at: P(0.7, -0.7), kind: 'database', color: 'blue', label: 'Scores' },
    team: { at: P(2.1, -0.7), kind: 'person', size: 1.8, label: 'Équipe' },
    doc: { at: P(0, -3.9), kind: 'matrix', cw: 170, rows: [['Prédit', 'départ sous 30 j'], ['Décision', 'offre au top 5 %'], ['Quand', 'chaque nuit'], ['Mesure', 'churn contre témoin']], label: 'Design doc' },
    f1: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 4], y: [0, 0.85], ticks: { y: [0.5] }, axes: { y: 'F1' } },
    cost: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 5], y: [0, 60], ticks: { y: [24, 48] }, axes: { y: '$ par jour' } },
    srv1: { at: P(-0.9, -0.7), kind: 'server', color: 'yellow', label: 'Réplique 1' },
    srv2: { at: P(0.6, -0.7), kind: 'server', color: 'yellow', label: 'Réplique 2' },
    users: { at: P(-1.9, -1.5), kind: 'crowd', label: 'Utilisateurs' },
    old: { at: P(0.1, -2.7), kind: 'server', label: 'Ancien' },
    fresh: { at: P(1.7, -0.7), kind: 'server', color: 'green', label: 'Nouveau' },
    clients: { at: P(0.7, -4.5), kind: 'crowd', label: 'Clients' },
  },
  links: [['data', 'model'], ['model', 'scores'], ['scores', 'team'], ['team', 'srv2', 'both'], ['users', 'old'], ['users', 'fresh'], ['team', 'clients'], ['clients', 'data']],
  metrics: ['Lift', 'Batch par jour', 'Online par jour'],
  legend: { [BATCH]: '#1d5fbf', [ONLINE]: '#b7791f', [NEW]: '#2e7d32', [LOOP]: '#c4242a' },
  steps: [
    { name: 'Un bon score, zéro usage', text: 'Une entreprise d\'abonnements demande « un modèle de <i>churn</i> » (le départ des clients). Le modèle obtient un <i>AUC</i> de 0,91, une très bonne note de classement. Trois mois plus tard personne ne s\'en sert : les scores sortent une fois par semaine alors que l\'équipe appelle des clients chaque jour, et personne n\'a dit quelle action un score déclenche. L\'échec date d\'avant l\'entraînement : c\'est un défaut de conception.',
      show: ['data', 'model', 'team'], state: { team: 'hot' }, badge: { model: 'AUC 0,91', team: 'ne s\'en sert pas' }, flow: [['data', 'model']],
      metrics: { Lift: '–', 'Batch par jour': '–', 'Online par jour': '–' } },
    { name: 'Une prédiction, une décision', text: 'Avant tout code, quatre réponses sur une page, le <i>design doc</i> : ce que le modèle prédit, quelle décision s\'en sert, quand, et comment tu sauras que la décision s\'est améliorée. « Prédire le churn » ne fixe rien. « Prédire si ce client part sous 30 jours, pour que le job de cette nuit choisisse les 5 % à qui envoyer une offre » fixe tout. Si personne n\'agit sur la prédiction, il ne faut pas de modèle.',
      show: ['doc', 'data', 'model', 'team'], cells: { doc: { '1,*': 'on' } }, state: { team: 'ok' }, badge: { team: 'envoie l\'offre' } },
    { name: 'D\'abord une règle', text: 'Un score seul ne veut rien dire : il lui faut un adversaire, la <i>baseline</i>. Exemple inventé : 100 clients, 20 partent. Baseline triviale, « personne ne part » : 80 % de réponses justes, mais aucun départ trouvé. On note donc avec le <i>F1</i> = 2 × TP / (2 × TP + FP + FN), où TP compte les départs signalés à raison, FP les fausses alertes, FN les départs manqués : TP = 0, F1 = <b>0</b>. Baseline de métier, la règle « inactif depuis 14 jours » : 20 clients signalés, 10 partent vraiment. F1 = 20 / (20 + 10 + 10) = <b>0,50</b>.',
      show: ['f1'], chart: { f1: base('0,50') } },
    { name: 'Le modèle contre la règle', text: 'Le modèle signale 25 clients, 15 partent : TP = 15, FP = 10, FN = 5. F1 = 30 / (30 + 10 + 5) = <b>0,667</b>. Le <i>lift</i> est l\'écart avec la <b>meilleure</b> baseline, pas la plus faible : 0,667 − 0,50 = <b>+0,167</b>. Le lift minimal se fixe avant de regarder (ici 0,02, le réglage par défaut du code du dépôt). En dessous, c\'est la règle qu\'on déploie : elle coûte moins cher à faire tourner et à expliquer.',
      show: ['f1'], chart: { f1: [...base(), { bar: [3.3, 0.667], color: 'green', label: '0,667', width: 0.8 }, say(3.3, -0.07, 'modèle'), { seg: [[0, 0.52], [4, 0.52]], dash: true, color: 'ink' }, say(0.1, 0.57, 'à battre : 0,52', 'ink', 'start')] },
      metrics: { Lift: ['+0,167', 'good'] } },
    { name: 'Servir en batch', text: 'Comment les scores arrivent-ils à l\'équipe ? En <i>batch</i>, un job planifié note <b>tous</b> les clients et range les scores dans une table ; l\'application ne fait qu\'y lire (4 ms). Chiffres du dépôt : 2 000 000 de clients, des scores vieux de 24 h au plus, un job d\'une heure. Il faut relancer toutes les 24 − 1 = 23 h, soit 24 / 23 = 1,04 run par jour. À 0,40 $ le million de prédictions : 2 × 1,04 × 0,40 = 0,83 $, plus 300 000 lectures à 0,25 $ le million, 0,075 $. Total : <b>0,91 $ par jour</b>.',
      show: ['data', 'model', 'scores', 'team'], state: { scores: 'on' }, badge: { model: 'job de nuit', scores: '2 M de scores', team: 'lit en 4 ms' },
      flow: [{ path: ['data', 'model', 'scores'], kind: BATCH }, { path: ['scores', 'team'], kind: BATCH }],
      metrics: { 'Batch par jour': '0,91 $' } },
    { name: 'Servir en online', text: 'En <i>online</i>, l\'application envoie les données au modèle au moment de la demande et attend la réponse (35 ms). Le score est toujours frais, mais tu paies des serveurs allumés jour et nuit, taillés pour la seconde la plus chargée. Ici le pic est de 40 requêtes par seconde et une <i>réplique</i> (une copie du service) en tient 200 : une suffirait, on en garde 2 pour survivre à une panne. 2 × 0,50 $ de l\'heure × 24 h = <b>24 $ par jour</b>, vingt-six fois le batch.',
      show: ['srv1', 'srv2', 'team'], state: { srv2: 'on' }, badge: { srv1: 'en secours', srv2: 'répond en 35 ms', team: 'demande' },
      flow: [{ path: ['team', 'srv2', 'team'], kind: ONLINE }],
      metrics: { 'Online par jour': ['24 $', 'bad'] } },
    { name: 'La fraîcheur renverse le choix', text: 'Autre cas du dépôt : un fil d\'actualité, 5 000 000 d\'utilisateurs, des scores vieux de 2 h au plus. Batch : un run toutes les 2 − 1 = 1 h, donc 24 par jour : 5 × 24 × 0,40 = 48 $, plus 0,50 $ de lectures, <b>48,50 $</b>. Online : pic de 120 requêtes par seconde, toujours 2 répliques, <b>24 $</b>. Le batch paie le nombre d\'entités × le nombre de runs ; le online paie le pic. Et si la limite de fraîcheur est plus courte que le job (3 minutes pour un paiement), le batch est impossible à tout prix.',
      show: ['cost'], chart: { cost: [...KEY, ...CHURN, { bar: [3.25, 48.5], color: 'blue', label: '48,50 $', width: 0.75 }, { bar: [4.15, 24], color: 'yellow', label: '24 $', width: 0.75 }, say(3.7, -5, 'fil · 2 h')] },
      metrics: { 'Batch par jour': ['48,50 $', 'bad'], 'Online par jour': ['24 $', 'good'] } },
    { name: 'Sortir par étapes', text: 'Un nouveau modèle n\'arrive pas d\'un coup. <i>Shadow</i> : il reçoit une copie du trafic, on enregistre ses réponses, personne ne s\'en sert. <i>Canary</i> : il décide pour de vrai sur 1 à 5 % du trafic, et on élargit par paliers tant qu\'aucun garde-fou ne casse. <i>A/B test</i> : un tirage au sort des utilisateurs mesure l\'effet sur le chiffre qui compte pour l\'entreprise. À chaque étape l\'ancien modèle reste déployé : revenir en arrière (<i>rollback</i>) est un réglage de quelques minutes.',
      show: ['users', 'old', 'fresh'], state: { fresh: 'on' }, badge: { old: '95 % du trafic', fresh: 'canary : 5 %' },
      flow: [['users', 'old'], { path: ['users', 'fresh'], kind: NEW }],
      metrics: { Lift: '–', 'Batch par jour': '–', 'Online par jour': '–' } },
    { name: 'Le modèle change ses données', text: 'Les offres marchent : des clients à risque restent. Le mois suivant, dans les données, ces clients ont l\'air fidèles, et le modèle réentraîné apprend que leurs signaux n\'annoncent pas un départ. C\'est une <i>feedback loop</i> : les décisions du modèle fabriquent les données de sa prochaine version. Le remède : garder des données qu\'il n\'a pas touchées, un petit groupe témoin tiré au sort qui ne reçoit jamais l\'offre, et noter avec chaque exemple le score et la décision prise.',
      show: ['data', 'model', 'scores', 'team', 'clients'], state: { data: 'hot' }, badge: { team: 'envoie l\'offre', clients: 'restent', data: 'départs cachés' },
      flow: [{ path: ['model', 'scores', 'team', 'clients', 'data', 'model'], kind: LOOP }] },
  ],
}
}
