// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// Left to right: the service that produces, the six places of the queue, the workers. A place that holds a waiting message is tinted (state on; hot when the queue overflows);
// the head of the queue is the place next to the workers. The workers carry their number on their top; only the middle one has a label, so that no link runs behind one.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const SLOTS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] // q6 is the head, next to the workers
const waiting = (n, state = 'on') => Object.fromEntries(SLOTS.slice(6 - n).map((id) => [id, state]))
const queue = (...more) => ['prod', ...SLOTS, 'c1', ...more]
const worker = (r, text, label) => ({ at: P(4.5, r), kind: 'server', size: 0.8, color: 'green', text, label })
window.SCENE = {
  nodes: {
    prod: { at: P(0, 3.2), kind: 'server', size: 0.8, color: 'blue', label: 'Commandes' },
    ...Object.fromEntries(SLOTS.map((id, i) => [id, { at: P(1.17 + 0.43 * i, 3.45), kind: 'token', size: 0.7, color: 'white', text: '', label: i === 2 ? 'Queue' : '' }])),
    c1: worker(3.2, '1', 'E-mail'), c2: worker(0, '2'), c3: worker(6.9, '3'),
  },
  links: [['prod', 'c1'], ['prod', 'q1'], ['q6', 'c1'], ['q6', 'c2'], ['q6', 'c3']],
  metrics: ['Produit', 'Consommé', 'Messages en attente'],
  legend: { message: '#1d5fbf', 'message perdu': '#c4242a', 'message relivré': '#b26a00' },
  steps: [
    { name: 'Appel direct', text: "À chaque commande, le service commandes appelle le service e-mail et <b>attend sa réponse</b>. En pointe il arrive 60 commandes par seconde, et l'e-mail n'en traite que 20 : les 40 autres échouent ou font attendre le client.",
      show: ['prod', 'c1'], state: { c1: 'hot' }, badge: { c1: '20 /s au mieux' },
      flow: [{ path: ['prod', 'c1'], kind: 'message perdu' }],
      metrics: { Produit: '60 /s', 'Consommé': ['20 /s', 'bad'], 'Messages en attente': '–' } },
    { name: 'Une queue entre les deux', text: "Le service commandes dépose un <b>message</b> dans une <i>queue</i> et répond tout de suite au client. Le worker e-mail prend les messages un par un, à son rythme. Aucun des deux n'attend plus l'autre.",
      show: queue(), cut: ['prod>c1'], state: waiting(2),
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { 'Messages en attente': 'monte' } },
    { name: 'La pointe dure une minute', text: "Il entre 60 messages par seconde et il en sort 20 : la queue grossit de 40 par seconde. Après 60 s, 2 400 messages attendent. Aucun n'est perdu, ils sont seulement en retard.",
      show: queue(), cut: ['prod>c1'], state: waiting(6),
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { 'Messages en attente': '2 400' } },
    { name: 'La pointe retombe', text: "Les commandes reviennent à 5 par seconde. Le worker en traite toujours 20 : la queue se vide de 15 par seconde, soit 2 400 / 15 = 160 s. La queue a servi de <b>tampon</b> : elle a étalé la pointe dans le temps.",
      show: queue(), cut: ['prod>c1'], state: { ...waiting(2), c1: 'ok' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { Produit: '5 /s', 'Consommé': '20 /s', 'Messages en attente': ['0 après 160 s', 'good'] } },
    { name: 'Et si la pointe ne retombe pas ?', text: "À 60 messages par seconde en continu, la queue grossit sans fin, jusqu'à sa limite de mémoire ou de disque. Une queue <b>déplace</b> le travail dans le temps, elle n'ajoute aucune capacité.",
      show: queue(), cut: ['prod>c1'], state: waiting(6, 'hot'),
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { Produit: '60 /s', 'Messages en attente': ['pleine', 'bad'] } },
    { name: 'Trois workers sur la même queue', text: "On branche deux workers de plus. La queue donne chaque message à <b>un seul</b> d'entre eux, chacun son tour : 3 × 20 = 60 par seconde. Il sort autant qu'il entre, la queue cesse de grossir.",
      show: queue('c2', 'c3'), cut: ['prod>c1'], state: { ...waiting(3), c1: 'ok', c2: 'ok', c3: 'ok' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }, { path: ['q6', 'c2'], kind: 'message' }, { path: ['q6', 'c3'], kind: 'message' }],
      metrics: { 'Consommé': ['60 /s', 'good'], 'Messages en attente': ['stable', 'good'] } },
    { name: 'Un worker plante en plein message', text: "Le worker 2 meurt avant d'avoir confirmé son message (<i>ack</i>). Sans confirmation, la queue le garde et le redonne à un autre worker. Rien n'est perdu, mais un message peut donc être traité deux fois.",
      show: queue('c2', 'c3'), cut: ['prod>c1', 'q6>c2'], state: { ...waiting(4), c2: 'off' }, badge: { c2: 'pas d\'ack' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message relivré' }, { path: ['q6', 'c3'], kind: 'message' }],
      metrics: { 'Consommé': ['40 /s', 'bad'], 'Messages en attente': 'remonte' } },
  ],
}
}
