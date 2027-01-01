// The scene of the lesson. The account and its balances are an invented example.
// One row for a phone: a client, the copy of Paris, the network between the copies (a cloud, red while it is cut), the copy of Tokyo, a client.
// The copies carry their city on their top; their badge is the balance they hold.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const ALL = ['ca', 'n1', 'n2', 'cb', 'net'], LINKED = ['ca', 'n1', 'n2', 'cb']
const NET = { net: 'hot' }
window.SCENE = {
  nodes: {
    ca: { at: P(0, 3), kind: 'person', size: 0.9, color: 'blue', label: 'Client' },
    n1: { at: P(1.55, 3), kind: 'database', size: 0.8, color: 'yellow', text: 'Paris' },
    net: { at: P(2.6, 3), kind: 'cloud', label: 'Réseau coupé' },
    n2: { at: P(3.65, 3), kind: 'database', size: 0.8, color: 'yellow', text: 'Tokyo' },
    cb: { at: P(5.2, 3), kind: 'person', size: 0.9, color: 'blue', label: 'Client' },
  },
  links: [['ca', 'n1', 'both'], ['n1', 'n2', 'both'], ['cb', 'n2', 'both']],
  metrics: ['Solde Paris', 'Solde Tokyo', 'Réponse Tokyo'],
  legend: { 'écriture': '#b26a00', lecture: '#1d5fbf', 'réponse périmée': '#c4242a', refus: '#4a4a4a', 'réplication': '#2e7d32' },
  steps: [
    { name: 'Le lien entre les copies casse', text: "Un compte est stocké en deux copies, Paris et Tokyo, qui se transmettent chaque écriture. Le lien entre elles vient de tomber. Les deux machines tournent toujours : c'est une <b>partition réseau</b>.",
      show: ALL, cut: ['n1>n2'], state: NET, badge: { n1: '100 €', n2: '100 €' },
      metrics: { 'Solde Paris': '100 €', 'Solde Tokyo': '100 €', 'Réponse Tokyo': '–' } },
    { name: 'Un retrait à Paris', text: "Un client retire 50 € à Paris. La copie de Paris note le nouveau solde, mais ne peut pas prévenir Tokyo. Les deux copies ne disent plus la même chose.",
      show: ALL, cut: ['n1>n2'], state: { ...NET, n1: 'on' }, badge: { n1: '50 €', n2: '100 €' },
      flow: [{ path: ['ca', 'n1'], kind: 'écriture' }],
      metrics: { 'Solde Paris': '50 €' } },
    { name: 'Une lecture à Tokyo', text: "Un client demande le solde à Tokyo. Cette copie a 100 € en mémoire, et aucun moyen de savoir si c'est encore vrai : elle n'entend plus Paris. Il ne lui reste que deux choix.",
      show: ALL, cut: ['n1>n2'], state: { ...NET, n2: 'on' }, badge: { n1: '50 €', n2: '100 € ?' },
      flow: [{ path: ['cb', 'n2'], kind: 'lecture' }] },
    { name: 'Choix 1 : répondre quand même', text: "Tokyo répond 100 €. Le système reste <b>disponible</b> : toute requête reçoit une réponse. Mais la réponse est fausse : il a renoncé à la <b>cohérence</b>. On dit qu'il est AP.",
      show: ALL, cut: ['n1>n2'], state: { ...NET, n2: 'hot' }, badge: { n1: '50 €', n2: '100 €' },
      flow: [{ path: ['n2', 'cb'], kind: 'réponse périmée' }],
      metrics: { 'Réponse Tokyo': ['100 €, périmé', 'bad'] } },
    { name: 'Choix 2 : refuser de répondre', text: "Tokyo répond par une erreur tant qu'elle n'a pas retrouvé Paris. Personne ne lit jamais de solde faux : le système reste <b>cohérent</b>. Mais il a renoncé à la <b>disponibilité</b>. On dit qu'il est CP.",
      show: ALL, cut: ['n1>n2'], state: { ...NET, n2: 'off' }, badge: { n1: '50 €', n2: 'erreur' },
      flow: [{ path: ['n2', 'cb'], kind: 'refus' }],
      metrics: { 'Réponse Tokyo': ['erreur', 'bad'] } },
    { name: 'Le lien revient', text: "Paris transmet le retrait, Tokyo passe à 50 € et répond juste. Sans coupure, on a la cohérence <b>et</b> la disponibilité : le choix ne se pose que pendant une partition.",
      show: LINKED, state: { n1: 'ok', n2: 'ok' }, badge: { n1: '50 €', n2: '50 €' },
      flow: [{ path: ['n1', 'n2'], kind: 'réplication' }, { path: ['n2', 'cb'], kind: 'lecture' }],
      metrics: { 'Solde Tokyo': '50 €', 'Réponse Tokyo': ['50 €', 'good'] } },
  ],
}
}
