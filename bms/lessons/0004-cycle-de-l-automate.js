// The scene of the lesson. The temperatures, the rule (30 % of valve per degree of error), the 21 °C setpoint, the 100 ms cycle and the 40 ms press are an invented example.
// Flat drawing: three rows, in the order of the cycle: the sensor and the copy of the inputs, the program, the copy of the outputs and the valve. The two steps on the button show a time chart instead.
// The two memories and the program are tables: what the controller holds at this instant, and the two lines it runs from top to bottom.
// The machine (the .3d.js beside this file) and the figures read the same state(): what the sensor and the button really are at t, and which reading the copy, the output memory and the terminals still come from.
{
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const RULE = [['error', '21 − medida'], ['válvula', 'error × 30']]
// what the three tables hold at a step: the input copy, the output copy, and the program's two lines (the bare rule when it is not running)
const mem = (e, out, gap) => ({ ein: [['sonda', e + ' °C']], eout: [['válvula', out + ' %']], prog: gap ? [['error', `21 − ${e} = ${gap} °C`], ['válvula', `${gap} × 30 = ${gap * 30} %`]] : RULE })

// where in the cycle (0 to 1) each thing happens: the inputs are read, each line is run, its result reaches the output memory, the outputs are written
const PHASE = { read: 0.05, error: 0.32, valve: 0.48, valveIn: 0.53, lamp: 0.64, lampIn: 0.69, write: 0.95 }, PRESS = 40, LAST = 200
const now = {}
// t: the instant; s: when the sensor goes from 19 to 18 °C, or when the button is pressed; c: the cycle, in ms; button: 1 on the steps about the button
const state = ({ t, s, c, button }) => {
  const at = Math.max(0, Math.min(LAST - 0.01, t)), n = Math.floor(at / c), f = at / c - n
  const temp = (x) => (button ? 18 : x < 0 ? 20 : x < s ? 19 : 18), press = (x) => (button && x >= s && x < s + PRESS ? 1 : 0)
  const from = (phase) => (n - (f < phase ? 1 : 0) + PHASE.read) * c // the instant of the reading this thing comes from
  return Object.assign(now, { n, f, temp: temp(at), press: press(at), copy: temp(from(PHASE.read)), copyPress: press(from(PHASE.read)), mem: temp(from(PHASE.valveIn)), memPress: press(from(PHASE.lampIn)), out: temp(from(PHASE.write)), lamp: press(from(PHASE.write)) })
}
const joined = (f, phase) => (Math.abs(f - phase) < 0.04 ? 'cerrado' : 'abierto')
const order = (temp) => (21 - temp) * 30
// a press of 40 ms: is there a reading inside it?
const caught = (s, c) => { const k = Math.ceil((s - PHASE.read * c) / c - 1e-9); return (k + PHASE.read) * c < s + PRESS }
const MAIN = { t: 0, s: 57, c: 100, button: 0 }, BUTTON = { t: 56, s: 40, c: 100, button: 1 }
// the flat chart of the press that falls between two readings (the dashed lines)
const row = (y, label) => [{ curve: [[0, y], [LAST, y]], color: 'ink' }, { text: [110, y + 0.2], label, anchor: 'start' }]
const timing = [{ curve: [[0, 2.6], [40, 2.6], [40, 3.4], [80, 3.4], [80, 2.6], [LAST, 2.6]], color: 'green' }, { text: [110, 2.8], label: 'pulsador', anchor: 'start' }, ...row(1.6, 'memoria E'), ...row(0.6, 'lámpara'), ...[5, 105].map((x) => ({ seg: [[x, 0], [x, 3.7]], dash: true, color: 'grey' }))]
const NAMES = { ein: 'Memoria E', prog: 'Programa', eout: 'Memoria S' }, TABLES = ['sonde', 'ein', 'prog', 'eout', 'vanne']
window.SCENE = {
  machine: {
    file: '0004-cycle-de-l-automate.3d.js', state, order, PHASE, PRESS, LAST,
    start: MAIN,
    controls: [{ id: 't', label: 'Instante', min: 0, max: LAST, unit: 'ms' }, { id: 's', label: 'Llega el cambio', min: 0, max: 150, unit: 'ms' }, { id: 'c', label: 'Ciclo', min: 20, max: 100, step: 10, unit: 'ms' }],
    read: (p) => {
      const { n, f, temp, out } = state(p), hit = caught(p.s, p.c)
      return { metrics: { Ciclo: `n.º ${n + 1}`, 'Fase del ciclo': p.t === 0 ? '–' : f < 0.1 ? 'lectura' : f < 0.88 ? 'programa' : 'escritura', 'Válvula': `${order(out)} %` },
        tags: p.button ? { verdict: !hit ? 'pulso perdido' : p.c > PRESS ? 'leído esta vez' : 'leído siempre' } : { sensor: `Sonda: ${temp} °C`, valve: `Válvula: ${order(out)} %`, gap: joined(f, PHASE.read), write: joined(f, PHASE.write) } }
    },
  },
  nodes: {
    sonde: { at: P(-4.2, -0.35), kind: 'sensor', size: 0.9, color: 'yellow', label: 'Sonda' },
    ein: { at: P(2, 0), kind: 'matrix', cw: 62, rows: [['sonda', '20 °C']] },
    prog: { at: P(2, 6.5), kind: 'matrix', cw: 116, rows: RULE },
    eout: { at: P(2, 13), kind: 'matrix', cw: 62, rows: [['válvula', '30 %']] },
    vanne: { at: P(-4.2, 12.6), kind: 'valve', size: 0.75, color: 'grey', label: 'Válvula' },
    plot: { at: P(-0.6, 9), kind: 'chart', w: 8, h: 6, x: [0, 200], y: [0, 3.8], ticks: { x: [0, 100, 200] }, label: 'tiempo, en ms' },
  },
  legend: { 'leído a 20 °C': '#d6322c', 'leído a 19 °C': '#8e44ad', 'leído a 18 °C': '#2563c9', pulsado: '#22984a' },
  links: [['sonde', 'ein'], ['ein', 'prog'], ['prog', 'eout'], ['eout', 'vanne']],
  metrics: ['Ciclo', 'Fase del ciclo', 'Válvula'],
  steps: [
    { name: 'Un ordenador con prisa', text: "La sonda acaba de pasar de 20 a 19 °C; la válvula sigue al 30 %, ajustada cuando había 20 °C. El controlador no mira la sonda de forma continua: repite sin fin tres gestos, siempre en el mismo orden. En la máquina, cada color es una lectura: la válvula aún lleva el de los 20 °C.",
      show: TABLES, machine: { set: { ...MAIN, t: 0 } },
      state: { sonde: 'hot' }, rows: mem(20, 30), badge: { ...NAMES, sonde: '19 °C', vanne: '30 %' },
      metrics: { Ciclo: 'n.º 1', 'Fase del ciclo': '–', 'Válvula': '30 %' } },
    { name: '1. Leer las entradas', text: "Primer gesto: el controlador lee todas sus entradas de golpe y guarda los valores en su memoria de entradas (E). Es una foto del campo en ese instante: los contactos de arriba se cierran un momento y vuelven a abrirse.",
      show: TABLES, machine: { set: { ...MAIN, t: 6 } },
      rows: mem(19, 30), cells: { ein: { '0,*': 'on' } }, badge: { ...NAMES, sonde: '19 °C', vanne: '30 %' },
      flow: [{ path: ['sonde', 'ein'], kind: 'leído a 19 °C' }],
      metrics: { 'Fase del ciclo': 'lectura' } },
    { name: '2. Ejecutar el programa', text: "Segundo gesto: el programa se ejecuta de arriba abajo, sobre la foto. Aquí: consigna 21 °C, medida 19 °C, error 2 °C, y 30 % de válvula por grado. Resultado: 60 %, guardado en la memoria de salidas (S), todavía no en la borna.",
      show: TABLES, machine: { set: { ...MAIN, t: 54 }, tags: { cpu: 'Procesador' } },
      rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { ...NAMES, sonde: '19 °C', vanne: '30 %' },
      flow: [{ path: ['ein', 'prog', 'eout'], kind: 'leído a 19 °C' }],
      metrics: { 'Fase del ciclo': 'programa' } },
    { name: 'La sonda se mueve entretanto', text: "Mientras se ejecuta el programa, la sonda pasa a 18 °C. El programa no lo ve: trabaja sobre la foto tomada al principio del ciclo. Mueve el momento del cambio: solo cuenta si llega antes de la lectura.",
      show: TABLES, machine: { set: { ...MAIN, t: 70 }, slider: 's' },
      state: { sonde: 'hot' }, rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { ...NAMES, sonde: '18 °C', vanne: '30 %' },
      metrics: { 'Fase del ciclo': 'programa' } },
    { name: '3. Escribir las salidas', text: "Tercer gesto: el controlador copia su memoria de salidas en las bornas. La válvula recibe por fin su orden: 60 %.",
      show: TABLES, machine: { set: { ...MAIN, t: 96 } },
      state: { vanne: 'on' }, rows: mem(19, 60), cells: { eout: { '0,*': 'on' } }, badge: { ...NAMES, sonde: '18 °C', vanne: '60 %' },
      flow: [{ path: ['eout', 'vanne'], kind: 'leído a 19 °C' }],
      metrics: { 'Fase del ciclo': 'escritura', 'Válvula': '60 %' } },
    { name: 'Y vuelta a empezar', text: "Nuevo ciclo, nueva foto: esta vez el controlador lee 18 °C. Un ciclo dura de unos milisegundos a un segundo según el controlador, así que este retraso no se nota en una temperatura, que tarda minutos en cambiar.",
      show: TABLES, machine: { set: { ...MAIN, t: 106 } },
      rows: mem(18, 60), cells: { ein: { '0,*': 'on' } }, badge: { ...NAMES, sonde: '18 °C', vanne: '60 %' },
      flow: [{ path: ['sonde', 'ein'], kind: 'leído a 18 °C' }],
      metrics: { Ciclo: 'n.º 2', 'Fase del ciclo': 'lectura' } },
    { name: 'El ciclo 2 corrige', text: "Programa: error 3 °C, así que 90 %. Escritura: la válvula pasa al 90 %. Una salida solo cambia al final de un ciclo, y siempre según las entradas leídas al principio.",
      show: TABLES, machine: { set: { ...MAIN, t: 196 } },
      state: { vanne: 'on' }, rows: mem(18, 90, 3), cells: { eout: { '0,*': 'on' } }, badge: { ...NAMES, sonde: '18 °C', vanne: '90 %' },
      flow: [{ path: ['ein', 'prog', 'eout', 'vanne'], kind: 'leído a 18 °C' }],
      metrics: { 'Fase del ciclo': 'escritura', 'Válvula': '90 %' } },
    { name: 'Un pulso perdido', text: "Otra entrada: un pulsador que enciende una lámpara. Alguien lo pulsa durante 40 ms, entre dos lecturas (las líneas verticales). En la primera lectura aún no estaba pulsado; en la segunda ya lo han soltado. Para el programa <b>no ha pasado nada</b>, y la lámpara no se enciende.",
      show: ['plot'], chart: { plot: timing }, machine: { set: BUTTON, zoom: 0.8, target: [0, -1.25, 0], tags: { press: 'Pulsador', lamp: 'Lámpara' } },
      metrics: { Ciclo: 'n.º 1', 'Fase del ciclo': 'programa' } },
    { name: 'Te toca', text: "El pulso dura 40 ms. Mueve su llegada: a veces cae una lectura dentro, a veces no. Busca después <b>el ciclo más largo</b> con el que el pulso se lee siempre, llegue cuando llegue.",
      show: ['plot'], chart: { plot: timing }, machine: { set: BUTTON, zoom: 0.8, target: [0, -1.25, 0], tags: { press: 'Pulsador', lamp: 'Lámpara' },
        goal: { text: 'Objetivo: el ciclo más largo que no pierde ningún pulso de 40 ms.', test: ({ c }) => c === PRESS, done: 'Conseguido. Un ciclo no más largo que el pulso: siempre cae una lectura dentro.' } },
      metrics: { Ciclo: 'n.º 1', 'Fase del ciclo': 'programa' } },
  ],
}
}
