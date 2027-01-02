// The scene of the lesson. Every temperature and opening is an invented example; a mixed air temperature is computed from it
// (30 % of air at 5 °C with 70 % at 22 °C gives 17 °C), and the exchanger's 60 % sits inside the range the cited source gives for plates.
// P(u, v) is a place u across the screen and v down it. Top row (v = 0): the supply air, from outside to the coils; it goes down the right side to the room.
// Bottom row (v = 14): the return air, going back out. The recycling damper stands between the two rows, from the return (rep) up to the mixing point (mel).
// The exchanger stands between the two rows on the outside end: both airs pass through it, unless the by-pass sends them straight along their rows.
// A damper and the exchanger have no label: the badge carries the name with the opening.
// The steps show the unit's own machine (the .3d.js beside this file). `plant` is its physics and its control sequence, the one that writes every figure:
// the mixture is the average of the two airs weighted by their shares; the exchanger gives the outside air 60 % of the gap with the return air (equal flows, no moisture);
// the hot coil follows the law of lesson 0006 (55 % makes 18 °C out of 5 °C), the cold one takes up to 16.8 degrees off in a straight line (30 % at 19 °C, 70 % at 26 °C). A real coil does not answer in a straight line.
// A room that wants cold (`cool`): the dampers aim at a mixture of 13 °C and the chilled water at a supply of 14 °C, one degree above, so that water comes only after the air (Duke sets its mixture 5 °F under its supply).
// Outside air warmer than the return: the minimum, 30 %. Mixture under 7 °C (Duke's 45 °F): the outside damper closes as far as needed, whatever was asked.
{
const clamp = (v) => Math.max(0, Math.min(1, v))
const plant = ({ out, oa, hx, cool, auto, warm }, r = {}) => {
  const ret = r.ret = warm > 0.5 ? 16 : cool > 0.5 ? 24 : 22, aim = cool > 0.5 ? 13 : 18, goal = cool > 0.5 ? 14 : 18
  const ask = auto > 0.5 && cool > 0.5 ? (out < aim ? (ret - aim) / (ret - out) : out < ret ? 1 : 0.3) : oa / 100
  const most = hx < 0.5 && cool > 0.5 && out < 7 ? (ret - 7) / (ret - out) : 1 // the low limit of the mixture
  r.low = ask > most + 1e-6; r.share = hx > 0.5 ? 1 : Math.min(ask, most)
  // the by-pass lets through what the exchanger would overheat: wide open between the temperature aimed at and the return's, shut when it is warmer outside
  r.by = hx < 0.5 ? 0 : out >= ret ? 0 : 1 - clamp((aim - out) / (0.6 * (ret - out)))
  r.core = out + 0.6 * (ret - out)
  r.mix = hx > 0.5 ? r.by * out + (1 - r.by) * r.core : r.share * out + (1 - r.share) * ret
  r.heat = warm > 0.5 ? 0.4 : cool > 0.5 ? 0 : clamp((18 - r.mix) / (0.42975 * (60 - r.mix)))
  r.hot = r.mix + 0.42975 * r.heat * (60 - r.mix)
  r.cold = warm > 0.5 ? 0 : clamp((r.mix - goal) / 16.8)
  r.sup = r.hot - 16.8 * r.cold
  r.exh = hx > 0.5 ? ret - 0.6 * (1 - r.by) * (ret - out) : ret
  return r
}
const deg = (t) => `${Math.round(t)} °C`.replace('-', '−'), pct = (v) => `${Math.round(v * 100)} %`, five = (v) => Math.round(v * 20) * 5
const START = { out: 5, oa: 30, hx: 0, cool: 0, auto: 0, warm: 0, third: 1, see: 0 }
// Every parameter at each step: the machine keeps the value of the step before for one that is missing. `see` picks the words with a figure.
const unit = (set, rest) => ({ set: { ...START, ...set }, ...rest })
const P = (u, v) => [(u + v) / 2, (v - u) / 2]
const SUPPLY = ['ext', 'ran', 'mel', 'bat', 'piece']
const BASE = ['ext', 'ran', 'bat', 'piece', 'rep', 'rrj', 'rej']
const MIX = [...BASE, 'mel', 'rrc']
const HEAT = [...BASE, 'recup']
const OUT = ['piece', 'rep', 'rrj', 'rej'], BACK = ['piece', 'rep', 'rrc', 'mel']
window.SCENE = {
  machine: {
    file: '0016-cta-recyclage-free-cooling.3d.js', start: START, plant,
    controls: [{ id: 'out', label: 'Exterior', min: -10, max: 35, unit: '°C' }, { id: 'oa', label: 'Aire exterior', min: 0, max: 100, unit: '%' }],
    read: (p) => {
      const r = plant(p), hot = five(r.heat), cold = five(r.cold), coils = hot ? `calor ${hot} %` : cold ? `frío ${cold} %` : 'cerradas'
      const ext = `Fuera: ${deg(p.out)}`, ret = `Retorno: ${deg(r.ret)}`, three = { oa: `Ext. ${pct(r.share)}`, rc: `Recirc. ${pct(1 - r.share)}` }, mix = `Mezcla: ${deg(r.mix)}`, bat = coils[0].toUpperCase() + coils.slice(1)
      return {
        metrics: { 'Aire exterior impulsado': pct(r.share), 'Aire antes de baterías': deg(r.mix), 'Baterías': coils },
        tags: [{ ext, ret, bat, rej: `Perdido: ${deg(r.exh)}` }, { ret, ...three, mix }, { ...three, ex: `Exp. ${pct(r.share)}`, mix }, { ...three, mix: r.low ? 'Límite: 7 °C' : mix, bat },
          { ext, ret, mix: `Entra a ${deg(r.mix)}`, rej: `Sale a ${deg(r.exh)}`, by: '' }, { ext, mix: `Entra a ${deg(r.mix)}`, by: `Bypass ${pct(r.by)}`, rej: `Sale a ${deg(r.exh)}` }][p.see],
      }
    },
  },
  nodes: {
    ext: { at: P(0, 0), kind: 'cloud', color: 'blue', label: 'Exterior' },
    ran: { at: P(2.7, 0), kind: 'damper', size: 0.8, color: 'grey' },
    mel: { at: P(5.4, 0), kind: 'cell', size: 0.6, color: 'yellow', label: 'Mezcla' },
    bat: { at: P(8.1, 0), kind: 'coil', size: 0.9, color: 'grey', label: 'Baterías' },
    recup: { at: P(1.35, 7.5), kind: 'exchanger', color: 'green', size: 0.8 },
    rrc: { at: P(5.4, 7), kind: 'damper', turn: true, size: 0.8, color: 'grey' },
    rej: { at: P(0, 14), kind: 'cloud', color: 'grey', label: 'Expulsión' },
    rrj: { at: P(2.7, 14), kind: 'damper', size: 0.8, color: 'grey' },
    rep: { at: P(5.4, 14), kind: 'cell', size: 0.5, color: 'yellow', label: 'Retorno' },
    piece: { at: P(8.1, 14), kind: 'room', size: 0.8, label: 'Sala' },
  },
  links: [['ext', 'ran'], ['ran', 'mel'], ['mel', 'bat'], ['ran', 'bat'], ['bat', 'piece'], ['piece', 'rep'], ['rep', 'rrj'], ['rrj', 'rej'], ['rep', 'rrc'], ['rrc', 'mel'], ['ext', 'recup'], ['recup', 'ran'], ['rrj', 'recup'], ['recup', 'rej']],
  metrics: ['Aire exterior impulsado', 'Aire antes de baterías', 'Baterías'],
  legend: { 'aire frío': '#2b6fd0', 'aire templado': '#8e44ad', 'aire caliente': '#d9302f', 'el BMS lo manda': '#f2961d', 'el BMS lo lee': '#22a065' },
  steps: [
    { name: 'Todo aire exterior', text: "Invierno, 5 °C fuera. La UTA solo impulsa aire exterior, que tiene que calentar de 5 a 18 °C. Mientras tanto, el aire que retorna de la sala, a 22 °C, se va a la calle: se tira un calor que se acaba de pagar.",
      machine: unit({ oa: 100, third: 0 }),
      show: BASE, state: { bat: 'hot', rej: 'hot' }, badge: { ext: '5 °C', ran: 'ext. 100 %', bat: 'calor 55 %', rep: '22 °C', rrj: 'exp. 100 %', rej: 'perdido' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Aire exterior impulsado': '100 %', 'Aire antes de baterías': '5 °C', 'Baterías': 'calor 55 %' } },
    { name: 'La recirculación', text: "Se añade una tercera <b>compuerta</b> entre el retorno y la impulsión: una parte del aire de retorno vuelve a la máquina. Un 30 % de aire a 5 °C con un 70 % de aire a 22 °C da un <b>aire de mezcla</b> a 17 °C. A la batería de calor ya casi no le queda nada que hacer.",
      machine: unit({ see: 1 }),
      show: MIX, state: { rrc: 'on', mel: 'ok' }, badge: { ext: '5 °C', ran: 'ext. 30 %', rrc: 'recirc. 70 %', rrj: 'exp. 30 %', mel: '17 °C', bat: 'calor 5 %', rep: '22 °C' },
      flow: [{ path: SUPPLY }, { path: BACK }],
      metrics: { 'Aire exterior impulsado': '30 %', 'Aire antes de baterías': '17 °C', 'Baterías': 'calor 5 %' } },
    { name: 'Tres compuertas, un gesto', text: "El BMS manda las tres compuertas a la vez. Cuando el aire exterior se abre, la recirculación se cierra en la misma medida, y la expulsión sigue al aire exterior: sale tanto aire como entra. Antes de que llegue la gente, se puede incluso recircular todo para poner el edificio a temperatura. Mueve la temperatura exterior: con la entrada cerrada, la mezcla ni se entera.",
      machine: unit({ oa: 0, warm: 1, see: 2 }),
      show: MIX, state: { rrc: 'on', ran: 'off', rrj: 'off' }, badge: { ext: '5 °C', ran: 'ext. 0 %', rrc: 'recirc. 100 %', rrj: 'exp. 0 %', mel: '16 °C', bat: 'calor 40 %', rep: '16 °C' },
      flow: [{ path: ['mel', 'bat', 'piece'] }, { path: BACK }],
      metrics: { 'Aire exterior impulsado': '0 %', 'Aire antes de baterías': '16 °C', 'Baterías': 'calor 40 %' } },
    { name: 'Free cooling', text: "Entretiempo: 13 °C fuera, pero la sala llena sube a 24 °C y pide frío. El aire de fuera es ese frío, y gratis: el BMS abre del todo el aire exterior y cierra la recirculación. La válvula de agua fría sigue cerrada. Es el <b>free cooling</b> (enfriamiento gratuito, <i>economizer</i>). Baja de 13 °C: el BMS vuelve a mezclar, para no impulsar aire demasiado frío.",
      machine: unit({ out: 13, cool: 1, auto: 1, see: 3 }),
      show: MIX, state: { ran: 'ok', mel: 'ok', rrc: 'off' }, badge: { ext: '13 °C', ran: 'ext. 100 %', rrc: 'recirc. 0 %', rrj: 'exp. 100 %', mel: '13 °C', bat: 'cerradas', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Aire exterior impulsado': '100 %', 'Aire antes de baterías': '13 °C', 'Baterías': 'cerradas' } },
    { name: 'El aire exterior no basta', text: "Fuera hay 19 °C: con la compuerta de aire exterior abierta del todo, el aire de mezcla sigue demasiado caliente. Solo entonces se abre la válvula de agua fría, para terminar el trabajo. Enfriar aire a 19 °C cuesta menos que enfriar el de retorno a 24 °C.",
      machine: unit({ out: 19, cool: 1, auto: 1, see: 3 }),
      show: MIX, state: { ran: 'ok', bat: 'on', rrc: 'off' }, badge: { ext: '19 °C', ran: 'ext. 100 %', rrc: 'recirc. 0 %', rrj: 'exp. 100 %', mel: '19 °C', bat: 'frío 30 %', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: OUT }],
      metrics: { 'Aire antes de baterías': '19 °C', 'Baterías': 'frío 30 %' } },
    { name: 'Demasiado calor fuera', text: "Verano, 30 °C fuera: el aire exterior está más caliente que el de retorno. Se acaba el free cooling. El BMS vuelve al mínimo de aire exterior, el que hace falta para respirar, y recircula el aire de la sala, ya enfriado. Baja de 24 °C y las tres compuertas giran a la vez.",
      machine: unit({ out: 30, cool: 1, auto: 1, see: 3 }),
      show: MIX, state: { ext: 'hot', rrc: 'on', bat: 'on' }, badge: { ext: '30 °C', ran: 'ext. 30 %', rrc: 'recirc. 70 %', rrj: 'exp. 30 %', mel: '26 °C', bat: 'frío 70 %', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: BACK }],
      metrics: { 'Aire exterior impulsado': '30 %', 'Aire antes de baterías': '26 °C', 'Baterías': 'frío 70 %' } },
    { name: 'Te toca', text: "Ahora el BMS eres tú. Fuera hay 8 °C, y la sala llena, a 24 °C, pide frío. Mueve la compuerta de <b>aire exterior</b> hasta que la mezcla baste ella sola, a 13 °C, sin abrir el agua fría. Después pon 30 °C fuera: ¿con qué apertura trabaja menos la batería?",
      machine: unit({ out: 8, cool: 1, see: 3 }, { goal: { text: 'Objetivo: mezcla a 13 °C, batería de frío cerrada.', test: (p) => { const r = plant(p); return Math.abs(r.mix - 13) <= 0.5 && r.cold < 0.025 }, done: 'Conseguido. El frío lo pone la calle: el agua fría no hace falta.' } }),
      show: MIX, state: { ran: 'ok', bat: 'on' }, badge: { ext: '8 °C', ran: 'ext. 30 %', rrc: 'recirc. 70 %', rrj: 'exp. 30 %', mel: '19 °C', bat: 'frío 30 %', rep: '24 °C' },
      flow: [{ path: SUPPLY }, { path: BACK }],
      metrics: { 'Aire exterior impulsado': '30 %', 'Aire antes de baterías': '19 °C', 'Baterías': 'frío 30 %' } },
    { name: 'El recuperador', text: "De nuevo invierno, en un edificio donde no se quiere volver a impulsar el aire de los demás. Un <b>recuperador de calor</b> cruza el aire expulsado y el aire exterior sin mezclarlos: pasa el calor, no el aire. Con un 60 % de rendimiento, el aire exterior entra a 5 °C y sale a 15 °C. En esta máquina entra por abajo y cruza hacia el piso de arriba.",
      machine: unit({ oa: 100, hx: 1, see: 4 }),
      show: HEAT, state: { recup: 'ok', bat: 'hot' }, badge: { ext: '5 °C', recup: 'recuperador 60 %', ran: 'ext. 100 %', rrj: 'exp. 100 %', bat: 'calor 15 %', rep: '22 °C', rej: '12 °C' },
      cut: ['ext>ran', 'rrj>rej'], flow: [{ path: ['ext', 'recup', 'ran', 'bat', 'piece'] }, { path: ['piece', 'rep', 'rrj', 'recup', 'rej'] }],
      metrics: { 'Aire exterior impulsado': '100 %', 'Aire antes de baterías': '15 °C', 'Baterías': 'calor 15 %' } },
    { name: 'El bypass', text: "Entretiempo: en la sala hace demasiado calor y fuera hay 13 °C; calentar el aire exterior sería un contrasentido. Una compuerta de <b>bypass</b> hace pasar el aire por un lado del intercambiador. También sirve con mucho frío, cuando el intercambiador se escarcha.",
      machine: unit({ out: 13, oa: 100, hx: 1, cool: 1, see: 5 }),
      show: HEAT, state: { recup: 'off', ran: 'ok' }, badge: { ext: '13 °C', recup: 'recuperador en bypass', ran: 'ext. 100 %', rrj: 'exp. 100 %', bat: 'cerradas', rep: '24 °C', rej: '24 °C' },
      cut: ['ext>recup', 'recup>ran', 'rrj>recup', 'recup>rej'], flow: [{ path: ['ext', 'ran', 'bat', 'piece'] }, { path: OUT }],
      metrics: { 'Aire antes de baterías': '13 °C', 'Baterías': 'cerradas' } },
  ],
}
}
