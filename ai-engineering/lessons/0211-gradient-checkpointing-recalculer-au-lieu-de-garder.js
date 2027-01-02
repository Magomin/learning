// The scene of the lesson: gradient checkpointing on a network of 16 layers, a checkpoint every 4 layers.
// From the repo's lesson: the forward keeps every layer's activations for the backward; checkpointing keeps only each segment's input and
//   runs the segment's forward again during the backward; backward = 2 × forward, so a step costs 3 units per layer without and 4 with (+33 %);
//   one checkpoint every √L layers; selective recomputation (Korthikanti 2022) redoes only the attention, about 15 % of a layer's compute: +5 %;
//   the attention softmax holds tokens² × heads numbers, the FFN hidden layer tokens × 4d; 12 × batch × tokens × d numbers per layer,
//   2 bytes each, d = 8192, 8192 tokens, 64 layers.
// Invented here: 16 layers, one unit of memory per layer and per checkpoint, k = 4, and the 64 heads of the last chart.
// Computed here: 12 × 8192 × 8192 = 805 306 368 numbers, × 2 bytes = 1.61 GB, × 64 = 103 GB; memory at the peak 16 ÷ k + k = 17, 10, 8, 10, 17
//   for k = 1, 2, 4, 8, 16; 16 + 16 + 32 = 64 against 48 (+33 %); 16 + 2.4 + 32 = 50.4 (+5 %);
//   FFN 4 × 8192 × T and softmax 64 × T², equal at T = 512 (16.8 million), 67 and 268 million at T = 2048.
// The picture: one bar per layer whose activations are in memory (no bar = thrown away), the compute as bars, the memory against k and
// the two volumes against the length as curves. Blue = kept in memory, yellow = computed again, red = the backward, grey = thrown away.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const PLOT = { at: [0, 0], kind: 'chart', w: 9, h: 5 }
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const LAYERS = Array.from({ length: 16 }, (_, i) => i + 1)
const kept = (list) => list.map((n) => ({ bar: [n, 1], color: 'blue', width: 0.7 }))
const gone = (list) => list.map((n) => ({ dot: [n, 0.06], color: 'grey', r: 3 }))
const CKPT = [0.5, 4.5, 8.5, 12.5].map((x) => ({ bar: [x, 1.25], color: 'blue', width: 0.3 }))
// the segment from layer a to layer a + 3, built again from its checkpoint, then walked back by the backward
const redo = (a) => [...LAYERS.filter((n) => n >= a && n < a + 4).map((n) => ({ bar: [n, 1], color: 'yellow', width: 0.7 })),
  { arrow: [[a - 0.5, 1.45], [a + 3.3, 1.45]], color: 'yellow' }, { arrow: [[a + 3.3, 1.75], [a - 0.5, 1.75]], color: 'red' },
  say(a - 0.8, 1.45, 'forward refait', 'yellow', 'end'), say(a - 0.8, 1.75, 'backward', 'red', 'end')]
const bill = (again, sum) => [{ bar: [1, 16], color: 'grey', label: '16' }, { bar: [2, again], color: 'yellow', label: String(again).replace('.', ',') }, { bar: [3, 32], color: 'red', label: '32' },
  say(1, -4.5, 'forward'), say(2, -4.5, 'recalcul', 'yellow'), say(3, -4.5, 'backward', 'red'), say(2, 46, sum)]
const K = Array.from({ length: 61 }, (_, i) => 1 + i / 4), FFN = (t) => 4 * 8192 * t / 1e6, SOFT = (t) => 64 * t * t / 1e6
window.SCENE = {
  nodes: {
    mem: { ...PLOT, x: [-0.3, 19.8], y: [0, 2.3], ticks: { x: [1, 4, 8, 12, 16] }, axes: { x: 'couche' }, label: 'une barre = des activations en mémoire' },
    cost: { ...PLOT, x: [0.3, 3.7], y: [-8, 52], ticks: { y: [16, 32] }, label: 'le calcul d\'un pas d\'entraînement' },
    pick: { ...PLOT, x: [0, 20], y: [0, 20], ticks: { x: [1, 2, 4, 8, 16], y: [8, 16] }, axes: { y: 'mémoire' }, label: 'la mémoire au pic selon k, la taille d\'un segment' },
    grow: { ...PLOT, x: [0, 2300], y: [0, 300], ticks: { x: [512, 1024, 2048], y: [67, 268] }, axes: { x: 'tokens', y: 'millions de nombres' }, label: 'ce qu\'une couche garde, selon la longueur' },
  },
  metrics: ['Mémoire au pic', 'Calcul du pas', 'Surcoût'],
  legend: { 'gardé en mémoire': '#1d5fbf', 'recalculé': '#b7791f', 'le backward': '#c4242a', 'jeté': '#9a9a9a' },
  steps: [
    { name: 'Le forward garde tout', text: 'Rappel : le <i>backward</i> remonte le réseau couche par couche, et pour le gradient d\'une couche il lui faut ce qu\'elle a reçu et produit au <i>forward</i>, ses <b>activations</b>. Le forward les garde donc toutes jusqu\'au backward. Exemple inventé : 16 couches, 1 unité de mémoire chacune, donc <b>16</b>. En vrai, le dépôt compte 12 × 8192 × 8192 ≈ 805 millions de nombres par couche (vecteurs de taille 8192, 8192 tokens) : 1,6 Go à 2 octets le nombre, et <b>103 Go</b> pour 64 couches. Plus que la carte graphique.',
      show: ['mem'], chart: { mem: [...kept(LAYERS), say(8.5, 1.6, '16 couches gardées : 16 unités', 'blue')] },
      metrics: { 'Mémoire au pic': ['16', 'bad'], 'Calcul du pas': '48', 'Surcoût': '–' } },
    { name: 'Ne garder que des checkpoints', text: '<i>Gradient checkpointing</i> (garder des points de reprise) : on coupe le réseau en segments de k couches, ici k = 4. Au forward, on ne garde que l\'<b>entrée</b> de chaque segment, son <i>checkpoint</i> : 4 barres fines, avant les couches 1, 5, 9 et 13. Tout le reste est jeté dès qu\'il a servi à calculer la couche suivante. Mémoire à la fin du forward : <b>4</b> unités au lieu de 16 (on compte ici 1 unité par checkpoint).',
      show: ['mem'], chart: { mem: [...gone(LAYERS), ...CKPT, say(8.5, 1.75, '4 checkpoints, 12 couches jetées', 'blue')] },
      metrics: { 'Mémoire au pic': '4', 'Calcul du pas': '–' } },
    { name: 'Le backward refait le dernier segment', text: 'Le backward commence par la fin et il lui manque les activations des couches 13 à 16. On repart du checkpoint de la couche 13 et on <b>refait le forward</b> de ce seul segment : les 4 barres reviennent. Le backward le traverse, puis on les jette à nouveau. En mémoire à cet instant : 4 checkpoints + 4 couches = <b>8</b> unités.',
      show: ['mem'], chart: { mem: [...gone(LAYERS.slice(0, 12)), ...CKPT, ...redo(13)] },
      metrics: { 'Mémoire au pic': '8' } },
    { name: 'Segment après segment', text: 'Même chose pour les couches 9 à 12 : on repart de leur checkpoint, on refait leur forward, le backward passe, on jette. Puis 5 à 8, puis 1 à 4. Il n\'y a jamais plus d\'un segment reconstruit à la fois : le pic reste à <b>8</b> unités, la moitié de 16. Et les gradients sont exactement les mêmes qu\'avant : on refait le même calcul, avec les mêmes poids.',
      show: ['mem'], chart: { mem: [...gone([...LAYERS.slice(0, 8), 13, 14, 15, 16]), ...CKPT, ...redo(9), say(16, 0.45, 'déjà fait, jeté', 'grey')] },
      metrics: { 'Mémoire au pic': ['8', 'good'] } },
    { name: 'Le prix : un forward de plus', text: 'Chaque couche a fait son forward deux fois. Le dépôt compte 1 unité de calcul par couche au forward et 2 au backward. Sans checkpoint : 16 + 32 = 48. Avec : 16 + <b>16</b> + 32 = 64, soit 64 ÷ 48 = 1,33 : <b>+33 %</b> de calcul par pas. Ce surcoût ne dépend pas de k : quelle que soit la taille des segments, chaque couche est refaite une fois.',
      show: ['cost'], chart: { cost: bill(16, '16 + 16 + 32 = 64, contre 48 : +33 %') },
      metrics: { 'Calcul du pas': ['64', 'bad'], 'Surcoût': ['+33 %', 'bad'] } },
    { name: 'Choisir k : la racine du nombre de couches', text: 'Au pic, la mémoire vaut (nombre de checkpoints) + (un segment reconstruit) = 16 ÷ k + k. Petits segments : beaucoup de checkpoints (k = 1 donne 16 + 1 = 17, pire que tout garder). Grands segments : un gros morceau à reconstruire (k = 16 donne 1 + 16 = 17). Le creux est là où les deux se valent, k = √16 = <b>4</b> : 4 + 4 = 8. Pour 64 couches, un checkpoint toutes les 8.',
      show: ['pick'], chart: { pick: [{ seg: [[0, 16], [20, 16]], dash: true, color: 'grey' }, say(9, 17, 'tout garder : 16', 'grey'),
        { curve: K.map((k) => [k, 16 / k]), color: 'blue' }, say(19.8, 2.6, 'checkpoints : 16 ÷ k', 'blue', 'end'), { curve: K.map((k) => [k, k]), color: 'yellow' }, say(14.2, 10.6, 'segment : k', 'yellow', 'start'),
        { curve: K.map((k) => [k, 16 / k + k]), color: 'ink' }, ...[[1, 17], [2, 10], [8, 10], [16, 17]].map((p) => ({ dot: p, r: 4 })), { dot: [4, 8], color: 'ink' }, say(4.4, 10.8, 'k = 4 : 8'), say(10, 13.6, 'somme', 'ink', 'end')] },
      metrics: { 'Mémoire au pic': ['8', 'good'], 'Calcul du pas': '64', 'Surcoût': '+33 %' } },
    { name: 'Toutes les activations ne pèsent pas pareil', text: 'Dans un vrai transformer, ce qu\'une couche garde est inégal. La couche cachée du MLP (<i>FFN</i>) pèse tokens × 4 × taille : elle double quand la séquence double. Le <i>softmax</i> de l\'attention (un poids par paire de tokens et par tête) pèse tokens² × têtes : il <b>quadruple</b>. Avec une taille de 8192 et 64 têtes (inventé), les deux se valent à 512 tokens ; à 2048 tokens, 67 millions de nombres contre <b>268</b>.',
      show: ['grow'], chart: { grow: [{ fn: FFN, color: 'blue' }, say(1350, 80, 'FFN : garder', 'blue', 'start'), { fn: SOFT, color: 'yellow' }, say(1750, 255, 'softmax : recalculer', 'yellow', 'end'),
        { dot: [512, FFN(512)], r: 4 }, say(430, 58, '512 : égalité'), { dot: [2048, 67.1], color: 'blue', r: 4 }, { dot: [2048, 268.4], color: 'yellow', r: 4 }] },
      metrics: { 'Mémoire au pic': '–', 'Calcul du pas': '–', 'Surcoût': '–' } },
    { name: 'Sélectif : ne refaire que l\'attention', text: '<i>Selective recomputation</i> (Korthikanti et al., 2022) : on garde ce qui est léger et on ne jette que ce qui est lourd à stocker, le softmax de l\'attention. Le recalculer coûte peu : le dépôt compte l\'attention pour 15 % du calcul d\'une couche. Le recalcul tombe de 16 à 16 × 0,15 = 2,4 : 16 + 2,4 + 32 = 50,4, soit <b>+5 %</b> au lieu de +33 %, pour l\'essentiel de la mémoire gagnée sur de longues séquences.',
      show: ['cost'], chart: { cost: bill(2.4, '16 + 2,4 + 32 = 50,4, contre 48 : +5 %') },
      metrics: { 'Calcul du pas': ['50,4', 'good'], 'Surcoût': ['+5 %', 'good'] } },
  ],
}
}
