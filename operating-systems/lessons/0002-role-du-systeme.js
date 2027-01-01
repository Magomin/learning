// The scene of the lesson. The address 0x200000 is the one of OSTEP, chapter 2; nothing else here is a figure.
// Three layers, top to bottom: the programs (a window each), the OS as one wide band every request crosses, the hardware.
// The memory is a table of cells: step 4 writes in it where each program's 0x200000 really lives. The engine has no chip: the CPU borrows the controller's model.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const DIRECT = ['a>cpu', 'b>mem', 'c>disk']
const program = (c, text) => ({ at: P(c, 0), kind: 'screen', size: 1.15, color: 'blue', text })
window.SCENE = {
  nodes: {
    a: program(-1.8, 'A'), b: program(0, 'B'), c: program(1.8, 'C'),
    os: { at: P(0, 2.9), kind: 'token', size: 1.35, color: 'yellow', text: "Système d'exploitation (OS)" },
    cpu: { at: P(-1.8, 5.9), kind: 'controller', size: 0.9, color: 'grey', label: 'CPU' },
    mem: { at: P(0, 6.5), kind: 'matrix', cw: 138, rows: [['·'], ['·'], ['·']], label: 'Mémoire' },
    disk: { at: P(1.8, 5.9), kind: 'database', size: 0.9, color: 'grey', label: 'Disque' },
  },
  links: [['a', 'cpu'], ['b', 'mem'], ['c', 'disk'], ['a', 'os'], ['b', 'os'], ['c', 'os'], ['os', 'cpu'], ['os', 'mem'], ['os', 'disk']],
  metrics: ["Ce que fait l'OS", 'Mode du processeur'],
  legend: { 'demande': '#1d5fbf' },
  steps: [
    { name: 'Trois programmes, une machine', text: "A, B et C veulent tourner en même temps. La machine n'a qu'<b>un CPU, une mémoire, un disque</b>. Si chacun pilote le matériel lui-même, rien n'empêche A de garder le CPU pour toujours, ni B d'écrire dans la mémoire de C.",
      show: ['cpu', 'mem', 'disk', 'a', 'b', 'c'], state: { cpu: 'hot', disk: 'hot' }, cells: { mem: { '*,0': 'hot' } },
      metrics: { "Ce que fait l'OS": '–', 'Mode du processeur': '–' } },
    { name: "L'OS se met au milieu", text: "Le <b>système d'exploitation</b> (<i>operating system</i>, OS) est le programme placé entre les programmes et le matériel. Plus aucun programme ne touche le matériel directement : tout passe par lui.",
      cut: DIRECT,
      metrics: { "Ce que fait l'OS": 'intermédiaire' } },
    { name: 'Un CPU chacun, en apparence', text: "L'OS fait tourner A un court instant, l'arrête, fait tourner B, puis C, et recommence. C'est assez rapide pour que chacun croie avoir son propre CPU : l'OS <b>virtualise</b> le CPU.",
      cut: DIRECT, state: { cpu: 'on' }, badge: { a: 'tourne', b: 'attend', c: 'attend' }, flow: [{ path: ['a', 'os', 'cpu'], kind: 'demande' }],
      metrics: { "Ce que fait l'OS": 'virtualise le CPU', 'Mode du processeur': 'user' } },
    { name: 'Une mémoire chacun, en apparence', text: "Deux programmes affichent la même adresse, 0x200000, et pourtant chacun y garde sa propre valeur. Chacun a son <i>address space</i> privé, que l'OS fait correspondre à des endroits différents de la vraie mémoire.",
      cut: DIRECT, rows: { mem: [['0x200000 de A'], ['·'], ['0x200000 de B']] }, cells: { mem: { '0,0': 'on', '2,0': 'on' } }, badge: { a: '0x200000', b: '0x200000' },
      metrics: { "Ce que fait l'OS": 'virtualise la RAM' } },
    { name: 'Le disque, lui, se partage', text: "Les fichiers doivent survivre à l'extinction et servir à plusieurs programmes. La partie de l'OS appelée <i>file system</i> décide où chaque fichier va sur le disque et qui a le droit de le lire.",
      cut: DIRECT, state: { disk: 'on' },
      metrics: { "Ce que fait l'OS": 'garde les fichiers' } },
    { name: 'La seule porte : le system call', text: "C veut écrire un fichier. Il ne peut pas : il tourne en <i>user mode</i>. Il fait un <b>system call</b> : une instruction spéciale (<i>trap</i>) saute dans l'OS et passe le processeur en <i>kernel mode</i>. L'OS écrit, puis rend la main à C en user mode.",
      cut: DIRECT, state: { disk: 'on' }, badge: { c: 'write()' }, flow: [{ path: ['c', 'os', 'disk'], kind: 'demande' }],
      metrics: { "Ce que fait l'OS": 'exécute la demande', 'Mode du processeur': 'kernel' } },
    { name: "Et s'il passe outre ?", text: "C tente d'écrire sur le disque sans passer par l'OS. En user mode, le processeur refuse l'instruction et prévient l'OS, qui en général tue le programme. A et B ne s'en aperçoivent même pas.",
      cut: ['a>cpu', 'b>mem', 'c>os'], state: { c: 'hot' }, badge: { c: "tué par l'OS" },
      metrics: { "Ce que fait l'OS": 'protège', 'Mode du processeur': 'user' } },
  ],
}
}
