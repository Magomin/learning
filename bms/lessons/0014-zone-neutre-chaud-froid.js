// The scene of the lesson. The setpoints 21 and 24 °C and the valve rule (50 % per degree past the setpoint) are an invented example;
// the night setpoints are the cited source's 65 °F and 80 °F, rounded to 18 and 27 °C.
// P(sx, sy) places a node by its position on screen: sx to the right, sy down. The two valves and the room on top; under them a plot:
// the room's temperature across, a valve's opening upwards. The red line is the heating valve's opening, the blue line the cooling valve's, the green dot the room.
{
const P = (sx, sy) => [(sy + sx) / 2, (sy - sx) / 2]
const ALL = ['vc', 'piece', 'vf', 'plot']
const open = (gap) => Math.min(100, Math.max(0, gap * 50))
// the plot when the room is at `room`, with a heating setpoint `heat` and a cooling setpoint `cool`
const plot = (room, heat, cool, note) => [
  { area: [[heat - 12, 0], [heat - 12, 100], [heat - 2, 100], [heat, 0]], color: 'red' },
  { area: [[cool, 0], [cool + 2, 100], [cool + 12, 100], [cool + 12, 0]], color: 'blue' },
  { curve: [[heat - 12, 100], [heat - 2, 100], [heat, 0]], color: 'red' },
  { curve: [[cool, 0], [cool + 2, 100], [cool + 12, 100]], color: 'blue' },
  { seg: [[heat, 0], [heat, 118]], color: 'red', dash: true }, { seg: [[cool, 0], [cool, 118]], color: 'blue', dash: true },
  ...(heat === cool ? [{ text: [heat, 126], label: `consigna ${heat}°` }] : [{ text: [heat + 0.2, 126], label: `calor ${heat}°`, color: 'red', anchor: 'end' }, { text: [cool - 0.2, 126], label: `frío ${cool}°`, color: 'blue', anchor: 'start' }]),
  ...(note ? [{ text: [(heat + cool) / 2, 60], label: note, color: 'grey' }] : []),
  { dot: [room, Math.max(open(heat - room), open(room - cool))], color: 'green', r: 7 },
]
// what is true when the room is at `room`, with a heating setpoint `heat` and a cooling setpoint `cool`
const at = (room, heat, cool, note) => {
  const hot = open(heat - room), cold = open(room - cool)
  return {
    show: ALL, state: { ...(hot ? { vc: 'hot' } : {}), ...(cold ? { vf: 'on' } : {}) },
    badge: { piece: `${room} °C`, vc: `${hot} %`, vf: `${cold} %` },
    chart: { plot: plot(room, heat, cool, note) },
    metrics: { 'Sala': `${room} °C`, 'Válvula calor': `${hot} %`, 'Válvula frío': `${cold} %` },
  }
}

window.SCENE = {
  nodes: {
    vc: { at: P(-3.3, 0), kind: 'valve', color: 'red', label: 'Válvula calor' },
    piece: { at: P(0, 0), kind: 'room', size: 0.8, label: 'Sala' },
    vf: { at: P(3.3, 0), kind: 'valve', color: 'blue', label: 'Válvula frío' },
    plot: { at: P(0, 10.6), kind: 'chart', w: 8.2, h: 3.4, x: [16.5, 28.5], y: [0, 135], ticks: { x: [18, 20, 22, 24, 26], y: [50, 100] }, axes: { x: '°C' } },
  },
  metrics: ['Sala', 'Válvula calor', 'Válvula frío'],
  steps: [
    { name: 'Una sola consigna', text: "Una sala con calor y frío, y una sola consigna: 22 °C. Un rayo de sol, 22,3 °C: se abre la válvula de frío. Una nube, 21,8 °C: se abre la de calor. Las dos se relevan sin fin y deshacen el trabajo de la otra: el sistema <b>oscila</b> entre calor y frío.",
      show: ALL, state: { vc: 'hot', vf: 'on' }, badge: { piece: '≈ 22 °C', vc: 'abre, cierra', vf: 'abre, cierra' }, chart: { plot: plot(22, 22, 22) },
      metrics: { 'Sala': '≈ 22 °C', 'Válvula calor': ['0 ↔ 15 %', 'bad'], 'Válvula frío': ['0 ↔ 15 %', 'bad'] } },
    { name: 'Dos consignas', text: "Se separan: una consigna de calefacción, 21 °C, y una de refrigeración, 24 °C. El gráfico lleva la temperatura de la sala abajo y la apertura de las válvulas en altura, de 0 a 100 %. En rojo, donde trabaja la válvula de calor; en azul, la de frío. La sala está a 22 °C (el punto verde): ninguna de las dos.",
      ...at(22, 21, 24) },
    { name: 'La zona muerta', text: "El sol calienta la sala hasta 24 °C: sigue sin pasar nada. Entre las dos consignas el controlador deja flotar la temperatura. Es la <b>zona muerta</b> (<i>deadband</i>): aquí, 3 °C en los que no se gasta ni calor ni frío.",
      ...at(24, 21, 24, 'zona muerta') },
    { name: 'Demasiado frío', text: "Una mañana de invierno la sala baja a 20 °C, un grado por debajo de la consigna de calefacción. La válvula de calor se abre en proporción a ese error, aquí un 50 %. La válvula de frío no se mueve: su consigna está lejos.",
      ...at(20, 21, 24) },
    { name: 'Demasiado calor', text: "Una tarde de verano, 25 °C: un grado por encima de la consigna de refrigeración. Esta vez es la válvula de frío la que se abre al 50 %, y la de calor se queda al 0 %.",
      ...at(25, 21, 24) },
    { name: 'Una secuencia', text: "Lee el gráfico de izquierda a derecha: la válvula de calor se cierra, luego nada, luego se abre la de frío. Es una <b>secuencia calor/frío</b>: nunca las dos a la vez. En una UTA se añade una etapa antes de la válvula de frío: la compuerta de aire exterior.",
      ...at(26, 21, 24) },
    { name: 'De noche, más ancha', text: "Edificio vacío: se separan las consignas, aquí 18 y 27 °C. Los mismos 20 °C que abrían la válvula de calor por la mañana ya no activan nada. Cuanto más ancha es la zona muerta, menos se consume.",
      ...at(20, 18, 27) },
  ],
}
}
