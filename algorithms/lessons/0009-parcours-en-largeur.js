// The scene of the lesson: breadth-first search from A in a graph of 6 vertices (an invented example), neighbours taken in alphabetical order.
// Edges: A–B, A–C, B–D, C–D, C–E, D–F, E–F. Dequeued in the order A, B, C, D, E, F; levels 0: A, 1: B C, 2: D E, 3: F.
// The graph reads left to right by level; the queue is the row of two pads in front, its head on the left.
{
  const G = ['a', 'b', 'c', 'd', 'e', 'f'], PADS = ['p0', 'p1']
  const Q = [[6.5, 4.5, 0.15], [7.65, 3.35, 0.15]] // the head of the queue, then the place behind it
  const vertex = (at, text) => ({ at, kind: 'cylinder', size: 0.85, text })
  const waiting = (text) => ({ at: Q[0], kind: 'cell', color: 'yellow', text })
  window.SCENE = {
    nodes: {
      a: vertex([1.5, 1.5], 'A'), b: vertex([2, -2], 'B'), c: vertex([5, 1], 'C'),
      d: vertex([4, -4], 'D'), e: vertex([7, -1], 'E'), f: vertex([7.5, -4.5], 'F'),
      p0: { at: [6.5, 4.5], dims: [1.1, 1.1, 0.15], color: 'grey', label: 'tête de la file' },
      p1: { at: [7.65, 3.35], dims: [1.1, 1.1, 0.15], color: 'grey' },
      qa: waiting('A'), qb: waiting('B'), qc: waiting('C'), qd: waiting('D'), qe: waiting('E'), qf: waiting('F'),
    },
    links: [['a', 'b', 'both'], ['a', 'c', 'both'], ['b', 'd', 'both'], ['c', 'd', 'both'], ['c', 'e', 'both'], ['d', 'f', 'both'], ['e', 'f', 'both']],
    metrics: ['Sommet défilé', 'File', 'Sommets marqués'],
    steps: [
      { name: 'Le problème', text: `Six sommets reliés par des arêtes : des stations, des machines d'un réseau. En partant de A, combien de sauts au minimum pour atteindre chaque sommet, et F en particulier ?`,
        show: [...G, ...PADS], metrics: { 'Sommet défilé': '–', File: 'vide', 'Sommets marqués': '0' } },
      { name: 'Départ : A dans la file', text: `On <b>marque</b> A (niveau 0 : zéro saut) et on le met dans une <b>file</b>, celle de la leçon précédente. Marquer évite de repasser deux fois par le même sommet.`,
        show: [...G, ...PADS, 'qa'], badge: { a: 'niv. 0' },
        metrics: { File: 'A', 'Sommets marqués': '1' } },
      { name: 'On défile A', text: `On sort la tête de la file, A, et on regarde ses voisins : B et C. Aucun n'est marqué : on les marque (niveau 1, un saut de plus que A) et on les enfile.`,
        show: [...G, ...PADS, 'qb', 'qc'], at: { qc: Q[1] }, state: { a: 'on' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1' },
        metrics: { 'Sommet défilé': 'A', File: 'B, C', 'Sommets marqués': '3' } },
      { name: 'On défile B', text: `Voisins de B : A, déjà marqué, on l'ignore ; D, nouveau, niveau 2. D entre <b>derrière</b> C : tout le niveau 1 passera avant le niveau 2.`,
        show: [...G, ...PADS, 'qc', 'qd'], at: { qd: Q[1] }, state: { a: 'ok', b: 'on' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1', d: 'niv. 2' },
        metrics: { 'Sommet défilé': 'B', File: 'C, D', 'Sommets marqués': '4' } },
      { name: 'On défile C', text: `Voisins de C : A et D sont déjà marqués. D n'est pas enfilé une seconde fois, et il garde son niveau 2. Seul E est nouveau : niveau 2.`,
        show: [...G, ...PADS, 'qd', 'qe'], at: { qe: Q[1] }, state: { a: 'ok', b: 'ok', c: 'on' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1', d: 'niv. 2', e: 'niv. 2' },
        metrics: { 'Sommet défilé': 'C', File: 'D, E', 'Sommets marqués': '5' } },
      { name: 'On défile D', text: `Voisins de D : B et C, marqués ; F, nouveau. F est au niveau 3 : un saut de plus que D, qui l'a découvert.`,
        show: [...G, ...PADS, 'qe', 'qf'], at: { qf: Q[1] }, state: { a: 'ok', b: 'ok', c: 'ok', d: 'on' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1', d: 'niv. 2', e: 'niv. 2', f: 'niv. 3' },
        metrics: { 'Sommet défilé': 'D', File: 'E, F', 'Sommets marqués': '6' } },
      { name: 'La file se vide', text: `On défile E, puis F : tous leurs voisins sont déjà marqués, rien n'entre dans la file. File vide : le parcours est terminé, chaque sommet a été défilé une fois.`,
        show: [...G, ...PADS], state: { a: 'ok', b: 'ok', c: 'ok', d: 'ok', e: 'ok', f: 'ok' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1', d: 'niv. 2', e: 'niv. 2', f: 'niv. 3' },
        metrics: { 'Sommet défilé': 'E, puis F', File: 'vide' } },
      { name: 'Le niveau est la distance', text: `La file a servi les sommets niveau par niveau, donc chacun a été découvert par le chemin le plus court. F est à 3 sauts. En remontant de chaque sommet à celui qui l'a découvert : F par D, D par B, B par A.`,
        show: [...G, ...PADS], state: { a: 'ok', b: 'ok', d: 'ok', f: 'ok' }, badge: { a: 'niv. 0', b: 'niv. 1', c: 'niv. 1', d: 'niv. 2', e: 'niv. 2', f: 'niv. 3' },
        flow: [['a', 'b', 'd', 'f']],
        metrics: { 'Sommet défilé': '–' } },
    ],
  }
}
