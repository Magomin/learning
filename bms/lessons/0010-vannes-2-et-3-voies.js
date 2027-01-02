// The scene of the lesson. The port names (A, B, AB), the two uses (mixing, diverting) and the DN 25 valve of Kvs 10 come from the Siemens VVF42/VXF42 data sheet.
// The temperatures (70 °C, 40 °C, 55 °C) and the even split at mid-stroke are an invented example; 5 m³/h is our calculation with Kuphaldt's formula.
// The 3-way valve is its model: port A towards the boiler, AB towards the coil, B towards the return; each pipe carries its port's name, and the pipe of a closed port is not drawn.
// The coil's return pipe passes under the valve: part of it feeds B. The diverting step swaps the three outer nodes for three others at the same places, so the arrows point the other way.
// The steps on the 3-way valve show its machine (the .3d.js beside this file): a seat valve cut open, a drawing of the principle whose proportions are chosen to show both seats. Its share is a straight line, like the example.
// The 2-way valve of the last steps is another node at the same place.
{
  const MIX = ['depart', 'retour', 'batterie', 'vanne']
  const DIVERT = ['entree', 's1', 's2', 'vanne']
  const TWO = ['depart', 'batterie', 'v2']
  const deg = (v) => `${String(Math.round(v * 10) / 10).replace('.', ',')} °C`
  window.SCENE = {
    machine: {
      file: '0010-vannes-2-et-3-voies.3d.js',
      start: { a: 50, hot: 70, back: 40, reverse: 0 },
      controls: [{ id: 'a', label: 'Apertura de A', min: 0, max: 100, unit: '%' }, { id: 'hot', label: 'Impulsión', min: 40, max: 80, unit: '°C' }, { id: 'back', label: 'Retorno', min: 20, max: 40, unit: '°C' }],
      read: ({ a, hot, back, reverse }) => {
        const out = reverse ? hot : (a * hot + (100 - a) * back) / 100
        return { metrics: { 'Vía A': `${a} %`, 'Vía B': `${100 - a} %`, 'Vía AB': reverse ? 'entrada' : `sale a ${deg(out)}` },
          tags: reverse ? { A: 'A: salida', B: 'B: salida', AB: `AB: ${deg(hot)}` } : { A: `A: ${deg(hot)}`, B: `B: ${deg(back)}`, AB: `AB: ${deg(out)}` } }
      },
    },
    nodes: {
      depart: { at: [-4.4, 0], kind: 'boiler', size: 0.62, color: 'red', label: 'Impulsión' },
      s1: { at: [-4.4, 0], kind: 'radiator', color: 'grey', label: 'Salida 1' },
      vanne: { at: [0, 0], kind: 'valve3', color: 'grey', label: '3 vías' },
      v2: { at: [0, 0], kind: 'valve', color: 'grey', label: '2 vías' },
      batterie: { at: [4.4, 0], kind: 'coil', color: 'grey', label: 'Batería' },
      entree: { at: [4.4, 0], kind: 'pump', color: 'red', label: 'Entrada' },
      retour: { at: [0, 4.4], kind: 'cylinder', size: 0.7, color: 'blue', label: 'Retorno' }, // a pipe: no model
      s2: { at: [0, 4.4], kind: 'radiator', color: 'grey', label: 'Salida 2' },
    },
    links: [['depart', 'vanne', false, 'A'], ['vanne', 'batterie', false, 'AB'], ['retour', 'vanne', false, 'B'], ['batterie', 'retour'],
      ['entree', 'vanne', false, 'AB'], ['vanne', 's1', false, 'A'], ['vanne', 's2', false, 'B'], ['depart', 'v2'], ['v2', 'batterie']],
    metrics: ['Vía A', 'Vía B', 'Vía AB'],
    legend: { 'agua caliente': '#c4242a', 'agua de retorno': '#1d5fbf', 'agua mezclada': '#8e44ad' },
    steps: [
      { name: 'Tres bocas', text: "Una <b>válvula de 3 vías</b> tiene tres bocas: A, B y AB. AB es la vía común: lo que pasa por A y lo que pasa por B se encuentran ahí. Un solo vástago, empujado por el actuador, regula el reparto entre A y B.",
        show: MIX, badge: { depart: '70 °C', retour: '40 °C' }, machine: { set: { a: 50 }, tags: { plug: 'Obturador', stem: 'Vástago', motor: 'Actuador' } },
        metrics: { 'Vía A': '–', 'Vía B': '–', 'Vía AB': '–' } },
      { name: 'Todo por A', text: "Montaje en <b>mezcla</b>: el agua caliente llega por A, el agua ya enfriada que vuelve del circuito llega por B, y la mezcla sale por AB hacia la batería. Vástago al final de la carrera: A totalmente abierta, B cerrada. La batería recibe el agua de impulsión, a 70 °C.",
        machine: { set: { a: 100 }, tags: { plug: 'B cerrada' } },
        show: MIX, cut: ['retour>vanne'], state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'vanne', 'batterie'], kind: 'agua caliente' }, { path: ['batterie', 'retour'], kind: 'agua de retorno' }],
        metrics: { 'Vía A': '100 %', 'Vía B': '0 %', 'Vía AB': 'sale a 70 °C' } },
      { name: 'A media carrera', text: "El vástago se coloca a media carrera: A se cierra mientras B se abre en la misma medida. Mitad de agua a 70 °C, mitad a 40 °C: sale agua a 55 °C. El caudal en la batería sigue siendo el mismo, lo que cambia es su temperatura.",
        machine: { set: { a: 50 } },
        show: MIX, state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '55 °C' },
        flow: [{ path: ['depart', 'vanne'], kind: 'agua caliente' }, { path: ['batterie', 'retour', 'vanne'], kind: 'agua de retorno' }, { path: ['vanne', 'batterie'], kind: 'agua mezclada' }],
        metrics: { 'Vía A': '50 %', 'Vía B': '50 %', 'Vía AB': 'sale a 55 °C' } },
      { name: 'Todo por B', text: "En el otro extremo de la carrera, A está cerrada y B totalmente abierta. La batería ya solo recibe su propia agua de retorno, que da vueltas: no llega nada de calor de la impulsión.",
        machine: { set: { a: 0 }, tags: { plug: 'A cerrada' } },
        show: MIX, cut: ['depart>vanne'], state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C', batterie: '40 °C' },
        flow: [{ path: ['retour', 'vanne', 'batterie', 'retour'], kind: 'agua de retorno' }],
        metrics: { 'Vía A': '0 %', 'Vía B': '100 %', 'Vía AB': 'sale a 40 °C' } },
      { name: 'Te toca', text: "Impulsión a 70 °C, retorno a 40 °C. Mueve <b>la apertura de A</b> hasta sacar agua a 50 °C por AB. Prueba después con otra impulsión: la misma apertura ya no da la misma temperatura.",
        machine: { set: { a: 80 }, goal: { text: 'Objetivo: 50 °C en AB.', test: ({ a, hot, back }) => Math.abs((a * hot + (100 - a) * back) / 100 - 50) <= 0.5, done: 'Conseguido. Con 70 y 40 °C: un tercio de agua caliente, dos tercios de retorno.' } },
        show: MIX, state: { vanne: 'on' }, badge: { depart: '70 °C', retour: '40 °C' },
        flow: [{ path: ['depart', 'vanne'], kind: 'agua caliente' }, { path: ['batterie', 'retour', 'vanne'], kind: 'agua de retorno' }, { path: ['vanne', 'batterie'], kind: 'agua mezclada' }],
        metrics: { 'Vía A': '80 %', 'Vía B': '20 %', 'Vía AB': 'sale a 64 °C' } },
      { name: 'En reparto', text: "El mismo cuerpo de válvula puede montarse al revés, en <b>reparto</b>: el agua entra por AB y el vástago la reparte entre A y B. No se mezcla nada, un caudal se divide en dos. El fabricante leído aquí da la mezcla como uso preferente.",
        machine: { set: { a: 50, reverse: 1 } },
        show: DIVERT, state: { vanne: 'on' },
        flow: [{ path: ['entree', 'vanne', 's1'], kind: 'agua caliente' }, { path: ['entree', 'vanne', 's2'], kind: 'agua caliente' }],
        metrics: { 'Vía A': '50 %', 'Vía B': '50 %', 'Vía AB': 'entrada' } },
      { name: 'Dos vías', text: "Una <b>válvula de 2 vías</b> solo tiene el paso directo: no hay vía B. Al cerrarse estrangula el paso, como un grifo. Así que lo que varía es el <b>caudal</b>, y el agua que llega a la batería sigue a 70 °C.",
        show: TWO, state: { v2: 'on' }, badge: { depart: '70 °C', batterie: '70 °C' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'agua caliente' }],
        metrics: { 'Vía A': '60 %', 'Vía B': 'no hay', 'Vía AB': 'sale a 70 °C' } },
      { name: 'El Kvs', text: "El <b>Kvs</b> dice cuánto deja pasar una válvula totalmente abierta: m³/h de agua, cuando la presión difiere en 1 bar entre su entrada y su salida. Ejemplo de catálogo: una válvula DN 25 de Kvs 10 deja pasar 10 m³/h con 1 bar.",
        show: TWO, state: { v2: 'on' }, badge: { v2: 'Δp 1 bar', batterie: '10 m³/h' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'agua caliente' }],
        metrics: { 'Vía A': '100 %', 'Vía AB': '10 m³/h' } },
      { name: 'Menos presión', text: "El Kvs no es un caudal máximo: el caudal sigue la raíz cuadrada de la diferencia de presión. Con 0,25 bar, la misma válvula totalmente abierta solo deja pasar 10 × √0,25 = 5 m³/h. Y en cuanto se cierra un poco, su Kv baja por debajo del Kvs.",
        show: TWO, state: { v2: 'on' }, badge: { v2: 'Δp 0,25 bar', batterie: '5 m³/h' },
        flow: [{ path: ['depart', 'v2', 'batterie'], kind: 'agua caliente' }],
        metrics: { 'Vía AB': '5 m³/h' } },
    ],
  }
}
