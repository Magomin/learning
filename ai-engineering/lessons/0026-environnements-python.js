// The scene of the lesson: one virtual environment per project. The two projects (A needs torch 2.4.0, B torch 2.1.0), the conflict
// in a single Python, a .venv per project, the forgotten activation, the size of a .venv (200 MB to 2 GB), the lines of pyproject.toml
// (requires-python >=3.11, numpy>=1.26, torch>=2.3) and the lockfile commands are those of the repo's lesson. The exact versions the
// lockfile pins (torch 2.4.0, numpy 1.26.4) and the colleague are an invented example.
// What a project needs is a word (a token); each Python's package folder is a database, a venv always blue; the two files are lists
// between brackets; the PCs are laptops.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const ONE = ['projA', 'pc', 'projB', 'glob']
const TWO = [...ONE, 'venvA', 'venvB']
const INSTALL = 'installation', USED = 'python utilisé', SHARED = 'mis dans git'
window.SCENE = {
  nodes: {
    projA: { at: P(0.2, 0.2), kind: 'token', text: 'torch 2.4.0', label: 'Projet A veut' },
    pc: { at: P(2.5, 0.3), kind: 'laptop', size: 1.4, label: 'Ton PC' },
    projB: { at: P(4.8, 0.2), kind: 'token', text: 'torch 2.1.0', label: 'Projet B veut' },
    mate: { at: P(4.8, 0.3), kind: 'laptop', size: 1.4, label: 'Collègue' },
    venvA: { at: P(0.1, 5.6), kind: 'database', color: 'blue', label: '.venv de A' },
    glob: { at: P(2.5, 5.6), kind: 'database', label: 'Python global' },
    venvB: { at: P(4.9, 5.6), kind: 'database', color: 'blue', label: '.venv de B' },
    venvC: { at: P(4.9, 5.6), kind: 'database', color: 'blue', label: 'Son .venv' },
    pyp: { at: P(2.5, 5.6), kind: 'matrix', cw: 236, rows: [['requires-python = ">=3.11"'], ['"torch>=2.3"'], ['"numpy>=1.26"']], label: 'pyproject.toml' },
    lock: { at: P(2.5, 5.6), kind: 'matrix', cw: 236, rows: [['torch==2.4.0'], ['numpy==1.26.4'], ['… et leurs dépendances']], label: 'requirements.lock' },
  },
  links: [['pc', 'glob'], ['pc', 'venvA'], ['pc', 'venvB'], ['pc', 'pyp'], ['pc', 'lock'], ['lock', 'venvC'], ['mate', 'venvC']],
  metrics: ['Projet A', 'Projet B', 'Python qui répond'],
  legend: { [INSTALL]: '#b7791f', [USED]: '#1d5fbf', [SHARED]: '#2e7d32' },
  steps: [
    { name: 'Deux projets, un seul Python', text: 'Rappel : un Python range ses paquets dans un seul dossier, et ce dossier ne garde qu\'une version de chaque paquet. Le projet A a besoin de torch 2.4.0 (<i>PyTorch</i>, la librairie des réseaux de neurones), le projet B de torch 2.1.0. Pour l\'instant, ton PC n\'a que son Python global.',
      show: ONE, badge: { glob: 'pas de torch' },
      metrics: { 'Projet A': '–', 'Projet B': '–', 'Python qui répond': 'global' } },
    { name: 'A s\'installe', text: 'Pour le projet A, tu lances <code>python -m pip install torch==2.4.0</code>. torch 2.4.0 arrive dans le dossier du Python global. Le projet A trouve ce qu\'il veut : il marche.',
      show: ONE, state: { projA: 'ok', glob: 'on' }, badge: { pc: 'pip install torch==2.4.0', glob: 'torch 2.4.0' },
      flow: [{ path: ['pc', 'glob'], kind: INSTALL }],
      metrics: { 'Projet A': ['marche', 'good'] } },
    { name: 'B écrase A', text: 'La semaine suivante, pour le projet B : <code>python -m pip install torch==2.1.0</code>. pip désinstalle la 2.4.0 pour poser la 2.1.0 à sa place. B marche, A est cassé. Remettre la 2.4.0 casserait B. Ce va-et-vient sans issue s\'appelle <i>dependency hell</i>, l\'enfer des dépendances.',
      show: ONE, state: { projA: 'hot', projB: 'ok', glob: 'hot' }, badge: { pc: 'pip install torch==2.1.0', glob: 'torch 2.1.0' },
      flow: [{ path: ['pc', 'glob'], kind: INSTALL }],
      metrics: { 'Projet A': ['cassé', 'bad'], 'Projet B': ['marche', 'good'] } },
    { name: 'Un venv par projet', text: 'Dans le dossier de chaque projet, <code>python -m venv .venv</code> crée un <i>virtual environment</i> : un dossier <code>.venv</code> avec son propre Python et ses propres paquets. Chaque projet y installe sa version de torch. Les deux marchent en même temps, sur le même PC, et le Python global n\'est plus touché.',
      show: TWO, cut: ['pc>glob'], state: { projA: 'ok', projB: 'ok', venvA: 'ok', venvB: 'ok' }, badge: { venvA: 'torch 2.4.0', glob: 'torch 2.1.0', venvB: 'torch 2.1.0' },
      flow: [{ path: ['pc', 'venvA'], kind: INSTALL }, { path: ['pc', 'venvB'], kind: INSTALL }],
      metrics: { 'Projet A': ['marche', 'good'], 'Projet B': ['marche', 'good'], 'Python qui répond': '–' } },
    { name: 'Activer, c\'est choisir', text: 'Dans le dossier de A : <code>.venv\\Scripts\\Activate.ps1</code> (PowerShell) ou <code>source .venv/Scripts/activate</code> (Git Bash). L\'invite du terminal affiche <code>(.venv)</code> et <code>python</code> désigne maintenant celui de A. Pour le vérifier : <code>(Get-Command python).Source</code> en PowerShell, <code>which python</code> en Git Bash ; le chemin doit passer par <code>.venv</code>.',
      show: TWO, cut: ['pc>glob', 'pc>venvB'], state: { projA: 'ok', venvA: 'on' }, badge: { pc: '(.venv) PS>', venvA: 'torch 2.4.0', glob: 'torch 2.1.0', venvB: 'torch 2.1.0' },
      flow: [{ path: ['pc', 'venvA'], kind: USED }],
      metrics: { 'Python qui répond': ['.venv de A', 'good'] } },
    { name: 'Le terminal neuf', text: 'Tu ouvres un autre terminal et tu lances <code>python train.py</code> sans activer. Pas de <code>(.venv)</code> dans l\'invite : c\'est le Python global qui répond, avec son torch 2.1.0. Le script de A tourne avec la mauvaise version, ou s\'arrête sur un paquet introuvable. L\'activation vaut pour un terminal, pas pour tout le PC.',
      show: TWO, cut: ['pc>venvA', 'pc>venvB'], state: { projA: 'hot', glob: 'hot' }, badge: { pc: 'PS> python train.py', venvA: 'torch 2.4.0', glob: 'torch 2.1.0', venvB: 'torch 2.1.0' },
      flow: [{ path: ['pc', 'glob'], kind: USED }],
      metrics: { 'Projet A': ['mauvais torch', 'bad'], 'Python qui répond': ['global', 'bad'] } },
    { name: 'Décrire au lieu de copier', text: 'Un <code>.venv</code> pèse de 200 Mo à 2 Go et ne marche que sur la machine qui l\'a créé : il va dans <code>.gitignore</code>, jamais dans git. Ce que tu commites, c\'est sa recette, <code>pyproject.toml</code> : la version de Python exigée et les paquets, chacun avec sa version minimale.',
      show: ['projA', 'pc', 'venvA', 'pyp'], cut: ['pc>venvA'], state: { venvA: 'hot' }, cells: { pyp: { '*,0': 'on' } }, badge: { pc: 'git commit', venvA: '200 Mo à 2 Go' },
      flow: [{ path: ['pc', 'pyp'], kind: SHARED }],
      metrics: { 'Projet A': ['marche', 'good'], 'Python qui répond': '.venv de A' } },
    { name: 'Le lockfile fige tout', text: '<code>torch>=2.3</code> accepte la 2.4.0 comme toute version plus récente : un collègue qui installe plus tard peut recevoir autre chose que toi. Le <i>lockfile</i> écrit la version exacte de chaque paquet, dépendances des dépendances comprises ; avec uv, <code>uv pip compile pyproject.toml -o requirements.lock</code>. Ton collègue clone le dépôt, crée son venv et lance <code>uv pip install -r requirements.lock</code> : mêmes versions que chez toi.',
      show: ['pc', 'venvA', 'lock', 'mate', 'venvC'], cut: ['pc>venvA'], state: { venvA: 'ok', venvC: 'ok' }, cells: { lock: { '*,0': 'ok' } }, badge: { venvA: 'torch 2.4.0', venvC: 'torch 2.4.0', mate: 'install -r …lock' },
      flow: [{ path: ['pc', 'lock'], kind: SHARED }, { path: ['lock', 'venvC'], kind: INSTALL }],
      metrics: { 'Projet A': ['identique', 'good'], 'Projet B': '–', 'Python qui répond': '–' } },
  ],
}
}
