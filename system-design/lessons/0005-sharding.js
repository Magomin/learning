// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// The three shards stand in a row above the application, the middle one higher so that their badges do not meet.
// They carry their name on their top and no label, so that the links coming from below run behind no label.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const base = (c, r, text) => ({ at: P(c, r), kind: 'database', size: 0.9, color: 'yellow', text })
window.SCENE = {
  nodes: {
    users: { at: P(0.2, 7), kind: 'crowd', label: 'Utilisateurs' },
    app: { at: P(2.4, 7), kind: 'server', size: 0.8, color: 'blue', label: 'Application' },
    solo: base(2.4, 2.2, 'Base unique'),
    s1: base(0.5, 3.5, 'Shard 1'), s2: base(2.4, 2.2, 'Shard 2'), s3: base(4.3, 3.5, 'Shard 3'),
  },
  links: [['users', 'app'], ['app', 'solo', 'both'], ['app', 's1', 'both'], ['app', 's2', 'both'], ['app', 's3', 'both']],
  metrics: ['Lignes par machine', 'Écritures du plus chargé', 'Shards lus par requête'],
  legend: { lecture: '#1d5fbf', 'écriture': '#b26a00' },
  steps: [
    { name: 'Une base trop grosse', text: "La table des utilisateurs compte 300 millions de lignes sur une seule machine. Des followers soulageraient les lectures, mais <b>chaque écriture</b> passe toujours par elle, et son disque est plein.",
      show: ['users', 'app', 'solo'], state: { solo: 'hot' }, badge: { solo: '300 M de lignes' },
      flow: [{ path: ['users', 'app', 'solo'], kind: 'écriture' }],
      metrics: { 'Lignes par machine': ['300 M', 'bad'], 'Écritures du plus chargé': ['100 %', 'bad'], 'Shards lus par requête': '–' } },
    { name: 'Couper en trois shards', text: "On découpe la table en trois morceaux, les <b>shards</b>, un par machine. Chaque ligne vit dans un seul shard. Ici on coupe par tranches d'<code>id</code> : les 100 premiers millions, les suivants, les derniers.",
      show: ['users', 'app', 's1', 's2', 's3'], badge: { s1: 'id 1 à 100 M', s2: 'id 100 à 200 M', s3: 'id 200 à 300 M' },
      metrics: { 'Lignes par machine': ['100 M', 'good'], 'Écritures du plus chargé': '–' } },
    { name: 'La shard key route la requête', text: "La colonne qui décide du shard est la <i>shard key</i>, ici <code>id</code>. Pour l'utilisateur 42, l'application sait sans chercher que la ligne est dans le shard 1 : elle ne parle qu'à lui.",
      show: ['users', 'app', 's1', 's2', 's3'], state: { s1: 'on' }, badge: { s1: 'id 42 est ici' },
      flow: [{ path: ['users', 'app', 's1'], kind: 'lecture' }],
      metrics: { 'Shards lus par requête': ['1', 'good'] } },
    { name: 'Le hot shard', text: "Les <code>id</code> sont attribués en montant : tous les nouveaux inscrits tombent dans le shard 3, et ce sont eux les plus actifs. Il reçoit 80 % des écritures pendant que les deux autres dorment.",
      show: ['users', 'app', 's1', 's2', 's3'], state: { s3: 'hot' }, badge: { s1: '10 %', s2: '10 %', s3: '80 %' },
      flow: [{ path: ['users', 'app', 's3'], kind: 'écriture' }],
      metrics: { 'Écritures du plus chargé': ['80 %', 'bad'] } },
    { name: 'Hacher la clé', text: "On route plutôt sur <code>hash(id) % 3</code>. Le hash mélange : deux <code>id</code> voisins partent le plus souvent dans des shards différents, et les nouveaux inscrits se répartissent sur les trois machines.",
      show: ['users', 'app', 's1', 's2', 's3'], state: { s1: 'ok', s2: 'ok', s3: 'ok' }, badge: { s1: '33 %', s2: '34 %', s3: '33 %' },
      flow: [{ path: ['users', 'app', 's1'], kind: 'écriture' }, { path: ['app', 's2'], kind: 'écriture' }, { path: ['app', 's3'], kind: 'écriture' }],
      metrics: { 'Écritures du plus chargé': ['34 %', 'good'] } },
    { name: 'Ce que le hash te coûte', text: "« Les utilisateurs d'<code>id</code> 1 000 à 2 000 » : avec le hash ils sont éparpillés. Même chose pour toute requête qui ne donne pas la shard key. Il faut interroger les trois shards et fusionner les réponses.",
      show: ['users', 'app', 's1', 's2', 's3'], state: { s1: 'on', s2: 'on', s3: 'on' }, badge: { s1: 'interrogé', s2: 'interrogé', s3: 'interrogé' },
      flow: [{ path: ['users', 'app', 's1'], kind: 'lecture' }, { path: ['app', 's2'], kind: 'lecture' }, { path: ['app', 's3'], kind: 'lecture' }],
      metrics: { 'Shards lus par requête': ['3', 'bad'] } },
  ],
}
}
