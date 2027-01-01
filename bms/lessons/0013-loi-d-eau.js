// The scene of the lesson. From the cited example (energieplus): −9 °C outside gives 80 °C water, 15 °C gives 35 °C, slopes 1.9 and 1.4.
// The values in between are computed here: water = 35 + slope × (15 − outside) + shift.
// The scene is one plot: the outside temperature across, the water temperature up, the law as a line. Under it, the outdoor sensor that reads the first and the valve that makes the second.
// The plot's own x starts at 0 (the engine puts the vertical axis at x = 0): a temperature t is drawn at t + 11, and the figures under the axis are written as text.
{
const OUT = [-9, -3, 3, 9, 15]
const LAWS = {
  f: () => 80, // no law: the boiler's water all season
  b: (t) => 35 + (45 / 24) * (15 - t), // slope 1.9
  s: (t) => 35 + 1.4 * (15 - t), // slope lowered to 1.4
  d: (t) => 40 + (45 / 24) * (15 - t), // slope 1.9, shifted up by 5 °C
}
const P = (h, v) => [(v + h) / 2, (v - h) / 2] // h across the screen, v down it
const X = (t) => t + 11
const line = (law, color = 'blue', dash = false) => ({ seg: [[X(-9), LAWS[law](-9)], [X(15), LAWS[law](15)]], color, dash })
// a point of a law; side 'start' writes its water temperature above it on the right, 'end' under it on the left, 'under' under it on the right: where the line is not
const dot = (law, t, color = 'blue', side = 'start') => [{ dot: [X(t), LAWS[law](t)], color }, { text: [X(t) + (side === 'end' ? -0.7 : 0.7), LAWS[law](t) + (side === 'start' ? 4.5 : side === 'end' ? -5 : -11)], label: `${Math.round(LAWS[law](t))} °C`, anchor: side === 'end' ? 'end' : 'start', color }]
const dots = (law, color, ts = OUT) => ts.flatMap((t) => dot(law, t, color, t > 9 ? 'end' : 'start'))

window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [0, 28], y: [25, 100], ticks: { y: [40, 60, 80] }, axes: { y: 'eau, °C' },
      draw: [...OUT.map((t) => ({ text: [X(t), 20], label: `${t} °C`.replace('-', '−'), color: 'grey' })), { text: [X(3), 10.5], label: 'température dehors' }] },
    sonde: { at: P(-2.6, 8.6), kind: 'sensor', color: 'yellow', label: 'Sonde extérieure' },
    vanne: { at: P(2.6, 8.6), kind: 'valve3', color: 'grey', size: 0.8, label: 'Vanne 3 voies' },
  },
  legend: { "loi d'eau": '#1d5fbf', 'avant': '#9a9a9a', 'trop chaud': '#c4242a', "aujourd'hui": '#2e7d32' },
  metrics: ['Pente', 'Eau quand il fait −9 °C', 'Eau quand il fait 15 °C'],
  steps: [
    { name: 'La même eau toute la saison', text: "De gauche à droite, la température dehors ; en hauteur, celle de l'eau envoyée aux radiateurs. Ici elle part à 80 °C qu'il gèle ou qu'il fasse doux. Or l'installation est taillée pour le jour le plus froid : le reste de la saison elle est deux fois trop puissante, et les pièces surchauffent.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'red'), ...dots('f', 'red', [-9, 3, 15])] },
      metrics: { Pente: '0', 'Eau quand il fait −9 °C': '80 °C', 'Eau quand il fait 15 °C': ['80 °C', 'bad'] } },
    { name: 'Le jour le plus froid', text: "On garde ce qui marche : le jour le plus froid prévu, −9 °C dans l'exemple, il faut bien 80 °C pour tenir les pièces. C'est le premier point de la <b>loi d'eau</b> (<i>courbe de chauffe</i>) ; les autres jours, en pointillé, restent à décider.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9)] },
      metrics: { Pente: '–', 'Eau quand il fait 15 °C': '–' } },
    { name: 'Le jour où on arrête', text: "Second point : à 15 °C dehors, les gens, l'éclairage et le soleil suffisent presque. On ne chauffe plus, et l'eau est au plus bas, 35 °C. Ce point s'appelle le <b>non-chauffage</b>.",
      show: ['plot', 'sonde'], chart: { plot: [line('f', 'grey', true), ...dot('b', -9), ...dot('b', 15, 'blue', 'end')] },
      metrics: { 'Eau quand il fait 15 °C': '35 °C' } },
    { name: 'Une droite entre les deux', text: "Entre ces deux points, une droite. Sa <b>pente</b> : (80 − 35) / (15 − (−9)) = 1,9. Chaque degré perdu dehors ajoute 1,9 °C à l'eau : 46 °C quand il fait 9 °C, 58 °C quand il fait 3 °C.",
      show: ['plot', 'sonde'], chart: { plot: [line('b'), ...dots('b')] },
      metrics: { Pente: '1,9' } },
    { name: 'Trop chaud en hiver : la pente', text: "Les occupants ont trop chaud par grand froid, mais pas en mi-saison. On baisse la pente, ici à 1,4 : la droite tourne autour du point doux. À −9 °C l'eau ne part plus qu'à 69 °C, à 15 °C rien n'a changé.",
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), ...dot('b', -9, 'grey'), line('s'), ...dot('s', -9, 'blue', 'under'), ...dot('s', 15, 'blue', 'end')] },
      metrics: { Pente: '1,4', 'Eau quand il fait −9 °C': ['69 °C', 'good'] } },
    { name: 'Trop froid en mi-saison : le décalage', text: "Autre plainte : il fait frais en mi-saison. On remonte toute la droite, ici de 5 °C : c'est le <b>déplacement parallèle</b>. L'hiver monte avec le reste, à 85 °C, donc on retouche ensuite la pente pour le ramener à sa place.",
      show: ['plot', 'sonde'], chart: { plot: [line('b', 'grey', true), line('d'), ...dot('d', -9, 'red'), ...dot('d', 9), ...dot('d', 15, 'blue', 'end')] },
      metrics: { Pente: '1,9', 'Eau quand il fait −9 °C': ['85 °C', 'bad'], 'Eau quand il fait 15 °C': ['40 °C', 'good'] } },
    { name: 'Une consigne, pas une commande', text: "La sonde extérieure lit 3 °C : la loi d'eau répond 58 °C. Elle ne touche à aucune vanne, elle <b>calcule une consigne</b>. Une boucle PI mesure la température de départ et règle la vanne trois voies pour tenir ces 58 °C.",
      state: { sonde: 'ok', vanne: 'ok' }, badge: { sonde: '3 °C', vanne: 'départ 58 °C' },
      chart: { plot: [line('b'), { seg: [[X(3), 25], [X(3), 58]], dash: true, color: 'green' }, { seg: [[0, 58], [X(3), 58]], dash: true, color: 'green' }, ...dot('b', 3, 'green')] },
      metrics: { 'Eau quand il fait −9 °C': '80 °C', 'Eau quand il fait 15 °C': '35 °C' } },
  ],
}
}
