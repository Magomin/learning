// The scene of the lesson: one session on a rented GPU machine, from the ssh login to a full disk.
// From the repo's lesson: the folders under /, « Permission denied » fixed by chmod +x, chmod 755 and 644, sudo apt update / install,
// tmux new -s train, Ctrl+B then D, tmux attach -t train, df -h, du -sh, rm -rf checkpoints/epoch_01/ checkpoints/epoch_02/.
// The values r = 4, w = 2, x = 1 are the standard reading of those numbers (4 + 2 = 6, 4 + 2 + 1 = 7, 4 + 1 = 5).
// Invented example: the file train.sh, the machine's name, the epochs, and every disk figure (100 G, 97 G used: 60 + 22 + 12 + 3;
// two checkpoints of 20 G deleted: 97 − 40 = 57).
// The PC, the machine and the package source are their models; the terminal and the rights are lists between brackets; the disk is its bars.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const lines = (...l) => ({ term: [0, 1, 2, 3].map((n) => [l[n] || '']) })
const HEAD = ['', 'r = 4', 'w = 2', 'x = 1', '']
const R644 = [HEAD, ['toi', 'r', 'w', '–', '= 6'], ['groupe', 'r', '–', '–', '= 4'], ['autres', 'r', '–', '–', '= 4']]
const R755 = [HEAD, ['toi', 'r', 'w', 'x', '= 7'], ['groupe', 'r', '–', 'x', '= 5'], ['autres', 'r', '–', 'x', '= 5']]
const bar = (x, y, label, color = 'grey') => ({ bar: [x, y], label, color, width: 0.62 })
window.SCENE = {
  nodes: {
    pc: { at: P(0.3, 0.3), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    box: { at: P(2.9, 0.1), kind: 'server', color: 'blue', label: 'Machine GPU' },
    repo: { at: P(5.4, 0.2), kind: 'cloud', size: 1.3, color: 'grey', label: 'Paquets Ubuntu' },
    term: { at: P(0.2, 6.2), kind: 'matrix', cw: 250, rows: [[''], [''], [''], ['']], label: 'Terminal' },
    tree: { at: P(0.2, 6.2), kind: 'matrix', cw: 250, rows: [['/home/toi · tes fichiers'], ['/tmp · vidé au redémarrage'], ['/etc · configuration'], ['/var/log · journaux']], label: 'Sous la racine /' },
    bits: { at: P(4.7, 6.2), kind: 'matrix', cw: 50, rows: R644, label: 'Droits de train.sh' },
    disk: { at: P(2.9, 7.4), kind: 'chart', w: 9, h: 5, x: [0, 4.4], y: [0, 82], ticks: { y: [20, 60] }, label: 'du -sh * : gigaoctets par dossier' },
  },
  links: [['pc', 'box', 'both'], ['repo', 'box']],
  metrics: ['Droits de train.sh', 'Entraînement', 'Disque utilisé'],
  legend: { 'ta commande': '#1d5fbf', 'paquets installés': '#b7791f' },
  steps: [
    { name: 'Tu atterris sur Ubuntu', text: 'La machine à GPU (la carte de calcul qui entraîne les modèles) que tu loues tourne sous Ubuntu, un Linux. Depuis PowerShell ou Git Bash, <code>ssh toi@adresse</code> t\'y connecte. Aucune fenêtre là-bas : le terminal est ta seule prise. <code>pwd</code> répond où tu es : <code>/home/toi</code>, ton dossier, qu\'on écrit aussi <code>~</code>.',
      show: ['pc', 'box', 'term'], rows: lines('PS> ssh toi@gpu-box', 'toi@gpu-box:~$ pwd', '/home/toi'), cells: { term: { '2,0': 'on' } }, state: { box: 'on' }, badge: { pc: 'ssh' },
      flow: [{ path: ['pc', 'box'], kind: 'ta commande' }],
      metrics: { 'Droits de train.sh': '–', 'Entraînement': '–', 'Disque utilisé': '–' } },
    { name: 'Un seul arbre, sans C:', text: 'Linux n\'a pas de <code>C:\\</code> : tout pend sous une seule racine, <code>/</code>. Tu travailles dans <code>/home/toi</code> ; les autres dossiers servent quand ça casse (<code>/var/log</code>) ou pour du provisoire (<code>/tmp</code>). Les commandes sont celles de Git Bash : <code>ls</code>, <code>cd</code>, <code>cp</code>, <code>mv</code>. Un piège : <code>Model.py</code> et <code>model.py</code> sont ici deux fichiers différents.',
      show: ['pc', 'box', 'tree'], cells: { tree: { '0,0': 'on' } }, badge: { box: 'ls /' } },
    { name: 'Permission denied', text: 'Tu lances ton script : <code>./train.sh</code>. Réponse : « Permission denied ». Sous Linux, chaque fichier porte des droits, et celui d\'exécuter n\'est pas donné d\'office. <code>ls -l train.sh</code> les affiche : après le premier tiret, neuf lettres, <code>rw-r--r--</code>.',
      show: ['pc', 'box', 'term'], rows: lines('$ ./train.sh', 'Permission denied', '$ ls -l train.sh', '-rw-r--r-- toi … train.sh'), cells: { term: { '1,0': 'hot', '3,0': 'on' } }, state: { box: 'hot' }, badge: { box: 'refusé' },
      metrics: { 'Droits de train.sh': ['rw-r--r--', 'bad'] } },
    { name: 'Lire les neuf lettres', text: 'Elles se lisent par trois : toi (le propriétaire), ton groupe, tous les autres. Chaque lettre vaut un nombre : <b>r</b> (lire) = 4, <b>w</b> (écrire) = 2, <b>x</b> (exécuter) = 1, et on additionne par groupe. <code>rw-</code> = 4 + 2 = 6, <code>r--</code> = 4, <code>r--</code> = 4 : ce fichier est en <b>644</b>. Aucun x nulle part : personne ne peut le lancer.',
      show: ['pc', 'box', 'term', 'bits'], rows: lines('$ ./train.sh', 'Permission denied', '$ ls -l train.sh', '-rw-r--r-- toi … train.sh'), cells: { term: { '3,0': 'on' }, bits: { '*,3': 'hot' } },
      metrics: { 'Droits de train.sh': ['644', 'bad'] } },
    { name: 'chmod +x', text: '<code>chmod +x train.sh</code> ajoute le x aux trois groupes : <code>rwxr-xr-x</code>, soit 4 + 2 + 1 = 7, puis 4 + 1 = 5, deux fois : <b>755</b>. <code>chmod 755 train.sh</code> écrit la même chose en chiffres. Le script démarre. Devant « Permission denied » sur un script à toi, regarde d\'abord ses droits.',
      show: ['pc', 'box', 'term', 'bits'], rows: { ...lines('$ chmod +x train.sh', '$ ls -l train.sh', '-rwxr-xr-x toi … train.sh', '$ ./train.sh → epoch 1/50'), bits: R755 }, cells: { term: { '2,0': 'ok' }, bits: { '*,3': 'ok' } }, state: { box: 'ok' }, badge: { box: 'epoch 1/50' },
      metrics: { 'Droits de train.sh': ['755', 'good'], 'Entraînement': 'lancé' } },
    { name: 'Installer : sudo apt', text: 'Il te manque un outil, <i>tmux</i>. Sur Ubuntu on installe avec <code>apt</code>, comme <code>winget</code> sous Windows. Toucher au système demande d\'être <i>root</i>, l\'administrateur : sans lui, refus. <code>sudo</code> devant une commande la lance en root, elle seule. D\'abord <code>sudo apt update</code>, qui rafraîchit la liste des paquets, puis l\'installation.',
      show: ['pc', 'box', 'repo', 'term'], rows: lines('$ apt install tmux', 'E: … Permission denied', '$ sudo apt update', '$ sudo apt install -y tmux'), cells: { term: { '1,0': 'hot', '3,0': 'ok' } }, badge: { box: 'tmux installé' },
      flow: [{ path: ['repo', 'box'], kind: 'paquets installés' }] },
    { name: 'Tu fermes ton PC', text: 'Tu relances l\'entraînement, 50 <i>epochs</i> (passages sur les données), puis tu fermes ton portable. La connexion ssh tombe, et tout ce qu\'elle avait lancé s\'arrête avec elle : l\'entraînement meurt à l\'epoch 3, et la machine louée continue de te coûter sans rien faire.',
      show: ['pc', 'box', 'term'], rows: lines('$ python train.py', 'epoch 3/50 …', '(connexion coupée)', 'train.py : arrêté'), cells: { term: { '2,0': 'hot', '3,0': 'hot' } }, cut: ['pc>box'], state: { box: 'hot' }, badge: { pc: 'fermé', box: 'arrêté à 3/50' },
      metrics: { 'Entraînement': ['mort à 3/50', 'bad'] } },
    { name: 'tmux garde la session', text: '<code>tmux new -s train</code> ouvre une session qui vit sur la machine, pas dans ta connexion. Tu y lances l\'entraînement, puis Ctrl+B et D : tu t\'en détaches. Tu peux fermer ton PC, l\'entraînement tourne. Le lendemain, <code>ssh</code> puis <code>tmux attach -t train</code> : tu retrouves l\'écran où tu l\'avais laissé.',
      show: ['pc', 'box', 'term'], rows: lines('$ tmux new -s train', '$ python train.py', 'Ctrl+B puis D : détaché', '$ tmux attach -t train'), cells: { term: { '0,0': 'on', '3,0': 'ok' } }, cut: ['pc>box'], state: { box: 'ok' }, badge: { pc: 'fermé', box: 'tmux : epoch 17/50' },
      metrics: { 'Entraînement': ['tourne, 17/50', 'good'] } },
    { name: 'Le disque se remplit', text: 'Les modèles et leurs sauvegardes (<i>checkpoints</i>) remplissent vite le disque. <code>df -h</code> dit combien il reste : ici 97 G pris sur 100. <code>du -sh *</code> dit qui les prend : checkpoints 60, .cache 22, data 12, le reste 3. Tu supprimes deux vieux checkpoints de 20 G : 97 − 40 = <b>57 G</b>. Attention, <code>rm -rf</code> n\'a pas de corbeille : relis le chemin avant Entrée.',
      show: ['box', 'disk'], state: { box: 'ok' }, badge: { box: 'df -h : 57 G / 100' },
      chart: { disk: [bar(0.8, 60, 'checkpoints 60', 'red'), bar(0.8, 20, '→ 20', 'green'), bar(2, 22, '.cache 22'), bar(3, 12, 'data 12'), bar(3.9, 3, 'reste 3')] },
      metrics: { 'Disque utilisé': ['97 → 57 G', 'good'] } },
  ],
}
}
