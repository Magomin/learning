// The scene of the lesson: a controller's digital output drives a relay, whose contact drives a contactor, which feeds a fan motor;
// an auxiliary contact reports back to a digital input, and a thermal overload drops the contactor.
// The mechanism follows Kuphaldt, Lessons In Electric Circuits (relays, contactors, motor control); the voltages (24 V, 230 V, 400 V) are an invented example.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The command chain along the top row; the power goes down the right side to the corner c, then to the motor;
// the feedback goes from the contactor through the auxiliary contact back to the controller's input. The thermal overload stands on the power line, at c; its link to the contactor is the contact in series with the coil.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const CMD = ['do', 'rel', 'km', 'c', 'mot'], ALL = [...CMD, 'ol', 'aux', 'di']
// What the machine does: the obstacle (debris) stops the bridge; the contacts touch after 5 of its 7 mm.
const TRAVEL = 7, CLOSE = 5
const touches = ({ cmd, debris, live }) => Boolean(cmd && live) && TRAVEL - debris >= CLOSE
window.SCENE = {
  machine: {
    file: '0020-relais-et-contacteurs.3d.js',
    start: { cmd: 1, debris: 0, live: 1, near: 0 },
    controls: [{ id: 'cmd', label: 'Salida DO', min: 0, max: 1 }, { id: 'debris', label: 'Obstáculo', min: 0, max: 7, step: 0.5, unit: 'mm' }],
    read: (p) => {
      const on = touches(p)
      return { metrics: { 'Salida DO': `${p.cmd}`, Contactor: !p.live ? '–' : on ? 'cerrado' : p.cmd ? 'trabado' : 'abierto', Motor: on ? 'gira' : 'parado', 'Confirmación DI': p.near === 1 ? '–' : on ? '1' : '0' },
        tags: p.near ? {} : { do: `DO: ${p.cmd}`, di: `DI: ${on ? 1 : 0}`, debris: p.debris ? 'Obstáculo' : '' } }
    },
  },
  nodes: {
    do: { at: P(0, 0), kind: 'controller', color: 'blue', size: 0.9, label: 'Salida DO' },
    rel: { at: P(3.5, 0), kind: 'relay', color: 'yellow', size: 0.9, label: 'Relé' },
    km: { at: P(7, 0), kind: 'contactor', color: 'yellow', size: 1.1, label: 'Contactor' },
    c: { at: P(7, 11), kind: 'cell', size: 0.25, color: 'grey' },
    ol: { at: P(7, 11), kind: 'relay', size: 0.8, color: 'grey', label: 'Relé térmico' },
    mot: { at: P(3.5, 11), kind: 'motor', size: 1.1, color: 'grey', label: 'Motor' },
    aux: { at: P(4.2, 4.4), kind: 'relay', size: 0.6, color: 'grey', label: 'Auxiliar' },
    di: { at: P(0, 11), kind: 'controller', color: 'blue', size: 0.9, label: 'Entrada DI' },
  },
  links: [['do', 'rel'], ['rel', 'km'], ['km', 'c'], ['c', 'mot'], ['km', 'aux'], ['aux', 'di'], ['ol', 'km']],
  metrics: ['Salida DO', 'Contactor', 'Motor', 'Confirmación DI'],
  legend: { '24 V': '#1d5fbf', '230 V': '#b7791f', '400 V': '#c4242a', 'confirmación de marcha': '#2e7d32', 'campo magnético': '#7c3aed' },
  steps: [
    { name: 'Una salida demasiado débil', text: "El controlador decide arrancar el ventilador: su salida DO pasa a 1. Pero esa salida solo da una corriente pequeña a 24 V, mientras que el motor pide 400 V trifásicos con varios amperios: imposible conectar una cosa a la otra.",
      show: ['do', 'mot'], state: { do: 'on', mot: 'hot' }, badge: { do: '24 V, poca corriente', mot: '400 V trifásico' },
      metrics: { 'Salida DO': '1', Contactor: '–', Motor: ['parado', 'bad'], 'Confirmación DI': '–' } },
    { name: 'El relé', text: "Un <b>relé</b> es una bobina y un contacto. La pequeña corriente de la salida atraviesa la bobina, que se convierte en un imán y atrae una pieza móvil: el contacto se cierra. Una señal pequeña manda otra mayor, en todo o nada.",
      machine: { set: { cmd: 1, debris: 0, live: 0, near: 1 }, tags: { rcoil: 'Bobina', rlever: 'Pieza móvil', rcontact: 'Contacto' }, zoom: 2.7, target: [-1.6, 0.6, 3.5] },
      show: ['do', 'rel', 'mot'], state: { do: 'on', rel: 'on' }, badge: { rel: 'bobina alimentada' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }] },
    { name: 'Dos circuitos separados', text: "La bobina y el contacto no se tocan eléctricamente: el relé <b>aísla</b> los dos circuitos. En el lado de la bobina, los 24 V en continua del controlador. En el lado del contacto, otro circuito, aquí a 230 V en alterna, que el controlador no ve nunca.",
      machine: { set: { cmd: 1, debris: 0, live: 1, near: 1 }, tags: { rcoil: 'Lado 24 V', rcontact: 'Lado 230 V' }, zoom: 2.7, target: [-1.6, 0.6, 3.5] },
      show: CMD, state: { do: 'on', rel: 'on' }, badge: { rel: 'contacto cerrado' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }, { path: ['rel', 'km'], kind: '230 V' }],
      metrics: { Contactor: 'cerrado', Motor: 'gira' } },
    { name: 'El contactor', text: "Un <b>contactor</b> es un relé grande hecho para la potencia. Su bobina recibe los 230 V que le envía el relé, y sus tres contactos de potencia se cierran a la vez, uno por fase. El motor gira.",
      machine: { set: { cmd: 1, debris: 0, live: 1, near: 0 }, tags: { coil: 'Bobina', poles: '3 contactos', lever: 'Puente móvil' } },
      show: CMD, state: { do: 'on', rel: 'on', km: 'on', mot: 'ok' }, badge: { km: '3 contactos cerrados' },
      flow: [{ path: ['rel', 'km'], kind: '230 V' }, { path: ['km', 'c', 'mot'], kind: '400 V' }],
      metrics: { Contactor: 'cerrado', Motor: 'gira' } },
    { name: 'Normalmente abierto', text: "El estado «normal» de un contacto es el que tiene con la bobina sin alimentar. Los contactos de potencia son <b>normalmente abiertos</b> (NO). Si el controlador se apaga o se corta un hilo de mando, la bobina se desexcita y el motor se para solo.",
      machine: { set: { cmd: 0, debris: 0, live: 1, near: 2 }, tags: { poles: 'Abiertos', lever: 'Puente subido' }, zoom: 1.45, target: [0.35, 2.55, 0.6] },
      show: CMD, state: { do: 'off', rel: 'off', km: 'off', mot: 'off' }, badge: { do: 'apagado', km: 'contactos abiertos' },
      metrics: { 'Salida DO': '0', Contactor: 'abierto', Motor: 'parado' } },
    { name: 'El contacto auxiliar', text: "El contactor lleva además un pequeño <b>contacto auxiliar</b>, accionado por la misma pieza móvil que los contactos de potencia. Se cablea a una entrada DI: así el controlador sabe que el contactor se ha cerrado de verdad, no solo que lo ha pedido. Es la <b>confirmación de marcha</b>.",
      machine: { set: { cmd: 1, debris: 0, live: 1, near: 0 }, tags: { aux: 'Auxiliar' } },
      show: [...CMD, 'aux', 'di'], state: { do: 'on', rel: 'on', km: 'on', mot: 'ok', aux: 'on', di: 'ok' }, badge: { di: 'DI a 1' },
      flow: [{ path: ['km', 'c', 'mot'], kind: '400 V' }, { path: ['km', 'aux', 'di'], kind: 'confirmación de marcha' }],
      metrics: { 'Salida DO': '1', Contactor: 'cerrado', Motor: 'gira', 'Confirmación DI': '1' } },
    { name: 'Tu turno', text: "Todo funciona: orden a 1, confirmación a 1. Crea ahora la avería «orden sin confirmación»: desliza un <b>obstáculo</b> entre los dos hierros del imán, como una viruta caída dentro. La bobina sigue tirando, pero el puente topa con él. Mira los contactos: un obstáculo fino no basta.",
      machine: { set: { cmd: 1, debris: 0, live: 1, near: 0 }, tags: { debris: 'Obstáculo' }, goal: { text: 'Objetivo: DO a 1, confirmación DI a 0.', test: (p) => p.cmd === 1 && !touches({ ...p, live: 1 }), done: 'Avería creada. La bobina tira, pero los contactos no se tocan: ni 400 V, ni confirmación.' } },
      show: [...CMD, 'aux', 'di'], state: { do: 'on', rel: 'on', km: 'on', mot: 'ok', aux: 'on', di: 'ok' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }, { path: ['rel', 'km'], kind: '230 V' }, { path: ['km', 'c', 'mot'], kind: '400 V' }, { path: ['km', 'aux', 'di'], kind: 'confirmación de marcha' }],
      metrics: { 'Salida DO': '1', Contactor: 'cerrado', Motor: 'gira', 'Confirmación DI': '1' } },
    { name: 'La sobrecarga', text: "Entre el contactor y el motor, un <b>relé térmico</b> se calienta como el motor. En sobrecarga, abre un contacto normalmente cerrado, cableado en serie con la bobina del contactor: el contactor cae. La salida DO sigue a 1 pero la confirmación está a 0: el controlador señala un fallo.",
      show: ALL, state: { do: 'on', rel: 'on', ol: 'hot', km: 'off', mot: 'off', di: 'hot' }, badge: { di: 'DI a 0' }, lit: ['ol>km'], link: { 'ol>km': 'disparado' },
      flow: [{ path: ['do', 'rel'], kind: '24 V' }],
      metrics: { Contactor: ['abierto', 'bad'], Motor: ['parado', 'bad'], 'Confirmación DI': ['0', 'bad'] } },
  ],
}
}
