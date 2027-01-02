// The scene of the lesson. The setpoints 21 and 24 °C and the valve rule (50 % per degree past the setpoint) are an invented example;
// the night setpoints are the cited source's 65 °F and 80 °F, rounded to 18 and 27 °C.
// The steps show the lesson's machine (the .3d.js beside this file): a room and its four-pipe fan coil cut open. `opening` is the valve rule for both the figures and the model.
// The setpoints stand at the same distance on both sides of `mid`, `gap` degrees apart; below 0 they are crossed. `wave` is how far sun and clouds move the room, both ways (invented too).
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The two valves and the room on top; under them a plot:
// the room's temperature across, a valve's opening upwards. The red line is the heating valve's opening, the blue line the cooling valve's, the green dot the room.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const ALL = ['vc', 'piece', 'vf', 'plot']
const open = (gap) => Math.min(100, Math.max(0, gap * 50))
const es = (v) => String(Math.round(v * 100) / 100).replace('.', ',')
const paid = (hot, cold) => (hot && cold ? 'calor y frío' : hot ? 'calor' : cold ? 'frío' : 'nada')
// the plot when the room is at `room`, with a heating setpoint `heat` and a cooling setpoint `cool`
const plot = (room, heat, cool, note) => [
  { area: [[heat - 12, 0], [heat - 12, 100], [heat - 2, 100], [heat, 0]], color: 'red' },
  { area: [[cool, 0], [cool + 2, 100], [cool + 12, 100], [cool + 12, 0]], color: 'blue' },
  { curve: [[heat - 12, 100], [heat - 2, 100], [heat, 0]], color: 'red' },
  { curve: [[cool, 0], [cool + 2, 100], [cool + 12, 100]], color: 'blue' },
  { seg: [[heat, 0], [heat, 118]], color: 'red', dash: true }, { seg: [[cool, 0], [cool, 118]], color: 'blue', dash: true },
  ...(heat === cool ? [{ text: [heat, 126], label: `consigna ${es(heat)}°` }] : [{ text: [heat + (heat < cool ? 0.2 : -0.2), 126], label: `calor ${es(heat)}°`, color: 'red', anchor: heat < cool ? 'end' : 'start' }, { text: [cool + (heat < cool ? -0.2 : 0.2), 126], label: `frío ${es(cool)}°`, color: 'blue', anchor: heat < cool ? 'start' : 'end' }]),
  ...(note ? [{ text: [(heat + cool) / 2, 60], label: note, color: 'grey' }] : []),
  { dot: [room, Math.max(open(heat - room), open(room - cool))], color: 'green', r: 7 },
]
// what is true when the room is at `room`, with a heating setpoint `heat` and a cooling setpoint `cool`
const at = (room, heat, cool, note) => {
  const hot = open(heat - room), cold = open(room - cool)
  return {
    show: ALL, state: { ...(hot ? { vc: 'hot' } : {}), ...(cold ? { vf: 'on' } : {}) },
    badge: { piece: `${es(room)} °C`, vc: `${hot} %`, vf: `${cold} %` },
    chart: { plot: plot(room, heat, cool, note) },
    metrics: { 'Sala': `${es(room)} °C`, 'Válvula calor': `${hot} %`, 'Válvula frío': `${cold} %`, 'Se paga': paid(hot, cold) },
  }
}

// both valves over the whole swing of the room
const range = (error, wave) => { const a = Math.round(open(error - wave)), b = Math.round(open(error + wave)); return { most: b, text: a === b ? `${a} %` : `${a} ↔ ${b} %` } }
const valves = ({ room, mid, gap, wave }) => ({ hot: range(mid - gap / 2 - room, wave), cold: range(room - mid - gap / 2, wave) })

window.SCENE = {
  machine: {
    file: '0014-zone-neutre-chaud-froid.3d.js',
    opening: open,
    start: { room: 22, mid: 22.5, gap: 3, wave: 0, night: 0, say: 1 },
    controls: [{ id: 'room', label: 'Sala', min: 16, max: 29, step: 0.5, unit: '°C' }, { id: 'gap', label: 'Separación', min: -2, max: 6, step: 0.5, unit: '°C' }],
    read: (p) => { // say: 1, the setpoints are written on the controller's screen; 2, what happens to the air between two coils at work too
      const { hot, cold } = valves(p), heat = es(p.mid - p.gap / 2), cool = es(p.mid + p.gap / 2)
      return {
        metrics: { 'Sala': p.wave ? `${es(p.room - p.wave)} ↔ ${es(p.room + p.wave)} °C` : `${es(p.room)} °C`, 'Válvula calor': hot.text, 'Válvula frío': cold.text, 'Se paga': paid(hot.most, cold.most) },
        tags: { vHot: `Calor: ${hot.text}`, vCold: p.say ? `Frío: ${cold.text}` : '', heatSet: p.say && p.gap ? `calor ${heat}°` : '', coolSet: p.say ? (p.gap ? `frío ${cool}°` : `consigna ${cool}°`) : '', room: p.say && !p.wave ? `${es(p.room)} °C` : '', between: p.say === 2 && hot.most && cold.most ? 'aire frío' : '', airOut: p.say === 2 && hot.most && cold.most ? 'sale como entró' : '' },
      }
    },
  },
  nodes: {
    vc: { at: P(-3.3, 0), kind: 'valve', color: 'red', label: 'Válvula calor' },
    piece: { at: P(0, 0), kind: 'room', size: 0.8, label: 'Sala' },
    vf: { at: P(3.3, 0), kind: 'valve', color: 'blue', label: 'Válvula frío' },
    plot: { at: P(0, 10.6), kind: 'chart', w: 8.2, h: 3.4, x: [16.5, 28.5], y: [0, 135], ticks: { x: [18, 20, 22, 24, 26], y: [50, 100] }, axes: { x: '°C' } },
  },
  metrics: ['Sala', 'Válvula calor', 'Válvula frío', 'Se paga'],
  steps: [
    { name: 'Una sola consigna', machine: { set: { mid: 22, gap: 0, wave: 0.3 }, tags: { coilHot: 'Batería de calor', coilCold: 'Batería de frío' } },
      text: "En el techo, un <b>fancoil</b> de cuatro tubos: una batería de calor y una de frío, cada una con su válvula. Y una sola consigna: 22 °C. Un rayo de sol, 22,3 °C: se abre la válvula de frío. Una nube, 21,8 °C: se abre la de calor. Las dos se relevan sin fin y deshacen el trabajo de la otra: el sistema <b>oscila</b> entre calor y frío.",
      show: ALL, state: { vc: 'hot', vf: 'on' }, badge: { piece: '≈ 22 °C', vc: 'abre, cierra', vf: 'abre, cierra' }, chart: { plot: plot(22, 22, 22) },
      metrics: { 'Sala': '≈ 22 °C', 'Válvula calor': '0 ↔ 15 %', 'Válvula frío': '0 ↔ 15 %', 'Se paga': 'calor y frío' } },
    { name: 'Dos consignas', text: "Se separan: una consigna de calefacción, 21 °C, y una de refrigeración, 24 °C. El gráfico lleva la temperatura de la sala abajo y la apertura de las válvulas en altura, de 0 a 100 %. En rojo, donde trabaja la válvula de calor; en azul, la de frío. La sala está a 22 °C (el punto verde): ninguna de las dos.",
      machine: {},
      ...at(22, 21, 24) },
    { name: 'La zona muerta', text: "El sol calienta la sala hasta 24 °C: sigue sin pasar nada. Entre las dos consignas el controlador deja flotar la temperatura; aquí hasta el ventilador se para. Es la <b>zona muerta</b> (<i>deadband</i>): aquí, 3 °C en los que no se gasta ni calor ni frío.",
      machine: { set: { room: 24 }, tags: { dead: 'zona muerta' } },
      ...at(24, 21, 24, 'zona muerta') },
    { name: 'Demasiado frío', text: "Una mañana de invierno la sala baja a 20 °C, un grado por debajo de la consigna de calefacción. La válvula de calor se abre en proporción a ese error, aquí un 50 %. La válvula de frío no se mueve: su consigna está lejos.",
      machine: { set: { room: 20, say: 0 }, zoom: 1.95, target: [-2.35, 1.8, 0], tags: { coilHot: 'Batería de calor' } },
      ...at(20, 21, 24) },
    { name: 'Demasiado calor', text: "Una tarde de verano, 25 °C: un grado por encima de la consigna de refrigeración. Esta vez es la válvula de frío la que se abre al 50 %, y la de calor se queda al 0 %.",
      machine: { set: { room: 25 } },
      ...at(25, 21, 24) },
    { name: 'Una secuencia', text: "Lleva la sala de 19 a 26 °C y lee el gráfico de izquierda a derecha: la válvula de calor se cierra, luego nada, luego se abre la de frío. Es una <b>secuencia calor/frío</b>: nunca las dos a la vez. En una UTA se añade una etapa antes de la válvula de frío: la compuerta de aire exterior.",
      machine: { set: { room: 19 } },
      ...at(19, 21, 24) },
    { name: 'Consignas cruzadas', text: "Consigna de calefacción a 23,5 °C, de refrigeración a 21,5 °C: están <b>cruzadas</b>, y las dos válvulas se abren a la vez. Sigue el aire: la batería de frío lo enfría, la de calor lo recalienta, y sale como entró. Se paga dos veces por nada. Separa las consignas y mira. En obra pasa sobre todo entre dos aparatos de una misma sala, cada uno con su termostato.",
      machine: { set: { room: 22.5, gap: -2, say: 2 }, slider: 'gap' },
      ...at(22.5, 23.5, 21.5) },
    { name: 'Te toca', text: "El sol y las nubes mueven la sala un grado arriba y uno abajo. Busca la separación <b>más pequeña</b> con la que ninguna de las dos válvulas llega a abrirse.",
      machine: { set: { room: 22.5, gap: 0, wave: 1 }, goal: { text: 'Objetivo: las dos al 0 %, con la mínima separación.', test: (p) => { const { hot, cold } = valves(p); return !hot.most && !cold.most && p.gap <= 2 }, done: 'Conseguido. La sala se mueve 2 °C en total: 2 °C de zona muerta bastan para no gastar nada.' } },
      ...at(22.5, 22.5, 22.5) },
    { name: 'De noche, más ancha', text: "Edificio vacío: se separan las consignas, aquí 18 y 27 °C. Los mismos 20 °C que abrían la válvula de calor por la mañana ya no activan nada. Cuanto más ancha es la zona muerta, menos se consume.",
      machine: { set: { room: 20, gap: 9, night: 1 } },
      ...at(20, 18, 27) },
  ],
}
}
