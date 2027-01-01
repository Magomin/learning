// The scene of the lesson: one target (y = 1) and four predictions p, scored by the two losses of the repo's lesson:
// MSE = (p − y)² and binary cross-entropy = −ln(p) when y = 1.
// Losses, recomputed here: p = 0.9 → 0.01 and 0.105; p = 0.5 → 0.25 and 0.693; p = 0.1 → 0.81 and 2.303; p = 0.01 → 0.98 and 4.605.
// Slopes with respect to z, where p = sigmoid(z): MSE 2(p − y)·p(1 − p), cross-entropy p − y (the −1/p of the log times the p(1 − p) of the sigmoid).
// Two plots at the same place, one shown per step: byP is both losses against p (the four predictions are dots on the curves),
// byZ is both losses against z, where the slopes are read (a dashed tangent at p = 0.5, z = 0, and at p = 0.01, z = −4.6).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const mse = (p) => (p - 1) ** 2, ce = (p) => -Math.log(p), sig = (z) => 1 / (1 + Math.exp(-z))
const mseZ = (z) => mse(sig(z)), ceZ = (z) => ce(sig(z)), Z01 = Math.log(0.01 / 0.99)
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const PS = [0.9, 0.5, 0.1, 0.01]
// the first n predictions on both curves; the last one is the step's, drawn larger
const upTo = (n) => PS.slice(0, n).flatMap((p, k) => [{ dot: [p, mse(p)], color: 'blue', r: k === n - 1 ? 6 : 3.5 }, { dot: [p, ce(p)], color: 'green', r: k === n - 1 ? 6 : 3.5 }])
const read = (m, c) => [say(1.22, 3.5, 'MSE : ' + m, 'blue', 'end'), say(1.22, 4, 'cross-entropy : ' + c, 'green', 'end')]
// the tangent at z, drawn from the slope the lesson computes
const slope = (f, z, k, color) => [{ seg: [[z - 1.4, f(z) - 1.4 * k], [z + 1.4, f(z) + 1.4 * k]], dash: true, color: 'ink' }, { dot: [z, f(z)], color }]
window.SCENE = {
  nodes: {
    byP: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 1.25], y: [0, 5.2], ticks: { x: [0.01, 0.1, 0.5, 0.9], y: [1, 2.3, 4.6] }, axes: { x: 'prédiction p', y: 'loss' }, label: 'cible y = 1 : la loss selon p',
      draw: [{ curve: Array.from({ length: 61 }, (_, i) => [i / 60, mse(i / 60)]), color: 'blue' }, say(0.03, 1.3, 'MSE', 'blue'),
        { curve: Array.from({ length: 61 }, (_, i) => [Math.exp(-5.2 * (1 - i / 60)), 5.2 * (1 - i / 60)]), color: 'green' }, say(0.16, 2.3, 'cross-entropy', 'green')] },
    byZ: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-6, 4], y: [0, 6.5], ticks: { x: [-4.6, -2.2, 2.2], y: [1, 2.3, 4.6] }, axes: { y: 'loss' }, label: 'la même loss selon z, avec p = sigmoid(z)',
      draw: [{ fn: mseZ, color: 'blue' }, say(-5.9, 1.45, 'MSE', 'blue'), say(4, -0.4, 'z', 'ink', 'end'), { fn: ceZ, color: 'green' }, say(-2.7, 3.5, 'cross-entropy', 'green')] },
  },
  metrics: ['Prédiction p (cible 1)', 'MSE', 'Cross-entropy'],
  steps: [
    { name: 'Presque juste : p = 0,9', text: 'La cible est y = 1 (« ce mail est un spam ») et le modèle répond une probabilité p. La <i>loss</i> note l\'écart, et il y a deux barèmes : <b>MSE</b> = (p − y)² = (0,9 − 1)² = <b>0,01</b>, et <b>cross-entropy</b> = −ln(p) = −ln(0,9) = <b>0,105</b> (ln à la calculatrice). Petite erreur, deux petites notes.',
      show: ['byP'], chart: { byP: [...upTo(1), ...read('(0,9 − 1)² = 0,01', '−ln(0,9) = 0,105')] },
      metrics: { 'Prédiction p (cible 1)': '0,9', MSE: '0,01', 'Cross-entropy': '0,105' } },
    { name: 'Il hésite : p = 0,5', text: 'Le modèle ne sait pas. MSE = (0,5 − 1)² = <b>0,25</b> ; cross-entropy = −ln(0,5) = <b>0,693</b>. Les deux barèmes montent.',
      show: ['byP'], chart: { byP: [...upTo(2), ...read('(0,5 − 1)² = 0,25', '−ln(0,5) = 0,693')] },
      metrics: { 'Prédiction p (cible 1)': '0,5', MSE: '0,25', 'Cross-entropy': '0,693' } },
    { name: 'Il se trompe : p = 0,1', text: 'Le modèle penche du mauvais côté. MSE = (0,1 − 1)² = <b>0,81</b> ; cross-entropy = −ln(0,1) = <b>2,303</b>.',
      show: ['byP'], chart: { byP: [...upTo(3), ...read('(0,1 − 1)² = 0,81', '−ln(0,1) = 2,303')] },
      metrics: { 'Prédiction p (cible 1)': '0,1', MSE: '0,81', 'Cross-entropy': '2,303' } },
    { name: 'Sûr de lui et faux : p = 0,01', text: 'Le modèle affirme « 1 % de chances » alors que c\'est un spam. MSE = (0,01 − 1)² = <b>0,98</b> : à peine plus que 0,81, car elle plafonne à 1. Cross-entropy = −ln(0,01) = <b>4,605</b>, le double de 2,303 : chaque fois que p est divisé par 10 elle ajoute 2,3, sans plafond.',
      show: ['byP'], chart: { byP: [{ seg: [[0, 1], [1.25, 1]], dash: true, color: 'grey', label: 'plafond de MSE : 1' }, ...upTo(4), ...read('(0,01 − 1)² = 0,98', '−ln(0,01) = 4,605')] },
      metrics: { 'Prédiction p (cible 1)': '0,01', MSE: ['0,98', 'bad'], 'Cross-entropy': '4,605' } },
    { name: 'L\'optimizer ne lit que la pente', text: 'Pour corriger, on suit la pente de la loss par rapport à z, avec p = <i>sigmoid</i>(z). <i>Chain rule</i> pour MSE : 2 × (p − y) × p × (1 − p). À p = 0,5 : 2 × (−0,5) × 0,5 × 0,5 = <b>−0,25</b>.',
      show: ['byZ'], chart: { byZ: [...slope(mseZ, 0, -0.25, 'blue'), say(0.35, 1.25, 'MSE à p = 0,5 : pente −0,25', 'blue')] },
      metrics: { 'Prédiction p (cible 1)': '0,5', MSE: 'pente −0,25', 'Cross-entropy': '–' } },
    { name: 'MSE : plus faux, moins de pente', text: 'À p = 0,01 : 2 × (−0,99) × 0,01 × 0,99 = <b>−0,02</b>. Treize fois moins qu\'à p = 0,5, alors que l\'erreur est bien pire : le facteur p × (1 − p) de la sigmoid écrase le signal. Le modèle sûr de lui et faux est celui qui bouge le moins.',
      show: ['byZ'], chart: { byZ: [...slope(mseZ, 0, -0.25, 'blue'), say(0.35, 1.25, 'MSE à p = 0,5 : pente −0,25', 'blue'), ...slope(mseZ, Z01, -0.02, 'red'), say(-5.9, 0.5, 'MSE à p = 0,01 : pente −0,02', 'red')] },
      metrics: { 'Prédiction p (cible 1)': '0,01', MSE: ['pente −0,02', 'bad'] } },
    { name: 'Cross-entropy : la pente suit l\'erreur', text: 'La pente de −ln(p) vaut −1/p. Multipliée par p × (1 − p), le p s\'annule : il reste −(1 − p) = <b>p − y</b>. À p = 0,5 : −0,5 ; à p = 0,01 : <b>−0,99</b>, cinquante fois la pente de MSE, et plus le modèle a tort, plus il est corrigé.',
      show: ['byZ'], chart: { byZ: [...slope(mseZ, 0, -0.25, 'blue'), ...slope(mseZ, Z01, -0.02, 'red'), say(-5.9, 0.5, 'MSE : pente −0,02', 'red'), ...slope(ceZ, 0, -0.5, 'green'), say(0.35, 1.25, 'p = 0,5 : pente −0,5', 'green'), ...slope(ceZ, Z01, -0.99, 'green'), say(-4.2, 4.95, 'p = 0,01 : pente −0,99', 'green')] },
      metrics: { 'Cross-entropy': ['pente −0,99', 'good'] } },
  ],
}
}
