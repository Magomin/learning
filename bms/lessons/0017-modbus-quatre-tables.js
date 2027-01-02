// The scene of the lesson. The four tables, their size and access, the function codes and the exception response follow the Modbus application protocol specification;
// the device (an air handling unit controller), its points, their addresses and their values are an invented example.
// Every step shows the machine (the .3d.js beside this file); the flat drawing stays for a browser without 3D.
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
// One exchange with the slave of the machine (the .3d.js beside this file draws it, read() says it): what is in its four tables, which one the code opens, the bytes that arrive and those that leave.
// code 1 to 6 (0: nothing arrives), dir the address, bit and val what is written; src 1: bit moves the fault contact and val the supply probe instead.
const NAMES = ['Discrete Inputs', 'Coils', 'Input Registers', 'Holding Registers']
const hex = (n) => n.toString(16).toUpperCase().padStart(2, '0'), word = (n) => [hex(n >> 8), hex(n & 255)]
const exchange = ({ code, dir, bit, val, src }) => {
  const table = [undefined, 1, 0, 3, 2, 1, 3][code], write = code > 4
  const cells = [[src ? bit : 0, 0], [1, 0], [src ? val : 215, 84], [220]]
  const ok = dir < cells[table]?.length
  if (ok && write) cells[table][dir] = code === 5 ? bit : val
  const ask = code ? [hex(code), ...word(dir), ...(code === 5 ? [bit ? 'FF' : '00', '00'] : code === 6 ? word(val) : ['00', '01'])] : []
  const answer = !code ? [] : !ok ? [hex(code + 128), '02'] : write ? ask : table < 2 ? [hex(code), '01', hex(cells[table][dir])] : [hex(code), '02', ...word(cells[table][dir])]
  return { table, write, ok, cells, ask, answer }
}
const deg = (v) => `${(v / 10).toFixed(1).replace('.', ',')}\u00a0°C`
window.SCENE = {
  machine: {
    file: '0017-modbus-quatre-tables.3d.js',
    start: { code: 4, dir: 0, bit: 0, val: 220, src: 0, known: 4 },
    controls: [{ id: 'code', label: 'Código', min: 1, max: 6 }, { id: 'dir', label: 'Dirección', min: 0, max: 2 }, { id: 'bit', label: 'Bit', min: 0, max: 1 }, { id: 'val', label: 'Valor', min: 0, max: 400 }],
    exchange,
    read: (p) => {
      if (p.known < 1) return {}
      const { table, write, ok, cells } = exchange(p), v = cells[table][p.dir]
      const means = ok && [['sin fallo', 'fallo'], ['limpio', 'sucio'], ['paro', 'marcha'], ['paro', 'marcha']][table * 2 + p.dir]
      const inside = ok ? (table < 2 ? `${v} → ${means[v]}` : `${v} → ${deg(v)}`) : 'excepción 02'
      return { metrics: { Tabla: NAMES[table], Contenido: inside, 'Códigos de función': ok ? `0${p.code}: ${write ? 'escribe' : 'lee'}` : `0${p.code} → 8${p.code}` },
        tags: { wrong: ok ? '' : 'No existe', value: ok && table > 1 ? `${v}` : '', ask: p.known === 2 ? (p.bit ? 'FF 00 = ON' : '00 00 = OFF') : '' } }
    },
  },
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
      machine: { set: { code: 3, known: -1 }, slider: 'none', tags: { fault: 'Fallo', fan: 'Marcha', probe: 'Medida', lcd: 'Consigna' } },
      show: ['m', 'sl', 'pts'], badge: { m: '¿03?' }, state: { m: 'hot' },
      metrics: { Tabla: '–', Contenido: '–', 'Códigos de función': '–' } },
    { name: 'Dos preguntas, cuatro tablas', text: "Dos preguntas lo ordenan todo: ¿el dato es un solo <b>bit</b> o una palabra de <b>16 bits</b>?, ¿y el maestro solo puede leerlo o también escribirlo? Dos respuestas por dos respuestas: cuatro tablas, colocadas aquí en dos columnas y dos pisos.",
      machine: { set: { code: 0, known: 0 }, slider: 'none', tags: { left: 'Solo leer', right: 'Leer y escribir', one: '1 bit', sixteen: '16 bits' } },
      show: ALL, rows: { tab: tables(0) },
      metrics: { Tabla: 'las cuatro' } },
    { name: 'Discrete Inputs', text: "Un bit de solo lectura: lo que el equipo constata en todo o nada, aquí el contacto de fallo del ventilador. El código de función <b>02</b> (<i>Read Discrete Inputs</i>) lee esta tabla, y ningún código escribe en ella. Mueve «Bit» y mira el contacto: es él quien llena la casilla.",
      machine: { set: { code: 2, known: 1, src: 1, bit: 0, val: 215 }, slider: 'bit', zoom: 1.5, target: [-1.95, 1.25, 0], tags: { fault: 'Contacto', glass: 'Cristal' } },
      show: ALL, badge: { m: '02', sl: 'fallo de ventilador: 0' }, rows: { tab: tables(1) }, cells: { tab: { '1,1': 'on', '2,1': 'on', '3,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'Discrete Inputs', Contenido: '1 bit · solo leer', 'Códigos de función': '02' } },
    { name: 'Coils', text: "También un bit, pero el maestro puede escribirlo: una orden todo o nada, aquí la marcha del ventilador. <b>01</b> lee coils, <b>05</b> escribe uno solo (FF 00 para ON, 00 00 para OFF) y 15 escribe varios de una vez.",
      machine: { set: { code: 5, known: 2, bit: 1 }, slider: 'bit', zoom: 1.5, target: [2, 1.25, 0], tags: { relay: 'Relé', fan: 'Ventilador' } },
      show: ALL, badge: { m: '05', sl: 'marcha: ON' }, rows: { tab: tables(2) }, cells: { tab: { '1,2': 'on', '2,2': 'on', '3,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'escritura' }],
      metrics: { Tabla: 'Coils', Contenido: '1 bit · leer, escribir', 'Códigos de función': '01 · 05 · 15' } },
    { name: 'Input Registers', text: "Una palabra de 16 bits de solo lectura: una medida, aquí la temperatura de impulsión. El código <b>04</b> (<i>Read Input Registers</i>) la lee. Igual que con los Discrete Inputs, nada permite escribir en ella. Mueve «Valor»: cambia la sonda, y con ella los 16 bits.",
      machine: { set: { code: 4, known: 3, src: 1, val: 215 }, slider: 'val', zoom: 1.5, target: [-1.95, -1.5, 0], tags: { probe: 'Sonda' } },
      show: ALL, badge: { m: '04', sl: 'impulsión: 215' }, rows: { tab: tables(3) }, cells: { tab: { '4,1': 'on', '5,1': 'on', '6,1': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'Input Registers', Contenido: '16 bits · solo leer', 'Códigos de función': '04' } },
    { name: 'Holding Registers', text: "Una palabra de 16 bits que el maestro puede escribir: un ajuste, aquí la consigna. Es la tabla de la lección anterior: <b>03</b> lee, <b>06</b> escribe un registro, 16 escribe varios. Mueve «Valor»: el maestro cambia la casilla, y la casilla la pantalla.",
      machine: { set: { code: 6, known: 4, val: 220 }, slider: 'val', zoom: 1.5, target: [2, -1.5, 0], tags: { lcd: 'Pantalla' } },
      show: ALL, badge: { m: '06', sl: 'consigna: 220' }, cells: { tab: { '4,2': 'on', '5,2': 'on', '6,2': 'on' } },
      flow: [{ path: ['m', 'sl'], kind: 'escritura' }],
      metrics: { Tabla: 'Holding Registers', Contenido: '16 bits · leer, escribir', 'Códigos de función': '03 · 06 · 16' } },
    { name: 'Mismo número, otra casilla', text: "Cada tabla tiene su propia numeración, que empieza en 0 dentro del mensaje. Así que la dirección 0 existe cuatro veces. Es el código de función el que elige la tabla: 04 en la dirección 0 devuelve la medida, 03 en la misma dirección devuelve la consigna. Mueve «Código» y sigue el marco.",
      machine: { set: { code: 4, bit: 1 }, slider: 'code', tags: { table: 'Tabla', cell: 'Casilla' } },
      show: ALL, badge: { m: '¿dirección 0?', sl: '04 → 215 · 03 → 220' }, cells: { tab: { '4,1': 'on', '5,1': 'on', '4,2': 'on', '5,2': 'on' } },
      flow: [{ path: ['sl', 'm'], kind: 'lectura' }],
      metrics: { Tabla: 'según el código', Contenido: 'dirección 0', 'Códigos de función': '04 o 03' } },
    { name: 'El esclavo rechaza', text: "El maestro pide con 04 una dirección que esta tabla no contiene. El esclavo responde de todos modos, con una <b>excepción</b>: el código de función más 80 en hexadecimal (04 pasa a ser 84), y luego el código 02, <i>Illegal Data Address</i>. No es una avería del bus: la pregunta apunta a la casilla equivocada. Con las direcciones 0 y 1 sí hay respuesta.",
      machine: { set: { code: 4, dir: 2 }, slider: 'dir' },
      show: ALL, state: { m: 'hot' }, badge: { m: 'recibe: 84 02', sl: 'dirección desconocida' }, cells: { tab: { '4,1': 'hot', '5,1': 'hot' } },
      flow: [{ path: ['sl', 'm'], kind: 'rechazo' }],
      metrics: { Tabla: 'Input Registers', Contenido: 'excepción 02', 'Códigos de función': '04 → 84' } },
    { name: 'Te toca', text: "El maestro quiere poner en marcha la <b>bomba</b>. Ha escrito 1 con el código 06 en la dirección 1, y el esclavo lo rechaza: 86 02. Busca el código, la dirección y el bit que cierran el relé de la bomba. «Bit» es lo que escribe 05; «Valor», lo que escribe 06.",
      machine: { set: { code: 6, dir: 1, bit: 0, val: 1 }, tags: { pump: 'Bomba' }, goal: { text: 'Objetivo: la bomba en marcha.', test: ({ code, dir, bit }) => code === 5 && dir === 1 && bit === 1, done: 'Conseguido. 05 elige los Coils, 1 es la casilla de la bomba y ON viaja como FF 00.' } },
      show: ALL, state: { m: 'hot' }, badge: { m: '06 → 86 02', sl: 'sin casilla 1' }, cells: { tab: { '4,2': 'hot', '6,2': 'hot' } },
      flow: [{ path: ['sl', 'm'], kind: 'rechazo' }],
      metrics: { Tabla: 'Holding Registers', Contenido: 'excepción 02', 'Códigos de función': '06 → 86' } },
  ],
}
}
