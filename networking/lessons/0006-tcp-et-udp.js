// The scene of the lesson: the segments of one TCP connection between the supervision PC and a controller, one segment per step.
// The sequence numbers are an invented example (a real connection starts from a number chosen at random); the arithmetic on them is TCP's.
// P(sx, sy) places a node by its position on screen. The cell floating over the network is the segment in transit; its arrow is its direction.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const BASE = ['pc', 'net', 'plc']
  window.SCENE = {
    nodes: {
      pc: { at: P(-6, 0), color: 'blue', label: 'PC, client' },
      net: { at: P(0, 0), kind: 'slab', color: 'grey', label: 'Réseau IP' },
      plc: { at: P(6, 0), color: 'green', label: 'Automate, serveur' },
      fwd: { at: [...P(0, 0), 1.1], kind: 'cell', color: 'blue', text: '→' },
      rev: { at: [...P(0, 0), 1.1], kind: 'cell', color: 'green', text: '←' },
    },
    links: [['pc', 'net', 'both'], ['net', 'plc', 'both']],
    metrics: ['Connexion', 'Octets confirmés', 'Retransmissions'],
    legend: { 'du PC': '#1d5fbf', 'de l\'automate': '#2e7d32', perdu: '#c4242a' },
    steps: [
      { name: 'IP ne promet rien', text: 'Le PC envoie une consigne à l\'automate. IP fait de son mieux, sans garantie : un paquet peut se perdre en route, arriver deux fois ou dans le désordre, et personne n\'est prévenu. Le PC ne sait pas si sa consigne est arrivée.',
        show: BASE, state: { net: 'hot' }, badge: { pc: 'arrivé ?', net: 'paquet perdu' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }],
        metrics: { Connexion: 'aucune', 'Octets confirmés': '0', Retransmissions: '0' } },
      { name: 'SYN', text: 'TCP commence par ouvrir une connexion. Le PC envoie un segment <b>SYN</b> : « je veux te parler, et je numérote mes octets à partir de 1000 ». Ce numéro de départ est le <i>sequence number</i>.',
        show: [...BASE, 'fwd'], state: { pc: 'on' }, badge: { fwd: 'SYN · seq=1000' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }],
        metrics: { Connexion: 'en ouverture' } },
      { name: 'SYN + ACK', text: 'L\'automate accepte. Son segment porte deux drapeaux : <b>ACK</b> avec ack=1001, « j\'ai reçu jusqu\'à 1000, j\'attends 1001 », et son propre <b>SYN</b>, « moi je numérote à partir de 5000 ».',
        show: [...BASE, 'rev'], state: { plc: 'on' }, badge: { rev: 'SYN, ACK · seq=5000 · ack=1001' }, flow: [{ path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }] },
      { name: 'ACK', text: 'Le PC confirme à son tour le numéro de l\'automate : ack=5001. Trois segments, et chacun sait que l\'autre l\'entend et d\'où il compte : la connexion est établie. C\'est le <i>three-way handshake</i>.',
        show: [...BASE, 'fwd'], state: { pc: 'ok', plc: 'ok' }, badge: { fwd: 'ACK · seq=1001 · ack=5001' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }],
        metrics: { Connexion: ['établie', 'good'] } },
      { name: 'Les données partent', text: 'Le PC envoie sa consigne : 12 octets, numérotés de 1001 à 1012. Il garde une copie du segment et démarre un minuteur.',
        show: [...BASE, 'fwd'], state: { pc: 'on' }, badge: { fwd: 'seq=1001 · 12 octets' }, flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }] },
      { name: 'L\'automate confirme', text: 'L\'automate répond ack=1013 : « j\'ai tout reçu jusqu\'à 1012, j\'attends 1013 ». Le PC arrête son minuteur et jette sa copie : ces 12 octets sont confirmés.',
        show: [...BASE, 'rev'], state: { plc: 'on' }, badge: { rev: 'ACK · ack=1013' }, flow: [{ path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }],
        metrics: { 'Octets confirmés': '12' } },
      { name: 'Un segment se perd', text: 'Le PC envoie les 12 octets suivants, à partir de 1013. Cette fois le segment se perd en route. L\'automate n\'a rien vu : il ne confirme rien. Côté PC, le minuteur tourne.',
        show: [...BASE, 'fwd'], state: { fwd: 'hot', net: 'hot' }, badge: { fwd: 'seq=1013 · perdu', pc: 'pas d\'ACK…' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }] },
      { name: 'Retransmission', text: 'Le minuteur expire sans ACK (<i>retransmission timeout</i>). Le PC renvoie le même segment, avec le même numéro 1013. L\'automate le reçoit et confirme : ack=1025. L\'application n\'a rien vu de l\'incident.',
        show: [...BASE, 'fwd'], state: { pc: 'ok', plc: 'ok' }, badge: { fwd: 'seq=1013, de nouveau', plc: 'ack=1025' },
        flow: [{ path: ['pc', 'net', 'plc'], kind: 'du PC' }, { path: ['plc', 'net', 'pc'], kind: 'de l\'automate' }],
        metrics: { 'Octets confirmés': '24', Retransmissions: ['1', 'good'] } },
      { name: 'Et UDP ?', text: '<b>UDP</b> ne fait rien de tout cela : pas de connexion, pas de numéros, pas d\'ACK, pas de minuteur. Le datagramme part ; s\'il se perd, UDP ne le sait pas et ne renvoie rien. C\'est au programme de redemander. En échange : aucun délai d\'ouverture et un en-tête de 8 octets.',
        show: [...BASE, 'fwd'], state: { fwd: 'hot', net: 'hot' }, badge: { fwd: 'datagramme UDP · perdu', pc: 'ne le sait pas' }, flow: [{ path: ['pc', 'net'], kind: 'perdu' }],
        metrics: { Connexion: 'aucune (UDP)', 'Octets confirmés': '–', Retransmissions: ['0', 'bad'] } },
    ],
  }
}
