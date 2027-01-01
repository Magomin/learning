// The scene of the lesson: one RS-485 pair, four BACnet MS/TP masters (one of them powered later) and one slave.
// The token, Poll For Master, Max_Info_Frames, Max_Master and the address ranges follow public manufacturers' MS/TP guides;
// the devices and their MAC addresses are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The pair runs along the top row, then down to a second row: three devices across fit a phone.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
window.SCENE = {
  nodes: {
    n0: { at: P(-3.4, 0), kind: 'controller', color: 'blue', size: 0.9, label: 'Automate 0' },
    n1: { at: P(0, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Régulateur 1' },
    n2: { at: P(3.4, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Régulateur 2' },
    n3: { at: P(0, 8.5), kind: 'controller', color: 'green', size: 0.9, label: 'Régulateur 3' },
    sl: { at: P(-3.4, 8.5), kind: 'sensor', color: 'grey', label: 'Sonde esclave' },
  },
  links: [['n0', 'n1', 'both'], ['n1', 'n2', 'both'], ['n2', 'n3', 'both'], ['n3', 'sl', 'both']],
  metrics: ['Jeton chez', 'Dans l\'anneau', 'Sur le bus'],
  legend: { jeton: '#b7791f', 'demande': '#1d5fbf', 'réponse': '#2e7d32', 'signaux mélangés': '#c4242a' },
  steps: [
    { name: 'Plusieurs veulent parler', text: "En Modbus, un seul maître interroge. En BACnet, chaque régulateur peut avoir une question à poser : un Who-Is, la lecture d'une valeur chez un voisin. Sur une paire RS-485 (deux fils torsadés que tous les appareils partagent, comme en Modbus), deux appareils qui émettent en même temps brouillent tout.",
      state: { n0: 'hot', n2: 'hot', n3: 'off' }, badge: { n1: 'illisible', n3: 'hors tension' },
      flow: [{ path: ['n0', 'n1'], kind: 'signaux mélangés' }, { path: ['n2', 'n1'], kind: 'signaux mélangés' }],
      metrics: { 'Jeton chez': '–', 'Dans l\'anneau': '–', 'Sur le bus': ['collision', 'bad'] } },
    { name: 'Un jeton', text: "<b>MS/TP</b> (<i>Master-Slave / Token-Passing</i>) règle le tour de parole avec un <b>jeton</b> (<i>token</i>) : un droit d'émettre qui n'existe qu'en un exemplaire. Seul l'appareil qui le détient peut commencer un échange. Les autres écoutent.",
      state: { n0: 'on', n3: 'off' }, badge: { n0: 'jeton', n3: 'hors tension' },
      metrics: { 'Jeton chez': "l'automate 0", 'Dans l\'anneau': '0, 1, 2', 'Sur le bus': 'silence' } },
    { name: 'Le détenteur pose sa question', text: "L'automate a le jeton : il demande une valeur au régulateur 2, qui lui répond. Toute la paire entend l'échange, mais personne d'autre n'émet.",
      state: { n0: 'on', n2: 'ok', n3: 'off' }, badge: { n0: 'jeton', n3: 'hors tension' },
      flow: [{ path: ['n0', 'n1', 'n2'], kind: 'demande' }, { path: ['n2', 'n1', 'n0'], kind: 'réponse' }],
      metrics: { 'Sur le bus': 'demande, réponse' } },
    { name: 'Passer le jeton', text: "Son échange fini, l'automate est obligé de donner le jeton à son successeur : le maître d'adresse suivante, ici le MAC 1 (l'adresse d'un appareil sur le bus s'appelle son adresse <b>MAC</b>). Puis 1 le passera à 2, et 2 le rendra à 0. C'est un anneau d'adresses, pas de positions sur le câble.",
      state: { n1: 'on', n3: 'off' }, badge: { n1: 'jeton', n3: 'hors tension' },
      flow: [{ path: ['n0', 'n1'], kind: 'jeton' }],
      metrics: { 'Jeton chez': 'MAC 1', 'Sur le bus': 'passage du jeton' } },
    { name: "L'esclave n'a jamais le jeton", text: "Un appareil <b>esclave</b> ne fait pas partie de l'anneau. Il ne parle que pour répondre à un maître qui l'interroge, comme en Modbus. Il ne peut donc pas lancer un Who-Is de lui-même.",
      state: { n1: 'on', sl: 'ok', n3: 'off' }, badge: { n1: 'jeton', sl: 'répond seulement', n3: 'hors tension' },
      flow: [{ path: ['n1', 'n2', 'n3', 'sl'], kind: 'demande' }, { path: ['sl', 'n3', 'n2', 'n1'], kind: 'réponse' }],
      metrics: { 'Sur le bus': 'demande, réponse' } },
    { name: 'Combien de trames par tour', text: "Un détenteur ne garde pas le jeton à volonté. Sa propriété <b>Max_Info_Frames</b> fixe combien de <b>trames</b> (<i>frames</i> : les messages, tels qu'ils passent sur le câble) il peut émettre avant de le passer. Un régulateur ordinaire se contente de 1 ; un automate ou un routeur qui interroge tout le monde en reçoit davantage.",
      state: { n2: 'on', n3: 'off' }, badge: { n0: '20 trames', n2: 'jeton · 1 trame', n3: 'hors tension' },
      flow: [{ path: ['n1', 'n2'], kind: 'jeton' }],
      metrics: { 'Jeton chez': 'MAC 2', 'Sur le bus': 'passage du jeton' } },
    { name: 'Un nouveau maître', text: "On met le régulateur 3 sous tension. Personne ne lui passe le jeton, car il n'est le successeur de personne ; mais chaque maître envoie régulièrement un <b>Poll For Master</b> pour chercher un successeur plus proche. Le 3 répond, et le 2 lui passera désormais le jeton.",
      state: { n2: 'on', n3: 'ok' }, badge: { n2: 'Poll For Master', n3: 'présent' },
      flow: [{ path: ['n2', 'n3'], kind: 'demande' }, { path: ['n3', 'n2'], kind: 'réponse' }],
      metrics: { 'Dans l\'anneau': ['0, 1, 2, 3', 'good'], 'Sur le bus': 'Poll For Master' } },
    { name: 'Max_Master', text: "Le 3 cherche à son tour un successeur, adresse après adresse, jusqu'à la valeur de <b>Max_Master</b>, 127 par défaut. Ces appels sans réponse prennent du temps de bus. Des adresses qui se suivent à partir de 0 et un Max_Master réglé sur la plus haute adresse utilisée les suppriment.",
      state: { n3: 'on', n0: 'ok' }, badge: { n3: 'Max_Master 127 → 3', n0: 'successeur' },
      flow: [{ path: ['n3', 'n2', 'n1', 'n0'], kind: 'jeton' }],
      metrics: { 'Jeton chez': 'MAC 3', 'Sur le bus': 'passage du jeton' } },
  ],
}
}
