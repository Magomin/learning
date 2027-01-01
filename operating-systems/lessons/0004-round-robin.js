// The scene of the lesson. A, B and C are the three jobs of lesson 0001 (OSTEP, chapter 7); their round-robin schedule with a 10 s slice is computed here.
// D, E and F are the three 5 s jobs of OSTEP section 7.7 (the book calls them A, B and C), with its 1 s slice and its figures.
// Same picture as lesson 0001: the jobs as chips, and the CPU's time as a bar chart, one bar per slice, one colour per job.
// Three charts share one place: « long » for A, B and C (120 s), « equal » for D, E and F (15 s), « cost » for the last step (slices of 10 ms, switches of 1 ms, in red).
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const SLOT = [P(-1.7, 0), P(0, 0), P(1.7, 0)]
const chart = (label, end, ticks) => ({ at: P(0, 5), kind: 'chart', w: 8.5, h: 1.7, x: [0, end], y: [0, 2.1], ticks: { x: ticks }, label })
const COLOR = { A: 'red', B: 'blue', C: 'green', D: 'yellow', E: 'grey', F: 'white' }
const run = (job, from, to, label = job) => ({ bar: [(from + to) / 2, 1], width: to - from, color: COLOR[job], label })
const RR = [run('A', 0, 10), run('B', 10, 20), run('C', 20, 30), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => run('A', n * 10, n * 10 + 10))]
const SWITCH = [10, 21, 32].map((t) => ({ bar: [t + 0.5, 1], width: 1, color: 'ink' }))
const LONG = ['a', 'b', 'c', 'long'], EQUAL = ['d', 'e', 'f', 'equal']
window.SCENE = {
  nodes: {
    a: { at: SLOT[0], kind: 'token', color: 'red', text: 'A', label: '100 s' },
    b: { at: SLOT[1], kind: 'token', color: 'blue', text: 'B', label: '10 s' },
    c: { at: SLOT[2], kind: 'token', color: 'green', text: 'C', label: '10 s' },
    d: { at: SLOT[0], kind: 'token', color: 'yellow', text: 'D', label: '5 s' },
    e: { at: SLOT[1], kind: 'token', color: 'grey', text: 'E', label: '5 s' },
    f: { at: SLOT[2], kind: 'token', color: 'white', text: 'F', label: '5 s' },
    long: chart('le CPU, seconde par seconde', 120, [0, 10, 20, 30, 100, 120]),
    equal: chart('le CPU, seconde par seconde', 15, [0, 5, 10, 15]),
    cost: chart('le CPU, en millisecondes', 43, [0, 11, 22, 33]),
  },
  metrics: ['Politique', 'Temps de réponse moyen', 'Temps de rotation moyen'],
  steps: [
    { name: 'FIFO : C attend 110 s', text: "La leçon précédente mesurait quand un job <b>finit</b>. Devant un écran, tu veux surtout qu'il <b>commence</b>. Le <b>temps de réponse</b> (<i>response time</i>) va de l'arrivée d'un job à son premier passage sur le CPU. Avec FIFO : 0, 100 et 110 s, soit 70 s en moyenne.",
      show: LONG, chart: { long: [run('A', 0, 100), run('B', 100, 110), run('C', 110, 120)] }, badge: { a: 'début 0 s', b: 'début 100 s', c: 'début 110 s' },
      metrics: { Politique: 'FIFO', 'Temps de réponse moyen': ['70 s', 'bad'], 'Temps de rotation moyen': '110 s' } },
    { name: 'Round robin : une tranche chacun', text: "<b>Round robin</b> (RR) ne laisse pas un job aller au bout : il lui donne une tranche de temps (<i>time slice</i>), puis passe au suivant de la file. Ici la tranche est de 10 s. A prend la première.",
      show: LONG, chart: { long: RR.slice(0, 1) }, badge: { a: 'tranche de 10 s' },
      metrics: { Politique: 'RR, 10 s', 'Temps de réponse moyen': '–', 'Temps de rotation moyen': '–' } },
    { name: '10 s : A retourne en queue', text: "Le timer interrompt A au bout de sa tranche : context switch. A repart au bout de la file avec 90 s de travail restant, et B commence à 10 s au lieu de 100.",
      show: LONG, chart: { long: RR.slice(0, 2) }, badge: { a: 'reste 90 s', b: 'sur le CPU', c: 'attend' } },
    { name: '20 s : B a fini', text: "B n'avait besoin que de 10 s : une tranche lui suffit, il sort à 20 s. C prend le CPU à son tour.",
      show: LONG, chart: { long: RR.slice(0, 3) }, badge: { a: 'reste 90 s', b: 'fini à 20 s', c: 'sur le CPU' } },
    { name: '30 s : tout le monde a commencé', text: "C sort à 30 s. Les trois jobs ont eu leur premier passage à 0, 10 et 20 s : (0 + 10 + 20) / 3 = 10 s de temps de réponse moyen, au lieu de 70.",
      show: LONG, chart: { long: RR.slice(0, 4) }, badge: { a: 'sur le CPU', b: 'fini à 20 s', c: 'fini à 30 s' },
      metrics: { 'Temps de réponse moyen': ['10 s', 'good'] } },
    { name: '120 s : le bilan', text: "A, resté seul, enchaîne ses tranches et finit à 120 s. Temps de rotation moyen : (120 + 20 + 30) / 3 = 56,7 s. FIFO donnait 110 s, SJF 50 s. RR fait presque aussi bien que SJF sans connaître la durée des jobs.",
      show: LONG, chart: { long: RR }, badge: { b: '20 s', c: '30 s', a: '120 s' },
      metrics: { 'Temps de rotation moyen': '56,7 s' } },
    { name: 'Autre cas : trois jobs égaux', text: "Trois jobs de 5 s chacun, arrivés ensemble. Les passer l'un après l'autre, en entier, les fait finir à 5, 10 et 15 s : 10 s de temps de rotation moyen.",
      show: EQUAL, chart: { equal: [run('D', 0, 5), run('E', 5, 10), run('F', 10, 15)] }, badge: { d: '5 s', e: '10 s', f: '15 s' },
      metrics: { Politique: 'à la suite', 'Temps de réponse moyen': '5 s', 'Temps de rotation moyen': '10 s' } },
    { name: 'RR les étire tous', text: "Avec RR et une tranche de 1 s, chacun avance d'une seconde à tour de rôle. Le temps de réponse tombe à (0 + 1 + 2) / 3 = 1 s, mais personne ne finit avant la fin : 13, 14 et 15 s, soit 14 s en moyenne. Partager équitablement retarde toutes les fins.",
      show: EQUAL, chart: { equal: Array.from({ length: 15 }, (_, t) => run('DEF'[t % 3], t, t + 1)) }, badge: { d: '13 s', e: '14 s', f: '15 s' },
      metrics: { Politique: 'RR, 1 s', 'Temps de réponse moyen': ['1 s', 'good'], 'Temps de rotation moyen': ['14 s', 'bad'] } },
    { name: 'Choisir la tranche', text: "Chaque changement de job coûte un context switch. Avec une tranche de 10 ms et un switch de 1 ms, environ 10 % du temps est perdu ; avec 100 ms, moins de 1 %. Une tranche courte rend le système réactif, une tranche longue gaspille moins : c'est un compromis.",
      show: ['d', 'e', 'f', 'cost'], chart: { cost: [run('D', 0, 10), run('E', 11, 21), run('F', 22, 32), run('D', 33, 43), ...SWITCH, { text: [10.5, 1.8], label: '↓ switch : 1 ms', anchor: 'start' }] },
      metrics: { Politique: 'RR, ? ms', 'Temps de réponse moyen': '–', 'Temps de rotation moyen': '–' } },
  ],
}
}
