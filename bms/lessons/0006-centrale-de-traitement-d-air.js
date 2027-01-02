// The scene of the lesson. The temperatures and valve positions are an invented example (a winter day, a summer day, a night of frost).
// P(u, v) is a place u across the screen and v down it. The air goes along the top row from outside to the heating coil, down the right side,
// then back along the bottom row to the room: four parts across fit a phone. The frost thermostat stands after the heating coil, beside the duct, named by its badge.
// The steps show the unit's own machine (the .3d.js beside this file). `air` is its physics: each coil brings the air closer to its water (60 °C on average, or 9 °C), in proportion to its valve,
// tuned so that 55 % makes 18 °C out of 5 °C and 70 % makes 16 °C out of 30 °C. A real coil does not answer in a straight line.
// Under 5 °C behind the hot coil (the factory setting of the Siemens QAF81) the frost thermostat trips: hot valve at 100 %, fan stopped, damper shut, three of the actions its data sheet lists. It resets by itself, as the QAF81.3 does.
{
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const air = ({ v, c, out }, r = {}) => {
  r.t1 = out + 13 / (0.55 * 55) * v / 100 * (60 - out)
  r.t2 = r.t1 - 14 / (0.7 * 21) * c / 100 * Math.max(0, r.t1 - 9)
  r.trip = r.t1 < 4.99
  r.valve = r.trip ? 100 : v
  return r
}
const deg = (t) => `${Math.round(t)} °C`.replace('-', '−')
const START = { v: 55, c: 0, out: 5, fan: 70, doors: 0, sweep: 0, foul: 0, see: 0 }
// Every parameter at each step: the machine keeps the value of the step before for one that is missing. `see` picks the words with a figure.
const unit = (set, rest) => ({ set: { ...START, ...set }, ...rest })
const AIR = ['ext', 'reg', 'fil', 'bc', 'bf', 'ven', 'sonde', 'piece']
window.SCENE = {
  machine: {
    file: '0006-centrale-de-traitement-d-air.3d.js', start: START, air,
    controls: [{ id: 'v', label: 'Válvula de calor', min: 0, max: 100, unit: '%' }, { id: 'c', label: 'Válvula de frío', min: 0, max: 100, unit: '%' }, { id: 'out', label: 'Exterior', min: -10, max: 35, unit: '°C' }],
    read: (p) => {
      const { t1, t2, trip, valve } = air(p), hot = `Válvula: ${valve} %`, both = { hot: `Calor: ${valve} %`, cold: `Frío: ${p.c} %` }, outside = deg(p.out), probe = `Sonda: ${trip ? '–' : deg(t2)}`
      return {
        metrics: { 'Aire exterior': deg(p.out), 'Aire impulsado': trip ? '–' : deg(t2) },
        tags: [{}, { in: outside, t1: deg(t1), hot }, { t1: deg(t1), probe: deg(t2), cold: `Válvula: ${p.c} %` }, { probe, hot }, { in: outside, probe, ...both, frost: trip ? 'Antihielo: alarma' : '' },
          { frost: trip ? 'Antihielo: alarma' : 'Antihielo: normal', hot, motor: trip ? 'Cerrada' : 'Abierta', drive: trip ? 'Paro' : 'Marcha', brain: trip ? `Tu orden: ${p.v} %` : '' }][p.see],
      }
    },
  },
  nodes: {
    ext: { at: P(0, 0), kind: 'cloud', color: 'blue', label: 'Exterior' },
    reg: { at: P(2.8, 0), kind: 'damper', color: 'grey', label: 'Compuerta' },
    fil: { at: P(5.6, 0), kind: 'filter', color: 'yellow', label: 'Filtro' },
    bc: { at: P(8.4, 0), kind: 'coil', color: 'red', label: 'Bat. calor' },
    gel: { at: P(6.6, 7.5), kind: 'thermostat', color: 'yellow' },
    bf: { at: P(8.4, 12), kind: 'coil', color: 'blue', label: 'Bat. frío' },
    ven: { at: P(4.9, 12), kind: 'fan', color: 'green', label: 'Ventilador' },
    sonde: { at: P(2.4, 12), kind: 'sensor', color: 'yellow', label: 'Sonda' },
    piece: { at: P(0, 12), kind: 'room', size: 0.9, label: 'Sala' },
  },
  links: [['ext', 'reg'], ['reg', 'fil'], ['fil', 'bc'], ['bc', 'bf'], ['bf', 'ven'], ['ven', 'sonde'], ['sonde', 'piece']],
  metrics: ['Aire exterior', 'Aire impulsado', 'Punto del BMS'],
  legend: { 'aire frío': '#2b6fd0', 'aire a 18 °C': '#8e44ad', 'aire caliente': '#d9302f', 'el BMS lo manda': '#f2961d', 'el BMS lo lee': '#22a065' },
  steps: [
    { name: 'Una sala que ventilar', text: "Treinta personas en una sala: hay que llevarles aire exterior. Pero fuera hay 5 °C y el aire viene cargado de polvo. Entre el exterior y la sala se coloca una <b>UTA</b>, unidad de tratamiento de aire (<i>air handling unit</i>). También oirás «climatizadora».",
      machine: unit({ doors: 1 }, { tags: { in: 'Exterior', probe: 'Impulsión' } }),
      show: ['ext', 'piece'], badge: { ext: '5 °C' },
      metrics: { 'Aire exterior': '5 °C', 'Aire impulsado': '–', 'Punto del BMS': '–' } },
    { name: 'La compuerta', text: "Primero, una <b>compuerta</b> (<i>damper</i>): lamas que abren o cierran la entrada de aire, movidas por un actuador. El BMS <b>manda</b> su apertura.",
      machine: unit({ sweep: 1 }, { zoom: 1.45, target: [-2.7, 0.15, -1], tags: { blade: 'Lamas', motor: 'Actuador' } }),
      show: ['ext', 'reg', 'piece'], state: { reg: 'on' }, badge: { ext: '5 °C', reg: 'abierta' },
      metrics: { 'Punto del BMS': 'salida' } },
    { name: 'El filtro', text: "El <b>filtro</b> retiene el polvo. Al ensuciarse frena el aire, y la presión pasa a ser mayor antes que después. Un presostato diferencial compara las dos y conmuta un contacto: el BMS <b>lee</b> «filtro sucio».",
      machine: unit({ foul: 1 }, { zoom: 1.6, target: [-2.3, 0.4, -1], tags: { gauge: 'Presostato', before: 'Antes', after: 'Después', filter: 'Filtro' } }),
      show: ['ext', 'reg', 'fil', 'piece'], state: { fil: 'on' }, badge: { ext: '5 °C', fil: 'limpio' },
      flow: [{ path: ['ext', 'reg', 'fil'] }],
      metrics: { 'Punto del BMS': 'entrada' } },
    { name: 'La batería de calor', text: "La <b>batería de calor</b> (<i>heating coil</i>): unos tubos por los que pasa agua caliente y que el aire atraviesa. El BMS <b>manda</b> la válvula de agua caliente: cuanto más la abre, más caliente sale el aire.",
      machine: unit({ see: 1 }, { zoom: 1.15, target: [-1, -0.35, -1] }),
      show: ['ext', 'reg', 'fil', 'bc', 'piece'], state: { bc: 'hot' }, badge: { ext: '5 °C', bc: 'válvula 55 %' },
      flow: [{ path: ['ext', 'reg', 'fil', 'bc'] }],
      metrics: { 'Punto del BMS': 'salida' } },
    { name: 'La batería de frío', text: "La <b>batería de frío</b> (<i>cooling coil</i>): lo mismo, con agua fría. El BMS también <b>manda</b> su válvula. Hoy es invierno: la mantiene cerrada.",
      machine: unit({ see: 2 }, { zoom: 1.15, target: [0.7, -0.35, -1] }),
      show: ['ext', 'reg', 'fil', 'bc', 'bf', 'piece'], state: { bc: 'hot', bf: 'off' }, badge: { ext: '5 °C', bc: 'válvula 55 %', bf: 'válvula 0 %' },
      flow: [{ path: ['ext', 'reg', 'fil', 'bc', 'bf'] }],
      metrics: { 'Punto del BMS': 'salida' } },
    { name: 'El ventilador', text: "El <b>ventilador</b> mueve el aire por toda la máquina y luego por los conductos. El BMS <b>manda</b> su marcha y su paro, y a menudo su velocidad, regulada para mantener una presión en el conducto.",
      machine: unit({}, { zoom: 1.7, target: [2.3, 0.35, -1], tags: { wheel: 'Rodete', drive: 'Motor' } }),
      show: ['ext', 'reg', 'fil', 'bc', 'bf', 'ven', 'piece'], state: { bc: 'hot', bf: 'off', ven: 'on' }, badge: { ext: '5 °C', bc: 'válvula 55 %', bf: 'válvula 0 %', ven: 'marcha 70 %' },
      flow: [{ path: ['ext', 'reg', 'fil', 'bc', 'bf', 'ven'] }],
      metrics: { 'Punto del BMS': 'salida' } },
    { name: 'La sonda de impulsión', text: "A la salida, una sonda <b>mide</b> la temperatura del aire impulsado. Ella cierra el lazo: el BMS ajusta las válvulas para mantener la consigna de impulsión, aquí 18 °C.",
      machine: unit({ see: 3 }, { tags: { brain: 'Controlador' } }),
      show: AIR, state: { bc: 'hot', bf: 'off', sonde: 'ok' }, badge: { ext: '5 °C', bc: 'válvula 55 %', bf: 'válvula 0 %', sonde: '18 °C' },
      flow: [{ path: AIR }],
      metrics: { 'Aire impulsado': '18 °C', 'Punto del BMS': 'entrada' } },
    { name: 'El verano', text: "Fuera, 30 °C. El mismo lazo trabaja al revés: válvula de calor cerrada, válvula de frío abierta. Las máquinas son las mismas, solo ha cambiado la orden.",
      machine: unit({ v: 0, c: 70, out: 30, see: 4 }),
      show: AIR, state: { bc: 'off', bf: 'on', sonde: 'ok', ext: 'hot' }, badge: { ext: '30 °C', bc: 'válvula 0 %', bf: 'válvula 70 %', sonde: '16 °C' },
      flow: [{ path: AIR }],
      metrics: { 'Aire exterior': '30 °C', 'Aire impulsado': '16 °C', 'Punto del BMS': 'salida' } },
    { name: 'Una noche de helada', text: "Fuera, −8 °C. Si el aire sigue demasiado frío después de la batería de calor, el agua de los tubos puede helarse y reventarlos. Un termostato antihielo lo detecta: el BMS abre la válvula de calor y genera una alarma. Aquí también para el ventilador y cierra la compuerta. Tu mando pide poco, pero <b>la seguridad pasa por delante</b>: la válvula va al 100 %. Sube el mando: desde el 45 %, el aire pasaría de 5 °C, la alarma se va y la máquina arranca.",
      machine: unit({ v: 10, out: -8, see: 5 }),
      state: { bc: 'hot', bf: 'off', gel: 'hot' }, badge: { ext: '−8 °C', bc: 'válvula 100 %', bf: 'válvula 0 %', gel: 'antihielo' },
      flow: [{ path: AIR }],
      metrics: { 'Aire exterior': ['−8 °C', 'bad'], 'Aire impulsado': '–', 'Punto del BMS': 'entrada' } },
    { name: 'Te toca', text: "Ponte en el lugar del BMS. Fuera, 0 °C. Lee la <b>sonda</b> y mueve la <b>válvula de calor</b> hasta impulsar a 18 °C. Después pon 28 °C fuera: ¿qué válvula hay que cerrar y cuál hay que abrir?",
      machine: unit({ out: 0, see: 4 }, { goal: { text: 'Objetivo: impulsar a 18 °C con una sola válvula.', test: (p) => { const { t2, trip } = air(p); return !trip && Math.abs(t2 - 18) <= 0.5 && (p.v === 0 || p.c === 0) }, done: 'Conseguido. Leer la sonda, corregir la válvula: es el lazo del BMS.' } }),
      show: AIR, state: { bc: 'hot', bf: 'off', sonde: 'ok' }, badge: { ext: '0 °C', bc: 'válvula 55 %', bf: 'válvula 0 %', sonde: '14 °C' },
      flow: [{ path: AIR }],
      metrics: { 'Aire exterior': '0 °C', 'Aire impulsado': '14 °C', 'Punto del BMS': 'salida' } },
  ],
}
}
