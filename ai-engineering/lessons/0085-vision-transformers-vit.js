// The scene of the lesson: a tiny image cut in patches, turned into tokens, and read by one attention step, as a ViT does.
// The pipeline (patches, projection, [CLS], position, attention, head on [CLS]) is the repo's lesson. The figures of the last step are
// its own: a 224 × 224 image with patches of 32, 16 and 8 gives 49, 196 and 784 patches; with [CLS], 50, 197 and 785 tokens, whose squares are recomputed here.
// Everything else is an invented example, small enough to redo by hand: the 4 × 4 grey image, the projection W (row 1 = the mean of the patch,
// row 2 = left column minus right column), the [CLS] vector [0.5, 0.5] and the five position vectors. The attention is the simplified one
// (the token itself is its query, key and value, no division by √d): scores 0.5, 2.5, 0, 0, 1; softmax 0.089, 0.657, 0.054, 0.054, 0.147; new [CLS] = [2.83, 0.83].
// The picture: the image, the flat patches, W and the tokens as numbers between brackets; the attention weights as bars; the cost as the curve n².
// Blue = what is being read, green = what has just been written, red = the position added.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const IMG = [[4, 4, 0, 2], [4, 4, 0, 2], [1, 1, 2, 0], [1, 1, 2, 0]]
const W = [[0.25, 0.25, 0.25, 0.25], [0.5, -0.5, 0.5, -0.5]]
const NAMES = ['CLS', 'p1', 'p2', 'p3', 'p4'], CLS = [0.5, 0.5], POS = [[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0]]
// patch n, read left to right then top to bottom
const FLAT = [0, 1, 2, 3].map((n) => [0, 1, 2, 3].map((k) => IMG[(n >> 1) * 2 + (k >> 1)][(n & 1) * 2 + (k & 1)]))
const TOK = FLAT.map((p) => W.map((row) => row.reduce((sum, w, k) => sum + w * p[k], 0)))
const SEQ = [CLS, ...TOK], X = SEQ.map((t, n) => [t[0] + POS[n][0], t[1] + POS[n][1]])
const SCORES = X.map((t) => X[0][0] * t[0] + X[0][1] * t[1]), total = SCORES.reduce((sum, s) => sum + Math.exp(s), 0), WEIGHTS = SCORES.map((s) => Math.exp(s) / total)
const OUT = [0, 1].map((d) => WEIGHTS.reduce((sum, w, n) => sum + w * X[n][d], 0))
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',').replace('-', '−')
const named = (rows, from = 0) => rows.map((row, n) => [NAMES[n + from], ...row])
const bars = WEIGHTS.flatMap((w, n) => [{ bar: [n + 1, w], color: n === 1 ? 'blue' : 'grey', label: `${Math.round(w * 100)} %` }, { text: [n + 1, -0.075], label: NAMES[n] }])
const cost = (n, label, at, anchor = 'start') => [{ dot: [n, n * n / 1000] }, { text: at, label, anchor }]
window.SCENE = {
  nodes: {
    img: { at: px(-110, 130), kind: 'matrix', rows: IMG, label: 'image 4 × 4' },
    w: { at: px(122, 100), kind: 'matrix', cw: 50, rows: W, label: 'projection W' },
    flat: { at: px(-110, 320), kind: 'matrix', rows: named(FLAT, 1), label: 'patches à plat' },
    tok: { at: px(122, 320), kind: 'matrix', cw: 44, rows: named(TOK, 1), label: 'tokens' },
    seq: { at: px(-125, 215), kind: 'matrix', cw: 44, rows: named(SEQ), label: '5 tokens' },
    pos: { at: px(20, 215), kind: 'matrix', cw: 44, rows: POS, label: '+ position' },
    x: { at: px(160, 215), kind: 'matrix', cw: 44, rows: named(X), label: 'entrée du bloc' },
    weights: { at: px(-95, 225), kind: 'chart', w: 5.2, h: 3.6, x: [0.4, 5.6], y: [0, 0.8], ticks: { y: [0.25, 0.5] }, label: 'poids donnés par CLS' },
    out: { at: px(160, 320), kind: 'matrix', cw: 44, rows: [['CLS', ...OUT.map(fr)]], label: 'nouveau CLS' },
    head: { at: px(-95, 338), kind: 'neuron', color: 'green', label: 'tête : la classe' },
    price: { at: px(10, 310), kind: 'chart', w: 9, h: 5.6, x: [0, 850], y: [0, 700], ticks: { x: [50, 197, 785], y: [39, 616] }, axes: { x: 'tokens n', y: 'paires n² (milliers)' }, label: 'image 224 × 224 : le prix de l\'attention',
      draw: [{ fn: (n) => n * n / 1000, color: 'grey' }] },
  },
  links: [['out', 'head', false, 'lu par']],
  metrics: ['Tokens', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Une image, seize pixels', text: 'Une convolution promène un petit kernel sur l\'image. Un <i>Vision Transformer</i> (ViT) fait autre chose : il découpe l\'image en morceaux, traite chaque morceau comme un mot, et donne la « phrase » à un <i>transformer</i>, le réseau des LLM. Exemple inventé pour tout calculer à la main : une image grise de 4 × 4 pixels.',
      show: ['img'], at: { img: px(10, 240) },
      metrics: { Tokens: '–', Calcul: '–', 'Résultat': '–' } },
    { name: 'Découper en patches', text: 'On coupe l\'image en carrés de 2 × 2 pixels, les <i>patches</i> : (4 / 2)² = <b>4 patches</b>, sans chevauchement. Chaque patch est mis à plat, lu de gauche à droite puis de haut en bas : le premier (en bleu) donne la ligne p1 = [4, 4, 4, 4], son voisin de droite p2 = [0, 2, 0, 2].',
      show: ['img', 'flat'], cells: { img: { '0,0': 'on', '0,1': 'on', '1,0': 'on', '1,1': 'on' }, flat: { '0,*': 'on' } },
      metrics: { Tokens: '4 patches', Calcul: '(4 / 2)² = 4', 'Résultat': '4 nombres par patch' } },
    { name: 'Projeter : un patch devient un token', text: 'Chaque patch à plat est multiplié par la même matrice apprise W (ici inventée) : un <i>dot product</i> (produits puis somme) par ligne de W. Pour p2 : 0,25 × (0 + 2 + 0 + 2) = <b>1</b>, puis −0,5 × 2 − 0,5 × 2 = <b>−2</b>. Le patch est devenu un <i>token</i> : le vecteur [1, −2]. C\'est une convolution dont le kernel et le stride valent la taille du patch : elle se pose une fois par patch.',
      show: ['img', 'flat', 'w', 'tok'], cells: { img: { '0,2': 'on', '0,3': 'on', '1,2': 'on', '1,3': 'on' }, flat: { '1,*': 'on' }, tok: { '1,*': 'ok' } },
      metrics: { Tokens: '4', Calcul: 'p2 × W', 'Résultat': '[1, −2]' } },
    { name: '[CLS] : un token en plus', text: 'On ajoute en tête un token qui ne vient d\'aucun patch : <b>[CLS]</b> (« classe »), un vecteur appris, ici [0,5 ; 0,5]. Il servira de carnet : c\'est lui qui ramassera le résumé de toute l\'image. La phrase compte maintenant 4 + 1 = <b>5 tokens</b>.',
      show: ['seq'], cells: { seq: { '0,*': 'ok' } },
      metrics: { Tokens: '4 + 1 = 5', Calcul: '–', 'Résultat': 'CLS = [0,5 ; 0,5]' } },
    { name: 'Ajouter la position', text: 'Un transformer reçoit ses tokens comme un sac en vrac : mélange les patches, il calcule la même chose. On additionne donc à chaque token un vecteur appris propre à sa place, le <i>positional embedding</i> (en rouge, inventé ici). Pour p1 : [4, 0] + [0, 1] = <b>[4, 1]</b>. Le patch et sa place voyagent ensemble.',
      show: ['seq', 'pos', 'x'], cells: { seq: { '1,*': 'on' }, pos: { '1,*': 'hot' }, x: { '1,*': 'ok' } },
      metrics: { Calcul: '[4, 0] + [0, 1]', 'Résultat': '[4, 1]' } },
    { name: 'Attention : CLS interroge tout le monde', text: 'Rappel : dans l\'<i>attention</i>, un token note chaque token par un dot product, puis <i>softmax</i> change ces scores en parts dont la somme fait 1. Version simplifiée, sans les matrices apprises du vrai bloc : CLS = [0,5 ; 0,5] donne à p1 le score 0,5 × 4 + 0,5 × 1 = <b>2,5</b> ; les cinq scores sont 0,5, 2,5, 0, 0 et 1. Softmax : <b>66 %</b> pour p1, le patch clair.',
      show: ['x', 'weights'], cells: { x: { '0,*': 'on' } }, chart: { weights: bars },
      metrics: { Calcul: 'score de p1 : 2,5', 'Résultat': 'p1 : 66 %' } },
    { name: 'La tête ne lit que CLS', text: 'Le nouveau CLS est le mélange des cinq tokens, pesé par ces parts : 0,09 × [0,5 ; 0,5] + 0,66 × [4, 1] + 0,05 × [2, −2] + 0,05 × [1, −1] + 0,15 × [0, 2] ≈ <b>[2,83 ; 0,83]</b> (parts non arrondies). Un seul vecteur a vu toute l\'image. Après plusieurs blocs, la <i>tête</i> (une couche dense) lit ce seul token et sort la classe.',
      show: ['x', 'weights', 'out', 'head'], cells: { x: { '0,*': 'on' }, out: { '0,*': 'ok' } }, chart: { weights: bars },
      metrics: { Calcul: 'somme pesée', 'Résultat': ['[2,83 ; 0,83]', 'good'] } },
    { name: 'La taille du patch fixe le prix', text: 'En vrai : image de 224 × 224, patches de 16 → (224 / 16)² = 196 patches, <b>197 tokens</b> avec CLS. Chaque token note tous les tokens : 197² = 38 809 paires par bloc. Des patches de 8 voient plus fin, mais donnent 785 tokens et <b>616 225 paires</b>, près de seize fois plus. Des patches de 32 : 50 tokens, 2 500 paires, et moins de détail.',
      show: ['price'], chart: { price: [{ seg: [[50, 12], [50, 130]], dash: true, color: 'grey' }, ...cost(50, 'patch 32 : 50 tokens', [30, 150]), ...cost(197, 'patch 16 : 197 tokens', [215, 55]), ...cost(785, 'patch 8 : 785 tokens', [765, 645], 'end')] },
      metrics: { Tokens: '197', Calcul: '197² = 38 809', 'Résultat': ['patch 8 : ≈ × 16', 'bad'] } },
  ],
}
}
