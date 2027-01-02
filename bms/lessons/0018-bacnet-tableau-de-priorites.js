// The scene of the lesson. The 16 priority levels, their names (1, 2, 5, 6, 8), the default level 16, NULL and Relinquish_Default
// are those a public manufacturer's BACnet guide gives; the damper, the three writers and their values are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The priority array is a table of 16 rows under a header (level, value, who wrote it);
// a row is tinted by its state only: ok = the row that wins, on = occupied but beaten. Only the link of what feeds the output is kept (the array, or Relinquish_Default). The three writers of step 1 stand where the table comes next.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
// the table with the rows that are written: { level: [value, writer] }
const table = (written = {}, notes = {}) => [['nivel', 'valor', 'escrito por'], ...Array.from({ length: 16 }, (_, i) => [String(i + 1), ...(written[i + 1] || ['NULL', notes[i + 1] || ''])])]
const WRITERS = ['sec', 'op', 'hor'], ARRAY = ['pa', 'pv'], ALL = ['pa', 'rd', 'pv']
window.SCENE = {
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
  legend: { 'casilla ganadora': '#8fd6a3', 'ocupada, pero superada': '#9dbfee' },
  steps: [
    { name: 'Tres manos, una compuerta', text: "Una compuerta de aire exterior está mandada por un objeto Analog Output: el programa horario quiere 60 %, el operador quiere forzarla al 100 % para una prueba, la seguridad contra incendios quiere 0 %. Si gana la última escritura, el horario borra el forzado del operador en su siguiente pasada.",
      show: [...WRITERS, 'pv'], state: { pv: 'hot' }, badge: { sec: '0 %', op: '100 %', hor: '60 %', pv: '?' },
      metrics: { 'Casilla ganadora': '–', 'Present_Value': ['?', 'bad'], 'Casillas ocupadas': '–' } },
    { name: 'Dieciséis casillas', text: "BACnet no guarda un solo valor mandado, sino una tabla de <b>16 casillas</b>, la <b>tabla de prioridades</b> (<i>priority array</i>). La casilla 1 es la más prioritaria; la 16, la menos prioritaria. Una casilla vacía vale <b>NULL</b>: nadie manda en ese nivel.",
      show: ARRAY, rows: { pa: table({}, { 1: '↑ alta', 16: '↓ baja' }) },
      metrics: { 'Present_Value': '–', 'Casillas ocupadas': '0' } },
    { name: 'Todo está vacío', text: "Cuando las 16 casillas están a NULL, la salida toma el valor de la propiedad <b>Relinquish_Default</b>: la posición de reposo elegida en la puesta en marcha. Aquí 0 %, compuerta cerrada.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, cells: { rd: { '0,0': 'ok' } }, cut: ['pa>pv'],
      metrics: { 'Casilla ganadora': 'ninguna', 'Present_Value': '0 %' } },
    { name: 'El horario escribe', text: "El programa horario escribe 60 % con el servicio WriteProperty, sin indicar prioridad. En ese caso es la casilla <b>16</b> la que recibe el valor. Es la única casilla ocupada, así que gana.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '60 %' }, rows: { pa: table({ 16: ['60 %', 'horario'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '16', 'Present_Value': '60 %', 'Casillas ocupadas': '1' } },
    { name: 'El operador fuerza', text: "El operador escribe 100 % en prioridad <b>8</b>, el nivel <i>Manual Operator</i>. La regla cabe en una línea: la salida sigue a la casilla ocupada más prioritaria. La casilla 16 conserva su 60 %, pero ya no cuenta.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'operador'], 16: ['60 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '8', 'Present_Value': '100 %', 'Casillas ocupadas': '2' } },
    { name: 'El horario reescribe', text: "Por la noche, el horario escribe 30 % en su casilla 16. El valor queda guardado, pero la casilla 8 sigue ocupada: la compuerta se queda al 100 %. El forzado del operador no se borra.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'] },
    { name: 'La seguridad va primero', text: "Alarma de incendio: el automatismo de seguridad escribe 0 % en prioridad <b>2</b>, <i>Automatic Life-Safety</i>. La casilla 2 está por encima de la 8: la compuerta se cierra, hayan pedido lo que hayan pedido el operador y el horario.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '0 %' }, rows: { pa: table({ 2: ['0 %', 'seguridad'], 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '2,*': 'ok', '8,*': 'on', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '2', 'Present_Value': '0 %', 'Casillas ocupadas': '3' } },
    { name: 'La seguridad se retira', text: "La alarma ha terminado. La seguridad no escribe un valor nuevo: escribe <b>NULL</b> en la casilla 2, y así la vacía. La casilla ocupada más prioritaria vuelve a ser la 8, y la compuerta vuelve al 100 %.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '100 %' }, rows: { pa: table({ 2: ['NULL', 'seguridad'], 8: ['100 %', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '8,*': 'ok', '16,*': 'on' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '8', 'Present_Value': '100 %', 'Casillas ocupadas': '2' } },
    { name: 'El olvido clásico', text: "La prueba ha terminado. Si el operador escribe 30 % en prioridad 8, la casilla sigue ocupada y el horario no recupera nunca el mando. Tiene que escribir NULL en la 8, devolver el mando (<i>relinquish</i>): entonces gana la casilla 16, y la compuerta vuelve a seguir al horario.",
      show: ALL, state: { pv: 'ok' }, badge: { pv: '30 %' }, rows: { pa: table({ 8: ['NULL', 'operador'], 16: ['30 %', 'horario'] }) }, cells: { pa: { '16,*': 'ok' } }, cut: ['rd>pv'],
      metrics: { 'Casilla ganadora': '16', 'Present_Value': '30 %', 'Casillas ocupadas': '1' } },
  ],
}
}
