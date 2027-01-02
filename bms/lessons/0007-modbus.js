// The scene of the lesson. The frame follows the Modbus specifications (address, function code 03, starting address, quantity, CRC);
// the devices, their addresses, their registers (99 to 101) and the values in them are an invented example; the CRC bytes are worked out by the specification's method.
// Every step shows the machine (the .3d.js beside this file); the flat drawing stays for a browser without 3D. READS repeats the three tables of the .3d.js, for the figures: change both.
// The four devices share one pair of wires, drawn as a chain going down to the right (master, then slaves 1, 2, 3).
// Under them, the message as a table of one row of bytes with the name of each part under it: req is the master's question, ans the slave's answer.
{
const BUS = ['m', 's1', 's2', 's3'], ALONG = ['m', 's1', 's2', 's3'], BACK = ['s3', 's2', 's1', 'm']
const PARTS = ['dirección', 'función', 'registro', 'cuántos', 'control'], BYTES = ['03', '03', '00 63', '00 01', 'CRC']
// the question with its first n parts written
const req = (n) => [BYTES.map((b, i) => (i < n ? b : '')), PARTS.map((p, i) => (i < n ? p : ''))]
// what each register of each slave gives once its table is applied, registers 99, 100 and 101
const READS = { 1: ['1280 → 12,80 A', '2314 → 231,4 V', '4998 → 49,98 Hz'], 2: ['4500 → 45,00 Hz', '4150 → 41,50 Hz', '63 → 6,3 A'], 3: ['482 → 48,2 %', '215 → 21,5 °C', '640 → 640 ppm'] }
const hex = (n) => n.toString(16).toUpperCase().padStart(4, '0').replace(/(..)/, '$1 ')
window.SCENE = {
  machine: {
    file: '0007-modbus.3d.js',
    start: { mode: 1, mac: 3, reg: 99, hit: 0 },
    controls: [{ id: 'mac', label: 'Dirección', min: 1, max: 5 }, { id: 'reg', label: 'Primera casilla', min: 98, max: 100 }, { id: 'hit', label: 'Byte dañado', min: 0, max: 8 }],
    read: ({ mode, mac, reg, hit }) => {
      const nobody = mac > 3, lost = nobody || hit > 0, value = READS[mac]?.[reg - 98]
      if (mode === 2) return { metrics: { Mensaje: nobody ? `al ${mac}: no existe` : `pregunta al ${mac}` } }
      if (mode === 4) return { metrics: { Mensaje: `casilla ${reg}` }, tags: { box: `${hex(reg)} = ${reg}`, cell: `n.º ${reg + 1}` } }
      if (mode === 5) return { metrics: { Mensaje: hit ? 'dañado: se descarta' : 'intacto' } }
      if (mode === 7) return { metrics: { 'Quién habla': nobody ? 'nadie' : `el esclavo ${mac}`, Mensaje: nobody ? 'sin respuesta' : 'respuesta', 'Valor leído': nobody ? '–' : value }, tags: { value: nobody ? '' : `${hex(Number.parseInt(value))} = ${Number.parseInt(value)}` } }
      if (mode === 9) return { metrics: { 'Quién habla': lost ? 'solo el maestro' : `maestro, esclavo ${mac}`, Mensaje: hit ? 'dañado: se descarta' : nobody ? 'sin respuesta' : 'pregunta, respuesta', 'Valor leído': lost ? '–' : value } }
      return {}
    },
  },
  nodes: {
    m: { at: [0, 0], kind: 'controller', color: 'blue', label: 'Controlador' },
    s1: { at: [3, 0], kind: 'meter', color: 'grey', label: 'Contador 1' },
    s2: { at: [6, 0], kind: 'drive', color: 'grey', size: 0.9, label: 'Variador 2' },
    s3: { at: [9, 0], kind: 'sensor', color: 'grey', label: 'Sonda 3' },
    req: { at: [10.2, 5.7], kind: 'matrix', cw: 84, rows: req(5), label: 'La pregunta del maestro' },
    ans: { at: [10.2, 5.7], kind: 'matrix', cw: 84, rows: [['03', '03', '02', '00 D7', 'CRC'], ['dirección', 'función', 'n.º bytes', 'valor', 'control']], label: 'La respuesta del esclavo 3' },
  },
  links: [['m', 's1', 'both'], ['s1', 's2', 'both'], ['s2', 's3', 'both']],
  metrics: ['Quién habla', 'Mensaje', 'Valor leído'],
  legend: { pregunta: '#1d5fbf', 'respuesta': '#2e7d32', fallo: '#c4242a' },
  steps: [
    { name: 'Tres equipos, dos hilos', text: "Un contador, un variador y una sonda, de tres marcas, conectados al mismo par de hilos que el controlador. Si todos hablan cuando quieren, los mensajes se mezclan. <b>Modbus</b> fija quién habla y cómo.",
      machine: { set: { mode: 0 }, slider: 'none', tags: { master: 'Controlador', pair: 'Dos hilos', s1: 'Contador 1', s2: 'Variador 2', s3: 'Sonda 3' } },
      show: BUS,
      metrics: { 'Quién habla': '–', Mensaje: '–', 'Valor leído': '–' } },
    { name: 'Un solo maestro', text: "Un solo equipo tiene derecho a empezar: el <b>maestro</b> (<i>master</i>), aquí el controlador. Los demás son <b>esclavos</b> (<i>slaves</i>): nunca hablan sin que les pregunten, y nunca entre ellos.",
      machine: { set: { mode: 1 }, slider: 'none', tags: { master: 'Maestro', s1: 'Esclavo', s2: 'Esclavo', s3: 'Esclavo' } },
      show: BUS, state: { m: 'on' }, badge: { m: 'maestro', s1: 'esclavo', s2: 'esclavo', s3: 'esclavo' },
      metrics: { 'Quién habla': 'el maestro' } },
    { name: 'La dirección', text: "Cada esclavo tiene una dirección única, de 1 a 247. El mensaje del maestro empieza por ella. Todos los esclavos lo reciben; solo el n.º 3 se da por aludido. Cambia la dirección: ¿quién se da por aludido con un 4?",
      machine: { set: { mode: 2 }, slider: 'mac', tags: { addr: 'Dirección' } },
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(1) }, cells: { req: { '0,0': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }],
      metrics: { Mensaje: 'pregunta' } },
    { name: 'El código de función', text: "Después, un <b>byte</b> dice qué hacer: el <b>código de función</b>. Un byte es un número de 0 a 255, escrito aquí en hexadecimal (en base 16): dos signos, de 0 a 9 y de A a F. 03 quiere decir «léeme registros» (<i>read holding registers</i>). 06 escribe uno; 01 lee bits.",
      machine: { set: { mode: 3 }, slider: 'none', tags: { func: 'Función' } },
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(2) }, cells: { req: { '0,1': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'Qué registro, cuántos', text: "Un esclavo guarda sus valores en casillas numeradas, los <b>registros</b>. Cada una tiene 16 bits, es decir, dos bytes: un número de 0 a 65 535. El maestro da la primera casilla (00 63 en hexadecimal, es decir, 99) y el número de casillas (1). Trampa: el mensaje cuenta desde 0, así que 99 designa el registro n.º 100.",
      machine: { set: { mode: 4 }, slider: 'reg', tags: {} },
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(4) }, cells: { req: { '0,2': 'on', '0,3': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'El control', text: "Para terminar, dos bytes calculados a partir de todo el mensaje: el <b>CRC</b>. Quien recibe repite el cálculo; un resultado distinto significa que el mensaje se ha dañado por el camino. Elige un byte y estropéalo: el CRC recalculado ya no coincide, y el esclavo descarta el mensaje sin contestar.",
      machine: { set: { mode: 5 }, slider: 'hit', tags: { crc: 'CRC', sum: 'Recalculado' } },
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, cells: { req: { '0,4': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'El esclavo 3 responde', text: "La respuesta tiene la misma forma: su dirección, el mismo código de función, el número de bytes que siguen (2, un registro), el valor y su propio CRC.",
      machine: { set: { mode: 6 }, slider: 'none', tags: { count: 'N.º de bytes', cell: 'Copia' } },
      show: [...BUS, 'ans'], state: { s3: 'on' }, badge: { m: 'maestro', s3: 'esclavo' },
      flow: [{ path: BACK, kind: 'respuesta' }],
      metrics: { 'Quién habla': 'el esclavo 3', Mensaje: 'respuesta' } },
    { name: 'Leer el valor', text: "00 D7 en hexadecimal es 215. Modbus transporta un número, sin unidad ni coma. Es la tabla de registros del fabricante la que dice: «registro 100, temperatura en décimas de grado». Por tanto, 21,5 °C. Prueba con el 1 y el 2: la misma casilla guarda otra medida, con otra escala.",
      machine: { set: { mode: 7 }, slider: 'mac', tags: {} },
      show: [...BUS, 'ans'], state: { m: 'ok' }, badge: { m: '215 → 21,5 °C' }, cells: { ans: { '*,3': 'ok' } },
      metrics: { 'Valor leído': '21,5 °C' } },
    { name: 'Un esclavo mudo', text: "El maestro pasa al siguiente: es el sondeo por turnos (<i>polling</i>). El contador n.º 1 está desconectado: no hay respuesta. El maestro espera un tiempo fijado (<i>time-out</i>), anota el error y sigue su ronda.",
      machine: { set: { mode: 8 }, slider: 'none', tags: { dead: 'Desconectado' } },
      show: [...BUS, 'req'], state: { s1: 'off', m: 'hot' }, badge: { s1: 'sin respuesta', m: 'time-out' }, rows: { req: [['01', '03', '…', '…', 'CRC'], PARTS] }, cells: { req: { '0,0': 'hot' } },
      flow: [{ path: ['m', 's1'], kind: 'fallo' }],
      metrics: { 'Quién habla': 'el maestro', Mensaje: ['sin respuesta', 'bad'], 'Valor leído': '–' } },
    { name: 'Te toca', text: "Ahora preguntas tú. El controlador necesita la <b>corriente del contador</b>. Busca su número en la tabla del fabricante (la hoja de arriba sigue a la dirección que pides), elige <b>la dirección</b> y <b>la primera casilla</b>, y mira qué vuelve. Prueba también una dirección que no existe, o un byte dañado: nadie contesta.",
      machine: { set: { mode: 9, mac: 3, reg: 99, hit: 0 }, tags: {}, goal: { text: 'Objetivo: leer la corriente del contador.', test: ({ mac, reg, hit }) => mac === 1 && reg === 98 && !hit, done: 'Conseguido: 1280 centésimas, 12,80 A. La tabla dice n.º 99; el mensaje, casilla 98 (00 62).' } },
      show: [...BUS, 'req'], state: { s1: 'on', m: 'on' }, badge: { m: 'maestro', s1: 'corriente: n.º 99' }, rows: { req: [['?', '03', '?', '00 01', 'CRC'], PARTS] }, cells: { req: { '0,0': 'on', '0,2': 'on' } },
      flow: [{ path: ['m', 's1'], kind: 'pregunta' }],
      metrics: { 'Quién habla': 'el maestro', Mensaje: 'pregunta', 'Valor leído': '–' } },
  ],
}
}
