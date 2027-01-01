// The scene of the lesson: where a training runs (your PC, Google Colab, a rented GPU) and how to check it.
// From the repo's lesson: 8 hours on CPU against 10 minutes on GPU (480 / 10 = 48 times), the three options and the rented price
// (0.20 to 2.00 $ an hour), the 5000 × 5000 matrix product of its benchmark, torch.cuda.synchronize(), the lines « CUDA available: »,
// « GPU: », « Memory: », « Using: », « CPU: », « GPU: », « Speedup: » its code prints, and the rule of 2 bytes per parameter in fp16.
// Computed here: 5000³ = 125 billion multiplications; 10 minutes at 2 $ an hour = 0.33 $; 16 GB / 2 bytes = 8 billion parameters;
// 1, 3, 6 and 13 billion parameters weigh 2, 6, 12 and 26 GB.
// Invented examples: the PC's 8 GB card, the 16 GB of VRAM, the four model sizes, and the benchmark's times (2.400 s, 0.040 s,
// 0.001 s without synchronize; 2.4 / 0.04 = 60, 2.4 / 0.001 = 2400). The repo's lesson gives no measured time.
// The matrix product is a matrix whose cells light up, durations and gigabytes are bars, the terminal is a list between brackets;
// the PC, Colab and the rented machine are their models.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color) => ({ text: [x, y], label, color })
const term = (...lines) => ({ term: [0, 1, 2, 3].map((n) => [lines[n] || '']) })
const DOTS = [0, 1, 2, 3].map(() => ['·', '·', '·', '·'])
const PARAMS = [1, 3, 6, 13]
window.SCENE = {
  nodes: {
    pc: { at: P(1.9, 0.3), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    colab: { at: P(5.1, 0.2), kind: 'cloud', size: 1.3, color: 'grey', label: 'Google Colab' },
    rent: { at: P(4.6, 5.4), kind: 'server', label: 'GPU loué' },
    prod: { at: P(0.4, 5.2), kind: 'matrix', cw: 46, rows: DOTS, label: 'a @ b : 5000 × 5000 cases' },
    term: { at: P(0, 5.8), kind: 'matrix', cw: 236, rows: [[''], [''], [''], ['']], label: 'Ce qu\'affiche le terminal' },
    speed: { at: P(2.5, 3), kind: 'chart', w: 8, h: 5.5, x: [0, 3], y: [0, 540], ticks: { y: [60, 240, 480] }, label: 'Le même entraînement, en minutes',
      draw: [{ bar: [1, 480], color: 'grey', label: '480 min' }, say(1, -38, 'CPU'), { bar: [2, 10], color: 'blue', label: '10 min' }, say(2, -38, 'GPU', 'blue')] },
    vram: { at: P(2.5, 3), kind: 'chart', w: 8, h: 5.5, x: [0, 5], y: [0, 30], ticks: { y: [8, 16, 24] }, axes: { y: 'Go' }, label: 'Poids en fp16, en milliards de paramètres',
      draw: [...PARAMS.flatMap((n, k) => [{ bar: [k + 1, 2 * n], color: 2 * n > 16 ? 'red' : 'blue', label: 2 * n + ' Go' }, say(k + 1, -2.1, String(n))]),
        { seg: [[0, 16], [5, 16]], dash: true, color: 'ink' }, say(0.75, 18.4, 'VRAM : 16 Go')] },
  },
  links: [['pc', 'colab', 'both'], ['pc', 'rent', 'both']],
  metrics: ['Où tourne le calcul', 'Durée', 'Coût'],
  legend: { 'ton code part': '#b7791f', 'le résultat revient': '#2e7d32' },
  steps: [
    { name: 'Le calcul qui prend tout le temps', text: 'Entraîner un modèle, c\'est surtout multiplier de grands tableaux de nombres (des matrices). Le test du dépôt en multiplie deux de 5000 × 5000 : chaque case du résultat demande 5000 multiplications, et il y a 25 millions de cases, soit 125 milliards de multiplications. Le processeur du PC (<i>CPU</i>) a quelques cœurs : il avance quelques cases à la fois.',
      show: ['pc', 'prod'], cells: { prod: { '0,0': 'on' } }, state: { pc: 'on' }, badge: { pc: 'CPU : case après case' },
      metrics: { 'Où tourne le calcul': 'CPU', Durée: '–', Coût: '–' } },
    { name: 'Aucune case n\'attend l\'autre', text: 'Une case du résultat ne dépend d\'aucune autre case : on peut donc toutes les calculer en même temps. C\'est le métier de la carte graphique (<i>GPU</i>) : des milliers de petits cœurs qui font la même opération en parallèle. Sa mémoire à elle s\'appelle la <i>VRAM</i>, séparée de la mémoire du PC.',
      show: ['pc', 'prod'], cells: { prod: { '*,0': 'on', '*,1': 'on', '*,2': 'on', '*,3': 'on' } }, state: { pc: 'on' }, badge: { pc: 'GPU : tout à la fois' },
      metrics: { 'Où tourne le calcul': 'GPU' } },
    { name: 'Ce que ça change', text: 'L\'ordre de grandeur donné par le dépôt : un entraînement de 8 heures sur CPU prend 10 minutes sur GPU. 8 h = 480 minutes, et 480 / 10 = 48 : quarante-huit fois plus vite. Pour les premières phases du cours le CPU suffit ; le GPU devient nécessaire quand les modèles grossissent.',
      show: ['speed'],
      metrics: { 'Où tourne le calcul': 'CPU, puis GPU', Durée: ['480 → 10 min', 'good'] } },
    { name: 'As-tu un GPU ?', text: 'Deux vérifications, dans PowerShell. <code>nvidia-smi</code> dit si Windows voit une carte NVIDIA. Puis, dans Python, <code>torch.cuda.is_available()</code> dit si <i>PyTorch</i> (la librairie de calcul du cours) peut s\'en servir, grâce à <i>CUDA</i>, le logiciel de NVIDIA qui fait tourner du code sur le GPU. Ici, un PC avec une carte de 8 Go (exemple inventé).',
      show: ['pc', 'term'], rows: term('> nvidia-smi', 'CUDA available: True', 'GPU: (le nom de ta carte)', 'Memory: 8.0 GB'), cells: { term: { '1,0': 'ok' } }, state: { pc: 'ok' }, badge: { pc: 'carte NVIDIA' },
      metrics: { 'Où tourne le calcul': 'GPU du PC', Durée: '–', Coût: '0 $' } },
    { name: 'Le même code partout', text: 'Sur un PC sans carte NVIDIA, la réponse est False. Une seule ligne fait alors marcher le même code partout : <code>device = torch.device("cuda" if torch.cuda.is_available() else "cpu")</code>. Le GPU s\'il existe, le CPU sinon. La plupart des leçons tournent ainsi sur CPU, plus lentement.',
      show: ['pc', 'term'], rows: term('CUDA available: False', 'Using: cpu'), cells: { term: { '0,0': 'hot', '1,0': 'on' } }, badge: { pc: 'pas de GPU' },
      metrics: { 'Où tourne le calcul': 'CPU du PC' } },
    { name: 'Emprunter un GPU : Colab', text: 'Google Colab prête gratuitement une machine avec un GPU, le T4. Tu écris dans un <i>notebook</i> (une page de code ouverte dans le navigateur) : menu Runtime, Change runtime type, T4 GPU, puis <code>!nvidia-smi</code> dans une case pour vérifier. Ton code part chez Google, le calcul se fait là-bas, seul le résultat revient. Rien à installer.',
      show: ['pc', 'term', 'colab', 'rent'], rows: term('> !nvidia-smi', 'CUDA available: True', 'Using: cuda'), cells: { term: { '2,0': 'ok' } }, cut: ['pc>rent'], state: { colab: 'ok' }, badge: { pc: 'navigateur', colab: 'GPU T4' },
      flow: [{ path: ['pc', 'colab'], kind: 'ton code part' }, { path: ['colab', 'pc'], kind: 'le résultat revient' }],
      metrics: { 'Où tourne le calcul': 'GPU de Colab', Coût: '0 $' } },
    { name: 'Louer un GPU à l\'heure', text: 'Pour un gros entraînement, on loue une machine chez un hébergeur : de 0,20 à 2,00 $ l\'heure selon le dépôt. Tu t\'y connectes avec <code>ssh</code> (présent dans PowerShell et dans Git Bash), tu installes PyTorch, tu lances. Les 10 minutes de tout à l\'heure, au tarif le plus cher : 2,00 × 10 / 60 = 0,33 $. La machine se paie tant qu\'elle est allumée : on l\'éteint à la fin.',
      show: ['pc', 'term', 'colab', 'rent'], rows: term('> ssh user@machine', '> pip install torch', 'Using: cuda'), cells: { term: { '2,0': 'ok' } }, cut: ['pc>colab'], state: { rent: 'ok' }, badge: { pc: 'ssh', rent: '2,00 $ / h' },
      flow: [{ path: ['pc', 'rent'], kind: 'ton code part' }, { path: ['rent', 'pc'], kind: 'le résultat revient' }],
      metrics: { 'Où tourne le calcul': 'GPU loué', Durée: '10 min', Coût: '0,33 $' } },
    { name: 'Chronométrer sans se tromper', text: 'Le GPU travaille en différé : la ligne <code>a @ b</code> rend la main à Python avant que le calcul soit fini. Un chrono arrêté à ce moment affiche 0,001 s, un temps faux. <code>torch.cuda.synchronize()</code> attend la fin du calcul : on l\'appelle avant de lancer le chrono et avant de l\'arrêter. Temps inventés pour l\'exemple : 2,400 / 0,040 = 60 fois plus vite, et non 2400.',
      show: ['pc', 'term'], rows: term('sans synchronize : 0.001s', 'CPU: 2.400s', 'GPU: 0.040s', 'Speedup: 60x'), cells: { term: { '0,0': 'hot', '2,0': 'ok', '3,0': 'ok' } }, state: { pc: 'on' }, badge: { pc: 'synchronize()' },
      metrics: { 'Où tourne le calcul': 'CPU, puis GPU', Durée: ['2,400 s → 0,040 s', 'good'], Coût: '–' } },
    { name: 'Ce qui tient dans la VRAM', text: 'Un modèle est une liste de nombres, ses paramètres. En <i>fp16</i> (un nombre rangé sur 16 bits), chacun pèse 2 octets : 1 milliard de paramètres = 2 Go. Une carte de 16 Go contient donc au plus 16 / 2 = 8 milliards de paramètres. 6 milliards passent (12 Go), 13 milliards non (26 Go). Garde une marge : le calcul lui-même occupe aussi de la VRAM.',
      show: ['vram'],
      metrics: { 'Où tourne le calcul': 'GPU de 16 Go', Durée: '–', Coût: '–' } },
  ],
}
}
