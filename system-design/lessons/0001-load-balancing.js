// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// P(column, row): a place on screen, columns to the right and rows downwards. Four columns for a phone: the users, the balancers, the servers, the base.
// The servers carry their letter on their top and no label, so that no link runs behind a label.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const server = (r, text) => ({ at: P(3.3, r), kind: 'server', size: 0.7, color: 'blue', text })
const N = { users: '200 000' }
window.SCENE = {
  nodes: {
    users: { at: P(0, 6.4), kind: 'crowd', label: 'Utilisateurs' },
    lb: { at: P(1.8, 6.4), kind: 'switch', color: 'green', label: 'Balancer', size: 0.8 },
    lb2: { at: P(0, 3.2), kind: 'switch', color: 'green', size: 0.8 },
    a: server(0, 'A'), b: server(3.2, 'B'), c: server(6.4, 'C'),
    db: { at: P(4.7, 3.2), kind: 'database', size: 0.8, color: 'yellow', label: 'Base' },
  },
  links: [['users', 'lb'], ['users', 'b'], ['users', 'lb2'], ['lb', 'a'], ['lb', 'b'], ['lb', 'c'], ['lb2', 'a'], ['lb2', 'b'], ['lb2', 'c'], ['b', 'db', 'both']],
  metrics: ['Requêtes par seconde', 'Latence p95', 'Erreurs'],
  legend: { 'requête': '#1d5fbf', 'requête perdue': '#c4242a' },
  steps: [
    { name: 'Un seul serveur', text: 'Toutes les requêtes arrivent sur le <b>serveur B</b>. Il est à 100 % : il répond lentement et en laisse tomber une partie.',
      show: ['users', 'b', 'db'], state: { b: 'hot' }, badge: { ...N, b: '100 %' },
      flow: [{ path: ['users', 'b'], kind: 'requête perdue' }],
      metrics: { 'Requêtes par seconde': '6 000', 'Latence p95': ['1,8 s', 'bad'], Erreurs: ['12 %', 'bad'] } },
    { name: 'Deux serveurs de plus', text: 'On ajoute A et C. Rien ne change : les utilisateurs ne connaissent que l\'adresse de B, donc A et C ne reçoivent rien.',
      show: ['users', 'a', 'b', 'c', 'db'], state: { b: 'hot' }, badge: { ...N, a: '0 %', b: '100 %', c: '0 %' },
      flow: [{ path: ['users', 'b'], kind: 'requête perdue' }] },
    { name: 'Le load balancer', text: 'Une seule porte d\'entrée. Le <b>load balancer</b> reçoit chaque requête et la donne à un serveur, chacun son tour (<i>round robin</i>).',
      show: ['users', 'lb', 'a', 'b', 'c', 'db'], cut: ['users>b'], state: { lb: 'on' }, badge: { ...N, a: '33 %', b: '34 %', c: '33 %' },
      flow: [{ path: ['users', 'lb', 'a'], kind: 'requête' }, { path: ['users', 'lb', 'b'], kind: 'requête' }, { path: ['users', 'lb', 'c'], kind: 'requête' }],
      metrics: { 'Latence p95': ['120 ms', 'good'], Erreurs: ['0 %', 'good'] } },
    { name: 'Un serveur tombe', text: 'C ne répond plus aux vérifications (<i>health checks</i>) du balancer, qui arrête de lui envoyer du trafic. Les utilisateurs ne voient rien.',
      show: ['users', 'lb', 'a', 'b', 'c', 'db'], cut: ['users>b', 'lb>c'], state: { c: 'off' }, badge: { ...N, a: '50 %', b: '50 %' },
      flow: [{ path: ['users', 'lb', 'a'], kind: 'requête' }, { path: ['users', 'lb', 'b'], kind: 'requête' }],
      metrics: { 'Latence p95': ['140 ms', 'good'] } },
    { name: 'Et si le balancer tombe ?', text: 'Le balancer est devenu le seul point par où tout passe. On en garde donc un second en attente, qui prend le relais quand le premier ne répond plus.',
      cut: ['users>b', 'users>lb', 'lb>a', 'lb>b', 'lb>c'], state: { lb: 'off', lb2: 'on' }, badge: { lb2: 'balancer de secours', a: '33 %', b: '34 %', c: '33 %' },
      flow: [{ path: ['users', 'lb2', 'a'], kind: 'requête' }, { path: ['users', 'lb2', 'b'], kind: 'requête' }, { path: ['users', 'lb2', 'c'], kind: 'requête' }],
      metrics: { 'Latence p95': ['120 ms', 'good'] } },
  ],
}
}
