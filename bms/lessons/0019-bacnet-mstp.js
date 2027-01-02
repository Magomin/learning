// The scene of the lesson: one RS-485 pair, four BACnet MS/TP masters (one of them powered later) and one slave.
// The token, Poll For Master, Max_Info_Frames, Max_Master and the address ranges follow public manufacturers' MS/TP guides;
// the devices and their MAC addresses are an invented example.
// The steps show the machine (the .3d.js beside this file); the flat drawing stays for a browser without 3D. On the cable the order is 0, 2, 1, 3, slave: the token goes by address, not by place.
// One unanswered call costs 22 ms: a frame of 8 bytes at 38400 baud (2 ms), then the 20 ms a master waits before it gives up. 10 ms per pass of the token is an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The pair runs along the top row, then down to a second row: three devices across fit a phone.
{
const seconds = (ms) => `${(ms / 1000).toFixed(ms < 995 ? 2 : 1).replace('.', ',')} s`
const ring = ({ mm, last }) => { const n = last <= mm ? 4 : 3, empty = mm + 1 - n; return { n, empty, ms: 10 * n + 22 * empty } }
const WITH_STRIP = { zoom: 0.9, target: [0.15, -0.95, 0] } // from a little further: the time of one round lies under the plate
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
window.SCENE = {
  machine: {
    file: '0019-bacnet-mstp.3d.js',
    start: { mode: 1, mm: 127, last: 3, slow: 100 },
    controls: [{ id: 'slow', label: 'Cámara lenta', min: 10, max: 200, step: 10, unit: '×' }, { id: 'mm', label: 'Max_Master', min: 3, max: 127 }, { id: 'last', label: 'MAC del último', min: 3, max: 40 }],
    read: ({ mode, mm, last }) => {
      if (mode !== 7) return {}
      const { n, empty, ms } = ring({ mm, last })
      return { metrics: { 'En el anillo': n === 4 ? `0, 1, 2, ${last}` : `0, 1, 2 (sin el ${last})`, 'En el bus': empty ? `${empty} en vano` : 'solo el testigo', 'Primera vuelta': seconds(ms) },
        tags: { round: `Vuelta: ${seconds(ms)}`, nobody: empty ? 'Aquí no hay nadie' : '', last: n === 4 ? '' : `El ${last}, fuera` } }
    },
  },
  nodes: {
    n0: { at: P(-3.4, 0), kind: 'controller', color: 'blue', size: 0.9, label: 'Controlador 0' },
    n1: { at: P(3.4, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 1' },
    n2: { at: P(0, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 2' },
    n3: { at: P(0, 8.5), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 3' },
    sl: { at: P(-3.4, 8.5), kind: 'sensor', color: 'grey', label: 'Sonda esclava' },
  },
  links: [['n0', 'n2', 'both'], ['n2', 'n1', 'both'], ['n1', 'n3', 'both'], ['n3', 'sl', 'both']],
  metrics: ['Testigo en', 'En el anillo', 'En el bus', 'Primera vuelta'],
  legend: { testigo: '#e8741f', 'pregunta': '#1d5fbf', 'respuesta': '#2e9a3c', 'Poll For Master': '#8e44ad', 'señales mezcladas': '#c4242a' },
  steps: [
    { name: 'Varios quieren hablar', text: "En Modbus, un solo maestro interroga. En BACnet, cada controlador puede tener algo que preguntar: un Who-Is, la lectura de un valor de un vecino. En un par RS-485 (dos hilos trenzados que comparten todos los equipos, como en Modbus), dos equipos que transmiten a la vez lo embrollan todo. Mira las lámparas del 0 y del 1.",
      machine: { set: { mode: 0 }, tags: { pair: 'Par trenzado', end: '120 Ω', off: 'Sin tensión' } },
      state: { n0: 'hot', n1: 'hot', n3: 'off' }, badge: { n2: 'ilegible', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n2'], kind: 'señales mezcladas' }, { path: ['n1', 'n2'], kind: 'señales mezcladas' }],
      metrics: { 'Testigo en': '–', 'En el anillo': '–', 'En el bus': ['colisión', 'bad'] } },
    { name: 'Un testigo', text: "<b>MS/TP</b> (<i>Master-Slave / Token-Passing</i>) ordena el turno de palabra con un <b>testigo</b> (<i>token</i>): un derecho a transmitir del que solo existe un ejemplar, como el de una carrera de relevos. Solo el equipo que lo tiene puede empezar un intercambio. Los demás escuchan.",
      machine: { set: { mode: 1 }, tags: { token: 'Testigo', mac: 'Dirección MAC', slave: 'Esclavo' } },
      state: { n0: 'on', n3: 'off' }, badge: { n0: 'testigo', n3: 'sin tensión' },
      metrics: { 'Testigo en': 'MAC 0', 'En el anillo': '0, 1, 2', 'En el bus': 'silencio' } },
    { name: 'Quien lo tiene pregunta', text: "El controlador 0 tiene el testigo: pide un valor al controlador 2, que le responde. Todo el par oye el intercambio, pero nadie más transmite.",
      machine: { set: { mode: 2 } },
      state: { n0: 'on', n2: 'ok', n3: 'off' }, badge: { n0: 'testigo', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n2'], kind: 'pregunta' }, { path: ['n2', 'n0'], kind: 'respuesta' }],
      metrics: { 'En el bus': 'pregunta, respuesta' } },
    { name: 'Pasar el testigo', text: "Terminado su intercambio, el controlador 0 está obligado a dar el testigo a su sucesor: el maestro con la dirección siguiente, aquí el MAC 1 (la dirección de un equipo en el bus se llama dirección <b>MAC</b>). Luego el 1 se lo pasará al 2, y el 2 se lo devolverá al 0. Es un anillo de direcciones, no de posiciones en el cable: aquí el 2 está cableado antes que el 1, y el testigo pasa de largo.",
      machine: { set: { mode: 3 } },
      state: { n1: 'on', n3: 'off' }, badge: { n1: 'testigo', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n2', 'n1'], kind: 'testigo' }],
      metrics: { 'Testigo en': '0 → 1 → 2 → 0', 'En el bus': 'paso del testigo' } },
    { name: 'El esclavo, sin testigo', text: "Un equipo <b>esclavo</b> no forma parte del anillo. Solo habla para responder a un maestro que lo interroga, como en Modbus. Por eso no puede lanzar un Who-Is por su cuenta.",
      machine: { set: { mode: 4 }, tags: { slave: 'Solo responde' } },
      state: { n1: 'on', sl: 'ok', n3: 'off' }, badge: { n1: 'testigo', sl: 'solo responde', n3: 'sin tensión' },
      flow: [{ path: ['n1', 'n3', 'sl'], kind: 'pregunta' }, { path: ['sl', 'n3', 'n1'], kind: 'respuesta' }],
      metrics: { 'Testigo en': 'MAC 1', 'En el bus': 'pregunta, respuesta' } },
    { name: 'Cuántas tramas por turno', text: "Quien tiene el testigo no se lo queda cuanto quiere. Su propiedad <b>Max_Info_Frames</b> fija cuántas <b>tramas</b> (<i>frames</i>: los mensajes, tal como pasan por el cable) puede transmitir antes de pasarlo. Un controlador corriente se conforma con 1; un controlador principal o un router que interroga a todo el mundo recibe más. Abajo, una vuelta entera: 20 tramas del 0, luego una del 1 y una del 2.",
      machine: { set: { mode: 5, slow: 40 }, ...WITH_STRIP, tags: { round: 'Una vuelta' } },
      state: { n2: 'on', n3: 'off' }, badge: { n0: '20 tramas', n2: 'testigo · 1 trama', n3: 'sin tensión' },
      flow: [{ path: ['n1', 'n2'], kind: 'testigo' }],
      metrics: { 'Testigo en': '0 → 1 → 2 → 0', 'En el bus': '20 + 1 + 1 tramas' } },
    { name: 'Un maestro nuevo', text: "Se da tensión al controlador 3. Nadie le pasa el testigo, porque no es el sucesor de nadie; pero cada maestro envía con regularidad un <b>Poll For Master</b> para buscar un sucesor más cercano. El 3 responde, y desde ahora el 2 le pasará el testigo.",
      machine: { set: { mode: 6 } },
      state: { n2: 'on', n3: 'ok' }, badge: { n2: 'Poll For Master', n3: 'presente' },
      flow: [{ path: ['n2', 'n1', 'n3'], kind: 'Poll For Master' }, { path: ['n3', 'n1', 'n2'], kind: 'respuesta' }],
      metrics: { 'Testigo en': '2 → 3', 'En el anillo': '0, 1, 2, 3', 'En el bus': 'Poll For Master' } },
    { name: 'Max_Master', text: "El 3 busca a su vez un sucesor, dirección tras dirección, hasta el valor de <b>Max_Master</b>, 127 por defecto. Cada llamada sin respuesta cuesta 22 ms (2 de trama, 20 de espera), y son 124 seguidas sin soltar el testigo: 2,7 s en los que nadie más puede preguntar. Después repite la búsqueda cada 50 testigos, a una dirección por vuelta. En la cinta, cada marca son 0,5 s: baja <b>Max_Master</b> y mira cómo se acorta.",
      machine: { set: { mode: 7, mm: 127, last: 3, slow: 50 }, slider: 'mm', ...WITH_STRIP },
      state: { n3: 'on', n0: 'ok' }, badge: { n3: 'Max_Master 127', n0: 'sucesor' },
      flow: [{ path: ['n3', 'n1', 'n2', 'n0'], kind: 'Poll For Master' }],
      metrics: { 'Testigo en': 'MAC 3', 'En el bus': '124 en vano', 'Primera vuelta': '2,8 s' } },
    { name: 'Te toca', text: "Se da tensión a todo el bus: nadie conoce a su sucesor y cada maestro lo busca. El último controlador se quedó en la MAC 20. Cambia <b>Max_Master</b> y <b>la dirección del último</b> hasta que la primera vuelta baje de 0,1 s, con los cuatro maestros en el anillo. Cuidado: si Max_Master queda por debajo de una dirección, a ese maestro no lo llama nadie.",
      machine: { set: { mode: 7, mm: 127, last: 20, slow: 50 }, ...WITH_STRIP, goal: { text: 'Objetivo: menos de 0,1 s, con los cuatro.', test: (now) => ring(now).n === 4 && ring(now).ms < 100, done: 'Conseguido. Direcciones sin huecos y Max_Master ajustado: casi nadie a quien llamar en vano.' } },
      state: { n2: 'on', n0: 'ok' }, badge: { n2: 'busca', n3: 'MAC 20' },
      flow: [{ path: ['n2', 'n1', 'n3'], kind: 'Poll For Master' }],
      metrics: { 'Testigo en': 'quien busca', 'En el anillo': '0, 1, 2, 20', 'En el bus': '124 en vano', 'Primera vuelta': '2,8 s' } },
  ],
}
}
