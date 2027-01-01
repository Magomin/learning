// The scene of the lesson. The counter at 50 continues lesson 0005 (OSTEP, chapter 26); the two locks L1 and L2 taken in opposite orders are figure 32.6 of chapter 32.
// The picture: counter is a cell with its value inside, a thread a chip of its own colour (Thread 1 blue, Thread 2 green, through the whole scene),
// a lock a yellow chip that sits beside counter while it is free and under the thread that holds it.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const FREE = P(-1.05, 0), BY1 = P(-1.5, 5.4), BY2 = P(1.5, 5.4), BOTH = { l1: P(-1.9, 5.4), l2: P(-1.1, 5.4) }
const ONE = ['counter', 't1', 't2', 'l1'], TWO = ['t1', 't2', 'l1', 'l2']
const counter = (value, tint) => ({ rows: { counter: [[value]] }, ...(tint ? { cells: { counter: { '0,0': tint } } } : {}) })
window.SCENE = {
  nodes: {
    counter: { at: P(0, 0), kind: 'matrix', cw: 64, rows: [[50]], label: 'counter' },
    t1: { at: P(-1.5, 4), kind: 'token', color: 'blue', text: 'Thread 1' },
    t2: { at: P(1.5, 4), kind: 'token', color: 'green', text: 'Thread 2' },
    l1: { at: FREE, kind: 'token', color: 'yellow', text: 'L1' },
    l2: { at: BY2, kind: 'token', color: 'yellow', text: 'L2' },
  },
  metrics: ['L1 tenu par', 'L2 tenu par', 'counter'],
  steps: [
    { name: 'Le problème : 51 au lieu de 52', text: "Dans la leçon précédente, deux threads ajoutaient chacun 1 à counter et une addition se perdait : tous deux se trouvaient en même temps dans la section critique.",
      show: ['counter', 't1', 't2'], ...counter(51, 'hot'), badge: { counter: '51 au lieu de 52' },
      metrics: { 'L1 tenu par': '–', 'L2 tenu par': '–', counter: ['51', 'bad'] } },
    { name: 'Un lock devant la section critique', text: "On ajoute un <b>lock</b> (ou <i>mutex</i>), ici L1. La règle : appeler <code>lock()</code> avant de toucher à counter, <code>unlock()</code> après. Un lock est libre, ou tenu par un seul thread.",
      show: ONE, badge: { l1: 'libre' },
      metrics: { 'L1 tenu par': 'personne', counter: '50' } },
    { name: 'Thread 1 prend le lock', text: "L1 est libre : <code>lock()</code> rend la main tout de suite et Thread 1 devient son propriétaire. Il entre dans la section critique et lit 50.",
      show: ONE, at: { l1: BY1 }, badge: { t1: 'tient L1' },
      metrics: { 'L1 tenu par': 'Thread 1' } },
    { name: 'Thread 2 doit attendre', text: "Le timer coupe Thread 1 au pire moment, comme avant. Mais Thread 2 appelle <code>lock()</code> sur un lock déjà tenu : l'appel ne rend pas la main. Thread 2 ne peut pas lire counter.",
      show: ONE, at: { l1: BY1 }, state: { t2: 'off' }, badge: { t1: 'tient L1', t2: 'attend L1' } },
    { name: 'Thread 1 finit et rend le lock', text: "Thread 1 reprend, écrit 51 et appelle <code>unlock()</code>. Ses trois instructions se sont déroulées sans que personne d'autre ne touche à counter.",
      show: ONE, ...counter(51), badge: { l1: 'libre', t2: 'attend L1' },
      metrics: { 'L1 tenu par': 'personne', counter: '51' } },
    { name: 'Thread 2 passe à son tour : 52', text: "Thread 2 obtient L1, lit 51, écrit 52. Le lock a imposé l'<b>exclusion mutuelle</b> : un seul thread à la fois dans la section critique, quel que soit le moment des interruptions.",
      show: ONE, at: { l1: BY2 }, ...counter(52, 'ok'), badge: { t2: 'tient L1' },
      metrics: { 'L1 tenu par': 'Thread 2', counter: ['52', 'good'] } },
    { name: 'Deux locks, deux ordres', text: "Autre programme, deux locks. Thread 1 prend L1 puis L2 ; Thread 2 prend L2 puis L1. Thread 1 prend L1, le timer le coupe, Thread 2 prend L2. Chacun tient son premier lock.",
      show: TWO, at: { l1: BY1 }, badge: { t1: 'tient L1', t2: 'tient L2' },
      metrics: { 'L1 tenu par': 'Thread 1', 'L2 tenu par': 'Thread 2', counter: '–' } },
    { name: "Deadlock : chacun attend l'autre", text: "Thread 1 demande L2, tenu par Thread 2. Thread 2 demande L1, tenu par Thread 1. Aucun ne rendra son lock avant d'avoir obtenu l'autre : les deux attendent pour toujours. C'est un <b>deadlock</b>.",
      show: TWO, at: { l1: BY1 }, badge: { t1: 'attend L2', t2: 'attend L1' },
      metrics: { 'L1 tenu par': ['Thread 1', 'bad'], 'L2 tenu par': ['Thread 2', 'bad'] } },
    { name: 'La parade : le même ordre partout', text: "Si tous les threads prennent toujours L1 avant L2, Thread 2 attend L1 sans rien tenir, Thread 1 obtient L2, finit, rend les deux. L'attente ne peut plus tourner en rond.",
      show: TWO, at: BOTH, state: { t2: 'off' }, badge: { t1: 'L1 puis L2', t2: 'attend L1' },
      metrics: { 'L1 tenu par': 'Thread 1', 'L2 tenu par': 'Thread 1' } },
  ],
}
}
