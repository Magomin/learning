// The scene of the lesson: what training a 70-billion-weight model costs in memory, and three ways to spread it over GPUs.
// The repo's figures, recomputed: weights 70e9 × 2 bytes = 140 GB, Adam 70e9 × 4 × 2 = 560 GB, gradient 140 GB, total 840 GB;
// all in 4 bytes 1 120 GB (so mixed precision saves 25 %); one GPU = 80 GB; FSDP on 8 GPUs 105 GB each, on 16 52.5 GB; 32 layers on 4 pipeline stages.
// Invented example: the four gradients 0.2, 0.6, 0.4, 0.8 of one weight (mean 0.5) and the batch of 64 cut in 4 × 16.
// The pipeline's idle share is counted here cell by cell on the forward pass (the backward pass mirrors it): N GPUs, M micro-batches,
// M + N − 1 time slots, N × M busy cells, so idle = (N − 1) / (M + N − 1): 75 % for M = 1, 12/28 = 43 % for M = 4, 3/19 = 16 % for M = 16.
// (The repo writes (N − 1) / M = 18.75 % for M = 16: that is idle time over useful time.)
// Four pictures at the same place, shown in turn: mem (bars, GB), the four GPUs as servers fed by the batch, fsdp (stacked bars per GPU), pipe (a timetable: one row per GPU, one column per time slot).
// Colours: blue = weights, yellow = Adam, green = gradient, red = over the limit or idle. The braces keep these names out of the page.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const limit = (x0, x1, label) => ({ seg: [[x0, 80], [x1, 80]], dash: true, color: 'red', label })
const under = ['poids', 'Adam', 'gradient', 'total'].map((label, n) => say(n + 1, -70, label, 'ink'))
const W = { bar: [1, 140], color: 'blue', label: '140' }, A = { bar: [2, 560], color: 'yellow', label: '560' }, G = { bar: [3, 140], color: 'green', label: '140' }, T = { bar: [4, 840], color: 'grey', label: '840' }
const all32 = [[1, 280], [2, 560], [3, 280], [4, 1120]].map(([x, y]) => ({ bar: [x, y], color: 'white', width: 0.8, label: y === 560 ? null : String(y).replace('1120', '1 120') }))
// one GPU's share under FSDP: gradient on top, Adam, weights at the bottom
const share = (x, n) => [{ bar: [x, 840 / n], color: 'green', label: String(840 / n).replace('.', ',') + ' Go' }, { bar: [x, 700 / n], color: 'yellow' }, { bar: [x, 140 / n], color: 'blue' }]
// the timetable: GPU g works on micro-batch m during slot g + m
const table = (m, slots) => [['', ...[1, 2, 3, 4, 5, 6, 7].map((t) => (t <= slots ? 't' + t : ''))],
  ...[0, 1, 2, 3].map((g) => ['G' + (g + 1), ...[0, 1, 2, 3, 4, 5, 6].map((t) => (t >= slots ? '' : t - g >= 0 && t - g < m ? String(t - g + 1) : '·'))])]
const tint = (m, slots) => Object.fromEntries([0, 1, 2, 3].flatMap((g) => Array.from({ length: slots }, (_, t) => [`${g + 1},${t + 1}`, t - g >= 0 && t - g < m ? 'on' : 'hot'])))
const GPUS = ['g1', 'g2', 'g3', 'g4']
window.SCENE = {
  nodes: {
    mem: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [0, 1250], ticks: { y: [400, 800, 1200] }, axes: { y: 'Go' }, draw: under },
    data: { at: P(0, -4), kind: 'database', color: 'blue', label: 'Batch : 64' },
    g1: { at: P(-3, 1), kind: 'server', label: 'GPU 1' }, g2: { at: P(-1, 1), kind: 'server', label: 'GPU 2' },
    g3: { at: P(1, 1), kind: 'server', label: 'GPU 3' }, g4: { at: P(3, 1), kind: 'server', label: 'GPU 4' },
    fsdp: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 3.6], y: [0, 125], ticks: { y: [40, 80, 120] }, axes: { y: 'Go par GPU' },
      draw: [say(1, -7, '8 GPU', 'ink'), say(2, -7, '11 GPU', 'ink'), say(3, -7, '16 GPU', 'ink')] },
    pipe: { at: [0, 0], kind: 'matrix', cw: 40, size: 1.15, rows: table(1, 4), label: 'qui travaille, à chaque pas de temps' },
  },
  links: [['data', 'g1'], ['data', 'g2'], ['data', 'g3'], ['data', 'g4'], ['g1', 'g2', 'both'], ['g2', 'g3', 'both'], ['g3', 'g4', 'both']],
  metrics: ['Mémoire par GPU', 'Un GPU', 'GPU au repos'],
  legend: { 'exemples': '#1d5fbf', 'gradients': '#2e7d32' },
  steps: [
    { name: 'Les poids : 140 Go', text: 'Tu veux entraîner un modèle de <b>70 milliards</b> de poids (la taille de Llama 3 70B). Chaque poids est gardé sur 16 bits, soit 2 octets : 70 milliards × 2 = <b>140 Go</b>. Un GPU de centre de calcul (A100, H100) a <b>80 Go</b> de mémoire : les poids seuls ne tiennent déjà pas.',
      show: ['mem'], chart: { mem: [W, limit(0.4, 4.6, 'un GPU : 80 Go')] },
      metrics: { 'Mémoire par GPU': ['140 Go', 'bad'], 'Un GPU': '80 Go', 'GPU au repos': '–' } },
    { name: 'Adam et le gradient : 840 Go', text: 'L\'<i>optimizer</i> Adam garde deux mémoires par poids (la moyenne des gradients et celle de leurs carrés), en 32 bits, 4 octets, pour rester précis : 70 × 4 × 2 = <b>560 Go</b>. Le gradient, un nombre de 2 octets par poids : 140 Go. Total : <b>840 Go</b>, 12 octets par poids, avant même les activations (les valeurs intermédiaires de la passe avant).',
      show: ['mem'], chart: { mem: [W, A, G, T, limit(0.4, 4.6)] },
      metrics: { 'Mémoire par GPU': ['840 Go', 'bad'] } },
    { name: 'Mixed precision : −25 %', text: 'Tout garder en 32 bits coûterait 16 octets par poids : 1 120 Go (les barres blanches). Passer les poids et le gradient en 16 bits, la <i>mixed precision</i>, donne 840 Go : un quart de moins, pas la moitié, parce qu\'Adam reste en 32 bits. Les deux tiers de la mémoire sont à l\'optimizer.',
      show: ['mem'], chart: { mem: [...all32, W, A, G, T, limit(0.4, 4.6)] },
      metrics: { 'Mémoire par GPU': ['840 Go', 'bad'] } },
    { name: 'Data parallelism : des copies', text: 'La façon la plus simple d\'employer 4 GPU : chacun porte une copie entière du modèle, et le batch de 64 exemples est coupé en 4 parts de 16. Chaque GPU calcule le gradient sur sa part. Pour un même poids, ils trouvent 0,2, 0,6, 0,4 et 0,8 (exemple inventé).',
      show: ['data', ...GPUS], cut: ['g1>g2', 'g2>g3', 'g3>g4'], badge: { g1: '0,2', g2: '0,6', g3: '0,4', g4: '0,8' }, state: { g1: 'on', g2: 'on', g3: 'on', g4: 'on' },
      flow: GPUS.map((g) => ({ path: ['data', g], kind: 'exemples' })),
      metrics: { 'Mémoire par GPU': ['840 Go', 'bad'], 'Un GPU': '16 exemples' } },
    { name: 'All-reduce : la moyenne', text: 'Les GPU s\'échangent leurs gradients et gardent tous la moyenne (<i>all-reduce</i>) : (0,2 + 0,6 + 0,4 + 0,8) / 4 = <b>0,5</b>. Même gradient, même correction : les 4 copies restent identiques. On traite 4 fois plus d\'exemples par pas, mais chaque GPU porte toujours les 840 Go. Ça achète du temps, pas de la mémoire.',
      show: ['data', ...GPUS], cut: ['data>g1', 'data>g2', 'data>g3', 'data>g4'], badge: { g1: '0,5', g2: '0,5', g3: '0,5', g4: '0,5' }, state: { g1: 'ok', g2: 'ok', g3: 'ok', g4: 'ok' },
      flow: [{ path: ['g1', 'g2', 'g3', 'g4'], kind: 'gradients' }, { path: ['g4', 'g3', 'g2', 'g1'], kind: 'gradients' }],
      metrics: { 'Mémoire par GPU': ['840 Go', 'bad'], 'Un GPU': 'gradient 0,5' } },
    { name: 'FSDP : un N-ième chacun', text: '<i>FSDP</i> (<i>fully sharded data parallel</i>, ZeRO-3 chez DeepSpeed) : chaque GPU ne garde que 1/N des poids, d\'Adam et du gradient. À 8 GPU : 840 / 8 = <b>105 Go</b>, trop. À 11 : 76,4 Go, ça passe sans place pour les activations. À 16 : <b>52,5 Go</b>, il en reste 27,5. Le prix : avant chaque couche, les GPU se renvoient ses morceaux pour la reconstituer (<i>all-gather</i>), puis les jettent.',
      show: ['fsdp'], chart: { fsdp: [...share(1, 8), { bar: [2, 840 / 11], color: 'green' }, say(2, 92, '76,4 Go', 'ink'), { bar: [2, 700 / 11], color: 'yellow' }, { bar: [2, 140 / 11], color: 'blue' }, ...share(3, 16), limit(0.4, 3.6), say(3.6, 90, 'un GPU : 80 Go', 'red', 'end')] },
      metrics: { 'Mémoire par GPU': ['52,5 Go', 'good'], 'Un GPU': '80 Go' } },
    { name: 'Pipeline : les couches à la chaîne', text: 'Autre découpe : par couches. 32 couches sur 4 GPU, 8 chacun ; le batch traverse G1, puis G2, G3, G4. Chaque GPU ne porte que ses couches, mais pendant que l\'un calcule, les trois autres attendent : 4 cases occupées sur 16, <b>75 %</b> du temps perdu. C\'est la <i>pipeline bubble</i>.',
      show: ['pipe'], rows: { pipe: table(1, 4) }, cells: { pipe: tint(1, 4) },
      metrics: { 'Mémoire par GPU': '8 couches sur 32', 'Un GPU': '–', 'GPU au repos': ['75 %', 'bad'] } },
    { name: 'Des micro-batches pour remplir', text: 'On coupe le batch en 4 <i>micro-batches</i> : dès que G1 a fini le premier, il attaque le deuxième. 7 pas de temps, 28 cases, 16 occupées : <b>43 %</b> de repos. La règle, pour N GPU et M micro-batches : (N − 1) / (M + N − 1). Avec 16 micro-batches : 3 / 19 = <b>16 %</b>.',
      show: ['pipe'], rows: { pipe: table(4, 7) }, cells: { pipe: tint(4, 7) },
      metrics: { 'GPU au repos': ['43 %', 'good'] } },
  ],
}
}
