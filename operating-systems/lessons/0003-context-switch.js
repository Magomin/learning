// The scene of the lesson: the protocol of OSTEP, chapter 6, figure 6.3 (a timer interrupt, then a switch from A to B). The timings of the last step are from the same chapter.
// P(u, v, z) places a node by its position on screen: u to the right, v downward, z up. A process's context is a cell that travels between its own slab and the CPU.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v, z = 0) => [(v + u) / 2, (v - u) / 2, z]
const ON = P(0, 0, 0.7)
window.SCENE = {
  nodes: {
    cpu: { at: P(0, 0), color: 'grey', label: 'CPU' },
    os: { at: P(0, 9), color: 'yellow', label: 'OS' },
    procA: { at: P(-6, 5), kind: 'slab', color: 'blue', label: 'Process A' },
    procB: { at: P(6, 5), kind: 'slab', color: 'green', label: 'Process B' },
    ctxA: { at: P(-6, 5, 0.15), kind: 'cell', color: 'blue', text: 'A' },
    ctxB: { at: P(6, 5, 0.15), kind: 'cell', color: 'green', text: 'B' },
  },
  metrics: ['Le CPU exécute', 'Process A', 'Process B'],
  legend: { 'le contrôle change de mains': '#1d5fbf' },
  steps: [
    { name: 'Un CPU, deux process', text: "Un <b>process</b> est un programme en train de tourner : sa mémoire, plus les valeurs des registres du CPU, dont le <i>program counter</i> (PC), l'adresse de sa prochaine instruction. Le CPU n'a qu'un jeu de registres, et c'est A qui l'occupe. Comment faire tourner B sans perdre où en était A ?",
      at: { ctxA: ON }, state: { ctxA: 'on' }, badge: { ctxA: 'PC et registres de A', ctxB: 'registres de B' },
      metrics: { 'Le CPU exécute': 'A', 'Process A': 'running', 'Process B': 'ready' } },
    { name: 'Le timer interrompt A', text: "A ne rend pas le CPU de lui-même. Un <i>timer</i>, armé par l'OS, interrompt le CPU toutes les quelques millisecondes. Le matériel met alors les registres de A à l'abri, passe en <i>kernel mode</i> et saute dans le code de l'OS.",
      at: { ctxA: ON }, state: { ctxA: 'hot' }, badge: { ctxA: 'timer interrupt' }, flow: [{ path: ['cpu', 'os'], kind: 'le contrôle change de mains' }],
      metrics: { 'Le CPU exécute': "l'OS" } },
    { name: "L'OS range le contexte de A", text: "L'OS décide de passer à B. Il sauve les registres de A dans la structure qu'il tient pour chaque process (souvent appelée PCB, <i>process control block</i>). A n'est pas fini : il est seulement mis de côté.",
      state: { os: 'on' }, badge: { ctxA: 'sauvé' },
      metrics: { 'Process A': 'ready' } },
    { name: "L'OS charge celui de B", text: "Il relit dans la structure de B les valeurs que B avait quand il a été arrêté, et les remet dans les registres du CPU. Sauver l'un, restaurer l'autre : c'est le <b>context switch</b>.",
      at: { ctxB: ON }, state: { os: 'on', ctxB: 'on' }, badge: { ctxB: 'restauré' } },
    { name: 'Retour en user mode', text: "L'OS exécute <i>return-from-trap</i> : le processeur repasse en user mode et reprend au PC restauré, celui de B. B continue comme s'il n'avait jamais été arrêté.",
      at: { ctxB: ON }, state: { ctxB: 'ok' }, badge: { ctxB: 'B reprend' }, flow: [{ path: ['os', 'cpu'], kind: 'le contrôle change de mains' }],
      metrics: { 'Le CPU exécute': 'B', 'Process B': 'running' } },
    { name: 'Plus tard, le chemin inverse', text: "Au timer suivant, même opération dans l'autre sens. A retrouve exactement son PC et ses registres : il n'a rien vu. C'est ce qui donne à chaque process l'illusion d'avoir le CPU pour lui seul.",
      at: { ctxA: ON }, state: { ctxA: 'ok' }, badge: { ctxA: 'A reprend', ctxB: 'sauvé' },
      metrics: { 'Le CPU exécute': 'A', 'Process A': 'running', 'Process B': 'ready' } },
    { name: 'Ce que ça coûte', text: "Pendant un switch, ni A ni B n'avance. Mesuré en 1996 sur un processeur à 200 MHz : environ 6 microsecondes par context switch ; moins d'une microseconde sur une machine actuelle. S'y ajoute un coût caché : les caches du CPU sont remplis des données de l'ancien process.",
      at: { ctxA: ON }, state: { os: 'hot' }, badge: { os: "6 µs en 1996, moins de 1 µs aujourd'hui" } },
  ],
}
}
