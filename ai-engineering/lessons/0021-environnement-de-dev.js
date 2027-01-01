// The scene of the lesson: the dev environment. The four layers, the routes of the preflight (beginner: 2 required tools, 9 put off;
// ml-foundations: python, git and numpy required), its lines [PASS] / [FAIL] and « Result: n/n » are those of the repo's lesson and
// of its code/verify.py (read, not run). The story around them (numpy installed in the global Python, then a new empty venv) is an
// invented example. The layers and the preflight's output are lists between brackets; the PC, the package index and the two package
// folders are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const ALL = ['pc', 'stack', 'cloud', 'glob']
const RUN = ['pc', 'out', 'glob', 'venv']
const out = (...lines) => ({ out: lines.map((l) => [l]) })
window.SCENE = {
  nodes: {
    pc: { at: P(1.9, 0.3), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    cloud: { at: P(5.1, 0.2), kind: 'cloud', size: 1.3, color: 'grey', label: 'Index (PyPI)' },
    glob: { at: P(3.3, 5.5), kind: 'database', label: 'Python global' },
    venv: { at: P(5.1, 5.5), kind: 'database', color: 'blue', label: '.venv' },
    stack: { at: P(0, 5.8), kind: 'matrix', cw: 236, rows: [['4 · Librairies : numpy, torch'], ['3 · Langages : Python, Node'], ['2 · Gestionnaires : uv, pip'], ['1 · Système : Windows, git']], label: 'Les quatre couches' },
    out: { at: P(0, 5.8), kind: 'matrix', cw: 236, rows: [[''], [''], [''], ['']], label: 'Ce qu\'affiche le préflight' },
  },
  links: [['pc', 'cloud'], ['cloud', 'glob'], ['cloud', 'venv'], ['pc', 'glob'], ['pc', 'venv']],
  metrics: ['Route', 'Requis réussis', 'Remis à plus tard'],
  legend: { 'python cherche un paquet': '#1d5fbf', 'installation': '#b7791f' },
  steps: [
    { name: 'Quatre couches', text: 'Un environnement de travail, c\'est quatre couches posées l\'une sur l\'autre : le système, les gestionnaires de paquets (les programmes qui installent), les langages, puis les librairies d\'IA. Chaque couche a besoin de celle du dessous. On installe donc de bas en haut.',
      show: ['pc', 'stack'],
      metrics: { Route: '–', 'Requis réussis': '–', 'Remis à plus tard': '–' } },
    { name: 'Le système d\'abord', text: 'Couche 1 : Windows, un terminal (PowerShell ou Git Bash) et git. Le dépôt donne les commandes de macOS et de Linux ; sous Windows, git s\'installe avec <code>winget install --id Git.Git -e</code>. Tu vérifies avec <code>git --version</code> : une version s\'affiche, la couche tient.',
      show: ['pc', 'stack'], cells: { stack: { '3,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'git --version' } },
    { name: 'Le langage et son installeur', text: 'Couches 2 et 3 : un gestionnaire de paquets, puis Python 3.11 ou plus récent. Le dépôt prend <i>uv</i>, un gestionnaire rapide qui sait aussi installer Python ; <i>pip</i>, livré avec Python, fait le même travail. Ton Python est déjà là : <code>python --version</code> le dit.',
      show: ['pc', 'stack'], cells: { stack: { '3,0': 'ok', '2,0': 'on', '1,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'python --version' } },
    { name: 'Une librairie arrive', text: 'Couche 4 : les librairies. <code>python -m pip install numpy</code> va chercher numpy (le calcul sur des tableaux de nombres) dans un index en ligne, PyPI, et le range dans le dossier de paquets du Python qui a lancé la commande. Retiens ce détail : il sert dans deux étapes.',
      show: ALL, cells: { stack: { '3,0': 'ok', '2,0': 'ok', '1,0': 'ok', '0,0': 'on' } }, cut: ['pc>glob'], state: { glob: 'ok' }, badge: { pc: 'pip install numpy', glob: 'numpy' },
      flow: [{ path: ['pc', 'cloud', 'glob'], kind: 'installation' }] },
    { name: 'Chaque Python a ses paquets', text: 'Un <i>virtual environment</i> (venv) est un dossier qui contient son propre Python et ses propres paquets : <code>python -m venv .venv</code> le crée, <code>.venv\\Scripts\\Activate.ps1</code> l\'active dans PowerShell. Un venv neuf est vide. Une fois activé, <code>python</code> ne cherche plus que dans ce dossier : un projet ne casse plus les versions d\'un autre.',
      show: [...ALL, 'venv'], cells: { stack: { '*,0': 'ok' } }, cut: ['pc>cloud', 'cloud>glob', 'cloud>venv', 'pc>glob'], state: { venv: 'on' }, badge: { pc: 'Activate.ps1', glob: 'numpy', venv: 'vide' },
      flow: [{ path: ['pc', 'venv'], kind: 'python cherche un paquet' }] },
    { name: 'Le préflight, route beginner', text: 'Le dépôt fournit un <i>preflight</i>, un script qui vérifie ton installation avant le départ. Tu choisis une route ; il ne teste que ce qu\'elle exige. La route beginner exige Python et git, et remet 9 outils à plus tard. Résultat : 2/2, tu peux commencer.',
      show: RUN, rows: out('[PASS] Python 3.11+', '[PASS] Git', '9 outils : plus tard', 'Result: 2/2'), cells: { out: { '0,0': 'ok', '1,0': 'ok', '3,0': 'ok' } },
      cut: ['pc>glob', 'pc>venv'], state: { pc: 'on' }, badge: { pc: '--route beginner', glob: 'numpy', venv: 'vide' },
      metrics: { Route: 'beginner', 'Requis réussis': ['2 / 2', 'good'], 'Remis à plus tard': '9' } },
    { name: 'Une route plus exigeante', text: 'La route ml-foundations exige aussi numpy. Le préflight demande au Python qui l\'exécute s\'il peut l\'importer. C\'est celui du venv, dont le dossier est vide : [FAIL], 2/3. numpy est bien sur le PC, mais chez l\'autre Python. La ligne d\'échec nomme le Python interrogé et donne la commande de réparation.',
      show: RUN, rows: out('[PASS] Python 3.11+', '[PASS] Git', '[FAIL] NumPy', 'Result: 2/3'), cells: { out: { '0,0': 'ok', '1,0': 'ok', '2,0': 'hot', '3,0': 'hot' } },
      cut: ['pc>glob'], state: { venv: 'hot' }, badge: { pc: '--route ml-foundations', glob: 'numpy', venv: 'pas de numpy' },
      flow: [{ path: ['pc', 'venv'], kind: 'python cherche un paquet' }],
      metrics: { Route: 'ml-foundations', 'Requis réussis': ['2 / 3', 'bad'], 'Remis à plus tard': '5' } },
    { name: 'Réparer, puis relancer', text: 'Le venv toujours actif, tu lances la commande donnée : <code>python -m pip install numpy</code>. numpy arrive cette fois dans le dossier du venv. Tu relances le préflight : 3/3, et il affiche la commande de la première leçon. La règle : corriger la première ligne en échec, relancer, recommencer.',
      show: [...RUN, 'cloud'], rows: out('[PASS] Python 3.11+', '[PASS] Git', '[PASS] NumPy', 'Result: 3/3'), cells: { out: { '*,0': 'ok' } },
      cut: ['pc>glob', 'cloud>glob', 'pc>venv'], state: { venv: 'ok' }, badge: { pc: 'pip install numpy', glob: 'numpy', venv: 'numpy' },
      flow: [{ path: ['pc', 'cloud', 'venv'], kind: 'installation' }],
      metrics: { 'Requis réussis': ['3 / 3', 'good'] } },
  ],
}
}
