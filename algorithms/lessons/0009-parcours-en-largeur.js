// The scene of the lesson: breadth-first search from A in a graph of 6 vertices (an invented example), neighbours taken in alphabetical order.
// Edges: A–B, A–C, B–D, C–D, C–E, D–F, E–F. Dequeued in the order A, B, C, D, E, F; levels 0: A, 1: B C, 2: D E, 3: F.
// The graph reads left to right by level, one column per level; a marked vertex gets its level as a grey chip beside it. The queue is the bracket of two places under the graph, its head on the left.
{
  const px = (sx, sy, layer = 0) => [sx / 76.21 + sy / 44 + layer, sy / 44 - sx / 76.21 + layer, layer]
  const G = ['a', 'b', 'c', 'd', 'e', 'f'], PADS = ['file']
  const Q = [px(103, 164, 1), px(149, 164, 1)] // the head of the queue, then the place behind it
  const vertex = (sx, sy, text) => ({ at: px(sx, sy), kind: 'token', text })
  const level = (sx, sy, n) => ({ at: px(sx, sy), kind: 'token', size: 0.8, color: 'grey', text: 'niv. ' + n })
  const waiting = (text) => ({ at: Q[0], kind: 'token', size: 0.9, color: 'yellow', text })
  const L = ['la', 'lb', 'lc', 'ld', 'le', 'lf'] // the level chips, in the order the vertices are marked
  window.SCENE = {
    nodes: {
      a: vertex(0, 40, 'A'), b: vertex(84, 0, 'B'), c: vertex(84, 80, 'C'),
      d: vertex(168, 0, 'D'), e: vertex(168, 80, 'E'), f: vertex(252, 40, 'F'),
      la: level(0, -2, 0), lb: level(84, -42, 1), lc: level(84, 116, 1), ld: level(168, -42, 2), le: level(168, 116, 2), lf: level(252, -2, 3),
      file: { at: px(126, 165), kind: 'matrix', cw: 46, rows: [['', '']], label: 'File, tête à gauche' },
      qa: waiting('A'), qb: waiting('B'), qc: waiting('C'), qd: waiting('D'), qe: waiting('E'), qf: waiting('F'),
    },
    legend: { 'en attente dans la file': '#f6e3a6', 'défilé maintenant': '#cfe0f7', 'déjà défilé': '#cdeed6' },
    links: [['a', 'b', 'both'], ['a', 'c', 'both'], ['b', 'd', 'both'], ['c', 'd', 'both'], ['c', 'e', 'both'], ['d', 'f', 'both'], ['e', 'f', 'both']],
    metrics: ['Sommet défilé', 'File', 'Sommets marqués'],
    steps: [
      { name: 'Le problème', text: `Six sommets reliés par des arêtes : des stations, des machines d'un réseau. En partant de A, combien de sauts au minimum pour atteindre chaque sommet, et F en particulier ?`,
        show: [...G, ...PADS], metrics: { 'Sommet défilé': '–', File: 'vide', 'Sommets marqués': '0' } },
      { name: 'Départ : A dans la file', text: `On <b>marque</b> A (niveau 0 : zéro saut) et on le met dans une <b>file</b>, celle de la leçon précédente. Marquer évite de repasser deux fois par le même sommet.`,
        show: [...G, ...PADS, 'qa', ...L.slice(0, 1)],
        metrics: { File: 'A', 'Sommets marqués': '1' } },
      { name: 'On défile A', text: `On sort la tête de la file, A, et on regarde ses voisins : B et C. Aucun n'est marqué : on les marque (niveau 1, un saut de plus que A) et on les enfile.`,
        show: [...G, ...PADS, 'qb', 'qc', ...L.slice(0, 3)], at: { qc: Q[1] }, state: { a: 'on' },
        metrics: { 'Sommet défilé': 'A', File: 'B, C', 'Sommets marqués': '3' } },
      { name: 'On défile B', text: `Voisins de B : A, déjà marqué, on l'ignore ; D, nouveau, niveau 2. D entre <b>derrière</b> C : tout le niveau 1 passera avant le niveau 2.`,
        show: [...G, ...PADS, 'qc', 'qd', ...L.slice(0, 4)], at: { qd: Q[1] }, state: { a: 'ok', b: 'on' },
        metrics: { 'Sommet défilé': 'B', File: 'C, D', 'Sommets marqués': '4' } },
      { name: 'On défile C', text: `Voisins de C : A et D sont déjà marqués. D n'est pas enfilé une seconde fois, et il garde son niveau 2. Seul E est nouveau : niveau 2.`,
        show: [...G, ...PADS, 'qd', 'qe', ...L.slice(0, 5)], at: { qe: Q[1] }, state: { a: 'ok', b: 'ok', c: 'on' },
        metrics: { 'Sommet défilé': 'C', File: 'D, E', 'Sommets marqués': '5' } },
      { name: 'On défile D', text: `Voisins de D : B et C, marqués ; F, nouveau. F est au niveau 3 : un saut de plus que D, qui l'a découvert.`,
        show: [...G, ...PADS, 'qe', 'qf', ...L], at: { qf: Q[1] }, state: { a: 'ok', b: 'ok', c: 'ok', d: 'on' },
        metrics: { 'Sommet défilé': 'D', File: 'E, F', 'Sommets marqués': '6' } },
      { name: 'La file se vide', text: `On défile E, puis F : tous leurs voisins sont déjà marqués, rien n'entre dans la file. File vide : le parcours est terminé, chaque sommet a été défilé une fois.`,
        show: [...G, ...PADS, ...L], state: { a: 'ok', b: 'ok', c: 'ok', d: 'ok', e: 'ok', f: 'ok' },
        metrics: { 'Sommet défilé': 'E, puis F', File: 'vide' } },
      { name: 'Le niveau est la distance', text: `La file a servi les sommets niveau par niveau, donc chacun a été découvert par le chemin le plus court. F est à 3 sauts. En remontant de chaque sommet à celui qui l'a découvert : F par D, D par B, B par A.`,
        show: [...G, ...PADS, ...L], state: { a: 'ok', b: 'ok', c: 'ok', d: 'ok', e: 'ok', f: 'ok' }, lit: ['a>b', 'b>d', 'd>f'],
        flow: [['a', 'b', 'd', 'f']],
        metrics: { 'Sommet défilé': '–' } },
    ],
  }
}
