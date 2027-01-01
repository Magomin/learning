// The scene of the lesson. The counter at 50 continues lesson 0005 (OSTEP, chapter 26); the two locks L1 and L2 taken in opposite orders are figure 32.6 of chapter 32.
// P(u, v, z) places a node by its position on screen: u to the right, v downward, z up. A lock is a cell that sits beside the thread holding it.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v, z = 0) => [(v + u) / 2, (v - u) / 2, z]
const FREE = P(-2.8, 2), BY1 = P(-7.6, 8), BY2 = P(7.6, 8)
const ONE = ['counter', 't1', 't2', 'l1'], TWO = ['t1', 't2', 'l1', 'l2']
window.SCENE = {
  nodes: {
    counter: { at: P(0, 2), color: 'yellow', label: 'counter' },
    t1: { at: P(-5, 8), color: 'blue', label: 'Thread 1' },
    t2: { at: P(5, 8), color: 'green', label: 'Thread 2' },
    l1: { at: FREE, kind: 'cell', text: 'L1' },
    l2: { at: P(-7.6, 8, 0.6), kind: 'cell', text: 'L2' },
  },
  metrics: ['L1 tenu par', 'L2 tenu par', 'counter'],
  steps: [
    { name: 'Le problème : 51 au lieu de 52', text: "Dans la leçon précédente, deux threads ajoutaient chacun 1 à counter et une addition se perdait : tous deux se trouvaient en même temps dans la section critique.",
      show: ['counter', 't1', 't2'], state: { counter: 'hot' }, badge: { counter: '51 au lieu de 52' },
      metrics: { 'L1 tenu par': '–', 'L2 tenu par': '–', counter: ['51', 'bad'] } },
    { name: 'Un lock devant la section critique', text: "On ajoute un <b>lock</b> (ou <i>mutex</i>), ici L1. La règle : appeler <code>lock()</code> avant de toucher à counter, <code>unlock()</code> après. Un lock est libre, ou tenu par un seul thread.",
      show: ONE, state: { l1: 'on' }, badge: { counter: '50', l1: 'libre' },
      metrics: { 'L1 tenu par': 'personne', counter: '50' } },
    { name: 'Thread 1 prend le lock', text: "L1 est libre : <code>lock()</code> rend la main tout de suite et Thread 1 devient son propriétaire. Il entre dans la section critique et lit 50.",
      show: ONE, at: { l1: BY1 }, state: { t1: 'on' }, badge: { counter: '50', l1: 'tenu' },
      metrics: { 'L1 tenu par': 'Thread 1' } },
    { name: 'Thread 2 doit attendre', text: "Le timer coupe Thread 1 au pire moment, comme avant. Mais Thread 2 appelle <code>lock()</code> sur un lock déjà tenu : l'appel ne rend pas la main. Thread 2 ne peut pas lire counter.",
      show: ONE, at: { l1: BY1 }, state: { t2: 'off' }, badge: { counter: '50', l1: 'tenu', t2: 'attend L1' } },
    { name: 'Thread 1 finit et rend le lock', text: "Thread 1 reprend, écrit 51 et appelle <code>unlock()</code>. Ses trois instructions se sont déroulées sans que personne d'autre ne touche à counter.",
      show: ONE, state: { l1: 'on' }, badge: { counter: '51', l1: 'libre', t2: 'attend L1' },
      metrics: { 'L1 tenu par': 'personne', counter: '51' } },
    { name: 'Thread 2 passe à son tour : 52', text: "Thread 2 obtient L1, lit 51, écrit 52. Le lock a imposé l'<b>exclusion mutuelle</b> : un seul thread à la fois dans la section critique, quel que soit le moment des interruptions.",
      show: ONE, at: { l1: BY2 }, state: { t2: 'on', counter: 'ok' }, badge: { counter: '52', l1: 'tenu' },
      metrics: { 'L1 tenu par': 'Thread 2', counter: ['52', 'good'] } },
    { name: 'Deux locks, deux ordres', text: "Autre programme, deux locks. Thread 1 prend L1 puis L2 ; Thread 2 prend L2 puis L1. Thread 1 prend L1, le timer le coupe, Thread 2 prend L2. Chacun tient son premier lock.",
      show: TWO, at: { l1: BY1, l2: BY2 }, badge: { t1: 'tient L1', t2: 'tient L2' },
      metrics: { 'L1 tenu par': 'Thread 1', 'L2 tenu par': 'Thread 2', counter: '–' } },
    { name: "Deadlock : chacun attend l'autre", text: "Thread 1 demande L2, tenu par Thread 2. Thread 2 demande L1, tenu par Thread 1. Aucun ne rendra son lock avant d'avoir obtenu l'autre : les deux attendent pour toujours. C'est un <b>deadlock</b>.",
      show: TWO, at: { l1: BY1, l2: BY2 }, state: { t1: 'hot', t2: 'hot' }, badge: { t1: 'attend L2', t2: 'attend L1' } },
    { name: 'La parade : le même ordre partout', text: "Si tous les threads prennent toujours L1 avant L2, Thread 2 attend L1 sans rien tenir, Thread 1 obtient L2, finit, rend les deux. L'attente ne peut plus tourner en rond.",
      show: TWO, at: { l1: BY1 }, state: { t1: 'ok', t2: 'off' }, badge: { t1: 'L1 puis L2', t2: 'attend L1' },
      metrics: { 'L2 tenu par': 'Thread 1' } },
  ],
}
}
