// The scene of the lesson. The temperatures, the rule (30 % of valve per degree of gap) and the 21 °C setpoint are an invented example.
// The cycle is folded in two rows: the sensor, the copy of the inputs and the program on top; under them, the valve below the sensor and the copy of the outputs below the program, which carries its name above so that the link down crosses no label.
// The two memories and the program are tables: what the controller holds at this instant, and the two lines it runs from top to bottom.
{
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const RULE = [['error', '21 − medida'], ['válvula', 'error × 30']]
// what the three tables hold at a step: the input copy, the output copy, and the program's two lines (the bare rule when it is not running)
const mem = (e, out, gap) => ({ ein: [['sonda', e + ' °C']], eout: [['válvula', out + ' %']], prog: gap ? [['error', `21 − ${e} = ${gap} °C`], ['válvula', `${gap} × 30 = ${gap * 30} %`]] : RULE })
window.SCENE = {
  nodes: {
    sonde: { at: P(-5.4, 0), kind: 'sensor', size: 0.9, color: 'yellow', label: 'Sonda' },
    ein: { at: P(-1.6, 0), kind: 'matrix', cw: 62, rows: [['sonda', '20 °C']], label: 'Memoria E' },
    prog: { at: P(4.4, 0), kind: 'matrix', cw: 104, rows: RULE },
    eout: { at: P(4.4, 9), kind: 'matrix', cw: 62, rows: [['válvula', '30 %']], label: 'Memoria S' },
    vanne: { at: P(-5.4, 9), kind: 'valve', size: 0.75, color: 'grey', label: 'Válvula' },
  },
  links: [['sonde', 'ein'], ['ein', 'prog'], ['prog', 'eout'], ['eout', 'vanne']],
  metrics: ['Ciclo', 'Fase del ciclo', 'Válvula'],
  steps: [
    { name: 'Un ordenador con prisa', text: "La sonda acaba de pasar de 20 a 19 °C; la válvula sigue al 30 %, ajustada cuando había 20 °C. El controlador no mira la sonda de forma continua: repite sin fin tres gestos, siempre en el mismo orden.",
      state: { sonde: 'hot' }, rows: mem(20, 30), badge: { prog: 'Programa', sonde: '19 °C', vanne: '30 %' },
      metrics: { Ciclo: 'n.º 1', 'Fase del ciclo': '–', 'Válvula': '30 %' } },
    { name: '1. Leer las entradas', text: "Primer gesto: el controlador lee todas sus entradas de golpe y guarda los valores en su memoria de entradas (E). Es una foto del campo en ese instante.",
      rows: mem(19, 30), cells: { ein: { '0,*': 'on' } }, badge: { prog: 'Programa', sonde: '19 °C', vanne: '30 %' },
      flow: [['sonde', 'ein']],
      metrics: { 'Fase del ciclo': 'lectura' } },
    { name: '2. Ejecutar el programa', text: "Segundo gesto: el programa se ejecuta de arriba abajo, sobre la foto. Aquí: consigna 21 °C, medida 19 °C, error 2 °C, y 30 % de válvula por grado. Resultado: 60 %, guardado en la memoria de salidas (S), todavía no en la borna.",
      rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { prog: 'Programa', sonde: '19 °C', vanne: '30 %' },
      flow: [['ein', 'prog', 'eout']],
      metrics: { 'Fase del ciclo': 'programa' } },
    { name: 'La sonda se mueve entretanto', text: "Mientras se ejecuta el programa, la sonda pasa a 18 °C. El programa no lo ve: trabaja sobre la foto tomada al principio del ciclo.",
      state: { sonde: 'hot' }, rows: mem(19, 60, 2), cells: { prog: { '0,*': 'on', '1,*': 'on' } }, badge: { prog: 'Programa', sonde: '18 °C', vanne: '30 %' },
      metrics: { 'Fase del ciclo': 'programa' } },
    { name: '3. Escribir las salidas', text: "Tercer gesto: el controlador copia su memoria de salidas en las bornas. La válvula recibe por fin su orden: 60 %.",
      state: { vanne: 'on' }, rows: mem(19, 60), cells: { eout: { '0,*': 'on' } }, badge: { prog: 'Programa', sonde: '18 °C', vanne: '60 %' },
      flow: [['eout', 'vanne']],
      metrics: { 'Fase del ciclo': 'escritura', 'Válvula': '60 %' } },
    { name: 'Y vuelta a empezar', text: "Nuevo ciclo, nueva foto: esta vez el controlador lee 18 °C. Un ciclo dura de unos milisegundos a un segundo según el controlador, así que este retraso no se nota en una temperatura, que tarda minutos en cambiar.",
      rows: mem(18, 60), cells: { ein: { '0,*': 'on' } }, badge: { prog: 'Programa', sonde: '18 °C', vanne: '60 %' },
      flow: [['sonde', 'ein']],
      metrics: { Ciclo: 'n.º 2', 'Fase del ciclo': 'lectura' } },
    { name: 'El ciclo 2 corrige', text: "Programa: error 3 °C, así que 90 %. Escritura: la válvula pasa al 90 %. Una salida solo cambia al final de un ciclo, y siempre según las entradas leídas al principio.",
      state: { vanne: 'on' }, rows: mem(18, 90, 3), cells: { eout: { '0,*': 'on' } }, badge: { prog: 'Programa', sonde: '18 °C', vanne: '90 %' },
      flow: [['ein', 'prog', 'eout', 'vanne']],
      metrics: { 'Fase del ciclo': 'escritura', 'Válvula': '90 %' } },
  ],
}
}
