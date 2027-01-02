// The scene of the lesson: what comes out of a ViT and what a multimodal model does with it.
// From the repo's lesson and its code: the toy image of 8 × 8 grey pixels whose pixel (row, column) is worth 8 × row + column, cut
// with a patch of 4 into 4 patches ; sequence length = patches + CLS + registers ; the three ways out (CLS, mean pool, every patch
// token to the LLM, registers thrown away) ; 4 to 16 registers (Darcet et al.) ; 224 px / patch 16 → 196 + CLS = 197 and
// 896 px / patch 14 → 4096 + CLS = 4097, 20.8 times more.
// Invented here: the tokens of 2 numbers (real ones have 768 or more), the 2 registers, the 448 × 224 image, the 10 frames.
// Recomputed with python: (2+4+6+0)/4 = 3, (4+0+2+6)/4 = 3 ; (224/16)² = 196, (224/14)² = 256, (336/14)² = 576, (448/14)² = 1024,
//   (896/14)² = 4096 ; 4097 / 197 = 20.8 ; (448/14) × (224/14) = 32 × 16 = 512 ; 512 × 10 = 5120.
// Blue = a patch and its token, green = what is read at the exit, red = what is thrown away.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const PIXELS = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => 8 * r + c))
// the cells of one patch of the image: patch 0 top left, 1 top right, 2 bottom left, 3 bottom right
const patch = (n, tint) => Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`${Math.floor(n / 2) * 4 + Math.floor(i / 4)},${(n % 2) * 4 + i % 4}`, tint]))
const BOARD = { ...patch(0, 'on'), ...patch(3, 'on') }
const PATCHES = [['p1', 2, 4], ['p2', 4, 0], ['p3', 6, 2], ['p4', 0, 6]], NONE = ['', '', '']
const ONLY = [NONE, ...PATCHES, NONE, NONE], ALL = [['CLS', 5, 1], ...PATCHES, ['reg1', 9, 9], ['reg2', 9, 8]]
const rows = (tint, ...list) => Object.fromEntries(list.map((r) => [`${r},*`, tint]))
const COUNTS = [[224, 16, 196], [224, 14, 256], [336, 14, 576], [448, 14, 1024], [896, 14, 4096]]
const bars = (upTo, hot) => COUNTS.slice(0, upTo).flatMap(([side, p, n], i) => [
  { bar: [i + 1, n], width: 0.55, color: i === hot ? 'red' : 'blue', label: String(n) }, { text: [i + 1, -330], label: String(side) }, { text: [i + 1, -800], label: `÷ ${p}`, color: 'grey' }])
// a grid of patches drawn as itself: w × h patches, one line every 4 patches
const grid = (w, h, color) => [
  { area: [[0, 0], [w, 0], [w, h], [0, h]], color },
  ...Array.from({ length: w / 4 + 1 }, (_, i) => ({ seg: [[4 * i, 0], [4 * i, h]], color })),
  ...Array.from({ length: h / 4 + 1 }, (_, i) => ({ seg: [[0, 4 * i], [w, 4 * i]], color }))]
window.SCENE = {
  nodes: {
    img: { at: px(-115, 0), kind: 'matrix', cw: 30, rows: PIXELS, label: 'image 8 × 8' },
    seq: { at: px(150, 0), kind: 'matrix', cw: 46, rows: ALL, label: 'tokens du ViT' },
    exit: { at: px(-70, 0), kind: 'matrix', cw: 46, rows: ALL, label: 'tokens du ViT' },
    out: { at: px(125, -90), kind: 'matrix', cw: 46, rows: [['', '']], label: 'vecteur image' },
    llm: { at: px(160, -50), kind: 'server', color: 'yellow', label: 'LLM' },
    count: { at: px(0, 10), kind: 'chart', w: 9.6, h: 5.8, x: [0.4, 5.6], y: [-1100, 4700], draw: [] },
    shape: { at: px(0, 10), kind: 'chart', w: 9.6, h: 5.8, x: [-2, 34], y: [-3, 19], draw: [] },
  },
  links: [['img', 'seq', false, 'ViT'], ['exit', 'out'], ['exit', 'llm']],
  metrics: ['Patches', 'Séquence', 'Sortie'],
  steps: [
    { name: 'Rappel : une image, quatre patches', text: 'Un <i>ViT</i> (Vision Transformer) coupe l\'image en carrés, les <i>patches</i>, et fait de chacun un <i>token</i> : un vecteur, comme pour un mot. Ici l\'image d\'essai du dépôt : 8 × 8 pixels gris, patch de 4 pixels de côté. La grille fait 8 / 4 = 2 patches par côté, donc 2 × 2 = <b>4 patches</b> de 16 pixels.',
      show: ['img'], cells: { img: BOARD }, badge: { img: 'grille 2 × 2' },
      metrics: { Patches: '4', 'Séquence': '–', Sortie: '–' } },
    { name: 'Quatre patches, quatre tokens', text: 'Chaque patch est projeté en un token (p1 à p4), puis les blocs du transformer les font se regarder entre eux. Les blocs changent les nombres, jamais le compte : 4 tokens entrent, 4 tokens sortent. Voici ceux de la sortie, avec 2 nombres chacun (exemple inventé : un vrai token en a 768 ou plus).',
      show: ['img', 'seq'], cells: { img: BOARD, seq: rows('on', 1, 2, 3, 4) }, rows: { seq: ONLY },
      metrics: { 'Séquence': '4' } },
    { name: 'Des tokens qui ne sont pas des patches', text: 'La suite contient aussi des tokens appris qui ne viennent d\'aucun patch. <b>CLS</b>, en tête, ramasse un résumé de l\'image. Les <i>register tokens</i> sont des brouillons : sans eux, un ViT se sert de quelques patches de fond comme brouillon, et leurs valeurs énormes abîment les cartes fines (segmentation, profondeur). Longueur de la suite = patches + CLS + registers : 4 + 1 + 2 = <b>7</b>.',
      show: ['img', 'seq'], cells: { img: BOARD, seq: rows('on', 1, 2, 3, 4) }, badge: { seq: '4 + 1 + 2 = 7' },
      metrics: { 'Séquence': '7' } },
    { name: 'Sortie 1 : lire CLS', text: 'Il faut maintenant <b>un</b> vecteur pour toute l\'image. Première façon : ne lire que le token CLS, ici [5, 1], et ignorer les six autres. C\'est le choix du premier ViT et de CLIP, et il suffit pour classer une image.',
      show: ['exit', 'out'], cells: { exit: rows('ok', 0), out: rows('ok', 0) }, rows: { out: [[5, 1]] },
      metrics: { Sortie: 'CLS : [5, 1]' } },
    { name: 'Sortie 2 : la moyenne des patches', text: 'Deuxième façon, le <i>mean pool</i> : la moyenne des tokens de patches, nombre par nombre. (2 + 4 + 6 + 0) / 4 = 3 et (4 + 0 + 2 + 6) / 4 = 3 : le vecteur image est <b>[3, 3]</b>. CLS et registers n\'entrent pas dans la moyenne. C\'est le choix de SigLIP et de DINOv2, d\'après le dépôt.',
      show: ['exit', 'out'], cells: { exit: rows('ok', 1, 2, 3, 4), out: rows('ok', 0) }, rows: { out: [[3, 3]] },
      metrics: { Sortie: 'moyenne : [3, 3]' } },
    { name: 'Sortie 3 : tout donner au LLM', text: 'Un modèle qui répond à des questions sur une image (un <i>VLM</i>) ne résume pas : un seul vecteur perdrait les détails. <b>Chaque</b> token de patch devient un token d\'entrée du LLM, à côté des mots. CLS et registers sont jetés avant : 7 tokens dans le ViT, 4 pour le LLM. L\'image coûte donc au LLM autant de places qu\'elle a de patches.',
      show: ['exit', 'llm'], cells: { exit: { ...rows('ok', 1, 2, 3, 4), ...rows('hot', 0, 5, 6) } }, badge: { llm: '4 tokens image' }, flow: [['exit', 'llm']],
      metrics: { Sortie: ['4 tokens', 'good'] } },
    { name: 'Le compte en vrai', text: 'Pour une image carrée : patches = (côté / patch)². Le ViT classique, 224 pixels et patch de 16 : (224 ÷ 16)² = 14² = <b>196</b>. Patch de 14 : 16² = 256. Puis on monte le côté : 336 → 576, 448 → 1024. Doubler le côté multiplie les tokens par 4.',
      show: ['count'], chart: { count: bars(4) },
      metrics: { Patches: '196 … 1024', 'Séquence': '–', Sortie: '–' } },
    { name: 'La haute résolution déborde', text: 'L\'exemple haute résolution du dépôt : 896 pixels, patch de 14, soit 64² = <b>4096</b> patches. Avec CLS, 4097 tokens contre 197 pour le ViT classique : 20,8 fois plus, tous à loger dans la fenêtre du LLM. D\'où les remèdes : baisser la résolution, fusionner des tokens voisins, ou en faire la moyenne.',
      show: ['count'], chart: { count: bars(5, 4) },
      metrics: { Patches: ['4096', 'bad'], 'Séquence': '4097' } },
    { name: 'Image large, vidéo', text: 'Une image non carrée a une grille non carrée : (hauteur / patch) × (largeur / patch). 448 de large sur 224 de haut, patch de 14 : 32 × 16 = <b>512</b> tokens, le double du carré 224 × 224. Une vidéo, c\'est ce compte multiplié par le nombre d\'images gardées : 10 images, 5120 tokens (exemple inventé).',
      show: ['shape'], chart: { shape: [...grid(32, 16, 'blue'), ...grid(16, 16, 'grey'),
        { text: [8, 17.3], label: '224 × 224 : 256', color: 'grey' }, { text: [24, 17.3], label: '448 × 224 : 512', color: 'blue' },
        { text: [16, -2.4], label: '32 patches de large' }, { text: [33.2, 8.5], label: '16' }] },
      metrics: { Patches: '512', 'Séquence': '–', Sortie: '× 10 images : 5120' } },
  ],
}
}
