// The scene of the lesson: a switch with three devices, and its MAC table, whose rows fill up as frames come in.
// The MAC addresses are in the range reserved for documentation (00:00:5E:00:53:xx, RFC 7042); "…:0A" stands for 00:00:5E:00:53:0A.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const T = (p1, p2, p3) => ({ tab: [['Port', 'MAC'], ['1', p1], ['2', p2], ['3', p3]] }) // the table at one step
  window.SCENE = {
    nodes: {
      pc: { at: P(-3.6, 0), kind: 'laptop', color: 'blue', label: 'PC …:01' },
      sw: { at: P(0, 4.5), kind: 'switch', color: 'grey', label: 'Switch' },
      a: { at: P(3.6, 0), kind: 'controller', color: 'green', label: 'A …:0A' },
      b: { at: P(3.6, 9), kind: 'controller', color: 'green', label: 'B …:0B' },
      tab: { at: P(-3.2, 13), kind: 'matrix', cw: 62, rows: T('?', '?', '?').tab, label: 'Table MAC du switch' },
    },
    links: [['pc', 'sw', 'both', 'port 1'], ['sw', 'a', 'both', 'port 2'], ['sw', 'b', 'both', 'port 3']],
    legend: { 'trame utile': '#1d5fbf', 'trame reçue pour rien': '#c4242a' },
    steps: [
      { name: 'Une table vide', text: 'Le PC envoie une trame à l\'automate A, dont l\'adresse MAC finit par <b>…:0A</b>. Le switch vient de démarrer : sa table est vide, il ne sait pas derrière quel port se trouve A.',
        state: { sw: 'hot' }, badge: { tab: 'où est …:0A ?' }, flow: [{ path: ['pc', 'sw'], kind: 'trame utile' }],
        rows: T('?', '?', '?') },
      { name: 'Il note la source', text: 'Avant de chercher la destination, le switch lit l\'adresse <b>source</b> de la trame. Elle vient de …:01 et elle est entrée par le port 1 : il l\'écrit dans sa table. C\'est tout son apprentissage.',
        state: { sw: 'on' }, flow: [{ path: ['pc', 'sw'], kind: 'trame utile' }],
        rows: T('…:01', '?', '?'), cells: { tab: { '1,*': 'ok' } } },
      { name: 'Inconnu : partout', text: 'La destination …:0A n\'est pas dans la table. Le switch recopie la trame sur tous les ports sauf celui d\'arrivée : c\'est le <i>flooding</i>. A la reçoit, mais B aussi, qui la jette.',
        state: { a: 'ok', b: 'hot' }, badge: { a: 'pour moi', b: 'pas pour moi' },
        flow: [{ path: ['pc', 'sw', 'a'], kind: 'trame utile' }, { path: ['pc', 'sw', 'b'], kind: 'trame reçue pour rien' }],
        rows: T('…:01', '?', '?') },
      { name: 'A répond', text: 'A répond au PC. Sa trame entre par le port 2 avec la source …:0A : le switch l\'apprend. La destination …:01 est déjà dans la table, donc la réponse ne sort que par le port 1.',
        state: { sw: 'on' }, badge: { b: 'rien reçu' }, flow: [{ path: ['a', 'sw', 'pc'], kind: 'trame utile' }],
        rows: T('…:01', '…:0A', '?'), cells: { tab: { '2,*': 'ok' } } },
      { name: 'Plus de diffusion', text: 'Le PC écrit de nouveau à A. Cette fois le switch connaît le port : la trame sort par le port 2 et nulle part ailleurs. B n\'est plus dérangé.',
        state: { a: 'ok', b: 'ok' }, badge: { b: 'rien reçu' }, flow: [{ path: ['pc', 'sw', 'a'], kind: 'trame utile' }],
        rows: T('…:01', '…:0A', '?'), cells: { tab: { '2,*': 'on' } } },
      { name: 'B reste inconnu', text: 'Le PC écrit maintenant à B, qui n\'a encore jamais rien émis. Le switch n\'a donc rien pu apprendre sur lui : il diffuse encore, et c\'est A qui reçoit une trame pour rien.',
        state: { a: 'hot', b: 'ok' }, badge: { a: 'pas pour moi', b: 'pour moi' },
        flow: [{ path: ['pc', 'sw', 'b'], kind: 'trame utile' }, { path: ['pc', 'sw', 'a'], kind: 'trame reçue pour rien' }],
        rows: T('…:01', '…:0A', '?'), cells: { tab: { '3,*': 'hot' } } },
      { name: 'B parle à son tour', text: 'B répond : le switch apprend que …:0B est derrière le port 3. La table est complète. Un appareil n\'est connu du switch qu\'à partir de la première trame qu\'il émet.',
        state: { sw: 'on' }, flow: [{ path: ['b', 'sw', 'pc'], kind: 'trame utile' }],
        rows: T('…:01', '…:0A', '…:0B'), cells: { tab: { '3,*': 'ok' } } },
      { name: 'Le broadcast, lui, reste', text: 'Une trame adressée à FF:FF:FF:FF:FF:FF, l\'adresse de <i>broadcast</i>, sort toujours par tous les ports sauf celui d\'arrivée, même table pleine. C\'est voulu : c\'est ainsi qu\'une machine pose une question à tout le monde.',
        state: { a: 'on', b: 'on' }, badge: { pc: 'à tous' },
        flow: [{ path: ['pc', 'sw', 'a'], kind: 'trame utile' }, { path: ['pc', 'sw', 'b'], kind: 'trame utile' }],
        rows: T('…:01', '…:0A', '…:0B') },
    ],
  }
}
