// The scene of the lesson: a PC that knows an IP address and asks the whole network for the MAC address behind it.
// The addresses are an invented example; the MAC addresses are in the documentation range 00:00:5E:00:53:xx (RFC 7042), "…:0A" stands for 00:00:5E:00:53:0A.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The table is the PC's ARP cache; the three chips are the frame it can build once the cache is filled.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const EMPTY = [['IP', 'MAC'], ['–', '–']], KNOWN = [['IP', 'MAC'], ['.20', '…:0A']]
  window.SCENE = {
    nodes: {
      pc: { at: P(-3.6, 0), kind: 'laptop', color: 'blue', label: 'PC .5' },
      sw: { at: P(0, 4.5), kind: 'switch', color: 'grey', label: 'Switch' },
      a: { at: P(3.6, 0), kind: 'controller', color: 'green', label: 'A .20' },
      b: { at: P(3.6, 9), kind: 'controller', color: 'green', label: 'B .21' },
      arp: { at: P(-3.2, 12), kind: 'matrix', cw: 62, rows: EMPTY, label: 'Cache ARP du PC' },
      fe: { at: P(-0.76, 16), kind: 'token', size: 1.15, text: 'MAC …:0A', color: 'green' },
      fi: { at: P(1.9, 16), kind: 'token', size: 1.15, text: 'IP .20', color: 'blue' },
      fd: { at: P(4.05, 16), kind: 'token', size: 1.15, text: 'Data', color: 'white' },
    },
    links: [['pc', 'sw', 'both'], ['sw', 'a', 'both'], ['sw', 'b', 'both']],
    metrics: ['Trame envoyée en'],
    legend: { 'requête ARP': '#b7791f', 'réponse ARP': '#2e7d32', 'données': '#1d5fbf' },
    steps: [
      { name: 'Une IP, mais pas de MAC', text: 'Le PC veut écrire à l\'automate 192.168.10.20. Il connaît son adresse IP, mais une trame Ethernet a besoin d\'une adresse MAC de destination, et son <b>cache ARP</b> est vide. Il ne peut rien envoyer.',
        state: { pc: 'hot' }, badge: { pc: 'MAC de .20 ?' }, cells: { arp: { '1,*': 'hot' } },
        metrics: { 'Trame envoyée en': '–' } },
      { name: 'La question, à tous', text: 'Il envoie une <b>requête ARP</b> en <i>broadcast</i> : « Qui a 192.168.10.20 ? Répondez à 192.168.10.5, dont la MAC est …:01. » Le switch la recopie sur tous ses ports, donc A et B la reçoivent.',
        badge: { pc: 'qui a .20 ?' }, flow: [{ path: ['pc', 'sw', 'a'], kind: 'requête ARP' }, { path: ['pc', 'sw', 'b'], kind: 'requête ARP' }],
        metrics: { 'Trame envoyée en': 'broadcast' } },
      { name: 'Chacun compare', text: 'B lit l\'adresse demandée : ce n\'est pas la sienne, il ne répond rien. A reconnaît la sienne. Comme la requête contenait l\'IP et la MAC du PC, A les note au passage dans son propre cache.',
        state: { a: 'on', b: 'off' }, badge: { a: 'c\'est moi', b: 'pas moi' } },
      { name: 'La réponse, à un seul', text: 'A envoie une <b>réponse ARP</b> : « 192.168.10.20 est à 00:00:5E:00:53:0A. » Elle n\'est pas diffusée : elle est adressée à la MAC du PC, et le switch ne la sort que par son port.',
        state: { a: 'on' }, badge: { a: '.20 est à …:0A' }, flow: [{ path: ['a', 'sw', 'pc'], kind: 'réponse ARP' }],
        metrics: { 'Trame envoyée en': 'unicast' } },
      { name: 'Le PC retient', text: 'Le PC range la paire dans son cache ARP. Tant que l\'entrée y reste, quelques minutes en général, il n\'a plus besoin de poser la question.',
        state: { pc: 'ok' }, cells: { arp: { '1,*': 'ok' } },
        metrics: { 'Trame envoyée en': '–' } },
      { name: 'La vraie trame part', text: 'Le PC peut enfin construire sa trame : adresse IP de destination 192.168.10.20 dans l\'en-tête IP, MAC de destination …:0A dans l\'en-tête Ethernet. Elle va droit à A.',
        state: { pc: 'ok', a: 'ok' }, badge: { fi: 'la trame' }, cells: { arp: { '1,*': 'on' } }, flow: [{ path: ['pc', 'sw', 'a'], kind: 'données' }],
        metrics: { 'Trame envoyée en': 'unicast' } },
      { name: 'Et si personne ne répond ?', text: 'Le PC cherche maintenant 192.168.10.99, qu\'aucun appareil ne porte. Sa requête part à tous, personne ne se reconnaît, aucune réponse ne revient. Sans MAC, rien ne peut partir : le ping affiche « hôte de destination inaccessible ».',
        state: { pc: 'hot', a: 'off', b: 'off' }, badge: { pc: 'qui a .99 ?', a: 'pas moi', b: 'pas moi' },
        flow: [{ path: ['pc', 'sw', 'a'], kind: 'requête ARP' }, { path: ['pc', 'sw', 'b'], kind: 'requête ARP' }],
        metrics: { 'Trame envoyée en': 'broadcast' } },
    ],
  }
  // The cache is empty until step 5; the frame's chips show at step 6 only.
  SCENE.steps.forEach((step, n) => { step.rows = { arp: n < 4 ? EMPTY : KNOWN }; if (n !== 5) step.show = ['pc', 'sw', 'a', 'b', 'arp'] })
}
