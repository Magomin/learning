// The scene of the lesson. Every temperature is an invented example, made coherent with one toy room:
// it settles at 15 °C + 0.1 °C per % of valve, so holding 21 °C takes 60 %; the proportional gain is 30 % per °C.
// Top: the room temperature over time, one point every few minutes, and the setpoint as a dashed line. Under it: the valve, and the two parts (P, I) its opening is made of.
// The 18 % of step 6 is the same rule applied to the 0.6 °C still missing; the I part has no figure there, so it is an arrow, not a bar.
{ // a block: these names must not leak, the home loads several lessons' scenes on one page
const RUNS = {
  a: [18, 19.5, 21, 22, 21, 20, 21, 22], // on/off, thresholds 20.5 and 21.5 °C
  p: [18, 18.8, 19.2, 19.4, 19.5, 19.5], // proportional only: stops 1.5 °C short
  i: [18, 19, 19.8, 20.4, 20.8, 21, 21], // proportional + integral
}
const fr = (t) => t.toFixed(1).replace('.', ',') + ' °C'
// P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
const P = (h, v) => [(v + h) / 2, (v - h) / 2]
// the room's curve up to its n-th point; the last point carries its temperature
const curve = (run, n, color = 'blue') => [{ curve: RUNS[run].slice(0, n).map((t, k) => [k, t]), color: 'blue' }, { dot: [n - 1, RUNS[run][n - 1]], color, label: fr(RUNS[run][n - 1]) }]
const peak = (k) => ({ dot: [k, RUNS.a[k]], color: 'red', label: `${RUNS.a[k]} °C` })
const THRESHOLDS = [{ seg: [[-0.3, 21.5], [7.7, 21.5]], dash: true, color: 'grey' }, { text: [0.5, 22.35], label: 'corta a 21,5', color: 'grey', anchor: 'start' },
  { seg: [[-0.3, 20.5], [7.7, 20.5]], dash: true, color: 'grey' }, { text: [5.5, 19.45], label: 'reabre a 20,5', color: 'grey' }]
const part = (x, value, name, color) => ({ bar: [x, value], width: 0.8, color, label: `${name} ${value} %` })

window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [-0.3, 7.7], y: [17.4, 22.8], ticks: { y: [18, 19, 20, 21, 22] }, axes: { x: 'tiempo', y: '°C' },
      draw: [{ seg: [[-0.3, 21], [7.7, 21]], dash: true, color: 'ink' }, { text: [-0.1, 21.22], label: 'consigna', anchor: 'start' }] },
    vanne: { at: P(-2.5, 7.4), kind: 'valve', size: 0.9, color: 'grey', label: 'Válvula' },
    parts: { at: P(1.9, 10), kind: 'chart', w: 3.4, h: 2.6, x: [0, 3], y: [0, 100], ticks: { y: [0, 50, 100] }, label: 'Apertura de la válvula' },
  },
  legend: { 'temperatura de la sala': '#1d5fbf' },
  metrics: ['Control', 'Válvula', 'Error final'],
  steps: [
    { name: 'Una sala demasiado fría', text: "La sala está a 18 °C; la queremos a 21 °C, la <b>consigna</b> (línea discontinua). La válvula de calefacción puede tomar cualquier posición entre 0 y 100 %. ¿Qué regla le damos al controlador?",
      show: ['plot', 'vanne'], badge: { vanne: 'cerrada' }, chart: { plot: curve('a', 1, 'red') },
      metrics: { Control: '–', 'Válvula': 'cerrada', 'Error final': '–' } },
    { name: 'Todo o nada', text: "La regla del termostato: demasiado frío, abro del todo; demasiado calor, cierro. Cada punto muestra la sala unos minutos más tarde. Sube rápido, y se pasa: no corta hasta 21,5 °C, y la sala, por inercia, sigue hasta 22 °C antes de volver a bajar.",
      show: ['plot', 'vanne'], state: { vanne: 'on' }, badge: { vanne: '100 %' }, chart: { plot: [...THRESHOLDS, curve('a', 4)[0], peak(3)] },
      metrics: { Control: 'todo o nada', 'Válvula': '100 %' } },
    { name: 'Nunca se asienta', text: "Con la válvula cerrada, la sala se enfría; a 20,5 °C vuelve a abrir del todo, pero ella baja todavía hasta 20 °C antes de remontar. La temperatura oscila alrededor de la consigna sin detenerse nunca en ella, y la válvula conmuta sin fin.",
      show: ['plot', 'vanne'], state: { vanne: 'hot' }, badge: { vanne: '0 o 100 %' }, chart: { plot: [...THRESHOLDS, curve('a', 8)[0], peak(3), peak(5), peak(7)] },
      metrics: { 'Válvula': '0 o 100 %', 'Error final': ['± 1 °C, sin fin', 'bad'] } },
    { name: 'Proporcional', text: "Otra regla: abrir <b>en proporción al error</b>. Aquí, 30 % de válvula por cada grado que falta. A 18 °C, error 3 °C: 90 %. A 19,4 °C, error 1,6 °C: 48 %. Cuanto más cerca, más se cierra, con suavidad.",
      state: { vanne: 'on' }, badge: { vanne: '90 % → 48 %' }, chart: { plot: curve('p', 4), parts: [part(0.9, 48, 'P', 'blue')] },
      metrics: { Control: 'P', 'Válvula': '48 %', 'Error final': '–' } },
    { name: 'Se detiene demasiado pronto', text: "La sala se estabiliza a 19,5 °C. Ahí, 1,5 °C × 30 = 45 %: justo lo necesario para mantener 19,5 °C. Mantener 21 °C exigiría un 60 %, pero a 21 °C el error vale 0, así que la válvula también. El proporcional necesita un error para abrir.",
      state: { vanne: 'hot' }, badge: { vanne: '45 %' },
      chart: { plot: [...curve('p', 6, 'red'), { seg: [[5, 19.5], [5, 21]], color: 'red' }, { text: [4.8, 20.25], label: 'error 1,5 °C', anchor: 'end', color: 'red' }], parts: [{ bar: [0.9, 45], width: 0.8, color: 'blue' }, { text: [1.5, 22], label: 'P 45 %', anchor: 'start' }, { seg: [[0, 60], [3, 60]], dash: true, color: 'red' }, { text: [2.9, 72], label: 'hace falta 60 %', anchor: 'end', color: 'red' }] },
      metrics: { 'Válvula': '45 %', 'Error final': ['1,5 °C', 'bad'] } },
    { name: 'PI: una memoria', text: "Se añade una segunda parte, la <b>integral</b>: crece mientras queda error, un poco como un contador que gira. Por pequeño que sea, un error que dura acaba abriendo más la válvula.",
      state: { vanne: 'on' }, badge: { vanne: 'parte P + parte I' },
      chart: { plot: curve('i', 4), parts: [part(0.9, 18, 'P', 'blue'), { arrow: [[2.1, 4], [2.1, 50]], color: 'green' }, { text: [2.1, 64], label: 'I crece', color: 'green' }] },
      metrics: { Control: 'PI', 'Válvula': 'P + I', 'Error final': '–' } },
    { name: 'El error desaparece', text: "La parte I no deja de crecer hasta los 21 °C justos. En ese momento la parte P vale 0, y es la parte I, que ha subido al 60 %, la que mantiene abierta la válvula. Ya no hay error: no se mueve más.",
      state: { vanne: 'ok' }, badge: { vanne: 'P 0 % + I 60 %' },
      chart: { plot: curve('i', 7, 'green'), parts: [part(0.9, 0, 'P', 'blue'), part(2.1, 60, 'I', 'green')] },
      metrics: { 'Válvula': '60 %', 'Error final': ['0 °C', 'good'] } },
  ],
}
}
