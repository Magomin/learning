// The scene of the lesson: the trace of OSTEP, chapter 26, figure 26.7. counter starts at 50, each thread adds 1, and the result is 51.
// The picture follows that figure: each thread is a table of its three instructions with the value of its register, filled as it runs.
// A thread keeps one colour through the scene (Thread 1 blue, Thread 2 green); the chip « sur le CPU » moves under the one that runs.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const L = P(-1.28, 5.2), R = P(1.28, 5.2), CPU1 = P(-1.28, 7), CPU2 = P(1.28, 7)
const trace = (a = '', b = '', c = '') => [['lire', a], ['ajouter', b], ['écrire', c]]
const done = (n, tint) => Object.fromEntries([0, 1, 2].slice(0, n).map((r) => [r + ',*', tint]))
const PAUSED = trace('eax = 50', 'eax = 51', 'à faire'), FULL = trace('eax = 50', 'eax = 51', '51 écrit')
const IDLE = ['counter', 't1', 't2']
window.SCENE = {
  nodes: {
    counter: { at: P(0, 0), kind: 'matrix', cw: 64, rows: [[50]], label: 'counter' },
    t1: { at: L, kind: 'matrix', cw: 84, rows: trace(), label: 'Thread 1' },
    t2: { at: R, kind: 'matrix', cw: 84, rows: trace(), label: 'Thread 2' },
    cpu: { at: CPU1, kind: 'token', color: 'grey', text: 'sur le CPU' },
  },
  links: [['counter', 't1', 'both'], ['counter', 't2', 'both']],
  metrics: ['Sur le CPU', 'Instruction', 'counter'],
  legend: { 'lit': '#9a9a9a', 'écrit': '#0a0a0a' },
  steps: [
    { name: 'Deux threads, un compteur', text: "Deux <i>threads</i> du même programme exécutent chacun <code>counter = counter + 1</code>. counter vaut 50 : tu attends 52. Mais cette ligne n'est pas une instruction, c'en est trois : lire counter dans un registre (eax), ajouter 1 au registre, réécrire le registre dans counter.",
      show: IDLE,
      metrics: { 'Sur le CPU': '–', Instruction: '–', counter: '50' } },
    { name: 'Thread 1 lit 50', text: "Première instruction de Thread 1 : il copie counter dans son registre. Chaque thread a ses propres registres ; seule la mémoire est partagée.",
      rows: { t1: trace('eax = 50') }, cells: { t1: done(1, 'on') }, flow: [{ path: ['counter', 't1'], kind: 'lit' }],
      metrics: { 'Sur le CPU': 'Thread 1', Instruction: 'lire' } },
    { name: 'Thread 1 ajoute 1', text: "Deuxième instruction : le registre passe à 51. La mémoire, elle, contient toujours 50 : le résultat n'existe encore que dans le registre de Thread 1.",
      rows: { t1: trace('eax = 50', 'eax = 51') }, cells: { t1: done(2, 'on') },
      metrics: { Instruction: 'ajouter 1' } },
    { name: 'Le timer coupe Thread 1', text: "Juste avant la troisième instruction, le timer interrompt. L'OS sauve les registres de Thread 1, avec son 51, et donne le CPU à Thread 2. Rien n'interdit un context switch à cet endroit.",
      at: { cpu: CPU2 }, rows: { t1: PAUSED }, cells: { t1: done(2, 'on') },
      metrics: { 'Sur le CPU': 'Thread 2', Instruction: '–' } },
    { name: 'Thread 2 lit 50, lui aussi', text: "Thread 2 lit counter : toujours 50, puisque Thread 1 n'a rien écrit. Il part du même point de départ que lui.",
      at: { cpu: CPU2 }, rows: { t1: PAUSED, t2: trace('eax = 50') }, cells: { t1: done(2, 'on'), t2: done(1, 'ok') }, flow: [{ path: ['counter', 't2'], kind: 'lit' }],
      metrics: { Instruction: 'lire' } },
    { name: 'Thread 2 écrit 51', text: "Il ajoute 1 et réécrit : counter vaut 51. Jusque-là tout est juste, un thread a bien ajouté 1.",
      at: { cpu: CPU2 }, rows: { counter: [[51]], t1: PAUSED, t2: FULL }, cells: { t1: done(2, 'on'), t2: done(3, 'ok') }, flow: [{ path: ['t2', 'counter'], kind: 'écrit' }],
      metrics: { Instruction: '+1, écrire', counter: '51' } },
    { name: 'Thread 1 reprend et écrit 51', text: "Thread 1 retrouve ses registres et exécute l'instruction qui lui restait : écrire eax, c'est-à-dire 51. Il écrase 51 par 51.",
      rows: { counter: [[51]], t1: FULL, t2: FULL }, cells: { counter: { '0,0': 'hot' }, t1: done(3, 'on'), t2: done(3, 'ok') }, flow: [{ path: ['t1', 'counter'], kind: 'écrit' }],
      metrics: { 'Sur le CPU': 'Thread 1', Instruction: 'écrire' } },
    { name: 'Une mise à jour perdue', text: "Deux additions, et counter n'a avancé que de 1. C'est une <b>race condition</b> : le résultat dépend du moment où tombe l'interruption. Le plus souvent le programme donne 52, parfois 51. Ces trois instructions forment une <b>section critique</b> : un seul thread à la fois devrait s'y trouver.",
      show: IDLE, rows: { counter: [[51]], t1: FULL, t2: FULL }, cells: { counter: { '0,0': 'hot' }, t1: done(3, 'on'), t2: done(3, 'ok') }, badge: { counter: '51 au lieu de 52' },
      metrics: { 'Sur le CPU': '–', Instruction: '–', counter: ['51', 'bad'] } },
  ],
}
}
