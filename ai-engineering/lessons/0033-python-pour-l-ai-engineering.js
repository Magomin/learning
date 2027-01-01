// The scene of the lesson: three Python behaviours that give a wrong result with no error, then why a list of numbers is heavy.
// Every example is the repo's lesson's: weights / alias, add_bad(item, bucket=[]), batches(range(10), 4), 8 bytes per pointer and
// 24 per float object against 8 per float64 value. Each output was run again here (Python 3.14, 64-bit). The two timings of the
// last step (31 ms, under 1 ms) were measured on the PC that wrote the lesson; the repo reports the same order on its laptop.
// A name is drawn as a token, a list as numbers between brackets, and an arrow goes from a name to the object it refers to.
// Red = a wrong result with no error, green = the fix, blue = what the step looks at.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const LEFT = P(-1.5, 0), RIGHT = P(1.5, 0)
const FULL = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, '', '']], EMPTY = [['', '', '', ''], ['', '', '', ''], ['', '', '', '']]
window.SCENE = {
  nodes: {
    w: { at: LEFT, kind: 'token', text: 'weights' },
    a: { at: RIGHT, kind: 'token', text: 'alias' },
    c1: { at: LEFT, kind: 'token', text: 'add_bad("a")' },
    c2: { at: RIGHT, kind: 'token', text: 'add_bad("b")' },
    e0: { at: LEFT, kind: 'token', text: 'epoch 0' },
    e1: { at: RIGHT, kind: 'token', text: 'epoch 1' },
    list: { at: P(0, 2.5), kind: 'matrix', cw: 70, rows: [['0.5', '-1.2', '3.0']] },
    copy: { at: P(0, 4.7), kind: 'matrix', cw: 70, rows: [['99.0', '0.0', '3.0']], label: 'independent' },
    gen: { at: P(0, 4.7), kind: 'matrix', cw: 52, rows: FULL, label: 'data = batches(…, 4)' },
    bytes: { at: P(0, 4.9), kind: 'chart', w: 6, h: 4, x: [0, 3], y: [0, 40], ticks: { y: [8, 16, 24, 32] }, axes: { y: 'octets par nombre' } },
  },
  links: [['w', 'list'], ['a', 'list'], ['c1', 'list'], ['c2', 'list'], ['gen', 'e0'], ['gen', 'e1']],
  metrics: ['Listes en mémoire', 'Ce qui s\'affiche', 'Erreur'],
  steps: [
    { name: 'Un nom montre un objet', text: 'En Python une variable n\'est pas une boîte qui contient la valeur : c\'est un <b>nom</b> qui montre un objet rangé en mémoire. <code>weights = [0.5, -1.2, 3.0]</code> crée une liste, puis accroche le nom <code>weights</code> dessus.',
      show: ['w', 'list'],
      metrics: { 'Listes en mémoire': '1', 'Ce qui s\'affiche': '–', Erreur: '–' } },
    { name: 'Deux noms, une seule liste', text: '<code>alias = weights</code> ne copie rien. Le signe = accroche un deuxième nom sur la <b>même</b> liste. Il y a toujours une seule liste en mémoire, avec deux noms pour l\'atteindre.',
      show: ['w', 'a', 'list'], state: { a: 'on' }, badge: { a: 'alias = weights' } },
    { name: 'Changer par l\'un change l\'autre', text: '<code>alias[0] = 99.0</code> modifie la liste. Puis <code>print(weights)</code> affiche <b>[99.0, -1.2, 3.0]</b> : tes poids ont changé alors que tu n\'as jamais écrit <code>weights[0] = …</code>. Python ne signale rien : pour lui, tout est normal.',
      show: ['w', 'a', 'list'], rows: { list: [['99.0', '-1.2', '3.0']] }, cells: { list: { '0,0': 'hot' } }, state: { w: 'hot' }, badge: { a: 'alias[0] = 99.0' },
      metrics: { 'Ce qui s\'affiche': ['[99.0, -1.2, 3.0]', 'bad'], Erreur: ['aucune', 'bad'] } },
    { name: 'La parade : une copie', text: '<code>independent = list(weights)</code> fabrique une <b>deuxième</b> liste avec les mêmes valeurs. <code>independent[1] = 0.0</code> ne touche que la copie : <code>weights</code> garde son −1.2. Les nombres, les textes et les tuples ne peuvent pas être modifiés, donc le piège ne concerne que les listes, les dicts et les sets.',
      show: ['w', 'a', 'list', 'copy'], rows: { list: [['99.0', '-1.2', '3.0']] }, cells: { copy: { '0,1': 'ok' } }, badge: { copy: 'independent[1] = 0.0' }, state: { copy: 'ok' },
      metrics: { 'Listes en mémoire': ['2', 'good'], 'Ce qui s\'affiche': '[99.0, -1.2, 3.0]', Erreur: '–' } },
    { name: 'Le défaut qui se souvient', text: '<code>def add_bad(item, bucket=[])</code> ajoute item à bucket et le rend. La liste par défaut <code>[]</code> est créée <b>une seule fois</b>, quand Python lit le <code>def</code>. Chaque appel sans bucket reçoit cette même liste : le deuxième appel rend <b>[\'a\', \'b\']</b> au lieu de [\'b\']. La parade : <code>bucket=None</code>, et créer la liste dans la fonction.',
      show: ['c1', 'c2', 'list'], rows: { list: [['\'a\'', '\'b\'', '']] }, cells: { list: { '0,0': 'hot', '0,1': 'on' } }, state: { c2: 'hot' }, badge: { c2: 'rend [\'a\', \'b\']' },
      metrics: { 'Listes en mémoire': ['1', 'bad'], 'Ce qui s\'affiche': ['[\'a\', \'b\']', 'bad'], Erreur: ['aucune', 'bad'] } },
    { name: 'Un générateur sert à la demande', text: 'Un <i>generator</i> (générateur) ne garde pas tous ses éléments en mémoire : il fabrique le suivant quand on le lui demande. <code>batches(range(10), 4)</code> découpe 10 lignes en <i>batches</i> (paquets) de 4 : [0, 1, 2, 3], [4, 5, 6, 7], puis [8, 9], le reste. La première <i>epoch</i> (un passage complet sur les données) lit ses 3 batches, de tailles [4, 4, 2].',
      show: ['e0', 'gen'], cells: { gen: { '0,*': 'ok', '1,*': 'ok', '2,0': 'ok', '2,1': 'ok' } }, state: { e0: 'ok' }, badge: { e0: '3 batches lus' }, flow: [['gen', 'e0']],
      metrics: { 'Listes en mémoire': '–', 'Ce qui s\'affiche': '[4, 4, 2]', Erreur: '–' } },
    { name: 'Deuxième epoch : plus rien', text: 'Un générateur ne se lit qu\'<b>une fois</b>. Si <code>data</code> a été créé avant la boucle des epochs, l\'epoch 1 boucle sur un générateur vide : zéro batch, aucun calcul, et la <i>loss</i> (l\'erreur du modèle) reste figée. La parade : rappeler <code>batches(…)</code> au début de chaque epoch.',
      show: ['e0', 'e1', 'gen'], rows: { gen: EMPTY }, cells: { gen: { '0,*': 'hot', '1,*': 'hot', '2,*': 'hot' } }, cut: ['gen>e0'], state: { e1: 'hot' }, badge: { e1: '0 batch lu' },
      metrics: { 'Ce qui s\'affiche': ['[ ]', 'bad'], Erreur: ['aucune', 'bad'] } },
    { name: 'Une liste range des flèches', text: 'Une liste Python ne contient pas ses nombres : elle contient des flèches (<i>pointers</i>) de 8 octets, chacune vers un objet <code>float</code> de 24 octets. <b>32 octets</b> par nombre, et à chaque tour de boucle Python suit la flèche et vérifie le type. Un <i>array</i> NumPy range les valeurs brutes côte à côte, <b>8 octets</b> chacune, et fait la boucle en code compilé. Mesuré ici pour un produit scalaire d\'un million de nombres : 31 ms en boucle Python, moins de 1 ms avec NumPy.',
      show: ['bytes'],
      chart: { bytes: [{ bar: [0.9, 32], color: 'red', width: 0.9, label: 'liste : 8 + 24 = 32' }, { bar: [2.2, 8], color: 'green', width: 0.9, label: 'array NumPy : 8' }] },
      metrics: { 'Listes en mémoire': '–', 'Ce qui s\'affiche': '–', Erreur: '–' } },
  ],
}
}
