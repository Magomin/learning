// The scene of the lesson: a table of 6 rows in insertion order (bottom row) and a sorted tree over their ids (above).
// 6 rows and a binary tree are an invented miniature; the million-row figures are arithmetic (2^20 = 1 048 576).
// In a block: the home loads several scene files into one page, where two top-level consts of the same name would clash.
{
const row = (i) => [i * 1.15, 6.9 - i * 1.15]
const TABLE = ['t1', 't2', 't3', 't4', 't5', 't6'], TREE = ['root', 'n4', 'n31', 'n2', 'n8', 'n23']
window.SCENE = {
  nodes: {
    t1: { at: row(0), kind: 'cell', text: '31' },
    t2: { at: row(1), kind: 'cell', text: '4' },
    t3: { at: row(2), kind: 'cell', text: '15', label: 'Table produits' },
    t4: { at: row(3), kind: 'cell', text: '8' },
    t5: { at: row(4), kind: 'cell', text: '2' },
    t6: { at: row(5), kind: 'cell', text: '23' },
    t7: { at: row(6), kind: 'cell', text: '42' },
    root: { at: [-2.525, -1.375], kind: 'cell', color: 'yellow', text: '15', label: 'Index sur id' },
    n4: { at: [-3.125, 2.625], kind: 'cell', color: 'yellow', text: '4' },
    n31: { at: [1.475, -1.975], kind: 'cell', color: 'yellow', text: '31' },
    n2: { at: [-2.575, 5.475], kind: 'cell', color: 'yellow', text: '2' },
    n8: { at: [-0.275, 3.175], kind: 'cell', color: 'yellow', text: '8' },
    n23: { at: [2.025, 0.875], kind: 'cell', color: 'yellow', text: '23' },
    n42: { at: [4.325, -1.425], kind: 'cell', color: 'yellow', text: '42' },
  },
  links: [['root', 'n4'], ['root', 'n31'], ['n4', 'n2'], ['n4', 'n8'], ['n31', 'n23'], ['n31', 'n42']],
  metrics: ['Lectures pour trouver 23', 'Avec 1 000 000 de lignes', 'Écritures par INSERT'],
  steps: [
    { name: 'Trouver la ligne id = 23', text: "La table range ses lignes dans l'ordre où elles sont arrivées, pas dans l'ordre des <code>id</code>. La requête demande <code>WHERE id = 23</code> : rien ne dit où se trouve cette ligne.",
      show: TABLE,
      metrics: { 'Lectures pour trouver 23': '–', 'Avec 1 000 000 de lignes': '–', 'Écritures par INSERT': '1' } },
    { name: 'Sans index : tout lire', text: "La base lit les lignes une par une jusqu'à tomber sur 23 (<i>sequential scan</i>). Ici elle est la dernière : 6 lignes lues pour en rendre une.",
      show: TABLE, state: { t1: 'on', t2: 'on', t3: 'on', t4: 'on', t5: 'on', t6: 'ok' },
      metrics: { 'Lectures pour trouver 23': ['6', 'bad'] } },
    { name: 'La même chose à 1 million', text: "Le coût suit la taille de la table. Avec un million de lignes, la même requête peut en lire un million, à chaque appel, pour en rendre une seule.",
      show: TABLE, state: { t1: 'hot', t2: 'hot', t3: 'hot', t4: 'hot', t5: 'hot', t6: 'hot' },
      metrics: { 'Avec 1 000 000 de lignes': ['1 000 000', 'bad'] } },
    { name: 'Un index : les id, triés', text: "Un <b>index</b> est une seconde structure, à côté de la table : les mêmes <code>id</code>, rangés en arbre trié (<i>B-tree</i>). À gauche d'un nœud les plus petits, à droite les plus grands. Chaque entrée garde l'adresse de sa ligne.",
      show: [...TABLE, ...TREE],
      metrics: { 'Lectures pour trouver 23': '–', 'Avec 1 000 000 de lignes': '–' } },
    { name: 'Descendre au lieu de parcourir', text: "23 est plus grand que 15 : à droite. Plus petit que 31 : à gauche. Trouvé. Trois nœuds lus, puis la ligne elle-même : 4 lectures, et aucune autre ligne touchée.",
      show: [...TABLE, ...TREE], state: { root: 'on', n31: 'on', n23: 'ok', t6: 'ok' },
      flow: [['root', 'n31', 'n23', 't6']],
      metrics: { 'Lectures pour trouver 23': ['4', 'good'] } },
    { name: 'Chaque niveau écarte la moitié', text: "À chaque nœud, toute une moitié de l'arbre est écartée sans être lue. Un million de lignes tient donc en 20 niveaux (2<sup>20</sup> = 1 048 576) : 20 nœuds et une ligne, 21 lectures.",
      show: [...TABLE, ...TREE], state: { root: 'on', n31: 'on', n23: 'ok', t6: 'ok', n4: 'off', n2: 'off', n8: 'off' },
      metrics: { 'Avec 1 000 000 de lignes': ['21', 'good'] } },
    { name: 'Le prix : chaque écriture', text: "On insère la ligne 42. Elle va au bout de la table, et l'index doit aussi lui trouver sa place triée : deux écritures au lieu d'une, et autant de plus pour chaque index posé sur la table.",
      state: { t7: 'on', n42: 'on' },
      metrics: { 'Écritures par INSERT': ['2', 'bad'] } },
  ],
}
}
