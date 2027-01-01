// The scene of the lesson: a Jupyter notebook and its kernel. The kernel as a separate Python process that keeps the variables,
// the cells run in the order you click, the two traps (out-of-order execution, hidden state) and their fix (restart and run all)
// are those of the repo's lesson. The three cells (x = 10, x = x * 2, x + 1) and their figures (21, 40, 41) are an invented example.
// The notebook is drawn as what it is, a list of cells between brackets, each with its execution counter; the kernel's memory is
// a list too; JupyterLab's page is the laptop and the kernel a server (a process apart).
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const ALL = ['pc', 'nb', 'kernel', 'mem']
const nb = (a, b, c) => ({ nb: [[a], [b], [c]] })
const mem = (v) => ({ mem: [[v]] })
const ASK = 'cellule envoyée', BACK = 'résultat'
window.SCENE = {
  nodes: {
    pc: { at: P(0.2, 0.2), kind: 'laptop', size: 1.5, label: 'JupyterLab' },
    nb: { at: P(0, 5.6), kind: 'matrix', cw: 236, rows: [[''], [''], ['']], label: 'Notebook (.ipynb)' },
    kernel: { at: P(3.3, 2.4), kind: 'server', color: 'blue', label: 'Kernel (Python)' },
    mem: { at: P(3.1, 7.4), kind: 'matrix', cw: 120, rows: [['']], label: 'Mémoire du kernel' },
  },
  links: [['pc', 'nb'], ['nb', 'kernel', 'both'], ['kernel', 'mem', 'both']],
  metrics: ['Compteur', 'x en mémoire', 'Affiché'],
  legend: { [ASK]: '#1d5fbf', [BACK]: '#2e7d32' },
  steps: [
    { name: 'Un notebook, des cellules', text: 'Un <i>notebook</i> Jupyter est un fichier <code>.ipynb</code> : une liste de cellules, du code ou du texte. Tu l\'ouvres dans JupyterLab (<code>python -m pip install jupyterlab</code> puis <code>jupyter lab</code>, dans ton venv activé) ou dans VS Code avec l\'extension Jupyter. Ici, trois cellules de code ; les crochets vides <code>[ ]</code> disent qu\'aucune n\'a encore tourné.',
      show: ['pc', 'nb'], rows: nb('[ ]   x = 10', '[ ]   x = x * 2', '[ ]   x + 1'),
      metrics: { Compteur: '–', 'x en mémoire': '–', 'Affiché': '–' } },
    { name: 'Le kernel exécute', text: 'Derrière la page tourne le <i>kernel</i> : un processus Python à part, qui garde les variables en mémoire. <code>Maj+Entrée</code> lui envoie la cellule ; il l\'exécute et retient x = 10. Le crochet devient <code>[1]</code> : c\'est le compteur d\'exécutions du kernel, pas le rang de la cellule.',
      show: ALL, rows: { ...nb('[1]   x = 10', '[ ]   x = x * 2', '[ ]   x + 1'), ...mem('x = 10') }, cells: { nb: { '0,0': 'on' }, mem: { '0,0': 'on' } }, state: { kernel: 'on' }, badge: { pc: 'Maj+Entrée' },
      flow: [{ path: ['nb', 'kernel', 'mem'], kind: ASK }],
      metrics: { Compteur: '1', 'x en mémoire': '10' } },
    { name: 'Une mémoire pour toutes', text: 'Tu lances la cellule 2. Elle lit le x laissé par la cellule 1 et le double : 10 × 2 = 20. Toutes les cellules parlent au même kernel, donc ce qu\'une cellule crée, les suivantes le trouvent.',
      show: ALL, rows: { ...nb('[1]   x = 10', '[2]   x = x * 2', '[ ]   x + 1'), ...mem('x = 20') }, cells: { nb: { '1,0': 'on' }, mem: { '0,0': 'on' } }, state: { kernel: 'on' },
      flow: [{ path: ['nb', 'kernel', 'mem'], kind: ASK }],
      metrics: { Compteur: '2', 'x en mémoire': '20' } },
    { name: 'Le résultat sous la cellule', text: 'La cellule 3 ne contient que <code>x + 1</code>. Le kernel renvoie la valeur de la dernière ligne et la page l\'affiche sous la cellule : 21, sans <code>print</code>. Un tableau ou un graphique s\'affichent de la même façon : le code et ce qu\'il donne restent côte à côte.',
      show: ALL, rows: { ...nb('[1]   x = 10', '[2]   x = x * 2', '[3]   x + 1   →  21'), ...mem('x = 20') }, cells: { nb: { '2,0': 'ok' } }, state: { kernel: 'ok' },
      flow: [{ path: ['kernel', 'nb'], kind: BACK }],
      metrics: { Compteur: '3', 'Affiché': '21' } },
    { name: 'Tu relances la cellule 2', text: 'Tu remontes et tu relances la cellule 2. Le kernel ignore l\'ordre de la page : il prend le x qu\'il a en mémoire, 20, et le double. x vaut 40. Lis les compteurs de haut en bas : [1], [4], [3]. La cellule 3 affiche encore 21, calculé avec l\'ancien x.',
      show: ALL, rows: { ...nb('[1]   x = 10', '[4]   x = x * 2', '[3]   x + 1   →  21'), ...mem('x = 40') }, cells: { nb: { '1,0': 'on', '2,0': 'hot' }, mem: { '0,0': 'on' } }, state: { kernel: 'on' }, badge: { nb: '[1] [4] [3]' },
      flow: [{ path: ['nb', 'kernel', 'mem'], kind: ASK }],
      metrics: { Compteur: '4', 'x en mémoire': ['40', 'bad'], 'Affiché': '21 (périmé)' } },
    { name: 'Même code, autre résultat', text: 'Tu relances la cellule 3 : 40 + 1 = 41. La page dit toujours « 10, fois 2, plus 1 », ce qui fait 21, et elle affiche 41. Un collègue qui lance tout de haut en bas obtiendra 21. C\'est le piège de l\'exécution dans le désordre (<i>out-of-order execution</i>).',
      show: ALL, rows: { ...nb('[1]   x = 10', '[4]   x = x * 2', '[5]   x + 1   →  41'), ...mem('x = 40') }, cells: { nb: { '2,0': 'hot' } }, state: { kernel: 'hot' }, badge: { nb: 'lu : 21 · affiché : 41' },
      flow: [{ path: ['kernel', 'nb'], kind: BACK }],
      metrics: { Compteur: '5', 'Affiché': ['41', 'bad'] } },
    { name: 'La cellule fantôme', text: 'Tu supprimes la cellule 1. La page ne contient plus <code>x = 10</code>, mais x vit toujours dans la mémoire du kernel : la cellule 3 tourne encore et affiche 41. Le notebook dépend d\'une cellule qui n\'existe plus. C\'est l\'état caché (<i>hidden state</i>).',
      show: ALL, rows: { ...nb('(cellule supprimée)', '[4]   x = x * 2', '[6]   x + 1   →  41'), ...mem('x = 40') }, cells: { nb: { '0,0': 'hot' }, mem: { '0,0': 'hot' } }, badge: { mem: 'x est resté' },
      flow: [{ path: ['nb', 'kernel', 'mem'], kind: ASK }],
      metrics: { Compteur: '6', 'x en mémoire': ['40', 'bad'], 'Affiché': ['41', 'bad'] } },
    { name: 'Redémarrer et tout relancer', text: 'Menu Kernel, <i>Restart Kernel and Run All Cells</i> : le kernel est tué, sa mémoire vidée, et les cellules repartent de haut en bas. La première qui reste, <code>x = x * 2</code>, s\'arrête sur <code>NameError: name \'x\' is not defined</code>. Le notebook montre enfin ce qu\'il vaut sur une autre machine.',
      show: ALL, rows: { ...nb('(cellule supprimée)', '[1]   x = x * 2   →  NameError', '[ ]   x + 1'), ...mem('(vide)') }, cells: { nb: { '1,0': 'hot' } }, state: { kernel: 'hot' }, badge: { pc: 'Restart & Run All', kernel: 'x inconnu' },
      flow: [{ path: ['nb', 'kernel'], kind: ASK }],
      metrics: { Compteur: '1', 'x en mémoire': ['aucun', 'bad'], 'Affiché': ['NameError', 'bad'] } },
    { name: 'Réparé, puis vérifié', text: 'Tu remets <code>x = 10</code> en tête et tu refais <i>Restart & Run All</i> : compteurs [1], [2], [3], résultat 21. Ce que dit la page et ce que calcule le kernel sont de nouveau d\'accord. À faire avant chaque partage. Et quand le code marche, il quitte le notebook pour un fichier <code>.py</code> : on explore dans un notebook, on livre dans un script.',
      show: ALL, rows: { ...nb('[1]   x = 10', '[2]   x = x * 2', '[3]   x + 1   →  21'), ...mem('x = 20') }, cells: { nb: { '*,0': 'ok' }, mem: { '0,0': 'ok' } }, state: { kernel: 'ok' }, badge: { pc: 'Restart & Run All', nb: '[1] [2] [3]' },
      flow: [{ path: ['kernel', 'nb'], kind: BACK }],
      metrics: { Compteur: '3', 'x en mémoire': ['20', 'good'], 'Affiché': ['21', 'good'] } },
  ],
}
}
