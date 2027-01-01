// The scene of the lesson: opening and reading /foo/bar, the example of OSTEP, chapter 40, section 40.6 and figure 40.3.
// From the book: the root's inode number 2, foo's inode number 44, the 12 KB file in 3 blocks of 4 KB, the 5 reads of open(). The inode number 61 of bar is invented.
// The picture: an inode is a card (its number, then the three things it holds), a directory's content a table of pairs (name, inode number), bar's content its 3 blocks.
// Top row: the inodes; under each, its content. A card has no label under it, so the arrow to its content crosses nothing. Bottom: the disk as the row of numbered blocks everything above is read from.
// P(c, r) places a node on screen: c to the right (1 = 76 px), r downward (1 = 44 px).
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (c, r) => [c + r, r - c]
const PATH = ['iroot', 'droot', 'ifoo', 'dfoo', 'ibar', 'b0']
const HOPS = PATH.slice(1).map((id, i) => [PATH[i], id])
const inode = (c, title) => ({ at: P(c, 0), kind: 'matrix', cw: 118, rows: [[title], ['taille'], ['droits'], ['blocs ↓']] })
const folder = (c, name, number, label) => ({ at: P(c, 4.6), kind: 'matrix', cw: 52, rows: [['nom', 'inode'], [name, number], ['…', '…']], label })
// The row of each node that a step tints: an inode's title, the pair found in a folder, every block of bar.
const MARK = { iroot: ['0,*'], ifoo: ['0,*'], ibar: ['0,*'], droot: ['1,*'], dfoo: ['1,*'], b0: ['0,*', '1,*', '2,*'] }
const tint = (id, how) => Object.fromEntries(MARK[id].map((key) => [key, how]))
// What the disk looks like once the first n nodes of the path have been read: those are tinted, the last one stronger, the others faded, the links beyond hidden.
const read = (n) => {
  const state = {}, cells = {}
  PATH.forEach((id, i) => { if (i >= n) state[id] = 'off'; else cells[id] = tint(id, i === n - 1 ? 'on' : 'ok') })
  return { state, cells, cut: HOPS.slice(Math.max(0, n - 1)).map(([a, b]) => `${a}>${b}`) }
}
const all = (how, last) => Object.fromEntries(PATH.map((id, i) => [id, tint(id, i >= 4 ? last : how)]))
window.SCENE = {
  nodes: {
    iroot: inode(-1.8, '/ : inode 2'), ifoo: inode(0, 'foo : inode 44'), ibar: inode(1.8, 'bar : inode 61'),
    droot: folder(-1.8, 'foo', 44, 'dans /'), dfoo: folder(0, 'bar', 61, 'dans foo'),
    b0: { at: P(1.8, 4.6), kind: 'matrix', cw: 104, rows: [['bloc de 4 KB'], ['bloc de 4 KB'], ['bloc de 4 KB']], label: 'dans bar' },
    disk: { at: P(0, 7.2), kind: 'matrix', cw: 40, rows: [[0, 1, 2, 3, 4, 5, 6, 7, '…']], label: 'le disque : des blocs numérotés' },
  },
  links: HOPS,
  metrics: ['Chemin résolu', 'Lectures sur le disque'],
  steps: [
    { name: 'Un nom, et des blocs numérotés', text: "Ton programme demande <code>open(\"/foo/bar\")</code>. Le disque, lui, ne connaît pas les noms : ce n'est qu'une suite de blocs numérotés de 4 KB. Le <i>file system</i> doit trouver, parmi eux, ceux qui contiennent bar.",
      ...read(0), cells: { disk: { '0,*': 'on' } },
      metrics: { 'Chemin résolu': '–', 'Lectures sur le disque': '0' } },
    { name: "Départ : l'inode de la racine", text: "Un <b>inode</b> est la fiche d'un fichier ou d'un dossier : sa taille, ses droits, et les numéros des blocs où est son contenu. Pas son nom. Chaque inode a un numéro ; celui de la racine « / » est connu d'avance : 2.",
      ...read(1),
      metrics: { 'Chemin résolu': '/', 'Lectures sur le disque': '1' } },
    { name: 'Le contenu de / : des paires', text: "L'inode 2 indique où est le contenu de la racine. Un <b>dossier</b> n'est qu'une liste de paires (nom, numéro d'inode). Le file system y cherche « foo » et trouve : 44.",
      ...read(2),
      metrics: { 'Lectures sur le disque': '2' } },
    { name: "L'inode de foo", text: "Avec le numéro 44, il lit la fiche de foo. Elle dit que foo est un dossier et où se trouve son contenu.",
      ...read(3),
      metrics: { 'Chemin résolu': '/foo', 'Lectures sur le disque': '3' } },
    { name: 'Le contenu de foo', text: "Même recherche un étage plus bas : dans la liste de foo, l'entrée « bar » donne un numéro d'inode, 61.",
      ...read(4),
      metrics: { 'Lectures sur le disque': '4' } },
    { name: "L'inode de bar : open() a fini", text: "Le file system lit l'inode 61, vérifie que tu as le droit d'ouvrir le fichier et te rend un <i>file descriptor</i>. Cinq lectures sur le disque, et pas encore un seul octet de bar.",
      ...read(5), badge: { ibar: 'open() a fini' },
      metrics: { 'Chemin résolu': '/foo/bar', 'Lectures sur le disque': '5' } },
    { name: 'read() : enfin les données', text: "L'inode de bar liste ses blocs de données : le fichier fait 12 KB, donc 3 blocs de 4 KB. Chaque <code>read()</code> consulte l'inode pour savoir quel bloc lire, puis lit ce bloc.",
      cells: all('ok', 'on'), flow: [['ibar', 'b0']],
      metrics: { 'Lectures sur le disque': '5 + 2 par bloc' } },
    { name: 'Un dossier de plus, deux lectures', text: "Chaque dossier ajouté au chemin coûte au moins deux lectures : son inode, puis son contenu. C'est pourquoi le système garde en mémoire les blocs lus récemment : rouvrir le même fichier ne redemande presque rien au disque.",
      cells: all('ok', 'ok'),
      metrics: { 'Lectures sur le disque': '2 par dossier' } },
  ],
}
}
