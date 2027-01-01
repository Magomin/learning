// The scene of the lesson: a new controller with no address, and the four DHCP messages that give it one.
// The addresses, the pool and the 24-hour lease are an invented example; "…:0C" stands for 00:00:5E:00:53:0C, in the MAC range reserved for documentation (RFC 7042).
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The table is the server's list of leases.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const LEASE = (...row) => ({ tab: [['MAC', 'Adresse', 'Bail'], row] }), NONE = LEASE('–', '–', '–')
  const TO_ALL = [{ path: ['plc', 'sw', 'srv'], kind: 'à tous (broadcast)' }, { path: ['plc', 'sw', 'pc'], kind: 'à tous (broadcast)' }]
  window.SCENE = {
    nodes: {
      plc: { at: P(-3.6, 0), kind: 'controller', color: 'green', label: 'Automate neuf' },
      sw: { at: P(0, 4.5), kind: 'switch', color: 'grey', label: 'Switch' },
      srv: { at: P(3.6, 0), kind: 'server', color: 'yellow', label: 'Serveur DHCP' },
      pc: { at: P(3.6, 9), kind: 'laptop', color: 'blue', label: 'PC .10.5' },
      tab: { at: P(-2.6, 12.5), kind: 'matrix', cw: 70, rows: NONE.tab, label: 'Baux du serveur' },
    },
    links: [['plc', 'sw', 'both'], ['sw', 'srv', 'both'], ['sw', 'pc', 'both']],
    metrics: ['Message', 'Adresse de l\'automate'],
    legend: { 'à tous (broadcast)': '#b7791f', 'à un seul': '#1d5fbf' },
    steps: [
      { name: 'Branché, sans adresse', text: 'Un automate neuf est branché sur le switch. Il n\'a ni adresse IP, ni masque, ni passerelle : il ne connaît que sa propre MAC, …:0C. Il ne peut même pas écrire au serveur qui distribue les adresses, puisqu\'il ignore où il est.',
        state: { plc: 'hot' }, badge: { plc: '0.0.0.0' },
        metrics: { Message: '–', 'Adresse de l\'automate': ['0.0.0.0', 'bad'] } },
      { name: 'DISCOVER', text: 'Il crie à tout le réseau : « y a-t-il un serveur DHCP ? » Son message <b>DISCOVER</b> part de l\'adresse 0.0.0.0 vers 255.255.255.255, en UDP, du port 68 vers le port 67. Le switch le diffuse ; le PC, qui n\'écoute pas le port 67, l\'ignore.',
        state: { plc: 'on', pc: 'off' }, badge: { plc: 'un serveur ?', pc: 'pas pour moi' }, flow: TO_ALL,
        metrics: { Message: 'DISCOVER' } },
      { name: 'OFFER', text: 'Le serveur (192.168.10.1) choisit une adresse libre dans sa réserve, ici de .50 à .99, et la propose : <b>OFFER</b> 192.168.10.50, masque 255.255.255.0, passerelle 192.168.10.1, bail de 24 h. Rien n\'est encore attribué.',
        state: { srv: 'on' }, badge: { srv: 'je propose .50' }, flow: [{ path: ['srv', 'sw', 'plc'], kind: 'à un seul' }],
        metrics: { Message: 'OFFER' } },
      { name: 'REQUEST', text: 'L\'automate répond <b>REQUEST</b> : « je prends l\'offre du serveur 192.168.10.1 ». Encore en broadcast : s\'il y avait plusieurs serveurs, tous apprennent ainsi lequel est retenu, et les autres reprennent leur offre.',
        state: { plc: 'on', pc: 'off' }, badge: { plc: 'je prends .50' }, flow: TO_ALL,
        metrics: { Message: 'REQUEST' } },
      { name: 'ACK', text: 'Le serveur confirme par un <b>ACK</b> et note dans sa table : …:0C a 192.168.10.50 pour 24 h. L\'automate règle alors son adresse, son masque et sa passerelle. Discover, Offer, Request, Ack : on retient « DORA ».',
        state: { plc: 'ok', srv: 'on' }, badge: { plc: '192.168.10.50/24', srv: 'bail : 24 h' }, flow: [{ path: ['srv', 'sw', 'plc'], kind: 'à un seul' }],
        rows: LEASE('…:0C', '.50', '24 h'), cells: { tab: { '1,*': 'ok' } },
        metrics: { Message: 'ACK', 'Adresse de l\'automate': ['192.168.10.50', 'good'] } },
      { name: 'Le bail se renouvelle', text: 'L\'adresse est prêtée, pas donnée. À la moitié du bail, ici 12 h, l\'automate redemande : un REQUEST envoyé cette fois au serveur seul, puisqu\'il a maintenant une adresse. L\'ACK remet le bail à 24 h.',
        state: { plc: 'ok', srv: 'on' }, badge: { plc: 'reste 12 h', srv: 'de nouveau 24 h' }, rows: LEASE('…:0C', '.50', '24 h'), cells: { tab: { '1,2': 'ok' } },
        flow: [{ path: ['plc', 'sw', 'srv'], kind: 'à un seul' }, { path: ['srv', 'sw', 'plc'], kind: 'à un seul' }],
        metrics: { Message: 'REQUEST, ACK' } },
      { name: 'Aucun serveur ne répond', text: 'Serveur éteint : les DISCOVER restent sans réponse. Sans adresse, l\'automate ne peut parler à personne. Beaucoup de systèmes, Windows par exemple, se donnent alors eux-mêmes une adresse en 169.254.x.x : en voir une veut dire « le DHCP n\'a pas répondu ».',
        state: { plc: 'hot', srv: 'off', pc: 'off' }, badge: { plc: 'un serveur ?', srv: 'éteint' }, flow: TO_ALL,
        metrics: { Message: 'DISCOVER', 'Adresse de l\'automate': ['aucune', 'bad'] } },
      { name: 'Une adresse qui ne bouge pas', text: 'La supervision retrouve un automate par son adresse IP : elle ne doit pas changer. Deux moyens : une adresse fixe réglée à la main sur l\'automate, hors de la réserve du serveur, ou une <b>réservation</b>, où le serveur donne toujours la même adresse à la même MAC.',
        state: { plc: 'ok', srv: 'on' }, badge: { plc: '192.168.10.50' }, rows: LEASE('…:0C', '.50', 'toujours'), cells: { tab: { '1,*': 'on' } },
        metrics: { Message: '–', 'Adresse de l\'automate': ['192.168.10.50', 'good'] } },
    ],
  }
}
