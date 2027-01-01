// The scene of the lesson: one frame of sound turned into three tokens by residual vector quantization (RVQ), then decoded.
// Invented example, recomputed by program: the encoder's vector for the frame is z = (2.6, 1.3) (2 numbers so it can be drawn).
// Three codebooks of 4 codes each, code i of a codebook of size s: 0 = (s, s), 1 = (−s, s), 2 = (−s, −s), 3 = (s, −s), with s = 2, 1, 0.5.
// Stage 0: distances from z 0.92, 4.65, 5.66, 3.35 → code 0 (2, 2), rest (0.6, −0.7), length 0.92.
// Stage 1: code 3 (1, −1), rest (−0.4, 0.3), length 0.5. Stage 2: code 1 (−0.5, 0.5), rest (0.1, −0.2), length 0.22.
// Decoder: (2, 2) + (1, −1) + (−0.5, 0.5) = (2.5, 1.5). 12 stored vectors reach 4³ = 64 points.
// From the repo: codebooks of 1024 codes (10 bits), 8 codebooks = 1024⁸ ≈ 10²⁴; EnCodec 75 frames/s, 8 codebooks at 6 kbps (75 × 8 × 10 = 6000 bits/s);
// Mimi 12.5 frames/s × 8 codebooks × 10 s = 1000 tokens; Mimi's codebook 0 distilled from WavLM (semantic), 1 to 7 acoustic.
// The waveform of step 1 and the code numbers of the last grid are invented.
// Blue is the sound to code (the waveform, z, the content), green the codes chosen and sent, red the rest not yet coded, grey the codes not chosen.
// P(x, y): a place on screen, in grid units. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const K = Math.cos(Math.PI / 6) * 2
const P = (sx, sy) => [sy + sx / K, sy - sx / K]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const codes = (s) => [[s, s], [-s, s], [-s, -s], [s, -s]]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the 4 codes of a codebook, the chosen one in green
const book = (s, pick) => codes(s).flatMap((q, i) => [{ dot: q, color: i === pick ? 'green' : 'grey', r: i === pick ? 8 : 6 }, say(q[0] + (q[0] < 0 ? -0.1 : 0.1) * s, q[1] + 0.12 * s, `code ${i}`, i === pick ? 'green' : 'grey', q[0] < 0 ? 'end' : 'start')])
const plane = (s, label) => ({ at: P(0, 0), kind: 'chart', w: 6.8, h: 6.8, x: [-1.7 * s, 1.7 * s], y: [-1.7 * s, 1.7 * s], ticks: { x: [-s, s], y: [-s, s] }, label })
const table = (tokens, rests) => ({ toks: [['codebook', 'n° 0', 'n° 1', 'n° 2'], ['token', ...[0, 1, 2].map((n) => tokens[n] ?? '')], ['reste', ...[0, 1, 2].map((n) => rests[n] ?? '')]] })
const sound = (t) => 0.62 * Math.sin(t / 5.9) * Math.sin(t / 51) + 0.3 * Math.sin(t / 1.7 + 1) + 1.3
const GRID = [['', 't1', 't2', 't3', 't4'], ['cb 0', 812, 812, 95, 640], ['cb 1', 37, 501, 222, 9], ['cb 2', 660, 18, 903, 471], ['cb 3', 254, 730, 66, 318], ['cb 4', 91, 407, 588, 12], ['cb 5', 975, 233, 140, 706], ['cb 6', 428, 61, 859, 350], ['cb 7', 703, 944, 27, 181]]
window.SCENE = {
  nodes: {
    toks: { at: P(0, -7.9), kind: 'matrix', cw: 74, rows: table([], []).toks, label: 'la frame en tokens' },
    wave: { at: P(0, -1.6), kind: 'chart', w: 9, h: 4.2, x: [0, 320], y: [0, 2.9], ticks: { x: [80, 160, 240, 320] }, axes: { x: 'temps (ms)' }, label: 'le son, coupé en frames' },
    p0: plane(2, 'codebook 0'),
    p1: plane(1, 'codebook 1 : zoom × 2'),
    p2: plane(0.5, 'codebook 2 : zoom × 4'),
    dec: { at: P(0, 0), kind: 'chart', w: 6.8, h: 6.8, x: [-0.4, 4.2], y: [-0.4, 4.2], ticks: { x: [1, 2, 3], y: [1, 2, 3] }, label: 'la somme des trois codes' },
    count: { at: P(0, -1), kind: 'chart', w: 8, h: 5.6, x: [0.2, 2.8], y: [-2000, 7400], label: 'tokens à prédire pour 10 s' },
    grid: { at: P(0, -0.6), kind: 'matrix', cw: 62, rows: GRID, label: 'Mimi : 8 tokens par frame' },
  },
  metrics: ['Codebooks', 'Tokens de la frame', 'Erreur'],
  steps: [
    { name: 'Un LLM veut des numéros', text: "Un LLM prédit des <i>tokens</i> : des numéros pris dans une liste finie. Un son, lui, est une courbe continue. Un <i>neural audio codec</i> (codec audio appris) fait le pont : son encodeur, un réseau de neurones, résume chaque tranche de son (<i>frame</i>) en un vecteur, une liste de nombres. Exemple inventé pour toute la leçon : une frame de 80 ms devient <b>z = (2,6 ; 1,3)</b>. Un vrai encodeur sort des centaines de nombres ; ici deux, pour pouvoir les dessiner.",
      show: ['wave'], chart: { wave: [{ area: [[160, 0], [160, 2.45], [240, 2.45], [240, 0]], color: 'blue' }, ...[80, 160, 240].map((t) => ({ seg: [[t, 0], [t, 2.45]], dash: true, color: 'grey' })), { curve: Array.from({ length: 321 }, (_, t) => [t, sound(t)]), color: 'blue' }, say(200, 2.62, 'z = (2,6 ; 1,3)', 'blue'), say(6, 2.62, '1 frame = 80 ms', 'ink', 'start')] },
      metrics: { Codebooks: '–', 'Tokens de la frame': '–', Erreur: '–' } },
    { name: 'Un codebook : le code le plus proche', text: "z n'est pas encore un token : ses nombres sont à virgule. On garde une petite liste de vecteurs numérotés, le <i>codebook</i> : ici 4 codes. On cherche celui qui est le plus proche de z : le code 0, (2 ; 2), à 0,92 de distance (le suivant est à 3,35). Le token de la frame est ce numéro : <b>0</b>.",
      show: ['toks', 'p0'], rows: table([0], []), cells: { toks: { '1,1': 'ok' } },
      chart: { p0: [...book(2, 0), { seg: [[2, 2], [2.6, 1.3]], dash: true, color: 'grey' }, { dot: [2.6, 1.3], color: 'blue' }, say(2.6, 0.75, 'z', 'blue')] },
      metrics: { Codebooks: '1', 'Tokens de la frame': '[0]' } },
    { name: 'Ce qui reste', text: "Le décodeur a le même codebook : il lira 0 et rendra (2 ; 2), pas z. L'écart est le <b>reste</b> (<i>residual</i>) : z − code = (2,6 − 2 ; 1,3 − 2) = <b>(0,6 ; −0,7)</b>, une flèche de longueur 0,92. Pour le réduire avec un seul codebook, il faudrait des millions de codes à stocker et à comparer.",
      show: ['toks', 'p0'], rows: table([0], ['0,92']), cells: { toks: { '2,1': 'hot' } },
      chart: { p0: [...book(2, 0), { arrow: [[2, 2], [2.6, 1.3]], color: 'red' }, { dot: [2.6, 1.3], color: 'blue' }, say(2.6, 0.75, 'z', 'blue'), say(0.5, 1.1, 'reste (0,6 ; −0,7)', 'red')] },
      metrics: { Erreur: ['0,92', 'bad'] } },
    { name: 'Quantifier le reste', text: "L'idée du <i>Residual Vector Quantization</i> (RVQ) : un deuxième codebook, aux codes deux fois plus petits, code le reste au lieu de z. L'image zoome deux fois. Le code le plus proche de (0,6 ; −0,7) est le code 3, (1 ; −1). Nouveau reste : (0,6 − 1 ; −0,7 + 1) = <b>(−0,4 ; 0,3)</b>, de longueur 0,5.",
      show: ['toks', 'p1'], rows: table([0, 3], ['0,92', '0,5']), cells: { toks: { '1,2': 'ok', '2,2': 'hot' } },
      chart: { p1: [...book(1, 3), { arrow: [[1, -1], [0.6, -0.7]], color: 'red' }, { dot: [0.6, -0.7], color: 'red', r: 5 }, say(0.95, -0.5, 'reste (0,6 ; −0,7)', 'red'), say(0.8, -1.42, 'nouveau reste : 0,5', 'red')] },
      metrics: { Codebooks: '2', 'Tokens de la frame': '[0, 3]', Erreur: '0,5' } },
    { name: 'Un troisième étage', text: "Même geste sur ce nouveau reste, avec un troisième codebook encore deux fois plus fin : le code 1, (−0,5 ; 0,5), est le plus proche. Il reste (0,1 ; −0,2), de longueur <b>0,22</b>. La frame est devenue trois tokens : <b>[0, 3, 1]</b>. Un token choisit parmi 4 codes, donc 2 bits : 6 bits pour la frame.",
      show: ['toks', 'p2'], rows: table([0, 3, 1], ['0,92', '0,5', '0,22']), cells: { toks: { '1,3': 'ok', '2,3': 'hot' } },
      chart: { p2: [...book(0.5, 1), { arrow: [[-0.5, 0.5], [-0.4, 0.3]], color: 'red' }, { dot: [-0.4, 0.3], color: 'red', r: 5 }, say(-0.34, 0.22, 'reste (−0,4 ; 0,3)', 'red', 'start'), say(-0.42, 0.63, 'nouveau reste : 0,22', 'red', 'start')] },
      metrics: { Codebooks: '3', 'Tokens de la frame': '[0, 3, 1]', Erreur: '0,22' } },
    { name: 'Le décodeur additionne', text: "Le décodeur lit [0, 3, 1], sort un code de chaque codebook et les <b>additionne</b> : (2 ; 2) + (1 ; −1) + (−0,5 ; 0,5) = <b>(2,5 ; 1,5)</b>, à 0,22 de z. Son réseau en refait ensuite du son. Avec 3 × 4 = 12 vecteurs stockés, on atteint 4 × 4 × 4 = 64 points. Les vrais codecs : 8 codebooks de 1024 codes, soit 8192 vecteurs stockés pour 1024⁸ ≈ 10²⁴ combinaisons.",
      show: ['toks', 'dec'], rows: table([0, 3, 1], ['0,92', '0,5', '0,22']), cells: { toks: { '1,*': 'ok' } },
      chart: { dec: [{ arrow: [[0, 0], [2, 2]], color: 'green' }, { arrow: [[2, 2], [3, 1]], color: 'green' }, { arrow: [[3, 1], [2.5, 1.5]], color: 'green' }, say(0.85, 1.25, '(2 ; 2)', 'green', 'end'), say(2.6, 2.05, '+ (1 ; −1)', 'green', 'start'), say(3.1, 0.66, 'puis + (−0,5 ; 0,5)', 'green'), { dot: [2.5, 1.5], color: 'green', r: 5 }, { dot: [2.6, 1.3], color: 'blue', r: 5 }, say(2.47, 1.2, 'z', 'blue', 'end'), say(2.8, 1.62, 'somme (2,5 ; 1,5)', 'green', 'start')] },
      metrics: { Erreur: ['0,22', 'good'] } },
    { name: 'Compter les tokens', text: "Le LLM doit prédire tous ces tokens. Par seconde, il y en a <i>frame rate</i> (frames par seconde) × nombre de codebooks. EnCodec : 75 × 8 = 600 par seconde, 6000 pour 10 s. Mimi : 12,5 × 8 = 100, donc <b>1000</b> pour 10 s, six fois moins à prédire. Le débit suit la même règle : un code parmi 1024 vaut 10 bits, et 75 × 8 × 10 = 6000 bits par seconde, les 6 kbps d'EnCodec.",
      show: ['count'], chart: { count: [{ bar: [1, 6000], width: 0.7, color: 'grey', label: '6000' }, { bar: [2, 1000], width: 0.7, color: 'green', label: '1000' }, say(1, -650, 'EnCodec', 'ink'), say(1, -1550, '75 × 8 × 10', 'grey'), say(2, -650, 'Mimi', 'ink'), say(2, -1550, '12,5 × 8 × 10', 'grey')] },
      metrics: { Codebooks: '8', 'Tokens de la frame': '8', Erreur: '–' } },
    { name: 'Le codebook 0 porte les mots', text: "Les étages ne se valent pas. Dans Mimi, le codebook 0 est entraîné en plus à prédire les sorties de WavLM, un modèle qui a appris le contenu de la parole : ses tokens sont <b>sémantiques</b> (ce qui est dit). Les codebooks 1 à 7 sont <b>acoustiques</b> : timbre, voix, bruit. Un LLM génère d'abord la ligne 0 à partir du texte, puis les autres à partir d'elle et d'un extrait de voix. Brouille la ligne 0 : on ne comprend plus rien. Brouille la ligne 7 : on l'entend à peine.",
      show: ['grid'], cells: { grid: { '1,*': 'on' } },
      metrics: { 'Tokens de la frame': '1 sémantique + 7' } },
  ],
}
}
