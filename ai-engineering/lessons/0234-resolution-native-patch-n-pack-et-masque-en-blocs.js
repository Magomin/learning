// The scene of the lesson: images kept at their own size, packed into one sequence, and the block-diagonal mask that keeps them apart.
// From the repo's lesson: patches of 14 px; the square resize to 336 × 336 (576 tokens) and its three rivals (squash, crop, pad); the receipt of
// 600 × 1500 px of its exercise 1; the batch 336 × 336 (576), 224 × 224 (256), 448 × 336 (768) packed into 1600 tokens with a 1600 × 1600 mask;
// the toy of its code (patch 2: A 6 × 4 px → 6 tokens, B 4 × 8 px → 8 tokens, mask 14 × 14 with 100 cells at 1, cu_seqlens [0, 6, 14]);
// AnyRes: 672 × 672 → 2 × 2 tiles + thumbnail = 2880 tokens, 1344 × 1344 → 16 tiles + 1, over an 8k window; the budgets per task
// (photos 256-576, charts and UI 729-1024, OCR and documents 1024-4096) and the max-pixels cap.
// INVENTED or computed here, not in the repo: the receipt padded to 1500 × 1500 (107 × 107 = 11 449 tokens, 6 955 of padding, 61 %); padding the
// three sequences to the longest (3 × 768 = 2 304, 704 of padding); the receipt capped at 392 × 980 px (28 × 70 = 1 960 tokens).
// Recomputed: 600 // 14 = 42, 1500 // 14 = 107, 42 × 107 = 4 494; 600 / 336 = 1.8, 1500 / 336 = 4.5; 576 + 256 + 768 = 1 600;
// 576² + 256² + 768² = 987 136 of 2 560 000 = 38.6 %; 36 + 64 = 100 of 196; 5 × 576 = 2 880; 17 × 576 = 9 792.
// The picture: each image is its outline drawn to scale on a chart, a sequence a strip, the mask a matrix of 0 and 1 then its blocks to scale,
// the budgets ranges on a chart.
// Blue = image A, green = image B, yellow = image C, red = lost or wasted (squashed, padding).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color = 'grey', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const box = (a, b, c, d, color, dash) => ({ curve: [[a, c], [b, c], [b, d], [a, d], [a, c]], color, dash })
const fill = (a, b, c, d, color) => [{ area: [[a, c], [b, c], [b, d], [a, d]], color }, box(a, b, c, d, color)]
const LINES = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const receipt = [...LINES.map((i) => ({ seg: [[80, 150 * i], [520, 150 * i]], color: 'grey' })), box(0, 600, 0, 1500, 'ink')]
const TOY = Array.from({ length: 14 }, (_, i) => Array.from({ length: 14 }, (_, j) => ((i < 6) === (j < 6) ? '1' : '0')))
const toyTint = Object.fromEntries(TOY.flatMap((row, i) => row.map((v, j) => [`${i},${j}`, v === '1' ? (i < 6 ? 'on' : 'ok') : ''])).filter(([, v]) => v))
const range = (x, lo, hi, label) => [{ seg: [[x, lo], [x, hi]] }, { dot: [x, lo], r: 4 }, { dot: [x, hi], r: 4 }, say(x + 0.1, (lo + hi) / 2 - 90, label, 'ink', 'start')]
window.SCENE = {
  nodes: {
    shape: { at: [0, 0], kind: 'chart', w: 7.6, h: 6.6, x: [-150, 1750], y: [0, 1650] },
    three: { at: [0, 0], kind: 'chart', w: 9, h: 4, x: [0, 1400], y: [0, 620] },
    pack: { at: [0, 0], kind: 'chart', w: 9, h: 3.8, x: [0, 2400], y: [0, 1], ticks: { x: [0, 576, 832, 1600] }, label: 'Place dans la suite, en tokens' },
    mask: { at: [0, 0], kind: 'matrix', size: 0.72, cw: 28, rows: TOY, label: 'Masque 14 × 14 : 1 = a le droit de regarder' },
    big: { at: [0, 0], kind: 'chart', w: 6.2, h: 6.2, x: [0, 1600], y: [0, 1600], ticks: { x: [576, 832, 1600] }, label: 'Masque 1 600 × 1 600, à l\'échelle' },
    tiles: { at: [0, 0], kind: 'chart', w: 9, h: 5.3, x: [-60, 1300], y: [0, 800] },
    budget: { at: [0, 0], kind: 'chart', w: 8.6, h: 5.4, x: [0.4, 3.6], y: [0, 5000], ticks: { y: [576, 1024, 4096] }, axes: { y: 'tokens par image' },
      draw: [say(1, -400, 'photo'), say(2, -400, 'graphique, écran'), say(3, -400, 'document')] },
  },
  metrics: ['Images', 'Tokens', 'Vide ou interdit'],
  legend: { 'image A': '#1d5fbf', 'image B': '#2e7d32', 'image C': '#b7791f', 'perdu ou gâché': '#c4242a' },
  steps: [
    { name: 'Le carré écrase le ticket', text: 'Rappel : un ViT coupe l\'image en patches de 14 px et rend un token par patch. Jusqu\'à LLaVA-1.5, on ramenait d\'abord toute image à un carré de 336 × 336 px, soit 576 tokens. Un ticket de caisse de 600 × 1 500 px y perd gros : sa largeur est divisée par 1,8, sa hauteur par 4,5. Les lettres sont écrasées et les petits chiffres deviennent illisibles.',
      show: ['shape'], chart: { shape: [...receipt, say(300, 1570, '600 × 1 500 px', 'ink'),
        ...LINES.map((i) => ({ seg: [[995, 33.6 * i], [1241, 33.6 * i]], color: 'red' })), box(950, 1286, 0, 336, 'red'),
        { arrow: [[640, 168], [920, 168]], color: 'red' }, say(1118, 540, '336 × 336 px', 'red'), say(1118, 410, '576 tokens', 'red')] },
      metrics: { Images: 'ticket 600 × 1 500', Tokens: '576', 'Vide ou interdit': '–' } },
    { name: 'Compléter par du vide coûte cher', text: 'Autre idée : garder les proportions et compléter l\'image par du vide (<i>padding</i>) jusqu\'au carré, ici 1 500 × 1 500 px. Plus de déformation, mais 107 × 107 = 11 449 tokens, dont seulement 42 × 107 = 4 494 pour le ticket : <b>61 %</b> du calcul part dans du vide. Troisième idée, recadrer : on jette une partie du ticket, et il faut encore choisir laquelle.',
      show: ['shape'], chart: { shape: [...fill(600, 1500, 0, 1500, 'red'), ...receipt, say(340, 1570, '4 494 utiles', 'ink'), say(1050, 820, '6 955 de vide', 'red'), say(1050, 650, '61 %', 'red')] },
      metrics: { Tokens: '11 449', 'Vide ou interdit': ['61 % de vide', 'bad'] } },
    { name: 'Taille native : compter les patches', text: 'La réponse depuis 2024 : laisser chaque image à sa taille et à ses proportions. Le compte : (hauteur ÷ 14) × (largeur ÷ 14), chaque division arrondie vers le bas. Trois images du dépôt : A, 336 × 336 px, donne 24 × 24 = 576 tokens ; B, 224 × 224, en donne 256 ; C, 448 × 336, en donne 32 × 24 = 768. Problème : un <i>batch</i> (les images traitées ensemble) veut des suites de même longueur.',
      show: ['three'], chart: { three: [...fill(40, 376, 0, 336, 'blue'), ...fill(520, 744, 0, 224, 'green'), ...fill(900, 1348, 0, 336, 'yellow'),
        say(208, 400, 'A · 336 × 336', 'blue'), say(632, 290, 'B · 224 × 224', 'green'), say(1124, 400, 'C · 448 × 336', 'yellow'),
        say(208, 150, '24 × 24 = 576', 'ink'), say(632, 95, '256', 'ink'), say(1124, 150, '32 × 24 = 768', 'ink')] },
      metrics: { Images: 'A, B, C', Tokens: '576 · 256 · 768', 'Vide ou interdit': '–' } },
    { name: 'Patch-n\'-pack : tout bout à bout', text: 'NaViT (2023) met les trois suites bout à bout dans une seule : 576 + 256 + 768 = <b>1 600 tokens</b>, sans aucun vide. On note où chaque image commence : 0, 576, 832, et la fin, 1 600. Allonger chaque suite jusqu\'à la plus longue aurait coûté 3 × 768 = 2 304 tokens, dont 704 de vide (calcul fait ici).',
      show: ['pack'], chart: { pack: [...fill(0, 576, 0.06, 0.32, 'blue'), ...fill(576, 832, 0.06, 0.32, 'green'), ...fill(832, 1600, 0.06, 0.32, 'yellow'),
        say(288, 0.16, 'A', 'blue'), say(704, 0.16, 'B', 'green'), say(1216, 0.16, 'C', 'yellow'), say(1640, 0.16, '= 1 600, sans vide', 'ink', 'start'),
        ...fill(0, 576, 0.54, 0.8, 'blue'), ...fill(576, 768, 0.54, 0.8, 'red'), ...fill(768, 1024, 0.54, 0.8, 'green'), ...fill(1024, 1536, 0.54, 0.8, 'red'), ...fill(1536, 2304, 0.54, 0.8, 'yellow'),
        say(288, 0.64, 'A', 'blue'), say(896, 0.64, 'B', 'green'), say(1920, 0.64, 'C', 'yellow'), say(1152, 0.9, 'allongées à 768 chacune : 2 304, dont 704 de vide', 'red')] },
      metrics: { Tokens: '1 600', 'Vide ou interdit': ['0 token de vide', 'good'] } },
    { name: 'Le masque en blocs', text: 'Dans une seule suite, l\'attention laisserait un patch de A regarder ceux de B. Un masque l\'interdit : une grille où la case (i, j) vaut 1 si les tokens i et j sont de la même image, 0 sinon. Petit exemple du code du dépôt, avec des patches de 2 px : A fait 6 × 4 px, donc 3 × 2 = 6 tokens ; B fait 4 × 8 px, donc 8 tokens. Le masque 14 × 14 a deux blocs sur sa diagonale : 6 × 6 + 8 × 8 = <b>100 cases à 1</b> sur 196.',
      show: ['mask'], cells: { mask: toyTint },
      metrics: { Images: 'A et B, en petit', Tokens: '6 + 8 = 14', 'Vide ou interdit': '96 cases sur 196' } },
    { name: 'Le masque du vrai batch', text: 'Pour A, B et C : une grille de 1 600 × 1 600 = 2 560 000 cases, dont 576² + 256² + 768² = <b>987 136</b> à 1, soit 39 %. Tout le reste est interdit. En pratique on n\'écrit même pas cette grille : Flash Attention reçoit la liste des débuts (0, 576, 832, 1 600), nommée <i>cu_seqlens</i>, et ne calcule que l\'intérieur de chaque bloc.',
      show: ['big'], chart: { big: [box(0, 1600, 0, 1600, 'grey'), ...fill(0, 576, 1024, 1600, 'blue'), ...fill(576, 832, 768, 1024, 'green'), ...fill(832, 1600, 0, 768, 'yellow'),
        say(288, 1290, 'A : 576²', 'blue'), say(870, 900, 'B : 256²', 'green', 'start'), say(1216, 360, 'C : 768²', 'yellow'), say(420, 380, 'interdit : 61 %', 'grey')] },
      metrics: { Images: 'A, B, C', Tokens: '1 600', 'Vide ou interdit': '61 % des cases' } },
    { name: 'AnyRes : des tuiles, si l\'encodeur est figé', text: 'Si ton ViT n\'accepte que du 336 × 336, LLaVA-NeXT découpe l\'image en tuiles de cette taille et ajoute une vue d\'ensemble, l\'image entière réduite à 336 × 336. Une image de 672 × 672 px : 2 × 2 tuiles + 1 vue = 5 × 576 = <b>2 880 tokens</b>. Le compte grimpe vite : 1 344 × 1 344 px donne 16 tuiles + 1, soit 9 792 tokens, plus qu\'une fenêtre de 8 000 avant le premier mot.',
      show: ['tiles'], chart: { tiles: [box(0, 672, 0, 672, 'ink'), { seg: [[336, 0], [336, 672]] }, { seg: [[0, 336], [672, 336]] },
        say(168, 480, '576', 'ink'), say(504, 480, '576', 'ink'), say(168, 145, '576', 'ink'), say(504, 145, '576', 'ink'), say(336, 730, '672 × 672 px', 'ink'),
        say(766, 145, '+', 'ink'), box(860, 1196, 0, 336, 'ink', true), say(1028, 145, '576', 'ink'), say(1028, 395, 'vue d\'ensemble', 'ink')] },
      metrics: { Images: '672 × 672', Tokens: '5 × 576 = 2 880', 'Vide ou interdit': '–' } },
    { name: 'Un plafond par tâche', text: 'On paie des tokens là où l\'image est dense. Les repères du dépôt : 256 à 576 tokens pour une photo, 729 à 1 024 pour un graphique ou un écran, 1 024 à 4 096 pour un document à lire. Le ticket fait 4 494 tokens à sa taille native : trop. On fixe un plafond de pixels et on réduit en gardant les proportions : à 392 × 980 px (exemple inventé), 28 × 70 = <b>1 960 tokens</b>, et les lettres gardent leur forme.',
      show: ['budget'], chart: { budget: [...range(1, 256, 576, '256 à 576'), ...range(2, 729, 1024, '729 à 1 024'), ...range(3, 1024, 4096, '1 024 à 4 096'),
        { dot: [3, 4494], color: 'grey' }, say(2.9, 4494, 'ticket natif : 4 494', 'grey', 'end'), { dot: [3, 1960], color: 'ink' }, say(2.9, 1960, 'ticket plafonné : 1 960', 'ink', 'end')] },
      metrics: { Images: 'ticket 392 × 980', Tokens: ['1 960', 'good'], 'Vide ou interdit': '–' } },
  ],
}
}
