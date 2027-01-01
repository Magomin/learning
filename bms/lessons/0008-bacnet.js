// The scene of the lesson. Object types, property names and services are those of BACnet;
// the devices, their instance numbers (1001, 1002), the object names and 21.5 °C are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The supervision on top, device A under it on the left, device B lower on the right.
// From the step that opens device A, B leaves the picture and two tables take its room: the objects of A, then the properties of its object AI 1.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
const NET = ['sup', 'a', 'b'], IN_A = ['sup', 'a', 'obj']
window.SCENE = {
  nodes: {
    sup: { at: Q(0, 0), kind: 'screen', size: 0.8, color: 'blue', label: 'Supervision' },
    a: { at: Q(-140, 150), kind: 'controller', color: 'green', size: 0.9, label: 'Automate A' },
    b: { at: Q(115, 300), kind: 'controller', color: 'green', size: 0.9, label: 'Automate B' },
    obj: { at: Q(115, 215), kind: 'matrix', cw: 100, rows: [['Device', "l'appareil"], ['AI 1', 'une sonde'], ['AO 1', 'une vanne'], ['BI 1', 'un contact']], label: 'Objets du device 1001' },
    prop: { at: Q(40, 395), kind: 'matrix', cw: 150, rows: [['Object_Identifier', 'AI, 1'], ['Object_Name', 'T_Salle'], ['Present_Value', '21.5'], ['Units', '°C']], label: "Propriétés de l'objet AI 1" },
  },
  links: [['sup', 'a', 'both'], ['sup', 'b', 'both'], ['a', 'obj']],
  metrics: ['Service', 'Devices connus', 'Valeur lue'],
  legend: { 'à tout le monde': '#b7791f', 'à un seul': '#1d5fbf' },
  steps: [
    { name: 'Deux marques, une question', text: "La supervision veut la température d'une salle. Les automates viennent de deux fabricants, et chacun range ses données à sa façon. <b>BACnet</b> leur impose une même façon de se décrire et de se parler.",
      show: NET,
      metrics: { Service: '–', 'Devices connus': '0', 'Valeur lue': '–' } },
    { name: 'Un device', text: "Pour BACnet, chaque appareil du réseau est un <b>device</b>. Il porte un numéro d'instance, unique sur tout le réseau du bâtiment : c'est son nom de famille.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'device 1001', b: 'device 1002' } },
    { name: 'Who-Is', text: "La supervision ne sait pas encore qui est là. Elle envoie à tout le monde la question <b>Who-Is</b> : « quels devices sont présents ? » C'est un <b>service</b> de BACnet : une demande dont la norme fixe le nom et la forme.",
      show: NET, state: { sup: 'on' }, badge: { sup: 'Who-Is' },
      flow: [{ path: ['sup', 'a'], kind: 'à tout le monde' }, { path: ['sup', 'b'], kind: 'à tout le monde' }],
      metrics: { Service: 'Who-Is' } },
    { name: 'I-Am', text: "Chaque device répond <b>I-Am</b>, lui aussi à la cantonade, avec son numéro d'instance. La supervision sait maintenant qui existe et à quelle adresse le joindre, sans que personne ait rien saisi à la main.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'I-Am 1001', b: 'I-Am 1002' },
      flow: [{ path: ['a', 'sup'], kind: 'à tout le monde' }, { path: ['b', 'sup'], kind: 'à tout le monde' }],
      metrics: { Service: 'I-Am', 'Devices connus': '2' } },
    { name: 'Des objets', text: "Dans un device, tout est rangé en <b>objets</b>. Un objet <i>Device</i> décrit l'appareil lui-même. Chaque point a le sien : <i>Analog Input</i> (AI) pour une sonde, <i>Analog Output</i> (AO) pour une vanne, <i>Binary Input</i> (BI) pour un contact.",
      show: IN_A, state: { a: 'on' }, badge: { a: 'device 1001' } },
    { name: 'Des propriétés', text: "Un objet est une liste de <b>propriétés</b> qui portent un nom fixé par la norme. Pour l'objet AI 1 : son identifiant, son nom, son unité, et <i>Present_Value</i>, la valeur mesurée en ce moment.",
      show: [...IN_A, 'prop'], badge: { a: 'device 1001' }, cells: { obj: { '1,*': 'on' } } },
    { name: 'ReadProperty', text: "La supervision pose sa question avec le service <b>ReadProperty</b> : au device 1001, la propriété Present_Value de l'objet Analog Input 1. Un device, un objet, une propriété.",
      show: [...IN_A, 'prop'], state: { sup: 'on' }, badge: { sup: 'AI 1, Present_Value ?', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'on' } },
      flow: [{ path: ['sup', 'a'], kind: 'à un seul' }],
      metrics: { Service: 'ReadProperty' } },
    { name: 'La réponse', text: "Le device renvoie 21.5, et la propriété Units dit que ce sont des °C. La même question marche sur n'importe quel device BACnet : ReadProperty est le seul service que tous doivent savoir traiter.",
      show: [...IN_A, 'prop'], state: { sup: 'ok' }, badge: { sup: '21,5 °C', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'ok', '3,*': 'ok' } },
      flow: [{ path: ['a', 'sup'], kind: 'à un seul' }],
      metrics: { 'Valeur lue': ['21,5 °C', 'good'] } },
  ],
}
}
