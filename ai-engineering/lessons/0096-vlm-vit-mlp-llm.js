// The scene of the lesson: a vision-language model followed on one image and one question, piece by piece: ViT, projector (MLP), LLM.
// From the repo's lesson: the ViT-MLP-LLM pattern, the projector (2 to 4 dense layers with GELU) that maps (N, d_vit) to (N, d_llm), the
// <image> placeholders replaced by the projected tokens (their count must equal the number of patches, or its code raises an error), the
// alignment stage (ViT and LLM frozen, projector trained), the sizes of its Projector (768 → 4096 → 4096), the 8 billion parameters of
// Qwen3-VL-8B, and CMER with its two thresholds (confidence above 0.8, image-text similarity under 0.25).
// Every other figure is an invented example, recomputed with node:
//   image 4 × 4, 4 patches, ViT tokens of 2 numbers: p1 [2, 1], p2 [0, 2], p3 [1, 1], p4 [3, −1] ; words of 3 numbers
//   projector without bias and with ReLU in place of GELU: W1 = [[1, −1], [−1, 2]], W2 = [[1, 0], [0, 2], [−1, 1]]
//     p2: W1 · p2 = [−2, 4] → ReLU [0, 4] → W2 · = [0, 8, 4] ; the four: [1, 0, −1], [0, 8, 4], [0, 2, 1], [4, 0, −4]
//   parameters: 768 × 4096 + 4096 = 3 149 824 ; 4096 × 4096 + 4096 = 16 781 312 ; total 19 931 136 ; / 8 billion = 0.25 %
//   CMER: 8 answers (similarity, confidence), 2 of them above 0.8 and under 0.25 → 2 / 8 = 25 %
// The picture: the image, the tokens and the weights as numbers between brackets, the words as tokens, the parameters as bars,
// the answers of the last step as points on a plot.
// Blue = what comes from the image, yellow = text, green = what has just been computed or is trained, red = what does not fit or is not grounded.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const IMG = [[1, 1, 0, 2], [1, 1, 0, 2], [3, 0, 5, 5], [0, 3, 5, 5]]
const VT = [[2, 1], [0, 2], [1, 1], [3, -1]], W1 = [[1, -1], [-1, 2]], W2 = [[1, 0], [0, 2], [-1, 1]]
const mul = (W, v) => W.map((row) => row.reduce((sum, w, i) => sum + w * v[i], 0)), relu = (v) => v.map((x) => Math.max(0, x))
const PT = VT.map((p) => mul(W2, relu(mul(W1, p))))
const WORDS = [['combien', 1, 0, 2], ['de', 0, 1, 0], ['voitures', 2, 2, 1]]
const named = (rows, name) => rows.map((row, n) => [`${name}${n + 1}`, ...row])
const PLACES = [...VT.map(() => ['<image>', '·', '·', '·']), ...WORDS], MERGED = [...named(PT, 'img'), ...WORDS]
const ANSWERS = [[0.35, 0.95], [0.3, 0.9], [0.32, 0.6], [0.28, 0.85], [0.1, 0.92], [0.15, 0.88], [0.05, 0.55], [0.4, 0.7]]
const cmer = [
  { area: [[0, 0.8], [0.25, 0.8], [0.25, 1.1], [0, 1.1]], color: 'red' },
  { seg: [[0.25, 0.4], [0.25, 1.1]], dash: true, color: 'grey' }, { seg: [[0, 0.8], [0.5, 0.8]], dash: true, color: 'grey' },
  ...ANSWERS.map(([sim, conf]) => ({ dot: [sim, conf], r: 6, color: conf <= 0.8 ? 'grey' : sim < 0.25 ? 'red' : 'green' })),
  { text: [0.125, 1], label: 'sûr, mais à côté', color: 'red' }, { text: [0.375, 1], label: 'sûr et fondé', color: 'green' }, { text: [0.125, 0.68], label: 'peu sûr', color: 'grey' }]
window.SCENE = {
  nodes: {
    img: { at: px(-110, 100), kind: 'matrix', cw: 36, rows: IMG, label: 'image 4 × 4' },
    q: { at: px(85, 70), kind: 'token', text: 'combien de voitures ?', color: 'yellow' },
    ans: { at: px(0, 230), kind: 'token', text: 'deux', color: 'green' },
    vt: { at: px(110, 100), kind: 'matrix', cw: 40, rows: named(VT, 'p'), label: 'tokens du ViT' },
    te: { at: px(0, 260), kind: 'matrix', cw: 58, rows: WORDS, label: 'mots, vus par le LLM' },
    pin: { at: px(-85, 20), kind: 'matrix', cw: 44, rows: [['p2', ...VT[1]]] },
    w1: { at: px(110, 90), kind: 'matrix', cw: 44, rows: W1, label: 'W1' },
    hid: { at: px(-85, 150), kind: 'matrix', cw: 60, rows: [['avant', ...mul(W1, VT[1])], ['ReLU', ...relu(mul(W1, VT[1]))]] },
    w2: { at: px(110, 250), kind: 'matrix', cw: 44, rows: W2, label: 'W2' },
    pout: { at: px(-85, 280), kind: 'matrix', cw: 44, rows: [['img2', ...PT[1]]], label: 'token pour le LLM' },
    pt: { at: px(-60, 70), kind: 'matrix', cw: 70, rows: named(PT, 'img'), label: 'tokens image projetés' },
    seq: { at: px(-60, 330), kind: 'matrix', cw: 70, rows: PLACES, label: 'ce que lit le LLM' },
    ans2: { at: px(190, 240), kind: 'token', text: 'deux', color: 'green' },
    tv: { at: px(-100, 40), kind: 'token', text: 'ViT', color: 'grey' },
    tm: { at: px(0, 40), kind: 'token', text: 'MLP', color: 'green' },
    tl: { at: px(100, 40), kind: 'token', text: 'LLM', color: 'grey' },
    params: { at: px(0, 330), kind: 'chart', w: 6.9, h: 4.4, x: [0.4, 2.6], y: [0, 11], ticks: { y: [4, 8] }, axes: { y: 'milliards de paramètres' }, draw: [] },
    risk: { at: px(0, 330), kind: 'chart', w: 6.9, h: 6, x: [0, 0.5], y: [0.4, 1.1], ticks: { x: [0.25, 0.5], y: [0.6, 0.8, 1] }, axes: { x: 'ressemblance', y: 'confiance' }, draw: [] },
  },
  links: [['img', 'ans'], ['q', 'ans', false, 'VLM'], ['img', 'vt', false, 'ViT'], ['pin', 'hid', false, 'W1'], ['hid', 'pout', false, 'W2'], ['seq', 'ans2', false, 'LLM'], ['tv', 'tm'], ['tm', 'tl']],
  metrics: ['Tokens', 'Nombres par token', 'Résultat'],
  steps: [
    { name: 'Répondre à une question sur une image', text: 'CLIP range images et phrases dans un même espace et note leur ressemblance. Mais il n\'écrit rien : à « combien de voitures ? », il ne peut pas répondre « deux ». Un <i>Vision-Language Model</i> (VLM) le peut : il reçoit une image et une question, et il écrit la réponse. Presque tous sont bâtis de trois pièces à la suite : un ViT, un MLP, un LLM.',
      show: ['img', 'q', 'ans'],
      metrics: { Tokens: '–', 'Nombres par token': '–', 'Résultat': '« deux »' } },
    { name: 'Le ViT : l\'image devient des tokens', text: 'Rappel : un <i>Vision Transformer</i> (ViT) coupe l\'image en carrés, les <i>patches</i>, et rend pour chacun un <i>token</i> : un vecteur, c\'est-à-dire une liste de nombres qui résume ce carré. Exemple inventé : une image 4 × 4, 4 patches, 2 nombres par token. Le patch en haut à droite donne p2 = [0, 2]. En vrai : des centaines de patches et 768 nombres par token dans le code du dépôt.',
      show: ['img', 'vt'], cells: { img: { '0,2': 'on', '0,3': 'on', '1,2': 'on', '1,3': 'on' }, vt: { '1,*': 'on' } },
      metrics: { Tokens: '4 patches', 'Nombres par token': '2', 'Résultat': '–' } },
    { name: 'Deux espaces qui ne se parlent pas', text: 'Un LLM ne lit pas des mots mais leurs vecteurs, les <i>embeddings</i> : ici 3 nombres par mot, dans un espace qu\'il a appris seul, sur du texte. Les tokens du ViT ont 2 nombres, dans un autre espace. On ne peut pas les glisser dans la phrase : ni la taille ni le sens des nombres ne correspondent. Il faut un traducteur entre les deux.',
      show: ['img', 'vt', 'te'], cells: { vt: { '*,1': 'hot', '*,2': 'hot' } }, badge: { vt: '2 nombres', te: '3 nombres' },
      metrics: { Tokens: '4 image, 3 texte', 'Nombres par token': ['2 contre 3', 'bad'] } },
    { name: 'Le projector : un petit MLP', text: 'Ce traducteur est le <i>projector</i> : un MLP (des couches denses à la suite), 2 à 4 couches. Ici deux, sans biais. Première couche, un <i>dot product</i> (produits puis somme) par ligne de W1 : 1 × 0 − 1 × 2 = −2, puis −1 × 0 + 2 × 2 = 4 (ligne « avant »). ReLU remplace le négatif par 0 : [0, 4]. Seconde couche, W2 : 0, puis 2 × 4 = 8, puis 1 × 4 = 4. Le token vaut <b>[0, 8, 4]</b> : 3 nombres, comme un mot. (Les vrais projectors utilisent GELU, une ReLU adoucie.)',
      show: ['pin', 'w1', 'hid', 'w2', 'pout'], cells: { pin: { '0,*': 'on' }, hid: { '0,1': 'hot' }, pout: { '0,*': 'ok' } },
      metrics: { Tokens: 'p2', 'Nombres par token': ['2 → 3', 'good'], 'Résultat': '[0, 8, 4]' } },
    { name: 'Réserver des places dans la phrase', text: 'Le même projector passe sur les 4 tokens : 4 vecteurs de 3 nombres. Côté texte, le prompt contient une place spéciale, &lt;image&gt;, répétée <b>autant de fois qu\'il y a de tokens image</b> : 4 ici. Viennent ensuite les mots de la question, déjà changés en vecteurs. Si le compte de places ne tombe pas juste, le code de fusion s\'arrête sur une erreur.',
      show: ['pt', 'seq'], cells: { pt: { '*,1': 'ok', '*,2': 'ok', '*,3': 'ok' }, seq: { '0,*': 'on', '1,*': 'on', '2,*': 'on', '3,*': 'on' } },
      metrics: { Tokens: '4 places + 3 mots', 'Nombres par token': '3', 'Résultat': '–' } },
    { name: 'Le LLM lit tout, et écrit', text: 'Chaque place &lt;image&gt; est remplacée par un token image projeté. Le LLM reçoit une seule suite de 4 + 3 = <b>7 vecteurs</b> de même taille : pour lui, un token image est un token comme un autre. Son attention peut relier le mot « voitures » aux patches qui en montrent, et il écrit la réponse mot après mot : « deux ».',
      show: ['seq', 'ans2'], rows: { seq: MERGED }, cells: { seq: { '0,*': 'on', '1,*': 'on', '2,*': 'on', '3,*': 'on' } },
      metrics: { Tokens: '4 + 3 = 7', 'Résultat': ['« deux »', 'good'] } },
    { name: 'Qui apprend ? D\'abord le projector', text: 'Le ViT et le LLM arrivent déjà entraînés. Première étape, l\'<i>alignement</i> : on les gèle (leurs poids ne bougent plus) et seul le projector apprend, sur des paires image-légende. Avec les tailles du code du dépôt (768 → 4096 → 4096) : 768 × 4096 + 4096 + 4096 × 4096 + 4096 = 19 931 136, environ <b>20 millions</b> de paramètres. Face à un VLM de 8 milliards, c\'est 0,25 % : sa barre se voit à peine.',
      show: ['tv', 'tm', 'tl', 'params'], badge: { tv: 'gelé', tm: 'entraîné', tl: 'gelé' },
      chart: { params: [{ bar: [1, 0.02], width: 0.5, color: 'green', label: '0,02' }, { bar: [2, 8], width: 0.5, color: 'grey', label: '8' }, { text: [1, -0.95], label: 'projector' }, { text: [2, -0.95], label: 'VLM entier' }] },
      metrics: { Tokens: '–', 'Nombres par token': '768 → 4096', 'Résultat': '20 millions sur 8 milliards' } },
    { name: 'CMER : surveiller les inventions', text: 'Un VLM peut décrire avec aplomb ce qui n\'est pas dans l\'image : il <i>hallucine</i>. Pour le voir, on mesure deux choses par réponse : sa confiance (la probabilité moyenne qu\'il donne à ses mots) et la ressemblance entre l\'image et son texte, le cosine d\'un modèle de type CLIP. Le <i>Cross-Modal Error Rate</i> (CMER) est la part des réponses très sûres (plus de 0,8) mais peu ressemblantes (moins de 0,25). Ici 2 points sur 8 sont dans la zone rouge : CMER = <b>25 %</b>. Ces réponses partent en relecture humaine.',
      show: ['risk'], chart: { risk: cmer },
      metrics: { Tokens: '8 réponses', 'Nombres par token': '–', 'Résultat': ['CMER 2 / 8 = 25 %', 'bad'] } },
  ],
}
}
