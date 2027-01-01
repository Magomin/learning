// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// A diamond for a phone: the leader on top, a follower on each side, the application under them. The bases carry their name on their top
// and no label, so that a link reaches a base without running behind a label, and no link comes down on a badge.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const base = (c, r, color, text) => ({ at: P(c, r), kind: 'database', size: 1.1, color, text })
window.SCENE = {
  nodes: {
    users: { at: P(0.9, 7.6), kind: 'crowd', label: 'Utilisateurs' },
    app: { at: P(3.2, 7.6), kind: 'server', size: 0.8, color: 'blue', label: 'Application' },
    solo: base(3.2, 1.2, 'yellow', 'Base unique'),
    leader: base(3.2, 1.2, 'yellow', 'Leader'),
    f1: base(1.6, 4.4, 'green', 'Follower 1'),
    f2: base(4.8, 4.4, 'green', 'Follower 2'),
  },
  links: [['users', 'app'], ['app', 'solo', 'both'], ['app', 'leader', 'both'], ['leader', 'f1'], ['leader', 'f2'], ['app', 'f1', 'both'], ['app', 'f2', 'both'], ['f1', 'f2']],
  metrics: ['Charge du leader', 'Copies des données', 'Retard de réplication'],
  legend: { lecture: '#1d5fbf', 'écriture': '#b26a00', 'réplication': '#2e7d32' },
  steps: [
    { name: 'Une seule base', text: "10 000 requêtes par seconde, dont 9 000 lectures, arrivent sur <b>une seule machine</b>. Elle est à 100 %, et si son disque meurt, la seule copie des données meurt avec.",
      show: ['users', 'app', 'solo'], state: { solo: 'hot' }, badge: { solo: '100 %' },
      flow: [{ path: ['users', 'app', 'solo'], kind: 'lecture' }, { path: ['app', 'solo'], kind: 'écriture' }],
      metrics: { 'Charge du leader': ['100 %', 'bad'], 'Copies des données': ['1', 'bad'], 'Retard de réplication': '–' } },
    { name: 'Deux followers copient le leader', text: "La base devient le <b>leader</b>. Chaque écriture qu'il accepte, il l'envoie à deux <b>followers</b>, qui la rejouent dans le même ordre. Il y a maintenant trois copies des données.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['app>f1', 'app>f2', 'f1>f2'], state: { leader: 'hot' }, badge: { leader: '100 %' },
      flow: [{ path: ['users', 'app', 'leader'], kind: 'lecture' }, { path: ['leader', 'f1'], kind: 'réplication' }, { path: ['leader', 'f2'], kind: 'réplication' }],
      metrics: { 'Copies des données': ['3', 'good'] } },
    { name: 'Les lectures vont aux followers', text: "L'application envoie les 9 000 lectures aux followers et garde le leader pour les 1 000 écritures. Une seule machine accepte les écritures : c'est ce qui garde les copies dans le même ordre.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['f1>f2'], badge: { leader: 'écritures', f1: 'lectures', f2: 'lectures' },
      flow: [{ path: ['app', 'leader'], kind: 'écriture' }, { path: ['users', 'app', 'f1'], kind: 'lecture' }, { path: ['app', 'f2'], kind: 'lecture' }],
      metrics: { 'Charge du leader': ['10 %', 'good'] } },
    { name: 'Le retard de réplication', text: "Par défaut le leader répond « écrit » <b>sans attendre</b> ses followers (réplication asynchrone). Le prix passe à 24 € : le follower 2 ne l'apprend que 200 ms plus tard. C'est le <i>replication lag</i>.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['f1>f2'], state: { f2: 'hot' }, badge: { leader: '24 €', f1: '24 €', f2: '19 €' },
      flow: [{ path: ['app', 'leader'], kind: 'écriture' }, { path: ['leader', 'f1'], kind: 'réplication' }, { path: ['leader', 'f2'], kind: 'réplication' }],
      metrics: { 'Retard de réplication': ['200 ms', 'bad'] } },
    { name: 'Tu relis, tu vois l\'ancien prix', text: "Tu viens d'enregistrer 24 €. La page se recharge, et ta lecture tombe sur le follower 2 pendant ces 200 ms : il te répond 19 €, comme si ton écriture avait disparu.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['f1>f2'], state: { f2: 'hot' }, badge: { leader: '24 €', f1: '24 €', f2: '19 €' },
      flow: [{ path: ['users', 'app', 'f2'], kind: 'lecture' }] },
    { name: 'Relire sur le leader', text: "Remède : juste après une écriture, l'application envoie les lectures <b>du même utilisateur</b> au leader, qui a forcément sa donnée (<i>read-your-writes</i>). Les autres continuent de lire les followers.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['f1>f2'], state: { leader: 'ok' }, badge: { leader: '24 €', f1: '24 €', f2: '19 €' },
      flow: [{ path: ['users', 'app', 'leader'], kind: 'lecture' }] },
    { name: 'Le leader tombe', text: "Un follower est promu leader (<i>failover</i>) et les écritures repartent vers lui. Ce que l'ancien leader avait confirmé sans l'avoir encore envoyé est perdu : c'est le prix de l'asynchrone.",
      show: ['users', 'app', 'leader', 'f1', 'f2'], cut: ['app>leader', 'leader>f1', 'leader>f2'], state: { leader: 'off', f1: 'on' }, badge: { f1: 'nouveau leader' },
      flow: [{ path: ['users', 'app', 'f1'], kind: 'écriture' }, { path: ['f1', 'f2'], kind: 'réplication' }, { path: ['app', 'f2'], kind: 'lecture' }],
      metrics: { 'Copies des données': '2', 'Retard de réplication': '–' } },
  ],
}
}
