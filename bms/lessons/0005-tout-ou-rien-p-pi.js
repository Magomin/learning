// The scene of the lesson. Every temperature is an invented example, made coherent with one toy room:
// it settles at 15 °C + 0.1 °C per % of valve, so holding 21 °C takes 60 %; the proportional gain is 30 % per °C.
// Top: the room temperature over time, one point every few minutes, and the setpoint as a dashed line. Under it: the valve, and the two parts (P, I) its opening is made of.
// The 18 % of step 6 is the same rule applied to the 0.6 °C still missing; the I part has no figure there, so it is an arrow, not a bar.
// On the machine (the .3d.js beside this file) the same room is computed minute by minute by run(), which the 3D reads too: picture and figures come from one place.
// run() agrees with the figures of the text to the tenth: 22,0 and 20,0 °C for on/off, 19,5 °C for P, 21 °C with I = 60 % for PI. It adds what they suppose: a time constant of 1 h, hot water that reaches the
// radiator 6 min after the valve opens, metal that stays hot 8 min after it closes (that is the inertia), and an integral of 45 % per hour and per °C. While the valve is fully open the integral waits.
{ // a block: these names must not leak, the home loads several lessons' scenes on one page
const RUNS = {
  a: [18, 19.5, 21, 22, 21, 20, 21, 22], // on/off, thresholds 20.5 and 21.5 °C
  p: [18, 18.8, 19.2, 19.4, 19.5, 19.5], // proportional only: stops 1.5 °C short
  i: [18, 19, 19.8, 20.4, 20.8, 21, 21], // proportional + integral
}
// one point a minute for 4 h: temperature, the two parts of the opening, heat given by the radiator (in % of its most)
const END = 240
const blank = () => ({ T: new Float32Array(END + 1), P: new Float32Array(END + 1), I: new Float32Array(END + 1), Q: new Float32Array(END + 1) })
const DT = 0.25, FIRST = 5.75 / DT, LAST = 8.25 / DT, asked = new Float32Array(END / DT + 1)
const run = (out, pi, kp, ki) => {
  let t = 18, heat = 0, sum = 0, open = true
  for (let n = 0; n <= END / DT; n++) {
    const miss = 21 - t
    let u = 0
    if (pi) { const want = kp * miss + sum; u = Math.max(0, Math.min(100, want)); if (u === want) sum += ki * miss * DT / 60 }
    else { if (t >= 21.5) open = false; if (t <= 20.5) open = true; u = open ? 100 : 0 }
    asked[n] = u
    if (n % (1 / DT) === 0) { const m = n * DT, i = pi ? Math.max(0, Math.min(u, sum)) : 0; out.T[m] = t; out.Q[m] = heat; out.I[m] = i; out.P[m] = u - i }
    const fed = Math.max(n >= FIRST ? asked[n - FIRST] : 0, n >= LAST ? asked[n - LAST] : 0)
    heat = fed
    t += (15 + 0.1 * heat - t) * DT / 60
  }
  return out
}
// how a run ends: the error that stays, how far it went over, how much it still swings in the last hour
const ending = ({ T }) => { const last = T.subarray(END - 60), high = Math.max(...last), low = Math.min(...last); return { miss: 21 - T[END], over: Math.max(...T) - 21, swing: high - low } }
const fr = (t) => t.toFixed(1).replace('.', ',') + ' °C'
// P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
const P = (h, v) => [(v + h) / 2, (v - h) / 2]
// the room's curve up to its n-th point; the last point carries its temperature
const curve = (run, n, color = 'blue') => [{ curve: RUNS[run].slice(0, n).map((t, k) => [k, t]), color: 'blue' }, { dot: [n - 1, RUNS[run][n - 1]], color, label: fr(RUNS[run][n - 1]) }]
const peak = (k) => ({ dot: [k, RUNS.a[k]], color: 'red', label: `${RUNS.a[k]} °C` })
const THRESHOLDS = [{ seg: [[-0.3, 21.5], [7.7, 21.5]], dash: true, color: 'grey' }, { text: [0.5, 22.35], label: 'corta a 21,5', color: 'grey', anchor: 'start' },
  { seg: [[-0.3, 20.5], [7.7, 20.5]], dash: true, color: 'grey' }, { text: [5.5, 19.45], label: 'reabre a 20,5', color: 'grey' }]
const ALL = { t: END, pi: 1, kp: 30, ki: 0, lines: 0, parts: 0, gap: 0, need: 0 } // the machine keeps what a step does not set: each step says everything
const mine = blank(), BINARY = { ...ALL, pi: 0, lines: 1 }
const part = (x, value, name, color) => ({ bar: [x, value], width: 0.8, color, label: `${name} ${value} %` })

window.SCENE = {
  machine: {
    file: '0005-tout-ou-rien-p-pi.3d.js', run, blank,
    start: ALL,
    controls: [{ id: 't', label: 'Tiempo', min: 0, max: END, unit: 'min' }, { id: 'kp', label: 'Ganancia P', min: 0, max: 150, step: 5, unit: '%/°C' }, { id: 'ki', label: 'Velocidad I', min: 0, max: 150, step: 5, unit: '%/h' }],
    read: ({ t, pi, kp, ki, free, parts }) => {
      const { T, P, I } = run(mine, pi, kp, ki), u = Math.round(P[t] + I[t]), end = ending(mine)
      const error = end.swing > 0.3 ? `oscila ${(end.swing).toFixed(1).replace('.', ',')} °C` : end.miss <= -0.05 ? `${fr(-end.miss)} de más` : fr(Math.max(0, end.miss))
      return { metrics: { 'Válvula': `${u} %`, ...(free ? { Control: ki ? (kp ? 'PI' : 'solo I') : 'P', 'Error final': error } : {}) }, tags: { pen: `Sala: ${fr(T[t])}`, valve: `${u} %`, ...(parts ? { P: `P ${Math.round(P[t])} %`, I: `I ${Math.round(I[t])} %` } : {}) } }
    },
  },
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [-0.3, 7.7], y: [17.4, 22.8], ticks: { y: [18, 19, 20, 21, 22] }, axes: { x: 'tiempo', y: '°C' },
      draw: [{ seg: [[-0.3, 21], [7.7, 21]], dash: true, color: 'ink' }, { text: [-0.1, 21.22], label: 'consigna', anchor: 'start' }] },
    vanne: { at: P(-2.5, 7.4), kind: 'valve', size: 0.9, color: 'grey', label: 'Válvula' },
    parts: { at: P(1.9, 10), kind: 'chart', w: 3.4, h: 2.6, x: [0, 3], y: [0, 100], ticks: { y: [0, 50, 100] }, label: 'Apertura de la válvula' },
  },
  legend: { 'sala fría': '#2563c9', 'sala caliente': '#dc2f2a', 'parte P': '#e8641f', 'parte I': '#2e8b4a' },
  metrics: ['Control', 'Válvula', 'Error final'],
  steps: [
    { name: 'Una sala demasiado fría', text: "La sala está a 18 °C; la queremos a 21 °C, la <b>consigna</b> (línea discontinua). La válvula de calefacción puede tomar cualquier posición entre 0 y 100 %. ¿Qué regla le damos al controlador?",
      machine: { set: { ...ALL, kp: 0, t: 0 }, tags: { set: 'Consigna: 21 °C', loss: 'Calor que se va', sensor: 'Sonda' } },
      show: ['plot', 'vanne'], badge: { vanne: 'cerrada' }, chart: { plot: curve('a', 1, 'red') },
      metrics: { Control: '–', 'Válvula': 'cerrada', 'Error final': '–' } },
    { name: 'Todo o nada', text: "La regla del termostato: demasiado frío, abro del todo; demasiado calor, cierro. El radiador tarda unos minutos en calentarse; luego la sala sube rápido, y se pasa: la válvula corta a 21,5 °C, pero el radiador sigue caliente, y la sala llega hasta 22 °C antes de volver a bajar.",
      machine: { set: { ...BINARY, t: 58 }, tags: { off: 'corta a 21,5', on: 'reabre a 20,5', gain: 'sigue caliente' } },
      show: ['plot', 'vanne'], state: { vanne: 'on' }, badge: { vanne: 'cerrada a 21,5 °C' }, chart: { plot: [...THRESHOLDS, curve('a', 4)[0], peak(3)] },
      metrics: { Control: 'todo o nada', 'Válvula': '0 %' } },
    { name: 'Nunca se asienta', text: "Con la válvula cerrada, la sala se enfría; a 20,5 °C vuelve a abrir del todo, pero ella baja todavía hasta 20 °C mientras el radiador se calienta. La temperatura oscila alrededor de la consigna sin detenerse nunca en ella, y la válvula conmuta sin fin.",
      machine: { set: BINARY },
      show: ['plot', 'vanne'], state: { vanne: 'hot' }, badge: { vanne: '0 o 100 %' }, chart: { plot: [...THRESHOLDS, curve('a', 8)[0], peak(3), peak(5), peak(7)] },
      metrics: { 'Válvula': '0 o 100 %', 'Error final': ['± 1 °C, sin fin', 'bad'] } },
    { name: 'Proporcional', text: "Otra regla: abrir <b>en proporción al error</b>. Aquí, 30 % de válvula por cada grado que falta. A 18 °C, error 3 °C: 90 %. A 19,4 °C, error 1,6 °C: 48 %. Cuanto más cerca, más se cierra, con suavidad.",
      machine: { set: { ...ALL, t: 27 } },
      state: { vanne: 'on' }, badge: { vanne: '90 % → 48 %' }, chart: { plot: curve('p', 4), parts: [part(0.9, 48, 'P', 'orange')] },
      metrics: { Control: 'P', 'Válvula': '48 %', 'Error final': '–' } },
    { name: 'Se detiene demasiado pronto', text: "La sala se estabiliza a 19,5 °C. Ahí, 1,5 °C × 30 = 45 %: justo lo necesario para mantener 19,5 °C. Mantener 21 °C exigiría un 60 %, pero a 21 °C el error vale 0, así que la válvula también. El proporcional necesita un error para abrir. Mira las flechas: entra tanto calor como sale, y la sala ya no se mueve.",
      machine: { set: { ...ALL, gap: 1, need: 1 }, tags: { gap: 'error 1,5 °C', need: 'hace falta 60 %', gain: 'entra = sale' } },
      state: { vanne: 'hot' }, badge: { vanne: '45 %' },
      chart: { plot: [...curve('p', 6, 'red'), { seg: [[5, 19.5], [5, 21]], color: 'red' }, { text: [4.8, 20.25], label: 'error 1,5 °C', anchor: 'end', color: 'red' }], parts: [{ bar: [0.9, 45], width: 0.8, color: 'orange' }, { text: [1.5, 22], label: 'P 45 %', anchor: 'start' }, { seg: [[0, 60], [3, 60]], dash: true, color: 'red' }, { text: [2.9, 72], label: 'hace falta 60 %', anchor: 'end', color: 'red' }] },
      metrics: { 'Válvula': '45 %', 'Error final': ['1,5 °C', 'bad'] } },
    { name: 'PI: una memoria', text: "Se añade una segunda parte, la <b>integral</b>: crece mientras queda error, un poco como un contador que gira. Aquí, cada hora suma un 45 % de válvula por grado que falta. Por pequeño que sea, un error que dura acaba abriendo más la válvula.",
      machine: { set: { ...ALL, ki: 45, t: 43, parts: 1 } },
      state: { vanne: 'on' }, badge: { vanne: 'parte P + parte I' },
      chart: { plot: curve('i', 4), parts: [part(0.9, 18, 'P', 'orange'), { arrow: [[2.1, 4], [2.1, 50]], color: 'green' }, { text: [2.1, 64], label: 'I crece', color: 'green' }] },
      metrics: { Control: 'PI', 'Válvula': 'P + I', 'Error final': '–' } },
    { name: 'El error desaparece', text: "La parte I no deja de crecer hasta los 21 °C justos. En ese momento la parte P vale 0, y es la parte I, que ha subido al 60 %, la que mantiene abierta la válvula. Ya no hay error: no se mueve más.",
      machine: { set: { ...ALL, ki: 45, parts: 1 }, tags: { gain: 'entra = sale' } },
      state: { vanne: 'ok' }, badge: { vanne: 'P 0 % + I 60 %' },
      chart: { plot: curve('i', 7, 'green'), parts: [part(0.9, 0, 'P', 'orange'), part(2.1, 60, 'I', 'green')] },
      metrics: { 'Válvula': '60 %', 'Error final': ['0 °C', 'good'] } },
    { name: 'Te toca', text: "Otra vez solo la parte P. Lleva la sala a <b>21 °C sin que oscile</b>. Sube primero la ganancia P y mira la línea: se acerca, pero ¿llega? Añade después la parte I. Con demasiado de una o de otra, vuelven las olas.",
      machine: { set: { ...ALL, free: 1 }, tags: { set: 'Consigna: 21 °C' }, goal: { text: 'Objetivo: 21,0 °C al final, sin pasarse ni oscilar.', test: ({ kp, ki }) => { const e = ending(run(mine, 1, kp, ki)); return Math.abs(e.miss) < 0.05 && e.over < 0.15 && e.swing < 0.15 },
        done: 'Conseguido. Al final la parte P vale 0 y es la parte I la que sostiene la válvula al 60 %: ni error ni olas.' } },
      state: { vanne: 'on' }, badge: { vanne: '45 %' }, chart: { plot: curve('p', 6), parts: [part(0.9, 45, 'P', 'orange')] },
      metrics: { Control: 'P', 'Válvula': '45 %', 'Error final': '1,5 °C' } },
  ],
}
}
