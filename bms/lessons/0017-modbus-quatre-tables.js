// The scene of the lesson. The four tables, their size and access, the function codes and the exception response follow the Modbus application protocol specification;
// the device (an air handling unit controller), its four points and their values are an invented example.
// Q(px, py) places a node by its position on screen, in pixels of the drawing. The master and the slave on top, joined by the bus.
// Under the slave, what it holds: first the manufacturer's list of four points (step 1), then its four tables as one table,
// a column per access and a block of rows per size, with the function codes that read and write each table under its name.
{
const Q = (px, py) => [(py / 22 + px / 38.1) / 2, (py / 22 - px / 38.1) / 2]
// the tables with the codes of the first n of them written, in the order the lesson meets them: Discrete Inputs, Coils, Input Registers, Holding Registers
const tables = (n) => [
  ['', 'solo leer', 'leer, escribir'],
  ['1 bit', 'Discrete Inputs', 'Coils'],
  ['lee', n > 0 ? '02' : '', n > 1 ? '01' : ''],
  ['escribe', n > 0 ? 'ninguno' : '', n > 1 ? '05 · 15' : ''],
  ['16 bits', 'Input Registers', 'Holding Registers'],
  ['lee', n > 2 ? '04' : '', n > 3 ? '03' : ''],
  ['escribe', n > 2 ? 'ninguno' : '', n > 3 ? '06 · 16' : ''],
]
const ALL = ['m', 'sl', 'tab']
window.SCENE = {
  nodes: {
    m: { at: Q(-110, 0), kind: 'controller', color: 'blue', label: 'Maestro' },
    sl: { at: Q(110, 0), kind: 'controller', color: 'green', label: 'Esclavo' },
    pts: { at: Q(0, 260), kind: 'matrix', cw: 210, rows: [['fallo de ventilador'], ['orden de marcha'], ['temperatura medida'], ['consigna']], label: 'Tabla del fabricante del esclavo' },
    tab: { at: Q(0, 320), kind: 'matrix', cw: 152, rows: tables(4), label: 'Las cuatro tablas del esclavo' },
  },
  links: [['m', 'sl', 'both']],
  metrics: ['Tabla', 'Contenido', 'Códigos de función'],
  legend: { lectura: '#1d5fbf', 'escritura': '#2e7d32', rechazo: '#c4242a' },
  steps: [
    { name: 'Cuatro puntos, ¿dónde están?', text: "La tabla del fabricante de un controlador de UTA incluye un fallo de ventilador, una orden de marcha, una temperatura medida y una consigna. Ya conoces el código 03, que lee registros. Pero el 03 solo ve una parte del equipo: un esclavo Modbus guarda sus datos en <b>cuatro tablas</b>.",
      show: ['m', 'sl', 'pts'], badge: { m: '¿03?' }, state: { m: 'hot' },
      metrics: { Tabla: '–', Contenido: '–', 'Códigos de función': '–' } },
    { name: 'Dos preguntas, cuatro tablas', text: "Dos preguntas lo ordenan todo: ¿el dato es un solo <b>bit</b> o una palabra de <b>16 bits</b>?, ¿y el maestro solo puede leerlo o también escribirlo? Dos respuestas por dos respuestas: cuatro tablas, colocadas aquí en dos columnas y dos pisos.",
      show: ALL, rows: { tab: tables(0) },
      metrics: { Tabla: 'las cuatro' } },
    { name: 'Discrete Inputs', text: "Un bit de solo lectura: lo que el equipo constata en todo o nada, aquí el contacto de fallo del ventilador. El código de función <b>02</b> (<i>Read Discrete Inputs</i>) lee esta tabla, y ningún código escribe en ella.",
      show: ALL, badge: { m: '02', sl: 'fallo de ventilador: 0' }, rows: { tab: tables(1) }, cells: { tab: { '1,1': 'on', '2,1': 'on', '3,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'Discrete Inputs', Contenido: '1 bit · solo leer', 'Códigos de función': '02' } },
    { name: 'Coils', text: "También un bit, pero el maestro puede escribirlo: una orden todo o nada, aquí la marcha del ventilador. <b>01</b> lee coils, <b>05</b> escribe uno solo (FF 00 para ON, 00 00 para OFF) y 15 escribe varios de una vez.",
      show: ALL, badge: { m: '05', sl: 'marcha: ON' }, rows: { tab: tables(2) }, cells: { tab: { '1,2': 'on', '2,2': 'on', '3,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'escritura' }],
      metrics: { Tabla: 'Coils', Contenido: '1 bit · leer, escribir', 'Códigos de función': '01 · 05 · 15' } },
    { name: 'Input Registers', text: "Una palabra de 16 bits de solo lectura: una medida, aquí la temperatura de impulsión. El código <b>04</b> (<i>Read Input Registers</i>) la lee. Igual que con los Discrete Inputs, nada permite escribir en ella.",
      show: ALL, badge: { m: '04', sl: 'impulsión: 215' }, rows: { tab: tables(3) }, cells: { tab: { '4,1': 'on', '5,1': 'on', '6,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'Input Registers', Contenido: '16 bits · solo leer', 'Códigos de función': '04' } },
    { name: 'Holding Registers', text: "Una palabra de 16 bits que el maestro puede escribir: un ajuste, aquí la consigna. Es la tabla de la lección anterior: <b>03</b> lee, <b>06</b> escribe un registro, 16 escribe varios.",
      show: ALL, badge: { m: '06', sl: 'consigna: 220' }, cells: { tab: { '4,2': 'on', '5,2': 'on', '6,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'escritura' }],
      metrics: { Tabla: 'Holding Registers', Contenido: '16 bits · leer, escribir', 'Códigos de función': '03 · 06 · 16' } },
    { name: 'Mismo número, otra casilla', text: "Cada tabla tiene su propia numeración, que empieza en 0 dentro del mensaje. Así que la dirección 0 existe cuatro veces. Es el código de función el que elige la tabla: 04 en la dirección 0 devuelve la medida, 03 en la misma dirección devuelve la consigna.",
      show: ALL, badge: { m: '¿dirección 0?', sl: '04 → 215 · 03 → 220' }, cells: { tab: { '4,1': 'on', '5,1': 'on', '4,2': 'on', '5,2': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'según el código', Contenido: 'dirección 0', 'Códigos de función': '04 o 03' } },
    { name: 'El esclavo rechaza', text: "El maestro pide con 04 una dirección que esta tabla no contiene. El esclavo responde de todos modos, con una <b>excepción</b>: el código de función más 80 en hexadecimal (04 pasa a ser 84), y luego el código 02, <i>Illegal Data Address</i>. No es una avería del bus: la pregunta apunta a la casilla equivocada.",
      show: ALL, state: { m: 'hot' }, badge: { m: 'recibe: 84 02', sl: 'dirección desconocida' }, cells: { tab: { '4,1': 'hot', '5,1': 'hot' } },
      flow: [{ path: ['sl', 'm'], kind: 'rechazo' }],
      metrics: { Tabla: 'Input Registers', Contenido: ['excepción 02', 'bad'], 'Códigos de función': '04 → 84' } },
  ],
}
}
