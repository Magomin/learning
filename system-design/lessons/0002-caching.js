// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// The cache is drawn as what it is, a table of key → value with one line; its content changes with the steps.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const KEY = 'produit 42', EMPTY = [['–', '–']]
window.SCENE = {
  nodes: {
    users: { at: P(-0.4, 4.3), kind: 'crowd', label: 'Utilisateurs' },
    app: { at: P(1.6, 4.3), kind: 'server', size: 0.8, color: 'blue', label: 'Application' },
    cache: { at: P(4.1, 4.64), kind: 'matrix', cw: 92, rows: [[KEY, '19 €']], label: 'Cache' },
    db: { at: P(4.2, 1.4), kind: 'database', size: 0.8, color: 'yellow', label: 'Base' },
  },
  links: [['users', 'app'], ['app', 'cache', 'both'], ['app', 'db', 'both']],
  metrics: ['Lectures en base', 'Latence moyenne', 'Taux de hit'],
  legend: { lecture: '#1d5fbf', miss: '#c4242a', 'écriture': '#b26a00' },
  steps: [
    { name: 'Tout passe par la base', text: "Chaque page produit relit le même prix dans la <b>base de données</b> : 5 000 lectures par seconde, 200 ms chacune. La base est à 100 %, alors que le prix ne change presque jamais.",
      show: ['users', 'app', 'db'], state: { db: 'hot' }, badge: { db: '100 %' },
      flow: [{ path: ['users', 'app', 'db'], kind: 'lecture' }],
      metrics: { 'Lectures en base': ['5 000 /s', 'bad'], 'Latence moyenne': ['200 ms', 'bad'], 'Taux de hit': '–' } },
    { name: 'Un cache, encore vide', text: "On ajoute un <b>cache</b> : une mémoire rapide qui range des paires clé → valeur. L'application y cherche d'abord. Pour l'instant il ne contient rien : c'est un <i>cache miss</i>.",
      state: { db: 'hot' }, rows: { cache: EMPTY }, cells: { cache: { '0,*': 'hot' } }, badge: { cache: 'miss : rien' },
      flow: [{ path: ['users', 'app', 'cache'], kind: 'miss' }] },
    { name: 'Miss : lire la base, puis ranger', text: "Après un miss, l'application lit la base comme avant, puis <b>range la réponse dans le cache</b>. Ce trajet coûte trois allers-retours au lieu d'un : cache, base, cache.",
      cells: { cache: { '0,*': 'on' } }, badge: { cache: 'rangé', db: '19 €' },
      flow: [{ path: ['app', 'db'], kind: 'lecture' }, { path: ['app', 'cache'], kind: 'écriture' }] },
    { name: 'Hit : la base ne voit rien', text: "La lecture suivante du produit 42 trouve sa valeur dans le cache : c'est un <i>cache hit</i>. Réponse en 1 ms, et la base n'a pas été dérangée.",
      cells: { cache: { '0,*': 'ok' } }, badge: { cache: 'hit : 1 ms' },
      flow: [{ path: ['users', 'app', 'cache'], kind: 'lecture' }] },
    { name: '9 lectures sur 10 en cache', text: "Une fois le cache rempli, 90 % des lectures sont des hits. La base n'en reçoit plus que 500 par seconde, et la latence moyenne tombe à 0,9 × 1 ms + 0,1 × 200 ms ≈ 21 ms.",
      cells: { cache: { '0,*': 'ok' } }, badge: { cache: '90 %', db: '10 %' },
      flow: [{ path: ['users', 'app', 'cache'], kind: 'lecture' }, { path: ['app', 'db'], kind: 'lecture' }],
      metrics: { 'Lectures en base': ['500 /s', 'good'], 'Latence moyenne': ['21 ms', 'good'], 'Taux de hit': '90 %' } },
    { name: 'Le prix change en base', text: "Le prix passe à 24 € dans la base. Le cache n'en sait rien : il continue de servir 19 €. La donnée est <b>périmée</b> (<i>stale</i>), et c'est elle que 90 % des clients voient.",
      cells: { cache: { '0,*': 'hot' } }, badge: { cache: 'périmé', db: '24 €' },
      flow: [{ path: ['app', 'db'], kind: 'écriture' }, { path: ['users', 'app', 'cache'], kind: 'lecture' }] },
    { name: 'Invalider à chaque écriture', text: "Premier remède : quand l'application écrit dans la base, elle <b>efface la clé</b> du cache. La prochaine lecture sera un miss, qui ira chercher 24 € dans la base.",
      rows: { cache: EMPTY }, cells: { cache: { '0,*': 'on' } }, badge: { cache: 'clé effacée', db: '24 €' },
      flow: [{ path: ['app', 'db'], kind: 'écriture' }, { path: ['app', 'cache'], kind: 'écriture' }] },
    { name: 'Un TTL en filet de sécurité', text: "Second remède : chaque clé reçoit une durée de vie (<i>TTL</i>), ici 60 s, après laquelle le cache l'oublie. Si une invalidation se perd, la donnée périmée ne vit pas plus de 60 s.",
      rows: { cache: [[KEY, '24 €']] }, cells: { cache: { '0,*': 'ok' } }, badge: { cache: 'TTL : 60 s', db: '24 €' },
      flow: [{ path: ['users', 'app', 'cache'], kind: 'lecture' }] },
  ],
}
}
