// The scene of the lesson: a table of 6 rows in insertion order (on the right, one line per row, its id first) and a sorted tree over their ids (on the left).
// 6 rows and a binary tree are an invented miniature; the million-row figures are arithmetic (2^20 = 1 048 576).
// The table is one matrix, its 7th line empty until the last step; a key of the index is a chip.
// P(column, row): a place on screen, columns to the right and rows downwards.
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const P = (c, r) => [c + r, r - c]
const IDS = [31, 4, 15, 8, 2, 23]
const table = (last) => [...IDS.map((id) => [id, '…']), last]
const lines = (state, found = state) => ({ table: Object.fromEntries(IDS.map((_, i) => [i + ',*', i === 5 ? found : state])) })
const key = (c, r, text, label) => ({ at: P(c, r), kind: 'token', color: 'yellow', text, label })
const TREE = ['root', 'n4', 'n31', 'n2', 'n8', 'n23']
window.SCENE = {
  nodes: {
    table: { at: P(4.3, 5), kind: 'matrix', rows: table(['', '']), label: 'Table produits' },
    root: key(1.5, 0.9, '15'),
    n4: key(0.5, 2.7, '4'), n31: key(2.5, 2.7, '31'),
    n2: key(0, 4.5, '2'), n8: key(1, 4.5, '8', 'Index sur id'), n23: key(2, 4.5, '23'), n42: key(3, 4.5, '42'),
  },
  links: [['root', 'n4'], ['root', 'n31'], ['n4', 'n2'], ['n4', 'n8'], ['n31', 'n23'], ['n31', 'n42']],
  metrics: ['Lectures pour trouver 23', 'Avec 1 000 000 de lignes', 'Écritures par INSERT'],
  steps: [
    { name: 'Trouver la ligne id = 23', text: "La table range ses lignes dans l'ordre où elles sont arrivées, pas dans l'ordre des <code>id</code>. La requête demande <code>WHERE id = 23</code> : rien ne dit où se trouve cette ligne.",
      show: ['table'],
      metrics: { 'Lectures pour trouver 23': '–', 'Avec 1 000 000 de lignes': '–', 'Écritures par INSERT': '1' } },
    { name: 'Sans index : tout lire', text: "La base lit les lignes une par une jusqu'à tomber sur 23 (<i>sequential scan</i>). Ici elle est la dernière : 6 lignes lues pour en rendre une.",
      show: ['table'], cells: lines('on', 'ok'),
      metrics: { 'Lectures pour trouver 23': ['6', 'bad'] } },
    { name: 'La même chose à 1 million', text: "Le coût suit la taille de la table. Avec un million de lignes, la même requête peut en lire un million, à chaque appel, pour en rendre une seule.",
      show: ['table'], cells: lines('hot'),
      metrics: { 'Avec 1 000 000 de lignes': ['1 000 000', 'bad'] } },
    { name: 'Un index : les id, triés', text: "Un <b>index</b> est une seconde structure, à côté de la table : les mêmes <code>id</code>, rangés en arbre trié (<i>B-tree</i>). À gauche d'un nœud les plus petits, à droite les plus grands. Chaque entrée garde l'adresse de sa ligne.",
      show: ['table', ...TREE],
      metrics: { 'Lectures pour trouver 23': '–', 'Avec 1 000 000 de lignes': '–' } },
    { name: 'Descendre au lieu de parcourir', text: "23 est plus grand que 15 : à droite. Plus petit que 31 : à gauche. Trouvé. Trois nœuds lus, puis la ligne elle-même : 4 lectures, et aucune autre ligne touchée.",
      show: ['table', ...TREE], state: { root: 'on', n31: 'on', n23: 'ok' }, cells: { table: { '5,*': 'ok' } },
      flow: [['root', 'n31', 'n23', 'table']],
      metrics: { 'Lectures pour trouver 23': ['4', 'good'] } },
    { name: 'Chaque niveau écarte la moitié', text: "À chaque nœud, toute une moitié de l'arbre est écartée sans être lue. Un million de lignes tient donc en 20 niveaux (2<sup>20</sup> = 1 048 576) : 20 nœuds et une ligne, 21 lectures.",
      show: ['table', ...TREE], state: { root: 'on', n31: 'on', n23: 'ok', n4: 'off', n2: 'off', n8: 'off' }, cells: { table: { '5,*': 'ok' } },
      metrics: { 'Avec 1 000 000 de lignes': ['21', 'good'] } },
    { name: 'Le prix : chaque écriture', text: "On insère la ligne 42. Elle va au bout de la table, et l'index doit aussi lui trouver sa place triée : deux écritures au lieu d'une, et autant de plus pour chaque index posé sur la table.",
      state: { n42: 'on' }, rows: { table: table([42, '…']) }, cells: { table: { '6,*': 'on' } },
      metrics: { 'Écritures par INSERT': ['2', 'bad'] } },
  ],
}
}
