// The scene of the lesson. The speeds (1500 and 750 rpm) are our calculation with the formula of Kuphaldt (ch. 28.2) for a 4-pole motor; the 0-10 V = 0-50 Hz scale and the 5 V order are an invented example.
// Two rows. Bottom: the mains, the motor, the fan and the damper that brakes its air, left to right. Top: the drive's three stages, which the power climbs into and comes down from, and the controller on their right.
// From the rectifier on, the steps show the machine (the .3d.js beside this file): the drive opened, the voltage at each stage, a duct fan. Its figures are the lesson's: 1 V = 5 Hz = 150 rpm; 400 V at 50 Hz is the example of the quiz.
// The direct wire from the mains to the motor exists for the first two steps only, with the damper; every later step cuts it.
{
  const DIRECT = ['reseau', 'moteur', 'ventilo']
  const BRAKED = [...DIRECT, 'registre']
  const DRIVEN = [...DIRECT, 'red', 'bus', 'ond', 'auto']
  const cut = ['reseau>moteur']
  const RUN = { v: 5, smooth: 1, cut: 1, ramp: 0, fault: 0, near: 0 } // the machine keeps what a step does not set: each step says everything
  window.SCENE = {
    machine: {
      file: '0012-variateur-de-frequence.3d.js',
      start: RUN,
      controls: [{ id: 'v', label: 'Orden 0-10 V', min: 0, max: 10, step: 0.5, unit: 'V' }],
      read: ({ v, cut, ramp, fault }) => {
        const say = (n) => String(n).replace('.', ','), hz = `${say(v * 5)} Hz`, speed = `${v * 150} rpm`
        return { metrics: { Orden: `${say(v)} V`, 'Frecuencia en el motor': fault ? '0 Hz' : !cut ? '–' : ramp ? `→ ${hz}` : hz, Velocidad: fault ? '0 rpm' : !cut ? '–' : ramp ? `→ ${speed}` : speed } }
      },
    },
    nodes: {
      reseau: { at: [-2.25, 2.25], kind: 'panel', size: 0.8, color: 'red', label: 'Red' },
      red: { at: [-6.5, -2], kind: 'relay', size: 1.1, color: 'grey', label: 'Rectificador' },
      bus: { at: [-5.1, -3.4], kind: 'tank', size: 0.6, color: 'grey', label: 'Bus' },
      ond: { at: [-3.5, -5], kind: 'relay', size: 1.1, color: 'grey', label: 'Inversor' },
      moteur: { at: [-0.75, 0.75], kind: 'motor', turn: true, size: 0.9, color: 'green', label: 'Motor' },
      ventilo: { at: [0.75, -0.75], kind: 'fan', size: 0.8, color: 'blue', label: 'Ventilador' },
      registre: { at: [2.25, -2.25], kind: 'damper', size: 0.8, color: 'grey', label: 'Compuerta' },
      auto: { at: [-1.9, -6.6], kind: 'controller', size: 0.8, color: 'yellow', label: 'Controlador' },
    },
    links: [['reseau', 'red'], ['red', 'bus'], ['bus', 'ond'], ['ond', 'moteur'], ['moteur', 'ventilo'], ['auto', 'ond'], ['reseau', 'moteur'], ['ventilo', 'registre']],
    metrics: ['Orden', 'Frecuencia en el motor', 'Velocidad'],
    legend: { 'alterna 50 Hz': '#c4242a', continua: '#555555', 'alterna regulada': '#2e7d32', orden: '#b7791f' },
    steps: [
      { name: 'Siempre a tope', text: "Conectado directamente a la red, un motor solo conoce una velocidad: la suya, a tope. Para impulsar menos aire habría que frenarlo con una compuerta mientras el motor sigue empujando igual. Es conducir con el acelerador a fondo y regular la velocidad con el freno.",
        show: BRAKED, state: { registre: 'hot' }, badge: { moteur: '50 Hz', ventilo: '100 %', registre: 'frena' },
        flow: [{ path: ['reseau', 'moteur'], kind: 'alterna 50 Hz' }],
        metrics: { Orden: '–', 'Frecuencia en el motor': '50 Hz', Velocidad: '1500 rpm' } },
      { name: 'La frecuencia fija la velocidad', text: "En un motor de corriente alterna, un campo magnético gira y arrastra el rotor. Su velocidad es 120 × frecuencia ÷ número de polos: 1500 rpm a 50 Hz con 4 polos, y el rotor lo sigue un poco más despacio. Los polos se fijan en la fabricación: solo queda cambiar la <b>frecuencia</b>.",
        show: BRAKED, state: { moteur: 'on' }, badge: { moteur: '50 Hz', ventilo: '100 %' },
        flow: [{ path: ['reseau', 'moteur'], kind: 'alterna 50 Hz' }] },
      { name: 'Rectificar', text: "Un <b>variador de frecuencia</b> (<i>variable-frequency drive</i>, VFD) se intercala entre la red y el motor. Primera etapa, el <b>rectificador</b>: unos diodos transforman la alterna de 50 Hz de la red en corriente continua.",
        machine: { set: { ...RUN, smooth: 0, cut: 0 }, zoom: 1.5, target: [-2.08, 0.75, 0], tags: { mains: 'Red: 50 Hz', bus: 'Rectificada', rect: 'Rectificador' } },
        show: [...DIRECT, 'red'], cut, state: { red: 'on' }, badge: { red: 'AC → DC' },
        flow: [{ path: ['reseau', 'red'], kind: 'alterna 50 Hz' }],
        metrics: { 'Frecuencia en el motor': '–', Velocidad: '–' } },
      { name: 'Filtrar', text: "Segunda etapa, el <b>bus de continua</b>: un condensador alisa la corriente rectificada, que todavía ondula. Sale una tensión continua estable, la reserva en la que va a recortar la última etapa.",
        machine: { set: { ...RUN, smooth: 1, cut: 0 }, zoom: 1.5, target: [-2.08, 0.75, 0], tags: { bus: 'Continua filtrada', caps: 'Condensadores' } },
        show: [...DIRECT, 'red', 'bus'], cut, state: { bus: 'on' }, badge: { bus: 'DC filtrada' },
        flow: [{ path: ['reseau', 'red'], kind: 'alterna 50 Hz' }, { path: ['red', 'bus'], kind: 'continua' }] },
      { name: 'Volver a recortar', text: "Tercera etapa, el <b>inversor</b>: unos transistores abren y cierran la continua muy deprisa, con impulsos más o menos anchos, para reconstruir una corriente alterna. La frecuencia de esa alterna es la que elige el variador, y ya no la de la red.",
        machine: { set: RUN, zoom: 1.5, target: [-2.08, -0.75, 0], tags: { inv: 'Inversor', out: 'Impulsos y media' } },
        show: [...DIRECT, 'red', 'bus', 'ond'], cut, state: { ond: 'on' }, badge: { moteur: '0 a 50 Hz' },
        flow: [{ path: ['reseau', 'red'], kind: 'alterna 50 Hz' }, { path: ['red', 'bus', 'ond'], kind: 'continua' }, { path: ['ond', 'moteur'], kind: 'alterna regulada' }],
        metrics: { 'Frecuencia en el motor': '0 a 50 Hz' } },
      { name: 'La orden del controlador', text: "El controlador dice al variador qué velocidad quiere, por una salida AO. Aquí, 5 V de 10: el variador fabrica 25 Hz y el campo ya solo gira a 750 rpm. Baja la tensión en la misma proporción que la frecuencia, para que la corriente en el motor siga siendo correcta.",
        machine: { set: RUN, tags: { mains: 'Red: 50 Hz', order: 'Orden', out: 'Hacia el motor' } },
        show: DRIVEN, cut, state: { auto: 'on', ond: 'on', moteur: 'on' }, badge: { auto: '5 V', moteur: '25 Hz', ventilo: '50 %' },
        flow: [{ path: ['auto', 'ond'], kind: 'orden' }, { path: ['ond', 'moteur'], kind: 'alterna regulada' }],
        metrics: { Orden: '5 V', 'Frecuencia en el motor': '25 Hz', Velocidad: '750 rpm' } },
      { name: 'Dentro del motor', text: "El motor visto por detrás, sin su tapa. Las bobinas se iluminan donde la corriente es más fuerte: ese dibujo gira, es el <b>campo</b>, y el rotor lo sigue con un pequeño retraso. Con 4 polos hacen falta dos periodos de la corriente para una vuelta: a 25 Hz, 12,5 vueltas por segundo, es decir, 750 rpm. Aquí todo va 50 veces más lento.",
        machine: { set: { ...RUN, near: 1 }, zoom: 1.85, target: [3.3, -0.85, 0], tags: { coils: 'Bobinas', rotor: 'Rotor' } },
        show: DRIVEN, cut, state: { moteur: 'on' }, badge: { auto: '5 V', moteur: '25 Hz', ventilo: '50 %' },
        flow: [{ path: ['ond', 'moteur'], kind: 'alterna regulada' }] },
      { name: 'Te toca', text: "El campo tiene que girar a 900 rpm, con un motor de 4 polos. Calcula primero la frecuencia con 120 × f ÷ 4, luego la orden, y solo después ajusta <b>la orden 0-10 V</b>. Mira lo que cambia y lo que no se mueve: la cinta de la red y la del bus.",
        machine: { set: { ...RUN, v: 9 }, goal: { text: 'Objetivo: 900 rpm.', test: ({ v }) => v === 6, done: 'Conseguido. 6 V dan 30 Hz, y 120 × 30 ÷ 4 = 900. La tensión acompaña: 60 % de 400 V, es decir, 240 V.' }, tags: { mains: 'Red: 50 Hz', out: 'Hacia el motor' } },
        show: DRIVEN, cut, state: { auto: 'on', ond: 'on', moteur: 'on' }, badge: { auto: '9 V', moteur: '45 Hz', ventilo: '90 %' },
        flow: [{ path: ['auto', 'ond'], kind: 'orden' }, { path: ['ond', 'moteur'], kind: 'alterna regulada' }],
        metrics: { Orden: '9 V', 'Frecuencia en el motor': '45 Hz', Velocidad: '1350 rpm' } },
      { name: 'Arrancar con suavidad', text: "El variador no salta de una frecuencia a otra: limita la aceleración y sube en <b>rampa</b>. El motor arranca con suavidad en vez de saltar del paro a plena velocidad, y la mecánica se desgasta menos.",
        machine: { set: { ...RUN, ramp: 1 }, tags: { order: 'Orden', out: 'Sube en rampa' } },
        show: DRIVEN, cut, state: { auto: 'on', ond: 'on', moteur: 'on' }, badge: { auto: '5 V', moteur: '0 → 25 Hz', ventilo: '0 → 50 %' },
        flow: [{ path: ['auto', 'ond'], kind: 'orden' }, { path: ['ond', 'moteur'], kind: 'alterna regulada' }],
        metrics: { 'Frecuencia en el motor': 'en rampa', Velocidad: 'sube' } },
      { name: 'Se protege solo', text: "El variador vigila lo que envía. Demasiada corriente o tensión: corta por sí solo y se pone en fallo. Para eso hay que haberle introducido la placa del motor (tensión, corriente, frecuencia, velocidad). La orden del controlador sigue ahí, pero el ventilador está parado.",
        machine: { set: { ...RUN, fault: 1 }, tags: { fault: 'Fallo', order: 'Orden presente', bus: 'Bus cargado', speed: 'Paro' } },
        show: DRIVEN, cut, state: { auto: 'on', ond: 'hot', moteur: 'off', ventilo: 'off' }, badge: { auto: '5 V', moteur: 'fallo', ventilo: 'paro' },
        flow: [{ path: ['auto', 'ond'], kind: 'orden' }],
        metrics: { 'Frecuencia en el motor': ['0 Hz', 'bad'], Velocidad: ['0 rpm', 'bad'] } },
    ],
  }
}
