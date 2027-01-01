// The scene of the lesson. From the cited example (energieplus): −9 °C outside gives 80 °C water, 15 °C gives 35 °C, slopes 1.9 and 1.4.
// The values in between are computed here: water = 35 + slope × (15 − outside) + shift. Under a bar, the outside temperature; above it, the water.
// All bars stand on the line x + y = 6; a bar's height is (water − 20) × 0.035.
{
const OUT = [-9, -3, 3, 9, 15]
const LAWS = {
  f: () => 80, // no law: the boiler's water all season
  b: (t) => 35 + (45 / 24) * (15 - t), // slope 1.9
  s: (t) => 35 + 1.4 * (15 - t), // slope lowered to 1.4
  d: (t) => 40 + (45 / 24) * (15 - t), // slope 1.9, shifted up by 5 °C
}
const spot = (k) => [3 + (k - 2), 3 - (k - 2)]
const nodes = {
  sonde: { at: spot(-1.2), kind: 'sensor', color: 'yellow', label: 'Sonde extérieure' },
  vanne: { at: spot(5.3), kind: 'valve3', color: 'grey', size: 0.8, label: 'Vanne 3 voies' },
}
const water = {}
for (const law in LAWS) OUT.forEach((t, k) => {
  const w = Math.round(LAWS[law](t))
  nodes[law + k] = { at: spot(k), dims: [0.7, 0.7, (w - 20) * 0.035], color: 'red', label: `${t} °C`.replace('-', '−') }
  water[law + k] = `${w} °C`
})
const bars = (law, ks = [0, 1, 2, 3, 4]) => ks.map((k) => law + k)
const read = (ids, extra) => Object.assign({}, ...ids.map((id) => ({ [id]: water[id] })), extra)

window.SCENE = {
  nodes,
  metrics: ['Pente', 'Eau quand il fait −9 °C', 'Eau quand il fait 15 °C'],
  steps: [
    { name: 'La même eau toute la saison', text: "Sous chaque barre, la température dehors ; au-dessus, l'eau envoyée aux radiateurs. Ici elle part à 80 °C qu'il gèle ou qu'il fasse doux. Or l'installation est taillée pour le jour le plus froid : le reste de la saison elle est deux fois trop puissante, et les pièces surchauffent.",
      show: ['sonde', ...bars('f')], state: { f2: 'hot', f3: 'hot', f4: 'hot' }, badge: read(bars('f')),
      metrics: { Pente: '0', 'Eau quand il fait −9 °C': '80 °C', 'Eau quand il fait 15 °C': ['80 °C', 'bad'] } },
    { name: 'Le jour le plus froid', text: "On garde ce qui marche : le jour le plus froid prévu, −9 °C dans l'exemple, il faut bien 80 °C pour tenir les pièces. C'est le premier point de la <b>loi d'eau</b> (<i>courbe de chauffe</i>) ; les autres jours, en pointillé, restent à décider.",
      show: ['sonde', 'b0', 'f1', 'f2', 'f3', 'f4'], state: { b0: 'ok', f1: 'off', f2: 'off', f3: 'off', f4: 'off' }, badge: read(['b0']),
      metrics: { Pente: '–', 'Eau quand il fait 15 °C': '–' } },
    { name: 'Le jour où on arrête', text: "Second point : à 15 °C dehors, les gens, l'éclairage et le soleil suffisent presque. On ne chauffe plus, et l'eau est au plus bas, 35 °C. Ce point s'appelle le <b>non-chauffage</b>.",
      show: ['sonde', 'b0', 'b4', 'f1', 'f2', 'f3'], state: { b4: 'ok', f1: 'off', f2: 'off', f3: 'off' }, badge: read(['b0', 'b4']),
      metrics: { 'Eau quand il fait 15 °C': '35 °C' } },
    { name: 'Une droite entre les deux', text: "Entre ces deux points, une droite. Sa <b>pente</b> : (80 − 35) / (15 − (−9)) = 1,9. Chaque degré perdu dehors ajoute 1,9 °C à l'eau : 46 °C quand il fait 9 °C, 58 °C quand il fait 3 °C.",
      show: ['sonde', ...bars('b')], state: { b1: 'ok', b2: 'ok', b3: 'ok' }, badge: read(bars('b')),
      metrics: { Pente: '1,9' } },
    { name: 'Trop chaud en hiver : la pente', text: "Les occupants ont trop chaud par grand froid, mais pas en mi-saison. On baisse la pente, ici à 1,4 : la droite tourne autour du point doux. À −9 °C l'eau ne part plus qu'à 69 °C, à 15 °C rien n'a changé.",
      show: ['sonde', ...bars('s')], state: { s0: 'ok', s1: 'ok' }, badge: read(bars('s')),
      metrics: { Pente: '1,4', 'Eau quand il fait −9 °C': ['69 °C', 'good'] } },
    { name: 'Trop froid en mi-saison : le décalage', text: "Autre plainte : il fait frais en mi-saison. On remonte toute la droite, ici de 5 °C : c'est le <b>déplacement parallèle</b>. L'hiver monte avec le reste, à 85 °C, donc on retouche ensuite la pente pour le ramener à sa place.",
      show: ['sonde', ...bars('d')], state: { d3: 'ok', d4: 'ok', d0: 'hot' }, badge: read(bars('d')),
      metrics: { Pente: '1,9', 'Eau quand il fait −9 °C': ['85 °C', 'bad'], 'Eau quand il fait 15 °C': ['40 °C', 'good'] } },
    { name: 'Une consigne, pas une commande', text: "La sonde extérieure lit 3 °C : la loi d'eau répond 58 °C. Elle ne touche à aucune vanne, elle <b>calcule une consigne</b>. Une boucle PI mesure la température de départ et règle la vanne trois voies pour tenir ces 58 °C.",
      show: ['sonde', 'vanne', ...bars('b')], state: { b2: 'ok', vanne: 'on' }, badge: read(bars('b'), { sonde: '3 °C', vanne: 'départ 58 °C' }),
      metrics: { 'Eau quand il fait −9 °C': '80 °C', 'Eau quand il fait 15 °C': '35 °C' } },
  ],
}
}
