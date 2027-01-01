// The scene of the lesson: serving an LLM. Figures of the repo's lesson, recomputed here: Llama 3 70B, 140 GB of weights read at
// 2 TB/s = 70 ms per decode pass; an A100 at 312 TFLOPS, so the roof changes at 312 / 2 = 156 tokens per pass; the three requests
// of 50, 10 and 30 tokens in 3 slots; KV cache 2 × 80 × 8 × 128 × 2 = 327 680 bytes = 320 KiB per token, 1.25 GiB for 4 096 tokens
// (the repo writes 1.28 GB, mixing 1000 and 1024); its memory budget: 320 − 130 (70e9 × 2 bytes in GiB) − 32 (10 %) = 158 GiB,
// 126 requests of 4 096 tokens; pages of 16 tokens; 50 requests sharing a prefix of 2 000 tokens: 30.5 GiB against 0.61.
// Invented here: the length of the waiting request R4 (20 tokens) and the memory of 8 pages with requests A, B, C and the prefix P.
// Four pictures at the same place, one per step: roof (useful compute against tokens per pass), slots (who holds which slot at
// which decode step), mem (the GPU memory as bars), pages (the memory as a row of pages).
// Colours: blue = a slot or a page at work, red = wasted or refused, green = what the technique wins.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// a request in a slot, from one decode step to another
const Y = { 1: 3.3, 2: 2.3, 3: 1.3 }
const run = (from, to, slot, color, label) => {
  const a = Y[slot] - 0.36, b = Y[slot] + 0.36, box = [[from, a], [to, a], [to, b], [from, b], [from, a]]
  return [{ area: box, color }, { curve: box, color, dash: color === 'red' }, say((from + to) / 2, Y[slot], label, color)]
}
const PLACES = [1, 2, 3].map((s) => say(-23, Y[s], 'place ' + s, 'ink', 'start'))
const FIRST = [...run(0, 50, 1, 'blue', 'R1 : 50 tokens'), ...run(0, 10, 2, 'blue', 'R2'), ...run(0, 30, 3, 'blue', 'R3 : 30')]
const ROOF = { curve: [[0, 0], [156, 312], [400, 312]], color: 'ink' }
const HEAD = ['page', '0', '1', '2', '3', '4', '5', '6', '7']
window.SCENE = {
  nodes: {
    roof: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 400], y: [0, 380], ticks: { x: [32, 156, 256], y: [64, 312] }, axes: { x: 'tokens par passe', y: 'calcul utile (TFLOPS)' } },
    slots: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-24, 76], y: [0, 4], ticks: { x: [10, 30, 50, 70] }, axes: { x: 'pas de decode' }, draw: PLACES },
    mem: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-0.5, 4.1], y: [0, 400], ticks: { y: [100, 200, 300] }, axes: { y: 'Gio' } },
    pages: { at: [0, -2], kind: 'matrix', cw: 44, rows: [HEAD, HEAD, HEAD], label: 'mémoire : 8 pages de 16 tokens' },
  },
  metrics: ['Goulot', 'Débit', 'Places occupées'],
  steps: [
    { name: 'Deux phases, deux goulots', text: 'Servir un <i>LLM</i>, c\'est deux phases. Le <i>prefill</i> lit tout le prompt en une passe : 4 096 tokens d\'un coup, le GPU calcule à fond. Le <i>decode</i> écrit la réponse un token par passe, et chaque passe relit tous les poids. Pour Llama 3 70B : 140 Go de poids, lus à 2 000 Go par seconde sur une carte A100 (chiffres du dépôt), 140 ÷ 2 000 = <b>70 ms</b> par token. Le GPU attend sa mémoire.',
      show: ['roof'], chart: { roof: [{ dot: [1, 2], color: 'red' }, say(12, 95, 'decode seul : 1 token par passe', 'red', 'start'), { arrow: [[250, 190], [392, 190]], color: 'blue' }, say(250, 215, 'prefill : 4 096 tokens par passe', 'blue')] },
      metrics: { Goulot: ['mémoire', 'bad'], 'Débit': '14 tokens/s', 'Places occupées': '–' } },
    { name: 'Le toit : mémoire ou calcul', text: 'La carte sait faire 312 TFLOPS (312 mille milliards d\'opérations par seconde). Mais elle ne calcule que sur les poids que la mémoire lui livre, 2 To par seconde, et chaque octet livré sert une fois par token de la passe : 2 × (tokens par passe) TFLOPS. Le calcul utile est le plus petit des deux. Un decode seul : 2 sur 312. Trente-deux requêtes dans la même passe (un <i>batch</i>) : 64, soit 20 %. Le plafond n\'arrive qu\'à 312 ÷ 2 = <b>156</b> tokens par passe.',
      show: ['roof'], chart: { roof: [ROOF, { seg: [[156, 0], [156, 312]], dash: true, color: 'grey' }, { dot: [1, 2], color: 'red' }, { dot: [32, 64], color: 'blue' }, say(46, 52, 'batch de 32 : 64', 'blue', 'start'), { dot: [256, 312], color: 'green' }, say(262, 345, 'batch de 256 : 312', 'green', 'start'), say(78, 200, 'mémoire', 'red', 'end'), say(300, 270, 'calcul', 'ink')] },
      metrics: { Goulot: '156 tokens par passe', 'Débit': '–' } },
    { name: 'Batch figé : des places vides', text: 'Le serveur a 3 places dans son batch. R1 veut 50 tokens, R2 10, R3 30 ; R4 (20 tokens) arrive juste après. En <i>static batching</i>, le batch part à trois et personne n\'entre avant que tous aient fini. R2 a fini au pas 10 : sa place reste vide 40 pas. Celle de R3, 20 pas.',
      show: ['slots'], chart: { slots: [...FIRST, ...run(10, 50, 2, 'red', 'vide : 40 pas'), ...run(30, 50, 3, 'red', 'vide : 20'), say(0, 0.6, 'R4 attend dehors', 'red', 'start')] },
      metrics: { Goulot: 'places vides', 'Débit': '–', 'Places occupées': ['90 sur 150', 'bad'] } },
    { name: 'R4 attend le pas 50', text: 'R4 ne démarre qu\'au pas 50 et finit au pas 70, seule dans un batch de trois. Bilan : 50 + 10 + 30 + 20 = 110 tokens écrits en 70 pas, soit 1,57 token par pas. Sur 3 × 70 = 210 places-pas, 110 ont servi : <b>52 %</b>.',
      show: ['slots'], chart: { slots: [...FIRST, ...run(10, 50, 2, 'red', 'vide : 40 pas'), ...run(30, 50, 3, 'red', 'vide : 20'), ...run(50, 70, 1, 'blue', 'R4'), ...run(50, 70, 2, 'red', 'vide'), ...run(50, 70, 3, 'red', 'vide')] },
      metrics: { 'Débit': ['1,57 token/pas', 'bad'], 'Places occupées': ['52 %', 'bad'] } },
    { name: 'Continuous batching : la place est reprise', text: 'En <i>continuous batching</i>, le batch est recomposé à chaque pas : dès que R2 finit, au pas 10, R4 prend sa place. R4 finit au pas 30 au lieu de 70, et tout est terminé au pas 50. 110 tokens en 50 pas : 2,2 tokens par pas, <b>1,4 fois plus</b> avec les mêmes cartes. Occupation : 110 ÷ 150 = <b>73 %</b>.',
      show: ['slots'], chart: { slots: [...FIRST, ...run(10, 30, 2, 'green', 'R4 : 20'), say(0, 0.6, 'tout est fini au pas 50', 'green', 'start')] },
      metrics: { 'Débit': ['2,2 tokens/pas', 'good'], 'Places occupées': ['73 %', 'good'] } },
    { name: 'Ce qui limite les places : la mémoire', text: 'Chaque requête en cours garde son <i>KV cache</i>, les keys et values de ses tokens déjà lus : 320 Kio par token pour Llama 3 70B, donc 1,25 Gio pour 4 096 tokens. Quatre cartes de 80 Gio font 320. Les poids en prennent 130 (140 Go), on garde 32 de marge : il reste <b>158 Gio</b>. 158 ÷ 1,25 = <b>126 requêtes</b> de 4 096 tokens à la fois, pas une de plus.',
      show: ['mem'], chart: { mem: [{ bar: [0.65, 320], color: 'grey', label: 'cartes : 320' }, { bar: [1.5, 130], color: 'grey', label: 'poids : 130' }, { bar: [2.5, 32], color: 'grey', label: 'marge : 32' }, { bar: [3.5, 158], color: 'blue', label: 'caches : 158' }, say(3.5, 215, '= 126 requêtes', 'blue')] },
      metrics: { Goulot: 'les caches', 'Débit': '–', 'Places occupées': '126 au plus' } },
    { name: 'PagedAttention : des pages de 16 tokens', text: 'Si chaque cache doit tenir d\'un seul bloc, la mémoire se troue. Exemple inventé, 8 pages de 16 tokens : A en occupe 3, B 2, et les 3 pages libres ne se touchent pas. C arrive avec 40 tokens, soit 3 pages (2 ne font que 32) : refusée, faute de 3 pages côte à côte. <i>PagedAttention</i> (le serveur vLLM) pose les pages n\'importe où et tient une table qui dit où est chacune : C prend les pages 3, 6 et 7.',
      show: ['pages'], rows: { pages: [HEAD, ['bloc', 'A', 'A', 'A', '·', 'B', 'B', '·', '·'], ['pages', 'A', 'A', 'A', 'C', 'B', 'B', 'C', 'C']] },
      cells: { pages: { '1,4': 'hot', '1,7': 'hot', '1,8': 'hot', '2,4': 'ok', '2,7': 'ok', '2,8': 'ok' } }, badge: { pages: 'C : 40 tokens = 3 pages' },
      metrics: { Goulot: 'mémoire trouée', 'Places occupées': '8 pages sur 8' } },
    { name: 'Prefix caching : le début commun, une seule fois', text: 'Beaucoup de requêtes commencent par le même texte, le <i>system prompt</i> (les consignes fixes). Son KV cache est le même pour toutes : on le garde une fois (P) et chaque requête y renvoie. Ici P fait 2 pages et chaque requête 1 page à elle : sans partage il faut 3 × 3 = 9 pages pour 8, avec partage 2 + 3 = 5. En vrai, 50 requêtes sur un préfixe de 2 000 tokens : 30,5 Gio sans partage, <b>0,61 Gio</b> avec, et son prefill n\'est plus refait.',
      show: ['pages'], rows: { pages: [HEAD, ['sans', 'P', 'P', 'A', 'P', 'P', 'B', 'P', 'P'], ['avec', 'P', 'P', 'A', 'B', 'C', '·', '·', '·']] },
      cells: { pages: { '1,7': 'hot', '1,8': 'hot', '2,1': 'ok', '2,2': 'ok' } }, badge: { pages: 'P : le préfixe commun' },
      metrics: { Goulot: 'préfixe recopié', 'Places occupées': '5 pages sur 8' } },
  ],
}
}
