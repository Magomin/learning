// The scene of the lesson: the list A → B → C → D → null reversed in place with three pointers (prev, cur, next).
// Every place sits on the line x + y = 0 (horizontal on screen): along an axis, a box hides the arrow behind it. Each arrow exists twice, forward and backward; a step cuts the one that is not there.
{
  const P = (i) => [1.7 * i, -1.7 * i]
  const FWD = ['a>b', 'b>c', 'c>d', 'd>nr'], BACK = ['a>nl', 'b>a', 'c>b', 'd>c']
  const flipped = (k) => [...FWD.slice(0, k), ...BACK.slice(k)] // the arrows hidden once the first k nodes are turned round
  const ALL = ['nl', 'a', 'b', 'c', 'd', 'nr']
  window.SCENE = {
    nodes: {
      nl: { at: P(0), kind: 'cell', size: 0.7, color: 'grey', text: '∅', label: 'null' },
      a: { at: P(1), size: 0.8, color: 'blue', text: 'A' },
      b: { at: P(2), size: 0.8, color: 'blue', text: 'B' },
      c: { at: P(3), size: 0.8, color: 'blue', text: 'C' },
      d: { at: P(4), size: 0.8, color: 'blue', text: 'D' },
      nr: { at: P(5), kind: 'cell', size: 0.7, color: 'grey', text: '∅', label: 'null' },
    },
    links: [...FWD, ...BACK].map((pair) => pair.split('>')),
    metrics: ['Flèches retournées', 'prev', 'cur'],
    steps: [
      { name: 'Le problème', text: `Une <b>liste chaînée</b> : chaque nœud ne connaît que le suivant, et on n'y entre que par la tête, A. On veut la même liste à l'envers, D → C → B → A, sans créer de nœud : seulement en retournant les flèches.`,
        show: ['a', 'b', 'c', 'd', 'nr'], cut: flipped(0), badge: { a: 'tête' },
        metrics: { 'Flèches retournées': '0', prev: '–', cur: '–' } },
      { name: 'Le piège', text: `Si on retourne tout de suite la flèche de A, plus rien ne pointe vers B. B, C et D existent encore en mémoire, mais on ne peut plus les atteindre : la suite de la liste est perdue.`,
        show: ALL, cut: flipped(1), state: { b: 'hot', c: 'hot', d: 'hot' }, badge: { a: 'tête', c: 'perdus' } },
      { name: 'Deux pointeurs', text: `On repart de la liste intacte avec deux pointeurs : <i>cur</i>, le nœud dont on va retourner la flèche, et <i>prev</i>, celui vers lequel elle devra pointer. Pour A, c'est <i>null</i> : A sera le dernier.`,
        show: ALL, cut: flipped(0), badge: { nl: 'prev', a: 'cur' },
        metrics: { prev: 'null', cur: 'A' } },
      { name: 'D\'abord, garder la suite', text: `Avant de toucher à la flèche de A, on note où elle menait : <i>next</i> = cur.next = B. C'est ce troisième pointeur qui évite le piège.`,
        show: ALL, cut: flipped(0), state: { b: 'on' }, badge: { nl: 'prev', a: 'cur', b: 'next' } },
      { name: 'Retourner la flèche', text: `Maintenant on peut : cur.next = prev. La flèche de A pointe vers null. B n'est pas perdu, next le tient.`,
        show: ALL, cut: flipped(1), state: { a: 'on' }, badge: { nl: 'prev', a: 'cur', b: 'next' },
        metrics: { 'Flèches retournées': '1' } },
      { name: 'Avancer d\'un cran', text: `Les deux pointeurs avancent : prev = cur (A), puis cur = next (B). On est dans la même situation qu'au départ, un nœud plus loin.`,
        show: ALL, cut: flipped(1), badge: { a: 'prev', b: 'cur' },
        metrics: { prev: 'A', cur: 'B' } },
      { name: 'Même tour pour B', text: `Les trois mêmes gestes : next = C, la flèche de B se retourne vers A, puis prev = B et cur = C.`,
        show: ALL, cut: flipped(2), badge: { b: 'prev', c: 'cur' },
        metrics: { 'Flèches retournées': '2', prev: 'B', cur: 'C' } },
      { name: 'Même tour pour C', text: `next = D, la flèche de C se retourne vers B, puis prev = C et cur = D.`,
        show: ALL, cut: flipped(3), badge: { c: 'prev', d: 'cur' },
        metrics: { 'Flèches retournées': '3', prev: 'C', cur: 'D' } },
      { name: 'cur vaut null : fini', text: `Dernier tour : next = null, la flèche de D se retourne vers C, prev = D et cur = null. La boucle s'arrête quand cur vaut null, et <b>prev est la nouvelle tête</b>. Un seul passage, aucun nœud créé.`,
        show: ALL, cut: flipped(4), state: { a: 'ok', b: 'ok', c: 'ok', d: 'ok' }, badge: { d: 'prev', nr: 'cur' },
        metrics: { 'Flèches retournées': ['4', 'good'], prev: 'D', cur: 'null' } },
    ],
  }
}
