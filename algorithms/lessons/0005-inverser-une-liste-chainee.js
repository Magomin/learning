// The scene of the lesson: the list A → B → C → D → null reversed in place with three pointers (prev, cur, next).
// The four nodes are chips in a row; the two nulls stand above its ends, so the row stays four across. Each arrow exists twice, forward and backward; a step cuts the one that is not there.
// tête, perdus, prev, cur and next are chips that move: under the node they point at, or above a null.
{
  // a place from its offset on screen, in px, from A
  const px = (sx, sy) => [sx / 76.21 + sy / 44, sy / 44 - sx / 76.21]
  const FWD = ['a>b', 'b>c', 'c>d', 'd>nr'], BACK = ['a>nl', 'b>a', 'c>b', 'd>c']
  const flipped = (k) => [...FWD.slice(0, k), ...BACK.slice(k)] // the arrows hidden once the first k nodes are turned round
  const ALL = ['nl', 'a', 'b', 'c', 'd', 'nr']
  const under = { a: px(0, 46), b: px(84, 46), c: px(168, 46), d: px(252, 46), nl: px(0, -118), nr: px(252, -118) } // where a pointer stands for each node
  const chip = (text) => ({ at: under.a, kind: 'token', size: 0.9, color: 'yellow', text })
  window.SCENE = {
    nodes: {
      nl: { at: px(0, -74), kind: 'token', color: 'grey', text: 'null' },
      a: { at: px(0, 0), kind: 'token', color: 'blue', text: 'A' },
      b: { at: px(84, 0), kind: 'token', color: 'blue', text: 'B' },
      c: { at: px(168, 0), kind: 'token', color: 'blue', text: 'C' },
      d: { at: px(252, 0), kind: 'token', color: 'blue', text: 'D' },
      nr: { at: px(252, -74), kind: 'token', color: 'grey', text: 'null' },
      head: chip('tête'), lost: chip('perdus'), prev: chip('prev'), cur: chip('cur'), next: chip('next'),
    },
    links: [...FWD, ...BACK].map((pair) => pair.split('>')),
    metrics: ['Flèches retournées', 'prev', 'cur'],
    steps: [
      { name: 'Le problème', text: `Une <b>liste chaînée</b> : chaque nœud ne connaît que le suivant, et on n'y entre que par la tête, A. On veut la même liste à l'envers, D → C → B → A, sans créer de nœud : seulement en retournant les flèches.`,
        show: ['a', 'b', 'c', 'd', 'nr', 'head'], cut: flipped(0),
        metrics: { 'Flèches retournées': '0', prev: '–', cur: '–' } },
      { name: 'Le piège', text: `Si on retourne tout de suite la flèche de A, plus rien ne pointe vers B. B, C et D existent encore en mémoire, mais on ne peut plus les atteindre : la suite de la liste est perdue.`,
        show: [...ALL, 'head', 'lost'], cut: flipped(1), state: { b: 'hot', c: 'hot', d: 'hot', lost: 'hot' }, at: { lost: under.c } },
      { name: 'Deux pointeurs', text: `On repart de la liste intacte avec deux pointeurs : <i>cur</i>, le nœud dont on va retourner la flèche, et <i>prev</i>, celui vers lequel elle devra pointer. Pour A, c'est <i>null</i> : A sera le dernier.`,
        show: [...ALL, 'prev', 'cur'], cut: flipped(0), at: { prev: under.nl, cur: under.a },
        metrics: { prev: 'null', cur: 'A' } },
      { name: 'D\'abord, garder la suite', text: `Avant de toucher à la flèche de A, on note où elle menait : <i>next</i> = cur.next = B. C'est ce troisième pointeur qui évite le piège.`,
        show: [...ALL, 'prev', 'cur', 'next'], cut: flipped(0), state: { b: 'on' }, at: { prev: under.nl, cur: under.a, next: under.b } },
      { name: 'Retourner la flèche', text: `Maintenant on peut : cur.next = prev. La flèche de A pointe vers null. B n'est pas perdu, next le tient.`,
        show: [...ALL, 'prev', 'cur', 'next'], cut: flipped(1), state: { a: 'on' }, at: { prev: under.nl, cur: under.a, next: under.b },
        metrics: { 'Flèches retournées': '1' } },
      { name: 'Avancer d\'un cran', text: `Les deux pointeurs avancent : prev = cur (A), puis cur = next (B). On est dans la même situation qu'au départ, un nœud plus loin.`,
        show: [...ALL, 'prev', 'cur'], cut: flipped(1), at: { prev: under.a, cur: under.b },
        metrics: { prev: 'A', cur: 'B' } },
      { name: 'Même tour pour B', text: `Les trois mêmes gestes : next = C, la flèche de B se retourne vers A, puis prev = B et cur = C.`,
        show: [...ALL, 'prev', 'cur'], cut: flipped(2), at: { prev: under.b, cur: under.c },
        metrics: { 'Flèches retournées': '2', prev: 'B', cur: 'C' } },
      { name: 'Même tour pour C', text: `next = D, la flèche de C se retourne vers B, puis prev = C et cur = D.`,
        show: [...ALL, 'prev', 'cur'], cut: flipped(3), at: { prev: under.c, cur: under.d },
        metrics: { 'Flèches retournées': '3', prev: 'C', cur: 'D' } },
      { name: 'cur vaut null : fini', text: `Dernier tour : next = null, la flèche de D se retourne vers C, prev = D et cur = null. La boucle s'arrête quand cur vaut null, et <b>prev est la nouvelle tête</b>. Un seul passage, aucun nœud créé.`,
        show: [...ALL, 'prev', 'cur'], cut: flipped(4), state: { a: 'ok', b: 'ok', c: 'ok', d: 'ok' }, at: { prev: under.d, cur: under.nr },
        metrics: { 'Flèches retournées': ['4', 'good'], prev: 'D', cur: 'null' } },
    ],
  }
}
