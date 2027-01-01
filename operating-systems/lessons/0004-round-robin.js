// The scene of the lesson. A, B and C are the three jobs of lesson 0001 (OSTEP, chapter 7); their round-robin schedule with a 10 s slice is computed here.
// D, E and F are the three 5 s jobs of OSTEP section 7.7 (the book calls them A, B and C), with its 1 s slice and its figures.
// Same places as lesson 0001: the queue on the left, the CPU, then the finished jobs, all on one horizontal line.
{ // a block, so that these names stay out of the page: the home loads several scene files
const Q = [[4, 2], [2.6, 3.4], [1.2, 4.8]], CPU = [6, 0, 0.7], OUT = [[8.2, -2.2], [9.5, -3.5], [10.8, -4.8]]
const LONG = ['cpu', 'a', 'b', 'c'], EQUAL = ['cpu', 'd', 'e', 'f']
window.SCENE = {
  nodes: {
    cpu: { at: [6, 0], color: 'grey', label: 'CPU' },
    a: { at: Q[0], kind: 'cell', color: 'red', text: 'A', label: '100 s' },
    b: { at: Q[1], kind: 'cell', color: 'blue', text: 'B', label: '10 s' },
    c: { at: Q[2], kind: 'cell', color: 'green', text: 'C', label: '10 s' },
    d: { at: Q[0], kind: 'cell', color: 'yellow', text: 'D', label: '5 s' },
    e: { at: Q[1], kind: 'cell', color: 'yellow', text: 'E', label: '5 s' },
    f: { at: Q[2], kind: 'cell', color: 'yellow', text: 'F', label: '5 s' },
  },
  metrics: ['Politique', 'Temps de réponse moyen', 'Temps de rotation moyen'],
  steps: [
    { name: 'FIFO : C attend 110 s', text: "La leçon précédente mesurait quand un job <b>finit</b>. Devant un écran, tu veux surtout qu'il <b>commence</b>. Le <b>temps de réponse</b> (<i>response time</i>) va de l'arrivée d'un job à son premier passage sur le CPU. Avec FIFO : 0, 100 et 110 s, soit 70 s en moyenne.",
      show: LONG, at: { a: CPU, b: Q[0], c: Q[1] }, state: { a: 'on', b: 'hot', c: 'hot' }, badge: { a: '0 s', b: '100 s', c: '110 s' },
      metrics: { Politique: 'FIFO', 'Temps de réponse moyen': ['70 s', 'bad'], 'Temps de rotation moyen': '110 s' } },
    { name: 'Round robin : une tranche chacun', text: "<b>Round robin</b> (RR) ne laisse pas un job aller au bout : il lui donne une tranche de temps (<i>time slice</i>), puis passe au suivant de la file. Ici la tranche est de 10 s. A prend la première.",
      show: LONG, at: { a: CPU, b: Q[0], c: Q[1] }, state: { a: 'on' }, badge: { a: 'tranche de 10 s' },
      metrics: { Politique: 'RR, tranche 10 s', 'Temps de réponse moyen': '–', 'Temps de rotation moyen': '–' } },
    { name: '10 s : A retourne en queue', text: "Le timer interrompt A au bout de sa tranche : context switch. A repart au bout de la file avec 90 s de travail restant, et B commence à 10 s au lieu de 100.",
      show: LONG, at: { b: CPU, c: Q[0], a: Q[1] }, state: { b: 'on' }, badge: { a: 'reste 90 s' } },
    { name: '20 s : B a fini', text: "B n'avait besoin que de 10 s : une tranche lui suffit, il sort à 20 s. C prend le CPU à son tour.",
      show: LONG, at: { b: OUT[0], c: CPU, a: Q[0] }, state: { c: 'on' }, badge: { b: 'fini à 20 s', a: 'reste 90 s' } },
    { name: '30 s : tout le monde a commencé', text: "C sort à 30 s. Les trois jobs ont eu leur premier passage à 0, 10 et 20 s : (0 + 10 + 20) / 3 = 10 s de temps de réponse moyen, au lieu de 70.",
      show: LONG, at: { b: OUT[0], c: OUT[1], a: CPU }, state: { a: 'on' }, badge: { b: 'fini à 20 s', c: 'fini à 30 s' },
      metrics: { 'Temps de réponse moyen': ['10 s', 'good'] } },
    { name: '120 s : le bilan', text: "A, resté seul, enchaîne ses tranches et finit à 120 s. Temps de rotation moyen : (120 + 20 + 30) / 3 = 56,7 s. FIFO donnait 110 s, SJF 50 s. RR fait presque aussi bien que SJF sans connaître la durée des jobs.",
      show: LONG, at: { b: OUT[0], c: OUT[1], a: OUT[2] }, state: { b: 'ok', c: 'ok' }, badge: { b: '20 s', c: '30 s', a: '120 s' },
      metrics: { 'Temps de rotation moyen': '56,7 s' } },
    { name: 'Autre cas : trois jobs égaux', text: "Trois jobs de 5 s chacun, arrivés ensemble. Les passer l'un après l'autre, en entier, les fait finir à 5, 10 et 15 s : 10 s de temps de rotation moyen.",
      show: EQUAL,
      metrics: { Politique: "l'un après l'autre", 'Temps de réponse moyen': '5 s', 'Temps de rotation moyen': '10 s' } },
    { name: 'RR les étire tous', text: "Avec RR et une tranche de 1 s, chacun avance d'une seconde à tour de rôle. Le temps de réponse tombe à (0 + 1 + 2) / 3 = 1 s, mais personne ne finit avant la fin : 13, 14 et 15 s, soit 14 s en moyenne. Partager équitablement retarde toutes les fins.",
      show: EQUAL, at: { d: OUT[0], e: OUT[1], f: OUT[2] }, state: { d: 'hot', e: 'hot', f: 'hot' }, badge: { d: '13 s', e: '14 s', f: '15 s' },
      metrics: { Politique: 'RR, tranche 1 s', 'Temps de réponse moyen': ['1 s', 'good'], 'Temps de rotation moyen': ['14 s', 'bad'] } },
    { name: 'Choisir la tranche', text: "Chaque changement de job coûte un context switch. Avec une tranche de 10 ms et un switch de 1 ms, environ 10 % du temps est perdu ; avec 100 ms, moins de 1 %. Une tranche courte rend le système réactif, une tranche longue gaspille moins : c'est un compromis.",
      show: EQUAL, at: { d: CPU, e: Q[0], f: Q[1] }, state: { d: 'on', cpu: 'hot' }, badge: { d: 'switch : 1 ms' },
      metrics: { Politique: 'RR, tranche ?', 'Temps de réponse moyen': '–', 'Temps de rotation moyen': '–' } },
  ],
}
}
