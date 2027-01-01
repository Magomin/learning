// The scene of the lesson. The figures (a bucket of 5 tokens, 1 token per second, a client at 50 requests per second) are an invented example.
// The bucket is a tank above the rate limiter, its five tokens stacked inside it (t1 at the bottom; a spent token is faded, a refilled one green).
// A request that is counted is a chip on the line: blue between the limiter and the API when it passes, red before the limiter when it is refused.
// P(column, row, height): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r, z = 0) => [c + r, r - c, z]
const TOKENS = ['t1', 't2', 't3', 't4', 't5'], PASSED = ['p1', 'p2', 'p3', 'p4']
const ALL = ['client', 'limiter', 'api', 'bucket', ...TOKENS]
const spent = (n) => Object.fromEntries(TOKENS.slice(5 - n).map((id) => [id, 'off'])) // tokens leave from the top
window.SCENE = {
  nodes: {
    client: { at: P(0, 7), kind: 'laptop', label: 'Client' },
    limiter: { at: P(2.2, 7), kind: 'server', size: 0.8, color: 'green', label: 'Rate limiter' },
    api: { at: P(4.4, 7), kind: 'server', size: 0.8, color: 'blue', label: 'API' },
    bucket: { at: P(2.2, 2.3), kind: 'tank', size: 1.5, color: 'white', label: 'Seau du client' },
    ...Object.fromEntries(TOKENS.map((id, i) => [id, { at: P(2.2, 2.55, i * 0.43), kind: 'token', size: 0.55, color: 'yellow', text: '' }])),
    ...Object.fromEntries(PASSED.map((id, i) => [id, { at: P(2.74 + 0.33 * i, 7.2), kind: 'token', size: 0.5, color: 'blue', text: '' }])),
    refused: { at: P(1.25, 7.2), kind: 'token', size: 0.5, color: 'red', text: '' },
  },
  links: [['client', 'api'], ['client', 'limiter'], ['limiter', 'api']],
  metrics: ['Jetons dans le seau', 'Requêtes transmises', 'Requêtes refusées'],
  legend: { 'requête': '#1d5fbf', 'requête refusée': '#c4242a', jeton: '#e0b93f' },
  steps: [
    { name: 'Un client qui boucle', text: "Un script mal écrit rappelle l'API en boucle : 50 requêtes par seconde pour un seul client. L'API les traite toutes, sature, et ralentit pour <b>tous les autres</b> clients.",
      show: ['client', 'api'], state: { api: 'hot' }, badge: { client: '50 /s', api: 'saturée' },
      flow: [{ path: ['client', 'api'], kind: 'requête' }],
      metrics: { 'Jetons dans le seau': '–', 'Requêtes transmises': ['toutes', 'bad'], 'Requêtes refusées': '0' } },
    { name: 'Un seau de jetons par client', text: "On place un <i>rate limiter</i> devant l'API. Il tient pour chaque client un <b>seau</b> (<i>token bucket</i>) qui contient au plus 5 jetons. Celui de ce client est plein.",
      show: ALL, cut: ['client>api'], badge: { bucket: '5 jetons' },
      metrics: { 'Jetons dans le seau': '5', 'Requêtes transmises': '0' } },
    { name: 'Une requête coûte un jeton', text: "Une requête arrive. Le limiter retire un jeton du seau et la laisse passer vers l'API. Il reste 4 jetons.",
      show: [...ALL, 'p1'], cut: ['client>api'], state: spent(1), badge: { bucket: '4 jetons' },
      flow: [{ path: ['client', 'limiter', 'api'], kind: 'requête' }],
      metrics: { 'Jetons dans le seau': '4', 'Requêtes transmises': '1' } },
    { name: 'Une rafale passe', text: "Quatre requêtes arrivent d'un coup. Il y a quatre jetons : elles passent toutes, sans attendre. La taille du seau, c'est la <b>rafale</b> que tu tolères.",
      show: [...ALL, ...PASSED], cut: ['client>api'], state: spent(5), badge: { bucket: '0 jeton', api: '4 d\'un coup' },
      metrics: { 'Jetons dans le seau': '0', 'Requêtes transmises': '5' } },
    { name: 'Seau vide : refus', text: "Sixième requête : plus de jeton. Le limiter la refuse tout de suite avec le code HTTP <b>429</b> (<i>Too Many Requests</i>). Elle n'atteint jamais l'API.",
      show: [...ALL, 'refused'], cut: ['client>api'], state: { ...spent(5), limiter: 'hot' }, badge: { bucket: '0 jeton', limiter: '429' },
      flow: [{ path: ['client', 'limiter'], kind: 'requête refusée' }],
      metrics: { 'Requêtes refusées': ['1', 'bad'] } },
    { name: 'Le seau se remplit tout seul', text: "Le limiter remet <b>1 jeton par seconde</b>, jamais au-delà de 5. Deux secondes plus tard il y en a 2. Ce rythme de recharge, c'est le débit moyen que tu autorises.",
      show: ALL, cut: ['client>api'], state: { ...spent(3), t1: 'ok', t2: 'ok' }, badge: { bucket: '2 jetons' },
      metrics: { 'Jetons dans le seau': '2' } },
    { name: 'Le client qui boucle, limité', text: "Le script envoie toujours 50 requêtes par seconde. Chaque jeton est pris dès qu'il tombe : 1 requête passe chaque seconde, 49 reçoivent un 429. L'API ne voit plus qu'un client normal.",
      show: [...ALL, 'p1', 'refused'], cut: ['client>api'], state: { ...spent(5), api: 'ok', limiter: 'hot' }, badge: { client: '50 /s', limiter: '429 × 49 /s', api: '1 /s', bucket: '0 jeton' },
      flow: [{ path: ['client', 'limiter', 'api'], kind: 'requête' }, { path: ['client', 'limiter'], kind: 'requête refusée' }],
      metrics: { 'Jetons dans le seau': '0', 'Requêtes transmises': ['1 /s', 'good'], 'Requêtes refusées': '49 /s' } },
  ],
}
}
