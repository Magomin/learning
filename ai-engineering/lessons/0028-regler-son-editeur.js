// The scene of the lesson: the editor setup. From the repo's lesson and its code/vscode/settings.json and extensions.json (read, not run):
// the extensions, the settings (typeCheckingMode basic, formatOnSave, Black at 88, autoSave afterDelay 1000 ms), the shortcuts,
// the ~/.ssh/config entry (gpu-box, 203.0.113.50, ubuntu, id_ed25519) and the Remote SSH steps.
// The file scale.py is an invented example: scale("3") gives "33" and scale(3.0) gives 6.0, recomputed with python.
// The file, the list of extensions and the SSH config are lists between brackets; you, the PC, Pylance (a program, drawn as a small
// server because it is a language server), the terminal and the GPU machine are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const DEF = 'def scale(x: float) -> float:', RET = '\u00a0\u00a0\u00a0\u00a0return x * 2', BUG = 'y=scale( "3" )', FIXED = 'y = scale(3.0)', OUT = 'print(y)'
const file = (call) => ({ code: [[DEF], [RET], [call], [OUT]] })
window.SCENE = {
  nodes: {
    you: { at: P(0, 0.3), kind: 'person', size: 1.8, label: 'Toi' },
    pc: { at: P(2.2, 0.3), kind: 'laptop', size: 1.5, label: 'VS Code (ton PC)' },
    pylance: { at: P(4.7, 0.3), kind: 'server', size: 0.8, color: 'yellow', label: 'Pylance' },
    gpu: { at: P(4.9, 0.3), kind: 'server', color: 'blue', label: 'gpu-box (distante)' },
    term: { at: P(5.1, 6), kind: 'screen', label: 'Terminal' },
    code: { at: P(1.1, 5.6), kind: 'matrix', cw: 250, rows: [[DEF], [RET], [BUG], [OUT]], label: 'scale.py' },
    ext: { at: P(1.1, 5.6), kind: 'matrix', cw: 250, rows: [['Pylance · types, complétion'], ['Black Formatter · mise en forme'], ['Jupyter · carnets de code'], ['Remote SSH · machine distante']], label: 'Extensions' },
    ssh: { at: P(1.1, 5.6), kind: 'matrix', cw: 276, rows: [['Host gpu-box'], ['HostName 203.0.113.50'], ['User ubuntu'], ['IdentityFile ~/.ssh/id_ed25519']], label: 'Fichier .ssh\\config' },
  },
  links: [['you', 'pc'], ['pc', 'pylance', 'both'], ['pc', 'term'], ['pc', 'gpu', 'both'], ['gpu', 'term']],
  metrics: ['Erreurs signalées', 'Résultat affiché', 'Le code tourne sur'],
  legend: { 'ton code': '#1d5fbf', 'erreur signalée': '#c4242a', 'SSH': '#b7791f' },
  steps: [
    { name: 'Un bug qui ne plante pas', text: 'Dans un éditeur nu, tu écris <code>scale.py</code> : une fonction qui double un nombre. Tu l\'appelles avec <code>"3"</code>, un texte, au lieu de <code>3.0</code>. Python ne vérifie pas le <code>: float</code> de la première ligne : doubler un texte, c\'est le répéter. Le script affiche 33, sans aucun message d\'erreur. L\'éditeur n\'a rien dit.',
      show: ['you', 'pc', 'code', 'term'], state: { term: 'hot' }, badge: { term: 'python scale.py → 33' },
      flow: [{ path: ['pc', 'term'], kind: 'ton code' }],
      metrics: { 'Erreurs signalées': '0', 'Résultat affiché': ['33', 'bad'], 'Le code tourne sur': 'ton PC' } },
    { name: 'Une base et des extensions', text: 'VS Code est gratuit et identique sous Windows, macOS et Linux. Seul, il sait peu de chose : chaque capacité vient d\'une <i>extension</i>, qu\'on installe d\'une ligne, par exemple <code>code --install-extension ms-python.vscode-pylance</code>. Le dépôt en installe huit ; ces quatre-là portent la leçon.',
      show: ['you', 'pc', 'ext'], state: { pc: 'on' }, badge: { pc: 'code --install-extension' },
      metrics: { 'Résultat affiché': '–' } },
    { name: 'Pylance lit pendant que tu tapes', text: 'Pylance est un <i>language server</i> : un programme à part, à côté de l\'éditeur. À chaque frappe, VS Code lui envoie le texte du fichier ; il répond avec les erreurs, les types et la complétion. Avec le réglage <code>"python.analysis.typeCheckingMode": "basic"</code>, il compare ce que tu donnes à ce que la fonction attend : un texte là où il faut un <code>float</code>. La ligne est soulignée avant que rien ne tourne.',
      show: ['you', 'pc', 'pylance', 'code'], cells: { code: { '2,0': 'hot' } }, state: { pylance: 'hot' }, badge: { pylance: 'texte ≠ float' },
      flow: [{ path: ['pc', 'pylance'], kind: 'ton code' }, { path: ['pylance', 'pc'], kind: 'erreur signalée' }],
      metrics: { 'Erreurs signalées': ['1', 'bad'] } },
    { name: 'Enregistrer remet en forme', text: 'Tu corriges : <code>3.0</code>. Avec <code>"editor.formatOnSave": true</code>, chaque enregistrement passe le fichier à Black, un <i>formatter</i> : il réécrit les espaces et coupe les lignes de plus de 88 caractères. <code>y=scale( 3.0 )</code> devient <code>y = scale(3.0)</code>. Et <code>"files.autoSave": "afterDelay"</code> enregistre tout seul : le terminal ne lancera jamais une vieille version du fichier.',
      show: ['you', 'pc', 'pylance', 'code'], rows: file(FIXED), cells: { code: { '2,0': 'ok' } }, state: { pc: 'on' }, badge: { pc: 'Ctrl+S', pylance: 'rien à signaler' },
      metrics: { 'Erreurs signalées': ['0', 'good'] } },
    { name: 'Le terminal dans l\'éditeur', text: '<code>Ctrl+`</code> ouvre un terminal dans VS Code, déjà placé dans le dossier du projet : sous Windows c\'est PowerShell, et son menu propose Git Bash. <code>python scale.py</code> affiche maintenant 6.0. On peut le couper en deux : un côté lance le script, l\'autre surveille la carte graphique.',
      show: ['you', 'pc', 'code', 'term'], rows: file(FIXED), cells: { code: { '2,0': 'ok' } }, state: { term: 'ok' }, badge: { pc: 'Ctrl+`', term: 'python scale.py → 6.0' },
      flow: [{ path: ['pc', 'term'], kind: 'ton code' }],
      metrics: { 'Résultat affiché': ['6.0', 'good'] } },
    { name: 'Le GPU est ailleurs', text: 'Un vrai entraînement tourne sur une autre machine, louée ou au labo, qui a une grosse carte graphique (GPU). On y entre par <i>SSH</i>, une connexion chiffrée qui ouvre un terminal à distance. Dans le fichier <code>C:\\Users\\toi\\.ssh\\config</code>, tu lui donnes un nom court. Ensuite <code>ssh gpu-box</code> vaut <code>ssh ubuntu@203.0.113.50</code> (l\'adresse d\'exemple du dépôt).',
      show: ['you', 'pc', 'gpu', 'ssh'], cells: { ssh: { '0,0': 'on', '1,0': 'on', '2,0': 'on' } }, cut: ['pc>gpu'], badge: { pc: 'ssh gpu-box', gpu: '203.0.113.50' },
      metrics: { 'Résultat affiché': '–' } },
    { name: 'Une clé au lieu du mot de passe', text: '<code>ssh-keygen -t ed25519</code> fabrique deux fichiers. La clé privée, <code>id_ed25519</code>, reste sur ton PC et n\'en sort jamais. La clé publique, <code>id_ed25519.pub</code>, est copiée sur le serveur, qui te reconnaît ensuite sans mot de passe. Le dépôt la copie avec <code>ssh-copy-id</code> : cette commande existe dans Git Bash, pas dans PowerShell.',
      show: ['you', 'pc', 'gpu', 'ssh'], cells: { ssh: { '3,0': 'on' } }, state: { gpu: 'on' }, badge: { pc: 'id_ed25519', gpu: 'id_ed25519.pub' },
      flow: [{ path: ['pc', 'gpu'], kind: 'SSH' }] },
    { name: 'Remote SSH : l\'écran ici, le code là-bas', text: '<code>Ctrl+Shift+P</code>, puis « Remote-SSH: Connect to Host » et gpu-box. VS Code installe tout seul une petite partie serveur sur la machine. Ta fenêtre reste sur ton PC, mais les fichiers ouverts, le terminal et les programmes lancés sont ceux de gpu-box : <code>python train.py</code> y utilise son GPU. Rien à copier d\'une machine à l\'autre.',
      show: ['you', 'pc', 'gpu', 'term'], cut: ['pc>term'], state: { gpu: 'ok', term: 'ok' }, badge: { pc: 'Remote-SSH', gpu: 'partie serveur', term: 'ubuntu@gpu-box' },
      flow: [{ path: ['pc', 'gpu'], kind: 'SSH' }, { path: ['gpu', 'term'], kind: 'SSH' }],
      metrics: { 'Le code tourne sur': ['gpu-box', 'good'] } },
  ],
}
}
