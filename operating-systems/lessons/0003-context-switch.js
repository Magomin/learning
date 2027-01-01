// The scene of the lesson: the protocol of OSTEP, chapter 6, figure 6.3 (a timer interrupt, then a switch from A to B). The timings of the last step are from the same chapter.
// The picture: the CPU is its one set of registers, a table whose lines say whose values it holds. Under the OS, one table per process (its PCB) keeps the values of the one that is not running.
// A process keeps one colour: A blue, B green, on its window and on its values wherever they are. The link between the CPU and the OS carries the control.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const values = (title, of) => [[title], [of ? 'PC de ' + of : '–'], [of ? 'registres de ' + of : '–']]
const card = (c, r, title, of) => ({ at: P(c, r), kind: 'matrix', cw: 134, rows: values(title, of) })
const HELD = (tint) => ({ '1,0': tint, '2,0': tint })
const KERNEL = values('CPU', "l'OS")
window.SCENE = {
  nodes: {
    pa: { at: P(-1.95, 0), kind: 'screen', color: 'blue', text: 'A', label: 'Process A' },
    cpu: card(0, 0, 'CPU', 'A'),
    pb: { at: P(1.95, 0), kind: 'screen', color: 'green', text: 'B', label: 'Process B' },
    os: { at: P(0, 3.7), kind: 'token', size: 1.4, color: 'yellow', text: 'OS : un PCB par process' },
    pcbA: card(-1.05, 6.2, 'PCB de A'),
    pcbB: card(1.05, 6.2, 'PCB de B', 'B'),
  },
  links: [['cpu', 'os', 'both']],
  metrics: ['Le CPU exécute', 'Process A', 'Process B'],
  legend: { 'le contrôle change de mains': '#1d5fbf' },
  steps: [
    { name: 'Un CPU, deux process', text: "Un <b>process</b> est un programme en train de tourner : sa mémoire, plus les valeurs des registres du CPU, dont le <i>program counter</i> (PC), l'adresse de sa prochaine instruction. Le CPU n'a qu'un jeu de registres, et c'est A qui l'occupe. Comment faire tourner B sans perdre où en était A ?",
      cells: { cpu: HELD('on'), pcbB: HELD('ok') }, badge: { pa: 'running', pb: 'ready' },
      metrics: { 'Le CPU exécute': 'A', 'Process A': 'running', 'Process B': 'ready' } },
    { name: 'Le timer interrompt A', text: "A ne rend pas le CPU de lui-même. Un <i>timer</i>, armé par l'OS, interrompt le CPU toutes les quelques millisecondes. Le matériel met alors les registres de A à l'abri, passe en <i>kernel mode</i> et saute dans le code de l'OS.",
      cells: { cpu: HELD('hot'), pcbB: HELD('ok') }, badge: { cpu: 'timer interrupt' }, flow: [{ path: ['cpu', 'os'], kind: 'le contrôle change de mains' }],
      metrics: { 'Le CPU exécute': "l'OS" } },
    { name: "L'OS range le contexte de A", text: "L'OS décide de passer à B. Il sauve les registres de A dans la structure qu'il tient pour chaque process (souvent appelée PCB, <i>process control block</i>). A n'est pas fini : il est seulement mis de côté.",
      rows: { cpu: KERNEL, pcbA: values('PCB de A', 'A') }, cells: { pcbA: HELD('on'), pcbB: HELD('ok') }, badge: { pa: 'sauvé' },
      metrics: { 'Process A': 'ready' } },
    { name: "L'OS charge celui de B", text: "Il relit dans la structure de B les valeurs que B avait quand il a été arrêté, et les remet dans les registres du CPU. Sauver l'un, restaurer l'autre : c'est le <b>context switch</b>.",
      rows: { cpu: values('CPU', 'B'), pcbA: values('PCB de A', 'A') }, cells: { cpu: HELD('ok'), pcbA: HELD('on') }, badge: { cpu: 'restauré' } },
    { name: 'Retour en user mode', text: "L'OS exécute <i>return-from-trap</i> : le processeur repasse en user mode et reprend au PC restauré, celui de B. B continue comme s'il n'avait jamais été arrêté.",
      rows: { cpu: values('CPU', 'B'), pcbA: values('PCB de A', 'A') }, cells: { cpu: HELD('ok'), pcbA: HELD('on') }, badge: { pa: 'ready', pb: 'B reprend' }, flow: [{ path: ['os', 'cpu'], kind: 'le contrôle change de mains' }],
      metrics: { 'Le CPU exécute': 'B', 'Process B': 'running' } },
    { name: 'Plus tard, le chemin inverse', text: "Au timer suivant, même opération dans l'autre sens. A retrouve exactement son PC et ses registres : il n'a rien vu. C'est ce qui donne à chaque process l'illusion d'avoir le CPU pour lui seul.",
      rows: { pcbA: values('PCB de A', 'A') }, cells: { cpu: HELD('on'), pcbB: HELD('ok') }, badge: { pa: 'A reprend', pb: 'sauvé' },
      metrics: { 'Le CPU exécute': 'A', 'Process A': 'running', 'Process B': 'ready' } },
    { name: 'Ce que ça coûte', text: "Pendant un switch, ni A ni B n'avance. Mesuré en 1996 sur un processeur à 200 MHz : environ 6 microsecondes par context switch ; moins d'une microseconde sur une machine actuelle. S'y ajoute un coût caché : les caches du CPU sont remplis des données de l'ancien process.",
      rows: { cpu: KERNEL, pcbA: values('PCB de A', 'A') }, cells: { cpu: HELD('hot'), pcbA: HELD('on'), pcbB: HELD('ok') }, badge: { cpu: '6 µs en 1996', pa: 'arrêté', pb: 'arrêté' } },
  ],
}
}
