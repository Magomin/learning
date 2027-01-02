// The scene of the lesson. The figures (17 °C, 60 %, 650 ppm, the day of the room) are an invented example.
// Flat drawing: three rows, each a horizontal line on screen: the field at the bottom (x + y = 13.6), the controllers (5), the supervision on top (0). Nine units across at most, and short labels: it is read on a phone.
// The machine (the .3d.js beside this file) is the same building cut open. `building` gives every figure of it, and every word: nothing is computed twice.
{
  const ALL = ['sonde', 'vanne', 'fan', 'co2'], between = (h, pts) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < h) i++; const [a, b] = [pts[i - 1], pts[i]], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k }
  const FREE = [[7, 17], [12, 17], [16, 19], [19, 15.5]] // °C of the room with the valve shut: cold in the morning, some sun in the afternoon, cold again
  // h: the hour. sp: the setpoint typed on the screen. held: the last one that reached the controller. wired: 1 when the network is whole.
  // ctl, obey, air, boss (0 to 1): the heating controller is there, it commands the valve, the air controller is there, the supervision is there.
  // At 60 % the room gains 2 °C an hour; once at the setpoint the valve gives back what the room loses, 8.75 % for each degree above what it would be without heating (35 % for 21 °C when that is 17 °C).
  const building = ({ h = 7, sp = 21, held = 21, wired = 1, obey = 0, air = 0 }) => {
    const order = wired > 0.5 ? sp : held, free = between(h, FREE), rise = 17 + 2 * (h - 7), hold = Math.max(0, 8.75 * (order - free))
    const warm = Math.max(free, Math.min(order, rise)), late = Math.max(0, Math.min(1, (order - rise) * 2)), alone = between(h, [[7, 420], [8, 650], [19, 1640]])
    const co2 = alone + (Math.min(650, alone) - alone) * air, room = free + (warm - free) * obey, valve = obey * (hold + (Math.max(60, hold) - hold) * late)
    return { order, room, valve, co2, fan: air * Math.max(0, Math.min(1, (co2 - 500) / 100)), seen: wired > 0.5 ? { sp: Math.round(sp), room: Math.round(room), valve: Math.round(valve) } : { sp: Math.round(sp), room: held, valve: Math.round(8.75 * (held - 17)) } }
  }
  const OLD = { field: 1, ctl: 1, obey: 1 }, AIR = { ...OLD, air: 1 }, FULL = { ...AIR, boss: 1, h: 12 }
  // the words on the machine, step by step
  const TAGS = {
    alone: (s) => ({ room: `Sala: ${s.t} °C`, valve: 'Válvula cerrada', fan: 'Ventilador parado' }),
    field: () => ({ sonda: 'Sonda', co2: 'Sensor de CO₂', valve: 'Válvula', fan: 'Ventilador' }),
    reads: (s) => ({ sonda: `Mide ${s.t} °C`, ctl1: `Lee ${s.t} °C`, valve: 'Cerrada' }),
    acts: (s) => ({ room: `Sala: ${s.t} °C`, ctl1: 'Consigna: 21 °C', valve: `Válvula: ${s.u} %` }),
    two: (s) => ({ co2: `${s.ppm} ppm`, fan: s.fan > 0.05 ? 'En marcha' : 'Parado', ctl2: 'Controlador aire', ctl1: 'Controlador calor' }),
    top: () => ({ sup: 'Supervisión', ctl2: 'Controlador aire', ctl1: 'Controlador calor' }),
    sets: (s) => ({ sup: `Consigna: ${s.seen.sp} °C`, room: `Sala: ${s.t} °C`, valve: `Válvula: ${s.u} %` }),
    levels: () => ({ sup: 'Gestión', ctl1: 'Automatización', ctl2: 'Automatización', sonda: 'Campo', valve: 'Campo', fan: 'Campo' }),
    cut: (s) => ({ cut: 'Red cortada', room: `Sala: ${s.t} °C`, valve: `Válvula: ${s.u} %` }),
    yours: (s, p) => ({ sup: `Pide ${p.sp} °C`, ctl1: `Aplica ${s.order} °C`, room: `Sala: ${s.t} °C`, cut: p.wired ? 'Red' : 'Red cortada' }),
  }
  const read = (p) => {
    if (p.wired) p.held = p.sp // what got through stays in the controller when the network is cut
    const s = building(p), words = { ...s, t: Math.round(s.room), u: Math.round(s.valve), ppm: Math.round(s.co2 / 10) * 10 }
    return { metrics: { Sala: `${words.t} °C`, 'Válvula de calefacción': words.u ? `${words.u} %` : 'cerrada', 'Quién lo sabe': !p.ctl ? 'nadie' : p.boss && p.wired ? 'el operador' : 'el controlador' }, tags: TAGS[p.say](words, p) }
  }
  const READ = [{ path: ['sonde', 'ctl1'], kind: 'medida por cable' }], HEAT = [...READ, { path: ['ctl1', 'vanne'], kind: 'orden por cable' }], FRESH = [{ path: ['co2', 'ctl2'], kind: 'medida por cable' }, { path: ['ctl2', 'fan'], kind: 'orden por cable' }]
  window.SCENE = {
    machine: {
      file: '0001-trois-niveaux.3d.js', building, read,
      start: { h: 7, sp: 21, held: 21, wired: 1, field: 0, ctl: 0, obey: 0, air: 0, boss: 0, say: 'alone' },
      controls: [{ id: 'h', label: 'Hora', min: 7, max: 19, unit: 'h' }, { id: 'sp', label: 'Consigna', min: 18, max: 24, unit: '°C' }, { id: 'wired', label: 'Red', min: 0, max: 1 }],
    },
    nodes: {
      sup: { at: [0, 0], kind: 'screen', size: 0.8, color: 'blue', label: 'Supervisión' },
      ctl1: { at: [0.8, 4.2], kind: 'controller', color: 'grey', label: 'Controlador calor', size: 0.9 },
      ctl2: { at: [4.2, 0.8], kind: 'controller', color: 'grey', label: 'Controlador aire', size: 0.9 },
      sonde: { at: [4.55, 9.05], kind: 'thermostat', color: 'green', label: 'Sonda' },
      vanne: { at: [5.9, 7.7], kind: 'valve', color: 'orange', label: 'Válvula', size: 0.8 },
      fan: { at: [7.55, 6.05], kind: 'fan', color: 'orange', label: 'Ventilador', size: 0.8 },
      co2: { at: [9.05, 4.55], kind: 'sensor', color: 'green', label: 'CO₂' },
    },
    links: [['sonde', 'ctl1'], ['ctl1', 'vanne'], ['co2', 'ctl2'], ['ctl2', 'fan'], ['ctl1', 'sup', 'both'], ['ctl2', 'sup', 'both']],
    metrics: ['Sala', 'Válvula de calefacción', 'Quién lo sabe'],
    legend: { 'medida por cable': '#22a065', 'orden por cable': '#f2961d', 'mensaje de red': '#1d5fbf' },
    steps: [
      { name: 'Máquinas, cada una por su lado', text: "Una sala está a 17 °C. La válvula de calefacción está cerrada, y nada une la sonda que mide con la válvula que podría calentar. Nadie lo sabe. Pasa las <b>horas</b>: la sala sigue al tiempo que hace fuera y ninguna máquina se mueve.",
        show: ALL, state: { sonde: 'hot' }, badge: { sonde: '17 °C', vanne: 'cerrada' }, machine: { set: { say: 'alone' } },
        metrics: { Sala: '17 °C', 'Válvula de calefacción': 'cerrada', 'Quién lo sabe': 'nadie' } },
      { name: 'Nivel de campo', text: "Abajo del todo, el <b>nivel de campo</b> (<i>field level</i>): los <b>sensores</b> miden (una sonda de temperatura, de CO₂), los <b>actuadores</b> actúan (una válvula, un ventilador). No deciden nada. Un nivel no es una planta: los hay en el sótano, en el despacho y en la cubierta.",
        show: ALL, state: { sonde: 'on', vanne: 'on', fan: 'on', co2: 'on' }, badge: { sonde: 'sensor', vanne: 'actuador', fan: 'actuador', co2: 'sensor' }, machine: { set: { field: 1, say: 'field' } } },
      { name: 'Nivel de automatización', text: "Encima, un <b>controlador</b> (<i>controller</i>): un pequeño ordenador dentro de un cuadro eléctrico, cableado a la sonda. Recibe su medida en forma de señal eléctrica.",
        show: [...ALL, 'ctl1'], state: { ctl1: 'on' }, badge: { sonde: '17 °C', vanne: 'cerrada', ctl1: 'lee 17 °C' }, flow: READ, machine: { set: { field: 1, ctl: 1, say: 'reads' }, zoom: 1.22, target: [0.02, -0.7, -0.6] },
        metrics: { 'Quién lo sabe': 'el controlador' } },
      { name: 'El controlador actúa', text: "Su programa compara 17 °C con la temperatura deseada (la <b>consigna</b>) y envía una orden a la válvula, por otro cable. Sensor, controlador, actuador: la sala se calienta sin que nadie intervenga. Pasa las <b>horas</b>: con frío abre más, con sol abre menos.",
        show: [...ALL, 'ctl1'], state: { vanne: 'on' }, badge: { sonde: '17 °C', vanne: 'abierta al 60 %' }, flow: HEAT, machine: { set: { ...OLD, say: 'acts' }, zoom: 1.22, target: [0.02, -0.7, -0.6] },
        metrics: { 'Válvula de calefacción': '60 %' } },
      { name: 'Un controlador por instalación', text: "La ventilación tiene el suyo: lee el CO₂ y manda sobre el ventilador. Cada controlador se ocupa de sus propias máquinas, cerca de ellas.",
        show: [...ALL, 'ctl1', 'ctl2'], state: { ctl2: 'on' }, badge: { sonde: '19 °C', vanne: '60 %', co2: '650 ppm', fan: 'en marcha' }, flow: [...HEAT, ...FRESH], machine: { set: { ...AIR, h: 8, say: 'two' } },
        metrics: { Sala: '19 °C' } },
      { name: 'Nivel de gestión', text: "Arriba del todo, el <b>nivel de gestión</b> (<i>management level</i>): la <b>supervisión</b>, un servidor y unas pantallas. Los controladores le envían sus valores y sus alarmas por la red informática del edificio.",
        state: { sup: 'on' }, badge: { sonde: '19 °C', vanne: '60 %', co2: '650 ppm', fan: 'en marcha', sup: '19 °C · 650 ppm' }, machine: { set: { ...FULL, h: 8, say: 'top' } },
        flow: [{ path: ['ctl1', 'sup'], kind: 'mensaje de red' }, { path: ['ctl2', 'sup'], kind: 'mensaje de red' }],
        metrics: { 'Quién lo sabe': 'el operador' } },
      { name: 'La supervisión ajusta', text: "En el otro sentido, la supervisión envía los ajustes a los controladores: una consigna de 21 °C, unos horarios. No toca la válvula directamente: quien los aplica es el controlador. Cambia la <b>consigna</b> arriba y mira qué se mueve abajo.",
        state: { ctl1: 'on' }, badge: { ctl1: 'consigna 21 °C', sonde: '21 °C', vanne: '35 %', co2: '650 ppm', fan: 'en marcha' }, machine: { set: { ...FULL, say: 'sets' }, slider: 'sp' },
        flow: [{ path: ['sup', 'ctl1'], kind: 'mensaje de red' }, { path: ['ctl1', 'vanne'], kind: 'orden por cable' }],
        metrics: { Sala: '21 °C', 'Válvula de calefacción': '35 %' } },
      { name: 'Lo que viaja', text: "Entre el campo y el controlador: <b>señales eléctricas</b>, un cable por medida o por orden. Entre los controladores y la supervisión: <b>mensajes</b> por una red, en un lenguaje común como BACnet.",
        badge: { sonde: '21 °C', vanne: '35 %', co2: '650 ppm', fan: 'en marcha' }, machine: { set: { ...FULL, say: 'levels' } },
        flow: [...HEAT, ...FRESH, { path: ['ctl1', 'sup'], kind: 'mensaje de red' }, { path: ['sup', 'ctl2'], kind: 'mensaje de red' }] },
      { name: 'Sin red', text: "Se suelta el cable de red. La pantalla se queda con los últimos valores, pero los controladores siguen: cada uno tiene su programa, sus cables y la última consigna recibida. Pasa las <b>horas</b>: la válvula se mueve y la sala sigue a 21 °C.",
        cut: ['ctl1>sup', 'ctl2>sup'], state: { sup: 'off' }, badge: { sup: 'sin conexión', sonde: '21 °C', vanne: '35 %', co2: '650 ppm', fan: 'en marcha' }, machine: { set: { ...FULL, wired: 0, say: 'cut' } },
        flow: [...HEAT, ...FRESH], metrics: { 'Quién lo sabe': 'el controlador' } },
      { name: 'Te toca', text: "La red sigue cortada. Quien trabaja en la sala pide 23 °C y tú estás en la pantalla de supervisión. Consigue que la sala llegue a 23 °C. En <b>Red</b>, 0 es el cable suelto y 1, el cable conectado.",
        badge: { sonde: '21 °C', vanne: '35 %' }, flow: HEAT, cut: ['ctl1>sup', 'ctl2>sup'],
        machine: { set: { ...FULL, wired: 0, say: 'yours' }, goal: { text: 'Objetivo: 23 °C en la sala.', test: (p) => Math.round(building(p).room) === 23, done: 'Conseguido. Sin red, tu 23 no salía de la pantalla. Con red, llega al controlador, y es él quien abre la válvula.' } },
        metrics: { 'Quién lo sabe': 'el controlador' } },
    ],
  }
}
