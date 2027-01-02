// The scene of the lesson: Hogwild! inference, several copies of one model writing into one shared KV cache.
// From the repo's lesson (read, not run): 35 tokens per second for a 70B model; the wall-time model
// T × ((1 − p) + p / N) + c × N (the repo's code and its worked example count c once per worker); its example
// T = 10 000, p = 0,7, c = 200, N = 4 → 3 000 + 1 750 + 800 = 5 550 steps, gain 1,80; and the two cases of its exercise 3:
// 50 000 tokens, p = 0,8, c = 500, N = 4 → 22 000, gain 2,27; 1 000 tokens, p = 0,3, c = 200, N = 4 → 1 575, gain 0,63.
// Computed here from that formula: 10 000 ÷ 35 = 286 s; the gain for N = 1 … 16 (best at N = 6: 5 367 steps, 1,86; N = 16: 6 638, 1,51).
// Invented here: the problem the workers solve (n² + n is always even, two cases) and every line they write; the RoPE
// angles (15° per position, a key at position 2 and a query at position 5, the block moved 4 positions further).
// The workers are servers, a KV cache is a list between brackets that gains one line per write, a rotation is two arrows
// on a chart, a cost is a bar, the gain a curve.
// Grey = work done in a row, blue = the line being written or the shared-out work, red = lost (duplicate, coordination), green = won.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const steps = (T, p, c, N) => T * ((1 - p) + p / N) + c * N
const gain = (N) => 10000 / steps(10000, 0.7, 200, N)
const ASK = 'Prouve : n² + n est toujours pair'
const list = (...lines) => ({ cache: [0, 1, 2, 3, 4].map((n) => [lines[n] || '']) })
// a vector of length 1 at an angle in degrees, from the origin
const turn = (deg, color, label) => ({ arrow: [[0, 0], [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)]], color, label })
const ONE = { seg: [[0, 1], [17, 1]], dash: true, color: 'grey' }
window.SCENE = {
  nodes: {
    cache: { at: G(0, 0), kind: 'matrix', cw: 300, rows: [[''], [''], [''], [''], ['']], label: 'KV cache partagé' },
    own1: { at: G(-2.3, 0), kind: 'matrix', cw: 170, rows: [['n² + n pair ?'], ['W1 · cas n pair']], label: 'cache de W1' },
    own2: { at: G(2.3, 0), kind: 'matrix', cw: 170, rows: [['n² + n pair ?'], ['W2 · cas n pair']], label: 'cache de W2' },
    w1: { at: G(-2.8, 4), kind: 'server', color: 'blue', label: 'W1' },
    w2: { at: G(2.8, 4), kind: 'server', color: 'blue', label: 'W2' },
    rope: { at: G(0, 3), kind: 'chart', w: 8, h: 4.4, x: [-1.5, 1.5], y: [-0.3, 1.35], label: 'RoPE : 15° par position' },
    cost: { at: G(0, 3), kind: 'chart', w: 8.6, h: 5.4, x: [0, 4.6], y: [0, 11800], axes: { y: 'pas de decode' } },
    curve: { at: G(0, 3), kind: 'chart', w: 8.6, h: 5.4, x: [0, 17], y: [0, 2.3], ticks: { x: [1, 4, 6, 8, 12, 16], y: [1] }, axes: { x: 'workers N', y: 'gain' } },
    tasks: { at: G(0, 3), kind: 'chart', w: 8.6, h: 5.4, x: [0.3, 3.7], y: [0, 2.9], ticks: { y: [1, 2] }, axes: { y: 'gain à 4 workers' } },
  },
  links: [['w1', 'cache', 'both'], ['w2', 'cache', 'both'], ['w1', 'own1', 'both'], ['w2', 'own2', 'both']],
  metrics: ['Workers', 'Pas de decode', 'Gain'],
  legend: { 'en série': '#9a9a9a', 'ligne écrite, travail partagé': '#1d5fbf', 'perdu': '#c4242a', 'gagné': '#2e7d32' },
  steps: [
    { name: 'Un raisonnement long, un token à la fois', text: 'Un modèle qui raisonne écrit de longues chaînes : ici 10 000 tokens, un par passe (un <i>pas de decode</i>). À 35 tokens par seconde (chiffre du dépôt pour un gros modèle), 10 000 ÷ 35 = <b>286 s</b>, près de 5 minutes. Le worker W1 traite tout seul un problème inventé : il écrit le cas pair, puis le cas impair, puis la conclusion. Chaque token attend le précédent.',
      show: ['cache', 'w1'], rows: list(ASK, 'W1 · n pair : pair + pair = pair', 'W1 · n impair : impair + impair = pair', 'W1 · donc toujours pair'), cells: { cache: { '3,0': 'on' } }, flow: [['w1', 'cache']],
      metrics: { Workers: '1', 'Pas de decode': '10 000', Gain: '1' } },
    { name: 'Deux copies qui ne se voient pas', text: 'On lance deux copies du même modèle. Rappel : le <i>KV cache</i> garde ce qui a été calculé sur les tokens déjà lus. Si chaque copie a le sien, aucune ne voit ce que l\'autre écrit, et les deux attaquent le même cas : un <b>doublon</b>. Les montages habituels ajoutent une mécanique pour l\'éviter : un vote entre les copies, ou un chef qui distribue les sous-tâches.',
      show: ['own1', 'own2', 'w1', 'w2'], cells: { own1: { '1,0': 'on' }, own2: { '1,0': 'hot' } }, badge: { own2: 'doublon' }, flow: [['w1', 'own1'], ['w2', 'own2']],
      metrics: { Workers: '2', 'Pas de decode': '–', Gain: ['aucun', 'bad'] } },
    { name: 'Hogwild! : un seul cache pour tous', text: '<i>Hogwild! Inference</i> garde les deux copies mais <b>un seul KV cache</b>. Tout token écrit par un worker se range à la suite dans la même liste, dans l\'ordre d\'arrivée, et l\'autre worker le lit à son pas suivant, comme s\'il l\'avait écrit lui-même. Ici W1 annonce ce qu\'il prend.',
      show: ['cache', 'w1', 'w2'], rows: list(ASK, 'W1 · je prends le cas n pair'), cells: { cache: { '1,0': 'on' } }, flow: [['w1', 'cache']],
      metrics: { 'Pas de decode': '–', Gain: '–' } },
    { name: 'Le partage du travail vient tout seul', text: 'W2 lit la ligne de W1 et change de route : il prend le cas impair. Personne ne le lui a ordonné. Le prompt dit seulement : « vous êtes plusieurs copies, vous voyez la mémoire commune, évitez le travail en double ». Aucun réentraînement : cela marche avec les modèles qui raisonnent pas à pas (QwQ, DeepSeek-R1), pas avec les autres. Les deux cas avancent en même temps.',
      show: ['cache', 'w1', 'w2'], rows: list(ASK, 'W1 · je prends le cas n pair', 'W2 · vu : je prends n impair', 'W1 · pair + pair = pair', 'W2 · impair + impair = pair'), cells: { cache: { '2,0': 'ok', '3,0': 'on', '4,0': 'on' } }, badge: { w2: 'lit W1, pivote' }, flow: [['cache', 'w2']],
      metrics: { Gain: '?' } },
    { name: 'Pourquoi le cache n\'est pas recalculé', text: 'Chaque worker range les blocs du cache dans son propre ordre : un même bloc n\'a pas la même position pour W1 et pour W2. Rappel : <i>RoPE</i> fait tourner query et key d\'un angle par position, et le score ne dépend que de l\'écart. Exemple inventé, 15° par position. Pour W1 : key en position 2 (30°), query en 5 (75°), écart <b>45°</b>. Pour W2, tout est 4 positions plus loin : 90° et 135°, écart <b>45°</b>. Même score : les keys du cache ne sont pas touchées, on règle l\'angle de la query.',
      show: ['rope'], chart: { rope: [turn(30, 'grey'), turn(75, 'grey'), turn(90, 'blue'), turn(135, 'blue'), say(0.95, 0.56, 'key, pos. 2', 'grey', 'start'), say(0.34, 1.02, 'query, pos. 5', 'grey', 'start'), say(-0.08, 1.2, 'key, pos. 6', 'blue', 'end'), say(-0.8, 0.8, 'query, pos. 9', 'blue', 'end'),
        say(1.1, 0.12, 'vue de W1 : écart 45°', 'grey'), say(-1.0, 0.12, 'vue de W2 : écart 45°', 'blue')] },
      metrics: { 'Pas de decode': '–', Gain: '–' } },
    { name: 'Le compte, à 4 workers', text: 'Temps = T × ((1 − p) + p ÷ N) + c × N. T : les pas d\'un worker seul, 10 000. p : la part du travail qu\'on peut se partager, 0,7. N : 4 workers. c : les pas que chaque worker dépense à lire les autres et à dire ce qu\'il prend, 200. En série : 10 000 × 0,3 = 3 000. Partagé : 7 000 ÷ 4 = 1 750. Coordination : 200 × 4 = 800. Total <b>5 550</b> pas, gain 10 000 ÷ 5 550 = <b>1,8</b>. Quatre workers, pas quatre fois plus vite.',
      show: ['cost'], chart: { cost: [{ bar: [0.9, 10000], width: 0.9, color: 'grey', label: 'seul : 10 000' }, { bar: [2.4, 5550], width: 0.9, color: 'red', label: 'à 4 : 5 550' }, { bar: [2.4, 4750], width: 0.9, color: 'blue' }, { bar: [2.4, 3000], width: 0.9, color: 'grey' },
        say(2.95, 1500, 'en série : 3 000', 'grey', 'start'), say(2.95, 3875, 'partagé : 1 750', 'blue', 'start'), say(2.95, 5150, 'coordination : 800', 'red', 'start')] },
      metrics: { Workers: '4', 'Pas de decode': '5 550', Gain: ['1,8', 'good'] } },
    { name: 'Plus de workers ne suffit pas', text: 'Même problème, N qui varie. Chaque worker ajouté réduit la part partagée (7 000 ÷ N) mais ajoute 200 pas de coordination. À 6 workers : 3 000 + 1 167 + 1 200 = 5 367 pas, gain <b>1,86</b>, le meilleur. À 16 : 3 000 + 438 + 3 200 = 6 638, gain 1,51 : la coordination a mangé le gain. Et même gratuite, la part en série borne tout : 1 ÷ 0,3 = 3,3 au mieux.',
      show: ['curve'], chart: { curve: [ONE, say(16.8, 0.86, 'un worker seul', 'grey', 'end'), { curve: Array.from({ length: 16 }, (_, i) => [i + 1, gain(i + 1)]), color: 'ink' },
        { dot: [4, gain(4)], color: 'blue' }, say(4.3, 1.5, 'N = 4 : 1,80', 'blue', 'start'), { dot: [6, gain(6)], color: 'green' }, say(6.3, 2.08, 'N = 6 : 1,86', 'green', 'start'), { dot: [16, gain(16)], color: 'red' }, say(16.8, 1.85, 'N = 16 : 1,51', 'red', 'end')] },
      metrics: { Workers: '6', 'Pas de decode': '5 367', Gain: ['1,86', 'good'] } },
    { name: 'Court : on perd. Long : on gagne', text: 'Toujours 4 workers. Une réponse de chat de 1 000 tokens, peu partageable (p = 0,3, c = 200) : 1 000 × 0,775 + 800 = 1 575 pas, gain <b>0,63</b>, plus lent que seul. Un raisonnement de 50 000 tokens (p = 0,8, c = 500) : 50 000 × 0,4 + 2 000 = 22 000, gain <b>2,27</b>. La coordination est un coût fixe : elle ne s\'amortit que sur du long. Et il faut un seul serveur : entre machines, le cache partagé serait trop lent.',
      show: ['tasks'], chart: { tasks: [{ seg: [[0.3, 1], [3.7, 1]], dash: true, color: 'grey' }, say(0.34, 1.14, 'seul', 'grey', 'start'),
        { bar: [1, 0.635], color: 'red', label: '0,63' }, { bar: [2, 1.802], color: 'blue', label: '1,80' }, { bar: [3, 2.273], color: 'green', label: '2,27' },
        say(1, -0.2, '1 000 tokens', 'red'), say(2, -0.2, '10 000', 'ink'), say(3, -0.2, '50 000 tokens', 'green')] },
      metrics: { Workers: '4', 'Pas de decode': '1 575 · 22 000', Gain: '0,63 · 2,27' } },
  ],
}
}
