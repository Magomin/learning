// The scene of the lesson: one 4 × 4 image turned into three token maps (1 × 1, 2 × 2, 4 × 4), decoded back, then generated scale by scale.
// From the repo's lesson and its code: the residual tokenizer (average the rest down to the scale, snap to the nearest code, enlarge, subtract),
// the decoder (enlarge every map and add), one pass per scale with every token of a scale drawn together, the tokens read before each scale
// (0, 1, 5, 21 for the scales 1, 2, 4, 8) and « about 10 passes against 28 to 50 for DiT » on a 256 × 256 image.
// Invented here: the 16 grey levels of the image and the codebook (every integer, so a token is written as its value).
// Computed here from those, by the lines below: the three maps, the two rests, 21 tokens, 3 passes against 16, 4 against 64.
// An image, a rest and a token map are each a matrix; the tokens per pass are bars; the passes against the grid's side are two curves.
// Green is what the step produces, blue what it reads, red what it cannot see yet.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const IMG = [[7, 5, 3, 3], [6, 6, 4, 2], [2, 4, 4, 5], [4, 2, 4, 3]]
const grid = (n, cell) => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => cell(r, c)))
// the mean of each block, snapped to the nearest code (the integers)
const pool = (m, n) => { const f = m.length / n; return grid(n, (r, c) => Math.round(grid(f, (i, j) => m[r * f + i][c * f + j]).flat().reduce((a, b) => a + b, 0) / (f * f))) }
const up = (m, n) => grid(n, (r, c) => m[Math.floor(r * m.length / n)][Math.floor(c * m.length / n)])
const minus = (a, b) => a.map((row, r) => row.map((v, c) => v - b[r][c]))
const Z1 = pool(IMG, 1), R1 = minus(IMG, up(Z1, 4)), Z2 = pool(R1, 2), R2 = minus(R1, up(Z2, 4)), Z3 = pool(R2, 4)
const all = (m, state) => Object.fromEntries(m.map((_, r) => [`${r},*`, state]))
const MAPS = ['z1', 'z2', 'z3'], CORNER = { '0,0': 'on' }
const SIDES = [1, 2, 4, 8]
window.SCENE = {
  nodes: {
    order: { at: G(0, 2.6), kind: 'matrix', rows: grid(4, (r, c) => r * 4 + c + 1), label: 'ordre token par token' },
    img: { at: G(0, 0), kind: 'matrix', rows: IMG, label: 'image 4 × 4' },
    rest1: { at: G(0, 0), kind: 'matrix', rows: R1, label: 'reste après 1 × 1' },
    rest2: { at: G(0, 0), kind: 'matrix', rows: R2, label: 'reste après 2 × 2' },
    perpass: { at: G(0, 0), kind: 'chart', w: 6, h: 2.7, x: [0.4, 3.6], y: [0, 19], ticks: { y: [8, 16] } },
    mask: { at: G(0, 0), kind: 'matrix', cw: 74, label: 'ligne : qui prédit · colonne : ce qu\'il lit',
      rows: [['', '1 × 1', '2 × 2', '4 × 4'], ['1 × 1', 'ensemble', 'caché', 'caché'], ['2 × 2', 'lu', 'ensemble', 'caché'], ['4 × 4', 'lu', 'lu', 'ensemble']] },
    passes: { at: G(0, 0), kind: 'chart', w: 6.4, h: 3.7, x: [0.4, 9.2], y: [0, 70], ticks: { x: SIDES, y: [16, 64] }, label: 'passes selon le côté de la grille' },
    z1: { at: G(-3.5, 4.3), kind: 'matrix', rows: Z1, label: '1 × 1' },
    z2: { at: G(-1.6, 4.3), kind: 'matrix', rows: Z2, label: '2 × 2' },
    z3: { at: G(1.9, 4.3), kind: 'matrix', rows: Z3, label: '4 × 4' },
  },
  metrics: ['Tokens posés', 'Plus gros reste', 'Passes'],
  legend: { 'ce que l\'étape produit': '#2e7d32', 'ce qu\'elle lit': '#1d5fbf', 'ce qu\'elle ne voit pas': '#c4242a' },
  steps: [
    { name: 'Token par token : 16 passes', text: 'Pour générer une image comme GPT écrit une phrase, on la découpe en une grille de tokens (ici 4 × 4) et on les prédit un par un, ligne par ligne : <b>16 passes</b> du modèle. Le token 1, en haut à gauche, est choisi sans rien savoir des 15 autres, en rouge. Or une image n\'a pas de sens de lecture : ce coin engage tout le reste à l\'aveugle.',
      show: ['order'], cells: { order: { ...all(IMG, 'hot'), '0,0': 'ok' } },
      metrics: { 'Tokens posés': '–', 'Plus gros reste': '–', Passes: ['16', 'bad'] } },
    { name: 'Du flou au net : la carte 1 × 1', text: 'VAR (<i>Visual AutoRegressive</i>) ne prédit plus le token suivant mais l\'<b>échelle suivante</b> : l\'image entière en 1 × 1, puis en 2 × 2, puis en 4 × 4. Il faut d\'abord ranger une image en cartes de plus en plus fines. Exemple inventé : 16 pixels, des niveaux de gris. Carte 1 × 1 : leur moyenne, 64 / 16 = <b>4</b>. Un token est une valeur prise dans une liste permise, le <i>codebook</i> ; ici tous les entiers.',
      show: ['img', 'z1'], cells: { img: all(IMG, 'on'), z1: all(Z1, 'ok') },
      metrics: { 'Tokens posés': '1', Passes: '–' } },
    { name: 'Le reste, en 2 × 2', text: 'On retire 4 à chaque pixel : voilà le <b>reste</b> (<i>residual</i>), ce que la carte 1 × 1 n\'a pas su dire. On en fait la moyenne par blocs de 2 × 2 pixels. Bloc en haut à gauche, en bleu : (3 + 1 + 2 + 2) / 4 = <b>2</b>. Les trois autres blocs donnent −1, −1 et 0 : c\'est la carte 2 × 2.',
      show: ['rest1', 'z1', 'z2'], cells: { rest1: { '0,0': 'on', '0,1': 'on', '1,0': 'on', '1,1': 'on' }, z2: all(Z2, 'ok') },
      metrics: { 'Tokens posés': '5', 'Plus gros reste': '3' } },
    { name: 'Encore le reste, en 4 × 4', text: 'On agrandit la carte 2 × 2 (chaque case recopiée sur ses 4 pixels) et on la retire du reste. Il ne reste que des 1, des 0 et des −1 : c\'est la carte 4 × 4, la plus fine. L\'image tient maintenant en 1 + 4 + 16 = <b>21 tokens</b>, du plus grossier au plus fin. Plus l\'échelle est fine, plus ses valeurs sont petites : le gros est déjà dit.',
      show: ['rest2', ...MAPS], cells: { rest2: all(IMG, 'on'), z3: all(Z3, 'ok') },
      metrics: { 'Tokens posés': '21', 'Plus gros reste': '1' } },
    { name: 'Décoder : agrandir, additionner', text: 'Pour retrouver l\'image, on agrandit chaque carte à 4 × 4 et on additionne les trois. Pixel en haut à gauche : 4 + 2 + 1 = <b>7</b>, exactement celui de départ. Dans un vrai modèle une case porte un vecteur et pas un nombre, et un décodeur change la somme en pixels ; le calcul reste celui-ci.',
      show: ['img', ...MAPS], cells: { img: { '0,0': 'ok' }, z1: CORNER, z2: CORNER, z3: CORNER },
      metrics: { 'Plus gros reste': ['0', 'good'] } },
    { name: 'Générer : une passe par échelle', text: 'Ce rangement (le <i>tokenizer</i>) est entraîné une fois, puis figé. Un <i>transformer</i> apprend ensuite à deviner la carte suivante à partir des précédentes. Pour générer : passe 1, le token 1 × 1. Passe 2, les 4 tokens de la carte 2 × 2 d\'un coup. Passe 3, les 16 de la carte 4 × 4 d\'un coup. <b>3 passes</b> au lieu de 16, et aucun token n\'attend son voisin.',
      show: ['perpass', ...MAPS], cells: { z1: all(Z1, 'ok'), z2: all(Z2, 'ok'), z3: all(Z3, 'ok') }, badge: { z1: 'passe 1', z2: 'passe 2', z3: 'passe 3' },
      chart: { perpass: [1, 4, 16].flatMap((v, n) => [{ bar: [n + 1, v], color: 'green', label: String(v) }, { text: [n + 1, -2.4], label: `passe ${n + 1}` }]) },
      metrics: { 'Tokens posés': '21', 'Plus gros reste': '–', Passes: ['3', 'good'] } },
    { name: 'Qui lit quoi : un masque par blocs', text: 'C\'est le masque causal de GPT, mais par blocs. Ligne « 2 × 2 » : pendant la passe 2, ces 4 tokens lisent la carte 1 × 1 (bleu), sortent ensemble, sans ordre entre eux (vert), et ne voient pas la carte 4 × 4, qui n\'existe pas encore (rouge). Avant de prédire une échelle, le modèle a donc lu 0 token, puis 1, puis 1 + 4 = <b>5</b>.',
      show: ['mask', ...MAPS], badge: { z2: 'passe 2' },
      cells: { mask: { '1,1': 'ok', '1,2': 'hot', '1,3': 'hot', '2,1': 'on', '2,2': 'ok', '2,3': 'hot', '3,1': 'on', '3,2': 'on', '3,3': 'ok' }, z1: all(Z1, 'on'), z2: all(Z2, 'ok'), z3: all(Z3, 'hot') } },
    { name: 'Plus la grille grandit, plus l\'écart se creuse', text: 'Avec des échelles qui doublent, une grille de côté 8 demande <b>4 passes</b> (1, 2, 4, 8) ; token par token il en faudrait 8 × 8 = 64. Pour une image de 256 × 256 pixels, le dépôt donne environ 10 passes pour VAR contre 28 à 50 pour un modèle de diffusion de type DiT. La diffusion avance pas à pas dans le bruit ; VAR avance échelle par échelle dans la résolution.',
      show: ['passes', ...MAPS],
      chart: { passes: [
        { curve: Array.from({ length: 36 }, (_, i) => [1 + i * 0.2, (1 + i * 0.2) ** 2]), color: 'grey', dash: true },
        ...SIDES.map((n) => ({ dot: [n, n * n], color: 'grey', r: 4 })),
        { text: [6.9, 60], label: 'token par token : 64', color: 'grey', anchor: 'end' },
        { curve: SIDES.map((n, k) => [n, k + 1]) },
        ...SIDES.map((n, k) => ({ dot: [n, k + 1], r: 5 })),
        { text: [7.2, 17], label: 'VAR : 4' },
      ] },
      metrics: { 'Tokens posés': '–', Passes: '4 contre 64' } },
  ],
}
}
