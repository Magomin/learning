// The scene of the lesson: what an LLM call costs, and the layers that stop paying twice for the same work.
// From the repo's lesson and its code/caching_cost.py: the bill (10 000 users × 10 requests a day, 1 000 tokens in and 500 out, GPT-4o at
//   2.50 $ and 10 $ per million tokens → 250 $ + 500 $ a day, 22 500 $ a month), 40 to 60 % of near-duplicate requests, the exact cache
//   (hash of model + messages + temperature, skipped when temperature > 0), the semantic cache (bag of words, cosine, default threshold 0.85 in its class;
//   0.92 to 0.95 advised with a real embedding model), the prices of gpt-4o-mini (0.15 $ and 0.60 $), the free tier's token bucket
//   (capacity 50 000 tokens, 500 tokens a second, wait = missing tokens ÷ refill rate), the three budget thresholds 70 / 85 / 95 % and the default budget of 1 000 $.
// Recomputed here: a call of 1 000 tokens in + 500 out = 0.0075 $ on gpt-4o and 0.00045 $ on gpt-4o-mini.
//   Cosine on words that appear once each = shared words ÷ √(words of A × words of B): 4 ÷ √(4 × 5) = 0.894; 2 ÷ √(3 × 3) = 0.667; 0 shared = 0.
// Invented for this lesson: the French requests; the mix « the cache serves 50 %, 60 % of the rest goes to the small model »
//   (per 1 000 requests: 7.50 $ → 3.75 $ → 300 × 0.00045 + 200 × 0.0075 = 1.64 $, 78 % less); the burst of three requests of 20 000 tokens
//   (50 → 30 → 10, third refused, wait 10 000 ÷ 500 = 20 s, then it passes and the bucket is at 0); the spending of 40 $ a day, then 10 $ a day once on cheap models
//   (700 $ on day 17.5, 850 $ on day 21.25, 937.50 $ on day 30; without the brake 1 200 $).
// The picture: the user, the cache and the model as a person, a database and a server; every cost as bars; every similarity as a bar against the threshold;
//   the bucket as its level over time; the budget as the curve of what is spent.
// Blue = a call that is paid, green = served or accepted for free, red = refused, wrong or over budget.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const CHART = { at: px(0, 270), kind: 'chart', w: 8, h: 5 }
const three = (values, labels, names, colors, low) => values.flatMap((v, i) => [{ bar: [i + 1, v], width: 0.6, color: colors[i], label: labels[i] }, { text: [i + 1, low], label: names[i], color: 'ink' }])
const SIMS = [0.894, 0.667, 0], SIM_LABELS = ['0,89', '0,67', '0'], TOPICS = ['horaires', 'commande', 'retour']
const threshold = (y) => [{ seg: [[0.3, y], [3.7, y]], dash: true, color: 'ink' }, { text: [3.65, y + 0.09], label: 'seuil ' + String(y).replace('.', ','), color: 'ink', anchor: 'end' }]
const PIPE = ['user', 'cache', 'llm']
window.SCENE = {
  nodes: {
    user: { at: px(-150, 90), kind: 'person', size: 2, label: 'client' },
    cache: { at: px(0, 210), kind: 'database', label: 'cache' },
    llm: { at: px(150, 330), kind: 'server', label: 'LLM' },
    bill: { ...CHART, x: [0.3, 3.7], y: [-160, 860], ticks: { y: [250, 500, 750] }, axes: { y: '$ par jour' } },
    sim: { ...CHART, x: [0.3, 3.7], y: [-0.26, 1.2], ticks: { y: [0.5, 1] }, axes: { y: 'similarité' } },
    route: { ...CHART, x: [0.3, 3.7], y: [-1.8, 9], ticks: { y: [2.5, 5, 7.5] }, axes: { y: '$ pour 1 000 requêtes' } },
    bucket: { ...CHART, x: [-3, 45], y: [0, 60], ticks: { x: [0, 20, 40], y: [10, 20, 30, 50] }, axes: { x: 'secondes', y: 'tokens restants (milliers)' } },
    budget: { ...CHART, x: [0, 32], y: [0, 1340], ticks: { x: [10, 20, 30], y: [700, 950] }, axes: { x: 'jour du mois', y: '$ dépensés' } },
  },
  links: [['user', 'cache'], ['cache', 'llm']],
  metrics: ['Ce qu\'on regarde', 'Coût', 'Verdict'],
  legend: { 'appel payé': '#1d5fbf', 'servi ou accepté sans payer': '#2e7d32', 'refusé, faux ou hors budget': '#c4242a' },
  steps: [
    { name: 'La facture d\'un chatbot', text: 'Un LLM se paie au <i>token</i>, à l\'entrée comme à la sortie. Exemple du dépôt : 10 000 clients, 10 requêtes par jour, 1 000 tokens en entrée et 500 en sortie, à 2,50 $ et 10 $ le million. Entrée : 100 millions de tokens × 2,50 = <b>250 $</b>. Sortie : 50 millions × 10 = <b>500 $</b>. Soit 750 $ par jour, <b>22 500 $ par mois</b>. Or 40 à 60 % de ces requêtes sont des quasi-doublons : tu paies plusieurs fois le même travail.',
      show: ['bill'], chart: { bill: three([250, 500, 750], ['250 $', '500 $', '750 $'], ['entrée', 'sortie', 'total'], ['blue', 'blue', 'blue'], -80) },
      metrics: { 'Ce qu\'on regarde': 'la facture', 'Coût': ['22 500 $ par mois', 'bad'], Verdict: '–' } },
    { name: 'Cache exact : la première fois, on paie', text: 'Premier étage, le <b>cache exact</b>. On calcule un <i>hash</i> de la requête (une empreinte courte : même texte, même empreinte) à partir du modèle, des messages et de la température. Empreinte inconnue : c\'est un <i>miss</i>. La requête part au LLM, on paie 0,0075 $ (1 000 tokens × 2,50 $ + 500 × 10 $, par million), et la réponse est rangée dans le cache sous cette empreinte.',
      show: PIPE, flow: [{ path: ['user', 'cache', 'llm'], kind: 'appel payé' }], state: { llm: 'on' }, badge: { user: '« Quels sont vos horaires »', cache: 'miss : on range', llm: '0,0075 $' },
      metrics: { 'Ce qu\'on regarde': 'cache exact', 'Coût': '0,0075 $', Verdict: 'miss' } },
    { name: 'La même question : servie pour 0 $', text: 'Un autre client envoie exactement le même texte : même empreinte, c\'est un <i>hit</i>. La réponse sort du cache en quelques millisecondes, le LLM n\'est pas appelé. Deux limites. Le cache exact ne sert que les appels à température 0, ceux qui rendent toujours la même réponse. Et un seul mot de plus change l\'empreinte : « Quels sont vos horaires aujourd\'hui » est un miss.',
      show: PIPE, flow: [{ path: ['user', 'cache', 'user'], kind: 'servi ou accepté sans payer' }], cut: ['cache>llm'], state: { cache: 'ok' }, badge: { user: '« Quels sont vos horaires »', cache: 'hit : 0 $' },
      metrics: { 'Coût': ['0 $', 'good'], Verdict: ['hit', 'good'] } },
    { name: 'Cache sémantique : comparer le sens', text: 'Deuxième étage : on transforme chaque requête en vecteur (un <i>embedding</i>) et on mesure sa similarité cosinus avec les requêtes déjà rangées. Au-dessus d\'un <b>seuil</b>, on sert la réponse rangée. Ici l\'embedding jouet du dépôt, qui compte les mots : similarité = mots communs ÷ √(mots de A × mots de B). « Quels sont vos horaires » contre « Quels sont vos horaires aujourd\'hui » : 4 ÷ √(4 × 5) = <b>0,89</b>. Au-dessus de 0,85 : hit.',
      show: ['sim'], chart: { sim: [{ bar: [1, SIMS[0]], width: 0.6, color: 'green', label: '0,89' }, { text: [1, -0.13], label: 'horaires', color: 'ink' }, ...threshold(0.85)] },
      metrics: { 'Ce qu\'on regarde': 'cache sémantique', 'Coût': ['0 $', 'good'], Verdict: ['hit à 0,89', 'good'] } },
    { name: 'Le seuil : trop bas, on sert faux', text: '« Annuler ma commande » contre « Suivre ma commande » : 2 mots communs ÷ √(3 × 3) = <b>0,67</b>. Sous le seuil : miss, on appelle le LLM, et c\'est heureux, car ce sont deux demandes opposées. Un seuil baissé à 0,6 servirait la mauvaise réponse. À l\'inverse, « politique de retour » et « renvoyer un article » veulent dire la même chose sans un mot commun : <b>0</b>. Un vrai modèle d\'embedding lit le sens ; le dépôt conseille alors un seuil de 0,92 à 0,95.',
      show: ['sim'], chart: { sim: [...three(SIMS, SIM_LABELS, TOPICS, ['green', 'blue', 'blue'], -0.13), ...threshold(0.85), { seg: [[1.5, 0.6], [2.5, 0.6]], dash: true, color: 'red' }, { text: [2.55, 0.56], label: 'seuil 0,6 : faux hit', color: 'red', anchor: 'start' }] },
      metrics: { 'Coût': '0,0075 $', Verdict: 'miss à 0,67' } },
    { name: 'Routage : le petit modèle d\'abord', text: 'Ce qui n\'est pas dans le cache n\'a pas toujours besoin du gros modèle. Un <i>router</i> classe la requête : « Quels sont vos horaires » part vers un petit modèle à 0,15 $ et 0,60 $ le million, soit 0,00045 $ l\'appel au lieu de 0,0075 $. Pour 1 000 requêtes (répartition inventée) : <b>7,50 $</b> sans rien ; <b>3,75 $</b> si le cache en sert la moitié ; <b>1,64 $</b> si 60 % du reste va au petit modèle (300 × 0,00045 + 200 × 0,0075). 78 % de moins.',
      show: ['route'], chart: { route: three([7.5, 3.75, 1.635], ['7,50 $', '3,75 $', '1,64 $'], ['sans rien', '+ cache', '+ routage'], ['blue', 'blue', 'blue'], -0.9) },
      metrics: { 'Ce qu\'on regarde': 'cache + routage', 'Coût': ['1,64 $ les 1 000', 'good'], Verdict: '−78 %' } },
    { name: 'Token bucket : un seau par client', text: 'Un client, ou un bug, peut vider ton budget. Le <i>token bucket</i> donne à chacun un seau : ici 50 000 tokens, rempli de 500 tokens par seconde. Trois requêtes de 20 000 tokens arrivent d\'un coup : 50 → 30 → 10 milliers. La troisième en demande 20, il en reste 10 : <b>refusée</b>. Attente = tokens manquants ÷ remplissage = 10 000 ÷ 500 = <b>20 s</b>. Le seau permet une rafale, mais impose une moyenne.',
      show: ['bucket'], chart: { bucket: [{ curve: [[-3, 50], [0, 50], [0, 10], [20, 20], [20, 0], [45, 12.5]], color: 'ink' },
        { dot: [0, 30], color: 'green', r: 5, label: '2 acceptées' }, { dot: [0, 10], color: 'red' }, { text: [1.5, 3], label: 'refusée : 10 < 20', color: 'red', anchor: 'start' }, { dot: [20, 20], color: 'green', label: 'acceptée après 20 s' }] },
      metrics: { 'Ce qu\'on regarde': 'rate limit', 'Coût': '–', Verdict: ['attendre 20 s', 'bad'] } },
    { name: 'Le disjoncteur de budget', text: 'Dernier filet : suivre la dépense du mois et couper avant le mur. Trois seuils pour un budget de 1 000 $ : à <b>70 %</b> une alerte ; à <b>85 %</b> on ne sert plus que les modèles bon marché ; à <b>95 %</b> on refuse les nouvelles requêtes, seul le cache répond. Exemple inventé : 40 $ par jour mènent à 850 $ le jour 21. Le frein ramène la dépense à 10 $ par jour : 937,50 $ le jour 30. Sans lui : 1 200 $.',
      show: ['budget'], chart: { budget: [{ seg: [[0, 700], [32, 700]], dash: true, color: 'grey' }, { text: [0.6, 600], label: '70 % : alerte', color: 'ink', anchor: 'start' }, { seg: [[0, 850], [32, 850]], dash: true, color: 'grey' }, { text: [0.6, 750], label: '85 % : petits modèles', color: 'ink', anchor: 'start' },
        { seg: [[0, 950], [32, 950]], dash: true, color: 'red' }, { text: [0.6, 1015], label: '95 % : arrêt', color: 'red', anchor: 'start' },
        { curve: [[21.25, 850], [30, 1200]], dash: true, color: 'red' }, { text: [29.5, 1260], label: 'sans frein : 1 200 $', color: 'red', anchor: 'end' },
        { curve: [[0, 0], [21.25, 850], [30, 937.5]], color: 'blue' }, { dot: [21.25, 850], color: 'blue', r: 5 }, { dot: [30, 937.5], color: 'green', r: 5 }, { text: [31.5, 560], label: 'avec frein : 937,50 $', color: 'green', anchor: 'end' }] },
      metrics: { 'Ce qu\'on regarde': 'budget du mois', 'Coût': ['937,50 $ sur 1 000', 'good'], Verdict: 'sous les 95 %' } },
  ],
}
}
