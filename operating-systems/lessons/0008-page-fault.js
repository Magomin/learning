// The scene of the lesson: the reference stream of OSTEP, chapter 22 (0 1 2 0 1 3 0 3 1 2 1, three frames), traced there with FIFO (figure 22.2) and LRU (figure 22.5).
// The scene opens on the sixth access, the first one that finds memory full. The access times of the last step are from the same chapter.
// P(u, v, z) places a node by its position on screen: u to the right, v downward, z up. A page is a cell that travels between a frame and the swap space.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v, z = 0) => [(v + u) / 2, (v - u) / 2, z]
const SLOT = [P(-4, 0, 0.15), P(-1, 0, 0.15), P(2, 0, 0.15)], SWAP = P(7.5, 0, 1.12)
const STREAM = [0, 1, 2, 0, 1, 3, 0, 3, 1, 2, 1]
const nodes = {
  m0: { at: P(-4, 0), dims: [1.3, 1.3, 0.15], color: 'grey' },
  m1: { at: P(-1, 0), dims: [1.3, 1.3, 0.15], color: 'grey', label: 'Mémoire : 3 frames' },
  m2: { at: P(2, 0), dims: [1.3, 1.3, 0.15], color: 'grey' },
  swap: { at: P(7.5, 0), kind: 'cylinder', size: 1.4, color: 'grey', label: 'Swap, sur le disque' },
  g0: { at: SLOT[0], kind: 'cell', color: 'blue', text: '0' },
  g1: { at: SLOT[1], kind: 'cell', color: 'green', text: '1' },
  g2: { at: SLOT[2], kind: 'cell', color: 'yellow', text: '2' },
  g3: { at: SWAP, kind: 'cell', color: 'red', text: '3' },
}
STREAM.forEach((page, i) => { nodes['s' + i] = { at: P(1.75 + (i - 5) * 1.6, 9), kind: 'cell', size: 0.7, text: String(page), label: i === 0 ? 'accès' : '' } })
// The state of the stream's cells: the verdict of each access already made (H hit, M miss), then the current one.
const stream = (verdicts, current) => {
  const state = {}
  STREAM.forEach((_, i) => { if (i < verdicts.length) state['s' + i] = verdicts[i] === 'H' ? 'ok' : 'hot' })
  if (current) state['s' + verdicts.length] = current
  return state
}
window.SCENE = {
  nodes,
  metrics: ['Politique', 'Page demandée', 'Hits'],
  steps: [
    { name: 'Mémoire pleine, page absente', text: "Le programme a déjà accédé aux pages 0, 1, 2, 0, 1 : elles occupent les 3 frames. Il demande maintenant la page 3. Elle n'est pas en mémoire mais sur le disque, dans le <i>swap space</i> ; sa ligne de page table le dit par un bit, le <i>present bit</i>, à 0.",
      state: stream('MMMHH', 'on'), badge: { g3: 'present = 0' },
      metrics: { Politique: '–', 'Page demandée': '3', Hits: '2 sur 5' } },
    { name: 'Page fault', text: "Le matériel ne peut pas traduire l'adresse : il déclenche un <b>page fault</b> et passe la main à l'OS. Le process est bloqué le temps d'aller chercher la page sur le disque. Mais il faut d'abord lui faire de la place.",
      state: { ...stream('MMMHH', 'hot'), g3: 'hot', m0: 'hot', m1: 'hot', m2: 'hot' }, badge: { g3: 'page fault' } },
    { name: 'FIFO : sortir la plus ancienne', text: "Quelle page évincer ? La politique <b>FIFO</b> sort celle qui est entrée en premier : la page 0. L'OS l'écrit dans le swap, charge la page 3 à sa place, met la page table à jour et relance l'instruction.",
      at: { g0: SWAP, g3: SLOT[0] }, state: stream('MMMHHM'), badge: { g0: 'évincée', g3: 'chargée' },
      metrics: { Politique: 'FIFO', Hits: '2 sur 6' } },
    { name: 'Mauvais choix : 0 revient', text: "L'accès suivant est… la page 0, qu'on vient de sortir. Nouveau page fault. FIFO évince maintenant la page 1, la plus ancienne des trois, alors qu'elle sert encore.",
      at: { g1: SWAP, g3: SLOT[0], g0: SLOT[1] }, state: { ...stream('MMMHHM', 'hot'), g0: 'hot' }, badge: { g1: 'évincée', g0: 'rechargée' },
      metrics: { 'Page demandée': '0', Hits: '2 sur 7' } },
    { name: 'FIFO : 4 hits sur 11', text: "En suivant la même règle jusqu'au bout : 7 accès sur 11 ont demandé le disque. FIFO ne regarde pas si une page sert souvent, seulement depuis quand elle est là.",
      at: { g2: SLOT[0], g0: SLOT[1], g1: SLOT[2], g3: SWAP }, state: stream('MMMHHMMHMMH'),
      metrics: { 'Page demandée': '–', Hits: ['4 sur 11', 'bad'] } },
    { name: 'LRU : sortir la moins récente', text: "On reprend à l'accès à la page 3, avec <b>LRU</b> (<i>least recently used</i>) : sortir la page dont le dernier usage est le plus ancien. 0 et 1 viennent de servir ; c'est 2 qui sort.",
      at: { g2: SWAP, g3: SLOT[2] }, state: stream('MMMHHM'), badge: { g2: 'évincée', g3: 'chargée' },
      metrics: { Politique: 'LRU', 'Page demandée': '3', Hits: '2 sur 6' } },
    { name: '0, 3, 1 : trois hits', text: "Les trois accès suivants trouvent leur page en mémoire. Ce qui a servi il y a peu a de bonnes chances de resservir bientôt : LRU parie là-dessus.",
      at: { g2: SWAP, g3: SLOT[2] }, state: { ...stream('MMMHHMHHH'), g0: 'ok', g1: 'ok', g3: 'ok' },
      metrics: { 'Page demandée': '0, 3, 1', Hits: '5 sur 9' } },
    { name: 'LRU : 6 hits sur 11', text: "L'accès à 2 est un page fault (c'est 0, la moins récente, qui sort), puis 1 est un hit. Même programme, même mémoire : 5 allers-retours au disque au lieu de 7. Sur cet exemple, aucune politique ne fait mieux.",
      at: { g2: SLOT[0], g3: SLOT[2], g0: SWAP }, state: stream('MMMHHMHHHMH'),
      metrics: { 'Page demandée': '–', Hits: ['6 sur 11', 'good'] } },
    { name: 'Pourquoi chaque miss compte', text: "Un accès mémoire prend environ 100 nanosecondes, un accès disque environ 10 millisecondes : 100 000 fois plus. Avec 1 miss sur 10, l'accès moyen coûte déjà 1 ms. Un système qui passe son temps à échanger des pages avec le disque n'avance plus.",
      at: { g2: SLOT[0], g3: SLOT[2], g0: SWAP }, state: { swap: 'hot', m1: 'ok' }, badge: { g1: '100 ns', g0: '10 ms' } },
  ],
}
}
