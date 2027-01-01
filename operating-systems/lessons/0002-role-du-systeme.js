// The scene of the lesson. The address 0x200000 is the one of OSTEP, chapter 2; nothing else here is a figure.
// P(u, v) places a node by its position on screen: u to the right, v downward. The programs are the left column, the hardware the right column, the OS between them.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v) => [(v + u) / 2, (v - u) / 2]
const DIRECT = ['a>cpu', 'b>mem', 'c>disk']
window.SCENE = {
  nodes: {
    cpu: { at: P(8, 0), color: 'grey', label: 'CPU' },
    mem: { at: P(8, 7), color: 'grey', label: 'Mémoire' },
    disk: { at: P(8, 14), kind: 'cylinder', color: 'grey', label: 'Disque' },
    os: { at: P(0, 7), color: 'yellow', size: 1.1, label: "Système d'exploitation (OS)" },
    a: { at: P(-8, 0), kind: 'cell', color: 'blue', text: 'A', label: 'Programme A' },
    b: { at: P(-8, 7), kind: 'cell', color: 'blue', text: 'B', label: 'Programme B' },
    c: { at: P(-8, 14), kind: 'cell', color: 'blue', text: 'C', label: 'Programme C' },
  },
  links: [['a', 'cpu'], ['b', 'mem'], ['c', 'disk'], ['a', 'os'], ['b', 'os'], ['c', 'os'], ['os', 'cpu'], ['os', 'mem'], ['os', 'disk']],
  metrics: ["Ce que fait l'OS", 'Mode du processeur'],
  legend: { 'demande': '#1d5fbf' },
  steps: [
    { name: 'Trois programmes, une machine', text: "A, B et C veulent tourner en même temps. La machine n'a qu'<b>un CPU, une mémoire, un disque</b>. Si chacun pilote le matériel lui-même, rien n'empêche A de garder le CPU pour toujours, ni B d'écrire dans la mémoire de C.",
      show: ['cpu', 'mem', 'disk', 'a', 'b', 'c'], state: { cpu: 'hot', mem: 'hot', disk: 'hot' },
      metrics: { "Ce que fait l'OS": '–', 'Mode du processeur': '–' } },
    { name: "L'OS se met au milieu", text: "Le <b>système d'exploitation</b> (<i>operating system</i>, OS) est le programme placé entre les programmes et le matériel. Plus aucun programme ne touche le matériel directement : tout passe par lui.",
      cut: DIRECT, state: { os: 'on' },
      metrics: { "Ce que fait l'OS": 'intermédiaire' } },
    { name: 'Un CPU chacun, en apparence', text: "L'OS fait tourner A un court instant, l'arrête, fait tourner B, puis C, et recommence. C'est assez rapide pour que chacun croie avoir son propre CPU : l'OS <b>virtualise</b> le CPU.",
      cut: DIRECT, state: { a: 'on', cpu: 'on' }, badge: { a: 'tourne', b: 'attend', c: 'attend' }, flow: [{ path: ['a', 'os', 'cpu'], kind: 'demande' }],
      metrics: { "Ce que fait l'OS": 'virtualise le CPU', 'Mode du processeur': 'user' } },
    { name: 'Une mémoire chacun, en apparence', text: "Deux programmes affichent la même adresse, 0x200000, et pourtant chacun y garde sa propre valeur. Chacun a son <i>address space</i> privé, que l'OS fait correspondre à des endroits différents de la vraie mémoire.",
      cut: DIRECT, state: { mem: 'on' }, badge: { a: '0x200000', b: '0x200000' },
      metrics: { "Ce que fait l'OS": 'virtualise la mémoire' } },
    { name: 'Le disque, lui, se partage', text: "Les fichiers doivent survivre à l'extinction et servir à plusieurs programmes. La partie de l'OS appelée <i>file system</i> décide où chaque fichier va sur le disque et qui a le droit de le lire.",
      cut: DIRECT, state: { disk: 'on' },
      metrics: { "Ce que fait l'OS": 'garde les fichiers' } },
    { name: 'La seule porte : le system call', text: "C veut écrire un fichier. Il ne peut pas : il tourne en <i>user mode</i>. Il fait un <b>system call</b> : une instruction spéciale (<i>trap</i>) saute dans l'OS et passe le processeur en <i>kernel mode</i>. L'OS écrit, puis rend la main à C en user mode.",
      cut: DIRECT, state: { c: 'on', os: 'on', disk: 'on' }, badge: { c: 'write()' }, flow: [{ path: ['c', 'os', 'disk'], kind: 'demande' }],
      metrics: { "Ce que fait l'OS": 'exécute la demande', 'Mode du processeur': 'kernel' } },
    { name: "Et s'il passe outre ?", text: "C tente d'écrire sur le disque sans passer par l'OS. En user mode, le processeur refuse l'instruction et prévient l'OS, qui en général tue le programme. A et B ne s'en aperçoivent même pas.",
      cut: ['a>cpu', 'b>mem', 'c>os'], state: { c: 'hot' }, badge: { c: "tué par l'OS" },
      metrics: { "Ce que fait l'OS": 'protège', 'Mode du processeur': 'user' } },
  ],
}
}
