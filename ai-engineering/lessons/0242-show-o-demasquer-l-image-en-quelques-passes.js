// The scene of the lesson: an image of 16 discrete codes (a 4 × 4 grid) generated Show-o / MaskGIT style, by unmasking in 4 parallel passes.
// From the repo's lesson: start from a fully masked grid, predict every masked code in one pass, keep the most confident and re-mask the rest,
// the cosine schedule mask_ratio(t) = cos(π t / 2T) for t = 0…T, training by masking a random share of the codes and scoring the masked ones with cross-entropy,
// inpainting by masking a region, and the orders of magnitude it quotes (1024 to 4096 passes for a token-by-token image, about 16 for masked decoding).
// Invented here: the 4 × 4 image and its codebook of 8 codes (3 sky, 5 grass, 7 sun, 2 flower), the confidences of pass 1 (BASE), the rule that each pass adds 20 points to them,
// the wrong guesses of pass 1 (FIRST), T = 4, and rounding the number of masked cells down to a whole number.
// Computed here from those: 16 × cos(π t / 8) = 16, 14.78, 11.31, 6.12, 0 → 16, 14, 11, 6, 0 cells still masked, so 2, 3, 5 then 6 codes unmasked; a linear schedule gives 4 per pass.
// Green = unmasked at this pass, blue = already known, red = what is wrong, grey = a landmark. The image is a matrix of codes, the model's confidence a second matrix, the schedule a curve.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const FINAL = [[3, 3, 7, 3], [3, 3, 3, 3], [5, 5, 5, 5], [5, 2, 5, 5]]
const BASE = [[48, 41, 14, 36], [40, 38, 30, 33], [35, 31, 28, 34], [37, 16, 42, 45]]
const FIRST = [[3, 3, 3, 3], [3, 3, 5, 3], [5, 3, 3, 5], [5, 5, 5, 5]]
const LEFT = [16, 14, 11, 6, 0]
// the pass (1…4) at which each cell is unmasked: the cells ranked by confidence, cut where the schedule says
const RANK = BASE.flat().map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i)
const WHEN = Array(16).fill(0)
RANK.forEach((cell, n) => { WHEN[cell] = LEFT.findIndex((left) => 16 - left > n) })
const cells = (f) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => f(r, c, WHEN[r * 4 + c])))
const tint = (f) => Object.fromEntries(cells(f).flatMap((row, r) => row.map((s, c) => [`${r},${c}`, s])).filter(([, s]) => s))
// after pass p: the codes known, the confidences the pass read on the cells it found masked, and their colours
const grid = (p) => cells((r, c, w) => (w <= p ? FINAL[r][c] : '?'))
const conf = (p) => cells((r, c, w) => (w >= p ? Math.min(99, BASE[r][c] + 20 * (p - 1)) : '·'))
const known = (p) => tint((r, c, w) => (w === p ? 'ok' : w < p && 'on'))
const kept = (p) => tint((r, c, w) => w === p && 'ok')
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const pass = (p, more = {}) => ({ show: ['grid', 'conf'], rows: { grid: grid(p), conf: conf(p) }, cells: { grid: known(p), conf: kept(p) }, ...more })
window.SCENE = {
  nodes: {
    grid: { at: G(-2.4, 0), kind: 'matrix', rows: FINAL, label: 'image : 16 codes' },
    conf: { at: G(2.4, 0), kind: 'matrix', rows: BASE, label: 'confiance, en %' },
    plan: { at: G(0, 1.6), kind: 'chart', w: 8, h: 5.2, x: [-0.35, 5.4], y: [0, 18.5], ticks: { x: [1, 2, 3, 4], y: [6, 11, 14, 16] }, axes: { x: 'passe t', y: 'cases masquées' },
      draw: [{ seg: [[0, 16], [4, 0]], dash: true, color: 'grey' }, say(0.15, 2.6, 'linéaire : 4 par passe', 'grey'),
        { curve: Array.from({ length: 41 }, (_, i) => [i / 10, 16 * Math.cos(Math.PI * i / 80)]), color: 'ink' }, say(2.5, 14.6, '16 × cos(π t / 8)', 'ink')] },
  },
  metrics: ['Passe', 'Encore masquées', 'Dévoilées'],
  legend: { 'dévoilé à cette passe': '#2e7d32', 'déjà connu': '#1d5fbf', 'ce qui cloche': '#c4242a' },
  steps: [
    { name: 'Une image, 16 codes', text: 'Comme chez Chameleon, un tokenizer change l\'image en <b>codes entiers</b> pris dans un <i>codebook</i> (la liste des codes possibles). Exemple inventé : 16 cases, 8 codes, dont 3 pour le ciel, 5 pour l\'herbe, 7 pour le soleil, 2 pour une fleur. Écrire ces codes un par un, comme du texte, coûte une passe du transformer par code : 16 ici, 1 024 à 4 096 pour une vraie image d\'après le dépôt.',
      show: ['grid'],
      metrics: { Passe: '–', 'Encore masquées': '–', 'Dévoilées': '–' } },
    { name: 'Tout masquer, tout prédire', text: 'Show-o (Xie et al., 2024) part d\'une grille où chaque case porte le token spécial « masque », noté « ? ». En <b>une seule passe</b>, le transformer propose un code pour chacune des 16 cases, avec sa confiance : la probabilité qu\'il donne à ce code. À ce stade il ne sait presque rien : entre 14 % et 48 % (chiffres inventés).',
      show: ['grid', 'conf'], rows: { grid: grid(0), conf: conf(1) },
      metrics: { Passe: '1', 'Encore masquées': '16', 'Dévoilées': '0' } },
    { name: 'Garder les 2 plus sûrs', text: 'On ne garde pas tout. On fixe seulement les propositions les plus sûres, ici <b>2</b> : le coin de ciel à 48 % et le coin d\'herbe à 45 %. Les 14 autres cases sont <b>remasquées</b> : leur proposition est jetée, elles seront prédites à nouveau.',
      ...pass(1), metrics: { 'Encore masquées': '14', 'Dévoilées': '2' } },
    { name: 'Combien par passe : le cosinus', text: 'Le nombre de cases à laisser masquées suit un calendrier : part masquée après la passe t = <b>cos(π × t / 2T)</b>, avec T passes en tout. Pour T = 4 et 16 cases : 16 × 0,924 = 14,8, puis 11,3, puis 6,1, puis 0 (calculatrice en radians). Arrondi vers le bas, il reste <b>14, 11, 6, 0</b> cases. On dévoile donc 2, 3, 5 puis 6 codes : peu tant que le modèle devine, beaucoup quand il voit déjà une bonne part de l\'image.',
      show: ['plan'], chart: { plan: [{ dot: [0, 16], color: 'ink' }, { dot: [1, 14], color: 'green', label: 'reste 14' }, { dot: [2, 11], color: 'green', label: 'reste 11' }, { dot: [3, 6], color: 'green', label: 'reste 6' }, { dot: [4, 0], color: 'green' }, say(4.05, 2.6, 'reste 0', 'green')] } },
    { name: 'Passe 2 : trois de plus', text: 'Deuxième passe : les 14 cases masquées sont prédites à nouveau, toutes ensemble, mais cette fois le transformer <b>voit les 2 codes fixés</b> (dans l\'image, l\'attention va dans les deux sens, comme chez Transfusion). Ses confiances montent (inventé : +20 points). Le calendrier veut 11 cases masquées : on fixe les <b>3</b> plus sûres, à 62, 61 et 60 %.',
      ...pass(2), metrics: { Passe: '2', 'Encore masquées': '11', 'Dévoilées': '3' } },
    { name: 'Passe 3 : cinq de plus', text: 'Troisième passe : 11 cases prédites, 5 codes connus autour d\'elles. Le calendrier veut 6 cases masquées : on fixe les <b>5</b> plus sûres, entre 74 et 78 %. Parmi les 6 qui restent, les moins sûres : le soleil et la fleur, les seules cases qui ne ressemblent pas à leurs voisines.',
      ...pass(3), metrics: { Passe: '3', 'Encore masquées': '6', 'Dévoilées': '5' } },
    { name: 'Passe 4 : l\'image est finie', text: 'Dernière passe : le calendrier tombe à 0, les <b>6</b> cases restantes sont fixées d\'un coup, soleil (7) et fleur (2) compris. Bilan : <b>4 passes</b> au lieu de 16, et chaque passe a prédit plusieurs cases en parallèle. Sur une vraie image, le dépôt parle d\'environ 16 passes au lieu de 1 024 ou plus.',
      ...pass(4), metrics: { Passe: '4', 'Encore masquées': ['0', 'good'], 'Dévoilées': '6' } },
    { name: 'Et tout fixer en une passe ?', text: 'Si on gardait les 16 propositions de la passe 1, chaque case serait choisie <b>seule</b>, sans savoir ce que ses voisines ont choisi au même moment. Résultat (inventé) : 5 cases fausses, en rouge : de l\'herbe dans le ciel, du ciel dans l\'herbe, plus de soleil ni de fleur. Dévoiler peu à peu, c\'est laisser chaque passe lire ce que les précédentes ont décidé.',
      show: ['grid'], rows: { grid: FIRST }, cells: { grid: tint((r, c) => FIRST[r][c] !== FINAL[r][c] && 'hot') },
      metrics: { Passe: '1 seule', 'Encore masquées': '0', 'Dévoilées': ['16, dont 5 fausses', 'bad'] } },
    { name: 'Entraîner et retoucher', text: 'Pour l\'entraîner, on masque une part au hasard des codes d\'une vraie image (ici 4 sur 16) ; la <i>cross-entropy</i> note les seules cases masquées, comme BERT avec les mots. Le texte garde sa prédiction du token suivant, notée par la même loss. Retoucher une zone (<i>inpainting</i>) ne demande rien de plus : on la masque et on relance la boucle.',
      show: ['grid'], rows: { grid: cells((r, c) => (r >= 2 && c <= 1 ? '?' : FINAL[r][c])) }, cells: { grid: tint((r, c) => !(r >= 2 && c <= 1) && 'on') },
      metrics: { Passe: '–', 'Encore masquées': '4 sur 16', 'Dévoilées': '–' } },
  ],
}
}
