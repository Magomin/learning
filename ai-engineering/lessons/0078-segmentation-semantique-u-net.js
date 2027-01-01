// The scene of the lesson: a 6 × 6 image in grey levels (0 dark, 9 bright) with one bright object of 5 pixels. The image and every figure are an invented example, computed here.
// The mechanism is the repo's lesson's: the encoder halves the map (max pool 2 × 2), the decoder doubles it back, a skip connection hands the decoder the map from before the pooling.
// Here the doubling copies each cell into 4 (the repo smooths it, bilinear), and « object if both numbers are at least 5 » stands for the convolution a real decoder learns.
// Without the skip: 12 pixels marked, 5 right, 7 wrong → accuracy 29/36 = 0.81, Dice 2 × 5 / (12 + 5) = 0.59, IoU 5 / 12 = 0.42.
// All background: accuracy 31/36 = 0.86, Dice 0. With the skip: the 5 pixels exactly, accuracy 1, Dice 1.
// The bars of step 5 stand one step per halving (height log2 of the side), so the small maps stay readable.
// The sizes of step 5 (256, 128, 64, 32, 16 and back; 64 to 1024 channels) are the repo's U-Net on a 256-pixel image.
// The picture: the maps as matrices laid out in a U (down on the left, up on the right), the real U-Net as bars, the scores as bars.
// Blue = what is being read and the maps' sizes, green = an object pixel found (and the Dice that counts them), red = a pixel marked by mistake, grey = accuracy.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const X = [[1, 0, 2, 1, 0, 1], [0, 8, 9, 1, 2, 0], [1, 2, 7, 8, 0, 1], [2, 0, 9, 1, 1, 0], [0, 1, 2, 0, 2, 1], [1, 0, 1, 2, 0, 1]]
const six = [0, 1, 2, 3, 4, 5], three = [0, 1, 2]
const T = X.map((row) => row.map((v) => (v >= 5 ? 1 : 0)))
const P = three.map((r) => three.map((c) => Math.max(X[2 * r][2 * c], X[2 * r][2 * c + 1], X[2 * r + 1][2 * c], X[2 * r + 1][2 * c + 1])))
const UP = six.map((r) => six.map((c) => P[r >> 1][c >> 1]))
const BLOCKY = UP.map((row) => row.map((v) => (v >= 5 ? 1 : 0))), NONE = six.map(() => six.map(() => 0))
// green where a marked pixel is the object, red where it is not
const judge = (mask) => Object.fromEntries(six.flatMap((r) => six.map((c) => [`${r},${c}`, mask[r][c] ? (T[r][c] ? 'ok' : 'hot') : undefined])).filter(([, v]) => v))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const L = px(-130, 190), R = px(130, 190), m = { kind: 'matrix', cw: 30 }
const SIZES = [256, 128, 64, 32, 16, 32, 64, 128, 256]
const SCORES = [['tout fond', 31 / 36, 0], ['sans skip', 29 / 36, 10 / 17], ['avec skip', 1, 1]]
const pct = (v) => (v === 0 ? '0' : v === 1 ? '1' : v.toFixed(2).replace('.', ','))
window.SCENE = {
  nodes: {
    X: { ...m, at: L, rows: X, label: 'image 6 × 6' },
    T: { ...m, at: R, rows: T, label: 'vérité : 1 = objet' },
    P: { ...m, at: px(0, 385), rows: P, label: 'carte 3 × 3' },
    UP: { ...m, at: R, rows: UP, label: 'agrandie 6 × 6' },
    M: { ...m, at: R, rows: T, label: 'masque prédit' },
    pred: { ...m, at: R, rows: NONE, label: 'prédiction' },
    unet: { at: px(0, 345), kind: 'chart', w: 9.5, h: 6.5, x: [0, 10], y: [0, 6], axes: { y: 'côté de la carte (une marche : ÷ 2)' }, label: 'un vrai U-Net, image de 256 px',
      draw: [...SIZES.map((s, i) => ({ bar: [i + 1, Math.log2(s) - 3], width: 0.7, color: 'blue', label: String(s) })),
        ...[[0, 4.65], [1, 3.65], [2, 2.65], [3, 1.65]].map(([i, y]) => ({ arrow: [[i + 1.45, y], [9 - i - 0.45, y]], dash: true, color: 'ink' })), say(5, 4.85, 'skip', 'ink')] },
    score: { at: px(0, 345), kind: 'chart', w: 9, h: 6, x: [0, 9], y: [0, 1.4], ticks: { y: [0.5, 1] },
      draw: [say(0.5, 1.33, 'gris : accuracy', 'grey', 'start'), say(5, 1.33, 'vert : Dice', 'green', 'start'), ...SCORES.flatMap(([name, acc, dice], i) => [{ bar: [3 * i + 1, acc], width: 0.9, color: 'grey', label: pct(acc) }, { bar: [3 * i + 2, dice], width: 0.9, color: 'green', label: pct(dice) }, say(3 * i + 1.5, -0.13, name, 'ink')])] },
  },
  links: [['X', 'P', false, 'max pool'], ['P', 'UP', false, '× 2'], ['P', 'M', false, '× 2'], ['X', 'M', false, 'skip']],
  metrics: ['Taille', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Une classe par pixel', text: 'Un détecteur entoure un objet d\'une boîte. La <i>segmentation</i> va plus loin : elle donne une classe à <b>chaque pixel</b>, pour dessiner la silhouette exacte (une tumeur, une route). Ici une image de 6 × 6 pixels, de 0 (sombre) à 9 (clair), et la réponse attendue, le <i>mask</i> : 1 sur les 5 pixels de l\'objet clair, 0 sur le fond. Soit 36 réponses au lieu d\'une.',
      show: ['X', 'T'], cells: { T: judge(T) },
      metrics: { Taille: '6 × 6', Calcul: '36 pixels', 'Résultat': '5 objet, 31 fond' } },
    { name: 'Descendre : voir large', text: 'Pour savoir <b>quoi</b> il regarde, un réseau rétrécit l\'image : le <i>max pool</i> garde le plus grand nombre de chaque bloc de 2 × 2. Le bloc bleu (2, 1, 9, 1) devient 9. La carte passe de 6 × 6 à 3 × 3 : chaque case résume 4 pixels et dit « il y a du clair par ici », mais plus <b>lequel</b> des 4. C\'est l\'<i>encoder</i>, la moitié qui descend.',
      show: ['X', 'P'], cells: { X: { '0,2': 'on', '0,3': 'on', '1,2': 'on', '1,3': 'on' }, P: { '0,1': 'on' } },
      metrics: { Taille: '6 × 6 → 3 × 3', Calcul: 'max(2, 1, 9, 1)', 'Résultat': '9' } },
    { name: 'Remonter : le détail est perdu', text: 'Le mask doit faire 6 × 6 : le <i>decoder</i>, la moitié qui remonte, agrandit la carte, chaque case recopiée dans 4 pixels. On marque « objet » là où c\'est clair (au moins 5) : 12 pixels, alors que l\'objet en compte 5. Les 5 verts sont justes, les <b>7 rouges sont marqués à tort</b> : le bon endroit, mais une silhouette en gros blocs.',
      show: ['X', 'P', 'UP'], cells: { UP: judge(BLOCKY) },
      metrics: { Taille: '3 × 3 → 6 × 6', Calcul: '12 marqués − 5 vrais', 'Résultat': ['7 à tort', 'bad'] } },
    { name: 'Le skip : rendre le détail', text: 'L\'idée de U-Net : la <i>skip connection</i> envoie au decoder l\'image d\'avant le max pool, de même taille, posée à côté de la carte agrandie. Pour chaque pixel il a donc deux nombres : celui de la zone (« objet par ici ») et le sien (« moi, je suis clair »). Une convolution apprise les combine ; ici, règle inventée pour l\'exemple : objet si les deux valent au moins 5. Il reste <b>les 5 bons pixels</b>.',
      show: ['X', 'P', 'M'], lit: ['X>M'], cells: { M: judge(T) },
      metrics: { Taille: '6 × 6 + 6 × 6', Calcul: 'zone ≥ 5 et pixel ≥ 5', 'Résultat': ['5 sur 5', 'good'] } },
    { name: 'La forme en U', text: 'Un vrai U-Net fait ce geste quatre fois. En descendant, le côté de la carte est divisé par 2 à chaque étage : 256, 128, 64, 32, puis 16 tout en bas, pendant que le nombre de canaux double, de 64 à 1 024. Une case du fond résume 16 × 16 = 256 pixels. En remontant, chaque étage reçoit par un skip la carte de même taille de la descente.',
      show: ['unet'],
      metrics: { Taille: '256 → 16 → 256', Calcul: '256 / 2 / 2 / 2 / 2', 'Résultat': '16 au fond' } },
    { name: 'L\'accuracy ment', text: 'Comment noter un mask ? L\'<i>accuracy</i> compte les pixels justes. Prends un modèle paresseux qui répond « fond » partout : il a raison sur les 31 pixels de fond, 31 / 36 = <b>86 %</b>, sans avoir trouvé un seul pixel de l\'objet. Quand l\'objet est petit, le fond fait la note.',
      show: ['T', 'pred'], at: { T: L }, cells: { T: judge(T) }, badge: { pred: 'tout fond' },
      metrics: { Taille: '5 objet sur 36', Calcul: '31 / 36', 'Résultat': ['86 %, 0 trouvé', 'bad'] } },
    { name: 'Dice : noter le recouvrement', text: 'Le <i>Dice</i> ne regarde que l\'objet : 2 × pixels communs / (pixels prédits + pixels vrais). « Tout fond » : 0 commun, Dice = <b>0</b>. Le mask en gros blocs, sans skip : 5 communs, 12 prédits, 5 vrais, soit 2 × 5 / (12 + 5) = <b>0,59</b>. Son accuracy n\'est pourtant que de 29 / 36 = 81 % : moins que le paresseux.',
      show: ['T', 'pred'], at: { T: L }, rows: { pred: BLOCKY }, cells: { T: judge(T), pred: judge(BLOCKY) }, badge: { pred: 'sans skip' },
      metrics: { Taille: '12 prédits, 5 vrais', Calcul: '2 × 5 / (12 + 5)', 'Résultat': 'Dice 0,59' } },
    { name: 'Ce qu\'on fait apprendre', text: 'Les trois masks côte à côte : l\'accuracy (gris) classe « tout fond » devant « sans skip » ; le Dice (vert) les remet dans l\'ordre. L\'<i>IoU</i>, son cousin, divise le commun par tout ce qui est couvert : 5 / 12 = 0,42. Pour l\'entraînement, on ajoute donc à la <i>cross-entropy</i> (l\'erreur de classe, pixel par pixel) une <b>Dice loss = 1 − Dice</b>.',
      show: ['score'],
      metrics: { Taille: '3 masks', Calcul: 'Dice loss = 1 − Dice', 'Résultat': ['0 · 0,59 · 1', 'good'] } },
  ],
}
}
