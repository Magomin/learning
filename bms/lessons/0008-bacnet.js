// The scene of the lesson. Object types, property names and services are those of BACnet;
// the devices, their instance numbers (1001, 1002), the object names and 21.5 °C are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The supervision on top, device A under it on the left, device B lower on the right.
// From the step that opens device A, B leaves the picture and two tables take its room: the objects of A, then the properties of its object AI 1.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
const NET = ['sup', 'a', 'b'], IN_A = ['sup', 'a', 'obj']
window.SCENE = {
  nodes: {
    sup: { at: Q(0, 0), kind: 'screen', size: 0.8, color: 'blue', label: 'Supervisión' },
    a: { at: Q(-140, 150), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador A' },
    b: { at: Q(115, 300), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador B' },
    obj: { at: Q(115, 215), kind: 'matrix', cw: 100, rows: [['Device', 'el equipo'], ['AI 1', 'una sonda'], ['AO 1', 'una válvula'], ['BI 1', 'un contacto']], label: 'Objetos del device 1001' },
    prop: { at: Q(40, 395), kind: 'matrix', cw: 150, rows: [['Object_Identifier', 'AI, 1'], ['Object_Name', 'T_Sala'], ['Present_Value', '21.5'], ['Units', '°C']], label: 'Propiedades del objeto AI 1' },
  },
  links: [['sup', 'a', 'both'], ['sup', 'b', 'both'], ['a', 'obj']],
  metrics: ['Servicio', 'Dispositivos', 'Valor leído'],
  legend: { 'a todos': '#b7791f', 'a uno solo': '#1d5fbf' },
  steps: [
    { name: 'Dos marcas, una pregunta', text: "El puesto de supervisión quiere la temperatura de una sala. Los controladores son de dos fabricantes, y cada uno ordena sus datos a su manera. <b>BACnet</b> les impone una misma manera de describirse y de hablarse.",
      show: NET,
      metrics: { Servicio: '–', 'Dispositivos': '0', 'Valor leído': '–' } },
    { name: 'Un dispositivo', text: "Para BACnet, cada equipo de la red es un <b>dispositivo</b> (<i>device</i>). Lleva un número de instancia, único en toda la red del edificio: es su apellido.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'device 1001', b: 'device 1002' } },
    { name: 'Who-Is', text: "El puesto de supervisión todavía no sabe quién está ahí. Envía a todos la pregunta <b>Who-Is</b>: «¿qué dispositivos están presentes?». Es un <b>servicio</b> de BACnet: una petición cuyo nombre y forma fija la norma.",
      show: NET, state: { sup: 'on' }, badge: { sup: 'Who-Is' },
      flow: [{ path: ['sup', 'a'], kind: 'a todos' }, { path: ['sup', 'b'], kind: 'a todos' }],
      metrics: { Servicio: 'Who-Is' } },
    { name: 'I-Am', text: "Cada dispositivo responde <b>I-Am</b>, también en voz alta para todos, con su número de instancia. El puesto de supervisión ya sabe quién existe y en qué dirección encontrarlo, sin que nadie haya escrito nada a mano.",
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'I-Am 1001', b: 'I-Am 1002' },
      flow: [{ path: ['a', 'sup'], kind: 'a todos' }, { path: ['b', 'sup'], kind: 'a todos' }],
      metrics: { Servicio: 'I-Am', 'Dispositivos': '2' } },
    { name: 'Objetos', text: "En un dispositivo, todo está ordenado en <b>objetos</b>. Un objeto <i>Device</i> describe el propio equipo. Cada punto tiene el suyo: <i>Analog Input</i> (AI) para una sonda, <i>Analog Output</i> (AO) para una válvula, <i>Binary Input</i> (BI) para un contacto.",
      show: IN_A, state: { a: 'on' }, badge: { a: 'device 1001' } },
    { name: 'Propiedades', text: "Un objeto es una lista de <b>propiedades</b> con un nombre fijado por la norma. Para el objeto AI 1: su identificador, su nombre, su unidad y <i>Present_Value</i>, el valor medido en este momento.",
      show: [...IN_A, 'prop'], badge: { a: 'device 1001' }, cells: { obj: { '1,*': 'on' } } },
    { name: 'ReadProperty', text: "El puesto de supervisión hace su pregunta con el servicio <b>ReadProperty</b>: al dispositivo 1001, la propiedad Present_Value del objeto Analog Input 1. Un dispositivo, un objeto, una propiedad.",
      show: [...IN_A, 'prop'], state: { sup: 'on' }, badge: { sup: '¿AI 1, Present_Value?', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'on' } },
      flow: [{ path: ['sup', 'a'], kind: 'a uno solo' }],
      metrics: { Servicio: 'ReadProperty' } },
    { name: 'La respuesta', text: "El dispositivo devuelve 21.5, y la propiedad Units dice que son °C. La misma pregunta funciona con cualquier dispositivo BACnet: ReadProperty es el único servicio que todos deben saber atender.",
      show: [...IN_A, 'prop'], state: { sup: 'ok' }, badge: { sup: '21,5 °C', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'ok', '3,*': 'ok' } },
      flow: [{ path: ['a', 'sup'], kind: 'a uno solo' }],
      metrics: { 'Valor leído': ['21,5 °C', 'good'] } },
  ],
}
}
