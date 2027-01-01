// The scene of the lesson. The figures (a bucket of 5 tokens, 1 token per second, a client at 50 requests per second) are an invented example.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const TOKENS = ['t1', 't2', 't3', 't4', 't5']
const spent = (n) => Object.fromEntries(TOKENS.slice(5 - n).map((id) => [id, 'off'])) // tokens leave from the right
window.SCENE = {
  nodes: {
    client: { at: [0, 4], color: 'white', label: 'Client' },
    limiter: { at: [3, 1], color: 'green', label: 'Rate limiter' },
    api: { at: [6, -2], color: 'blue', label: 'API' },
    t1: { at: [4.1, 4.9], kind: 'cell', size: 0.6, color: 'yellow' },
    t2: { at: [4.8, 4.2], kind: 'cell', size: 0.6, color: 'yellow' },
    t3: { at: [5.5, 3.5], kind: 'cell', size: 0.6, color: 'yellow', label: 'Seau de ce client : 5 jetons au plus' },
    t4: { at: [6.2, 2.8], kind: 'cell', size: 0.6, color: 'yellow' },
    t5: { at: [6.9, 2.1], kind: 'cell', size: 0.6, color: 'yellow' },
  },
  links: [['client', 'api'], ['client', 'limiter'], ['limiter', 'api']],
  metrics: ['Jetons dans le seau', 'Requêtes transmises', 'Requêtes refusées'],
  legend: { 'requête': '#1d5fbf', 'requête refusée': '#c4242a' },
  steps: [
    { name: 'Un client qui boucle', text: "Un script mal écrit rappelle l'API en boucle : 50 requêtes par seconde pour un seul client. L'API les traite toutes, sature, et ralentit pour <b>tous les autres</b> clients.",
      show: ['client', 'api'], state: { api: 'hot' }, badge: { client: '50 /s', api: 'saturée' },
      flow: [{ path: ['client', 'api'], kind: 'requête' }],
      metrics: { 'Jetons dans le seau': '–', 'Requêtes transmises': ['toutes', 'bad'], 'Requêtes refusées': '0' } },
    { name: 'Un seau de jetons par client', text: "On place un <i>rate limiter</i> devant l'API. Il tient pour chaque client un <b>seau</b> (<i>token bucket</i>) qui contient au plus 5 jetons. Celui de ce client est plein.",
      cut: ['client>api'],
      metrics: { 'Jetons dans le seau': '5', 'Requêtes transmises': '0' } },
    { name: 'Une requête coûte un jeton', text: "Une requête arrive. Le limiter retire un jeton du seau et la laisse passer vers l'API. Il reste 4 jetons.",
      cut: ['client>api'], state: spent(1),
      flow: [{ path: ['client', 'limiter', 'api'], kind: 'requête' }],
      metrics: { 'Jetons dans le seau': '4', 'Requêtes transmises': '1' } },
    { name: 'Une rafale passe', text: "Quatre requêtes arrivent d'un coup. Il y a quatre jetons : elles passent toutes, sans attendre. La taille du seau, c'est la <b>rafale</b> que tu tolères.",
      cut: ['client>api'], state: spent(5),
      flow: [{ path: ['client', 'limiter', 'api'], kind: 'requête' }],
      metrics: { 'Jetons dans le seau': '0', 'Requêtes transmises': '5' } },
    { name: 'Seau vide : refus', text: "Sixième requête : plus de jeton. Le limiter la refuse tout de suite avec le code HTTP <b>429</b> (<i>Too Many Requests</i>). Elle n'atteint jamais l'API.",
      cut: ['client>api'], state: { ...spent(5), limiter: 'hot' }, badge: { limiter: '429' },
      flow: [{ path: ['client', 'limiter'], kind: 'requête refusée' }],
      metrics: { 'Requêtes refusées': ['1', 'bad'] } },
    { name: 'Le seau se remplit tout seul', text: "Le limiter remet <b>1 jeton par seconde</b>, jamais au-delà de 5. Deux secondes plus tard il y en a 2. Ce rythme de recharge, c'est le débit moyen que tu autorises.",
      cut: ['client>api'], state: { ...spent(3), t1: 'ok', t2: 'ok' },
      metrics: { 'Jetons dans le seau': '2' } },
    { name: 'Le client qui boucle, limité', text: "Le script envoie toujours 50 requêtes par seconde. Chaque jeton est pris dès qu'il tombe : 1 requête passe chaque seconde, 49 reçoivent un 429. L'API ne voit plus qu'un client normal.",
      cut: ['client>api'], state: { ...spent(5), api: 'ok' }, badge: { client: '50 /s', api: '1 /s' },
      flow: [{ path: ['client', 'limiter', 'api'], kind: 'requête' }, { path: ['client', 'limiter'], kind: 'requête refusée' }],
      metrics: { 'Jetons dans le seau': '0', 'Requêtes transmises': ['1 /s', 'good'], 'Requêtes refusées': '49 /s' } },
  ],
}
}
