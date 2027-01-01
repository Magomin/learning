// The scene of the lesson. Object types, property names and services are those of BACnet;
// the devices, their instance numbers (1001, 1002), the object names and 21.5 °C are an invented example.
// The supervision on top, the two devices on the line x + y = 4.5, the objects of device A on x + y = 10, the properties of one object on x + y = 17.
{
const obj = (k) => [(10 - 7.45 + 2.3 * k) / 2, (10 + 7.45 - 2.3 * k) / 2]
const prop = (k) => [(17 - 4.8 + 3.2 * k) / 2, (17 + 4.8 - 3.2 * k) / 2]
const NET = ['sup', 'a', 'b'], OBJ = ['o0', 'o1', 'o2', 'o3'], PROP = ['p0', 'p1', 'p2', 'p3']
window.SCENE = {
  nodes: {
    sup: { at: [0, 0], kind: 'screen', size: 0.8, color: 'blue', label: 'Supervision' },
    a: { at: [0.25, 4.25], kind: 'controller', color: 'green', size: 0.9, label: 'Automate A' },
    b: { at: [4.25, 0.25], kind: 'controller', color: 'green', size: 0.9, label: 'Automate B' },
    o0: { at: obj(0), kind: 'cell', color: 'grey', text: 'DEV', label: "l'appareil" },
    o1: { at: obj(1), kind: 'cell', color: 'yellow', text: 'AI 1', label: 'une sonde' },
    o2: { at: obj(2), kind: 'cell', color: 'yellow', text: 'AO 1', label: 'une vanne' },
    o3: { at: obj(3), kind: 'cell', color: 'yellow', text: 'BI 1', label: 'un contact' },
    p0: { at: prop(0), kind: 'cell', size: 1.3, text: 'AI, 1', label: 'Object_Identifier' },
    p1: { at: prop(1), kind: 'cell', size: 1.3, text: 'T_Salle', label: 'Object_Name' },
    p2: { at: prop(2), kind: 'cell', size: 1.3, text: '21.5', label: 'Present_Value' },
    p3: { at: prop(3), kind: 'cell', size: 1.3, text: '°C', label: 'Units' },
  },
  links: [['sup', 'a', 'both'], ['sup', 'b', 'both']],
  metrics: ['Service', 'Devices connus', 'Valeur lue'],
  legend: { 'à tout le monde': '#b7791f', 'à un seul': '#1d5fbf' },
  steps: [
    { name: 'Deux marques, une question', text: "La supervision veut la température d'une salle. Les automates viennent de deux fabricants, et chacun range ses données à sa façon. <b>BACnet</b> leur impose une même façon de se décrire et de se parler.",
      show: NET,
      metrics: { Service: '–', 'Devices connus': '0', 'Valeur lue': '–' } },
    { name: 'Un device', text: "Pour BACnet, chaque appareil du réseau est un <b>device</b>. Il porte un numéro d'instance, unique sur tout le réseau du bâtiment : c'est son nom de famille.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'device 1001', b: 'device 1002' } },
    { name: 'Who-Is', text: "La supervision ne sait pas encore qui est là. Elle envoie à tout le monde la question <b>Who-Is</b> : « quels devices sont présents ? »",
      show: NET, state: { sup: 'on' }, badge: { sup: 'Who-Is' },
      flow: [{ path: ['sup', 'a'], kind: 'à tout le monde' }, { path: ['sup', 'b'], kind: 'à tout le monde' }],
      metrics: { Service: 'Who-Is' } },
    { name: 'I-Am', text: "Chaque device répond <b>I-Am</b>, lui aussi à la cantonade, avec son numéro d'instance. La supervision sait maintenant qui existe et à quelle adresse le joindre, sans que personne ait rien saisi à la main.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'I-Am 1001', b: 'I-Am 1002' },
      flow: [{ path: ['a', 'sup'], kind: 'à tout le monde' }, { path: ['b', 'sup'], kind: 'à tout le monde' }],
      metrics: { Service: 'I-Am', 'Devices connus': '2' } },
    { name: 'Des objets', text: "Dans un device, tout est rangé en <b>objets</b>. Un objet <i>Device</i> décrit l'appareil lui-même. Chaque point a le sien : <i>Analog Input</i> (AI) pour une sonde, <i>Analog Output</i> (AO) pour une vanne, <i>Binary Input</i> (BI) pour un contact.",
      show: [...NET, ...OBJ], state: { a: 'on' }, badge: { a: 'device 1001' } },
    { name: 'Des propriétés', text: "Un objet est une liste de <b>propriétés</b> qui portent un nom fixé par la norme. Pour l'objet AI 1 : son identifiant, son nom, son unité, et <i>Present_Value</i>, la valeur mesurée en ce moment.",
      show: [...NET, ...OBJ, ...PROP], state: { o1: 'on' }, badge: { a: 'device 1001' } },
    { name: 'ReadProperty', text: "La supervision pose sa question avec le service <b>ReadProperty</b> : au device 1001, la propriété Present_Value de l'objet Analog Input 1. Un device, un objet, une propriété.",
      show: [...NET, ...OBJ, ...PROP], state: { sup: 'on', o1: 'on', p2: 'on' }, badge: { sup: 'AI 1, Present_Value ?', a: 'device 1001' },
      flow: [{ path: ['sup', 'a'], kind: 'à un seul' }],
      metrics: { Service: 'ReadProperty' } },
    { name: 'La réponse', text: "Le device renvoie 21.5, et la propriété Units dit que ce sont des °C. La même question marche sur n'importe quel device BACnet : ReadProperty est le seul service que tous doivent savoir traiter.",
      show: [...NET, ...OBJ, ...PROP], state: { sup: 'ok', o1: 'on', p2: 'ok' }, badge: { sup: '21,5 °C', a: 'device 1001' },
      flow: [{ path: ['a', 'sup'], kind: 'à un seul' }],
      metrics: { 'Valeur lue': ['21,5 °C', 'good'] } },
  ],
}
}
