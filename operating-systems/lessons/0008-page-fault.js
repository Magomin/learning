// The scene of the lesson: the reference stream of OSTEP, chapter 22 (0 1 2 0 1 3 0 3 1 2 1, three frames), traced there with FIFO (figure 22.2) and LRU (figure 22.5).
// The scene opens on the sixth access, the first one that finds memory full. The access times of the last step are from the same chapter.
// The picture: the memory is a row of 3 cells holding the numbers of the pages in its frames, the swap a disk whose badge names the page it holds,
// and the stream a row of 11 cells: green for a hit, red for a miss, blue for the access being made.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const STREAM = [0, 1, 2, 0, 1, 3, 0, 3, 1, 2, 1]
// The tint of the stream's cells: the verdict of each access already made (H hit, M miss), then the current one.
const stream = (verdicts, current) => {
  const cells = {}
  STREAM.forEach((_, i) => { if (i < verdicts.length) cells['0,' + i] = verdicts[i] === 'H' ? 'ok' : 'hot' })
  if (current) cells['0,' + verdicts.length] = current
  return cells
}
// One step's picture: the pages in the 3 frames, the tint of some frames, the stream's verdicts.
const memory = (pages, tint, verdicts, current) => ({ rows: { mem: [pages] }, cells: { mem: tint, stream: stream(verdicts, current) } })
window.SCENE = {
  nodes: {
    mem: { at: P(-1.1, 0), kind: 'matrix', size: 1.4, cw: 56, rows: [[0, 1, 2]], label: 'Mémoire : 3 frames' },
    swap: { at: P(1.9, 0.25), kind: 'database', color: 'grey', label: 'Swap (disque)' },
    stream: { at: P(0, 4.2), kind: 'matrix', cw: 32, rows: [STREAM], label: 'les 11 accès, dans l\'ordre' },
  },
  links: [['mem', 'swap', 'both']],
  legend: { 'hit': '#2e7d32', 'miss': '#c4242a', 'accès en cours': '#1d5fbf' },
  metrics: ['Politique', 'Page demandée', 'Hits'],
  steps: [
    { name: 'Mémoire pleine, page absente', text: "Le programme a déjà accédé aux pages 0, 1, 2, 0, 1 : elles occupent les 3 frames. Il demande maintenant la page 3. Elle n'est pas en mémoire mais sur le disque, dans le <i>swap space</i> ; sa ligne de page table le dit par un bit, le <i>present bit</i>, à 0.",
      ...memory([0, 1, 2], {}, 'MMMHH', 'on'), badge: { swap: 'page 3 : present = 0' },
      metrics: { Politique: '–', 'Page demandée': '3', Hits: '2 sur 5' } },
    { name: 'Page fault', text: "Le matériel ne peut pas traduire l'adresse : il déclenche un <b>page fault</b> et passe la main à l'OS. Le process est bloqué le temps d'aller chercher la page sur le disque. Mais il faut d'abord lui faire de la place.",
      ...memory([0, 1, 2], { '0,*': 'hot' }, 'MMMHH', 'hot'), badge: { mem: 'pleine', swap: 'page 3', stream: 'page fault' } },
    { name: 'FIFO : sortir la plus ancienne', text: "Quelle page évincer ? La politique <b>FIFO</b> sort celle qui est entrée en premier : la page 0. L'OS l'écrit dans le swap, charge la page 3 à sa place, met la page table à jour et relance l'instruction.",
      ...memory([3, 1, 2], { '0,0': 'on' }, 'MMMHHM'), badge: { mem: '3 chargée', swap: 'page 0 évincée' },
      metrics: { Politique: 'FIFO', Hits: '2 sur 6' } },
    { name: 'Mauvais choix : 0 revient', text: "L'accès suivant est… la page 0, qu'on vient de sortir. Nouveau page fault. FIFO évince maintenant la page 1, la plus ancienne des trois, alors qu'elle sert encore.",
      ...memory([3, 0, 2], { '0,1': 'hot' }, 'MMMHHM', 'hot'), badge: { mem: '0 rechargée', swap: 'page 1 évincée' },
      metrics: { 'Page demandée': '0', Hits: '2 sur 7' } },
    { name: 'FIFO : 4 hits sur 11', text: "En suivant la même règle jusqu'au bout : 7 accès sur 11 ont demandé le disque. FIFO ne regarde pas si une page sert souvent, seulement depuis quand elle est là.",
      ...memory([2, 0, 1], {}, 'MMMHHMMHMMH'), badge: { swap: 'page 3' },
      metrics: { 'Page demandée': '–', Hits: ['4 sur 11', 'bad'] } },
    { name: 'LRU : sortir la moins récente', text: "On reprend à l'accès à la page 3, avec <b>LRU</b> (<i>least recently used</i>) : sortir la page dont le dernier usage est le plus ancien. 0 et 1 viennent de servir ; c'est 2 qui sort.",
      ...memory([0, 1, 3], { '0,2': 'on' }, 'MMMHHM'), badge: { mem: '3 chargée', swap: 'page 2 évincée' },
      metrics: { Politique: 'LRU', 'Page demandée': '3', Hits: '2 sur 6' } },
    { name: '0, 3, 1 : trois hits', text: "Les trois accès suivants trouvent leur page en mémoire. Ce qui a servi il y a peu a de bonnes chances de resservir bientôt : LRU parie là-dessus.",
      ...memory([0, 1, 3], { '0,*': 'ok' }, 'MMMHHMHHH'), badge: { swap: 'page 2' },
      metrics: { 'Page demandée': '0, 3, 1', Hits: '5 sur 9' } },
    { name: 'LRU : 6 hits sur 11', text: "L'accès à 2 est un page fault (c'est 0, la moins récente, qui sort), puis 1 est un hit. Même programme, même mémoire : 5 allers-retours au disque au lieu de 7. Sur cet exemple, aucune politique ne fait mieux.",
      ...memory([2, 1, 3], { '0,0': 'on' }, 'MMMHHMHHHMH'), badge: { mem: '2 chargée', swap: 'page 0 évincée' },
      metrics: { 'Page demandée': '–', Hits: ['6 sur 11', 'good'] } },
    { name: 'Pourquoi chaque miss compte', text: "Un accès mémoire prend environ 100 nanosecondes, un accès disque environ 10 millisecondes : 100 000 fois plus. Avec 1 miss sur 10, l'accès moyen coûte déjà 1 ms. Un système qui passe son temps à échanger des pages avec le disque n'avance plus.",
      ...memory([2, 1, 3], { '0,*': 'ok' }, 'MMMHHMHHHMH'), state: { swap: 'hot' }, badge: { mem: '100 ns', swap: '10 ms' } },
  ],
}
}
