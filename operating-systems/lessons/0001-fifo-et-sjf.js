// The scene of the lesson. The three jobs and their figures are the example of OSTEP, chapter 7.
// The picture: the three jobs as chips, in the order they will run, and the CPU's time as a bar chart, one bar per job along the seconds, one colour per job.
// One chart per policy, so that step 7 shows FIFO and SJF one above the other; « late » is the chart of the last step, where B and C arrive after A started.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const SLOT = [P(-1.7, 0), P(0, 0), P(1.7, 0)]
const chart = (r, label, ticks) => ({ at: P(0, r), kind: 'chart', w: 8.5, h: 1.7, x: [0, 120], y: [0, 2.1], ticks: { x: ticks }, label })
const COLOR = { A: 'red', B: 'blue', C: 'green' }
const run = (job, from, to) => ({ bar: [(from + to) / 2, 1], width: to - from, color: COLOR[job], label: job })
const FIFO = [run('A', 0, 100), run('B', 100, 110), run('C', 110, 120)], SJF = [run('B', 0, 10), run('C', 10, 20), run('A', 20, 120)]
const JOBS = ['a', 'b', 'c'], SHORT_FIRST = { b: SLOT[0], c: SLOT[1], a: SLOT[2] }
window.SCENE = {
  nodes: {
    a: { at: SLOT[0], kind: 'token', color: 'red', text: 'A', label: '100 s' },
    b: { at: SLOT[1], kind: 'token', color: 'blue', text: 'B', label: '10 s' },
    c: { at: SLOT[2], kind: 'token', color: 'green', text: 'C', label: '10 s' },
    fifo: chart(5, 'FIFO : le CPU, seconde par seconde', [0, 100, 120]),
    late: chart(5, 'SJF, B et C arrivés trop tard', [0, 100, 120]),
    sjf: chart(9, 'SJF : le CPU, seconde par seconde', [0, 20, 120]),
  },
  metrics: ['Politique', 'Temps écoulé', 'Temps de rotation moyen'],
  steps: [
    { name: 'Trois jobs, un CPU', text: 'A, B et C arrivent presque en même temps, A juste avant. A a besoin de 100 s de CPU, B et C de 10 s chacun. Le CPU n\'en exécute qu\'un à la fois.',
      show: [...JOBS, 'fifo'],
      metrics: { Politique: '–', 'Temps écoulé': '0 s', 'Temps de rotation moyen': '–' } },
    { name: 'FIFO : A passe d\'abord', text: '<b>FIFO</b> (premier arrivé, premier servi) prend les jobs dans l\'ordre d\'arrivée. A occupe le CPU pendant 100 s ; B et C attendent derrière.',
      show: [...JOBS, 'fifo'], chart: { fifo: FIFO.slice(0, 1) }, badge: { a: 'sur le CPU', b: 'attend', c: 'attend' },
      metrics: { Politique: 'FIFO' } },
    { name: 'B a attendu 100 s', text: 'A finit à 100 s. B, qui ne demandait que 10 s, commence seulement maintenant et finira à 110 s.',
      show: [...JOBS, 'fifo'], chart: { fifo: FIFO.slice(0, 2) }, badge: { a: 'fini à 100 s', b: 'sur le CPU', c: 'attend' },
      metrics: { 'Temps écoulé': '100 s' } },
    { name: 'Moyenne : 110 s', text: 'Le <b>temps de rotation</b> d\'un job va de son arrivée à sa fin. Ici : (100 + 110 + 120) / 3 = 110 s. Deux petits jobs coincés derrière un gros, c\'est l\'<i>effet de convoi</i>.',
      show: [...JOBS, 'fifo'], chart: { fifo: FIFO }, badge: { a: '100 s', b: '110 s', c: '120 s' },
      metrics: { 'Temps écoulé': '120 s', 'Temps de rotation moyen': ['110 s', 'bad'] } },
    { name: 'SJF : le plus court d\'abord', text: 'On recommence avec <b>SJF</b> (<i>shortest job first</i>) : le CPU prend toujours le job le plus court. B et C passent devant A.',
      show: [...JOBS, 'fifo', 'sjf'], at: SHORT_FIRST, chart: { fifo: FIFO },
      metrics: { Politique: 'SJF', 'Temps écoulé': '0 s', 'Temps de rotation moyen': '–' } },
    { name: 'B et C sortent vite', text: 'B finit à 10 s, C à 20 s. A commence à 20 s au lieu de 0 : il ne perd que 20 s, alors que B et C en gagnent 100 chacun.',
      show: [...JOBS, 'fifo', 'sjf'], at: SHORT_FIRST, chart: { fifo: FIFO, sjf: SJF.slice(0, 2) }, badge: { b: 'fini à 10 s', c: 'fini à 20 s', a: 'sur le CPU' },
      metrics: { 'Temps écoulé': '20 s' } },
    { name: 'Moyenne : 50 s', text: '(10 + 20 + 120) / 3 = 50 s. Le même travail, le même CPU, la même durée totale : seul l\'ordre a changé, et la moyenne est divisée par plus de deux.',
      show: [...JOBS, 'fifo', 'sjf'], at: SHORT_FIRST, chart: { fifo: FIFO, sjf: SJF }, badge: { b: '10 s', c: '20 s', a: '120 s' },
      metrics: { 'Temps écoulé': '120 s', 'Temps de rotation moyen': ['50 s', 'good'] } },
    { name: 'La limite de SJF', text: 'SJF suppose qu\'on connaît la durée de chaque job à l\'avance et que tous sont là au départ. Si B et C arrivent juste après que A a commencé, ils attendent quand même : SJF n\'interrompt pas un job en cours.',
      show: [...JOBS, 'late'], chart: { late: [...FIFO, { text: [3, 1.8], label: '↓ B et C arrivent', anchor: 'start' }] }, badge: { a: 'sur le CPU', b: 'trop tard', c: 'trop tard' },
      metrics: { 'Temps écoulé': '10 s', 'Temps de rotation moyen': '–' } },
  ],
}
}
