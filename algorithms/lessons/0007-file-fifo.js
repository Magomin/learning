// The scene of the lesson: the same three items A, B, C (arrived in that order) leave a stack as C, B, A and a queue as A, B, C.
// The stack is piled along z at the back, its exits on the same horizontal line; the queue runs along the x axis in front, towards the reader, and its exits carry on along that axis.
{
  const SO = [[2.3, 0.7], [3.45, -0.45], [4.6, -1.6]] // where the stack's items land, first out on the left
  const QO = [[5.6, 7], [6.75, 7], [7.9, 7]] // where the queue's items land, first out the farthest
  const PILE = ['pile', 'sa', 'sb', 'sc'], FILE = ['p0', 'p1', 'p2', 'qa', 'qb', 'qc']
  window.SCENE = {
    nodes: {
      pile: { at: [0, 3], kind: 'slab', color: 'grey', label: 'Pile' },
      sa: { at: [0, 3, 0.15], kind: 'cell', color: 'red', text: 'A' },
      sb: { at: [0, 3, 0.75], kind: 'cell', color: 'blue', text: 'B' },
      sc: { at: [0, 3, 1.35], kind: 'cell', color: 'green', text: 'C' },
      p0: { at: [1.5, 7], dims: [1.15, 1.2, 0.15], color: 'grey' },
      p1: { at: [2.65, 7], dims: [1.15, 1.2, 0.15], color: 'grey', label: 'File' },
      p2: { at: [3.8, 7], dims: [1.15, 1.2, 0.15], color: 'grey' },
      qc: { at: [1.5, 7, 0.15], kind: 'cell', color: 'green', text: 'C' },
      qb: { at: [2.65, 7, 0.15], kind: 'cell', color: 'blue', text: 'B' },
      qa: { at: [3.8, 7, 0.15], kind: 'cell', color: 'red', text: 'A' },
    },
    metrics: ['Sorties de la pile', 'Sorties de la file'],
    steps: [
      { name: 'Le problème', text: `Trois demandes arrivent dans l'ordre A, B, C. On les range dans la <b>pile</b> de la leçon sur les parenthèses : A au fond, C au sommet. Laquelle sera traitée en premier ?`,
        show: PILE, metrics: { 'Sorties de la pile': '–', 'Sorties de la file': '–' } },
      { name: 'La pile rend C', text: `Une pile ne rend que son sommet : C, la dernière arrivée (<i>LIFO</i>, dernier entré, premier sorti). A, arrivée la première, sortira la dernière. Parfait pour des parenthèses, injuste pour une salle d'attente.`,
        show: PILE, at: { sc: SO[0] }, badge: { sc: '1er sorti' },
        metrics: { 'Sorties de la pile': 'C' } },
      { name: 'La file', text: `Autre structure, la <b>file</b> (<i>queue</i>) : on entre par l'arrière, on sort par l'avant. Mêmes arrivées, A puis B puis C : A est en tête, C au bout.`,
        show: [...PILE, ...FILE], at: { sc: SO[0] }, badge: { qa: 'tête' } },
      { name: 'La file rend A', text: `<i>Défiler</i> retire l'élément de tête : A, la première arrivée (<i>FIFO</i>, premier entré, premier sorti). La tête passe à B ; personne n'a doublé personne.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], qa: QO[2] }, badge: { qa: '1er sorti', qb: 'tête' },
        metrics: { 'Sorties de la file': 'A' } },
      { name: 'La file se vide', text: `On défile encore deux fois : B, puis C. L'ordre de sortie est l'ordre d'arrivée.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], qa: QO[2], qb: QO[1], qc: QO[0] }, badge: { qa: '1er', qb: '2e', qc: '3e' },
        metrics: { 'Sorties de la file': ['A, B, C', 'good'] } },
      { name: 'La pile se vide', text: `On dépile le reste : B, puis A. La pile a rendu les arrivées <b>à l'envers</b>, la file <b>dans l'ordre</b>. Mêmes éléments, mêmes opérations en temps constant : seule change l'extrémité par où l'on sort.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], sb: SO[1], sa: SO[2], qa: QO[2], qb: QO[1], qc: QO[0] }, badge: { sc: '1er', sb: '2e', sa: '3e', qa: '1er', qb: '2e', qc: '3e' },
        metrics: { 'Sorties de la pile': 'C, B, A' } },
    ],
  }
}
