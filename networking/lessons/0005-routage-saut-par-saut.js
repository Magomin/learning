// The scene of the lesson: a packet from the supervision PC to a controller two routers away, one hop per step.
// The networks are an invented example: 192.168.10.0/24 (PC, R1 is 192.168.10.1), 10.0.0.0/30 between the routers (R1 is 10.0.0.1, R2 is 10.0.0.2), 192.168.20.0/24 (R2 is 192.168.20.1, the controller).
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The table is the routing table of the device that decides at that step, named in its first cell.
// The engine has no router model: a router is drawn with the switch model, in yellow.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const TABLE = (who, ...lines) => ({ tab: [[`Table : ${who}`, 'par où'], ...lines, ['', ''], ['', '']].slice(0, 4) })
  const R1 = TABLE('R1', ['192.168.10.0/24', 'direct'], ['10.0.0.0/30', 'direct'], ['192.168.20.0/24', 'via 10.0.0.2'])
  window.SCENE = {
    nodes: {
      pc: { at: P(-4.5, 0), kind: 'laptop', color: 'blue', label: 'PC .10.5' },
      r1: { at: P(-1.5, 2.5), kind: 'switch', color: 'yellow', label: 'Routeur R1' },
      r2: { at: P(1.5, 0), kind: 'switch', color: 'yellow', label: 'Routeur R2' },
      plc: { at: P(4.5, 2.5), kind: 'controller', color: 'green', label: 'Automate .20.30' },
      tab: { at: P(0, 12.5), kind: 'matrix', cw: 150, rows: R1.tab, label: 'Table de routage' },
    },
    links: [['pc', 'r1', 'both'], ['r1', 'r2', 'both'], ['r2', 'plc', 'both']],
    metrics: ['Le paquet est chez', 'MAC de destination', 'TTL'],
    legend: { paquet: '#1d5fbf', 'réponse': '#2e7d32', 'paquet jeté': '#c4242a' },
    steps: [
      { name: 'Un automate trop loin', text: 'Le PC 192.168.10.5/24 veut écrire à l\'automate 192.168.20.30. Son masque lui dit que ce n\'est pas son réseau. Inutile de le chercher avec ARP : une trame en broadcast ne traverse jamais un routeur.',
        show: ['pc', 'r1', 'r2', 'plc'], state: { pc: 'hot' }, badge: { pc: 'pas mon réseau' },
        metrics: { 'Le paquet est chez': 'le PC', 'MAC de destination': '?', TTL: '64' } },
      { name: 'La passerelle par défaut', text: 'La table du PC n\'a que deux lignes : « 192.168.10.0/24 : direct » et « tout le reste : via 192.168.10.1 ». Cette seconde ligne est la <b>passerelle par défaut</b>. Il envoie donc le paquet à R1 : l\'IP de destination reste 192.168.20.30, mais la trame porte la MAC de R1.',
        state: { pc: 'on' }, flow: [{ path: ['pc', 'r1'], kind: 'paquet' }],
        rows: TABLE('PC', ['192.168.10.0/24', 'direct'], ['tout le reste', 'via 192.168.10.1']), cells: { tab: { '2,*': 'on' } },
        metrics: { 'Le paquet est chez': 'R1', 'MAC de destination': 'celle de R1' } },
      { name: 'R1 consulte sa table', text: 'R1 retire l\'en-tête Ethernet, lit l\'IP de destination et cherche dans sa <b>table de routage</b> : « 192.168.10.0/24 : direct », « 10.0.0.0/30 : direct », « 192.168.20.0/24 : via 10.0.0.2 ». Si plusieurs lignes conviennent, la plus précise gagne (le préfixe le plus long).',
        state: { r1: 'on' }, rows: R1, cells: { tab: { '3,*': 'on' } } },
      { name: 'Un saut de plus', text: 'R1 retire 1 au <b>TTL</b> du paquet (64 devient 63), puis le remet dans une trame neuve, adressée à la MAC de R2. Il ne sait rien de la suite du chemin : il connaît seulement le prochain saut.',
        state: { r2: 'on' }, badge: { r1: 'TTL 64 → 63' }, flow: [{ path: ['r1', 'r2'], kind: 'paquet' }],
        rows: R1, cells: { tab: { '3,*': 'on' } },
        metrics: { 'Le paquet est chez': 'R2', 'MAC de destination': 'celle de R2', TTL: '63' } },
      { name: 'R2 est sur place', text: 'Dans la table de R2, 192.168.20.0/24 est un réseau branché sur lui. Plus besoin d\'intermédiaire : il trouve la MAC de l\'automate avec ARP et lui remet le paquet, TTL à 62.',
        state: { plc: 'ok' }, flow: [{ path: ['r2', 'plc'], kind: 'paquet' }],
        rows: TABLE('R2', ['192.168.20.0/24', 'direct'], ['…', '…']), cells: { tab: { '1,*': 'ok' } },
        metrics: { 'Le paquet est chez': 'l\'automate', 'MAC de destination': 'la sienne', TTL: '62' } },
      { name: 'La réponse reste bloquée', text: 'L\'automate doit répondre à 192.168.10.5, qui n\'est pas sur son réseau. Or personne ne lui a réglé de passerelle : il n\'a aucune ligne pour « tout le reste ». La demande est arrivée, la réponse ne part pas. Vu du PC, l\'automate ne répond pas.',
        state: { plc: 'hot' }, badge: { plc: 'pas de passerelle' }, flow: [{ path: ['pc', 'r1', 'r2', 'plc'], kind: 'paquet' }],
        rows: TABLE('automate', ['192.168.20.0/24', 'direct'], ['tout le reste', 'aucune ligne']), cells: { tab: { '2,*': 'hot' } },
        metrics: { 'Le paquet est chez': ['l\'automate', 'bad'], 'MAC de destination': '?', TTL: '–' } },
      { name: 'Avec sa passerelle', text: 'On règle la passerelle de l\'automate : 192.168.20.1, l\'adresse de R2 de son côté. La réponse refait le chemin en sens inverse, et chaque routeur décide de nouveau seul, avec sa propre table.',
        state: { plc: 'ok', pc: 'ok' }, flow: [{ path: ['plc', 'r2', 'r1', 'pc'], kind: 'réponse' }],
        rows: TABLE('automate', ['192.168.20.0/24', 'direct'], ['tout le reste', 'via 192.168.20.1']), cells: { tab: { '2,*': 'ok' } },
        metrics: { 'Le paquet est chez': ['le PC', 'good'], 'MAC de destination': 'la sienne', TTL: '62' } },
      { name: 'Aucune route', text: 'Le PC vise maintenant 172.16.5.9. Le paquet part chez R1, comme tout le reste. Mais R1 n\'a aucune ligne qui convient et pas de route par défaut : il jette le paquet et renvoie au PC un message ICMP « destination inaccessible ».',
        state: { r1: 'hot' }, badge: { r1: 'aucune route' }, flow: [{ path: ['pc', 'r1'], kind: 'paquet jeté' }],
        rows: R1, cells: { tab: { '1,*': 'hot', '2,*': 'hot', '3,*': 'hot' } },
        metrics: { 'Le paquet est chez': ['jeté par R1', 'bad'], 'MAC de destination': '–', TTL: '–' } },
    ],
  }
}
