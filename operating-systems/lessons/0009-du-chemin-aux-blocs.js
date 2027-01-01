// The scene of the lesson: opening and reading /foo/bar, the example of OSTEP, chapter 40, section 40.6 and figure 40.3.
// From the book: the root's inode number 2, foo's inode number 44, the 12 KB file in 3 blocks of 4 KB, the 5 reads of open(). The inode number 61 of bar is invented.
// P(u, v, z) places a node by its position on screen: u to the right, v downward, z up. Back row: the inodes. Front row: the data blocks.
{ // a block, so that these names stay out of the page: the home loads several scene files
const P = (u, v, z = 0) => [(v + u) / 2, (v - u) / 2, z]
const PATH = ['iroot', 'droot', 'ifoo', 'dfoo', 'ibar', 'b0'], BLOCKS = ['b0', 'b1', 'b2']
const HOPS = PATH.slice(1).map((id, i) => [PATH[i], id])
// What the disk looks like once the first n nodes of the path have been read: those are lit, the last one stronger, the links beyond are hidden.
const read = (n) => {
  const state = {}
  ;[...PATH, 'b1', 'b2'].forEach((id) => { state[id] = 'off' })
  PATH.slice(0, n).forEach((id, i) => { state[id] = i === n - 1 ? 'on' : 'ok' })
  return { state, cut: HOPS.slice(Math.max(0, n - 1)).map(([a, b]) => `${a}>${b}`) }
}
window.SCENE = {
  nodes: {
    iroot: { at: P(-7, 0), kind: 'cell', color: 'yellow', text: '2', label: 'inode de /' },
    droot: { at: P(-4.2, 7), dims: [1.5, 1.5, 0.5], color: 'blue', text: 'foo → 44', label: 'contenu de /' },
    ifoo: { at: P(-1.4, 0), kind: 'cell', color: 'yellow', text: '44', label: 'inode de foo' },
    dfoo: { at: P(1.4, 7), dims: [1.5, 1.5, 0.5], color: 'blue', text: 'bar → 61', label: 'contenu de foo' },
    ibar: { at: P(4.2, 0), kind: 'cell', color: 'yellow', text: '61', label: 'inode de bar' },
    b0: { at: P(7, 7), kind: 'cell', color: 'green', label: 'contenu de bar' },
    b1: { at: P(7, 7, 0.6), kind: 'cell', color: 'green' },
    b2: { at: P(7, 7, 1.2), kind: 'cell', color: 'green' },
  },
  links: HOPS,
  metrics: ['Chemin résolu', 'Lectures sur le disque'],
  steps: [
    { name: 'Un nom, et des blocs numérotés', text: "Ton programme demande <code>open(\"/foo/bar\")</code>. Le disque, lui, ne connaît pas les noms : ce n'est qu'une suite de blocs numérotés de 4 KB. Le <i>file system</i> doit trouver, parmi eux, ceux qui contiennent bar.",
      ...read(0),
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
      state: { iroot: 'ok', droot: 'ok', ifoo: 'ok', dfoo: 'ok', ibar: 'on', b0: 'on', b1: 'on', b2: 'on' }, badge: { b2: '3 blocs' }, flow: [['ibar', 'b0']],
      metrics: { 'Lectures sur le disque': '5, puis 2 par bloc' } },
    { name: 'Un dossier de plus, deux lectures', text: "Chaque dossier ajouté au chemin coûte au moins deux lectures : son inode, puis son contenu. C'est pourquoi le système garde en mémoire les blocs lus récemment : rouvrir le même fichier ne redemande presque rien au disque.",
      state: { iroot: 'ok', droot: 'ok', ifoo: 'ok', dfoo: 'ok', ibar: 'ok', b0: 'ok', b1: 'ok', b2: 'ok' },
      metrics: { 'Lectures sur le disque': '2 par dossier' } },
  ],
}
}
