// The scene of the lesson. The setpoints 21 and 24 °C and the valve rule (50 % per degree past the setpoint) are an invented example;
// the night setpoints are the cited source's 65 °F and 80 °F, rounded to 18 and 27 °C.
// Front row: one cell per degree from 18 to 27. A cell is painted by its state: hot = the heating valve works there, on = the cooling valve, ok = the room is there.
{
const FIRST = 18, LAST = 27
const spot = (k) => [5 + (k - 4.5) * 0.75, 5 - (k - 4.5) * 0.75]
const nodes = {
  vc: { at: [-0.8, 4.8], kind: 'valve', color: 'red', label: 'Vanne chaude' },
  piece: { at: [2, 2], kind: 'room', label: 'Pièce' },
  vf: { at: [4.8, -0.8], kind: 'valve', color: 'blue', label: 'Vanne froide' },
}
const scale = []
for (let t = FIRST; t <= LAST; t++) {
  nodes['t' + t] = { at: spot(t - FIRST), kind: 'cell', size: 0.7, color: 'white', label: `${t}°` }
  scale.push('t' + t)
}
const ALL = ['vc', 'piece', 'vf', ...scale]
// what is true when the room is at `room`, with a heating setpoint `heat` and a cooling setpoint `cool`
const at = (room, heat, cool) => {
  const state = {}, open = (gap) => Math.min(100, Math.max(0, gap * 50))
  for (let t = FIRST; t <= LAST; t++) if (t < heat) state['t' + t] = 'hot'; else if (t > cool) state['t' + t] = 'on'
  state['t' + room] = 'ok'
  const hot = open(heat - room), cold = open(room - cool)
  if (hot) state.vc = 'hot'
  if (cold) state.vf = 'on'
  return {
    show: ALL, state,
    badge: { piece: `${room} °C`, vc: `${hot} %`, vf: `${cold} %`, ['t' + heat]: 'consigne chaud', ['t' + cool]: 'consigne froid' },
    metrics: { 'Pièce': `${room} °C`, 'Vanne chaude': `${hot} %`, 'Vanne froide': `${cold} %` },
  }
}

window.SCENE = {
  nodes,
  metrics: ['Pièce', 'Vanne chaude', 'Vanne froide'],
  steps: [
    { name: 'Une seule consigne', text: "Une pièce avec du chaud et du froid, et une seule consigne : 22 °C. Un rayon de soleil, 22,3 °C : la vanne froide s'ouvre. Un nuage, 21,8 °C : c'est la chaude. Les deux se relaient sans fin et se défont l'une l'autre : ça <b>pompe</b> entre chaud et froid.",
      show: ['vc', 'piece', 'vf'], state: { vc: 'hot', vf: 'hot' }, badge: { piece: '≈ 22 °C', vc: 'ouvre, ferme', vf: 'ouvre, ferme' },
      metrics: { 'Pièce': '≈ 22 °C', 'Vanne chaude': ['0 ↔ 15 %', 'bad'], 'Vanne froide': ['0 ↔ 15 %', 'bad'] } },
    { name: 'Deux consignes', text: "On sépare : une consigne de chauffage, 21 °C, et une consigne de refroidissement, 24 °C. Chaque case est un degré. En rouge, là où la vanne chaude travaille ; en bleu, la vanne froide. La pièce est à 22 °C (en vert) : aucune des deux.",
      ...at(22, 21, 24) },
    { name: 'La zone neutre', text: "Le soleil chauffe la pièce jusqu'à 24 °C : toujours rien. Entre les deux consignes l'automate laisse la température flotter. C'est la <b>zone neutre</b> (<i>deadband</i>) : ici 3 °C où l'on ne dépense ni chaud ni froid.",
      ...at(24, 21, 24) },
    { name: 'Trop froid', text: "Un matin d'hiver la pièce tombe à 20 °C, un degré sous la consigne de chauffage. La vanne chaude s'ouvre en proportion de cet écart, 50 % ici. La vanne froide ne bouge pas : sa consigne est loin.",
      ...at(20, 21, 24) },
    { name: 'Trop chaud', text: "Un après-midi d'été, 25 °C : un degré au-dessus de la consigne de refroidissement. Cette fois c'est la vanne froide qui s'ouvre à 50 %, et la chaude reste à 0 %.",
      ...at(25, 21, 24) },
    { name: 'Une séquence', text: "Lis la rangée de gauche à droite : la vanne chaude se referme, puis rien, puis la vanne froide s'ouvre. C'est une <b>séquence chaud/froid</b> : jamais les deux ensemble. Sur une centrale d'air, un étage se glisse avant la vanne froide : le registre d'air neuf.",
      ...at(26, 21, 24) },
    { name: 'La nuit, plus large', text: "Bâtiment vide : on écarte les consignes, ici 18 et 27 °C. Les mêmes 20 °C qui ouvraient la vanne chaude ce matin ne déclenchent plus rien. Plus la zone neutre est large, moins on consomme.",
      ...at(20, 18, 27) },
  ],
}
}
