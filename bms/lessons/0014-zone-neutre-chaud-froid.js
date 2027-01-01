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
  ...(heat === cool ? [{ text: [heat, 126], label: `consigne ${heat}°` }] : [{ text: [heat + 0.2, 126], label: `chaud ${heat}°`, color: 'red', anchor: 'end' }, { text: [cool - 0.2, 126], label: `froid ${cool}°`, color: 'blue', anchor: 'start' }]),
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
    metrics: { 'Pièce': `${room} °C`, 'Vanne chaude': `${hot} %`, 'Vanne froide': `${cold} %` },
  }
}

window.SCENE = {
  nodes: {
    vc: { at: P(-3.3, 0), kind: 'valve', color: 'red', label: 'Vanne chaude' },
    piece: { at: P(0, 0), kind: 'room', size: 0.8, label: 'Pièce' },
    vf: { at: P(3.3, 0), kind: 'valve', color: 'blue', label: 'Vanne froide' },
    plot: { at: P(0, 10.6), kind: 'chart', w: 8.2, h: 3.4, x: [16.5, 28.5], y: [0, 135], ticks: { x: [18, 20, 22, 24, 26], y: [50, 100] }, axes: { x: '°C' } },
  },
  metrics: ['Pièce', 'Vanne chaude', 'Vanne froide'],
  steps: [
    { name: 'Une seule consigne', text: "Une pièce avec du chaud et du froid, et une seule consigne : 22 °C. Un rayon de soleil, 22,3 °C : la vanne froide s'ouvre. Un nuage, 21,8 °C : c'est la chaude. Les deux se relaient sans fin et se défont l'une l'autre : ça <b>pompe</b> entre chaud et froid.",
      show: ALL, state: { vc: 'hot', vf: 'on' }, badge: { piece: '≈ 22 °C', vc: 'ouvre, ferme', vf: 'ouvre, ferme' }, chart: { plot: plot(22, 22, 22) },
      metrics: { 'Pièce': '≈ 22 °C', 'Vanne chaude': ['0 ↔ 15 %', 'bad'], 'Vanne froide': ['0 ↔ 15 %', 'bad'] } },
    { name: 'Deux consignes', text: "On sépare : une consigne de chauffage, 21 °C, et une consigne de refroidissement, 24 °C. Le graphique porte la température de la pièce en bas, et l'ouverture des vannes en hauteur, de 0 à 100 %. En rouge, là où la vanne chaude travaille ; en bleu, la vanne froide. La pièce est à 22 °C (le point vert) : aucune des deux.",
      ...at(22, 21, 24) },
    { name: 'La zone neutre', text: "Le soleil chauffe la pièce jusqu'à 24 °C : toujours rien. Entre les deux consignes l'automate laisse la température flotter. C'est la <b>zone neutre</b> (<i>deadband</i>) : ici 3 °C où l'on ne dépense ni chaud ni froid.",
      ...at(24, 21, 24, 'zone neutre') },
    { name: 'Trop froid', text: "Un matin d'hiver la pièce tombe à 20 °C, un degré sous la consigne de chauffage. La vanne chaude s'ouvre en proportion de cet écart, 50 % ici. La vanne froide ne bouge pas : sa consigne est loin.",
      ...at(20, 21, 24) },
    { name: 'Trop chaud', text: "Un après-midi d'été, 25 °C : un degré au-dessus de la consigne de refroidissement. Cette fois c'est la vanne froide qui s'ouvre à 50 %, et la chaude reste à 0 %.",
      ...at(25, 21, 24) },
    { name: 'Une séquence', text: "Lis le graphique de gauche à droite : la vanne chaude se referme, puis rien, puis la vanne froide s'ouvre. C'est une <b>séquence chaud/froid</b> : jamais les deux ensemble. Sur une centrale d'air, un étage se glisse avant la vanne froide : le registre d'air neuf.",
      ...at(26, 21, 24) },
    { name: 'La nuit, plus large', text: "Bâtiment vide : on écarte les consignes, ici 18 et 27 °C. Les mêmes 20 °C qui ouvraient la vanne chaude ce matin ne déclenchent plus rien. Plus la zone neutre est large, moins on consomme.",
      ...at(20, 18, 27) },
  ],
}
}
