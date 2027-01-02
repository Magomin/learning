// The scene of the lesson. The 16 priority levels, their names (1, 2, 5, 6, 8), the default level 16, NULL and Relinquish_Default
// are those a public manufacturer's BACnet guide gives; the damper, the three writers and their values are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The priority array is a table of 16 rows under a header (level, value, who wrote it);
// a row is tinted by its state only: ok = the row that wins, on = occupied but beaten. Only the link of what feeds the output is kept (the array, or Relinquish_Default). The three writers of step 1 stand where the table comes next.
// From step 2 on, the machine (the .3d.js beside this file): a board of sixteen grooves read from the top by a falling beam. The laptop in slot 10 of the last step is an invented example too.
// `solve` is the rule itself: what each slot holds, and the occupied slot of lowest number. It gives the figures and it moves the machine.
{
const SLOT = { sec: 2, op: 8, lap: 10, hor: 16 }, NAMES = { 1: 'Manual Life-Safety', 2: 'Automatic Life-Safety', 5: 'Critical Equipment', 6: 'Minimum On/Off', 8: 'Manual Operator' }
// who: whose value the slider `v` writes; nul: the slot that holds NULL whatever was written in it; -1: NULL; browse: the reader goes from slot to slot, all empty; left: the operator is gone, his laptop is not
const solve = (p) => {
  const held = Object.fromEntries(Object.keys(SLOT).map((id) => { const v = p.who === id ? p.v : p[id]; return [id, v < 0 || p.nul === SLOT[id] ? null : v] }))
  const full = Object.keys(SLOT).filter((id) => held[id] !== null).sort((a, b) => SLOT[a] - SLOT[b]), rd = p.who === 'rd' ? p.v : p.rd
  return { held, rd, full: full.map((id) => SLOT[id]), win: full.length ? SLOT[full[0]] : 17, pv: full.length ? held[full[0]] : rd, browse: p.browse ? p.nul : 0, left: p.left, night: p.night }
}
const pct = (v) => (v === null ? 'NULL' : `${v} %`)
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
// the table with the rows that are written: { level: [value, writer] }
const table = (written = {}, notes = {}) => [['nivel', 'valor', 'escrito por'], ...Array.from({ length: 16 }, (_, i) => [String(i + 1), ...(written[i + 1] || ['NULL', notes[i + 1] || ''])])]
const WRITERS = ['sec', 'op', 'hor'], ARRAY = ['pa', 'pv'], ALL = ['pa', 'rd', 'pv']
window.SCENE = {
  machine: {
    file: '0018-bacnet-tableau-de-priorites.3d.js', solve,
    start: { v: 60, nul: 1, who: '', sec: -1, op: -1, lap: -1, hor: -1, rd: 0, browse: 0, left: 0, night: 0 },
    controls: [{ id: 'v', label: 'Valor escrito', min: 0, max: 100, step: 5, unit: '%' }, { id: 'nul', label: 'Casilla a NULL', min: 1, max: 16 }],
    read(p) {
      const s = this.state = solve(p) // the 3D draws this state
      if (s.browse) return { metrics: { 'Casilla ganadora': '–', 'Present_Value': '–', 'Casillas ocupadas': '0' }, tags: { slot: `${s.browse}: ${NAMES[s.browse] || 'libre'}` } }
      return { metrics: { 'Casilla ganadora': s.win > 16 ? 'ninguna' : String(s.win), 'Present_Value': pct(s.pv), 'Casillas ocupadas': String(s.full.length) },
        tags: { ...Object.fromEntries(Object.keys(SLOT).map((id) => [id, s.held[id] !== null ? pct(s.held[id]) : p[id] >= 0 || p.who === id ? 'NULL' : ''])), pv: pct(s.pv) } }
    },
  },
  nodes: {
    sec: { at: Q(0, -400), kind: 'panel', color: 'red', size: 0.9, label: 'Incendios' },
    op: { at: Q(0, -235), kind: 'person', color: 'blue', label: 'Operador' },
    hor: { at: Q(0, -55), kind: 'controller', color: 'yellow', size: 0.9, label: 'Programa horario' },
    pa: { at: Q(0, 0), kind: 'matrix', cw: 84, rows: table() },
    pv: { at: Q(233, -265), kind: 'damper', color: 'grey', label: 'Present_Value' },
    rd: { at: Q(233, -60), kind: 'matrix', cw: 70, rows: [['0 %']], label: 'Relinquish_Default' },
  },
  links: [['sec', 'pv'], ['op', 'pv'], ['hor', 'pv'], ['pa', 'pv'], ['rd', 'pv']],
  metrics: ['Casilla ganadora', 'Present_Value', 'Casillas ocupadas'],
  legend: { 'casilla ganadora': '#5cc183', 'ocupada, pero superada': '#7fabe8', 'orden': '#ee8420' },
  steps: [
    { name: 'Tres manos, una compuerta', text: "Una compuerta de aire exterior está mandada por un objeto Analog Output: el programa horario quiere 60 %, el operador quiere forzarla al 100 % para una prueba, la seguridad contra incendios quiere 0 %. Si gana la última escritura, el horario borra el forzado del operador en su siguiente pasada.",
      show: [...WRITERS, 'pv'], state: { pv: 'hot' }, badge: { sec: '0 %', op: '100 %', hor: '60 %', pv: '?' },
      metrics: { 'Casilla ganadora': '–', 'Present_Value': ['?', 'bad'], 'Casillas ocupadas': '–' } },
    { name: 'Dieciséis casillas', text: "BACnet no guarda un solo valor mandado, sino una tabla de <b>16 casillas</b>, la <b>tabla de prioridades</b> (<i>priority array</i>). La casilla 1 es la más prioritaria; la 16, la menos prioritaria. Una casilla vacía vale <b>NULL</b>: nadie manda en ese nivel. Baja el lector casilla a casilla: nada lo para.",
      machine: { set: { browse: 1, nul: 1 }, slider: 'nul' },
      show: ARRAY, rows: { pa: table({}, { 1: '↑ alta', 16: '↓ baja' }) },
      metrics: { 'Present_Value': '–', 'Casillas ocupadas': '0' } },
    { name: 'Todo está vacío', text: "Cuando las 16 casillas están a NULL, la salida toma el valor de la propiedad <b>Relinquish_Default</b>: la posición de reposo elegida en la puesta en marcha. Aquí 0 %, compuerta cerrada. En el tablero es la última ficha, sujeta con un tornillo.",
      machine: { set: { who: 'rd', v: 0 }, tags: { rd: 'Relinquish_Default', damper: 'Compuerta' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, cells: { rd: { '0,0': 'ok' } }, cut: ['pa>pv'],
      metrics: { 'Casilla ganadora': 'ninguna', 'Present_Value': '0 %' } },
    { name: 'El horario escribe', text: "El programa horario escribe 60 % con el servicio WriteProperty, sin indicar prioridad. En ese caso es la casilla <b>16</b> la que recibe el valor. Es la única casilla ocupada, así que gana. Mueve el valor: la compuerta lo sigue.",
      machine: { set: { who: 'hor', v: 60 }, tags: { nhor: 'Horario' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '60 %' }, rows: { pa: table({ 16: ['60 %', 'horario'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '16', 'Present_Value': '60 %', 'Casillas ocupadas': '1' } },
    { name: 'El operador fuerza', text: "El operador escribe 100 % en prioridad <b>8</b>, el nivel <i>Manual Operator</i>. La regla cabe en una línea: la salida sigue a la casilla ocupada más prioritaria. La casilla 16 conserva su 60 %, pero ya no cuenta. En el tablero, la ficha de la 8 para el lector, que ya no baja hasta la 16.",
      machine: { set: { who: 'op', v: 100, hor: 60 }, tags: { nop: 'Operador' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'operador'], 16: ['60 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '8', 'Present_Value': '100 %', 'Casillas ocupadas': '2' } },
    { name: 'El horario reescribe', text: "Por la noche, el horario escribe 30 % en su casilla 16. El valor queda guardado, pero la casilla 8 sigue ocupada: la compuerta se queda al 100 %. El forzado del operador no se borra. Mueve el valor del horario: su ficha se desplaza y la compuerta no se entera.",
      machine: { set: { who: 'hor', v: 30, op: 100, night: 1 }, tags: { nhor: 'Horario' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'] },
    { name: 'La seguridad va primero', text: "Alarma de incendio: el automatismo de seguridad escribe 0 % en prioridad <b>2</b>, <i>Automatic Life-Safety</i>. La casilla 2 está por encima de la 8: la compuerta se cierra, hayan pedido lo que hayan pedido el operador y el horario. Ahora es el operador quien escribe en vano.",
      machine: { set: { who: 'op', v: 100, sec: 0, hor: 30, night: 1 }, tags: { nsec: 'Seguridad' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, rows: { pa: table({ 2: ['0 %', 'seguridad'], 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '2,*': 'ok', '8,*': 'on', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '2', 'Present_Value': '0 %', 'Casillas ocupadas': '3' } },
    { name: 'La seguridad se retira', text: "La alarma ha terminado. La seguridad no escribe un valor nuevo: escribe <b>NULL</b> en la casilla 2, y así la vacía. La casilla ocupada más prioritaria vuelve a ser la 8, y la compuerta vuelve al 100 %.",
      machine: { set: { who: 'op', v: 100, sec: 0, nul: 2, hor: 30, night: 1 }, tags: { nsec: 'Seguridad' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 2: ['NULL', 'seguridad'], 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '8', 'Present_Value': '100 %', 'Casillas ocupadas': '2' } },
    { name: 'Cero no es NULL', text: "El operador quiere soltar el mando y escribe 0 % en la 8. Pero <b>cero es un valor</b>: en el tablero, la ficha sigue en el camino del lector, la casilla 8 sigue ganando y la compuerta se cierra. El 30 % del horario sigue esperando. Sea cual sea el valor que escriba, la casilla 8 sigue ocupada.",
      machine: { set: { who: 'op', v: 0, hor: 30, night: 1 }, tags: { nop: 'Operador' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, rows: { pa: table({ 8: ['0 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '8', 'Present_Value': '0 %', 'Casillas ocupadas': '2' } },
    { name: 'El olvido clásico', text: "La prueba ha terminado. Si el operador escribe 30 % en prioridad 8, la casilla sigue ocupada y el horario no recupera nunca el mando. Tiene que escribir NULL en la 8, devolver el mando (<i>relinquish</i>): entonces gana la casilla 16, y la compuerta vuelve a seguir al horario.",
      machine: { set: { who: 'hor', v: 30, nul: 8, op: 30, night: 1 }, tags: { nhor: 'Horario' } },
      show: ALL, state: { pv: 'ok' }, badge: { pv: '30 %' }, rows: { pa: table({ 8: ['NULL', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '16', 'Present_Value': '30 %', 'Casillas ocupadas': '1' } },
    { name: 'Te toca', text: "Alguien hizo una prueba desde un portátil y se marchó. El horario escribe en la 16 y la compuerta no obedece. Consigue que abra al 60 % <b>porque lo manda el horario</b>: cambia su valor, busca la casilla que lo bloquea y ponla a NULL.",
      machine: { set: { who: 'hor', v: 30, lap: 100, left: 1, nul: 1 }, tags: { nhor: 'Horario' },
        goal: { text: 'Objetivo: la casilla 16 manda y la compuerta abre al 60 %.', test: (p) => { const { win, pv } = solve(p); return win === 16 && pv === 60 }, done: 'Conseguido. Con la casilla 10 a NULL, nada para el lector antes de la 16: vuelve a mandar el horario.' } },
      show: ALL, state: { pv: 'hot' }, badge: { pv: '100 %' }, rows: { pa: table({ 10: ['100 %', '¿quién?'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '10,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '10', 'Present_Value': '100 %', 'Casillas ocupadas': '2' } },
  ],
}
}
