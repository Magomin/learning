// The scene of the lesson: the segments of one TCP connection between the supervision PC and a controller, one segment per step.
// The sequence numbers are an invented example (a real connection starts from a number chosen at random); the arithmetic on them is TCP's.
// P(sx, sy) places a node by its position on screen. The row of chips under the network is the segment in transit, one chip per field;
// its colour is its sender's (blue the PC, green the controller), red when it is lost.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const BASE = ['pc', 'net', 'plc']
  window.SCENE = {
    nodes: {
      pc: { at: P(-3.8, 0), kind: 'laptop', color: 'blue', label: 'PC, client' },
      net: { at: P(0, 0), kind: 'cloud', color: 'grey', label: 'Réseau IP' },
      plc: { at: P(3.8, 0), kind: 'controller', color: 'green', label: 'Automate, serveur' },
    },
    links: [['pc', 'net', 'both'], ['net', 'plc', 'both']],
    metrics: ['Connexion', 'Octets confirmés', 'Retransmissions'],
    legend: { 'du PC': '#1d5fbf', 'de l\'automate': '#2e7d32', perdu: '#c4242a' },
    steps: [
      { name: 'IP ne promet rien', text: 'Le PC envoie une consigne à l\'automate. IP fait de son mieux, sans garantie : un paquet peut se perdre en route, arriver deux fois ou dans le désordre, et personne n\'est prévenu. Le PC ne sait pas si sa consigne est arrivée.',
        state: { net: 'hot' }, badge: { pc: 'arrivé ?', net: 'paquet perdu' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }],
        metrics: { Connexion: 'aucune', 'Octets confirmés': '0', Retransmissions: '0' } },
      { name: 'SYN', text: 'TCP commence par ouvrir une connexion. Le PC envoie un segment <b>SYN</b> : « je veux te parler, et je numérote mes octets à partir de 1000 ». Ce numéro de départ est le <i>sequence number</i>.',
        seg: ['blue', 'SYN', 'seq=1000'], state: { pc: 'on' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }],
        metrics: { Connexion: 'en ouverture' } },
      { name: 'SYN + ACK', text: 'L\'automate accepte. Son segment porte deux drapeaux : <b>ACK</b> avec ack=1001, « j\'ai reçu jusqu\'à 1000, j\'attends 1001 », et son propre <b>SYN</b>, « moi je numérote à partir de 5000 ».',
        seg: ['green', 'SYN, ACK', 'seq=5000', 'ack=1001'], state: { plc: 'on' }, flow: [{ path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }] },
      { name: 'ACK', text: 'Le PC confirme à son tour le numéro de l\'automate : ack=5001. Trois segments, et chacun sait que l\'autre l\'entend et d\'où il compte : la connexion est établie. C\'est le <i>three-way handshake</i>.',
        seg: ['blue', 'ACK', 'seq=1001', 'ack=5001'], state: { pc: 'ok', plc: 'ok' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }],
        metrics: { Connexion: ['établie', 'good'] } },
      { name: 'Les données partent', text: 'Le PC envoie sa consigne : 12 octets, numérotés de 1001 à 1012. Il garde une copie du segment et démarre un minuteur.',
        seg: ['blue', 'seq=1001', '12 octets'], state: { pc: 'on' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }] },
      { name: 'L\'automate confirme', text: 'L\'automate répond ack=1013 : « j\'ai tout reçu jusqu\'à 1012, j\'attends 1013 ». Le PC arrête son minuteur et jette sa copie : ces 12 octets sont confirmés.',
        seg: ['green', 'ACK', 'ack=1013'], state: { plc: 'on' }, flow: [{ path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }],
        metrics: { 'Octets confirmés': '12' } },
      { name: 'Un segment se perd', text: 'Le PC envoie les 12 octets suivants, à partir de 1013. Cette fois le segment se perd en route. L\'automate n\'a rien vu : il ne confirme rien. Côté PC, le minuteur tourne.',
        seg: ['red', 'seq=1013', '12 octets'], note: 'perdu', state: { net: 'hot' }, badge: { pc: 'pas d\'ACK…' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }] },
      { name: 'Retransmission', text: 'Le minuteur expire sans ACK (<i>retransmission timeout</i>). Le PC renvoie le même segment, avec le même numéro 1013. L\'automate le reçoit et confirme : ack=1025. L\'application n\'a rien vu de l\'incident.',
        seg: ['blue', 'seq=1013', '12 octets'], note: 'de nouveau', state: { pc: 'ok', plc: 'ok' }, badge: { plc: 'ack=1025' },
        flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }, { path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }],
        metrics: { 'Octets confirmés': '24', Retransmissions: ['1', 'good'] } },
      { name: 'Et UDP ?', text: '<b>UDP</b> ne fait rien de tout cela : pas de connexion, pas de numéros, pas d\'ACK, pas de minuteur. Le datagramme part ; s\'il se perd, UDP ne le sait pas et ne renvoie rien. C\'est au programme de redemander. En échange : aucun délai d\'ouverture et un en-tête de 8 octets.',
        seg: ['red', 'datagramme UDP'], note: 'perdu', state: { net: 'hot' }, badge: { pc: 'ne le sait pas' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }],
        metrics: { Connexion: 'aucune (UDP)', 'Octets confirmés': '–', Retransmissions: ['0', 'bad'] } },
    ],
  }
  // A step's seg (its colour, then one text per field) becomes a row of chips centred under the network; note is the badge over the row.
  const width = (text) => 1.2 * Math.max(44, text.length * 8.5 + 26) // the engine's width of a chip of size 1.2, in px
  SCENE.steps.forEach((step, n) => {
    const [color, ...texts] = step.seg || [], total = texts.reduce((sum, text) => sum + width(text) + 3, -3)
    let left = -total / 2
    const ids = texts.map((text, j) => {
      SCENE.nodes[`k${n}${j}`] = { at: P((left + width(text) / 2) / 38.1, 6.5), kind: 'token', size: 1.2, text, color }
      left += width(text) + 3
      return `k${n}${j}`
    })
    step.show = [...BASE, ...ids]
    if (step.note) step.badge = { ...step.badge, [ids[texts.length >> 1]]: step.note }
  })
}
