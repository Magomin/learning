// The scene of the lesson. Object types, property names and services are those of BACnet;
// the devices, their instance numbers (1001 to 1004), the objects, their names and their values are an invented example.
// Every step shows the machine (the .3d.js beside this file); the flat drawing stays for a browser without 3D. DEVICES is what both controllers say of themselves: the machine writes its cards from it, `read` its figures.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The supervision on top, device A under it on the left, device B lower on the right.
// From the step that opens device A, B leaves the picture and two tables take its room: the objects of A, then the properties of its object AI 1.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
const NET = ['sup', 'a', 'b'], IN_A = ['sup', 'a', 'obj'], NET4 = [...NET, 'c', 'd']
const object = (id, type, what, ...lines) => ({ id, type, what, lines })
const DEVICES = [
  { objects: [
    object('Device', 'Device', 'el propio equipo', ['Object_Identifier', 'Device, 1001'], ['Object_Name', 'Ctrl_Sala'], ['Vendor_Name', 'Marca A'], ['Object_List', 'Device, AI 1, AO 1, BI 1']),
    object('AI 1', 'Analog Input', 'una sonda', ['Object_Identifier', 'AI, 1'], ['Object_Name', 'T_Sala'], ['Present_Value', '21.5'], ['Units', '°C']),
    object('AO 1', 'Analog Output', 'una válvula', ['Object_Identifier', 'AO, 1'], ['Object_Name', 'V_Radiador'], ['Present_Value', '40.0'], ['Units', '%']),
    object('BI 1', 'Binary Input', 'un contacto', ['Object_Identifier', 'BI, 1'], ['Object_Name', 'Ventana'], ['Present_Value', 'active'], ['Active_Text', 'abierta']) ] },
  { objects: [
    object('Device', 'Device', 'el propio equipo', ['Object_Identifier', 'Device, 1002'], ['Object_Name', 'Ctrl_Calor'], ['Vendor_Name', 'Marca B'], ['Object_List', 'Device, AI 1, AO 1, BI 1']),
    object('AI 1', 'Analog Input', 'una sonda', ['Object_Identifier', 'AI, 1'], ['Object_Name', 'T_Impulsion'], ['Present_Value', '48.0'], ['Units', '°C']),
    object('AO 1', 'Analog Output', 'una válvula', ['Object_Identifier', 'AO, 1'], ['Object_Name', 'V_Mezcla'], ['Present_Value', '65.0'], ['Units', '%']),
    object('BI 1', 'Binary Input', 'un contacto', ['Object_Identifier', 'BI, 1'], ['Object_Name', 'Caudal'], ['Present_Value', 'active'], ['Active_Text', 'hay caudal']) ] },
]
const READING = 'Read\u200bProperty' // may break there: the figure's box is narrow on a phone
const THING = { Device: 'Dispositivo', 'AI 1': 'Sonda', 'AO 1': 'Válvula', 'BI 1': 'Contacto' }
window.SCENE = {
  machine: {
    file: '0008-bacnet.3d.js', devices: DEVICES,
    start: { mode: 1, hi: 1002, dev: 1001, obj: 2, line: 3 },
    controls: [{ id: 'hi', label: 'Hasta', min: 1001, max: 1004 }, { id: 'dev', label: 'Dispositivo', min: 1001, max: 1002 }, { id: 'obj', label: 'Ficha', min: 1, max: 4 }, { id: 'line', label: 'Línea', min: 1, max: 4 }],
    read: ({ mode, hi, dev, obj, line }) => {
      const o = DEVICES[dev - 1001].objects[obj - 1], value = o.lines[line - 1][1], known = mode !== 9 || dev <= hi, tags = { thing: known ? THING[o.id] : '' }
      if (mode === 4) return { metrics: { Dispositivos: String(hi - 1000) } }
      if (mode === 5 || mode === 6) return { tags }
      if (mode === 7) return { metrics: { 'Valor leído': '…' }, tags }
      if (mode === 9) return { metrics: { Servicio: known ? READING : 'Who-Is', Dispositivos: String(hi - 1000), 'Valor leído': known ? value : '–' }, tags }
      return {}
    },
  },
  nodes: {
    sup: { at: Q(0, 0), kind: 'screen', size: 0.8, color: 'blue', label: 'Supervisión' },
    a: { at: Q(-140, 150), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador A' },
    b: { at: Q(115, 300), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador B' },
    c: { at: Q(-140, 300), kind: 'drive', color: 'grey', size: 0.9, label: 'Variador' },
    d: { at: Q(115, 150), kind: 'meter', color: 'grey', size: 0.9, label: 'Contador' },
    obj: { at: Q(115, 215), kind: 'matrix', cw: 100, rows: [['Device', 'el equipo'], ['AI 1', 'una sonda'], ['AO 1', 'una válvula'], ['BI 1', 'un contacto']], label: 'Objetos del device 1001' },
    prop: { at: Q(40, 395), kind: 'matrix', cw: 150, rows: [['Object_Identifier', 'AI, 1'], ['Object_Name', 'T_Sala'], ['Present_Value', '21.5'], ['Units', '°C']], label: 'Propiedades del objeto AI 1' },
  },
  links: [['sup', 'a', 'both'], ['sup', 'b', 'both'], ['a', 'obj'], ['sup', 'c', 'both'], ['sup', 'd', 'both']],
  metrics: ['Servicio', 'Dispositivos', 'Valor leído'],
  legend: { 'a todos': '#b7791f', 'a uno solo': '#1d5fbf', 'valor leído': '#2e7d32' },
  steps: [
    { name: 'Dos marcas, una pregunta', text: "El puesto de supervisión quiere la temperatura de una sala. Los controladores son de dos fabricantes, y cada uno ordena sus datos a su manera. <b>BACnet</b> les impone una misma manera de describirse y de hablarse.",
      machine: { set: { mode: 0 }, slider: 'none', zoom: 1.15, target: [0, 0.9, 0], tags: { sup: 'Supervisión', sw: 'Switch', probe: 'Sonda' } },
      show: NET,
      metrics: { Servicio: '–', 'Dispositivos': '0', 'Valor leído': '–' } },
    { name: 'Un dispositivo', text: "Para BACnet, cada equipo de la red es un <b>dispositivo</b> (<i>device</i>). Lleva un número de instancia, único en toda la red del edificio: es su apellido.",
      machine: { set: { mode: 1 }, slider: 'none', zoom: 1.15, target: [0, 0.9, 0], tags: { a: 'Dispositivo', b: 'Dispositivo' } },
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'device 1001', b: 'device 1002' } },
    { name: 'Who-Is', text: "El puesto de supervisión todavía no sabe quién está ahí. Envía a todos la pregunta <b>Who-Is</b>: «¿qué dispositivos están presentes?». Es un <b>servicio</b> de BACnet: una petición cuyo nombre y forma fija la norma.",
      machine: { set: { mode: 2 }, slider: 'none', zoom: 1.15, target: [0, 0.9, 0], tags: {} },
      show: NET, state: { sup: 'on' }, badge: { sup: 'Who-Is' },
      flow: [{ path: ['sup', 'a'], kind: 'a todos' }, { path: ['sup', 'b'], kind: 'a todos' }],
      metrics: { Servicio: 'Who-Is' } },
    { name: 'I-Am', text: "Cada dispositivo responde <b>I-Am</b>, también en voz alta para todos, con su número de instancia. El puesto de supervisión ya sabe quién existe y en qué dirección encontrarlo, sin que nadie haya escrito nada a mano.",
      machine: { set: { mode: 3 }, slider: 'none', zoom: 1.15, target: [0, 0.9, 0], tags: {} },
      show: NET, state: { a: 'on', b: 'on' }, badge: { a: 'I-Am 1001', b: 'I-Am 1002' },
      flow: [{ path: ['a', 'sup'], kind: 'a todos' }, { path: ['b', 'sup'], kind: 'a todos' }],
      metrics: { Servicio: 'I-Am', 'Dispositivos': '2' } },
    { name: 'Solo un rango', text: "Llegan dos equipos más, un variador y un contador. En una red grande, un Who-Is a secas hace hablar a todos. Por eso puede llevar un <b>rango</b> de números de instancia: la pregunta sigue llegando a todos, pero solo responden los que están dentro. Sube el límite: ¿cuántos I-Am vuelven?",
      machine: { set: { mode: 4, hi: 1002 }, slider: 'hi', zoom: 1.15, target: [0, 0.9, 0], tags: { c: 'Variador', d: 'Contador' } },
      show: NET4, state: { a: 'on', b: 'on', c: 'off', d: 'off' }, badge: { sup: 'Who-Is 1001–1002', a: 'I-Am 1001', b: 'I-Am 1002' },
      flow: [{ path: ['a', 'sup'], kind: 'a todos' }, { path: ['b', 'sup'], kind: 'a todos' }],
      metrics: { Servicio: 'Who-Is, I-Am', 'Dispositivos': '2' } },
    { name: 'Objetos', text: "En un dispositivo, todo está ordenado en <b>objetos</b>. Un objeto <i>Device</i> describe el propio equipo. Cada punto tiene el suyo: <i>Analog Input</i> (AI) para una sonda, <i>Analog Output</i> (AO) para una válvula, <i>Binary Input</i> (BI) para un contacto.",
      machine: { set: { mode: 5, obj: 1 }, slider: 'obj', tags: {} },
      show: IN_A, state: { a: 'on' }, badge: { a: 'device 1001' } },
    { name: 'Propiedades', text: "Un objeto es una lista de <b>propiedades</b> con un nombre fijado por la norma. Para el objeto AI 1: su identificador, su nombre, su unidad y <i>Present_Value</i>, el valor medido en este momento.",
      machine: { set: { mode: 6, obj: 2 }, slider: 'obj', tags: {} },
      show: [...IN_A, 'prop'], badge: { a: 'device 1001' }, cells: { obj: { '1,*': 'on' } } },
    { name: 'ReadProperty', text: "El puesto de supervisión hace su pregunta con el servicio <b>ReadProperty</b>: al dispositivo 1001, la propiedad Present_Value del objeto Analog Input 1. Un dispositivo, un objeto, una propiedad.",
      machine: { set: { mode: 7, obj: 2, line: 3 }, slider: 'line', tags: {} },
      show: [...IN_A, 'prop'], state: { sup: 'on' }, badge: { sup: '¿AI 1, Present_Value?', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'on' } },
      flow: [{ path: ['sup', 'a'], kind: 'a uno solo' }],
      metrics: { Servicio: READING } },
    { name: 'La respuesta', text: "El dispositivo devuelve 21.5, y la propiedad Units dice que son °C. La misma pregunta funciona con cualquier dispositivo BACnet: ReadProperty es el único servicio que todos deben saber atender.",
      machine: { set: { mode: 8, obj: 2, line: 3 }, slider: 'none', tags: {} },
      show: [...IN_A, 'prop'], state: { sup: 'ok' }, badge: { sup: '21,5 °C', a: 'device 1001' }, cells: { obj: { '1,*': 'on' }, prop: { '2,*': 'ok', '3,*': 'ok' } },
      flow: [{ path: ['a', 'sup'], kind: 'a uno solo' }],
      metrics: { 'Valor leído': '21,5 °C' } },
    { name: 'Te toca', text: "Empiezas de cero: el Who-Is solo pregunta por el 1001. La supervisión quiere saber cuánto está abierta la válvula de mezcla, <i>V_Mezcla</i>. Descubre al dispositivo que la tiene, encuentra su <b>ficha</b> y pide la <b>línea</b> que da el valor.",
      machine: { set: { mode: 9, hi: 1001, dev: 1001, obj: 1, line: 2 }, tags: {}, goal: { text: 'Objetivo: leer la apertura de V_Mezcla.', test: ({ hi, dev, obj, line }) => hi >= 1002 && dev === 1002 && obj === 3 && line === 3, done: 'Conseguido: 65.0, en %. El 1001 también tiene un AO 1: sin el dispositivo, el objeto no basta.' } },
      show: NET, state: { sup: 'on' }, badge: { sup: '¿V_Mezcla?', a: 'device 1001', b: '¿quién?' },
      flow: [{ path: ['sup', 'a'], kind: 'a todos' }, { path: ['sup', 'b'], kind: 'a todos' }],
      metrics: { Servicio: READING, 'Dispositivos': '1', 'Valor leído': 'Ctrl_Sala' } },
  ],
}
}
