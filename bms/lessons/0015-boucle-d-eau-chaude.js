// The scene of the lesson. From the cited source (energieplus): boiler water at 90 °C, a 90/70 regime in deep winter,
// and the mixing example 90 °C + 50 °C giving 70 °C. The valve positions, the last step's 28 °C and the 80 °C asked for in « Te toca » are an invented example.
// With the valve shut, what leaves it is the return as it is: both read 28 °C.
// The steps show the lesson's machine (the .3d.js beside this file): the whole loop in a building cut open. read() keeps the return's temperature of the step while the slider moves, as the example does.
// P(u, v) is a place u across the screen and v down it. The flow pipe is the top row (v = 0) and the right side, the return pipe the bottom row (v = 8.5) and the left side;
// c0, c1, c2 are the pipe's corners (the flow sensor stands on c0), and te the tee where the valve's second inlet leaves the return.
{
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const FLOW = { path: ['chaud', 'v3v', 'pompe', 'c0', 'c1', 'emet'], kind: '90 °C' }
const RETURN = { path: ['emet', 'te', 'c2', 'chaud'], kind: '70 °C' }
const MIXING = [{ path: ['chaud', 'v3v'], kind: '90 °C' }, { path: ['v3v', 'pompe', 'c0', 'c1', 'emet'], kind: '70 °C' }, { path: ['emet', 'te', 'c2', 'chaud'], kind: '50 °C' }, { path: ['te', 'v3v'], kind: '50 °C' }]
const SHORT = ['te', 'v3v', 'pompe', 'c0', 'c1', 'emet', 'te']
const PIPES = ['chaud', 'c0', 'c1', 'emet', 'te', 'c2']
const supply = (a, back) => (a * 90 + (100 - a) * back) / 100
const deg = (v) => `${String(Math.round(v * 10) / 10).replace('.', ',')} °C`
window.SCENE = {
  machine: {
    file: '0015-boucle-d-eau-chaude.3d.js',
    start: { a: 100, back: 70, run: 1, pipes: 1, follow: 0, say: 0 },
    controls: [{ id: 'a', label: 'Válvula, lado caldera', min: 0, max: 100, unit: '%' }, { id: 'back', label: 'Retorno', min: 30, max: 70, unit: '°C' }],
    read: ({ a, back, run, pipes, say }) => { // say: which figures are written on the model
      const to = deg(supply(a, back)), on = run && pipes
      return {
        metrics: { 'Impulsión a los emisores': on ? to : '–', Retorno: on ? deg(back) : '–', 'Válvula, lado caldera': pipes ? `${a} %` : '–', 'Caudal en los emisores': on ? '100 %' : pipes ? '0 %' : '–' },
        tags: { back: say === 1 || say === 3 ? `Retorno: ${deg(back)}` : '', supply: say === 1 ? `Impulsión: ${to}` : '', sensor: say === 3 ? `Sonda: ${to}` : '', valve: say === 3 ? `Válvula: ${a} %` : '', fromReturn: say === 2 ? `Retorno: ${deg(back)}` : '', mixed: say === 2 ? `Mezcla: ${to}` : '' },
      }
    },
  },
  nodes: {
    chaud: { at: P(0, 0), kind: 'boiler', color: 'red', label: 'Caldera' },
    v3v: { at: P(3, 0), kind: 'valve3', color: 'grey', label: '3 vías' },
    pompe: { at: P(5.7, 0), kind: 'pump', color: 'green', label: 'Bomba' },
    c0: { at: P(7.9, 0), kind: 'cell', size: 0.25, color: 'grey' },
    sonde: { at: P(7.9, 0), kind: 'sensor', color: 'yellow', label: 'Sonda' },
    c1: { at: P(7.9, 8.5), kind: 'cell', size: 0.25, color: 'grey' },
    emet: { at: P(5.7, 8.5), kind: 'radiator', color: 'red', label: 'Emisores' },
    te: { at: P(3, 8.5), kind: 'cell', size: 0.4, color: 'blue', label: 'Retorno' },
    c2: { at: P(0, 8.5), kind: 'cell', size: 0.25, color: 'grey' },
  },
  links: [['chaud', 'c0'], ['c0', 'c1'], ['c1', 'emet'], ['emet', 'te'], ['te', 'c2'], ['c2', 'chaud'], ['te', 'v3v']],
  legend: { '90 °C': '#d9302f', '70 °C': '#8e44ad', '50 °C': '#1d5fbf' },
  metrics: ['Impulsión a los emisores', 'Retorno', 'Válvula, lado caldera', 'Caudal en los emisores'],
  steps: [
    { name: 'El calor está en otro sitio', text: "La caldera produce agua a 90 °C en una sala técnica. Las salas que hay que calentar están en la otra punta del edificio, con sus <b>emisores</b>: radiadores, suelos radiantes, baterías de calor de UTA. Hay que llevar el calor de una a otros.",
      machine: { set: { pipes: 0, run: 0 }, tags: { boiler: 'Caldera', rooms: 'Radiadores' } },
      show: ['chaud', 'emet'], state: { emet: 'off' }, badge: { chaud: '90 °C' },
      metrics: { 'Impulsión a los emisores': '–', Retorno: '–', 'Válvula, lado caldera': '–' } },
    { name: 'Impulsión y retorno', text: "Dos tuberías forman un circuito cerrado. La <b>impulsión</b> lleva el agua caliente a los emisores; allí deja su calor y vuelve por el <b>retorno</b>, más fría, para calentarse de nuevo. Siempre gira la misma agua: sigue la gota marcada.",
      machine: { set: { follow: 1, say: 1 }, tags: { drop: 'la misma gota' } },
      show: PIPES, badge: { chaud: '90 °C', te: '70 °C' },
      metrics: { 'Impulsión a los emisores': '90 °C', Retorno: '70 °C' } },
    { name: 'La bomba', text: "Sola, el agua no se mueve. Una <b>bomba</b> (<i>circulador</i>) crea la diferencia de presión que la empuja por el circuito: su <b>rodete</b> toma el agua por el centro y la lanza hacia fuera. El BMS ordena su marcha y comprueba que gira de verdad.",
      machine: { zoom: 3.1, target: [0.82, 1.6, 0], tags: { wheel: 'Rodete', eye: 'Entra por el centro', motor: 'Motor, detrás' } },
      show: [...PIPES, 'pompe'], state: { pompe: 'on' }, badge: { chaud: '90 °C', te: '70 °C', pompe: 'marcha' },
      flow: [FLOW, RETURN] },
    { name: 'Bomba parada', text: "La caldera está a 90 °C y el paso está abierto, pero la bomba se ha parado: el agua se queda quieta en los tubos. Los emisores ya no reciben nada y se enfrían. Por eso el BMS no se fía de su orden y lee la <b>confirmación de marcha</b>.",
      machine: { set: { run: 0 }, tags: { pump: 'Bomba parada', boiler: '90 °C', rooms: 'Se enfrían' } },
      show: [...PIPES, 'pompe'], state: { pompe: 'hot', emet: 'off' }, badge: { chaud: '90 °C', pompe: 'paro' },
      metrics: { 'Impulsión a los emisores': '–', Retorno: '–', 'Caudal en los emisores': '0 %' } },
    { name: 'Entretiempo: demasiado calor', text: "Fuera hace suave, y los emisores siguen recibiendo agua a 90 °C: dan mucho más de lo que pierden las salas. Hace falta agua menos caliente en la impulsión, sin tocar la caldera.",
      machine: { set: { say: 1 }, tags: { rooms: 'Demasiado calor' } },
      show: [...PIPES, 'pompe'], state: { emet: 'hot' }, badge: { chaud: '90 °C', emet: 'exceso', pompe: 'marcha' },
      flow: [FLOW, RETURN],
      metrics: { 'Impulsión a los emisores': '90 °C' } },
    { name: 'La válvula de tres vías', text: "Una <b>válvula de tres vías</b> mezcladora tiene dos entradas y una salida. Toma una parte de agua de caldera a 90 °C y una parte de agua de retorno a 50 °C: mitad y mitad, salen 70 °C. Dentro gira un <b>sector</b>: al destapar una entrada, tapa la otra. Cuanto más se cierra por el lado de la caldera, más templada es la impulsión.",
      machine: { set: { a: 50, back: 50, say: 2 }, zoom: 2.1, target: [-1.1, 1.3, 0], tags: { fromBoiler: 'Caldera: 90 °C', sector: 'Sector' } },
      show: [...PIPES, 'pompe', 'v3v'], state: { v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', te: '50 °C' },
      flow: MIXING,
      metrics: { 'Impulsión a los emisores': '70 °C', Retorno: '50 °C', 'Válvula, lado caldera': '50 %' } },
    { name: 'La sonda de impulsión', text: "Justo después de la mezcla, una sonda sumergida en la tubería <b>mide</b> la temperatura de impulsión. El lazo está cerrado: el controlador la compara con la consigna, la que da la curva de calefacción, y corrige la válvula.",
      machine: { set: { a: 50, back: 50, say: 3 }, tags: { brain: 'Controlador' } },
      state: { sonde: 'ok', v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', sonde: '70 °C', te: '50 °C' },
      flow: MIXING },
    { name: 'Te toca', text: "Refresca fuera: la curva de calefacción pide ahora <b>80 °C</b> en la impulsión. Haz tú de controlador y mueve la válvula. Mira los radiadores: cambia el color del agua, no su velocidad. Prueba después con un retorno más frío: la misma apertura ya no basta.",
      machine: { set: { a: 50, back: 50, say: 3 }, goal: { text: 'Objetivo: 80 °C en la sonda.', test: ({ a, back }) => Math.abs(supply(a, back) - 80) <= 0.5, done: 'Conseguido. Con retorno a 50 °C: tres partes de agua de caldera por una de retorno.' } },
      state: { sonde: 'ok', v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', sonde: '70 °C', te: '50 °C' },
      flow: MIXING,
      metrics: { 'Impulsión a los emisores': '70 °C', Retorno: '50 °C', 'Válvula, lado caldera': '50 %', 'Caudal en los emisores': '100 %' } },
    { name: 'Válvula cerrada', text: "Ya no hace falta calor: la válvula se cierra por el lado de la caldera. La bomba sigue girando, pero el agua de los emisores vuelve a pasar por el retorno sin ver la caldera, y se enfría poco a poco. En el lado de la caldera ya no circula nada: algunas calderas no lo soportan.",
      machine: { set: { a: 0, back: 28, follow: 1, say: 1 }, tags: { still: 'Sin caudal', drop: 'la misma gota' } },
      show: ['chaud', 'v3v', 'pompe', 'c0', 'sonde', 'c1', 'emet', 'te'], state: { chaud: 'hot', sonde: 'ok' }, badge: { chaud: 'sin caudal', v3v: '0 %', sonde: '28 °C', te: '28 °C' },
      flow: [{ path: SHORT, kind: '50 °C' }],
      metrics: { 'Impulsión a los emisores': '28 °C', Retorno: '28 °C', 'Válvula, lado caldera': '0 %' } },
  ],
}
}
