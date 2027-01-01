// The scene of the lesson: the trace of OSTEP, chapter 26, figure 26.7. counter starts at 50, each thread adds 1, and the result is 51.
// P(u, v) places a node by its position on screen: u to the right, v downward.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v) => [(v + u) / 2, (v - u) / 2]
window.SCENE = {
  nodes: {
    counter: { at: P(0, 0), color: 'yellow', label: 'counter' },
    t1: { at: P(-6, 7), color: 'blue', label: 'Thread 1' },
    t2: { at: P(6, 7), color: 'green', label: 'Thread 2' },
  },
  links: [['counter', 't1', 'both'], ['counter', 't2', 'both']],
  metrics: ['Sur le CPU', 'Instruction', 'counter'],
  legend: { 'lit': '#1d5fbf', 'écrit': '#c4242a' },
  steps: [
    { name: 'Deux threads, un compteur', text: "Deux <i>threads</i> du même programme exécutent chacun <code>counter = counter + 1</code>. counter vaut 50 : tu attends 52. Mais cette ligne n'est pas une instruction, c'en est trois : lire counter dans un registre (eax), ajouter 1 au registre, réécrire le registre dans counter.",
      badge: { counter: '50' },
      metrics: { 'Sur le CPU': '–', Instruction: '–', counter: '50' } },
    { name: 'Thread 1 lit 50', text: "Première instruction de Thread 1 : il copie counter dans son registre. Chaque thread a ses propres registres ; seule la mémoire est partagée.",
      state: { t1: 'on' }, badge: { counter: '50', t1: 'eax = 50' }, flow: [{ path: ['counter', 't1'], kind: 'lit' }],
      metrics: { 'Sur le CPU': 'Thread 1', Instruction: 'lire' } },
    { name: 'Thread 1 ajoute 1', text: "Deuxième instruction : le registre passe à 51. La mémoire, elle, contient toujours 50 : le résultat n'existe encore que dans le registre de Thread 1.",
      state: { t1: 'on' }, badge: { counter: '50', t1: 'eax = 51' },
      metrics: { Instruction: 'ajouter 1' } },
    { name: 'Le timer coupe Thread 1', text: "Juste avant la troisième instruction, le timer interrompt. L'OS sauve les registres de Thread 1, avec son 51, et donne le CPU à Thread 2. Rien n'interdit un context switch à cet endroit.",
      state: { t1: 'off', t2: 'on' }, badge: { counter: '50', t1: 'eax = 51, sauvé' },
      metrics: { 'Sur le CPU': 'Thread 2', Instruction: '–' } },
    { name: 'Thread 2 lit 50, lui aussi', text: "Thread 2 lit counter : toujours 50, puisque Thread 1 n'a rien écrit. Il part du même point de départ que lui.",
      state: { t1: 'off', t2: 'on' }, badge: { counter: '50', t1: 'eax = 51, sauvé', t2: 'eax = 50' }, flow: [{ path: ['counter', 't2'], kind: 'lit' }],
      metrics: { Instruction: 'lire' } },
    { name: 'Thread 2 écrit 51', text: "Il ajoute 1 et réécrit : counter vaut 51. Jusque-là tout est juste, un thread a bien ajouté 1.",
      state: { t1: 'off', t2: 'on' }, badge: { counter: '51', t1: 'eax = 51, sauvé', t2: 'eax = 51' }, flow: [{ path: ['t2', 'counter'], kind: 'écrit' }],
      metrics: { Instruction: 'ajouter 1, écrire', counter: '51' } },
    { name: 'Thread 1 reprend et écrit 51', text: "Thread 1 retrouve ses registres et exécute l'instruction qui lui restait : écrire eax, c'est-à-dire 51. Il écrase 51 par 51.",
      state: { t1: 'on', counter: 'hot' }, badge: { counter: '51', t1: 'eax = 51' }, flow: [{ path: ['t1', 'counter'], kind: 'écrit' }],
      metrics: { 'Sur le CPU': 'Thread 1', Instruction: 'écrire' } },
    { name: 'Une mise à jour perdue', text: "Deux additions, et counter n'a avancé que de 1. C'est une <b>race condition</b> : le résultat dépend du moment où tombe l'interruption. Le plus souvent le programme donne 52, parfois 51. Ces trois instructions forment une <b>section critique</b> : un seul thread à la fois devrait s'y trouver.",
      state: { counter: 'hot' }, badge: { counter: '51 au lieu de 52' },
      metrics: { 'Sur le CPU': '–', Instruction: '–', counter: ['51', 'bad'] } },
  ],
}
}
