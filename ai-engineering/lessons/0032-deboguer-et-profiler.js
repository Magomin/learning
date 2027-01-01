// The scene of the lesson: one training run that fails without crashing, then one that is slow, each caught with a tool of the repo's lesson.
// From the repo's lesson and its code/debug_tools.py (read, not run): the three levels and « 80 % of bugs at levels 1 and 2 », the fields
// debug_print shows, the batch of shape (32, 784), the log lines « Step 100: loss=2.3026 » and « Loss spike detected: 15.7 at step 450 »,
// the condition loss > 100 or isnan before breakpoint(), the pdb commands p / c / q, the four causes of a NaN, the Timer around three
// sections and « data loading takes 60 % of training time », fixed with num_workers.
// Invented example: the shape of the loss curve between those two log lines, the NaN at step 451, the hours in the log, min and max of
// the batch, the name probs, and every duration: 0.60 + 0.15 + 0.25 = 1.00 s; a GPU twice as fast: 0.60 + 0.075 + 0.125 = 0.80 s
// (1 / 0.8 = 1.25 times faster); loading divided by 4 (an ideal case): 0.15 + 0.15 + 0.25 = 0.55 s (1 / 0.55 = 1.8 times faster).
// 32 × 784 = 25 088. The data and the machine are their models; what the program prints is a list between brackets; the loss is its
// curve; the durations are bars.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const lines = (...l) => ({ out: [0, 1, 2, 3].map((n) => [l[n] || '']) })
const CURVE = [{ curve: [[0, 2.3], [100, 2.3], [200, 1.95], [300, 1.6], [400, 1.3], [449, 1.2], [450, 15.7]], color: 'blue' },
  { dot: [450, 15.7], color: 'red', label: 'pas 450 : 15,7' }, { text: [470, 8], label: 'à partir du pas 451 : nan', color: 'red', anchor: 'start' }]
// a bar with its duration on it and its section's name one line above
const bar = (x, y, what, color = 'grey') => [{ bar: [x, y], label: (y === 0.6 ? '0,60' : String(y).replace('.', ',')) + ' s', color, width: 0.6 }, { text: [x, y + 0.2], label: what, color: 'ink' }]
const total = (label, color = 'ink') => ({ text: [3.5, 0.97], label, color, anchor: 'end' })
window.SCENE = {
  nodes: {
    data: { at: P(1.2, 0.2), kind: 'database', label: 'Données' },
    gpu: { at: P(3.8, 0.1), kind: 'server', color: 'blue', label: 'Modèle (GPU)' },
    levels: { at: P(2.5, 6), kind: 'matrix', cw: 300, rows: [['3 · Entraînement : loss, gradients'], ['2 · Tenseurs : shape, dtype, NaN'], ['1 · Python : print, breakpoint, temps']], label: 'Trois niveaux où chercher' },
    out: { at: P(2.5, 6.4), kind: 'matrix', cw: 300, rows: [[''], [''], [''], ['']], label: 'Ce que le programme affiche' },
    loss: { at: P(2.5, 7.6), kind: 'chart', w: 9, h: 5, x: [0, 1000], y: [0, 17.5], ticks: { x: [100, 450, 1000], y: [2.3, 15.7] }, axes: { x: 'pas', y: 'loss' }, label: 'La loss au fil des pas' },
    time: { at: P(2.5, 7.6), kind: 'chart', w: 9, h: 5, x: [0, 3.6], y: [0, 1.05], ticks: { y: [0.25, 0.5] }, axes: { y: 'secondes' }, label: 'Un pas d\'entraînement, section par section' },
  },
  links: [['data', 'gpu']],
  metrics: ['Pas', 'Loss', 'Durée d\'un pas'],
  legend: { 'un batch': '#1d5fbf' },
  steps: [
    { name: 'Un bug qui ne plante pas', text: 'Un programme ordinaire plante avec un message. Un entraînement, lui, peut tourner huit heures sans une erreur et sortir un modèle inutile. Le dépôt range les vérifications en trois niveaux et affirme que 80 % des bugs d\'IA sont aux niveaux 1 et 2. On cherche donc de bas en haut, avant de fixer des courbes.',
      show: ['data', 'gpu', 'levels'], cells: { levels: { '1,0': 'on', '2,0': 'on' } }, flow: [{ path: ['data', 'gpu'], kind: 'un batch' }],
      metrics: { Pas: '–', Loss: '–', 'Durée d\'un pas': '–' } },
    { name: 'Regarder un tenseur', text: 'Un <i>tensor</i> est un tableau de nombres : ici un <i>batch</i> (un paquet) de 32 images de 784 nombres, soit 32 × 784 = 25 088 valeurs. Impossible de les lire une à une. Le <code>debug_print</code> du dépôt les résume : <i>shape</i> (la forme), <i>dtype</i> (le type des nombres), <i>device</i> (processeur ou GPU), min, max, et <code>has_nan</code>. Tu le poses avant l\'entraînement et sur les dix premiers pas.',
      show: ['data', 'gpu', 'out'], rows: lines('x : shape=(32, 784)', 'dtype=float32, device=cpu', 'min=-4.02, max=4.11', 'has_nan=False'), cells: { out: { '0,0': 'on', '3,0': 'ok' } }, badge: { gpu: 'debug_print("x", x)' },
      flow: [{ path: ['data', 'gpu'], kind: 'un batch' }],
      metrics: { Pas: '0' } },
    { name: 'La loss part en vrille', text: 'L\'entraînement démarre. La <i>loss</i> (la note de l\'erreur, plus bas c\'est mieux) part de 2,30, celle d\'un modèle qui choisit au hasard entre 10 classes, et descend. Au pas 450 elle saute à 15,7. Au pas 451 elle vaut <code>nan</code>, <i>not a number</i> : un calcul sans résultat. Rien n\'a planté. Sans regarder, tu paierais des heures de calcul sur du vide.',
      show: ['data', 'gpu', 'loss'], chart: { loss: CURVE }, state: { gpu: 'hot' }, badge: { gpu: 'loss = nan' },
      metrics: { Pas: '451', Loss: ['nan', 'bad'] } },
    { name: 'Un journal plutôt que des print', text: 'Un <code>print</code> défile et se perd. Le module <code>logging</code> de Python écrit chaque message avec son heure et son niveau (INFO, WARNING, ERROR), à l\'écran et dans un fichier. Quand un entraînement casse à 3 h du matin, <code>training.log</code> te dit encore à quel pas, et ce qui l\'a précédé.',
      show: ['data', 'gpu', 'out'], rows: lines('14:02 [INFO] step 100 loss=2.3026', '14:09 [WARNING] spike 15.7 step 450', '14:09 [ERROR] NaN loss step 451', 'écrit dans training.log'), cells: { out: { '1,0': 'hot', '2,0': 'hot', '3,0': 'on' } }, state: { gpu: 'hot' } },
    { name: 'S\'arrêter au bon pas', text: '<code>breakpoint()</code> met le programme en pause et te donne la main. Sans condition, il s\'arrêterait à chacun des 10 000 pas. Le dépôt l\'écrit derrière un test : <code>if loss.item() > 100 or torch.isnan(loss): breakpoint()</code>. Le pic à 15,7 passe (15,7 < 100), le nan du pas 451 déclenche : un seul arrêt, au bon endroit.',
      show: ['data', 'gpu', 'loss'], chart: { loss: [...CURVE, { seg: [[451, 0], [451, 17.5]], dash: true, color: 'red' }, { text: [470, 11.5], label: 'breakpoint() : arrêt ici', color: 'ink', anchor: 'start' }] }, state: { gpu: 'on' }, badge: { gpu: 'en pause : (Pdb)' },
      metrics: { Pas: '451 (pause)' } },
    { name: 'Interroger sur place', text: 'Dans la pause, <code>p</code> affiche une expression, <code>c</code> reprend, <code>q</code> quitte. La loss vaut nan, et la plus petite probabilité sortie du modèle vaut 0. Or la loss prend un logarithme, et le log de 0 vaut moins l\'infini ; au calcul suivant, infini × 0 donne nan. Un nan contamine tout ce qu\'il touche : cherche le premier tenseur où <code>has_nan</code> passe à True.',
      show: ['data', 'gpu', 'out'], rows: lines('(Pdb) p loss.item()', 'nan', '(Pdb) p probs.min().item()', '0.0'), cells: { out: { '1,0': 'hot', '3,0': 'hot' } }, state: { gpu: 'on' }, badge: { gpu: 'log(0) = −infini' },
      metrics: { Loss: ['nan ← log(0)', 'bad'] } },
    { name: 'Où part le temps ?', text: 'Le bug corrigé, l\'entraînement est lent. Avant de toucher quoi que ce soit, tu mesures. Le <code>Timer</code> du dépôt lit l\'horloge avant et après une section. Un pas en compte trois : charger le batch, le <i>forward</i> (calculer la prédiction), le <i>backward</i> (calculer les pentes). Ici 0,60 + 0,15 + 0,25 = 1,00 s : le chargement prend <b>60 %</b> du temps.',
      show: ['data', 'gpu', 'time'], chart: { time: [...bar(0.6, 0.6, 'données', 'red'), ...bar(1.8, 0.15, 'forward'), ...bar(3, 0.25, 'backward'), total('un pas : 1,00 s')] }, state: { data: 'hot' }, badge: { data: '60 % du temps' },
      flow: [{ path: ['data', 'gpu'], kind: 'un batch' }],
      metrics: { Pas: '–', Loss: '–', 'Durée d\'un pas': ['1,00 s', 'bad'] } },
    { name: 'Un GPU deux fois plus rapide ?', text: 'Le réflexe : louer un GPU plus gros. Il ne touche que forward et backward : 0,15 et 0,25 deviennent 0,075 et 0,125. Le pas passe à 0,60 + 0,075 + 0,125 = <b>0,80 s</b>. Tu paies le double pour aller 1,25 fois plus vite, parce que la grosse part n\'a pas bougé.',
      show: ['data', 'gpu', 'time'], chart: { time: [...bar(0.6, 0.6, 'données', 'red'), ...bar(1.8, 0.075, 'forward', 'green'), ...bar(3, 0.125, 'backward', 'green'), total('un pas : 0,80 s')] }, state: { data: 'hot', gpu: 'ok' }, badge: { gpu: 'GPU × 2' },
      metrics: { 'Durée d\'un pas': ['0,80 s', 'bad'] } },
    { name: 'Accélérer la grosse part', text: 'Le remède du dépôt est gratuit : <code>num_workers</code> dans le <code>DataLoader</code> de PyTorch, le nombre de programmes qui préparent les batchs en parallèle. Avec 4, disons que le chargement est divisé par 4 (un cas idéal) : 0,15 s. Le pas passe à 0,15 + 0,15 + 0,25 = <b>0,55 s</b>, 1,8 fois plus vite, sur le même GPU.',
      show: ['data', 'gpu', 'time'], chart: { time: [...bar(0.6, 0.15, 'données', 'green'), ...bar(1.8, 0.15, 'forward'), ...bar(3, 0.25, 'backward'), total('un pas : 0,55 s', 'green')] }, state: { data: 'ok' }, badge: { data: 'num_workers = 4' },
      flow: [{ path: ['data', 'gpu'], kind: 'un batch' }],
      metrics: { 'Durée d\'un pas': ['0,55 s', 'good'] } },
  ],
}
}
