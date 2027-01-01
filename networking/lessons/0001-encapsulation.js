// The scene of the lesson: one message going down the PC's layers, across the cable, and up the controller's layers.
// The addresses and the 12-byte request are an invented example; the header sizes are those of TCP, IPv4 and Ethernet without options.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The frame is a row of cells, the newest header on the left.
{
  const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
  const LEVEL = [5, 6.2, 7.4, 8.6] // application, transport, network, link
  const row = (right, level) => ({ d: P(right, LEVEL[level]), t: P(right - 1.8, LEVEL[level]), i: P(right - 3.6, LEVEL[level]), e: P(right - 5.4, LEVEL[level]) })
  const LEFT = 0.6, MIDDLE = 2.7, RIGHT = 4.8
  window.SCENE = {
    nodes: {
      pc: { at: P(-3, 0), color: 'grey', label: 'PC de supervision' },
      plc: { at: P(3, 0), color: 'grey', label: 'Automate' },
      d: { at: P(LEFT, 5), kind: 'cell', size: 0.8, color: 'white', text: 'Data' },
      t: { at: P(LEFT - 1.8, 5), kind: 'cell', size: 0.8, color: 'yellow', text: 'TCP' },
      i: { at: P(LEFT - 3.6, 5), kind: 'cell', size: 0.8, color: 'blue', text: 'IP' },
      e: { at: P(LEFT - 5.4, 5), kind: 'cell', size: 0.8, color: 'green', text: 'Eth' },
    },
    metrics: ['Couche', 'Ce qui circule', 'Taille'],
    steps: [
      { name: 'Un message tout nu', text: 'Le PC de supervision veut demander une température à un automate. Son message fait 12 octets, mais rien dedans ne dit à quel programme il s\'adresse, à quelle machine, ni par quel câble partir.',
        show: ['pc', 'plc', 'd'], at: row(LEFT, 0), state: { d: 'hot' }, badge: { d: 'pour qui ?' },
        metrics: { Couche: 'Application', 'Ce qui circule': 'message', Taille: '12 octets' } },
      { name: 'Transport : + TCP', text: 'La couche transport colle devant le message un <b>en-tête TCP</b> de 20 octets. Il porte le <i>port</i> de destination, ici 502 : c\'est lui qui désigne le programme à l\'arrivée. L\'ensemble s\'appelle un <i>segment</i>.',
        show: ['pc', 'plc', 'd', 't'], at: row(LEFT, 1), state: { pc: 'on' }, badge: { t: 'port 502' },
        metrics: { Couche: 'Transport', 'Ce qui circule': 'segment', Taille: '32 octets' } },
      { name: 'Réseau : + IP', text: 'La couche réseau ajoute un <b>en-tête IP</b> de 20 octets avec l\'adresse de la machine d\'arrivée, 192.168.10.20. Elle ne regarde pas ce qu\'il y a derrière : pour elle, le segment est une charge à livrer. C\'est un <i>paquet</i>.',
        show: ['pc', 'plc', 'd', 't', 'i'], at: row(LEFT, 2), state: { pc: 'on' }, badge: { i: 'vers 192.168.10.20' },
        metrics: { Couche: 'Réseau', 'Ce qui circule': 'paquet', Taille: '52 octets' } },
      { name: 'Liaison : + Ethernet', text: 'La carte réseau ajoute un <b>en-tête Ethernet</b> de 14 octets avec l\'adresse MAC du prochain appareil sur le câble, et 4 octets de contrôle d\'erreur à la fin. C\'est une <i>trame</i> (<i>frame</i>).',
        show: ['pc', 'plc', 'd', 't', 'i', 'e'], at: row(LEFT, 3), state: { pc: 'on' }, badge: { e: 'vers la MAC de l\'automate' },
        metrics: { Couche: 'Liaison', 'Ce qui circule': 'trame', Taille: '70 octets' } },
      { name: 'Sur le câble', text: 'La trame part en signaux électriques. Le message de 12 octets voyage au fond de trois enveloppes : c\'est l\'<b>encapsulation</b>. Chaque appareil du chemin n\'ouvre que l\'enveloppe qui le concerne.',
        at: row(MIDDLE, 3), state: { d: 'on', t: 'on', i: 'on', e: 'on' },
        metrics: { Couche: 'Câble', 'Ce qui circule': 'bits' } },
      { name: 'Arrivée : Ethernet', text: 'La carte réseau de l\'automate lit l\'en-tête Ethernet en premier, puisqu\'il est devant. La MAC de destination est la sienne et le contrôle d\'erreur est bon : elle retire cet en-tête et passe le reste à la couche au-dessus.',
        at: row(RIGHT, 3), state: { plc: 'on', e: 'off' }, badge: { e: 'MAC : c\'est moi' },
        metrics: { Couche: 'Liaison', 'Ce qui circule': 'trame' } },
      { name: 'Puis IP', text: 'La couche réseau lit l\'en-tête IP : l\'adresse de destination est bien 192.168.10.20. Un champ de cet en-tête dit que la suite est du TCP. Elle retire l\'en-tête IP et remonte le segment.',
        show: ['pc', 'plc', 'd', 't', 'i'], at: row(RIGHT, 2), state: { plc: 'on', i: 'off' }, badge: { i: 'IP : c\'est moi' },
        metrics: { Couche: 'Réseau', 'Ce qui circule': 'paquet', Taille: '52 octets' } },
      { name: 'Puis TCP', text: 'La couche transport lit le port 502 et sait à quel programme remettre les données. Elle retire l\'en-tête TCP. Le dernier en-tête posé au départ a été le premier retiré à l\'arrivée.',
        show: ['pc', 'plc', 'd', 't'], at: row(RIGHT, 1), state: { plc: 'on', t: 'off' }, badge: { t: 'port 502' },
        metrics: { Couche: 'Transport', 'Ce qui circule': 'segment', Taille: '32 octets' } },
      { name: 'Le message, intact', text: 'Le programme de l\'automate reçoit exactement les 12 octets écrits par le PC. Il n\'a vu aucun en-tête, et les couches du dessous n\'ont jamais lu le message : chacune fait son travail sans connaître celui des autres.',
        show: ['pc', 'plc', 'd'], at: row(RIGHT, 0), state: { plc: 'on', d: 'ok' }, badge: { d: 'livré' },
        metrics: { Couche: 'Application', 'Ce qui circule': 'message', Taille: '12 octets' } },
    ],
  }
}
