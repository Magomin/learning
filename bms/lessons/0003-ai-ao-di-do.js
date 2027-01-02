// The scene of the lesson. The ranges (0-10 V and 4-20 mA for 0 to 50 °C) and the values are an invented example.
// The controller is four terminals side by side; each field device sits across from its terminal: inputs on the left, outputs right and top. The contact is off the vertical under DI so its wire misses the label.
// The steps show the machine of the .3d.js beside this file; the nodes are its flat drawing and the picture of the home.
// read(): 0-10 V and 4-20 mA over 0 to 50 °C, both from the same air; c is the number of the cable that is cut; s is the state of the contacts (in the machine, the program stops the fan when the window is open).
window.SCENE = {
  machine: {
    file: '0003-ai-ao-di-do.3d.js',
    start: { st: 0, t: 21, v: 60, s: 1, c: 0 },
    controls: [{ id: 't', label: 'Temperatura', min: 0, max: 50, unit: '°C' }, { id: 'v', label: 'Orden AO', min: 0, max: 100, unit: '%' }, { id: 's', label: 'Contacto', min: 0, max: 1 }, { id: 'c', label: 'Cable cortado', min: 0, max: 2 }],
    read: ({ st, t, v, s, c }) => {
      const n = (x) => String(Math.round(x * 100) / 100).replace('.', ','), volts = c === 1 ? 0 : t / 5, ma = c === 2 ? 0 : 4 + 0.32 * t
      const V = `${n(volts)} V`, I = `${n(ma)} mA`, O = `${n(v / 10)} V`, seen = `${Math.round(volts * 5)} °C`, sure = c === 2 ? 'fallo' : `${t} °C`, circuit = s ? 'circuito cerrado' : 'circuito abierto'
      const metrics = [{}, { 'En el cable': V, 'En el controlador': seen }, { 'En el cable': I, 'En el controlador': sure }, { 'En el cable': `${V} · ${I}`, 'En el controlador': `${seen} · ${sure}` },
        { 'En el cable': O, 'En el controlador': `${v} %` }, { 'En el cable': circuit, 'En el controlador': String(s) }, { 'En el cable': circuit, 'En el controlador': String(s) }][st === 7 ? 3 : st]
      const tags = { v: V, ma: I, o: O, di: s ? 'cerrado' : 'abierto', dout: s ? 'cerrado' : 'abierto' }
      const shown = [[], ['v'], ['ma'], ['v', 'ma'], ['o'], ['di'], ['dout'], ['v', 'ma', 'o', 'di']][st]
      return { metrics, tags: { ...Object.fromEntries(shown.map((k) => [k, (st === 7 || st === 3) && k === 'v' ? `1: ${V}` : (st === 7 || st === 3) && k === 'ma' ? `2: ${I}` : tags[k]])), ...(st === 7 ? { fan: s ? 'en marcha' : 'parado' } : {}) } }
    },
  },
  nodes: {
    dout: { at: [1.4, 1.4], kind: 'cell', size: 1.2, text: 'DO' },
    ai: { at: [1.4, 2.6], kind: 'cell', size: 1.2, text: 'AI' },
    ao: { at: [2.6, 1.4], kind: 'cell', size: 1.2, text: 'AO' },
    di: { at: [2.6, 2.6], kind: 'cell', size: 1.2, text: 'DI', label: 'Controlador' },
    sonde: { at: [-0.2, 4.2], kind: 'sensor', color: 'yellow', label: 'Sonda' },
    vanne: { at: [4.2, -0.2], kind: 'valve', size: 0.8, color: 'grey', label: 'Actuador' },
    contact: { at: [4.6, 7.2], kind: 'relay', size: 0.8, color: 'yellow', label: 'Contacto ventana' },
    ventilo: { at: [-1.8, -1.8], kind: 'fan', size: 0.8, color: 'grey', label: 'Ventilador' },
  },
  links: [['sonde', 'ai'], ['ao', 'vanne'], ['contact', 'di'], ['dout', 'ventilo']],
  metrics: ['Punto', 'En el cable', 'En el controlador'],
  legend: { 'entrada': '#1d5fbf', salida: '#2e7d32', calor: '#ef7d1a', fallo: '#c4242a' },
  steps: [
    { name: 'Dos mundos', text: "El programa del controlador solo maneja números. En el campo solo hay electricidad en unos cables. Cada cable llega a una borna, que se llama <b>punto</b>. Los hay de cuatro tipos.",
      machine: { set: { st: 0 }, tags: { names: 'Sondas', nW: 'Ventana', nValve: 'Válvula', nFan: 'Ventilador' } },
      metrics: { Punto: '–', 'En el cable': '–', 'En el controlador': '–' } },
    { name: 'AI en 0-10 V', text: "<b>AI</b>, <i>analog input</i>, entrada analógica: una medida que puede tomar todos los valores de un rango. La sonda la traduce en tensión. Configurada para 0 V = 0 °C y 10 V = 50 °C, envía 4,2 V: el controlador calcula 21 °C.",
      machine: { set: { st: 1 }, zoom: 1.95, target: [-3.02, 2.05, 0], tags: { air: 'Aire', probe: 'Sonda' } },
      state: { ai: 'on', sonde: 'on' }, badge: { sonde: '4,2 V', ai: '21 °C' },
      flow: [{ path: ['sonde', 'ai'], kind: 'entrada' }],
      metrics: { Punto: 'AI', 'En el cable': '4,2 V', 'En el controlador': '21 °C' } },
    { name: 'AI en 4-20 mA', text: "La misma medida puede viajar en forma de corriente: 4 mA = 0 °C, 20 mA = 50 °C. Para 21 °C, la sonda hace circular 10,72 mA. El rango no empieza en cero, y es a propósito.",
      machine: { set: { st: 2 }, zoom: 1.95, target: [-3.02, 2.05, 0], tags: { chip: 'Sonda', loss: 'Resistencia' } },
      state: { ai: 'on', sonde: 'on' }, badge: { sonde: '10,72 mA', ai: '21 °C' },
      flow: [{ path: ['sonde', 'ai'], kind: 'entrada' }],
      metrics: { 'En el cable': '10,72 mA' } },
    { name: 'El cable se corta', text: "Cable 2 cortado: 0 mA. Pero la sonda nunca envía menos de 4 mA: el controlador sabe que es una avería, no una medida. Pon el mando en 1 para cortar el cable de 0-10 V: llegan 0 V, es decir, un falso «0 °C» que parece una medida.",
      machine: { set: { st: 3, c: 2 }, slider: 'c', zoom: 1.95, target: [-3.02, 2.05, 0] },
      cut: ['sonde>ai'], state: { ai: 'hot', sonde: 'off' }, badge: { ai: 'fallo de sonda' },
      metrics: { 'En el cable': '0 mA', 'En el controlador': 'fallo' } },
    { name: 'AO: dosificar', text: "<b>AO</b>, <i>analog output</i>, salida analógica: el controlador dosifica. Su programa quiere la válvula al 60 %; la borna da 6 V en un rango 0-10 V, y el actuador se coloca al 60 % de su carrera.",
      machine: { set: { st: 4 }, slider: 'v', zoom: 1.95, target: [3.0, 2.05, 0], tags: { motor: 'Actuador', plug: 'Obturador' } },
      state: { ao: 'on', vanne: 'on' }, badge: { ao: '60 %', vanne: '6 V' },
      flow: [{ path: ['ao', 'vanne'], kind: 'salida' }],
      metrics: { Punto: 'AO', 'En el cable': '6 V', 'En el controlador': '60 %' } },
    { name: 'DI: abierto o cerrado', text: "<b>DI</b>, <i>digital input</i>, entrada digital, todo o nada. Un <b>contacto libre de potencial</b> (o <b>contacto seco</b>) es un simple interruptor, sin alimentación propia: abre o cierra un circuito que la entrada vigila. Ventana cerrada: contacto cerrado, el controlador lee 1. Ventana abierta: lee 0.",
      machine: { set: { st: 5 }, slider: 's', zoom: 1.95, target: [-3.02, -2.55, 0], tags: { magnet: 'Imán', reed: 'Láminas', lamp: 'Fuente 24 V' } },
      state: { di: 'on', contact: 'on' }, badge: { contact: 'cerrado' },
      flow: [{ path: ['contact', 'di'], kind: 'entrada' }],
      metrics: { Punto: 'DI', 'En el cable': 'circuito cerrado', 'En el controlador': '1' } },
    { name: 'DO: marcha o paro', text: "<b>DO</b>, <i>digital output</i>, salida digital, todo o nada: la borna es un interruptor que manda el programa. Escribe 1 y la borna cierra un circuito pequeño, de 24 V. Ese circuito acciona el <b>contactor</b>, un interruptor más fuerte, que da los 230 V al ventilador.",
      machine: { set: { st: 6 }, slider: 's', zoom: 1.95, target: [3.02, -2.55, 0], tags: { coil: 'Contactor', fan: 'Ventilador', blade: 'La borna' } },
      state: { dout: 'on', ventilo: 'on' }, badge: { ventilo: 'en marcha' },
      flow: [{ path: ['dout', 'ventilo'], kind: 'salida' }],
      metrics: { Punto: 'DO', 'En el cable': 'circuito cerrado', 'En el controlador': '1' } },
    { name: 'Los cuatro juntos', text: "Bastan dos preguntas para clasificar un punto. ¿En qué sentido? Hacia el controlador, es una entrada; desde el controlador, una salida. ¿Qué forma? Un valor dentro de un rango, analógica; dos estados, digital (todo o nada). Aquí el programa une dos puntos: si la ventana se abre (DI), para el ventilador (DO).",
      machine: { set: { st: 0 }, tags: { nV: 'AI', nI: 'AI', nDI: 'DI', nO: 'AO', nDO: 'DO' } },
      badge: { sonde: '4,2 V', vanne: '6 V', contact: 'cerrado', ventilo: 'en marcha' },
      flow: [{ path: ['sonde', 'ai'], kind: 'entrada' }, { path: ['contact', 'di'], kind: 'entrada' }, { path: ['ao', 'vanne'], kind: 'salida' }, { path: ['dout', 'ventilo'], kind: 'salida' }],
      metrics: { Punto: 'AI, AO, DI, DO', 'En el cable': '–', 'En el controlador': '–' } },
    { name: 'Te toca', text: "Un técnico mide en las bornas: <b>0 V</b> en el cable 1, <b>13,6 mA</b> en el cable 2, <b>3,5 V</b> en la salida de la válvula, y el ventilador parado. Reproduce la instalación. ¿Qué temperatura tiene de verdad el aire?",
      machine: { set: { st: 7 }, goal: { text: 'Objetivo: 0 V, 13,6 mA, 3,5 V y el ventilador parado.', test: ({ t, v, s, c }) => t === 30 && v === 35 && s === 0 && c === 1, done: 'Conseguido. El aire está a 30 °C: los 0 °C de la primera entrada son falsos, su cable está cortado.' } },
      flow: [{ path: ['sonde', 'ai'], kind: 'entrada' }, { path: ['contact', 'di'], kind: 'entrada' }, { path: ['ao', 'vanne'], kind: 'salida' }, { path: ['dout', 'ventilo'], kind: 'salida' }],
      metrics: { Punto: 'AI, AO, DI, DO', 'En el cable': '–', 'En el controlador': '–' } },
  ],
}
