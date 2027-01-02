// The scene of the lesson: BLIP-2's Q-Former followed on one tiny image, from the patch tokens to what the LLM reads.
// From the repo's lesson: learnable queries that cross-attend to the frozen ViT's patch tokens (score, softmax, weighted mix), the linear
// projection to the LLM's size, the tokens put in front of the prompt, 256 patch tokens against 32 queries (8192 tokens for 32 images),
// 576 tokens per image for LLaVA's MLP, the exercise's video of 60 frames and its window of 128 000 tokens, the two training stages,
// and the sizes 1.1 billion (ViT, frozen), 6.7 billion (LLM, frozen), 188 million (Q-Former, trained).
// Every other figure is an invented example, recomputed with node:
//   4 patch tokens of 2 numbers: p1 [2, 0], p2 [0, 2], p3 [1, 1], p4 [−1, 1] ; 2 queries: q1 [1, 0], q2 [−1, 1]
//   (no W_q, W_k, W_v and no division by √d here, to keep the sums short; the lesson says so)
//   q1: scores 2, 0, 1, −1 → e^ 7.389, 1, 2.718, 0.368, sum 11.475 → parts 0.644, 0.087, 0.237, 0.032 → t1 = [1.49, 0.44]
//   q2: scores −2, 2, 0, 2 → sum 15.913 → parts 0.009, 0.464, 0.063, 0.464 → t2 = [−0.38, 1.46]
//   projection W = [[1, 0], [0, 1], [1, 1]]: img1 = [1.49, 0.44, 1.94], img2 = [−0.38, 1.46, 1.07]
//   256 × 32 = 8192, 32 × 32 = 1024 ; 60 × 576 = 34 560, 60 × 32 = 1920 ; 128 000 / 576 = 222, 128 000 / 32 = 4000
//   0.188 / (1.1 + 6.7 + 0.188) = 2.4 %
// The picture: tokens, queries, scores and weights as numbers between brackets, the softmax as bars, each token as an arrow on a plot,
// the LLM as a server, the budgets as bars.
// Blue = what comes from the image (patches), green = what the Q-Former has just computed or what is trained, grey = frozen, red = too costly.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const P = [[2, 0], [0, 2], [1, 1], [-1, 1]], Q = [[1, 0], [-1, 1]], W = [[1, 0], [0, 1], [1, 1]]
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0), r2 = (x) => Math.round(x * 100) / 100
const SCORES = Q.map((q) => P.map((p) => dot(q, p)))
const PARTS = SCORES.map((row) => { const e = row.map(Math.exp), z = e.reduce((a, b) => a + b); return e.map((x) => x / z) })
const OUT = PARTS.map((w) => [0, 1].map((j) => w.reduce((sum, wi, i) => sum + wi * P[i][j], 0)))
const IMG = OUT.map((t) => W.map((row) => dot(row, t)))
const tagged = (rows, tag) => rows.map((row, n) => [`${tag}${n + 1}`, ...row.map(r2)])
const WORDS = [['combien', 1, 0, 2], ['de', 0, 1, 0], ['voitures', 2, 2, 1]]
const fr = (x) => x.toFixed(2).replace('.', ',')
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the four patches as arrows; parts: the weights written next to them, or none
const SPOTS = [[2.05, -0.2, 'end'], [0.12, 2.2, 'start'], [1.1, 1.14, 'start'], [-1.05, 1.2, 'middle']]
const patches = (parts) => P.flatMap((p, i) => [{ arrow: [[0, 0], p], color: 'blue' }, say(SPOTS[i][0], SPOTS[i][1], `p${i + 1}` + (parts ? ` × ${fr(parts[i])}` : ''), 'blue', SPOTS[i][2])])
const T1 = [{ arrow: [[0, 0], OUT[0]], color: 'green' }, say(1.6, 0.58, 't1', 'green', 'start')]
const T2 = [{ arrow: [[0, 0], OUT[1]], color: 'green' }, say(-0.5, 1.66, 't2', 'green', 'end')]
const bars = (list) => list.flatMap(([value, label, color, under], i) => [{ bar: [i + 1, value], width: 0.5, color, label }, say(i + 1, under[1], under[0])])
window.SCENE = {
  nodes: {
    vt: { at: px(-85, 130), kind: 'matrix', cw: 40, rows: tagged(P, 'p'), label: 'tokens du ViT' },
    llm: { at: px(105, 150), kind: 'server', color: 'grey', label: 'LLM gelé' },
    q: { at: px(85, 100), kind: 'matrix', cw: 40, rows: tagged(Q, 'q'), label: 'queries' },
    sc: { at: px(0, 270), kind: 'matrix', cw: 40, rows: [['', 'p1', 'p2', 'p3', 'p4'], ['q1', ...SCORES[0]], ['q2', ...SCORES[1]]], label: 'scores' },
    wbar: { at: px(0, 340), kind: 'chart', w: 7, h: 3.6, x: [0.4, 4.6], y: [0, 1], ticks: { y: [0.25, 0.5] }, axes: { y: 'part de q1' } },
    vec: { at: px(0, 340), kind: 'chart', w: 7.2, h: 4.8, x: [-1.6, 2.6], y: [-0.4, 2.4], ticks: { y: [1, 2] } },
    out: { at: px(-75, 90), kind: 'matrix', cw: 50, rows: tagged(OUT, 't'), label: 'sortie du Q-Former' },
    w: { at: px(105, 100), kind: 'matrix', cw: 40, rows: W, label: 'W' },
    seq: { at: px(0, 300), kind: 'matrix', cw: 62, rows: [...tagged(IMG, 'img'), ...WORDS], label: 'ce que lit le LLM' },
    cost: { at: px(0, 340), kind: 'chart', w: 7, h: 4.6, x: [0.4, 3.6], y: [0, 680], ticks: { y: [200, 400, 600] }, axes: { y: 'tokens par image' } },
    params: { at: px(0, 340), kind: 'chart', w: 7, h: 4.6, x: [0.4, 3.6], y: [0, 8], ticks: { y: [2, 4, 6] }, axes: { y: 'milliards de paramètres' } },
  },
  links: [['vt', 'llm', false, 'MLP']],
  metrics: ['Tokens image', 'Calcul', 'Résultat'],
  legend: { 'patch de l\'image': '#1d5fbf', 'calculé, entraîné': '#2e7d32' },
  steps: [
    { name: 'Un token par patch, c\'est cher', text: 'Rappel : le ViT coupe l\'image en <i>patches</i> (des carrés) et rend un <i>token</i> par patch, une liste de nombres. Le pont déjà vu, un MLP, garde <b>un token par patch</b> pour le LLM. Exemple inventé : 4 patches, donc 4 tokens. En vrai, le dépôt compte 256 tokens par image : 32 images en prennent 256 × 32 = <b>8192</b> dans la fenêtre du LLM, avant le premier mot.',
      show: ['vt', 'llm'], cells: { vt: { '*,1': 'on', '*,2': 'on' } }, badge: { llm: '4 tokens image' },
      metrics: { 'Tokens image': ['4 (un par patch)', 'bad'], Calcul: '256 × 32 images', 'Résultat': '8192 tokens' } },
    { name: 'Des queries apprises', text: 'L\'idée de BLIP-2 : ajouter un petit transformer, le <i>Q-Former</i>, avec des vecteurs à lui, les <i>queries</i> (« questions »). Ce sont des paramètres : appris à l\'entraînement, puis <b>les mêmes pour toutes les images</b>. Ici 2 queries pour 4 patches. Chaque query va poser sa question aux patches et rapporter un seul token : il en sortira 2, quel que soit le nombre de patches.',
      show: ['vt', 'q'], cells: { vt: { '*,1': 'on', '*,2': 'on' } }, badge: { q: 'apprises, fixes', vt: 'change à chaque image' },
      metrics: { 'Tokens image': '4 → 2', Calcul: '–', 'Résultat': '–' } },
    { name: 'Le score : un dot product', text: 'C\'est la <i>cross-attention</i> : la même attention que dans un transformer, sauf que celui qui regarde (la query) et ce qui est regardé (les patches) viennent de deux endroits. Le score d\'une paire est leur <i>dot product</i> (produits puis somme). q1 = [1, 0] face à p1 = [2, 0] : 1 × 2 + 0 × 0 = <b>2</b>. Face à p4 = [−1, 1] : <b>−1</b>. Ligne q1 : 2, 0, 1, −1. (Le vrai calcul passe d\'abord chaque vecteur dans une matrice apprise et divise le score par une constante ; on s\'en passe ici.)',
      show: ['vt', 'q', 'sc'], cells: { vt: { '*,1': 'on', '*,2': 'on' }, sc: { '1,1': 'ok', '1,2': 'ok', '1,3': 'ok', '1,4': 'ok' } },
      metrics: { Calcul: '1 × 2 + 0 × 0', 'Résultat': '2' } },
    { name: 'Softmax : les scores deviennent des parts', text: 'Le <i>softmax</i> change les 4 scores en 4 parts qui font 1 au total. On prend e (le nombre 2,718) à la puissance de chaque score : 7,39 ; 1 ; 2,72 ; 0,37. Somme : 11,48. Chaque part est sa valeur divisée par la somme : 7,39 / 11,48 = <b>0,64</b> pour p1, puis 0,09, 0,24 et 0,03. q1 écoute surtout p1.',
      show: ['sc', 'wbar'], at: { sc: px(0, 110) }, cells: { sc: { '1,1': 'ok', '1,2': 'ok', '1,3': 'ok', '1,4': 'ok' } },
      chart: { wbar: bars(PARTS[0].map((v, i) => [v, fr(v), i === 0 ? 'green' : 'blue', [`p${i + 1}`, -0.07]])) },
      metrics: { Calcul: '7,39 / 11,48', 'Résultat': 'p1 : 0,64' } },
    { name: 'Le token de sortie : un mélange', text: 'Le token que rapporte q1 est la somme des patches, chacun multiplié par sa part. Premier nombre : 0,64 × 2 + 0,09 × 0 + 0,24 × 1 + 0,03 × (−1) = <b>1,49</b>. Second : 0,09 × 2 + 0,24 × 1 + 0,03 × 1 = <b>0,44</b>. Sur le dessin, chaque token est une flèche : t1 = [1,49 ; 0,44] tombe entre les patches, tout près de p1, celui qu\'elle a le plus écouté.',
      show: ['vec'], chart: { vec: [...patches(PARTS[0]), ...T1] },
      metrics: { 'Tokens image': '4 → 1', Calcul: 'part × patch', 'Résultat': '[1,49 ; 0,44]' } },
    { name: 'Deux queries, deux tokens', text: 'q2 = [−1, 1] pose une autre question. Ses scores : −2, 2, 0, 2. Ses parts : 0,01 ; 0,46 ; 0,06 ; 0,46. Elle écoute p2 et p4 et rapporte t2 = <b>[−0,38 ; 1,46]</b>, à mi-chemin entre eux. L\'image tenait en 4 tokens, elle tient maintenant en <b>2</b>. Une image de 400 patches en donnerait 2 aussi : c\'est le nombre de queries qui fixe la sortie.',
      show: ['vec'], chart: { vec: [...patches(null), ...T1, ...T2] },
      metrics: { 'Tokens image': ['4 → 2', 'good'], Calcul: 'part × patch', 'Résultat': '[−0,38 ; 1,46]' } },
    { name: 'Vers le LLM : projeter, poser devant', text: 'Le LLM lit des vecteurs de 3 nombres ici, pas 2. Une seule couche linéaire, W, met t1 et t2 à sa taille : un dot product par ligne de W. Pour t1 : 1,49, puis 0,44, puis 1,49 + 0,44 = 1,94 (1,936 sans arrondir), soit <b>[1,49 ; 0,44 ; 1,94]</b>. Ces 2 tokens sont posés devant les mots de la question. Le LLM lit 2 + 3 = 5 vecteurs, au lieu de 4 + 3 = 7 avec un token par patch.',
      show: ['out', 'w', 'seq'], cells: { out: { '*,1': 'ok', '*,2': 'ok' }, seq: { '0,*': 'ok', '1,*': 'ok' } },
      metrics: { 'Tokens image': '2', Calcul: '2 image + 3 mots', 'Résultat': '5 vecteurs lus' } },
    { name: 'Le budget, avec les chiffres du dépôt', text: 'BLIP-2 a 32 queries : 256 patches entrent, <b>32 tokens</b> sortent, 8 fois moins. Un pont MLP comme celui de LLaVA garde tout : 576 tokens pour une image de 24 × 24 patches. Sur une vidéo de 60 images : 60 × 576 = 34 560 tokens contre 60 × 32 = <b>1920</b>. Le prix : 32 tokens résument, ils ne gardent pas chaque détail. Le MLP, lui, laisse le LLM regarder chaque patch.',
      show: ['cost'], chart: { cost: bars([[576, '576', 'red', ['MLP', -50]], [256, '256', 'blue', ['patches ViT', -50]], [32, '32', 'green', ['Q-Former', -50]]]) },
      metrics: { 'Tokens image': '32 par image', Calcul: '60 × 32', 'Résultat': ['1920 tokens', 'good'] } },
    { name: 'Qui apprend : le pont seul', text: 'Le ViT et le LLM sont <i>gelés</i> : leurs poids ne bougent pas. Seul le Q-Former apprend : 188 millions de paramètres sur 1,1 + 6,7 + 0,188 = 7,99 milliards, soit <b>2,4 %</b>. En deux étapes. D\'abord sans LLM : ses tokens doivent reconnaître la légende qui va avec l\'image et permettre de l\'écrire. Ensuite on branche le LLM gelé, et le pont apprend à lui parler.',
      show: ['params'], chart: { params: bars([[1.1, '1,1', 'grey', ['ViT gelé', -0.6]], [0.188, '0,188', 'green', ['Q-Former', -0.6]], [6.7, '6,7', 'grey', ['LLM gelé', -0.6]]]) },
      metrics: { 'Tokens image': '–', Calcul: '0,188 / 7,99', 'Résultat': ['2,4 % entraînés', 'good'] } },
  ],
}
}
