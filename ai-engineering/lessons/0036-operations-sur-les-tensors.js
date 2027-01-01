// The scene of the lesson: a tensor is a flat list of numbers plus a shape, and each operation has a rule on shapes.
// The numbers 0 to 11 are an invented example (the repo's code builds its tensors from range(12) too). Shape (3, 4) with strides (4, 1) is the repo's:
// the element [1][2] sits at 1 × 4 + 2 × 1 = 6. Reshaped to (2, 6), strides (6, 1): 6 is at [1][0]. Transposed to (4, 3), strides (1, 4): 6 is at [2][1], 2 × 1 + 1 × 4.
// Broadcasting: the grid + [10, 20, 30, 40] (invented) = [[10, 21, 32, 43], [14, 25, 36, 47], [18, 29, 40, 51]]. (8, 1, 6, 1) with (7, 1, 5) gives (8, 7, 6, 5): the repo's example.
// Einsum: « i,i-> » on (1, 2, 3) and (4, 5, 6), the repo's vectors: 4 + 10 + 18 = 32. « ik,kj->ij » on shapes (3, 2) and (2, 3), the repo's: (3, 3).
// Every tensor is drawn as its numbers between brackets; a shape rule is a table with one column per axis.
// Tints: blue the number or the axis being followed, green a result, red what blocks.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const N = Array.from({ length: 12 }, (_, i) => i)
const grid = (rows, cols) => Array.from({ length: rows }, (_, r) => N.slice(r * cols, (r + 1) * cols))
const BIAS = [10, 20, 30, 40], G = grid(3, 4)
const FLAT6 = { flat: { '0,6': 'on' } }
window.SCENE = {
  nodes: {
    flat: { at: P(0, -4.6), kind: 'matrix', cw: 30, rows: [N], label: 'en mémoire : 12 nombres à la suite' },
    g34: { at: P(0, 0), kind: 'matrix', rows: G, label: 'shape (3, 4)' },
    g26: { at: P(0, 0), kind: 'matrix', rows: grid(2, 6), label: 'shape (2, 6)' },
    g43: { at: P(0, 0), kind: 'matrix', rows: [0, 1, 2, 3].map((c) => [c, c + 4, c + 8]), label: 'transposé : shape (4, 3)' },
    a: { at: P(-1.5, -1.5), kind: 'matrix', rows: G, label: 'shape (3, 4)' },
    bias: { at: P(-1.5, 0.45), kind: 'matrix', rows: [BIAS], label: 'shape (4,)' },
    out: { at: P(1.5, -1.5), kind: 'matrix', rows: G.map((row) => row.map((x, c) => x + BIAS[c])), label: 'résultat (3, 4)' },
    two: { at: P(0, 0), kind: 'matrix', cw: 74, rows: [['grille', 3, 4], ['vecteur', '', 3], ['résultat', '', 'erreur']], label: 'les shapes, alignées à droite' },
    four: { at: P(0, 0), kind: 'matrix', cw: 62, rows: [['A', 8, 1, 6, 1], ['B', '', 7, 1, 5], ['résultat', 8, 7, 6, 5]], label: 'les shapes, alignées à droite' },
    ein: { at: P(0, 0), kind: 'matrix', cw: 74, rows: [['A', 'i = 3', 'k = 2'], ['B', 'k = 2', 'j = 3'], ['résultat', 'i = 3', 'j = 3']], label: '« ik,kj->ij »' },
  },
  metrics: ['Shape', 'Strides', 'Nombres'],
  steps: [
    { name: 'Douze nombres à la suite', text: 'L\'erreur la plus courante en deep learning est une erreur de <i>shape</i> : « shapes cannot be multiplied ». Pour la lire, il faut savoir ce qu\'est un <b>tensor</b> : en mémoire, rien d\'autre qu\'une liste de nombres à plat. Ici douze, de 0 à 11, un exemple inventé.',
      show: ['flat'],
      metrics: { Shape: '(12,)', Strides: '–', Nombres: '12' } },
    { name: 'La shape : comment les ranger', text: 'La <i>shape</i> dit comment lire cette liste. (3, 4) : 3 lignes de 4. Chaque nombre de la shape est un <b>axe</b> ; 3 × 4 = 12, le compte y est. Un nombre seul a 0 axe, un vecteur 1, une matrice 2. Un lot d\'images en a 4 : (32, 3, 224, 224), soit 32 images, 3 couleurs, 224 × 224 pixels.',
      show: ['flat', 'g34'],
      metrics: { Shape: '(3, 4)', Nombres: '3 × 4 = 12' } },
    { name: 'Les strides : où est la case', text: 'Pour passer de la grille à la liste, on garde deux sauts, les <i>strides</i> : avancer d\'une ligne = sauter <b>4</b> nombres, d\'une colonne = en sauter <b>1</b>. La case [1][2] (ligne 1, colonne 2, en comptant à partir de 0) est donc à la place 1 × 4 + 2 × 1 = <b>6</b>.',
      show: ['flat', 'g34'], cells: { ...FLAT6, g34: { '1,2': 'on' } }, badge: { g34: '[1][2] → 1 × 4 + 2 × 1 = 6' },
      metrics: { Strides: '(4, 1)' } },
    { name: 'Reshape : même liste, autre shape', text: '<code>reshape(2, 6)</code> ne touche pas aux nombres : seule la shape change, et les strides deviennent (6, 1). Le 6 est maintenant en [1][0] : 1 × 6 + 0 × 1 = 6. Une seule condition : le même total. (5, 2) ferait 10, refusé. Et <code>reshape(-1, 3)</code> laisse calculer le −1 : 12 / 3 = 4.',
      show: ['flat', 'g26'], cells: { ...FLAT6, g26: { '1,0': 'on' } }, badge: { g26: '[1][0] → 1 × 6 + 0 × 1 = 6' },
      metrics: { Shape: '(2, 6)', Strides: '(6, 1)', Nombres: '2 × 6 = 12' } },
    { name: 'Transpose : on échange les sauts', text: '<i>Transpose</i> échange lignes et colonnes de la (3, 4), sans rien déplacer non plus : il échange les strides, (4, 1) devient <b>(1, 4)</b>. Le 6 est en [2][1] : 2 × 1 + 1 × 4 = 6. Mais une ligne, 0, 4, 8, n\'est plus d\'un seul tenant en mémoire : c\'est pour ça que <code>view</code> échoue après un transpose dans PyTorch ; <code>reshape</code> passe.',
      show: ['flat', 'g43'], cells: { flat: { '0,0': 'on', '0,4': 'on', '0,8': 'on' }, g43: { '0,*': 'on' } }, badge: { g43: 'ligne 0 : places 0, 4, 8' },
      metrics: { Shape: '(4, 3)', Strides: '(1, 4)', Nombres: '4 × 3 = 12' } },
    { name: 'Broadcasting : le petit s\'étire', text: 'On ajoute à la grille (3, 4) un vecteur de 4 nombres, comme le <i>bias</i> d\'une layer. Les shapes diffèrent, et pourtant ça marche : le vecteur est réutilisé pour <b>chaque ligne</b>, sans être copié. Ligne 0 : 0 + 10, 1 + 20, 2 + 30, 3 + 40. C\'est le <i>broadcasting</i>.',
      show: ['a', 'bias', 'out'], cells: { a: { '0,*': 'on' }, bias: { '0,*': 'on' }, out: { '0,*': 'ok' } }, badge: { out: 'grille + vecteur' },
      metrics: { Shape: '(3, 4) + (4,)', Strides: '–', Nombres: '12' } },
    { name: 'La règle, et l\'erreur', text: 'On aligne les shapes <b>à droite</b> et on compare axe par axe : il faut deux tailles <b>égales</b>, ou que l\'une vaille <b>1</b> (un axe absent compte pour 1). Avec un vecteur de 3 : 4 face à 3, ni égales ni 1, donc erreur. Le remède : <code>reshape(3, 1)</code>. Alors 3 face à 3, 4 face à 1 : résultat (3, 4), un nombre ajouté par ligne.',
      show: ['two'], cells: { two: { '0,2': 'hot', '1,2': 'hot', '2,2': 'hot' } }, badge: { two: '4 face à 3 : refusé' },
      metrics: { Shape: ['(3, 4) + (3,)', 'bad'] } },
    { name: 'Quatre axes d\'un coup', text: 'L\'exemple du dépôt : (8, 1, 6, 1) avec (7, 1, 5). Alignée à droite, la seconde devient (1, 7, 1, 5). Axe par axe : 8 et 1 → 8 ; 1 et 7 → 7 ; 6 et 1 → 6 ; 1 et 5 → 5. Résultat : <b>(8, 7, 6, 5)</b>. Attention : quand la règle passe par hasard, le code tourne et calcule autre chose que ce que tu voulais, sans erreur.',
      show: ['four'], rows: { four: [['A', 8, 1, 6, 1], ['B', 1, 7, 1, 5], ['résultat', 8, 7, 6, 5]] }, cells: { four: { '1,1': 'on', '2,*': 'ok' } }, badge: { four: 'égales, ou l\'une vaut 1' },
      metrics: { Shape: ['(8, 7, 6, 5)', 'good'], Nombres: '1 680' } },
    { name: 'Einsum : nommer les axes', text: '<code>einsum</code> donne une lettre à chaque axe. Une lettre absente après la flèche est <b>multipliée puis sommée</b>. « i,i-> » : rien ne reste, c\'est le <i>dot product</i> : (1, 2, 3) et (4, 5, 6) donnent 4 + 10 + 18 = <b>32</b>. « ik,kj->ij » : k disparaît, c\'est le produit de matrices : (3, 2) avec (2, 3) donne (3, 3).',
      show: ['ein'], cells: { ein: { '0,2': 'on', '1,1': 'on', '2,*': 'ok' } }, badge: { ein: 'k : multiplié puis sommé' },
      metrics: { Shape: '(3, 2), (2, 3) → (3, 3)', Nombres: '9' } },
  ],
}
}
