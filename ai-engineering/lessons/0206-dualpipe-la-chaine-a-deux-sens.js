// The scene of the lesson: a chain of 4 GPUs fed from one end, then from both ends (DualPipe, DeepSeek-V3), and the network exchanges hidden in the compute.
// From the repo's lesson: the pipeline bubble; micro-batches injected from both ends, each GPU holding two slices of layers (two copies of the weights);
//   a chunk cut in attention, all-to-all dispatch, MLP of the experts, all-to-all combine; one hour of exchanges for one hour of compute;
//   the forward of one direction paired with the backward of the other; DualPipeV (Sea AI Lab, 2025), one copy and a slightly larger bubble;
//   DeepSeek-V3: 2 048 GPUs, about 2.8 million GPU-hours, a bubble of 12 to 15 % with the older schedule, more than 95 % of use announced.
// Invented here: the toy model (4 GPUs, 4 micro-batches, one chunk per GPU per slot, forward and backward of the same length, forwards first)
//   and the two grids, which come from a small scheduler written for this lesson, not from DeepSeek's schedule (theirs overlaps two chunks in one window).
// Computed here with that scheduler: one way, 2M + 2(P − 1) slots = 14, 6 idle per GPU, 24 of 56 = 43 %; two ways, 2M + P − 2 = 10, 2 idle per GPU,
//   8 of 40 = 20 %; checked for P = 2 to 16: 2(P − 1) against P − 2 idle slots per GPU; P = 8, M = 16: 14 of 46 = 30 % against 6 of 38 = 16 %;
//   2 chunks of 4 slots one after the other = 8 slots, 4 chunks interleaved = 8 slots of GPU; 2.8 million × 12 % = 336 000, × 15 % = 420 000.
// The picture: the GPUs as servers, a schedule as a grid (one row per GPU, one column per slot), the rule as two curves, the hours lost as bars.
// Blue = forward, green = backward, red = a GPU that waits.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const gpu = (n) => ({ at: px(-180 + 120 * n, 120), kind: 'server', size: 0.85, label: `GPU ${n}` })
const TINT = { F: 'on', B: 'ok', '.': 'hot' }
// a schedule written « 1F 2F . 1B »: the micro-batch and F or B, a dot for a GPU that waits
const rows = (lines) => lines.map((line, r) => [`G${r}`, ...line.split(' ').map((c) => (c === '.' ? '·' : c[0]))])
const tints = (lines) => Object.fromEntries(lines.flatMap((line, r) => line.split(' ').map((c, i) => [`${r},${i + 1}`, TINT[c[c.length - 1]]])))
const ONE = ['1F 2F 3F 4F . . . . . . 1B 2B 3B 4B', '. 1F 2F 3F 4F . . . . 1B 2B 3B 4B .', '. . 1F 2F 3F 4F . . 1B 2B 3B 4B . .', '. . . 1F 2F 3F 4F 1B 2B 3B 4B . . .']
const TWO = ['1F 2F . 3F 3B 4F 4B 1B . 2B', '. 1F 3F 2F 4F 3B 1B 4B 2B .', '. 3F 1F 4F 2F 1B 3B 2B 4B .', '3F 4F . 1F 1B 2F 2B 3B . 4B']
const BEFORE = [['GPU', 'A1', '·', 'M1', '·', 'A2', '·', 'M2', '·'], ['réseau', '', '→1', '', '←1', '', '→2', '', '←2']]
const AFTER = [['GPU', 'A1', 'A2', 'M1', 'M2', 'A3', 'A4', 'M3', 'M4'], ['réseau', '', '→1', '→2', '←1', '←2', '→3', '→4', '←3']]
const PLOT = { at: px(0, 290), kind: 'chart', w: 8, h: 5 }
const GPUS = ['g0', 'g1', 'g2', 'g3']
window.SCENE = {
  nodes: {
    g0: gpu(0), g1: gpu(1), g2: gpu(2), g3: gpu(3),
    one: { at: px(0, 220), kind: 'matrix', cw: 23, rows: rows(ONE) },
    two: { at: px(0, 220), kind: 'matrix', cw: 30, rows: rows(TWO) },
    line: { at: px(0, 190), kind: 'matrix', cw: 40, rows: BEFORE },
    rule: { ...PLOT, x: [0, 17], y: [0, 56], ticks: { x: [4, 8, 12, 16], y: [10, 30, 50] }, axes: { x: 'GPU dans la chaîne', y: '% au repos' } },
    bill: { ...PLOT, x: [0.3, 2.7], y: [-90, 640], ticks: { y: [200, 400] }, axes: { y: 'milliers d\'heures-GPU' } },
  },
  links: [['g0', 'g1', true], ['g1', 'g2', true], ['g2', 'g3', true]],
  metrics: ['Créneaux', 'GPU au repos', 'Copies des poids'],
  legend: { forward: '#1d5fbf', backward: '#2e7d32', 'GPU au repos': '#c4242a' },
  steps: [
    { name: 'La chaîne de GPU', text: 'Rappel : en <i>pipeline parallelism</i>, les couches du modèle sont coupées en tranches, une par GPU, à la chaîne. Un <i>micro-batch</i> (un petit paquet d\'exemples) descend la chaîne, c\'est le <i>forward</i> ; puis le gradient la remonte, c\'est le <i>backward</i>. Un <i>chunk</i> est le passage d\'un micro-batch dans la tranche d\'un GPU. Exemple inventé : 4 GPU, 4 micro-batches, un chunk par créneau de temps, forward et backward de même durée.',
      show: GPUS, badge: { g0: 'tranche 1', g1: 'tranche 2', g2: 'tranche 3', g3: 'tranche 4' }, flow: [{ path: GPUS, kind: 'forward' }],
      metrics: { 'Créneaux': '–', 'GPU au repos': '–', 'Copies des poids': '1' } },
    { name: 'La bulle', text: 'Une ligne par GPU, une colonne par créneau ; le chiffre est le numéro du micro-batch. Le GPU 3 attend 3 créneaux que le premier micro-batch lui arrive, et le GPU 0 attend à la fin que les gradients remontent. Ces cases rouges sont la <i>bulle</i>. Tout dure 2 × 4 + 2 × 3 = 14 créneaux et chaque GPU en travaille 8 : 6 au repos chacun, soit 24 cases sur 56, <b>43 %</b>.',
      show: ['one'], cells: { one: tints(ONE) },
      metrics: { 'Créneaux': '14', 'GPU au repos': ['43 %', 'bad'] } },
    { name: 'Entrer par les deux bouts', text: 'L\'idée de <b>DualPipe</b> (DeepSeek-V3) : la moitié des micro-batches entre par le GPU 0, l\'autre moitié par le GPU 3, et les deux flux se croisent. Pour ça chaque GPU tient deux tranches : le GPU 0 la première pour un flux et la dernière pour l\'autre. C\'est le « dual » : <b>deux copies</b> des poids en tout. Plus aucun GPU n\'est loin d\'une entrée.',
      show: GPUS, badge: { g0: '1 et 4', g1: '2 et 3', g2: '3 et 2', g3: '4 et 1' }, flow: [{ path: GPUS, kind: 'forward' }, { path: [...GPUS].reverse(), kind: 'forward' }],
      metrics: { 'Créneaux': '–', 'GPU au repos': '–', 'Copies des poids': '2' } },
    { name: 'La grille à deux sens', text: 'Les micro-batches 1 et 2 entrent par le GPU 0, les 3 et 4 par le GPU 3. Dès le premier créneau les deux bouts travaillent, et au milieu les flux se croisent : quand un GPU attendrait l\'un, il sert l\'autre. Tout tient en 2 × 4 + 4 − 2 = 10 créneaux au lieu de 14, et chaque GPU n\'en perd plus que 2 : 8 cases sur 40, <b>20 %</b>.',
      show: ['two'], cells: { two: tints(TWO) },
      metrics: { 'Créneaux': '10', 'GPU au repos': ['20 %', 'good'] } },
    { name: 'La règle, en plus grand', text: 'Dans ce modèle simplifié, avec P GPU : à un sens, chaque GPU perd 2 × (P − 1) créneaux ; à deux sens, P − 2. La bulle vient de la longueur de la chaîne, et deux entrées la coupent à peu près en deux. Avec 16 micro-batches et 8 GPU : 14 créneaux sur 46, soit 30 %, contre 6 sur 38, soit 16 %. Ce sont les chiffres de cette grille, pas une mesure de DeepSeek.',
      show: ['rule'], chart: { rule: [{ fn: (p) => (p < 2 ? 0 : 100 * (p - 1) / (15 + p)), color: 'red', dash: true }, { fn: (p) => (p < 2 ? 0 : 100 * (p - 2) / (30 + p)), color: 'red' },
        { dot: [8, 30.4], color: 'red' }, { text: [7.6, 35], label: 'un sens : 30 %', color: 'red', anchor: 'end' }, { dot: [8, 15.8], color: 'red' }, { text: [8.6, 10], label: 'deux sens : 16 %', color: 'red', anchor: 'start' }] },
      metrics: { 'Créneaux': '46 → 38', 'GPU au repos': '30 % → 16 %' } },
    { name: 'L\'autre temps mort : le réseau', text: 'DeepSeek-V3 est un <i>MoE</i> : ses MLP sont des experts, rangés sur des machines différentes. Un chunk fait donc quatre choses : l\'attention (A), l\'envoi des tokens à leurs experts par le réseau (→, <i>all-to-all dispatch</i>), le calcul des experts (M), le retour des résultats (←, <i>combine</i>). Le dépôt donne l\'ordre de grandeur : une heure de réseau pour une heure de calcul. Si le GPU attend pendant chaque échange, il ne calcule que la moitié du temps.',
      show: ['line'], cells: { line: { '0,1': 'on', '0,3': 'on', '0,5': 'ok', '0,7': 'ok', '0,2': 'hot', '0,4': 'hot', '0,6': 'hot', '0,8': 'hot' } }, badge: { line: '2 chunks : 8 créneaux' },
      metrics: { 'Créneaux': '8 pour 2 chunks', 'GPU au repos': ['50 %', 'bad'] } },
    { name: 'Calculer pendant que le réseau porte', text: 'DualPipe apparie deux chunks, le forward d\'un flux et le backward de l\'autre, décalés d\'un cran : pendant que le réseau porte l\'envoi du chunk 1, le GPU calcule l\'attention du chunk 2, et ainsi de suite. Les échanges sont <b>cachés dans le calcul</b>. Ici 4 chunks tiennent dans les 8 créneaux qui en portaient 2, et le GPU ne s\'arrête plus.',
      show: ['line'], rows: { line: AFTER }, cells: { line: { '0,1': 'on', '0,3': 'on', '0,5': 'on', '0,7': 'on', '0,2': 'ok', '0,4': 'ok', '0,6': 'ok', '0,8': 'ok' } }, badge: { line: '4 chunks : 8 créneaux' },
      metrics: { 'Créneaux': '8 pour 4 chunks', 'GPU au repos': ['0 %', 'good'] } },
    { name: 'La facture', text: 'Le prix : deux copies des poids par GPU et un ordonnancement délicat à mettre au point. DualPipeV (Sea AI Lab, 2025) replie le schéma en V sur une seule copie, pour une bulle un peu plus grande. L\'enjeu, d\'après le dépôt : DeepSeek-V3 a coûté environ 2,8 millions d\'heures-GPU sur 2 048 GPU ; une bulle de 12 à 15 % en aurait perdu 336 000 à 420 000. DeepSeek annonce plus de 95 % d\'utilisation. Sous un millier de GPU, ou pour un modèle dense, c\'est trop d\'effort pour le gain.',
      show: ['bill'], chart: { bill: [{ bar: [1, 336], color: 'red', label: '336 000 h' }, { bar: [2, 420], color: 'red', label: '420 000 h' }, { text: [1, -55], label: 'bulle de 12 %', color: 'red' }, { text: [2, -55], label: 'bulle de 15 %', color: 'red' },
        { text: [2.65, 560], label: 'sur 2,8 millions d\'heures', anchor: 'end' }] },
      metrics: { 'Créneaux': '–', 'GPU au repos': '< 5 % annoncés', 'Copies des poids': '2 (DualPipeV : 1)' } },
  ],
}
}
