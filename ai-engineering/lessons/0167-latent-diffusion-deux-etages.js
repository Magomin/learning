// The scene of the lesson: how a latent diffusion model is TRAINED, in two stages, on one tiny image followed from pixels to loss and back,
// then what the family of models became and how a 12-billion-weight one fits on an 8 GB card.
// From the repo's lesson: the two stages (a VAE trained first with a reconstruction loss and a small KL term, then frozen; a diffusion model
// trained on z = E(x) with the same noise-guessing loss), the scaling factor 0.18215 (« divides latents by ~5.4 »; 1 / 0.18215 = 5.49, recomputed),
// the latent shapes (SD 1.5: 64 x 64 x 4, SDXL: 128 x 128 x 4, SD3 and Flux: 128 x 128 x 16), the weights (860 million, 2.6 billion, 12 billion),
// the memory figures (T5-XXL about 10 GB in fp32, 10 / 8 = 1.25 GB in 4 bits, 12 billion x 0.5 byte = 6 GB) and the staggered loading.
// Recomputed here: 16 384, 65 536 and 262 144 numbers per latent; 12 billion x 4 bytes = 48 GB in fp32; 1.25 + 6 = 7.25 GB.
// Invented here: the 4 x 4 image and its rebuilt copy (4 cells off by 0.1, L1 = 0.4 / 16 = 0.025), a latent of 2 x 2 (the real one is 8 times
// smaller per side, not 2), its four numbers (1, -1.5, 0.5, -1 once scaled; divided by 0.18215 for the raw ones), the shares 0.6 and 0.8 of the blend,
// the noise drawn and the noise guessed (MSE 0.03). The height of the VAE's bar in the last step is not a figure: the repo only says it is small.
// The picture: pixels and latents as numbers between brackets, the networks as neurons, the spread of the numbers as bell curves, sizes as bars.
// Blue = the latent, red = noise, green = what fits or comes out right, grey = too big.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const all = (tint, n = 2) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`*,${c}`, tint]))
const F = 0.18215, r2 = (v) => Math.round(v * 100) / 100
const X = [[0.9, 0.8, 0.2, 0.1], [0.8, 0.7, 0.3, 0.1], [0.2, 0.3, 0.6, 0.5], [0.1, 0.2, 0.5, 0.4]]
const XH = [[0.8, 0.8, 0.2, 0.1], [0.8, 0.7, 0.4, 0.1], [0.2, 0.2, 0.6, 0.5], [0.1, 0.2, 0.5, 0.5]]
const GAP = X.map((row, r) => row.map((v, c) => r2(Math.abs(v - XH[r][c])) || '·'))
const Z = [[1, -1.5], [0.5, -1]], RAW = Z.map((row) => row.map((v) => r2(v / F)))
const EPS = [[0.5, 1], [-1, 0]], ZT = Z.map((row, r) => row.map((v, c) => r2(0.6 * v + 0.8 * EPS[r][c]))), GUESS = [[0.3, 1.2], [-1, 0.2]]
const bell = (s) => (x) => Math.exp(-x * x / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const dots = (list, y = 0) => list.flat().map((v) => ({ dot: [v, y], color: 'blue', r: 5 }))
const LIMIT = (to, up) => [{ seg: [[0.4, 8], [to, 8]], dash: true, color: 'ink' }, say(to, 8 + up, 'carte : 8 Go', 'ink', 'end')]
const m2 = (at, rows, more) => ({ at, kind: 'matrix', cw: 56, rows, ...more })
window.SCENE = {
  nodes: {
    x: { at: px(-110, 150), kind: 'matrix', cw: 34, rows: X },
    enc: { at: px(-110, 230), kind: 'neuron', color: 'blue', label: 'encoder' },
    z: m2(px(0, 365), RAW, { label: 'latent' }),
    dec: { at: px(110, 230), kind: 'neuron', color: 'green', label: 'decoder' },
    xh: { at: px(110, 150), kind: 'matrix', cw: 34, rows: XH },
    gap: { at: px(0, 345), kind: 'matrix', cw: 34, rows: GAP, label: 'écarts' },
    spread: { at: px(0, 430), kind: 'chart', w: 8, h: 6.5, x: [-14, 14], y: [0, 0.45], ticks: { x: [-10, -5, 5, 10] } },
    zr: m2(px(-100, 150), RAW, { label: 'latent brut' }),
    zs: m2(px(100, 150), Z, { label: 'à l\'échelle' }),
    fit: { at: px(0, 470), kind: 'chart', w: 8, h: 4.6, x: [-14, 14], y: [0, 0.45], ticks: { x: [-10, -5, 5, 10] } },
    z5: m2(px(-90, 150), Z),
    eps: m2(px(90, 150), EPS),
    zt: m2(px(0, 270), ZT, { label: 'mélange' }),
    u5: { at: px(0, 355), kind: 'neuron', label: 'U-Net' },
    guess: m2(px(0, 485), GUESS, { label: 'bruit deviné' }),
    gn: m2(px(-110, 150), EPS),
    gu: { at: px(-110, 235), kind: 'neuron', label: 'U-Net' },
    gz: m2(px(-110, 365), Z, { label: 'latent propre' }),
    graw: m2(px(110, 365), RAW),
    fam: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0.4, 3.6], y: [0, 300000] },
    mem: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0.4, 3.4], y: [0, 56] },
    mem4: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0.4, 3.6], y: [0, 10] },
  },
  links: [['x', 'enc'], ['enc', 'z'], ['z', 'dec'], ['dec', 'xh'], ['zr', 'zs'], ['z5', 'zt'], ['eps', 'zt'], ['zt', 'u5'], ['u5', 'guess'],
    ['gn', 'gu'], ['gu', 'gz'], ['gz', 'graw'], ['graw', 'dec']],
  metrics: ['Étage', 'Ce qui s\'entraîne', 'Chiffre'],
  steps: [
    { name: 'Étage 1 : un VAE, seul', text: 'La <a href="0082-stable-diffusion.html">leçon sur Stable Diffusion</a> suivait une génération : un bruit nettoyé dans un <i>latent</i> (une version compressée de l\'image), puis décodé. Ici on regarde comment ça s\'<b>entraîne</b> : en deux étages séparés. Étage 1 : un <i>VAE</i>, c\'est-à-dire un <i>encoder</i> qui compresse l\'image en latent et un <i>decoder</i> qui refait l\'image. Exemple inventé : une image de 4 × 4 pixels devient un latent de 2 × 2 (en vrai, 8 fois plus petit par côté : 512 devient 64).',
      show: ['x', 'enc', 'z', 'dec', 'xh'], cells: { z: all('on') }, badge: { x: 'image', xh: 'image refaite' },
      metrics: { 'Étage': '1', 'Ce qui s\'entraîne': 'le VAE', 'Chiffre': '16 pixels → 4 nombres' } },
    { name: 'Sa loss : refaire l\'image', text: 'Le VAE n\'apprend qu\'une chose : que l\'image refaite ressemble à l\'image. Sa <i>loss</i> (la note de l\'erreur) est l\'écart moyen entre les deux, pixel par pixel, sans le signe. Ici 4 pixels sur 16 diffèrent de 0,1 : 4 × 0,1 ÷ 16 = <b>0,025</b>. S\'y ajoute un petit terme, appelé KL, qui retient les nombres du latent près de 0, mais faiblement. Une fois entraîné, le VAE est <b>gelé</b> : ses poids ne bougeront plus.',
      show: ['x', 'xh', 'gap'], badge: { x: 'image', xh: 'image refaite' },
      metrics: { 'Chiffre': ['loss 0,025', 'good'] } },
    { name: 'Des latents trop étalés', text: 'Comme le terme KL est faible, les latents sortent étalés : leur écart typique autour de 0 vaut environ <b>5,49</b> dans Stable Diffusion 1.5 (nos 4 nombres, les points bleus, vont de −8,23 à 5,49). Or le bruit de la diffusion a un écart typique de <b>1</b>. Rappel : bruiter, c\'est mélanger, par exemple 0,6 × latent + 0,8 × bruit. Avec un latent de 5,49 : 0,6 × 5,49 = <b>3,29</b> d\'image contre 0,8 de bruit. Le bruit ne couvre presque rien.',
      show: ['spread'], chart: { spread: [{ fn: bell(1), color: 'red' }, say(2, 0.36, 'bruit : écart 1', 'red', 'start'), { fn: bell(1 / F), color: 'blue' }, say(-13.6, 0.12, 'latents bruts :', 'blue', 'start'), say(-13.6, 0.085, 'écart 5,49', 'blue', 'start'), ...dots(RAW)] },
      metrics: { 'Étage': 'entre les deux', 'Ce qui s\'entraîne': 'rien', 'Chiffre': ['3,29 contre 0,8', 'bad'] } },
    { name: 'Un seul nombre : × 0,18215', text: 'Le remède est une constante livrée avec le modèle, le <i>scaling factor</i> : on multiplie chaque nombre du latent par <b>0,18215</b>, soit 1 ÷ 5,49. Ici 5,49 × 0,18215 = <b>1</b> et −8,23 × 0,18215 = <b>−1,5</b>. Les latents ont maintenant la même échelle que le bruit : dans le mélange, 0,6 × 1 = 0,6 d\'image contre 0,8 de bruit. L\'oublier est une panne classique : le U-Net s\'entraîne sur des nombres à la mauvaise échelle.',
      show: ['zr', 'zs', 'fit'], cells: { zr: all('on'), zs: all('on') }, badge: { zs: '× 0,18215' },
      chart: { fit: [{ fn: bell(1), color: 'red' }, say(2, 0.36, 'bruit : écart 1', 'red', 'start'), ...dots(Z), say(-2.5, 0.1, 'latents : écart 1', 'blue', 'end')] },
      metrics: { 'Chiffre': ['0,6 contre 0,8', 'good'] } },
    { name: 'Étage 2 : diffuser le latent', text: 'Étage 2 : le VAE gelé transforme chaque image d\'entraînement en latent, et c\'est ce latent que la diffusion apprend, avec la même loss que sur des pixels : deviner le bruit. On tire un bruit ε, on mélange : 0,6 × 1 + 0,8 × 0,5 = <b>1</b> pour la première case. Le <i>U-Net</i> (le réseau qui débruite) reçoit le mélange et devine le bruit. Ses écarts avec ε : −0,2 ; 0,2 ; 0 ; 0,2. Loss = moyenne des carrés = 0,12 ÷ 4 = <b>0,03</b>.',
      show: ['z5', 'eps', 'zt', 'u5', 'guess'], cells: { z5: all('on'), eps: all('hot'), guess: all('hot') }, badge: { z5: 'latent', eps: 'bruit ε' },
      metrics: { 'Étage': '2', 'Ce qui s\'entraîne': 'le U-Net seul', 'Chiffre': 'loss 0,03' } },
    { name: 'Générer : le chemin retour', text: 'Pour générer, on refait le chemin à l\'envers. On tire un bruit d\'écart 1, le U-Net le nettoie pas après pas : il en sort un latent propre, à l\'échelle du bruit. Avant le decoder, on défait la mise à l\'échelle : on <b>divise</b> par 0,18215. Ici 1 ÷ 0,18215 = <b>5,49</b>. Le decoder retrouve les nombres qu\'il a connus à l\'étage 1 et rend l\'image. L\'encoder ne sert pas.',
      show: ['gn', 'gu', 'gz', 'graw', 'dec', 'xh'], cells: { gn: all('hot'), gz: all('ok'), graw: all('ok') }, badge: { gn: 'bruit pur', graw: '÷ 0,18215', xh: 'image' },
      metrics: { 'Étage': 'génération', 'Ce qui s\'entraîne': 'rien', 'Chiffre': '1 ÷ 0,18215 = 5,49' } },
    { name: 'La famille grandit', text: 'Tous les modèles récents gardent ces deux étages et changent les pièces. Le latent grossit : 4 × 64 × 64 = <b>16 384</b> nombres pour SD 1.5, 4 × 128 × 128 = <b>65 536</b> pour SDXL, 16 × 128 × 128 = <b>262 144</b> pour SD3 et Flux (16 canaux au lieu de 4 : plus de place pour les détails). Le débruiteur grossit aussi : 860 millions de poids, puis 2,6 milliards, puis 12 milliards pour Flux, où un <i>transformer</i> (appelé DiT) remplace le U-Net.',
      show: ['fam'], chart: { fam: [{ bar: [1, 16384], color: 'blue', width: 0.7, label: '16 384' }, { bar: [2, 65536], color: 'blue', width: 0.7, label: '65 536' }, { bar: [3, 262144], color: 'blue', width: 0.7, label: '262 144' },
        say(1, -16000, 'SD 1.5'), say(2, -16000, 'SDXL'), say(3, -16000, 'SD3, Flux'), say(1, -40000, '64 × 64', 'blue'), say(2, -40000, '128 × 128', 'blue'), say(3, -40000, '128 × 128', 'blue'), say(1, -64000, '4 canaux', 'blue'), say(2, -64000, '4 canaux', 'blue'), say(3, -64000, '16 canaux', 'blue')] },
      metrics: { 'Étage': '–', 'Ce qui s\'entraîne': '–', 'Chiffre': '262 144 nombres' } },
    { name: 'Flux ne tient pas en mémoire', text: 'Un poids stocké en précision normale occupe 4 octets. Le débruiteur de Flux : 12 milliards × 4 octets = <b>48 Go</b>. Son encodeur de texte, T5 : environ <b>10 Go</b>. Une carte graphique grand public a 8 Go de mémoire. Aucun des deux n\'y entre.',
      show: ['mem'], chart: { mem: [{ bar: [1, 10], color: 'grey', width: 0.6, label: '10 Go' }, { bar: [2, 48], color: 'grey', width: 0.6, label: '48 Go' }, say(1, -3, 'texte : T5'), say(2, -3, 'débruiteur'), ...LIMIT(3.4, 3)] },
      metrics: { 'Chiffre': ['48 Go pour 8 Go', 'bad'] } },
    { name: '4 bits, et chacun son tour', text: 'Deux gestes. Un : stocker chaque poids sur 4 bits, un demi-octet, soit 8 fois moins. T5 : 10 ÷ 8 = <b>1,25 Go</b>. Débruiteur : 12 milliards × 0,5 octet = <b>6 Go</b>. Deux : ensemble ils feraient 7,25 Go, et il ne resterait que 0,75 Go pour calculer. Alors on les charge <b>chacun son tour</b> : T5 lit le prompt, on le retire ; le débruiteur nettoie le latent, on le retire ; le VAE, petit, décode. C\'est possible parce que les pièces sont séparées.',
      show: ['mem4'], chart: { mem4: [{ bar: [1, 1.25], color: 'green', width: 0.6, label: '1,25 Go' }, { bar: [2, 6], color: 'green', width: 0.6, label: '6 Go' }, { bar: [3, 0.3], color: 'green', width: 0.6, label: 'petit' },
        say(1, -0.55, '1. texte'), say(2, -0.55, '2. débruiter'), say(3, -0.55, '3. décoder'), say(1, -1.4, 'T5'), say(2, -1.4, 'DiT'), say(3, -1.4, 'VAE'), ...LIMIT(3.6, 0.5)] },
      metrics: { 'Chiffre': ['6 Go au plus', 'good'] } },
  ],
}
}
