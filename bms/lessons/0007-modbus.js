// The scene of the lesson. The frame follows the Modbus specifications (address, function code 03, starting address, quantity, CRC);
// the devices, their addresses, register 100 and its value 215 are an invented example.
// The four devices share one pair of wires, drawn as a chain going down to the right (master, then slaves 1, 2, 3).
// Under them, the message as a table of one row of bytes with the name of each part under it: req is the master's question, ans the slave's answer.
{
const BUS = ['m', 's1', 's2', 's3'], ALONG = ['m', 's1', 's2', 's3'], BACK = ['s3', 's2', 's1', 'm']
const PARTS = ['dirección', 'función', 'registro', 'cuántos', 'control'], BYTES = ['03', '03', '00 63', '00 01', 'CRC']
// the question with its first n parts written
const req = (n) => [BYTES.map((b, i) => (i < n ? b : '')), PARTS.map((p, i) => (i < n ? p : ''))]
window.SCENE = {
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
  legend: { pregunta: '#1d5fbf', 'respuesta': '#2e7d32', 'sin respuesta': '#c4242a' },
  steps: [
    { name: 'Tres equipos, dos hilos', text: "Un contador, un variador y una sonda, de tres marcas, conectados al mismo par de hilos que el controlador. Si todos hablan cuando quieren, los mensajes se mezclan. <b>Modbus</b> fija quién habla y cómo.",
      show: BUS,
      metrics: { 'Quién habla': '–', Mensaje: '–', 'Valor leído': '–' } },
    { name: 'Un solo maestro', text: "Un solo equipo tiene derecho a empezar: el <b>maestro</b> (<i>master</i>), aquí el controlador. Los demás son <b>esclavos</b> (<i>slaves</i>): nunca hablan sin que les pregunten, y nunca entre ellos.",
      show: BUS, state: { m: 'on' }, badge: { m: 'maestro', s1: 'esclavo', s2: 'esclavo', s3: 'esclavo' },
      metrics: { 'Quién habla': 'el maestro' } },
    { name: 'La dirección', text: "Cada esclavo tiene una dirección única, de 1 a 247. El mensaje del maestro empieza por ella. Todos los esclavos lo reciben; solo el n.º 3 se da por aludido.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(1) }, cells: { req: { '0,0': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }],
      metrics: { Mensaje: 'pregunta' } },
    { name: 'El código de función', text: "Después, un <b>byte</b> dice qué hacer: el <b>código de función</b>. Un byte es un número de 0 a 255, escrito aquí en hexadecimal (en base 16): dos signos, de 0 a 9 y de A a F. 03 quiere decir «léeme registros» (<i>read holding registers</i>). 06 escribe uno; 01 lee bits.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(2) }, cells: { req: { '0,1': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'Qué registro, cuántos', text: "Un esclavo guarda sus valores en casillas numeradas, los <b>registros</b>. Cada una tiene 16 bits, es decir, dos bytes: un número de 0 a 65 535. El maestro da la primera casilla (00 63 en hexadecimal, es decir, 99) y el número de casillas (1). Trampa: el mensaje cuenta desde 0, así que 99 designa el registro n.º 100.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, rows: { req: req(4) }, cells: { req: { '0,2': 'on', '0,3': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'El control', text: "Para terminar, dos bytes calculados a partir de todo el mensaje: el <b>CRC</b>. Quien recibe repite el cálculo; un resultado distinto significa que el mensaje se ha dañado por el camino.",
      show: [...BUS, 'req'], state: { s3: 'on' }, badge: { m: 'maestro' }, cells: { req: { '0,4': 'on' } },
      flow: [{ path: ALONG, kind: 'pregunta' }] },
    { name: 'El esclavo 3 responde', text: "La respuesta tiene la misma forma: su dirección, el mismo código de función, el número de bytes que siguen (2, un registro), el valor y su propio CRC.",
      show: [...BUS, 'ans'], state: { s3: 'on' }, badge: { m: 'maestro', s3: 'esclavo' },
      flow: [{ path: BACK, kind: 'respuesta' }],
      metrics: { 'Quién habla': 'el esclavo 3', Mensaje: 'respuesta' } },
    { name: 'Leer el valor', text: "00 D7 en hexadecimal es 215. Modbus transporta un número, sin unidad ni coma. Es la tabla de registros del fabricante la que dice: «registro 100, temperatura en décimas de grado». Por tanto, 21,5 °C.",
      show: [...BUS, 'ans'], state: { m: 'ok' }, badge: { m: '215 → 21,5 °C' }, cells: { ans: { '*,3': 'ok' } },
      metrics: { 'Valor leído': ['21,5 °C', 'good'] } },
    { name: 'Un esclavo mudo', text: "El maestro pasa al siguiente: es el sondeo por turnos (<i>polling</i>). El contador n.º 1 está desconectado: no hay respuesta. El maestro espera un tiempo fijado (<i>time-out</i>), anota el error y sigue su ronda.",
      show: [...BUS, 'req'], state: { s1: 'off', m: 'hot' }, badge: { s1: 'sin respuesta', m: 'time-out' }, rows: { req: [['01', '03', '…', '…', 'CRC'], PARTS] }, cells: { req: { '0,0': 'hot' } },
      flow: [{ path: ['m', 's1'], kind: 'sin respuesta' }],
      metrics: { 'Quién habla': 'el maestro', Mensaje: ['sin respuesta', 'bad'], 'Valor leído': '–' } },
  ],
}
}
