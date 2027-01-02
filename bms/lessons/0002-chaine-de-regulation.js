// The scene of the lesson. Every figure (10 °C, 22 °C, 8 V, 80 %) is an invented example.
// The nodes stand in a ring: along x the air, the coil and the probe (top left to bottom right on screen), along y the coil and its valve, the probe and the controller; the hot water comes to the valve from below. The ring is narrow so that the drawing is as tall as it is wide on a phone.
// The pipe from the hot water to the valve is there from the start; the one from the valve to the coil is drawn once the valve opens.
// The actuator (servo, "M") is a prism drawn over the actuator of the valve model: same place, raised to where that box starts.
// On the machine (the .3d.js beside this file) the same installation is computed by state(), which the 3D reads too: picture and figures come from one place.
// state() gives back the figures of the text: the coil adds 24 °C per whole opening, its metal takes 41 s to warm up (8 V held for 30 s: 20 °C), the order is 2/3 V per °C of error
// plus what has added up over 41 s (12 °C: 8 V; 3 °C: 7 V; at rest with 10 °C outside: 5 V). Simplified: the actuator and the probe follow at once.
{ // a block: these names must not leak, the home loads several lessons' scenes on one page
const SET = 22, GAIN = 24, WARM = 41, KP = 20 / 3, END = 180, DT = 0.25
const lim = (x) => Math.max(0, Math.min(100, x))
// out: outside; v: the order given by hand, in volts; t: seconds since the order (by hand) or since the outside left 10 °C (loop closed); moves: the valve follows the order
const state = ({ out, v, t, calc, auto, moves }) => {
  let T, u, heat
  if (auto > 0.5) {
    let air = 10, sum = 50; heat = 50
    for (let s = 0; ; s += DT) {
      T = air + GAIN * heat / 100
      u = lim(sum + KP * (SET - T))
      if (s >= t) break
      if (u > 0 && u < 100) sum += KP * (SET - T) * DT / WARM
      heat += (u - heat) * DT / WARM; air += (out - air) * DT / 16
    }
  } else {
    heat = moves > 0.5 ? 10 * v * (1 - Math.exp(-t / WARM)) : 0
    T = out + GAIN * heat / 100
    u = calc > 0.5 ? lim(KP * (SET - T)) : 10 * v
  }
  return { T, error: SET - T, volts: u / 10, open: auto > 0.5 || moves > 0.5 ? u : 0, heat }
}
const num = (x) => String(Math.round(x * 10) / 10).replace('.', ',').replace('-', '−')
const deg = (x) => `${num(Math.round(x))} °C`
// the machine keeps what a step does not set, so START says everything
// has: how many links are in place (1 coil, valve and actuator; 2 the probe; 3 its wire and the controller; 4 the wire of the order)
// focus: the link in full colour (1 air and coil, 2 probe, 3 controller, 4 actuator, 5 valve and water, 8 all); from, to: the stretch of the loop the pulse runs (0 probe, 1 controller, 2 actuator, 3 valve, 4 coil, 5 probe again)
const START = { out: 10, v: 8, t: END, calc: 1, auto: 0, moves: 0, has: 4, focus: 8, from: 0, to: 0 }
const LOOP = { auto: 1, from: 0, to: 5 }
const COLD = 'aire frío', WARMED = 'aire templado', WATER = 'agua caliente', SIGNAL = 'señal eléctrica'

window.SCENE = {
  machine: {
    file: '0002-chaine-de-regulation.3d.js', state, SET, num, deg,
    start: START,
    controls: [{ id: 'out', label: 'Exterior', min: -2, max: 20, unit: '°C' }, { id: 'v', label: 'Orden', min: 0, max: 10, step: 0.5, unit: 'V' }, { id: 't', label: 'Tiempo', min: 0, max: END, unit: 's' }],
    read: (p) => {
      const s = state(p), open = `${Math.round(s.open)} %`
      return { metrics: { 'Aire exterior': deg(p.out), 'Aire de impulsión': deg(s.T), 'Válvula': open },
        tags: { out: `Fuera: ${deg(p.out)}`, probe: `${p.has < 2 ? 'Sale' : 'Sonda'}: ${deg(s.T)}`, ...(p.has > 3 ? { order: `Orden: ${num(s.volts)} V` } : {}), ...(p.focus > 4 ? { valve: `Válvula: ${open}` } : {}) } }
    },
  },
  nodes: {
    air: { at: [-2.4, 1.7], kind: 'cloud', size: 0.9, color: 'blue', label: 'Aire exterior' },
    bat: { at: [1.7, 1.7], kind: 'coil', color: 'red', label: 'Batería' },
    sonde: { at: [5.1, 1.7], kind: 'sensor', color: 'yellow', label: 'Sonda' },
    auto: { at: [5.3, 5.5], kind: 'controller', color: 'green', label: 'Controlador' },
    vanne: { at: [1.7, 5.5], kind: 'valve', color: 'grey', label: 'Válvula' },
    servo: { at: [1.7, 5.5, 0.92], dims: [0.57, 0.57, 0.47], color: 'green', text: 'M' },
    eau: { at: [5, 9], kind: 'boiler', size: 0.8, color: 'red', label: 'Agua caliente' },
  },
  links: [['eau', 'vanne'], ['vanne', 'bat'], ['air', 'bat'], ['bat', 'sonde'], ['sonde', 'auto'], ['auto', 'vanne']],
  metrics: ['Aire exterior', 'Aire de impulsión', 'Válvula'],
  legend: { [COLD]: '#1d5fbf', [WARMED]: '#8e44ad', [WATER]: '#c4242a', [SIGNAL]: '#d98a00' },
  steps: [
    { name: 'Un aire demasiado frío', text: "Un aire a 10 °C atraviesa una <b>batería de calor</b>: un radiador colocado en el conducto, hecho de tubos por los que puede pasar agua caliente. La válvula está cerrada y la batería, fría: el aire sale a 10 °C. Lo queremos a 22 °C. Mueve el exterior: sale siempre como ha entrado.",
      machine: { set: { has: 1 }, tags: { coil: 'Batería' } },
      show: ['air', 'bat', 'vanne', 'servo', 'eau'], cut: ['vanne>bat'], badge: { air: '10 °C' },
      flow: [{ path: ['air', 'bat'], kind: COLD }],
      metrics: { 'Aire exterior': '10 °C', 'Aire de impulsión': '10 °C', 'Válvula': '0 %' } },
    { name: 'La sonda mide', text: "Después de la batería, una <b>sonda</b> (<i>sensor</i>): una pequeña resistencia eléctrica cuyo valor cambia con la temperatura. Lo único que hace es medir. Mueve el exterior: la lectura va detrás, y nada la corrige.",
      machine: { set: { has: 2, focus: 2 }, tags: { chip: 'Resistencia' } },
      show: ['air', 'bat', 'vanne', 'servo', 'eau', 'sonde'], cut: ['vanne>bat'], state: { sonde: 'on' }, badge: { air: '10 °C', sonde: '10 °C' },
      flow: [{ path: ['air', 'bat', 'sonde'], kind: COLD }] },
    { name: 'El controlador compara', text: "La medida llega por un cable al <b>controlador</b> (<i>controller</i>). Este la compara con la temperatura deseada, la <b>consigna</b>: 22 − 10 = 12 °C de diferencia, el <b>error</b>. Falta calor. Cuanto más frío fuera, mayor el error.",
      machine: { set: { has: 3, focus: 3, from: 0, to: 1 }, tags: { brain: 'Controlador' } },
      cut: ['vanne>bat'], state: { auto: 'on' }, badge: { air: '10 °C', sonde: '10 °C', auto: 'error 12 °C' },
      flow: [{ path: ['air', 'bat', 'sonde'], kind: COLD }, { path: ['sonde', 'auto'], kind: SIGNAL }] },
    { name: 'Una orden al actuador', text: "Sobre la válvula va montado un <b>actuador</b> (<i>actuator</i>): un pequeño motor eléctrico que gira o empuja su vástago. El controlador le envía una tensión entre 0 y 10 V: 0 V, cerrada; 10 V, abierta del todo. Aquí, 8 V. A más error, más voltios.",
      machine: { set: { focus: 4, from: 1, to: 2 }, tags: { motor: 'Actuador' } },
      cut: ['vanne>bat'], state: { servo: 'on' }, badge: { air: '10 °C', sonde: '10 °C', servo: '8 V' },
      flow: [{ path: ['air', 'bat', 'sonde'], kind: COLD }, { path: ['sonde', 'auto', 'servo'], kind: SIGNAL }] },
    { name: 'La válvula se abre', text: "El actuador lleva la válvula al 80 % de apertura. El agua caliente pasa por los tubos de la batería, que se calienta. Mueve la orden: 0 V cierra, 10 V abre del todo. El aire aún no ha tenido tiempo de cambiar.",
      machine: { set: { calc: 0, moves: 1, t: 0, focus: 5, from: 2, to: 4 }, tags: { motor: 'Actuador' }, slider: 'v' },
      state: { bat: 'hot' }, badge: { air: '10 °C', sonde: '10 °C', servo: '80 %' },
      flow: [{ path: ['air', 'bat', 'sonde'], kind: COLD }, { path: ['eau', 'vanne', 'bat'], kind: WATER }],
      metrics: { 'Válvula': '80 %' } },
    { name: 'El aire se calienta', text: "El aire toma el calor de los tubos al atravesarlos. La sonda, colocada después, ve subir la temperatura: 20 °C a los 30 segundos. Avanza el tiempo: si la orden se quedara en 8 V, el aire pasaría de largo los 22 °C.",
      machine: { set: { calc: 0, moves: 1, t: 30, focus: 1, from: 4, to: 5 }, slider: 't' },
      state: { bat: 'hot', sonde: 'on' }, badge: { air: '10 °C', sonde: '20 °C', servo: '80 %' },
      flow: [{ path: ['air', 'bat'], kind: COLD }, { path: ['bat', 'sonde'], kind: WARMED }, { path: ['eau', 'vanne', 'bat'], kind: WATER }],
      metrics: { 'Aire de impulsión': '20 °C' } },
    { name: 'El lazo se cierra', text: "El error disminuye, así que el controlador baja su orden: 5 V, válvula al 50 %. Medida, decisión, acción, y la acción cambia la medida: es un <b>lazo cerrado</b> (<i>closed loop</i>). Mueve el exterior: la válvula busca otro sitio y el aire sigue a 22 °C.",
      machine: { set: LOOP },
      state: { bat: 'hot', sonde: 'ok' }, badge: { air: '10 °C', sonde: '22 °C', servo: '5 V → 50 %' },
      flow: [{ path: ['air', 'bat'], kind: COLD }, { path: ['bat', 'sonde'], kind: WARMED }, { path: ['eau', 'vanne', 'bat'], kind: WATER }, { path: ['sonde', 'auto', 'servo'], kind: SIGNAL }],
      metrics: { 'Aire de impulsión': '22 °C', 'Válvula': '50 %' } },
    { name: 'Fuera está helando', text: "El aire exterior cae a 2 °C. Nadie tiene que hacer nada: la sonda ve bajar el aire de impulsión y el controlador vuelve a abrir la válvula. El lazo corrige lo que no había previsto. Avanza el tiempo: el error crece, la válvula abre más y el aire vuelve a 22 °C.",
      machine: { set: { ...LOOP, out: 2, t: 8 }, slider: 't' },
      state: { bat: 'hot', air: 'on', sonde: 'hot' }, badge: { air: '2 °C', sonde: '19 °C', servo: '7 V → 70 %' },
      flow: [{ path: ['air', 'bat'], kind: COLD }, { path: ['bat', 'sonde'], kind: WARMED }, { path: ['eau', 'vanne', 'bat'], kind: WATER }, { path: ['sonde', 'auto', 'servo'], kind: SIGNAL }],
      metrics: { 'Aire exterior': '2 °C', 'Aire de impulsión': '19 °C', 'Válvula': '70 %' } },
    { name: 'Te toca', text: "Ahora el controlador eres tú: está en manual y solo envía la orden que le pones. Fuera hay 4 °C y el aire sale frío. Lee el error, cambia <b>la orden</b> y mira lo que mide la sonda, hasta que el error sea cero. Deja el tiempo al final: así ves el resultado ya estable.",
      machine: { set: { calc: 0, moves: 1, v: 3, out: 4, from: 1, to: 5 },
        goal: { text: 'Objetivo: aire de impulsión estable a 22 °C, con 4 °C fuera.', test: (p) => p.out === 4 && p.t >= 150 && Math.round(state(p).T) === SET, done: 'Conseguido. Cambia ahora el exterior: tu orden ya no vale y nadie la corrige. Eso es lo que el lazo cerrado hace por ti.' } },
      cut: ['sonde>auto'], state: { auto: 'on', bat: 'hot' }, badge: { air: '4 °C' },
      flow: [{ path: ['air', 'bat'], kind: COLD }, { path: ['eau', 'vanne', 'bat'], kind: WATER }, { path: ['auto', 'servo'], kind: SIGNAL }],
      metrics: { 'Aire exterior': '4 °C', 'Aire de impulsión': '11 °C', 'Válvula': '30 %' } },
  ],
}
}
