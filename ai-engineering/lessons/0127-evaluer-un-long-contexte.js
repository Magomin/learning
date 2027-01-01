// The scene of the lesson: measuring how much of a context window a model really uses.
// From the repo's lesson and its code/main.py: the needle « the magic word is pineapple », its place int(length × depth), the grid of
// 5 depths (0.1 … 0.9) × 5 lengths (500 … 40 000 words), the mock model that only finds a needle with at most 20 000 words before it,
// the three needles pineapple / compass / whisper, the chain X1 = 42, X2 = X1 + 10, X3 = X2 * 2, and the two thresholds (90 % retrieval, 70 % reasoning).
// Recomputed here from those rules: 23 cells of the grid at 1, the two 0 at 40 000 words (28 000 and 36 000 words before the needle); X3 = 104.
// INVENTED for the example: the 200-page contract's layout, the U curve (98, 86, 72, 84, 97 %), the hypothesis « each needle is found 9 times in 10,
// independently » (0.9³ = 0.729, 0.9⁸ = 0.430), and the two degradation curves of the last step (window of 128k tokens).
// The picture: the document and the haystack are lists between brackets, the grid a matrix (its first row is the header), every planted fact a tinted line or a token,
// the pass rates curves and bars on charts. Blue: a planted fact, and finding it (retrieval). Yellow: reasoning over several facts. Green: passed. Red: missed.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const LENGTHS = [500, 2000, 8000, 20000, 40000], DEPTHS = [0.1, 0.3, 0.5, 0.7, 0.9], CAPACITY = 20000
const found = (n, d) => (Math.floor(n * d + 1e-9) <= CAPACITY ? 1 : 0)
const HEAD = ['depth', '500', '2 000', '8 000', '20 000', '40 000']
// the grid with its first `cols` lengths filled in
const grid = (cols) => [HEAD, ...DEPTHS.map((d) => [String(d).replace('.', ','), ...LENGTHS.map((n, c) => (c < cols ? found(n, d) : '?'))])]
const tint = (cols) => Object.fromEntries(DEPTHS.flatMap((d, r) => LENGTHS.slice(0, cols).map((n, c) => [`${r + 1},${c + 1}`, found(n, d) ? 'ok' : 'hot'])))
const U_CURVE = [[0, 98], [0.25, 86], [0.5, 72], [0.75, 84], [1, 97]]
const SIZES = ['8k', '16k', '32k', '64k', '128k'], FIND = [100, 99, 98, 96, 93], REASON = [95, 88, 76, 62, 45]
const line = (ys) => ys.map((y, k) => [k + 1, y])
const sizes = SIZES.map((s, k) => ({ text: [k + 1, -11], label: s, color: 'grey' }))
window.SCENE = {
  nodes: {
    user: { at: G(-3.2, 2.4), kind: 'person', size: 1.8, label: 'Toi' },
    llm: { at: G(3.2, 2.4), kind: 'server', color: 'grey', label: 'Modèle (LLM)' },
    doc: { at: G(0, 8.6), kind: 'matrix', cw: 300, rows: [['page 1 · couverture'], ['… 118 pages …'], ['page 120 · clause de résiliation'], ['… 80 pages …']], label: 'Contrat : 200 pages' },
    hay: { at: G(0, 5.2), kind: 'matrix', cw: 300, rows: [['… 1 000 mots de remplissage …'], ['the magic word is pineapple'], ['… 1 000 mots de remplissage …']], label: 'Botte de foin : 2 000 mots' },
    ask: { at: G(0, 7.6), kind: 'token', text: 'What is the magic word?', color: 'white' },
    ans: { at: G(0, 9.8), kind: 'token', text: 'pineapple', color: 'green', label: 'la réponse du modèle' },
    grid: { at: G(0, 7.4), kind: 'matrix', cw: 62, rows: grid(0), label: '1 = aiguille retrouvée · colonnes : longueur en mots' },
    bias: { at: G(0, 7.6), kind: 'chart', w: 8, h: 4.6, x: [-0.12, 1.12], y: [0, 110], ticks: { x: [0, 0.25, 0.5, 0.75, 1], y: [50, 100] }, axes: { x: 'depth', y: '% retrouvé' }, label: 'aiguille retrouvée selon sa depth' },
    n1: { at: G(-2.9, 2.2), kind: 'token', text: 'pineapple', color: 'blue' },
    n2: { at: G(0, 2.2), kind: 'token', text: 'compass', color: 'blue' },
    n3: { at: G(2.9, 2.2), kind: 'token', text: 'whisper', color: 'blue' },
    all: { at: G(0, 8.4), kind: 'chart', w: 7, h: 4.2, x: [0.4, 3.6], y: [0, 120], label: 'aiguilles plantées → chance de les avoir toutes' },
    chain: { at: G(0, 7.4), kind: 'matrix', cw: 170, rows: [['dans le texte', 'valeur'], ['X1 = 42', '42'], ['… remplissage …', ''], ['X2 = X1 + 10', '42 + 10 = 52'], ['… remplissage …', ''], ['X3 = X2 * 2', '52 × 2 = 104']], label: 'Que vaut X3 ?' },
    curves: { at: G(0, 8), kind: 'chart', w: 8.4, h: 5, x: [0.4, 5.6], y: [0, 112], ticks: { y: [70, 90] }, axes: { y: '% réussi' }, label: 'réussite selon la longueur (tokens)' },
  },
  links: [['user', 'llm'], ['doc', 'llm']],
  metrics: ['Longueur', 'Aiguilles', 'Résultat'],
  steps: [
    { name: 'La fenêtre annoncée', text: 'Tu colles un contrat de 200 pages dans un <i>LLM</i> dont la fiche annonce une <i>context window</i> (la quantité de texte qu\'il accepte d\'un coup) d\'un million de <i>tokens</i> (morceaux de mots). Tu demandes la clause de résiliation, enfouie page 120. Il répond, mais avec ce qu\'il a lu sur la couverture. Accepter un texte n\'est pas s\'en servir : il faut mesurer la longueur réellement utile.',
      show: ['user', 'llm', 'doc'], state: { llm: 'hot' }, badge: { llm: 'répond d\'après la page 1' }, cells: { doc: { '0,0': 'hot', '2,0': 'on' } }, flow: [{ path: ['doc', 'llm'] }],
      metrics: { Longueur: '200 pages', Aiguilles: '1, page 120', Résultat: ['clause ratée', 'bad'] } },
    { name: 'Planter une aiguille', text: 'Le test de base s\'appelle <i>Needle in a Haystack</i> (NIAH, « l\'aiguille dans la botte de foin »). Tu fabriques un long texte de remplissage et tu y plantes un fait que tu choisis : « the magic word is pineapple ». La <i>depth</i> (profondeur) dit où : l\'aiguille est placée après <b>longueur × depth</b> mots. Ici 2 000 × 0,5 = 1 000 mots avant elle. Puis tu poses la question : le modèle rend « pineapple », ou pas. La note est 1 ou 0.',
      show: ['hay', 'ask', 'ans'], cells: { hay: { '1,0': 'on' } }, badge: { ans: 'note : 1' }, state: { ans: 'ok' },
      metrics: { Longueur: '2 000 mots', Aiguilles: '1, à depth 0,5', Résultat: ['1', 'good'] } },
    { name: 'Balayer depth × longueur', text: 'Un seul essai ne dit rien. Tu refais le test pour chaque couple (depth, longueur) et tu ranges les notes dans une grille. Celle du dépôt croise 5 depths et 5 longueurs, de 500 à 40 000 mots. Jusqu\'à 20 000 mots, son modèle d\'essai retrouve l\'aiguille partout : 20 cases à 1.',
      show: ['grid'], rows: { grid: grid(4) }, cells: { grid: tint(4) },
      metrics: { Longueur: '500 à 20 000', Aiguilles: '1, à 5 depths', Résultat: ['20 / 20', 'good'] } },
    { name: 'La colonne qui casse', text: 'À 40 000 mots, le même modèle accepte toujours le texte. Mais il ne retrouve une aiguille que s\'il y a au plus 20 000 mots avant elle. Depth 0,5 : 40 000 × 0,5 = 20 000, ça passe. Depth 0,7 : <b>28 000</b> mots avant, raté. Depth 0,9 : 36 000, raté. Total : 23 cases sur 25. Un test fait seulement à depth 0,5 aurait donné 5 sur 5.',
      show: ['grid'], rows: { grid: grid(5) }, cells: { grid: tint(5) },
      metrics: { Longueur: '40 000 mots', Aiguilles: '1, à 5 depths', Résultat: ['23 / 25', 'bad'] } },
    { name: 'Le milieu se perd', text: 'Le modèle d\'essai coupe net ; un vrai LLM baisse peu à peu, et pas d\'un seul côté. Il retrouve mieux ce qui est au début et à la fin du texte que ce qui est au milieu : c\'est l\'effet <i>lost in the middle</i>. Chiffres inventés pour l\'exemple : 98 % au début, 72 % au milieu, 97 % à la fin. Moyenne des cinq depths : 87,4 %. Voilà pourquoi on teste toujours plusieurs depths, début et fin compris.',
      show: ['bias'], chart: { bias: [{ curve: U_CURVE, color: 'blue' }, ...U_CURVE.map(([x, y]) => ({ dot: [x, y], color: y < 80 ? 'red' : 'blue', r: 5 })), ...U_CURVE.map(([x, y]) => ({ text: [x, y - 13], label: y + ' %', color: y < 80 ? 'red' : 'blue' }))] },
      metrics: { Longueur: 'fixe', Aiguilles: '1, de depth 0 à 1', Résultat: ['72 % au milieu', 'bad'] } },
    { name: 'Plusieurs aiguilles', text: 'Une vraie question demande rarement un seul fait. Plante trois aiguilles (pineapple, compass, whisper) et demande les trois mots. Hypothèse inventée pour compter : chaque aiguille est retrouvée 9 fois sur 10, indépendamment des autres. Les avoir toutes : 0,9 × 0,9 × 0,9 = <b>0,729</b>. Avec 8 aiguilles : 0,9 multiplié 8 fois = 0,43. Un modèle à 90 % sur une aiguille tombe à 43 % sur huit : c\'est ce que mesurent les tests à plusieurs aiguilles comme MRCR.',
      show: ['n1', 'n2', 'n3', 'all'], chart: { all: [{ bar: [1, 90], width: 0.55, color: 'blue', label: '90 %' }, { bar: [2, 72.9], width: 0.55, color: 'blue', label: '73 %' }, { bar: [3, 43], width: 0.55, color: 'red', label: '43 %' },
        { text: [1, -11], label: '1', color: 'grey' }, { text: [2, -11], label: '3', color: 'grey' }, { text: [3, -11], label: '8', color: 'grey' }] },
      metrics: { Longueur: 'fixe', Aiguilles: '3 à la fois', Résultat: '0,9³ = 0,729' } },
    { name: 'Enchaîner les faits', text: 'Plus dur encore : les faits dépendent les uns des autres. Loin les uns des autres dans le remplissage : « X1 = 42 », « X2 = X1 + 10 », « X3 = X2 * 2 ». Question : que vaut X3 ? Il faut retrouver les trois lignes <b>et</b> calculer : 42 + 10 = 52, puis 52 × 2 = <b>104</b>. Une seule ligne ratée et toute la chaîne est fausse. C\'est le <i>multi-hop</i> (plusieurs sauts) du benchmark RULER, et c\'est la première tâche qui lâche quand le texte s\'allonge.',
      show: ['chain'], cells: { chain: { '1,0': 'on', '3,0': 'on', '5,0': 'on', '5,1': 'ok' } },
      metrics: { Longueur: 'fixe', Aiguilles: '3, liées', Résultat: ['X3 = 104', 'good'] } },
    { name: 'Deux longueurs utiles', text: 'Au bout du compte tu traces la réussite selon la longueur, une courbe par tâche, et tu lis deux chiffres. Seuils du dépôt : 90 % pour retrouver un fait, 70 % pour raisonner. Courbes inventées, fenêtre annoncée de 128k tokens : retrouver tient jusqu\'à 128k (93 %) ; raisonner vaut 76 % à 32k puis 62 % à 64k, donc s\'arrête à <b>32k</b>. 32 / 128 = 25 % de la fenêtre annoncée : c\'est ce chiffre-là qui dit si ton contrat passera.',
      show: ['curves'], chart: { curves: [
        { seg: [[0.4, 90], [5.6, 90]], dash: true, color: 'grey' }, { seg: [[0.4, 70], [5.6, 70]], dash: true, color: 'grey' },
        { curve: line(FIND), color: 'blue' }, { curve: line(REASON), color: 'yellow' }, ...sizes,
        { text: [2.2, 105], label: 'retrouver un fait', color: 'blue', anchor: 'start' }, { text: [0.6, 78], label: 'raisonner', color: 'yellow', anchor: 'start' },
        { dot: [5, 93], color: 'green', r: 5 }, { text: [5, 99], label: '93 %', color: 'green' },
        { dot: [3, 76], color: 'green', r: 5 }, { text: [3.1, 79], label: '76 %', color: 'green', anchor: 'start' },
        { dot: [4, 62], color: 'red', r: 5 }, { text: [4.1, 64], label: '62 %', color: 'red', anchor: 'start' }] },
      metrics: { Longueur: 'annoncée : 128k', Aiguilles: '–', Résultat: ['utile : 128k et 32k', 'bad'] } },
  ],
}
}
