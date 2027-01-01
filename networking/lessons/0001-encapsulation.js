// The scene of the lesson: one message wrapped in three headers on the PC, sent over the cable, and unwrapped by the controller.
// The addresses and the 12-byte request are an invented example; the header sizes are those of TCP, IPv4 and Ethernet without options.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The frame is a row of chips in the order of the bytes
// on the cable (Eth, IP, TCP, Data, contrôle); each chip keeps its slot, and the row stands under the PC, the cable, then the controller.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const CHIPS = { e: ['Eth', 'green'], i: ['IP', 'blue'], t: ['TCP', 'yellow'], d: ['Data', 'white'], f: ['contrôle', 'green'] }
  const width = (text) => Math.max(44, text.length * 8.5 + 26) // the engine's width of a chip, in px
  const total = Object.values(CHIPS).reduce((sum, [text]) => sum + width(text) + 3, -3)
  // The five slots, the row centred on sx = shift.
  const row = (shift) => {
    let left = -total / 2
    return Object.fromEntries(Object.entries(CHIPS).map(([id, [text]]) => { const at = P((left + width(text) / 2) / 38.1 + shift, 7); left += width(text) + 3; return [id, at] }))
  }
  const PC = row(-1), CABLE = row(0), PLC = row(1)
  const chips = Object.fromEntries(Object.entries(CHIPS).map(([id, [text, color]]) => [id, { at: PC[id], kind: 'token', text, color }]))
  window.SCENE = {
    nodes: {
      pc: { at: P(-3.2, 0), kind: 'laptop', color: 'grey', label: 'PC' },
      plc: { at: P(3.2, 0), kind: 'controller', color: 'grey', label: 'Automate' },
      ...chips,
    },
    links: [['pc', 'plc', 'both']],
    metrics: ['Couche', 'Ce qui circule', 'Taille'],
    legend: { 'la trame sur le câble': '#1d5fbf' },
    steps: [
      { name: 'Un message tout nu', text: 'Le PC de supervision veut demander une température à un automate. Son message fait 12 octets, mais rien dedans ne dit à quel programme il s\'adresse, à quelle machine, ni par quel câble partir.',
        show: ['pc', 'plc', 'd'], state: { d: 'hot' }, badge: { d: 'pour qui ?' },
        metrics: { Couche: 'Application', 'Ce qui circule': 'message', Taille: '12 octets' } },
      { name: 'Transport : + TCP', text: 'La couche transport colle devant le message un <b>en-tête TCP</b> de 20 octets. Il porte le <i>port</i> de destination, ici 502 : c\'est lui qui désigne le programme à l\'arrivée. L\'ensemble s\'appelle un <i>segment</i>.',
        show: ['pc', 'plc', 'd', 't'], state: { pc: 'on' }, badge: { t: 'port 502' },
        metrics: { Couche: 'Transport', 'Ce qui circule': 'segment', Taille: '32 octets' } },
      { name: 'Réseau : + IP', text: 'La couche réseau ajoute un <b>en-tête IP</b> de 20 octets avec l\'adresse de la machine d\'arrivée, 192.168.10.20. Elle ne regarde pas ce qu\'il y a derrière : pour elle, le segment est une charge à livrer. C\'est un <i>paquet</i>.',
        show: ['pc', 'plc', 'd', 't', 'i'], state: { pc: 'on' }, badge: { i: 'vers 192.168.10.20' },
        metrics: { Couche: 'Réseau', 'Ce qui circule': 'paquet', Taille: '52 octets' } },
      { name: 'Liaison : + Ethernet', text: 'La carte réseau ajoute un <b>en-tête Ethernet</b> de 14 octets avec l\'adresse MAC du prochain appareil sur le câble, et 4 octets de contrôle d\'erreur à la fin. C\'est une <i>trame</i> (<i>frame</i>).',
        state: { pc: 'on' }, badge: { e: 'MAC de l\'automate', f: '4 octets' },
        metrics: { Couche: 'Liaison', 'Ce qui circule': 'trame', Taille: '70 octets' } },
      { name: 'Sur le câble', text: 'La trame part en signaux électriques. Le message de 12 octets voyage au fond de trois enveloppes : c\'est l\'<b>encapsulation</b>. Chaque appareil du chemin n\'ouvre que l\'enveloppe qui le concerne.',
        at: CABLE, flow: [{ path: ['pc', 'plc'], kind: 'la trame sur le câble' }],
        metrics: { Couche: 'Câble', 'Ce qui circule': 'bits' } },
      { name: 'Arrivée : Ethernet', text: 'La carte réseau de l\'automate lit l\'en-tête Ethernet en premier, puisqu\'il est devant. La MAC de destination est la sienne et le contrôle d\'erreur est bon : elle retire cet en-tête et passe le reste à la couche au-dessus.',
        at: PLC, state: { plc: 'on', e: 'off', f: 'off' }, badge: { e: 'MAC : c\'est moi', f: 'bon' },
        metrics: { Couche: 'Liaison', 'Ce qui circule': 'trame' } },
      { name: 'Puis IP', text: 'La couche réseau lit l\'en-tête IP : l\'adresse de destination est bien 192.168.10.20. Un champ de cet en-tête dit que la suite est du TCP. Elle retire l\'en-tête IP et remonte le segment.',
        show: ['pc', 'plc', 'd', 't', 'i'], at: PLC, state: { plc: 'on', i: 'off' }, badge: { i: 'IP : c\'est moi' },
        metrics: { Couche: 'Réseau', 'Ce qui circule': 'paquet', Taille: '52 octets' } },
      { name: 'Puis TCP', text: 'La couche transport lit le port 502 et sait à quel programme remettre les données. Elle retire l\'en-tête TCP. Le dernier en-tête posé au départ a été le premier retiré à l\'arrivée.',
        show: ['pc', 'plc', 'd', 't'], at: PLC, state: { plc: 'on', t: 'off' }, badge: { t: 'port 502' },
        metrics: { Couche: 'Transport', 'Ce qui circule': 'segment', Taille: '32 octets' } },
      { name: 'Le message, intact', text: 'Le programme de l\'automate reçoit exactement les 12 octets écrits par le PC. Il n\'a vu aucun en-tête, et les couches du dessous n\'ont jamais lu le message : chacune fait son travail sans connaître celui des autres.',
        show: ['pc', 'plc', 'd'], at: PLC, state: { plc: 'on', d: 'ok' }, badge: { d: 'livré' },
        metrics: { Couche: 'Application', 'Ce qui circule': 'message', Taille: '12 octets' } },
    ],
  }
}
