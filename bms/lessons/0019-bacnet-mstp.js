// The scene of the lesson: one RS-485 pair, four BACnet MS/TP masters (one of them powered later) and one slave.
// The token, Poll For Master, Max_Info_Frames, Max_Master and the address ranges follow public manufacturers' MS/TP guides;
// the devices and their MAC addresses are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The pair runs along the top row, then down to a second row: three devices across fit a phone.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
window.SCENE = {
  nodes: {
    n0: { at: P(-3.4, 0), kind: 'controller', color: 'blue', size: 0.9, label: 'Controlador 0' },
    n1: { at: P(0, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 1' },
    n2: { at: P(3.4, 0), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 2' },
    n3: { at: P(0, 8.5), kind: 'controller', color: 'green', size: 0.9, label: 'Controlador 3' },
    sl: { at: P(-3.4, 8.5), kind: 'sensor', color: 'grey', label: 'Sonda esclava' },
  },
  links: [['n0', 'n1', 'both'], ['n1', 'n2', 'both'], ['n2', 'n3', 'both'], ['n3', 'sl', 'both']],
  metrics: ['Testigo en', 'En el anillo', 'En el bus'],
  legend: { testigo: '#b7791f', 'pregunta': '#1d5fbf', 'respuesta': '#2e7d32', 'señales mezcladas': '#c4242a' },
  steps: [
    { name: 'Varios quieren hablar', text: "En Modbus, un solo maestro interroga. En BACnet, cada controlador puede tener algo que preguntar: un Who-Is, la lectura de un valor de un vecino. En un par RS-485 (dos hilos trenzados que comparten todos los equipos, como en Modbus), dos equipos que transmiten a la vez lo embrollan todo.",
      state: { n0: 'hot', n2: 'hot', n3: 'off' }, badge: { n1: 'ilegible', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n1'], kind: 'señales mezcladas' }, { path: ['n2', 'n1'], kind: 'señales mezcladas' }],
      metrics: { 'Testigo en': '–', 'En el anillo': '–', 'En el bus': ['colisión', 'bad'] } },
    { name: 'Un testigo', text: "<b>MS/TP</b> (<i>Master-Slave / Token-Passing</i>) ordena el turno de palabra con un <b>testigo</b> (<i>token</i>): un derecho a transmitir del que solo existe un ejemplar. Solo el equipo que lo tiene puede empezar un intercambio. Los demás escuchan.",
      state: { n0: 'on', n3: 'off' }, badge: { n0: 'testigo', n3: 'sin tensión' },
      metrics: { 'Testigo en': 'controlador 0', 'En el anillo': '0, 1, 2', 'En el bus': 'silencio' } },
    { name: 'Quien lo tiene pregunta', text: "El controlador 0 tiene el testigo: pide un valor al controlador 2, que le responde. Todo el par oye el intercambio, pero nadie más transmite.",
      state: { n0: 'on', n2: 'ok', n3: 'off' }, badge: { n0: 'testigo', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n1', 'n2'], kind: 'pregunta' }, { path: ['n2', 'n1', 'n0'], kind: 'respuesta' }],
      metrics: { 'En el bus': 'pregunta, respuesta' } },
    { name: 'Pasar el testigo', text: "Terminado su intercambio, el controlador 0 está obligado a dar el testigo a su sucesor: el maestro con la dirección siguiente, aquí el MAC 1 (la dirección de un equipo en el bus se llama dirección <b>MAC</b>). Luego el 1 se lo pasará al 2, y el 2 se lo devolverá al 0. Es un anillo de direcciones, no de posiciones en el cable.",
      state: { n1: 'on', n3: 'off' }, badge: { n1: 'testigo', n3: 'sin tensión' },
      flow: [{ path: ['n0', 'n1'], kind: 'testigo' }],
      metrics: { 'Testigo en': 'MAC 1', 'En el bus': 'paso del testigo' } },
    { name: 'El esclavo, sin testigo', text: "Un equipo <b>esclavo</b> no forma parte del anillo. Solo habla para responder a un maestro que lo interroga, como en Modbus. Por eso no puede lanzar un Who-Is por su cuenta.",
      state: { n1: 'on', sl: 'ok', n3: 'off' }, badge: { n1: 'testigo', sl: 'solo responde', n3: 'sin tensión' },
      flow: [{ path: ['n1', 'n2', 'n3', 'sl'], kind: 'pregunta' }, { path: ['sl', 'n3', 'n2', 'n1'], kind: 'respuesta' }],
      metrics: { 'En el bus': 'pregunta, respuesta' } },
    { name: 'Cuántas tramas por turno', text: "Quien tiene el testigo no se lo queda cuanto quiere. Su propiedad <b>Max_Info_Frames</b> fija cuántas <b>tramas</b> (<i>frames</i>: los mensajes, tal como pasan por el cable) puede transmitir antes de pasarlo. Un controlador corriente se conforma con 1; un controlador principal o un router que interroga a todo el mundo recibe más.",
      state: { n2: 'on', n3: 'off' }, badge: { n0: '20 tramas', n2: 'testigo · 1 trama', n3: 'sin tensión' },
      flow: [{ path: ['n1', 'n2'], kind: 'testigo' }],
      metrics: { 'Testigo en': 'MAC 2', 'En el bus': 'paso del testigo' } },
    { name: 'Un maestro nuevo', text: "Se da tensión al controlador 3. Nadie le pasa el testigo, porque no es el sucesor de nadie; pero cada maestro envía con regularidad un <b>Poll For Master</b> para buscar un sucesor más cercano. El 3 responde, y desde ahora el 2 le pasará el testigo.",
      state: { n2: 'on', n3: 'ok' }, badge: { n2: 'Poll For Master', n3: 'presente' },
      flow: [{ path: ['n2', 'n3'], kind: 'pregunta' }, { path: ['n3', 'n2'], kind: 'respuesta' }],
      metrics: { 'En el anillo': ['0, 1, 2, 3', 'good'], 'En el bus': 'Poll For Master' } },
    { name: 'Max_Master', text: "El 3 busca a su vez un sucesor, dirección tras dirección, hasta el valor de <b>Max_Master</b>, 127 por defecto. Esas llamadas sin respuesta gastan tiempo de bus. Unas direcciones consecutivas a partir de 0 y un Max_Master ajustado a la dirección más alta utilizada las eliminan.",
      state: { n3: 'on', n0: 'ok' }, badge: { n3: 'Max_Master 127 → 3', n0: 'sucesor' },
      flow: [{ path: ['n3', 'n2', 'n1', 'n0'], kind: 'testigo' }],
      metrics: { 'Testigo en': 'MAC 3', 'En el bus': 'paso del testigo' } },
  ],
}
}
