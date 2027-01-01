// The scene of the lesson: the same three requests A, B, C (arrived in that order) leave a stack as C, B, A and a queue as A, B, C.
// Each structure is a bracket on the right with its chips inside (the stack a column, the queue a row with its head on the left);
// what leaves goes to the bracket on its left, whose places are numbered, so both exit rows read left to right in the order of exit.
{
  const px = (sx, sy, layer = 0) => [sx / 76.21 + sy / 44 + layer, sy / 44 - sx / 76.21 + layer, layer]
  const inPile = (n) => px(80, -1 - 30 * n, 9), inFile = (n) => px(80 + 46 * n, 119, 9) // n-th from the bottom; n-th from the head
  const SO = [0, 1, 2].map((n) => px(-106 + 46 * n, -31, 9)) // where the stack's items land, first out on the left
  const QO = [0, 1, 2].map((n) => px(-106 + 46 * n, 119, 9)) // where the queue's items land, first out on the left
  const item = (at, text, color) => ({ at, kind: 'token', size: 0.9, color, text })
  const out = { kind: 'matrix', cw: 46, rows: [['', '', ''], ['1er', '2e', '3e']], label: 'sorties' }
  const PILE = ['pile', 'so', 'sa', 'sb', 'sc'], FILE = ['file', 'qo', 'qa', 'qb', 'qc']
  window.SCENE = {
    nodes: {
      pile: { at: px(80, 0), kind: 'matrix', cw: 46, rows: [[''], [''], ['']], label: 'Pile' },
      so: { at: px(-60, 0), ...out },
      sa: item(inPile(0), 'A', 'red'), sb: item(inPile(1), 'B', 'blue'), sc: item(inPile(2), 'C', 'green'),
      file: { at: px(126, 120), kind: 'matrix', cw: 46, rows: [['', '', '']], label: 'File' },
      qo: { at: px(-60, 150), ...out },
      qa: item(inFile(0), 'A', 'red'), qb: item(inFile(1), 'B', 'blue'), qc: item(inFile(2), 'C', 'green'),
    },
    metrics: ['Sorties de la pile', 'Sorties de la file'],
    steps: [
      { name: 'Le problème', text: `Trois demandes arrivent dans l'ordre A, B, C. On les range dans la <b>pile</b> de la leçon sur les parenthèses : A au fond, C au sommet. Laquelle sera traitée en premier ?`,
        show: PILE, metrics: { 'Sorties de la pile': '–', 'Sorties de la file': '–' } },
      { name: 'La pile rend C', text: `Une pile ne rend que son sommet : C, la dernière arrivée (<i>LIFO</i>, dernier entré, premier sorti). A, arrivée la première, sortira la dernière. Parfait pour des parenthèses, injuste pour une salle d'attente.`,
        show: PILE, at: { sc: SO[0] },
        metrics: { 'Sorties de la pile': 'C' } },
      { name: 'La file', text: `Autre structure, la <b>file</b> (<i>queue</i>) : on entre par l'arrière, on sort par l'avant. Mêmes arrivées, A puis B puis C : A est en tête, C au bout.`,
        show: [...PILE, ...FILE], at: { sc: SO[0] }, badge: { qa: 'tête' } },
      { name: 'La file rend A', text: `<i>Défiler</i> retire l'élément de tête : A, la première arrivée (<i>FIFO</i>, premier entré, premier sorti). La tête passe à B ; personne n'a doublé personne.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], qa: QO[0] }, badge: { qb: 'tête' },
        metrics: { 'Sorties de la file': 'A' } },
      { name: 'La file se vide', text: `On défile encore deux fois : B, puis C. L'ordre de sortie est l'ordre d'arrivée.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], qa: QO[0], qb: QO[1], qc: QO[2] },
        metrics: { 'Sorties de la file': ['A, B, C', 'good'] } },
      { name: 'La pile se vide', text: `On dépile le reste : B, puis A. La pile a rendu les arrivées <b>à l'envers</b>, la file <b>dans l'ordre</b>. Mêmes éléments, mêmes opérations en temps constant : seule change l'extrémité par où l'on sort.`,
        show: [...PILE, ...FILE], at: { sc: SO[0], sb: SO[1], sa: SO[2], qa: QO[0], qb: QO[1], qc: QO[2] },
        metrics: { 'Sorties de la pile': 'C, B, A' } },
    ],
  }
}
