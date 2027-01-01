// The scene of the lesson: one target (y = 1) and four predictions p, scored by the two losses of the repo's lesson:
// MSE = (p − y)² and binary cross-entropy = −ln(p) when y = 1. Top row: MSE; bottom row: cross-entropy; a bar's height is its loss.
// Losses, recomputed here: p = 0.9 → 0.01 and 0.105; p = 0.5 → 0.25 and 0.693; p = 0.1 → 0.81 and 2.303; p = 0.01 → 0.98 and 4.605.
// Slopes with respect to z, where p = sigmoid(z): MSE 2(p − y)·p(1 − p), cross-entropy p − y (the −1/p of the log times the p(1 − p) of the sigmoid).
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const H = 0.55 // one unit of loss is 0.55 high
const PS = [0.9, 0.5, 0.1, 0.01], TXT = ['p = 0,9', 'p = 0,5', 'p = 0,1', 'p = 0,01']
const nodes = {
  mse: { at: P(0, 0), kind: 'cell', color: 'yellow', text: 'MSE', label: '(p − 1)²' },
  ce: { at: P(0, 5.2), kind: 'cell', color: 'yellow', text: 'CE', label: '−ln(p)' },
}
PS.forEach((p, n) => {
  nodes['m' + (n + 1)] = { at: P(1.4 + n * 1.15, 0), dims: [0.62, 0.62, Math.max((p - 1) ** 2 * H, 0.04)], color: 'blue', label: TXT[n] }
  nodes['c' + (n + 1)] = { at: P(1.4 + n * 1.15, 5.2), dims: [0.62, 0.62, Math.max(-Math.log(p) * H, 0.04)], color: 'green', label: TXT[n] }
})
const upTo = (n) => ['mse', 'ce', ...[1, 2, 3, 4].slice(0, n).flatMap((k) => ['m' + k, 'c' + k])]
window.SCENE = {
  nodes,
  metrics: ['Prédiction p (cible 1)', 'MSE', 'Cross-entropy'],
  steps: [
    { name: 'Presque juste : p = 0,9', text: 'La cible est y = 1 (« ce mail est un spam ») et le modèle répond une probabilité p. La <i>loss</i> note l\'écart, et il y a deux barèmes : <b>MSE</b> = (p − y)² = (0,9 − 1)² = <b>0,01</b>, et <b>cross-entropy</b> = −ln(p) = −ln(0,9) = <b>0,105</b> (ln à la calculatrice). Petite erreur, deux petites notes.',
      show: upTo(1), badge: { m1: '0,01', c1: '0,105' },
      metrics: { 'Prédiction p (cible 1)': '0,9', MSE: '0,01', 'Cross-entropy': '0,105' } },
    { name: 'Il hésite : p = 0,5', text: 'Le modèle ne sait pas. MSE = (0,5 − 1)² = <b>0,25</b> ; cross-entropy = −ln(0,5) = <b>0,693</b>. Les deux barèmes montent.',
      show: upTo(2), badge: { m1: '0,01', c1: '0,105', m2: '0,25', c2: '0,693' },
      metrics: { 'Prédiction p (cible 1)': '0,5', MSE: '0,25', 'Cross-entropy': '0,693' } },
    { name: 'Il se trompe : p = 0,1', text: 'Le modèle penche du mauvais côté. MSE = (0,1 − 1)² = <b>0,81</b> ; cross-entropy = −ln(0,1) = <b>2,303</b>.',
      show: upTo(3), badge: { m2: '0,25', c2: '0,693', m3: '0,81', c3: '2,303' },
      metrics: { 'Prédiction p (cible 1)': '0,1', MSE: '0,81', 'Cross-entropy': '2,303' } },
    { name: 'Sûr de lui et faux : p = 0,01', text: 'Le modèle affirme « 1 % de chances » alors que c\'est un spam. MSE = (0,01 − 1)² = <b>0,98</b> : à peine plus que 0,81, car elle plafonne à 1. Cross-entropy = −ln(0,01) = <b>4,605</b>, le double de 2,303 : chaque fois que p est divisé par 10 elle ajoute 2,3, sans plafond.',
      show: upTo(4), badge: { m3: '0,81', c3: '2,303', m4: '0,98', c4: '4,605' }, state: { m4: 'hot' },
      metrics: { 'Prédiction p (cible 1)': '0,01', MSE: ['0,98', 'bad'], 'Cross-entropy': '4,605' } },
    { name: 'L\'optimizer ne lit que la pente', text: 'Pour corriger, on suit la pente de la loss par rapport à z, avec p = <i>sigmoid</i>(z). <i>Chain rule</i> pour MSE : 2 × (p − y) × p × (1 − p). À p = 0,5 : 2 × (−0,5) × 0,5 × 0,5 = <b>−0,25</b>.',
      show: upTo(4), badge: { m2: 'pente −0,25' }, state: { m2: 'on' },
      metrics: { 'Prédiction p (cible 1)': '0,5', MSE: 'pente −0,25', 'Cross-entropy': '–' } },
    { name: 'MSE : plus faux, moins de pente', text: 'À p = 0,01 : 2 × (−0,99) × 0,01 × 0,99 = <b>−0,02</b>. Treize fois moins qu\'à p = 0,5, alors que l\'erreur est bien pire : le facteur p × (1 − p) de la sigmoid écrase le signal. Le modèle sûr de lui et faux est celui qui bouge le moins.',
      show: upTo(4), badge: { m2: 'pente −0,25', m4: 'pente −0,02' }, state: { m4: 'hot' },
      metrics: { 'Prédiction p (cible 1)': '0,01', MSE: ['pente −0,02', 'bad'] } },
    { name: 'Cross-entropy : la pente suit l\'erreur', text: 'La pente de −ln(p) vaut −1/p. Multipliée par p × (1 − p), le p s\'annule : il reste −(1 − p) = <b>p − y</b>. À p = 0,5 : −0,5 ; à p = 0,01 : <b>−0,99</b>, cinquante fois la pente de MSE, et plus le modèle a tort, plus il est corrigé.',
      show: upTo(4), badge: { m2: 'pente −0,25', m4: 'pente −0,02', c2: 'pente −0,5', c4: 'pente −0,99' }, state: { m4: 'hot', c4: 'ok', c2: 'ok' },
      metrics: { 'Cross-entropy': ['pente −0,99', 'good'] } },
  ],
}
}
