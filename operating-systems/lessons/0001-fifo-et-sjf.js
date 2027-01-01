// The scene of the lesson. The three jobs and their figures are the example of OSTEP, chapter 7.
// Every place sits on the line x + y = 6, which is a horizontal line on screen: the queue on the left, the CPU, then the finished jobs.
{ // a block, so that these names stay out of the page: the home loads several scene files
const Q = [[4, 2], [2.6, 3.4], [1.2, 4.8]], CPU = [6, 0, 0.7], OUT = [[8.2, -2.2], [9.5, -3.5], [10.8, -4.8]]
window.SCENE = {
  nodes: {
    cpu: { at: [6, 0], color: 'grey', label: 'CPU' },
    a: { at: Q[0], kind: 'cell', color: 'red', text: 'A', label: '100 s' },
    b: { at: Q[1], kind: 'cell', color: 'blue', text: 'B', label: '10 s' },
    c: { at: Q[2], kind: 'cell', color: 'green', text: 'C', label: '10 s' },
  },
  metrics: ['Politique', 'Temps écoulé', 'Temps de rotation moyen'],
  steps: [
    { name: 'Trois jobs, un CPU', text: 'A, B et C arrivent presque en même temps, A juste avant. A a besoin de 100 s de CPU, B et C de 10 s chacun. Le CPU n\'en exécute qu\'un à la fois.',
      metrics: { Politique: '–', 'Temps écoulé': '0 s', 'Temps de rotation moyen': '–' } },
    { name: 'FIFO : A passe d\'abord', text: '<b>FIFO</b> (premier arrivé, premier servi) prend les jobs dans l\'ordre d\'arrivée. A occupe le CPU pendant 100 s ; B et C attendent derrière.',
      at: { a: CPU, b: Q[0], c: Q[1] }, state: { a: 'on' }, badge: { b: 'attend', c: 'attend' },
      metrics: { Politique: 'FIFO' } },
    { name: 'B a attendu 100 s', text: 'A finit à 100 s. B, qui ne demandait que 10 s, commence seulement maintenant et finira à 110 s.',
      at: { a: OUT[0], b: CPU, c: Q[0] }, state: { b: 'on' }, badge: { a: 'fini à 100 s', c: 'attend' },
      metrics: { 'Temps écoulé': '100 s' } },
    { name: 'Moyenne : 110 s', text: 'Le <b>temps de rotation</b> d\'un job va de son arrivée à sa fin. Ici : (100 + 110 + 120) / 3 = 110 s. Deux petits jobs coincés derrière un gros, c\'est l\'<i>effet de convoi</i>.',
      at: { a: OUT[0], b: OUT[1], c: OUT[2] }, badge: { a: '100 s', b: '110 s', c: '120 s' }, state: { b: 'hot', c: 'hot' },
      metrics: { 'Temps écoulé': '120 s', 'Temps de rotation moyen': ['110 s', 'bad'] } },
    { name: 'SJF : le plus court d\'abord', text: 'On recommence avec <b>SJF</b> (<i>shortest job first</i>) : le CPU prend toujours le job le plus court. B et C passent devant A.',
      at: { b: Q[0], c: Q[1], a: Q[2] },
      metrics: { Politique: 'SJF', 'Temps écoulé': '0 s', 'Temps de rotation moyen': '–' } },
    { name: 'B et C sortent vite', text: 'B finit à 10 s, C à 20 s. A commence à 20 s au lieu de 0 : il ne perd que 20 s, alors que B et C en gagnent 100 chacun.',
      at: { b: OUT[0], c: OUT[1], a: CPU }, state: { a: 'on' }, badge: { b: 'fini à 10 s', c: 'fini à 20 s' },
      metrics: { 'Temps écoulé': '20 s' } },
    { name: 'Moyenne : 50 s', text: '(10 + 20 + 120) / 3 = 50 s. Le même travail, le même CPU, la même durée totale : seul l\'ordre a changé, et la moyenne est divisée par plus de deux.',
      at: { b: OUT[0], c: OUT[1], a: OUT[2] }, badge: { b: '10 s', c: '20 s', a: '120 s' }, state: { b: 'ok', c: 'ok' },
      metrics: { 'Temps écoulé': '120 s', 'Temps de rotation moyen': ['50 s', 'good'] } },
    { name: 'La limite de SJF', text: 'SJF suppose qu\'on connaît la durée de chaque job à l\'avance et que tous sont là au départ. Si B et C arrivent juste après que A a commencé, ils attendent quand même : SJF n\'interrompt pas un job en cours.',
      at: { a: CPU, b: Q[0], c: Q[1] }, state: { a: 'on' }, badge: { b: 'arrivé trop tard', c: 'arrivé trop tard' },
      metrics: { 'Temps écoulé': '10 s', 'Temps de rotation moyen': '–' } },
  ],
}
}
