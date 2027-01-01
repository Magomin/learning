// The scene of the lesson: why averaging the frames of a video loses the direction of a motion, and how a kernel that also spans time finds it.
// An invented example: a clip of 3 frames of 3 x 3 pixels, a ball (1) that crosses the middle row, and the kernel [[1, 0, -1], [0, 0, 0], [-1, 0, 1]]
// laid over (time, x). The rules are the repo's lesson's: 2D + pool = the mean over time, inflation = the 2D kernel copied along time and divided
// by the number of copies, uniform sampling = int(i * total / T). Every figure is computed below from those rules.
// The picture: frames, kernels and products as numbers between brackets; the sampling as dots on a time line.
// Blue = the ball in the video played forward, red = the ball in the video played backwards, green = the number computed.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a matrix stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const frame = (col) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 1 && c === col ? 1 : 0)))
const FWD = [0, 1, 2], BACK = [2, 1, 0]
const slice = (cols) => cols.map((col) => frame(col)[1])   // the ball's row of each frame, one line per instant
const mean = (cols) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => Math.round(cols.reduce((s, col) => s + frame(col)[r][c], 0) / 3 * 100) / 100))
const KT = [[1, 0, -1], [0, 0, 0], [-1, 0, 1]]
const K2 = [1, 0, -1], THIRD = [0, 1, 2].map(() => K2.map((w) => w / 3)), INFL = THIRD.map((row) => row.map((w) => Math.round(w * 100) / 100))   // THIRD computes, INFL is what is shown
const STILL = [0, 1, 2].map(() => [3, 1, 0])
const products = (k, s) => k.map((row, t) => row.map((w, x) => Math.round(w * s[t][x] * 100) / 100))
const total = (k, s) => { const v = Math.round(products(k, s).flat().reduce((a, b) => a + b, 0) * 100) / 100; return v > 0 ? '+' + v : v }
const ball = (cols, tint) => Object.fromEntries(cols.map((col, t) => [`${t},${col}`, tint]))
const frames = (cols, tint) => ({ F0: { [`1,${cols[0]}`]: tint }, F1: { [`1,${cols[1]}`]: tint }, F2: { [`1,${cols[2]}`]: tint } })
const rowsOf = (cols) => ({ F0: frame(cols[0]), F1: frame(cols[1]), F2: frame(cols[2]) })
const uniform = Array.from({ length: 8 }, (_, i) => Math.floor(i * 30 / 8)), dense = Array.from({ length: 8 }, (_, i) => 11 + i)
const line = (y, picked) => Array.from({ length: 30 }, (_, f) => (picked.includes(f) ? { dot: [f + 2, y], color: 'ink', r: 7 } : { dot: [f + 2, y], color: 'grey', r: 3 }))   // + 2: the chart draws its upright axis at x = 0, kept clear of frame 0
window.SCENE = {
  nodes: {
    F0: { at: px(-140, 100), kind: 'matrix', rows: frame(0), label: 'frame 0' },
    F1: { at: px(0, 100), kind: 'matrix', rows: frame(1), label: 'frame 1' },
    F2: { at: px(140, 100), kind: 'matrix', rows: frame(2), label: 'frame 2' },
    k2: { at: px(0, 60), kind: 'matrix', cw: 46, rows: [K2], label: 'kernel 2D' },
    M: { at: px(0, 260), kind: 'matrix', cw: 50, rows: mean(FWD), label: 'moyenne' },
    S: { at: px(-150, 260), kind: 'matrix', rows: slice(FWD), label: 'temps × x' },
    K: { at: px(0, 260), kind: 'matrix', cw: 46, rows: KT, label: 'kernel' },
    P: { at: px(150, 260), kind: 'matrix', cw: 40, rows: products(KT, slice(FWD)), label: 'produits' },
    O: { at: px(150, 350), kind: 'matrix', cw: 50, rows: [[total(KT, slice(FWD))]], label: 'somme' },
    tl: { at: px(0, 300), kind: 'chart', w: 9.5, h: 4, x: [0.5, 32.5], y: [0, 3] },
  },
  metrics: ['Vidéo', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Un clip : trois frames', text: 'Une vidéo est une suite d\'images, les <i>frames</i>. Trente secondes à 30 images par seconde font 900 frames. Ici un clip inventé, tout petit : 3 frames de 3 × 3 pixels, et une balle (le 1) qui traverse la ligne du milieu de gauche à droite.',
      show: ['F0', 'F1', 'F2'], cells: frames(FWD, 'on'),
      metrics: { 'Vidéo': 'gauche → droite', Calcul: '–', 'Résultat': '–' } },
    { name: '2D + pool : la moyenne', text: 'La façon la plus simple : on passe chaque frame dans un réseau d\'images, puis on fait la <b>moyenne dans le temps</b> de ce qu\'il en sort. C\'est le <i>2D + pool</i> (<i>pool</i> : regrouper). Ici, pour voir le geste, on moyenne les pixels eux-mêmes : chaque case de la ligne du milieu vaut (1 + 0 + 0) / 3 = <b>0,33</b>.',
      show: ['F0', 'F1', 'F2', 'M'], cells: { ...frames(FWD, 'on'), M: { '1,*': 'ok' } },
      metrics: { Calcul: '(1 + 0 + 0) / 3', 'Résultat': '0,33 partout' } },
    { name: 'À l\'envers : même moyenne', text: 'On passe la vidéo à l\'envers : la balle va de droite à gauche. La moyenne ne change pas d\'un chiffre, parce qu\'une moyenne se moque de l\'ordre. Pour ce modèle, « ouvrir la porte » et « fermer la porte » sont la même vidéo. Il suffit quand l\'action se voit sur une seule image (cuisiner, nager), pas quand elle <b>est</b> le mouvement.',
      show: ['F0', 'F1', 'F2', 'M'], rows: rowsOf(BACK), cells: { ...frames(BACK, 'hot'), M: { '1,*': 'ok' } },
      metrics: { 'Vidéo': ['droite → gauche', 'bad'], 'Résultat': ['0,33 partout', 'bad'] } },
    { name: 'Empiler le temps', text: 'Pour voir le mouvement, il faut garder l\'ordre. On prend la ligne de la balle dans chaque frame et on les empile : une ligne par instant, une colonne par position x. Le mouvement devient un <b>dessin</b> : une diagonale qui descend vers la droite. À l\'envers, elle descendrait vers la gauche.',
      show: ['F0', 'F1', 'F2', 'S'], cells: { ...frames(FWD, 'on'), S: ball(FWD, 'on') },
      metrics: { 'Vidéo': 'gauche → droite', Calcul: '3 lignes empilées', 'Résultat': 'une diagonale' } },
    { name: 'Un kernel dans le temps', text: 'Rappel : un <i>kernel</i> est une petite grille de poids qu\'on pose sur des pixels ; on multiplie case par case, puis on additionne. Une <i>3D convolution</i> pose son kernel sur l\'espace <b>et</b> sur le temps. Celui-ci a +1 sur une diagonale et −1 sur l\'autre : 1 × 1 + 1 × 1 = <b>+2</b>.',
      show: ['F0', 'F1', 'F2', 'S', 'K', 'P', 'O'], cells: { ...frames(FWD, 'on'), S: ball(FWD, 'on'), P: ball(FWD, 'on'), O: { '0,0': 'ok' } },
      metrics: { Calcul: '1 + 0 + 1', 'Résultat': ['+2', 'good'] } },
    { name: 'À l\'envers : −2', text: 'Même kernel sur la vidéo à l\'envers : la balle tombe maintenant sur les deux −1, et la somme vaut <b>−2</b>. Le signe dit le sens du mouvement. Une balle immobile au milieu tomberait sur les 0 : sortie 0. Ce que la moyenne effaçait, le kernel dans le temps le lit.',
      show: ['F0', 'F1', 'F2', 'S', 'K', 'P', 'O'], rows: { ...rowsOf(BACK), S: slice(BACK), P: products(KT, slice(BACK)), O: [[total(KT, slice(BACK))]] },
      cells: { ...frames(BACK, 'hot'), S: ball(BACK, 'hot'), P: ball(BACK, 'hot'), O: { '0,0': 'ok' } },
      metrics: { 'Vidéo': 'droite → gauche', Calcul: '−1 + 0 − 1', 'Résultat': ['−2', 'good'] } },
    { name: 'Inflation : partir d\'un kernel 2D', text: 'Entraîner ces kernels depuis zéro coûte cher. L\'<i>inflation</i> (gonflage) part d\'un kernel 2D déjà entraîné sur des images : on le <b>recopie</b> sur 3 instants et on divise par 3. Sur une vidéo où rien ne bouge (ligne 3, 1, 0 répétée), chaque instant donne 3 × 0,33 = 1 et les trois font <b>3</b>, comme le kernel 2D sur une seule image : 3 × 1 − 0 = 3. Prix : 27 poids au lieu de 9, environ 3 fois plus de calcul.',
      show: ['k2', 'S', 'K', 'P', 'O'], rows: { S: STILL, K: INFL, P: products(THIRD, STILL), O: [[total(THIRD, STILL)]] }, cells: { O: { '0,0': 'ok' } },
      badge: { K: 'copié 3 fois, ÷ 3' },
      metrics: { 'Vidéo': 'image fixe', Calcul: '1 + 1 + 1', 'Résultat': ['3, comme en 2D', 'good'] } },
    { name: 'Choisir ses frames', text: 'On ne donne jamais toutes les frames au modèle : on en choisit T. Sur 30 frames avec T = 8, le <i>uniform sampling</i> (échantillonnage régulier) prend la frame int(i × 30 / 8), où int coupe la virgule : 0, 3, 7, 11… Il couvre tout le clip. Le <i>dense sampling</i> prend 8 frames <b>voisines</b>, ici 11 à 18 : c\'est ce qu\'il faut à un kernel dans le temps, qui lit le mouvement entre deux frames qui se suivent.',
      show: ['tl'],
      chart: { tl: [...line(2.1, uniform), ...line(0.8, dense),
        { text: [2, 0.35], label: 'frame 0' }, { text: [31, 0.35], label: 'frame 29' },
        { text: [1.5, 2.55], label: 'uniforme : ' + uniform.join(', '), anchor: 'start' }, { text: [1.5, 1.25], label: 'dense : ' + dense[0] + ' à ' + dense[7], anchor: 'start' }] },
      metrics: { 'Vidéo': '30 frames, T = 8', Calcul: 'int(i × 3,75)', 'Résultat': uniform.join(' ') } },
  ],
}
}
