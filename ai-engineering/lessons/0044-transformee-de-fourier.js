// The scene of the lesson: the repo's DFT, X[k] = sum over n of x[n] × e^(−2πi·k·n/N), worked by hand on N = 4 measures.
// The signals are invented examples: x = [3, 2, 1, 2] = 2 + cos(2π·n/4), then [2, 3, 2, 1] = 2 + sin(2π·n/4).
// With N = 4 the turning point e^(−2πi·k·n/4) is only ever 1, −i, −1 or i, so every sum is done by hand:
// [3, 2, 1, 2] → X = [8, 2, 0, 2] ; [2, 3, 2, 1] → X[1] = −2i. Amplitude = |X[k]| / (N/2), as in the repo. cos(2π·3n/4) = cos(2π·n/4) at n = 0, 1, 2, 3.
// Four plots at the same place, one shown per step: sig (the signal against time), ring (the circle of radius 1 and the four multipliers),
// walk (the complex plane: the products laid tip to tail, where they land is X[k]), spec (the bars |X[k]|, bar k drawn at k + 1).
// The engine shows one large plot better than two stacked ones, so each walk repeats the measures it starts from.
// Blue is the signal, red the multipliers, green the result, grey what came before.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const wave = (cycles, shift = 0) => (t) => 2 + Math.cos(2 * Math.PI * cycles * t / 4 - shift)
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the measures: a stem and a dot each
const stems = (xs, color, labels = true) => xs.flatMap((v, n) => [{ seg: [[n, 0], [n, v]], color }, { dot: [n, v], color, r: labels ? 6 : 4, label: labels ? String(v) : undefined }])
// arrows laid tip to tail from 0
const path = (pts, color = 'blue') => pts.slice(1).map((p, n) => ({ arrow: [pts[n], p], color }))
const land = (p, label, at, anchor = 'start') => [{ dot: p, color: 'green' }, say(...at, label, 'green', anchor)]
const A = [3, 2, 1, 2], B = [2, 3, 2, 1]
const ring = Array.from({ length: 49 }, (_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)])
const BARS = (last, color) => [{ bar: [1, 8], color: 'green', label: '8' }, { bar: [2, 2], color: 'green', label: '2' }, { bar: [3, 0], color: 'green', label: '0' }, { bar: [4, 2], color, label: last }, ...[0, 1, 2, 3].map((k) => say(k + 1, -0.75, 'k = ' + k, 'ink'))]
const from = (xs) => say(8.9, 1.9, 'x = [' + xs.join(', ') + ']', 'blue', 'end')
const WALK1 = [[0, 0], [3, 0], [3, -2], [2, -2], [2, 0]]
window.SCENE = {
  nodes: {
    sig: { at: [0, 0], kind: 'chart', w: 9, h: 5.4, x: [-0.4, 4.2], y: [0, 4.2], ticks: { x: [1, 2, 3], y: [1, 2, 3] }, axes: { x: 'mesure n', y: 'valeur' }, label: 'le signal dans le temps' },
    ring: { at: [0, 0], kind: 'chart', w: 9, h: 5.4, x: [-2.5, 2.5], y: [-1.5, 1.5], axes: { x: 'réel', y: 'imaginaire' }, label: 'fréquence 1 : un quart de tour par mesure', draw: [{ curve: ring, color: 'ink' }] },
    walk: { at: [0, 0], kind: 'chart', w: 9, h: 5.4, x: [-1, 9], y: [-3.6, 2.4], grid: true, ticks: { x: [2, 4, 6, 8], y: [-2, 2] }, axes: { x: 'réel', y: 'imaginaire' }, label: 'les produits mis bout à bout' },
    spec: { at: [0, 0], kind: 'chart', w: 9, h: 5.4, x: [0.3, 5], y: [0, 10], ticks: { y: [2, 8] }, axes: { y: 'longueur de X[k]' }, label: 'le spectre' },
  },
  metrics: ['Fréquence k', 'Somme X[k]', 'Ce qu\'on lit'],
  steps: [
    { name: 'Quatre mesures', text: 'Un signal, c\'est une suite de mesures prises à intervalles réguliers : un son, une température. Ici quatre mesures, un exemple inventé : <b>x = [3, 2, 1, 2]</b>. Tout signal est une somme d\'ondes de fréquences différentes. La transformée de Fourier répond à : lesquelles, et combien de chacune ?',
      show: ['sig'], chart: { sig: stems(A, 'blue') },
      metrics: { 'Fréquence k': '–', 'Somme X[k]': '–', 'Ce qu\'on lit': '–' } },
    { name: 'La règle de mesure', text: 'Pour tester la fréquence k (k tours sur les 4 mesures), on multiplie chaque mesure par un point du cercle de rayon 1 qui recule de k quarts de tour à chaque mesure, puis on additionne tout : c\'est <b>X[k]</b>. Pour k = 1 les points sont <b>1, −i, −1, i</b>. Rappel : ces points sont des nombres complexes, et i² = −1.',
      show: ['ring'], chart: { ring: [{ dot: [1, 0], color: 'red' }, say(1.12, 0.15, 'n = 0 : 1', 'red', 'start'), { dot: [0, -1], color: 'red' }, say(0.12, -1.25, 'n = 1 : −i', 'red', 'start'), { dot: [-1, 0], color: 'red' }, say(-1.12, 0.15, 'n = 2 : −1', 'red', 'end'), { dot: [0, 1], color: 'red' }, say(0.12, 1.15, 'n = 3 : i', 'red', 'start'),
        { curve: Array.from({ length: 13 }, (_, i) => [0.55 * Math.cos(-i * Math.PI / 24), 0.55 * Math.sin(-i * Math.PI / 24)]), color: 'red', dash: true }, { arrow: [[0.12, -0.54], [0, -0.55]], color: 'red' }] },
      metrics: { 'Fréquence k': '1', 'Somme X[k]': '?' } },
    { name: 'k = 0 : le niveau moyen', text: 'Fréquence 0 : le point ne tourne pas, tous les multiplicateurs valent 1. <b>X[0] = 3 + 2 + 1 + 2 = 8</b>, la somme des mesures : quatre flèches bout à bout. Divisée par le nombre de mesures : 8 / 4 = <b>2</b>, le niveau moyen autour duquel le signal oscille.',
      show: ['walk'], chart: { walk: [from(A), ...path([[0, 0], [3, 0], [5, 0], [6, 0], [8, 0]]), say(1.5, 0.45, '3', 'blue'), say(4, 0.45, '2', 'blue'), say(5.5, 0.45, '1', 'blue'), say(7, 0.45, '2', 'blue'), ...land([8, 0], 'X[0] = 8', [8.2, -1], 'end')] },
      metrics: { 'Fréquence k': '0', 'Somme X[k]': '8', 'Ce qu\'on lit': 'moyenne 8 / 4 = 2' } },
    { name: 'k = 1 : un tour sur les 4 mesures', text: 'On multiplie par 1, −i, −1, i : <b>X[1] = 3 × 1 + 2 × (−i) + 1 × (−1) + 2 × i</b> = 3 − 2i − 1 + 2i = <b>2</b>. Sur le plan, chaque produit est une flèche posée au bout de la précédente : 3 à droite, 2 en bas, 1 à gauche, 2 en haut. On n\'arrive pas à 0 : le signal contient cette onde.',
      show: ['walk'], chart: { walk: [from(A), ...path(WALK1), say(0.9, 0.45, '3 × 1', 'blue'), say(3.3, -1.1, '2 × (−i)', 'blue', 'start'), say(2.5, -2.75, '1 × (−1)', 'blue'), say(1.8, -1.1, '2 × i', 'blue', 'end'), ...land([2, 0], 'X[1] = 2', [2.15, 0.6])] },
      metrics: { 'Fréquence k': '1', 'Somme X[k]': '2', 'Ce qu\'on lit': '–' } },
    { name: 'Lire l\'amplitude', text: 'La longueur de X[1] vaut 2. Pour retrouver la hauteur de l\'onde (son <i>amplitude</i>), le dépôt divise par N / 2 = 2 : 2 / 2 = <b>1</b>. Le signal est donc 2 + 1 × une onde qui fait un tour sur les 4 mesures. Vérifie : cette onde vaut 1, 0, −1, 0, et 2 + cela donne bien 3, 2, 1, 2.',
      show: ['sig'], chart: { sig: [{ fn: wave(1), color: 'green' }, { seg: [[-0.4, 2], [4.2, 2]], dash: true, color: 'green' }, say(4.15, 1.7, 'moyenne 2', 'green', 'end'), ...stems(A, 'blue'), { seg: [[0.3, 2], [0.3, 2.9]], color: 'green' }, say(0.45, 3.35, 'amplitude 1', 'green', 'start')] },
      metrics: { 'Ce qu\'on lit': ['amplitude 2 / 2 = 1', 'good'] } },
    { name: 'k = 2 : rien', text: 'Fréquence 2 : le point fait un demi-tour par mesure, les multiplicateurs valent 1, −1, 1, −1. <b>X[2] = 3 − 2 + 1 − 2 = 0</b>. Les flèches (dessinées l\'une sous l\'autre pour les voir) ramènent au point de départ : le signal ne contient aucune onde à cette fréquence.',
      show: ['walk'], chart: { walk: [say(8.9, -1.5, 'x = [3, 2, 1, 2]', 'blue', 'end'), ...[[0, 3, '3 × 1'], [3, 1, '2 × (−1)'], [1, 2, '1 × 1'], [2, 0, '2 × (−1)']].flatMap(([a, b, label], n) => [{ arrow: [[a, 2 - n * 0.5], [b, 2 - n * 0.5]], color: 'blue' }, say(3.4, 1.9 - n * 0.5, label, 'blue', 'start')]), ...land([0, 0], 'X[2] = 0', [0.3, -1.5])] },
      metrics: { 'Fréquence k': '2', 'Somme X[k]': '0', 'Ce qu\'on lit': 'amplitude 0' } },
    { name: 'Le spectre', text: 'On range les longueurs des X[k] côte à côte : c\'est le <b>spectre</b>. Ici 8, 2, 0, 2. Le calcul pour k = 3 redonne 2 : pour un signal de nombres réels, la seconde moitié est le miroir de la première et n\'apprend rien. Tout se lit dans k = 0, 1 et 2.',
      show: ['spec'], chart: { spec: [...BARS('2 : miroir de k = 1', 'grey'), say(1.45, 6, 'niveau moyen', 'green', 'start'), say(2.45, 1.2, 'l\'onde', 'green', 'start')] },
      metrics: { 'Fréquence k': '0, 1, 2, 3', 'Somme X[k]': '8, 2, 0, 2', 'Ce qu\'on lit': '–' } },
    { name: 'La même onde, plus tard', text: 'Décale l\'onde d\'une mesure : <b>x = [2, 3, 2, 1]</b>. Même niveau moyen, même hauteur, elle commence juste un quart de tour plus tard. Le spectre 8, 2, 0, 2 ne devrait pas changer. Alors où se range ce décalage ?',
      show: ['sig'], chart: { sig: [{ fn: wave(1), color: 'grey', dash: true }, ...stems(A, 'grey', false), { fn: wave(1, Math.PI / 2), color: 'green' }, ...stems(B, 'blue')] },
      metrics: { 'Fréquence k': '1', 'Somme X[k]': '?', 'Ce qu\'on lit': '–' } },
    { name: 'La phase : où l\'onde commence', text: '<b>X[1] = 2 × 1 + 3 × (−i) + 2 × (−1) + 1 × i = −2i</b>. Même longueur 2, donc même amplitude 1 ; mais la flèche d\'arrivée pointe vers le bas au lieu de la droite. Cet angle, −90°, est la <i>phase</i> : la longueur dit combien il y a de cette onde, l\'angle dit où elle commence.',
      show: ['walk'], chart: { walk: [from(B), ...path([[0, 0], [2, 0], [2, -3], [0, -3], [0, -2]]), say(1, 0.45, '2 × 1', 'blue'), say(2.3, -1.2, '3 × (−i)', 'blue', 'start'), say(1, -3.45, '2 × (−1)', 'blue'), say(-0.25, -2.75, '1 × i', 'blue', 'end'), ...land([0, -2], '−2i', [0.3, -1.85]), { dot: [2, 0], color: 'grey', r: 4 }, say(2.3, 0.5, 'avant : 2', 'grey', 'start')] },
      metrics: { 'Somme X[k]': '−2i', 'Ce qu\'on lit': 'longueur 2, angle −90°' } },
  ],
}
}
