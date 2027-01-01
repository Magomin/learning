// The scene of the lesson. The graph is the one of the repo's numpy example: 5 nodes, edges 0–1, 0–2, 1–2, 2–3, 3–4 (a triangle with a tail),
// drawn as five circles (five people) and their friendships. Its adjacency matrix A, its degrees [2, 2, 3, 2, 1], its Laplacian L = D − A, the eigenvalues
// of L (0, 0.52, 2.31, 3, 4.17) and its Fiedler vector (0.42, 0.42, 0.20, −0.34, −0.70) are recomputed with numpy.
// The numbers h = [4, 2, 0, 6, 2] carried by the people are invented here; one round of the repo's message passing (mean of the neighbours,
// A with each row divided by its degree, times h) gives [1, 2, 4, 1, 6], a second round [3, 2.5, 1.33, 5, 1].
// Blue is the node at work; in the last step green and red are the two groups the Laplacian finds.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const WHO = ['p0', 'p1', 'p2', 'p3', 'p4']
// a node of the graph is drawn as a circle: the engine's round kind, whose links leave from its edge in any direction
const person = (c, r, label) => ({ at: P(c, r), kind: 'neuron', label })
const column = (c, rows, label) => ({ at: P(c, 8.4), kind: 'matrix', cw: 50, rows: rows.map((v) => [v]), label })
const tags = (list, word = '') => Object.fromEntries(list.map((v, n) => ['p' + n, word + v]))
const ADJ = [[0, 1, 1, 0, 0], [1, 0, 1, 0, 0], [1, 1, 0, 1, 0], [0, 0, 1, 0, 1], [0, 0, 0, 1, 0]]
const NORM = [[0, '½', '½', 0, 0], ['½', 0, '½', 0, 0], ['⅓', '⅓', 0, '⅓', 0], [0, 0, '½', 0, '½'], [0, 0, 0, 1, 0]]
const LAP = [[2, -1, -1, 0, 0], [-1, 2, -1, 0, 0], [-1, -1, 3, -1, 0], [0, 0, -1, 2, -1], [0, 0, 0, -1, 1]]
const H0 = [4, 2, 0, 6, 2], H1 = [1, 2, 4, 1, 6], H2 = [3, '2,5', '1,33', 5, 1]
window.SCENE = {
  nodes: {
    p0: person(0.9, 0, '0'), p1: person(0, 2.6, '1'), p2: person(1.8, 2.6, '2'), p3: person(3.3, 2.6, '3'), p4: person(4.8, 2.6, '4'),
    A: { at: P(1.05, 8.4), kind: 'matrix', rows: ADJ },
    deg: column(3.45, [2, 2, 3, 2, 1], 'degré'),
    h: column(3.45, H0, 'h'), out: column(4.75, H1, 'nouveau h'),
  },
  links: [['p0', 'p1', true], ['p0', 'p2', true], ['p1', 'p2', true], ['p2', 'p3', true], ['p3', 'p4', true], ['A', 'h', false, '×'], ['h', 'out', false, '=']],
  metrics: ['Nœud', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Cinq personnes, cinq liens', text: 'Un <i>graph</i>, c\'est des <b>nœuds</b> et des <b>liens</b> entre eux (<i>edges</i>). Ici cinq personnes, une par cercle, et leurs amitiés : 0, 1 et 2 se connaissent tous, 2 connaît 3, 3 connaît 4. Un tableau à colonnes range chaque personne sur sa ligne et oublie qui connaît qui. Or dans un réseau social ou une molécule, c\'est justement ça qui compte.',
      show: WHO,
      metrics: { 'Nœud': '5 nœuds', Calcul: '5 liens', 'Résultat': '–' } },
    { name: 'La matrice d\'adjacence', text: 'Pour calculer, on range les liens dans une matrice <b>A</b> : un 1 en ligne i, colonne j si i et j sont liés, 0 sinon (lignes et colonnes comptées depuis 0). La ligne 2 se lit [1, 1, 0, 1, 0] : la personne 2 est liée à 0, 1 et 3. Les liens vont dans les deux sens, donc A est symétrique.',
      show: [...WHO, 'A'], state: { p2: 'on' }, cells: { A: { '2,*': 'on' } }, badge: { A: 'A : qui est lié à qui' }, lit: ['p0>p2', 'p1>p2', 'p2>p3'],
      metrics: { 'Nœud': '2', Calcul: 'ligne 2 de A', 'Résultat': '[1, 1, 0, 1, 0]' } },
    { name: 'Le degré : compter ses voisins', text: 'Le <b>degré</b> d\'un nœud est son nombre de liens : la somme de sa ligne dans A. Ligne 2 : 1 + 1 + 0 + 1 + 0 = <b>3</b>. Pour tous, écrit au-dessus de chacun : 2, 2, 3, 2, 1. Le nœud au plus grand degré est le carrefour du réseau ; le 4, avec un seul lien, est au bout.',
      show: [...WHO, 'A', 'deg'], state: { p2: 'on' }, cells: { A: { '2,*': 'on' }, deg: { '2,0': 'on' } }, badge: { ...tags([2, 2, 3, 2, 1]), A: 'A' },
      metrics: { Calcul: '1 + 1 + 0 + 1 + 0', 'Résultat': 'degré 3' } },
    { name: 'BFS : explorer par cercles', text: 'Pour parcourir un graphe, le <i>BFS</i> (<i>breadth-first search</i>) avance par cercles : d\'abord le départ, puis tous ses voisins, puis les voisins des voisins. Depuis 0 : les nœuds 1 et 2 sont à 1 saut, le 3 à 2 sauts, le 4 à 3 sauts. Le cercle où un nœud apparaît est sa plus courte distance au départ.',
      show: WHO, state: { p0: 'on' }, badge: tags([0, 1, 1, 2, 3], 'saut '), lit: ['p0>p1', 'p0>p2', 'p2>p3', 'p3>p4'],
      metrics: { 'Nœud': 'départ 0', Calcul: '0 → 2 → 3 → 4', 'Résultat': '4 est à 3 sauts' } },
    { name: 'Message passing : écouter ses voisins', text: 'Chaque nœud porte un nombre h (inventé ici : 4, 2, 0, 6, 2), par exemple une note qu\'il donne à un film. Un tour de <i>message passing</i> : chacun remplace son h par la <b>moyenne de ses voisins</b>. Pour le nœud 2, voisins 0, 1 et 3 : (4 + 2 + 6) / 3 = <b>4</b>. C\'est l\'opération de base d\'un <i>GNN</i> (<i>graph neural network</i>).',
      show: WHO, state: { p2: 'on' }, badge: tags(H0, 'h = '), lit: ['p0>p2', 'p1>p2', 'p2>p3'], flow: [['p0', 'p2'], ['p1', 'p2'], ['p3', 'p2']],
      metrics: { 'Nœud': '2', Calcul: '(4 + 2 + 6) / 3', 'Résultat': 'nouveau h = 4' } },
    { name: 'Tous d\'un coup : une multiplication', text: 'Divise chaque ligne de A par son degré : la ligne 2 devient [⅓, ⅓, 0, ⅓, 0]. Multiplier cette matrice par la colonne h fait la moyenne des voisins pour tout le monde à la fois : ligne 2 → ⅓ × 4 + ⅓ × 2 + ⅓ × 6 = 4. Résultat : <b>[1, 2, 4, 1, 6]</b>. Un GNN multiplie ensuite par ses poids W, qu\'il apprend.',
      show: [...WHO, 'A', 'h', 'out'], state: { p2: 'on' }, rows: { A: NORM }, cells: { A: { '2,*': 'on' }, h: { '0,0': 'on', '1,0': 'on', '3,0': 'on' }, out: { '2,0': 'ok' } }, badge: { ...tags(H1), A: 'A, lignes ÷ degré' },
      metrics: { 'Nœud': 'tous', Calcul: 'A normalisée × h', 'Résultat': '[1, 2, 4, 1, 6]' } },
    { name: 'Deux tours : deux sauts', text: 'Refais un tour sur ces nouveaux nombres. Nœud 0, voisins 1 et 2 : (2 + 4) / 2 = <b>3</b>. Mais le 4 du nœud 2 contenait déjà le 6 du nœud 3 : en deux tours, l\'information de 3 est arrivée chez 0, qui ne le connaît pas. K tours font voir à chaque nœud ce qui est à K sauts.',
      show: [...WHO, 'A', 'h', 'out'], state: { p0: 'on' }, rows: { A: NORM, h: H1.map((v) => [v]), out: H2.map((v) => [v]) }, cells: { A: { '0,*': 'on' }, h: { '1,0': 'on', '2,0': 'on' }, out: { '0,0': 'ok' } }, badge: { ...tags(H2), A: 'A, lignes ÷ degré' }, lit: ['p0>p2', 'p2>p3'], flow: [['p3', 'p2', 'p0']],
      metrics: { 'Nœud': '0', Calcul: '(2 + 4) / 2', 'Résultat': 'nouveau h = 3' } },
    { name: 'Le laplacien trouve la coupure', text: 'Le <b>laplacien</b> L = D − A : le degré sur la diagonale, −1 pour chaque lien. Ses valeurs propres (les étirements d\'une matrice, vus plus tôt) sont 0 ; 0,52 ; 2,31 ; 3 ; 4,17 : un seul 0, donc un seul morceau. Le vecteur propre de la deuxième, 0,52, donne un nombre par nœud : son signe range 0, 1, 2 d\'un côté et 3, 4 de l\'autre. C\'est le <i>spectral clustering</i> : il coupe au lien le plus fragile.',
      show: [...WHO, 'A'], state: { p0: 'ok', p1: 'ok', p2: 'ok', p3: 'hot', p4: 'hot' }, rows: { A: LAP }, cells: { A: { '0,0': 'on', '1,1': 'on', '2,2': 'on', '3,3': 'on', '4,4': 'on' } }, badge: { ...tags(['0,42', '0,42', '0,20', '−0,34', '−0,70']), A: 'L = D − A' }, cut: ['p2>p3'],
      metrics: { 'Nœud': 'tous', Calcul: 'signe du vecteur', 'Résultat': '{0, 1, 2} et {3, 4}' } },
  ],
}
}
