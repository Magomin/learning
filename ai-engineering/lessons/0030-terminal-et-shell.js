// The scene of the lesson: the terminal. The commands (cat | grep | wc -l, awk '{print $NF}', >, 2>, 2>&1, &, nohup, tmux, ssh)
// and the table « survives the terminal closing / can reattach » are those of the repo's lesson. The log of 6 lines (4 with a loss,
// 2 alerts) is an invented example; its counts (6 lines in, 4 kept, the 4 last words) are recomputed from it.
// A file is drawn as its lines between brackets, a command as a chip that lines go through, the screen, the PC and the GPU server
// as their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const OUT = 'stdout (sortie normale)', ERR = 'stderr (alertes, erreurs)', SSH = 'connexion SSH'
const LOSS = { '0,0': 'on', '1,0': 'on', '3,0': 'on', '4,0': 'on' }
const table = (...lines) => ({ tab: [['', 'survit ?', 'revenir ?'], ...[0, 1, 2].map((n) => lines[n] || ['', '', ''])] })
const AMP = ['&', 'non', 'non'], NOHUP = ['nohup', 'oui', 'non'], TMUX = ['tmux', 'oui', 'oui']
window.SCENE = {
  nodes: {
    log: { at: P(0.9, 4.4), kind: 'matrix', cw: 200, rows: [['epoch 1 loss: 0.9000'], ['epoch 2 loss: 0.5000'], ['WARNING slow batch'], ['epoch 3 loss: 0.3000'], ['epoch 4 loss: 0.2000'], ['ERROR out of memory']], label: 'train.log' },
    scr: { at: P(4.6, 3.4), kind: 'screen', size: 1.3, label: 'Écran' },
    losses: { at: P(4.6, 3.7), kind: 'matrix', cw: 90, rows: [['0.9000'], ['0.5000'], ['0.3000'], ['0.2000']], label: 'losses.txt' },
    c1: { at: P(0.1, 7.1), kind: 'token', size: 1.2, text: 'cat train.log' },
    c2: { at: P(2.3, 7.1), kind: 'token', size: 1.2, text: 'grep "loss"' },
    c3: { at: P(4.0, 7.1), kind: 'token', size: 1.2, text: 'wc -l' },
    c4: { at: P(4.8, 7.1), kind: 'token', size: 1.2, text: 'awk \'{print $NF}\'' },
    prog: { at: P(0.3, 4.6), kind: 'token', size: 1.2, text: 'python train.py' },
    outlog: { at: P(3.7, 3.4), kind: 'matrix', cw: 190, rows: [['epoch 1 loss: 0.9000'], ['epoch 2 loss: 0.5000'], ['epoch 3 loss: 0.3000'], ['epoch 4 loss: 0.2000']], label: 'output.log' },
    errlog: { at: P(3.7, 6.6), kind: 'matrix', cw: 190, rows: [['WARNING slow batch'], ['ERROR out of memory']], label: 'errors.log' },
    pc: { at: P(0.5, 1.8), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    gpu: { at: P(4, 1.8), kind: 'server', label: 'Serveur GPU' },
    tab: { at: P(2.25, 6.5), kind: 'matrix', cw: 92, rows: [['', 'survit ?', 'revenir ?'], ['', '', ''], ['', '', ''], ['', '', '']], label: 'Terminal fermé' },
  },
  links: [['log', 'c1'], ['c1', 'scr'], ['c1', 'c2'], ['c2', 'scr'], ['c2', 'c3'], ['c3', 'scr'], ['c2', 'c4'], ['c4', 'losses'], ['prog', 'outlog'], ['prog', 'errlog'], ['pc', 'gpu']],
  metrics: ['Entrée', 'Sortie', 'Terminal fermé'],
  legend: { [OUT]: '#1d5fbf', [ERR]: '#c4242a', [SSH]: '#b7791f' },
  steps: [
    { name: 'Un log, et cat', text: 'Un entraînement écrit son journal dans un fichier, le <i>log</i>. Celui-ci, train.log, a 6 lignes : 4 donnent la <i>loss</i> (l\'erreur du modèle, qui doit baisser), 2 sont des alertes. <code>cat train.log</code> lit le fichier et envoie ses 6 lignes sur sa sortie normale, <i>stdout</i> : par défaut, l\'écran.',
      show: ['log', 'c1', 'scr'], badge: { scr: '6 lignes' }, flow: [{ path: ['log', 'c1', 'scr'], kind: OUT }],
      metrics: { Entrée: '6 lignes', Sortie: '6 lignes', 'Terminal fermé': '–' } },
    { name: 'Le pipe', text: 'Le <i>pipe</i>, la barre <code>|</code>, branche la sortie d\'une commande sur l\'entrée de la suivante. <code>cat train.log | grep "loss"</code> : grep reçoit les 6 lignes et ne laisse passer que celles qui contiennent « loss ». Il en sort <b>4</b>. Dans Git Bash, grep est là ; dans PowerShell, <code>Select-String</code> joue son rôle.',
      show: ['log', 'c1', 'c2', 'scr'], cut: ['c1>scr'], cells: { log: LOSS }, badge: { scr: '4 lignes' }, flow: [{ path: ['log', 'c1', 'c2', 'scr'], kind: OUT }],
      metrics: { Sortie: '4 lignes' } },
    { name: 'Un maillon de plus', text: 'Chaque commande fait une seule chose, et on les enchaîne. <code>wc -l</code> compte les lignes qu\'il reçoit : <code>cat train.log | grep "loss" | wc -l</code> affiche <b>4</b>. Six lignes entrent, quatre passent le filtre, un nombre sort.',
      show: ['log', 'c1', 'c2', 'c3', 'scr'], cut: ['c1>scr', 'c2>scr'], cells: { log: LOSS }, badge: { c2: '4 lignes', scr: '4' }, flow: [{ path: ['log', 'c1', 'c2', 'c3', 'scr'], kind: OUT }],
      metrics: { Sortie: 'le nombre 4' } },
    { name: 'Ranger la sortie dans un fichier', text: '<code>awk \'{print $NF}\'</code> découpe chaque ligne en mots et n\'affiche que le dernier : ici, la valeur de la loss. Le signe <code>&gt;</code> envoie stdout dans un fichier au lieu de l\'écran : <code>… | awk \'{print $NF}\' &gt; losses.txt</code>. Attention : <code>&gt;</code> écrase le fichier, <code>&gt;&gt;</code> ajoute à la fin.',
      show: ['log', 'c1', 'c2', 'c4', 'losses'], cells: { log: LOSS, losses: { '*,0': 'on' } }, badge: { c2: '4 lignes', c4: '> losses.txt' }, flow: [{ path: ['log', 'c1', 'c2', 'c4', 'losses'], kind: OUT }],
      metrics: { Sortie: '4 valeurs' } },
    { name: 'Deux sorties, pas une', text: 'Un programme a deux sorties : stdout pour ses résultats, <i>stderr</i> pour ses alertes et ses erreurs. Le pipe et <code>&gt;</code> ne prennent que stdout ; stderr se redirige avec <code>2&gt;</code>. <code>python train.py &gt; output.log 2&gt; errors.log</code> les sépare. <code>&gt; train.log 2&gt;&amp;1</code> envoie les deux dans le même fichier : c\'est ainsi qu\'est né le train.log de 6 lignes.',
      show: ['prog', 'outlog', 'errlog'], cells: { outlog: { '*,0': 'on' }, errlog: { '*,0': 'hot' } }, badge: { outlog: '>', errlog: '2>' },
      flow: [{ path: ['prog', 'outlog'], kind: OUT }, { path: ['prog', 'errlog'], kind: ERR }],
      metrics: { Entrée: '–', Sortie: '4 + 2 lignes' } },
    { name: 'La machine est ailleurs', text: 'Un gros entraînement tourne sur une machine louée, équipée d\'une carte graphique (GPU). Tu t\'y connectes par <i>SSH</i> : <code>ssh user@gpu-box-ip</code> ouvre, dans ton terminal, un shell qui s\'exécute là-bas. <code>ssh</code> et <code>scp</code> (copier un fichier vers ou depuis le serveur) sont déjà dans Windows 11, dans PowerShell comme dans Git Bash.',
      show: ['pc', 'gpu'], state: { pc: 'on' }, badge: { pc: 'ssh user@gpu-box-ip', gpu: 'un shell là-bas' }, flow: [{ path: ['pc', 'gpu'], kind: SSH }],
      metrics: { Sortie: '–' } },
    { name: 'Fermer le portable tue le travail', text: 'Tu lances <code>python train.py &amp;</code> : le <code>&amp;</code> met la commande en arrière-plan et te rend la main. Mais elle reste attachée à ton terminal. Tu fermes le portable, la connexion tombe : le serveur tue ce que ce terminal avait lancé. Des heures d\'entraînement perdues.',
      show: ['pc', 'gpu', 'tab'], cut: ['pc>gpu'], rows: table(AMP), badge: { pc: 'portable fermé', gpu: 'train.py tué' },
      metrics: { 'Terminal fermé': ['tué', 'bad'] } },
    { name: 'nohup : il survit, sans toi', text: '<code>nohup python train.py &gt; train.log 2&gt;&amp;1 &amp;</code> : <i>nohup</i> (« no hangup ») rend la commande sourde au signal de fermeture. L\'entraînement continue sans terminal. Mais tu ne peux plus revenir dedans : pour le suivre, tu te reconnectes et tu lis son fichier, <code>tail -f train.log</code>, qui affiche les nouvelles lignes à mesure.',
      show: ['pc', 'gpu', 'tab'], cut: ['pc>gpu'], rows: table(AMP, NOHUP), cells: { tab: { '2,1': 'ok' } }, state: { gpu: 'ok' }, badge: { pc: 'portable fermé', gpu: 'train.py tourne' },
      metrics: { 'Terminal fermé': ['survit', 'good'] } },
    { name: 'tmux : il survit, et tu reviens', text: '<i>tmux</i> crée sur le serveur une session qui ne dépend d\'aucune connexion : <code>tmux new -s train</code>, tu lances l\'entraînement, puis Ctrl+B et d pour te détacher. Le lendemain, <code>ssh</code> puis <code>tmux attach -t train</code> : tu retrouves l\'écran tel que tu l\'as laissé. tmux n\'est pas livré avec Windows : il tourne sur le serveur Linux, là où il sert.',
      show: ['pc', 'gpu', 'tab'], rows: table(AMP, NOHUP, TMUX), cells: { tab: { '2,1': 'ok', '3,1': 'ok', '3,2': 'ok' } }, state: { gpu: 'ok' }, badge: { pc: 'tmux attach -t train', gpu: 'session train' },
      flow: [{ path: ['pc', 'gpu'], kind: SSH }],
      metrics: { 'Terminal fermé': ['survit, tu reviens', 'good'] } },
  ],
}
}
