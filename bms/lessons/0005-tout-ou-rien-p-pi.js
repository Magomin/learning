// The scene of the lesson. Every temperature is an invented example, made coherent with one toy room:
// it settles at 15 °C + 0.1 °C per % of valve, so holding 21 °C takes 60 %; the proportional gain is 30 % per °C.
// Top: the room temperature over time, one point every few minutes, and the setpoint as a dashed line. Under it: the valve, and the two parts (P, I) its opening is made of.
// The 18 % of step 6 is the same rule applied to the 0.6 °C still missing; the I part has no figure there, so it is an arrow, not a bar.
{ // a block: these names must not leak, the home loads several lessons' scenes on one page
const RUNS = {
  a: [18, 19.5, 21, 22, 21, 20, 21, 22], // on/off, thresholds 20.5 and 21.5 °C
  p: [18, 18.8, 19.2, 19.4, 19.5, 19.5], // proportional only: stops 1.5 °C short
  i: [18, 19, 19.8, 20.4, 20.8, 21, 21], // proportional + integral
}
const fr = (t) => t.toFixed(1).replace('.', ',') + ' °C'
// P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
const P = (h, v) => [(v + h) / 2, (v - h) / 2]
// the room's curve up to its n-th point; the last point carries its temperature
const curve = (run, n, color = 'blue') => [{ curve: RUNS[run].slice(0, n).map((t, k) => [k, t]), color: 'blue' }, { dot: [n - 1, RUNS[run][n - 1]], color, label: fr(RUNS[run][n - 1]) }]
const peak = (k) => ({ dot: [k, RUNS.a[k]], color: 'red', label: `${RUNS.a[k]} °C` })
const THRESHOLDS = [{ seg: [[-0.3, 21.5], [7.7, 21.5]], dash: true, color: 'grey' }, { text: [0.5, 22.35], label: 'coupe à 21,5', color: 'grey', anchor: 'start' },
  { seg: [[-0.3, 20.5], [7.7, 20.5]], dash: true, color: 'grey' }, { text: [5.5, 19.45], label: 'rouvre à 20,5', color: 'grey' }]
const part = (x, value, name, color) => ({ bar: [x, value], width: 0.8, color, label: `${name} ${value} %` })

window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 5, x: [-0.3, 7.7], y: [17.4, 22.8], ticks: { y: [18, 19, 20, 21, 22] }, axes: { x: 'temps', y: '°C' },
      draw: [{ seg: [[-0.3, 21], [7.7, 21]], dash: true, color: 'ink' }, { text: [-0.1, 21.22], label: 'consigne', anchor: 'start' }] },
    vanne: { at: P(-2.5, 7.4), kind: 'valve', size: 0.9, color: 'grey', label: 'Vanne' },
    parts: { at: P(1.9, 10), kind: 'chart', w: 3.4, h: 2.6, x: [0, 3], y: [0, 100], ticks: { y: [0, 50, 100] }, label: 'Ouverture de la vanne' },
  },
  legend: { 'température de la pièce': '#1d5fbf' },
  metrics: ['Régulation', 'Vanne', 'Écart à la fin'],
  steps: [
    { name: 'Une pièce trop froide', text: "La pièce est à 18 °C ; on la veut à 21 °C, la <b>consigne</b> (ligne pointillée). La vanne de chauffage peut prendre n'importe quelle position entre 0 et 100 %. Quelle règle donner à l'automate ?",
      show: ['plot', 'vanne'], badge: { vanne: 'fermée' }, chart: { plot: curve('a', 1, 'red') },
      metrics: { 'Régulation': '–', Vanne: 'fermée', 'Écart à la fin': '–' } },
    { name: 'Tout ou rien', text: "La règle du thermostat : trop froid, j'ouvre en grand ; trop chaud, je ferme. Chaque point montre la pièce quelques minutes plus tard. Ça monte vite, et ça dépasse : il ne coupe qu'à 21,5 °C, et la pièce, lancée, continue jusqu'à 22 °C avant de redescendre.",
      show: ['plot', 'vanne'], state: { vanne: 'on' }, badge: { vanne: '100 %' }, chart: { plot: [...THRESHOLDS, curve('a', 4)[0], peak(3)] },
      metrics: { 'Régulation': 'tout ou rien', Vanne: '100 %' } },
    { name: 'Ça ne se pose jamais', text: "Vanne fermée, la pièce refroidit ; à 20,5 °C il rouvre en grand, mais elle descend encore jusqu'à 20 °C avant de repartir. La température tourne autour de la consigne sans jamais s'y arrêter, et la vanne claque sans fin.",
      show: ['plot', 'vanne'], state: { vanne: 'hot' }, badge: { vanne: '0 ou 100 %' }, chart: { plot: [...THRESHOLDS, curve('a', 8)[0], peak(3), peak(5), peak(7)] },
      metrics: { Vanne: '0 ou 100 %', 'Écart à la fin': ['± 1 °C, sans fin', 'bad'] } },
    { name: 'Proportionnel', text: "Autre règle : ouvrir <b>en proportion de l'écart</b>. Ici 30 % de vanne par degré manquant. À 18 °C, écart 3 °C : 90 %. À 19,4 °C, écart 1,6 °C : 48 %. Plus on approche, plus on referme, en douceur.",
      state: { vanne: 'on' }, badge: { vanne: '90 % → 48 %' }, chart: { plot: curve('p', 4), parts: [part(0.9, 48, 'P', 'blue')] },
      metrics: { 'Régulation': 'P', Vanne: '48 %', 'Écart à la fin': '–' } },
    { name: "Il s'arrête trop tôt", text: "La pièce se stabilise à 19,5 °C. Là, 1,5 °C × 30 = 45 % : juste ce qu'il faut pour tenir 19,5 °C. Tenir 21 °C demanderait 60 %, mais à 21 °C l'écart vaut 0, donc la vanne aussi. Le proportionnel a besoin d'un écart pour ouvrir.",
      state: { vanne: 'hot' }, badge: { vanne: '45 %' },
      chart: { plot: [...curve('p', 6, 'red'), { seg: [[5, 19.5], [5, 21]], color: 'red' }, { text: [4.8, 20.25], label: 'écart 1,5 °C', anchor: 'end', color: 'red' }], parts: [{ bar: [0.9, 45], width: 0.8, color: 'blue' }, { text: [1.5, 22], label: 'P 45 %', anchor: 'start' }, { seg: [[0, 60], [3, 60]], dash: true, color: 'red' }, { text: [2.9, 72], label: 'il faut 60 %', anchor: 'end', color: 'red' }] },
      metrics: { Vanne: '45 %', 'Écart à la fin': ['1,5 °C', 'bad'] } },
    { name: 'PI : une mémoire', text: "On ajoute une seconde part, l'<b>intégrale</b> : elle grandit tant qu'il reste un écart, un peu comme un compteur qui tourne. Même petit, un écart qui dure finit par ouvrir la vanne davantage.",
      state: { vanne: 'on' }, badge: { vanne: 'part P + part I' },
      chart: { plot: curve('i', 4), parts: [part(0.9, 18, 'P', 'blue'), { arrow: [[2.1, 4], [2.1, 50]], color: 'green' }, { text: [2.1, 64], label: 'I grandit', color: 'green' }] },
      metrics: { 'Régulation': 'PI', Vanne: 'P + I', 'Écart à la fin': '–' } },
    { name: "L'écart disparaît", text: "La part I ne cesse de grandir qu'à 21 °C pile. À ce moment la part P vaut 0, et c'est la part I, montée à 60 %, qui tient la vanne ouverte. Plus d'écart : elle ne bouge plus.",
      state: { vanne: 'ok' }, badge: { vanne: 'P 0 % + I 60 %' },
      chart: { plot: curve('i', 7, 'green'), parts: [part(0.9, 0, 'P', 'blue'), part(2.1, 60, 'I', 'green')] },
      metrics: { Vanne: '60 %', 'Écart à la fin': ['0 °C', 'good'] } },
  ],
}
}
