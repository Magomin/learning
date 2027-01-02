// The scene of the lesson. From the cited source (energieplus): boiler water at 90 °C, a 90/70 regime in deep winter,
// and the mixing example 90 °C + 50 °C giving 70 °C. The valve positions and the last step's temperatures are an invented example.
// P(u, v) is a place u across the screen and v down it. The flow pipe is the top row (v = 0) and the right side, the return pipe the bottom row (v = 8.5) and the left side;
// c0, c1, c2 are the pipe's corners (the flow sensor stands on c0), and te the tee where the valve's second inlet leaves the return.
{
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const FLOW = { path: ['chaud', 'v3v', 'pompe', 'c0', 'c1', 'emet'], kind: 'agua de caldera' }
const RETURN = { path: ['emet', 'te', 'c2', 'chaud'], kind: 'agua de retorno' }
const MIXED = { path: ['te', 'v3v'], kind: 'agua de retorno' }
const SHORT = ['te', 'v3v', 'pompe', 'c0', 'c1', 'emet', 'te']
const PIPES = ['chaud', 'c0', 'c1', 'emet', 'te', 'c2']
window.SCENE = {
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
  legend: { 'agua de caldera': '#d9534f', 'agua de retorno': '#4a7fd1' },
  metrics: ['Impulsión a los emisores', 'Retorno', 'Válvula, lado caldera'],
  steps: [
    { name: 'El calor está en otro sitio', text: "La caldera produce agua a 90 °C en una sala técnica. Las salas que hay que calentar están en la otra punta del edificio, con sus <b>emisores</b>: radiadores, suelos radiantes, baterías de calor de UTA. Hay que llevar el calor de una a otros.",
      show: ['chaud', 'emet'], state: { emet: 'off' }, badge: { chaud: '90 °C' },
      metrics: { 'Impulsión a los emisores': '–', Retorno: '–', 'Válvula, lado caldera': '–' } },
    { name: 'Impulsión y retorno', text: "Dos tuberías forman un circuito cerrado. La <b>impulsión</b> lleva el agua caliente a los emisores; allí deja su calor y vuelve por el <b>retorno</b>, más fría, para calentarse de nuevo. Siempre gira la misma agua.",
      show: PIPES, badge: { chaud: '90 °C', te: '70 °C' },
      metrics: { 'Impulsión a los emisores': '90 °C', Retorno: '70 °C' } },
    { name: 'La bomba', text: "Sola, el agua no se mueve. Una <b>bomba</b> (<i>circulador</i>) crea la diferencia de presión que la empuja por el circuito. El BMS ordena su marcha y comprueba que gira de verdad.",
      show: [...PIPES, 'pompe'], state: { pompe: 'on' }, badge: { chaud: '90 °C', te: '70 °C', pompe: 'marcha' },
      flow: [FLOW, RETURN] },
    { name: 'Entretiempo: demasiado calor', text: "Fuera hace suave, y los emisores siguen recibiendo agua a 90 °C: dan mucho más de lo que pierden las salas. Hace falta agua menos caliente en la impulsión, sin tocar la caldera.",
      show: [...PIPES, 'pompe'], state: { emet: 'hot' }, badge: { chaud: '90 °C', emet: 'exceso', pompe: 'marcha' },
      flow: [FLOW, RETURN],
      metrics: { 'Impulsión a los emisores': ['90 °C', 'bad'] } },
    { name: 'La válvula de tres vías', text: "Una <b>válvula de tres vías</b> mezcladora tiene dos entradas y una salida. Toma una parte de agua de caldera a 90 °C y una parte de agua de retorno a 50 °C: mitad y mitad, salen 70 °C. Cuanto más se cierra por el lado de la caldera, más templada es la impulsión.",
      show: [...PIPES, 'pompe', 'v3v'], state: { v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', te: '50 °C' },
      flow: [FLOW, RETURN, MIXED],
      metrics: { 'Impulsión a los emisores': ['70 °C', 'good'], Retorno: '50 °C', 'Válvula, lado caldera': '50 %' } },
    { name: 'La sonda de impulsión', text: "Justo después de la mezcla, una sonda sumergida en la tubería <b>mide</b> la temperatura de impulsión. El lazo está cerrado: el controlador la compara con la consigna, la que da la curva de calefacción, y corrige la válvula.",
      state: { sonde: 'ok', v3v: 'on' }, badge: { chaud: '90 °C', v3v: '50 %', sonde: '70 °C', te: '50 °C' },
      flow: [FLOW, RETURN, MIXED] },
    { name: 'Válvula cerrada', text: "Ya no hace falta calor: la válvula se cierra por el lado de la caldera. La bomba sigue girando, pero el agua de los emisores vuelve a pasar por el retorno sin ver la caldera, y se enfría poco a poco. En el lado de la caldera ya no circula nada: algunas calderas no lo soportan.",
      show: ['chaud', 'v3v', 'pompe', 'c0', 'sonde', 'c1', 'emet', 'te'], state: { chaud: 'hot', sonde: 'ok' }, badge: { chaud: 'sin caudal', v3v: '0 %', sonde: '30 °C', te: '28 °C' },
      flow: [{ path: SHORT, kind: 'agua de retorno' }],
      metrics: { 'Impulsión a los emisores': '30 °C', Retorno: '28 °C', 'Válvula, lado caldera': '0 %' } },
  ],
}
}
