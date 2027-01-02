// The scene of the lesson. The terminals Y1, Y2 and U, the 120 s stroke and the 75 % = 90 s example come from the Siemens SAX documentation (CE1P4040en).
// The 6 V order and the 2 V feedback of the last step are an invented example.
// The controller is a column of five terminals on the left of the screen; each actuator stands to the right of its own terminals, so its badge has nothing above it but air. A voltage or a time is written on its wire.
// The steps on what happens inside show the machine (the .3d.js beside this file): the actuator with its cover off. The steps on which output goes to which terminal keep the plain scene.
// 50 ms lost at the start of each order comes from the same Siemens documentation (4.1, "Deviations occur"); the lengths of the orders he tries are an invented example.
{
// P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
const P = (h, v) => [(v + h) / 2, (v - h) / 2]
const es = (v, n = 0) => String(Number(v.toFixed(n))).replace('.', ',')
const real = ({ want, cut, ms, jam }) => (jam ? 20 : want * (1 - (cut ? 50 / ms : 0)))
window.SCENE = {
  machine: {
    file: '0011-servomoteurs.3d.js',
    start: { want: 50, mode: 0, cut: 0, ms: 900, jam: 0 },
    controls: [{ id: 'want', label: 'Posición pedida', min: 0, max: 100, unit: '%' }, { id: 'ms', label: 'Cada orden dura', min: 100, max: 900, step: 50, unit: 'ms' }],
    read: (p) => {
      const { want, mode, cut, ms } = p, at = `${es(real(p), 1)}\u00a0%`, seconds = want * 1.2
      if (mode === 0) return { metrics: { 'Posición real': at } }
      if (mode === 1) return { metrics: { Orden: 'ninguna al llegar', 'Posición real': `se mantiene al ${at}` } }
      if (mode === 2) return { metrics: { Orden: cut ? `${Math.round(seconds * 1000 / ms)} × ${ms}\u00a0ms` : `Y1, ${es(seconds)} s`, 'Posición real': at, 'Posición conocida por': `cálculo: ${want}\u00a0%` }, tags: { stem: `Vástago: ${at}`, bms: `BMS cree: ${want} %` } }
      const volts = `${es(want / 10, 1)} V`, back = `${es(real(p) / 10, 1)} V`
      return { metrics: { Orden: volts, 'Posición real': at, 'Posición conocida por': mode === 4 ? `medida: ${at}` : 'solo la orden' },
        tags: { stem: `Vástago: ${at}`, w1: `AO: ${volts}`, ...(mode === 4 ? { w3: `AI: ${back}`, bms: `BMS lee: ${at}` } : { bms: `BMS cree: ${want} %` }) } }
    },
  },
  nodes: {
    do1: { at: P(0, 0), kind: 'cell', size: 1.1, text: 'DO1' },
    do2: { at: P(0, 5), kind: 'cell', size: 1.1, text: 'DO2' },
    do3: { at: P(0, 10), kind: 'cell', size: 1.1, text: 'DO3' },
    ao: { at: P(0, 15), kind: 'cell', size: 1.1, text: 'AO' },
    ai: { at: P(0, 20), kind: 'cell', size: 1.1, text: 'AI', label: 'Controlador' },
    tor: { at: P(4.6, -0.5), kind: 'valve', size: 0.8, color: 'grey', label: 'Todo o nada' },
    trois: { at: P(4.6, 9), kind: 'valve', size: 0.8, color: 'grey', label: '3 puntos' },
    mod: { at: P(4.6, 18.5), kind: 'valve', size: 0.8, color: 'grey', label: '0-10 V' },
  },
  links: [['do1', 'tor'], ['do2', 'trois', false, 'Y1'], ['do3', 'trois', false, 'Y2'], ['ao', 'mod'], ['mod', 'ai', false, 'U']],
  metrics: ['Orden', 'Posición real', 'Posición conocida por'],
  legend: { orden: '#2e7d32', posición: '#1d5fbf', 'vástago (real)': '#e8641f' },
  steps: [
    { name: 'Un motor, tres lenguajes', text: "Un <b>actuador</b> es un pequeño motor eléctrico que, mediante un tren de engranajes, empuja despacio el vástago de una válvula. Falta decirle adónde ir. Hay tres maneras de decírselo, y no ocupan los mismos puntos en el controlador.",
      machine: { set: { want: 50, mode: 0 }, tags: { motor: 'Motor', wheels: 'Engranajes', stem: 'Vástago', plug: 'Obturador', board: 'Placa' }, target: [0.1, 1.9, 0] },
      metrics: { Orden: '–', 'Posición real': '–', 'Posición conocida por': '–' } },
    { name: 'Todo o nada', text: "Lo más sencillo: una sola salida DO. Con tensión, el actuador va hasta el final de su carrera; no hay posición intermedia. El controlador solo sabe lo que ha ordenado, salvo que unos finales de carrera le confirmen «abierta» o «cerrada».",
      state: { do1: 'on', tor: 'on' }, badge: { tor: 'abierta' },
      flow: [{ path: ['do1', 'tor'], kind: 'orden' }],
      metrics: { Orden: 'abrir', 'Posición real': '100 %', 'Posición conocida por': 'solo la orden' } },
    { name: '3 puntos: abrir', text: "Aquí, dos salidas DO para un solo actuador: DO2 y DO3. DO2 alimenta su borna <b>Y1</b>: mientras DO2 tiene tensión, el motor avanza en el sentido de apertura, a velocidad constante.",
      state: { do2: 'on', trois: 'on' }, badge: { trois: 'abriendo…' },
      flow: [{ path: ['do2', 'trois'], kind: 'orden' }],
      metrics: { Orden: 'Y1', 'Posición real': 'sube', 'Posición conocida por': '–' } },
    { name: '3 puntos: cerrar', text: "DO3 alimenta la otra borna, <b>Y2</b>: el motor gira en el otro sentido y la válvula se cierra, a la misma velocidad.",
      state: { do3: 'on', trois: 'on' }, badge: { trois: 'cerrando…' },
      flow: [{ path: ['do3', 'trois'], kind: 'orden' }],
      metrics: { Orden: 'Y2', 'Posición real': 'baja' } },
    { name: '3 puntos: quedarse', text: "Ninguna de las dos salidas con tensión: el actuador <b>se queda donde está</b>. Abrir, cerrar, quedarse: esos son los tres «puntos». Este tercer estado es el que permite detenerse en cualquier apertura.",
      machine: { set: { want: 50, mode: 1 }, tags: { w1: 'Y1', w2: 'Y2', stem: 'Vástago' } },
      badge: { trois: 'inmóvil' },
      metrics: { Orden: 'ninguna', 'Posición real': 'se mantiene' } },
    { name: 'Contar los segundos', text: "El controlador no ve el vástago: <b>calcula</b> su posición con el tiempo. Si la carrera completa dura 120 s, alimentar Y1 durante 90 s desde el cierre lleva la válvula al 75 %. En cada movimiento se suman pequeñas desviaciones: la posición calculada no es una medida.",
      machine: { set: { want: 75, mode: 2 }, tags: { w1: 'Y1', w2: 'Y2' } },
      state: { do2: 'on', trois: 'on' }, badge: { trois: '75 %' }, link: { 'do2>trois': 'Y1, 90 s' },
      flow: [{ path: ['do2', 'trois'], kind: 'orden' }],
      metrics: { Orden: 'Y1, 90 s', 'Posición real': '75 %', 'Posición conocida por': 'un cálculo de tiempo' } },
    { name: 'Te toca', text: "Un controlador no da una sola orden larga, sino muchas cortas. En cada una, el vástago arranca con 50 ms de retraso, pero el controlador cuenta la orden entera. Acorta <b>cada orden</b> hasta separar 10 puntos lo que cree el BMS y el vástago. Después baja la posición pedida a 0: en el tope, la diferencia desaparece.",
      machine: { set: { want: 75, mode: 2, cut: 1, ms: 900 }, tags: { w1: 'Y1', w2: 'Y2' }, goal: { text: 'Busca: 10 puntos entre el BMS y el vástago.', test: (p) => p.want - real(p) >= 10, done: 'Conseguido. Cuanto más cortas son las órdenes, más hacen falta, y cada una pierde 50 ms: la diferencia crece y el BMS no se entera.' } },
      state: { do2: 'on', trois: 'on' }, badge: { trois: '70,8 %' }, link: { 'do2>trois': 'Y1' },
      flow: [{ path: ['do2', 'trois'], kind: 'orden' }],
      metrics: { Orden: '100 × 900 ms', 'Posición real': '70,8 %', 'Posición conocida por': 'cálculo: 75 %' } },
    { name: '0-10 V', text: "El actuador <b>modulante</b> recibe una salida AO. La tensión indica directamente la posición deseada, en línea recta: 0 V, cerrada; 10 V, abierta; 6 V, 60 % de la carrera. Es el propio actuador el que se coloca y se detiene en el punto correcto.",
      machine: { set: { want: 60, mode: 3 } },
      state: { ao: 'on', mod: 'on' }, badge: { mod: '60 %' }, link: { 'ao>mod': '6 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'orden' }],
      metrics: { Orden: '6 V', 'Posición real': '60 %', 'Posición conocida por': 'solo la orden' } },
    { name: 'Señal de posición', text: "Algunos actuadores tienen una borna más, <b>U</b>: devuelven una tensión 0-10 V proporcional a la carrera realmente recorrida. Cableada a una entrada AI, da al controlador la posición medida, y ya no solo la que ha pedido.",
      machine: { set: { want: 60, mode: 4 }, tags: { track: 'Potenciómetro' } },
      state: { ao: 'on', mod: 'on', ai: 'on' }, badge: { mod: '60 %' }, link: { 'ao>mod': '6 V', 'mod>ai': 'U = 6 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'orden' }, { path: ['mod', 'ai'], kind: 'posición' }],
      metrics: { 'Posición conocida por': 'una medida' } },
    { name: 'La válvula se atasca', text: "El controlador sigue pidiendo 6 V, pero la señal de posición se queda en 2 V: la válvula está bloqueada al 20 %. Sin esa señal, creería que la válvula está al 60 %. Con ella, puede comparar la orden y la posición, y dar una alarma.",
      machine: { set: { want: 60, mode: 4, jam: 1 }, tags: { gland: 'Bloqueado' } },
      state: { ao: 'on', mod: 'hot', ai: 'hot' }, badge: { mod: '20 %' }, link: { 'ao>mod': '6 V', 'mod>ai': 'U = 2 V' },
      flow: [{ path: ['ao', 'mod'], kind: 'orden' }, { path: ['mod', 'ai'], kind: 'posición' }],
      metrics: { 'Posición real': ['20 %', 'bad'] } },
  ],
}
}
