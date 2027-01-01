// The scene of the lesson: a ViT taken apart to see (1) how a patch keeps its row and its column, (2) where its weights are.
// From the repo's lesson and its code/main.py: the toy image 24 × 24 × 3 cut in patches of 6 (16 patches of 108 numbers), tokens of 48 numbers,
// 17 tokens with [CLS], the raster order, the 2D sinusoidal position (half of the vector codes the row, half the column, pairs sin/cos),
// and the parameter count: per block 4·d² (attention) + 2·d·4d (MLP) + 4·d (two norms), positions (patches + 1)·d, [CLS] d, final norm 2·d,
// head d × classes, projection P·P·3·d. It counts no bias. ViT-Base/16: d = 768, 12 blocks, 196 patches, 1000 classes, « ~86M » ; ResNet-50 « ~25M ».
// Invented here: the depth of the toy ViT (2 blocks) and its 10 classes; the position vector reduced to 4 numbers [sin l, cos l, sin c, cos c],
// which is what the repo's pos_2d gives for d_model = 4 (one pair per axis, angle = the row or the column number, in radians).
// Computed here: sin and cos of 0, 1, 2, 3 (0 / 1, 0,84 / 0,54, 0,91 / −0,42, 0,14 / −0,99); 108 × 48 = 5 184; 17 × 48 = 816;
// a block 9 216 + 18 432 + 192 = 27 840; the toy total 62 304 (blocks 89 %); ViT-Base 86 482 944 (blocks 84 971 520 = 98 %, projection 589 824 = 0,7 %).
// The picture: the image as the grid of its patches, the sequence as the same patches in two rows, the position code as the two waves it is read on,
// the position vectors as a matrix, the weights as a bill that fills and as bars.
// Blue = what comes from the row, red = what comes from the column, green = the blocks (the part that is the same transformer as for text), grey = the rest.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')
const r2 = (v) => Math.round(v * 100) / 100
const GRID = [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `p${4 * r + c + 1}`))
const SEQ = [0, 1].map((r) => Array.from({ length: 8 }, (_, c) => `p${8 * r + c + 1}`))
// the repo's pos_2d for d_model = 4: [sin row, cos row, sin column, cos column]
const pos = (r, c) => [Math.sin(r), Math.cos(r), Math.sin(c), Math.cos(c)].map(r2)
const POS = [['', 'sin l', 'cos l', 'sin c', 'cos c'], ['p3', ...pos(0, 2)], ['p7', ...pos(1, 2)], ['p8', ...pos(1, 3)]]
const waves = [{ fn: Math.sin }, { fn: Math.cos, dash: true }, { text: [3.05, 0.5], label: 'sinus' }, { text: [2.95, -0.72], label: 'cosinus' }]
const at = (n, color) => [{ seg: [[n, -1.15], [n, 1.15]], color: 'grey' }, { text: [n, -1.42], label: `numéro ${n}`, color }, { dot: [n, Math.sin(n)], color, label: String(r2(Math.sin(n))).replace('.', ',') }, { dot: [n, Math.cos(n)], color, label: String(r2(Math.cos(n))).replace('.', ',').replace('-', '−') }]
// the count, as the repo's param_count_vit does it
const count = (d, blocks, patches, classes, flat) => {
  const attention = 4 * d * d, mlp = 2 * d * 4 * d, norms = 4 * d, block = attention + mlp + norms
  const parts = { projection: flat * d, positions: (patches + 1) * d + d, blocks: blocks * block, head: 2 * d + d * classes }
  return { attention, mlp, norms, block, ...parts, total: parts.projection + parts.positions + parts.blocks + parts.head }
}
const TOY = count(48, 2, 16, 10, 108), BASE = count(768, 12, 196, 1000, 768)
const BILL = [['pièce', 'calcul', 'poids'], ['projection', '108 × 48', fr(TOY.projection)], ['[CLS]', '48', '48'], ['positions', '17 × 48', '816']]
const share = (v, total) => `${Math.round(v / total * 100)} %`
const bars = (list, unit) => list.flatMap(([name, value, color, label], n) => [{ bar: [n + 1, value / unit], color, label }, { text: [n + 1, -0.09 * list.reduce((m, l) => Math.max(m, l[1]), 0) / unit], label: name }])
const M = (v) => `${String(Math.round(v / 1e4) / 100).replace('.', ',')} M`
window.SCENE = {
  nodes: {
    grid: { at: px(10, 150), kind: 'matrix', cw: 46, rows: GRID, label: 'image 24 × 24 : 16 patches' },
    seq: { at: px(10, 300), kind: 'matrix', cw: 38, rows: SEQ, label: 'la séquence, repliée en deux' },
    waves: { at: px(10, 310), kind: 'chart', w: 7.2, h: 4.4, x: [0, 3.5], y: [-1.2, 1.2], ticks: { y: [-1, 1] }, label: 'le code d\'un numéro de ligne ou de colonne', draw: waves },
    pos: { at: px(10, 340), kind: 'matrix', cw: 56, rows: POS, label: 'position = [ligne | colonne]' },
    bill: { at: px(10, 270), kind: 'matrix', cw: 104, rows: BILL, label: 'l\'entrée du petit ViT' },
    block: { at: px(10, 320), kind: 'chart', w: 6.6, h: 4.6, x: [0.4, 3.6], y: [0, 21000], label: 'un bloc, d = 48 : 27 840 poids' },
    toy: { at: px(10, 320), kind: 'chart', w: 7.2, h: 4.6, x: [0.4, 4.6], y: [0, 64000], label: 'petit ViT : 62 304 poids' },
    base: { at: px(10, 320), kind: 'chart', w: 7.2, h: 4.6, x: [0.4, 4.6], y: [0, 98], ticks: { y: [86.5] }, axes: { y: 'millions' }, label: 'ViT-Base/16 : 86,5 millions de poids' },
  },
  metrics: ['Tokens', 'Calcul', 'Résultat'],
  legend: { 'vient de la ligne': '#1d5fbf', 'vient de la colonne': '#c4242a', 'les blocs': '#2e7d32' },
  steps: [
    { name: 'Une image couleur, seize patches', text: 'Rappel : un <i>Vision Transformer</i> (ViT) découpe l\'image en carrés, les <i>patches</i>, et fait de chacun un <i>token</i>, un vecteur de nombres, comme pour un mot. Exemple du dépôt : une image de 24 × 24 pixels en couleur (3 nombres par pixel : rouge, vert, bleu), des patches de 6. Cela fait (24 / 6)² = <b>16 patches</b>, et chaque patch mis à plat compte 6 × 6 × 3 = <b>108 nombres</b>.',
      show: ['grid'], at: { grid: px(10, 250) },
      metrics: { Tokens: '16 patches', Calcul: '6 × 6 × 3', 'Résultat': '108 par patch' } },
    { name: 'La grille devient une file', text: 'Le transformer ne lit pas une grille mais une file. Les patches y sont rangés comme on lit un texte : de gauche à droite, puis la ligne suivante. Le patch de la ligne l et de la colonne c (comptées depuis 0) porte le numéro 4 × l + c + 1. Problème : p1 et p5 se touchent dans l\'image (même colonne, en rouge) mais sont à 4 places l\'un de l\'autre dans la file ; p4 et p5 se suivent dans la file et sont aux deux bouts de l\'image.',
      show: ['grid', 'seq'], cells: { grid: { '0,0': 'hot', '1,0': 'hot' }, seq: { '0,0': 'hot', '0,4': 'hot' } },
      metrics: { Tokens: '16', Calcul: 'p5 : 4 × 1 + 0 + 1', 'Résultat': 'p1 et p5 : 4 places' } },
    { name: 'Coder un numéro par deux vagues', text: 'Pour rendre sa place à chaque patch, le code du dépôt n\'apprend rien : il calcule. Un numéro (de ligne ou de colonne) est lu comme un angle, en radians, sur deux vagues : le sinus et le cosinus. Le numéro 1 donne sin 1 = <b>0,84</b> et cos 1 = <b>0,54</b> ; le numéro 2 donne 0,91 et −0,42. Deux numéros différents donnent deux couples différents : le couple dit le numéro.',
      show: ['waves'], chart: { waves: [...at(1, 'blue'), ...at(2, 'red')] },
      metrics: { Tokens: '–', Calcul: 'sin 1 et cos 1', 'Résultat': '[0,84 ; 0,54]' } },
    { name: 'Moitié ligne, moitié colonne', text: 'Le vecteur de position d\'un patch colle deux codes bout à bout : celui de sa ligne (en bleu), puis celui de sa colonne (en rouge). p7 est ligne 1, colonne 2 : [0,84 ; 0,54 | 0,91 ; −0,42]. p8, son voisin de droite, a la <b>même moitié bleue</b> ; p3, juste au-dessus, la <b>même moitié rouge</b>. Ce vecteur s\'additionne au token du patch. Ici 4 nombres ; dans le dépôt 48, la moitié par axe, avec des vagues de plus en plus lentes.',
      show: ['grid', 'pos'], cells: { grid: { '1,2': 'on', '1,3': 'on', '0,2': 'hot' }, pos: { '2,1': 'on', '2,2': 'on', '3,1': 'on', '3,2': 'on', '1,3': 'hot', '1,4': 'hot', '2,3': 'hot', '2,4': 'hot' } },
      metrics: { Tokens: '–', Calcul: 'p7 : l = 1, c = 2', 'Résultat': '2 + 2 nombres' } },
    { name: 'Compter les poids : l\'entrée', text: 'Passons à la deuxième question : où sont les poids d\'un ViT ? On les compte comme le code du dépôt, sans les biais. La projection change chaque patch de 108 nombres en token de 48 nombres : une matrice de 108 × 48 = <b>5 184 poids</b>. Le token [CLS], ajouté en tête pour résumer l\'image : 48 (rangé avec les positions dans la suite). Si les positions sont apprises, comme dans le ViT d\'origine : une par token, 17 × 48 = 816. Calculées par les vagues, elles coûtent 0.',
      show: ['bill'], cells: { bill: { '0,*': 'on' } },
      metrics: { Tokens: '16 + 1 = 17', Calcul: '108 × 48', 'Résultat': '5 184 poids' } },
    { name: 'Un bloc : le même que pour du texte', text: 'Ensuite viennent les blocs, copiés tels quels des transformers de texte. L\'attention tient en 4 matrices carrées de 48 × 48 (trois pour comparer et mélanger les tokens, une de sortie) : 4 × 48² = <b>9 216</b>. Le MLP, petit réseau dense, élargit à 4 × 48 = 192 puis revient : 2 × 48 × 192 = <b>18 432</b>, le double. Deux normalisations : 4 × 48 = 192. Un bloc : 27 840 poids, et aucun ne sait ce qu\'est un pixel.',
      show: ['block'], chart: { block: bars([['attention', TOY.attention, 'green', '9 216'], ['MLP', TOY.mlp, 'green', '18 432'], ['normes', TOY.norms, 'green', '192']], 1) },
      metrics: { Tokens: '17', Calcul: '9 216 + 18 432 + 192', 'Résultat': '27 840 par bloc' } },
    { name: 'Le total du petit ViT', text: 'Exemple inventé : 2 blocs et 10 classes. Les blocs : 2 × 27 840 = <b>55 680</b>. La fin : une normalisation (96) et la tête, qui lit un token de 48 nombres et note 10 classes (480). Total : 5 184 + 864 + 55 680 + 576 = <b>62 304 poids</b>. Les blocs en font 89 % ; la projection, seule pièce qui touche aux pixels, 8 %.',
      show: ['toy'], chart: { toy: bars([['projection', TOY.projection, 'grey', share(TOY.projection, TOY.total)], ['positions', TOY.positions, 'grey', share(TOY.positions, TOY.total)], ['2 blocs', TOY.blocks, 'green', share(TOY.blocks, TOY.total)], ['fin', TOY.head, 'grey', share(TOY.head, TOY.total)]], 1) },
      metrics: { Tokens: '17', Calcul: '2 × 27 840', 'Résultat': ['62 304 poids', 'good'] } },
    { name: 'ViT-Base : 98 % de transformer', text: 'Même compte pour le vrai ViT-Base/16 : 196 patches de 768 nombres, tokens de 768, 12 blocs, 1000 classes. Un bloc : 12 × 768² + 4 × 768 = 7 080 960 ; les 12 : <b>84 971 520</b>. Total : 86,5 millions, les « ~86M » du dépôt. Les blocs en font <b>98 %</b>, la projection 0,7 % : un ViT est un transformer de texte avec une petite porte d\'entrée pour les images.',
      show: ['base'], chart: { base: bars([['projection', BASE.projection, 'grey', M(BASE.projection)], ['positions', BASE.positions, 'grey', M(BASE.positions)], ['12 blocs', BASE.blocks, 'green', M(BASE.blocks)], ['fin', BASE.head, 'grey', M(BASE.head)]], 1e6) },
      metrics: { Tokens: '197', Calcul: '12 × 7 080 960', 'Résultat': ['86,5 M, blocs 98 %', 'good'] } },
  ],
}
}
