// The scene of the lesson. The account and its balances are an invented example.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const ALL = ['ca', 'n1', 'n2', 'cb', 'wall'], LINKED = ['ca', 'n1', 'n2', 'cb']
window.SCENE = {
  nodes: {
    ca: { at: [-2, 6], color: 'blue', label: 'Client à Paris', size: 0.8 },
    n1: { at: [0.35, 3.65], kind: 'cylinder', color: 'yellow', label: 'Copie de Paris' },
    wall: { at: [2, 2], dims: [0.12, 1.8, 0.8], color: 'red', label: 'Réseau coupé' },
    n2: { at: [3.65, 0.35], kind: 'cylinder', color: 'yellow', label: 'Copie de Tokyo' },
    cb: { at: [6, -2], color: 'blue', label: 'Client à Tokyo', size: 0.8 },
  },
  links: [['ca', 'n1', 'both'], ['n1', 'n2', 'both'], ['cb', 'n2', 'both']],
  metrics: ['Solde à Paris', 'Solde à Tokyo', 'Réponse donnée à Tokyo'],
  legend: { 'écriture': '#b26a00', lecture: '#1d5fbf', 'réponse périmée': '#c4242a', refus: '#4a4a4a', 'réplication': '#2e7d32' },
  steps: [
    { name: 'Le lien entre les copies casse', text: "Un compte est stocké en deux copies, Paris et Tokyo, qui se transmettent chaque écriture. Le lien entre elles vient de tomber. Les deux machines tournent toujours : c'est une <b>partition réseau</b>.",
      show: ALL, cut: ['n1>n2'], badge: { n1: '100 €', n2: '100 €' },
      metrics: { 'Solde à Paris': '100 €', 'Solde à Tokyo': '100 €', 'Réponse donnée à Tokyo': '–' } },
    { name: 'Un retrait à Paris', text: "Un client retire 50 € à Paris. La copie de Paris note le nouveau solde, mais ne peut pas prévenir Tokyo. Les deux copies ne disent plus la même chose.",
      show: ALL, cut: ['n1>n2'], state: { n1: 'on' }, badge: { n1: '50 €', n2: '100 €' },
      flow: [{ path: ['ca', 'n1'], kind: 'écriture' }],
      metrics: { 'Solde à Paris': '50 €' } },
    { name: 'Une lecture à Tokyo', text: "Un client demande le solde à Tokyo. Cette copie a 100 € en mémoire, et aucun moyen de savoir si c'est encore vrai : elle n'entend plus Paris. Il ne lui reste que deux choix.",
      show: ALL, cut: ['n1>n2'], state: { n2: 'on' }, badge: { n1: '50 €', n2: '100 € ?' },
      flow: [{ path: ['cb', 'n2'], kind: 'lecture' }] },
    { name: 'Choix 1 : répondre quand même', text: "Tokyo répond 100 €. Le système reste <b>disponible</b> : toute requête reçoit une réponse. Mais la réponse est fausse : il a renoncé à la <b>cohérence</b>. On dit qu'il est AP.",
      show: ALL, cut: ['n1>n2'], state: { n2: 'hot' }, badge: { n1: '50 €', n2: '100 €' },
      flow: [{ path: ['n2', 'cb'], kind: 'réponse périmée' }],
      metrics: { 'Réponse donnée à Tokyo': ['100 € (périmé)', 'bad'] } },
    { name: 'Choix 2 : refuser de répondre', text: "Tokyo répond par une erreur tant qu'elle n'a pas retrouvé Paris. Personne ne lit jamais de solde faux : le système reste <b>cohérent</b>. Mais il a renoncé à la <b>disponibilité</b>. On dit qu'il est CP.",
      show: ALL, cut: ['n1>n2'], state: { n2: 'off' }, badge: { n1: '50 €', n2: 'erreur' },
      flow: [{ path: ['n2', 'cb'], kind: 'refus' }],
      metrics: { 'Réponse donnée à Tokyo': ['erreur', 'bad'] } },
    { name: 'Le lien revient', text: "Paris transmet le retrait, Tokyo passe à 50 € et répond juste. Sans coupure, on a la cohérence <b>et</b> la disponibilité : le choix ne se pose que pendant une partition.",
      show: LINKED, state: { n1: 'ok', n2: 'ok' }, badge: { n1: '50 €', n2: '50 €' },
      flow: [{ path: ['n1', 'n2'], kind: 'réplication' }, { path: ['n2', 'cb'], kind: 'lecture' }],
      metrics: { 'Solde à Tokyo': '50 €', 'Réponse donnée à Tokyo': ['50 €', 'good'] } },
  ],
}
}
