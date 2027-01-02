// The scene of the lesson. From the cited example (energieplus): −9 °C outside gives 80 °C water, 15 °C gives 35 °C, slopes 1.9 and 1.4.
// The values in between are computed here: water = 35 + slope × (15 − outside) + shift. The slope written 1,9 is 45 / 24 = 1.875, as in the source.
// Flat: one plot, the outside temperature across, the water temperature up, the law as a line. Under it, the outdoor sensor that reads the first and the valve that makes the second.
// The plot's own x starts at 0 (the engine puts the vertical axis at x = 0): a temperature t is drawn at t + 11, and the figures under the axis are written as text.
// On the machine (the .3d.js beside this file) the same line is a ruler over a house; water() and room() below serve the picture, the figures and the goal.
// The room follows the source's rule: 4 to 5 °C more water make 1 °C more in the room, 4.5 here. What each building needs is a line too: 1.9 in the example, 1.4 on its south side, 1.7 raised by 5 °C on its north side
// (the source's two complaints, with our 5 °C), and an invented 1.3 raised by 6 °C in the last step.
{
const OUT = [-9, -3, 3, 9, 15]
const exact = (slope) => slope - 0.025 * Math.max(0, 1 - Math.abs(slope - 1.9) / 0.1) // 1,9 is 45 / 24
const water = (out, slope, shift) => 35 + exact(slope) * (15 - out) + shift
const room = (out, { slope, shift, ns, nm }) => 20 + (water(out, slope, shift) - water(out, ns, nm)) / 4.5
const fine = (p) => OUT.every((out) => Math.abs(room(out, p) - 20) <= 0.5)
const LAWS = { f: () => 80, b: (t) => water(t, 1.9, 0), s: (t) => water(t, 1.4, 0), d: (t) => water(t, 1.9, 5) } // no law · 1.9 · lowered to 1.4 · 1.9 raised by 5 °C
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const X = (t) => t + 11
const line = (law, color = 'orange', dash = false) => ({ seg: [[X(-9), LAWS[law](-9)], [X(15), LAWS[law](15)]], color, dash })
// a point of a law; side 'start' writes its water temperature above it on the right, 'end' under it on the left, 'under' under it on the right: where the line is not
const dot = (law, t, color = 'orange', side = 'start') => [{ dot: [X(t), LAWS[law](t)], color }, { text: [X(t) + (side === 'end' ? -0.7 : 0.7), LAWS[law](t) + (side === 'start' ? 4.5 : side === 'end' ? -5 : -11)], label: `${Math.round(LAWS[law](t))} °C`, anchor: side === 'end' ? 'end' : 'start', color }]
const dots = (law, color, ts = OUT) => ts.flatMap((t) => dot(law, t, color, t > 9 ? 'end' : 'start'))
const deg = (t) => `${Math.round(t)} °C`, tenth = (t) => `${t.toFixed(1).replace('.', ',')} °C`

// Every step says everything: the machine keeps what a step leaves out.
// out, slope, shift: the sliders · ns, nm: the slope and shift this building needs · ghost: the line before, at 1,9 · pa, pb, pm: the pegs at −9 °C, at 15 °C, and the three between · draft: the points not decided yet · lab: the house stays in the middle
const ALL = { out: 3, slope: 1.9, shift: 0, ns: 1.9, nm: 0, ghost: 0, pa: 0, pb: 0, pm: 0, draft: 0, lab: 0 }

window.SCENE = {
  machine: {
    file: '0013-loi-d-eau.3d.js', water, room, fine, OUT,
    start: ALL,
    controls: [{ id: 'out', label: 'Exterior', min: -9, max: 15, unit: '°C' }, { id: 'slope', label: 'Pendiente', min: 1, max: 2.2, step: 0.1 }, { id: 'shift', label: 'Desplazamiento', min: -9, max: 9, unit: '°C' }],
    read: (p) => {
      const at = water(p.out, p.slope, p.shift)
      return { metrics: { Pendiente: p.draft ? '–' : String(p.slope).replace('.', ','), 'Agua con −9 °C fuera': deg(p.draft ? 80 : water(-9, p.slope, p.shift)), 'Agua con 15 °C fuera': p.draft === 1 ? '–' : deg(water(15, p.slope, p.shift)), Sala: tenth(room(p.out, p)) },
        tags: { water: `${p.lab ? 'Consigna' : 'Agua'}: ${deg(at)}`, room: p.lab ? '' : `Sala: ${tenth(room(p.out, p))}` } }
    },
  },
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [0, 28], y: [25, 100], ticks: { y: [40, 60, 80] }, axes: { y: 'agua, °C' },
      draw: [...OUT.map((t) => ({ text: [X(t), 20], label: `${t} °C`.replace('-', '−'), color: 'grey' })), { text: [X(3), 10.5], label: 'temperatura exterior' }] },
    sonde: { at: P(-2.6, 8.6), kind: 'sensor', color: 'yellow', label: 'Sonda exterior' },
    vanne: { at: P(2.6, 8.6), kind: 'valve3', color: 'grey', size: 0.8, label: 'Válvula 3 vías' },
  },
  legend: { 'agua y su curva': '#e8641f', 'antes': '#9a9a9a', 'sala a 20 °C': '#2e8b4a', 'demasiado calor': '#c4242a', 'demasiado frío': '#2563c9' },
  metrics: ['Pendiente', 'Agua con −9 °C fuera', 'Agua con 15 °C fuera', 'Sala'],
  steps: [
    { name: 'La misma agua toda la temporada', text: "De izquierda a derecha, la temperatura de fuera; en altura, la del agua que va a los radiadores. Aquí sale a 80 °C tanto si hiela como si hace suave. Pero la instalación está dimensionada para el día más frío: el resto de la temporada tiene el doble de la potencia necesaria, y las salas se sobrecalientan. Mueve la temperatura exterior y mira la sala.",
      machine: { set: { ...ALL, slope: 0, shift: 45, out: 9 } },
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'red'), ...dots('f', 'red', [-9, 3, 15])] },
      metrics: { Pendiente: '0', 'Agua con −9 °C fuera': '80 °C', 'Agua con 15 °C fuera': ['80 °C', 'bad'], Sala: '27,5 °C' } },
    { name: 'El día más frío', text: "Se conserva lo que funciona: el día más frío previsto, −9 °C en el ejemplo, hacen falta 80 °C para mantener las salas. Es el primer punto de la <b>curva de calefacción</b>; los demás días quedan por decidir.",
      machine: { set: { ...ALL, slope: 0, shift: 45, out: -9, pa: 1, draft: 1 }, tags: { peg: 'primer punto' } },
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9)] },
      metrics: { Pendiente: '–', 'Agua con 15 °C fuera': '–', Sala: '20,0 °C' } },
    { name: 'El día en que se para', text: "Segundo punto: con 15 °C fuera, las personas, la iluminación y el sol casi bastan. Ya no se calienta, y el agua está en su mínimo, 35 °C. Este punto se llama <b>límite de calefacción</b>. Pero con esa misma agua toda la temporada la casa se helaría: baja la temperatura exterior para verlo.",
      machine: { set: { ...ALL, slope: 0, shift: 0, out: 15, pa: 1, pb: 1, draft: 2 }, tags: { peg: 'primer punto', peg2: 'límite' } },
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9), ...dot('b', 15, 'orange', 'end')] },
      metrics: { 'Agua con 15 °C fuera': '35 °C' } },
    { name: 'Una recta entre los dos', text: "Entre esos dos puntos, una recta. Su <b>pendiente</b>: (80 − 35) / (15 − (−9)) = 1,9. Cada grado que se pierde fuera añade 1,9 °C al agua: 46 °C cuando hace 9 °C, 58 °C cuando hace 3 °C. La sala se queda a 20 °C con cualquier tiempo.",
      machine: { set: { ...ALL, pa: 1, pb: 1 } },
      show: ['plot', 'sonde'], chart: { plot: [line('b'), ...dots('b')] },
      metrics: { Pendiente: '1,9' } },
    { name: 'Demasiado calor en invierno: la pendiente', text: "Los ocupantes tienen demasiado calor cuando hiela, pero no en entretiempo. Se baja la pendiente, aquí a 1,4: la recta gira alrededor del punto suave. Con −9 °C el agua ya solo sale a 69 °C; con 15 °C no ha cambiado nada. Devuelve la pendiente a 1,9 y mira quién se queja: cuanto más hiela, más le sobra.",
      machine: { set: { ...ALL, out: -9, slope: 1.4, ns: 1.4, ghost: 1, pa: 1, pb: 1, pm: 1 }, slider: 'slope', tags: { pivot: 'gira aquí' } },
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), ...dot('b', -9, 'grey'), line('s'), ...dot('s', -9, 'orange', 'under'), ...dot('s', 15, 'orange', 'end')] },
      metrics: { Pendiente: '1,4', 'Agua con −9 °C fuera': '69 °C' } },
    { name: 'Demasiado frío en entretiempo: el desplazamiento', text: "Otra queja: hace fresco en entretiempo. Se sube toda la recta, aquí 5 °C: es el <b>desplazamiento paralelo</b>. El invierno sube con el resto, a 85 °C, así que después se retoca la pendiente para devolverlo a su sitio. Vuelve a 0 °C y mira: el frío está a la derecha, no donde hiela.",
      machine: { set: { ...ALL, out: 15, shift: 5, ns: 1.7, nm: 5, ghost: 1, pa: 1, pb: 1, pm: 1 }, slider: 'shift', tags: { screw: 'sube entera' } },
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), line('d'), ...dot('d', -9, 'red'), ...dot('d', 9), ...dot('d', 15, 'orange', 'end')] },
      metrics: { Pendiente: '1,9', 'Agua con −9 °C fuera': '85 °C', 'Agua con 15 °C fuera': '40 °C' } },
    { name: 'Una consigna, no una orden', text: "La sonda exterior lee 3 °C: la curva de calefacción responde 58 °C. No toca ninguna válvula, <b>calcula una consigna</b>. Un lazo PI mide la temperatura de impulsión y ajusta la válvula de tres vías para mantener esos 58 °C. Cambia el tiempo de fuera: el anillo salta a la nueva consigna, y el agua lo alcanza después, cuando la válvula ha girado.",
      machine: { set: { ...ALL, lab: 1 }, zoom: 1.72, target: [0.1, 2.05, 0], tags: { sensor: 'Sonda exterior', valve: 'Válvula', flow: 'Sonda de impulsión' } },
      state: { sonde: 'ok', vanne: 'ok' }, badge: { sonde: '3 °C', vanne: 'impulsión 58 °C' },
      chart: { plot: [line('b'), { seg: [[X(3), 25], [X(3), 58]], dash: true, color: 'ink' }, { seg: [[0, 58], [X(3), 58]], dash: true, color: 'ink' }, ...dot('b', 3)] },
      metrics: { 'Agua con −9 °C fuera': '80 °C', 'Agua con 15 °C fuera': '35 °C' } },
    { name: 'Te toca', text: "Otro edificio, que arranca con la pendiente de 1,9. Dos quejas: <b>calor cuando hiela</b> y <b>frío en entretiempo</b>. Retoca los dos ajustes hasta que las cinco personas estén a gusto, de −9 a 15 °C. En un edificio real se cambia un solo paso cada vez, y se espera un día o dos antes del siguiente.",
      machine: { set: { ...ALL, ns: 1.3, nm: 6 }, goal: { text: 'Objetivo: sala entre 19,5 y 20,5 °C con los cinco tiempos.', test: fine, done: 'Conseguido. El desplazamiento arregla el entretiempo; la pendiente, más baja, devuelve el día de hielo a su sitio.' } },
      show: ['plot', 'sonde'], chart: { plot: [line('b'), ...dot('b', -9), ...dot('b', 15, 'orange', 'end'), { text: [X(-5.5), 62], label: 'aquí, calor', color: 'red' }, { text: [X(11), 62], label: 'aquí, frío', color: 'blue' }] },
      metrics: { Pendiente: '1,9', Sala: '20,2 °C' } },
  ],
}
}
