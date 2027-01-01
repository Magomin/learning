// The scene of the lesson. Every temperature is an invented example, made coherent with one toy room:
// it settles at 15 °C + 0.1 °C per % of valve, so holding 21 °C takes 60 %; the proportional gain is 30 % per °C.
// A bar is the room temperature a few minutes after the bar on its left; its height is (T - 16) x 0.3. All bars stand on the line x + y = 6.
{ // a block: these names must not leak, the home loads several lessons' scenes on one page
const RUNS = {
  a: [18, 19.5, 21, 22, 21, 20, 21, 22], // on/off, thresholds 20.5 and 21.5 °C
  p: [18, 18.8, 19.2, 19.4, 19.5, 19.5], // proportional only: stops 1.5 °C short
  i: [18, 19, 19.8, 20.4, 20.8, 21, 21], // proportional + integral
}
const spot = (k) => [(6 - 5.25 + 1.5 * k) / 2, (6 + 5.25 - 1.5 * k) / 2]
const fr = (t) => t.toFixed(1).replace('.', ',')
const nodes = {
  vanne: { at: [-4.2, 1.8], kind: 'valve', size: 0.75, color: 'grey', label: 'Vanne de chauffage' },
  sp: { at: spot(-1), dims: [0.7, 0.7, 1.5], color: 'ink', label: 'consigne' },
}
const bars = {}, temps = {}
for (const run in RUNS) {
  bars[run] = RUNS[run].map((t, k) => {
    nodes[run + k] = { at: spot(k), dims: [0.7, 0.7, (t - 16) * 0.3], color: 'blue' }
    temps[run + k] = fr(t)
    return run + k
  })
}
const first = (run, n) => ['vanne', 'sp', ...bars[run].slice(0, n)]
const read = (ids, extra) => Object.assign({ sp: '21,0' }, ...ids.filter((id) => temps[id]).map((id) => ({ [id]: temps[id] })), extra)

window.SCENE = {
  nodes,
  metrics: ['Régulation', 'Vanne', 'Écart à la fin'],
  steps: [
    { name: 'Une pièce trop froide', text: "La pièce est à 18 °C ; on la veut à 21 °C, la <b>consigne</b> (barre sombre). La vanne de chauffage peut prendre n'importe quelle position entre 0 et 100 %. Quelle règle donner à l'automate ?",
      show: first('a', 1), badge: read(first('a', 1), { vanne: 'fermée' }),
      metrics: { 'Régulation': '–', Vanne: 'fermée', 'Écart à la fin': '–' } },
    { name: 'Tout ou rien', text: "La règle du thermostat : trop froid, j'ouvre en grand ; trop chaud, je ferme. Chaque barre montre la pièce quelques minutes plus tard. Ça monte vite, et ça dépasse : il ne coupe qu'à 21,5 °C.",
      show: first('a', 4), state: { a3: 'hot' }, badge: read(first('a', 4), { vanne: '100 %' }),
      metrics: { 'Régulation': 'tout ou rien', Vanne: '100 %' } },
    { name: 'Ça ne se pose jamais', text: "Vanne fermée, la pièce refroidit ; à 20,5 °C il rouvre en grand, et ça repart. La température tourne autour de la consigne sans jamais s'y arrêter, et la vanne claque sans fin.",
      show: first('a', 8), state: { a3: 'hot', a5: 'hot', a7: 'hot', vanne: 'hot' }, badge: read(first('a', 8), { vanne: '0 ou 100 %' }),
      metrics: { Vanne: '0 ou 100 %', 'Écart à la fin': ['± 1 °C, sans fin', 'bad'] } },
    { name: 'Proportionnel', text: "Autre règle : ouvrir <b>en proportion de l'écart</b>. Ici 30 % de vanne par degré manquant. À 18 °C, écart 3 °C : 90 %. À 19,4 °C, écart 1,6 °C : 48 %. Plus on approche, plus on referme, en douceur.",
      show: first('p', 4), state: { vanne: 'on' }, badge: read(first('p', 4), { vanne: '90 % → 48 %' }),
      metrics: { 'Régulation': 'P', Vanne: '48 %', 'Écart à la fin': '–' } },
    { name: "Il s'arrête trop tôt", text: "La pièce se stabilise à 19,5 °C. Là, 1,5 °C × 30 = 45 % : juste ce qu'il faut pour tenir 19,5 °C. Tenir 21 °C demanderait 60 %, mais à 21 °C l'écart vaut 0, donc la vanne aussi. Le proportionnel a besoin d'un écart pour ouvrir.",
      show: first('p', 6), state: { p4: 'hot', p5: 'hot' }, badge: read(first('p', 6), { vanne: '45 %' }),
      metrics: { Vanne: '45 %', 'Écart à la fin': ['1,5 °C', 'bad'] } },
    { name: 'PI : une mémoire', text: "On ajoute une seconde part, l'<b>intégrale</b> : elle grandit tant qu'il reste un écart, un peu comme un compteur qui tourne. Même petit, un écart qui dure finit par ouvrir la vanne davantage.",
      show: first('i', 4), state: { vanne: 'on' }, badge: read(first('i', 4), { vanne: 'part P + part I' }),
      metrics: { 'Régulation': 'PI', Vanne: 'P + I', 'Écart à la fin': '–' } },
    { name: "L'écart disparaît", text: "La part I ne cesse de grandir qu'à 21 °C pile. À ce moment la part P vaut 0, et c'est la part I, montée à 60 %, qui tient la vanne ouverte. Plus d'écart : elle ne bouge plus.",
      show: first('i', 7), state: { i5: 'ok', i6: 'ok' }, badge: read(first('i', 7), { vanne: '0 % + 60 %' }),
      metrics: { Vanne: '60 %', 'Écart à la fin': ['0 °C', 'good'] } },
  ],
}
}
