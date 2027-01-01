// The scene of the lesson. The figures are an invented example: they show which way each number moves.
// Everything sits along the x axis: the producer, six slots of the queue with the waiting messages lying on them, then the workers.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const slot = (i) => 2.6 + 0.9 * i
const SLOTS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'], MSG = ['m6', 'm5', 'm4', 'm3', 'm2', 'm1'] // m6 is the head, next to the workers
const queue = (waiting, ...more) => ['prod', ...SLOTS, ...MSG.slice(0, waiting), 'c1', ...more]
window.SCENE = {
  nodes: {
    prod: { at: [-0.8, 0], color: 'blue', label: 'Service commandes' },
    ...Object.fromEntries(SLOTS.map((id, i) => [id, { at: [slot(i), 0], dims: [0.9, 1, 0.12], color: 'grey', label: i === 2 ? 'Queue' : '' }])),
    ...Object.fromEntries(MSG.map((id, i) => [id, { at: [slot(5 - i), 0, 0.12], kind: 'cell', size: 0.7, color: 'blue' }])),
    c1: { at: [10.2, 0], color: 'green', label: 'Worker e-mail 1' },
    c2: { at: [10.2, -3.4], color: 'green', label: 'Worker e-mail 2' },
    c3: { at: [10.2, 3.4], color: 'green', label: 'Worker e-mail 3' },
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
      show: queue(2), cut: ['prod>c1'],
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { 'Messages en attente': 'monte' } },
    { name: 'La pointe dure une minute', text: "Il entre 60 messages par seconde et il en sort 20 : la queue grossit de 40 par seconde. Après 60 s, 2 400 messages attendent. Aucun n'est perdu, ils sont seulement en retard.",
      show: queue(6), cut: ['prod>c1'],
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { 'Messages en attente': '2 400' } },
    { name: 'La pointe retombe', text: "Les commandes reviennent à 5 par seconde. Le worker en traite toujours 20 : la queue se vide de 15 par seconde, soit 2 400 / 15 = 160 s. La queue a servi de <b>tampon</b> : elle a étalé la pointe dans le temps.",
      show: queue(2), cut: ['prod>c1'], state: { c1: 'ok' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { Produit: '5 /s', 'Consommé': '20 /s', 'Messages en attente': ['0 après 160 s', 'good'] } },
    { name: 'Et si la pointe ne retombe pas ?', text: "À 60 messages par seconde en continu, la queue grossit sans fin, jusqu'à sa limite de mémoire ou de disque. Une queue <b>déplace</b> le travail dans le temps, elle n'ajoute aucune capacité.",
      show: queue(6), cut: ['prod>c1'], state: Object.fromEntries(MSG.map((id) => [id, 'hot'])),
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }],
      metrics: { Produit: '60 /s', 'Messages en attente': ['pleine', 'bad'] } },
    { name: 'Trois workers sur la même queue', text: "On branche deux workers de plus. La queue donne chaque message à <b>un seul</b> d'entre eux, chacun son tour : 3 × 20 = 60 par seconde. Il sort autant qu'il entre, la queue cesse de grossir.",
      show: queue(3, 'c2', 'c3'), cut: ['prod>c1'], state: { c1: 'ok', c2: 'ok', c3: 'ok' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message' }, { path: ['q6', 'c2'], kind: 'message' }, { path: ['q6', 'c3'], kind: 'message' }],
      metrics: { 'Consommé': ['60 /s', 'good'], 'Messages en attente': ['stable', 'good'] } },
    { name: 'Un worker plante en plein message', text: "Le worker 2 meurt avant d'avoir confirmé son message (<i>ack</i>). Sans confirmation, la queue le garde et le redonne à un autre worker. Rien n'est perdu, mais un message peut donc être traité deux fois.",
      show: queue(4, 'c2', 'c3'), cut: ['prod>c1'], state: { c2: 'off' }, badge: { c2: 'pas d\'ack' },
      flow: [{ path: ['prod', 'q1'], kind: 'message' }, { path: ['q6', 'c1'], kind: 'message relivré' }, { path: ['q6', 'c3'], kind: 'message' }],
      metrics: { 'Consommé': ['40 /s', 'bad'], 'Messages en attente': 'remonte' } },
  ],
}
}
