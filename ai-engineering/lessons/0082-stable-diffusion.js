// The scene of the lesson: one Stable Diffusion run followed from the prompt to the image, then a LoRA.
// From the repo's lesson: the sizes (image 3 x 512 x 512, latent 4 x 64 x 64, ratio 48, recomputed here), the pieces of the pipeline,
// the prompt dropped one time in ten during training, the guidance rule noise = uncond + w x (cond - uncond) with w = 7.5,
// the run (that prompt, 25 steps), the 860 million weights, and LoRA as W + alpha x (A @ B) with a rank of 4 to 32.
// Invented here: every number shown in a matrix (latent, embedding, guessed noise), the two guessed noises of the guidance
// ((0.8, 0.2) without the prompt, (0.6, 0.6) with it), the 4 x 4 LoRA example (W, A, B, alpha = 0.5) and the 1 000 x 1 000 layer with rank 8.
// Computed here from them: the guided noise (-0.7, 3.2), A x B, W + 0.5 x A x B, 25 x 2 = 50 passes, 16 000 weights out of 1 000 000.
// The picture: the words of the prompt as tokens, the latent and the embedding as numbers between brackets, the networks as neurons,
// the image as a screen, the sizes as bars, the guidance as arrows on a chart, the LoRA as matrices.
// Blue = what comes from the prompt, red = noise, green = what the system makes (clean latent, image, LoRA matrices), grey = without the prompt.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const all = (tint, n = 3) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`*,${c}`, tint]))
const NOISE = [[0.9, -1.3, 0.4], [-0.2, 1.1, -0.8], [1.6, 0.3, -0.5]], CLEAN = [[0.3, -0.2, 0.6], [0.1, 0.8, -0.4], [-0.5, 0.2, 0.7]]
const U = [0.8, 0.2], C = [0.6, 0.6], GUIDED = U.map((u, i) => Math.round((u + 7.5 * (C[i] - u)) * 10) / 10)
const W = [[3, 0, 2, 1], [0, 1, 1, 0], [2, 1, 0, 1], [1, 0, 1, 2]], A = [2, 0, 1, -1], B = [1, 0, -2, 1]
const AB = A.map((a) => B.map((b) => a * b || 0)), WN = W.map((row, r) => row.map((w, c) => w + 0.5 * AB[r][c]))
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const TWO = [{ arrow: [[0, 0], U], color: 'grey' }, say(0.86, 0.14, 'sans prompt', 'grey'), { arrow: [[0, 0], C], color: 'blue' }, say(0.68, 0.62, 'avec prompt', 'blue')]
const PIPE = ['dog', 'skate', 'tokyo', 'clip', 'emb', 'z', 'unet', 'eps', 'vae', 'img']
window.SCENE = {
  nodes: {
    sizes: { at: px(0, 330), kind: 'chart', w: 8, h: 6.5, x: [0.2, 2.8], y: [0, 900000] },
    cfg: { at: px(0, 330), kind: 'chart', w: 8, h: 6.5, x: [-1.3, 1.7], y: [0, 3.8], ticks: { x: [-0.7, 0.8], y: [0.2, 0.6, 3.2] } },
    dog: { at: px(-150, 0), kind: 'token', text: 'dog', color: 'blue' },
    skate: { at: px(-60, 0), kind: 'token', text: 'skateboard', color: 'blue' },
    tokyo: { at: px(40, 0), kind: 'token', text: 'tokyo', color: 'blue' },
    clip: { at: px(-60, 75), kind: 'neuron', color: 'blue', label: 'text encoder' },
    emb: { at: px(110, 110), kind: 'matrix', cw: 40, rows: [[0.2, -1.1, 0.7], [1.3, 0.4, -0.6], [-0.8, 0.9, 0.1]], label: 'embedding' },
    unet: { at: px(0, 215), kind: 'neuron', size: 1.2, label: 'U-Net' },
    z: { at: px(-140, 370), kind: 'matrix', cw: 38, rows: NOISE, label: 'latent 4 × 64 × 64' },
    eps: { at: px(140, 370), kind: 'matrix', cw: 38, rows: [[0.7, -1.1, 0.5], [-0.3, 0.9, -0.6], [1.2, 0.2, -0.4]], label: 'bruit deviné' },
    vae: { at: px(-20, 455), kind: 'neuron', color: 'green', label: 'VAE decoder' },
    img: { at: px(115, 505), kind: 'screen', color: 'green', label: 'image 512 × 512' },
    w: { at: px(-140, 300), kind: 'matrix', cw: 34, rows: W, label: 'W gelée' },
    a: { at: px(-10, 300), kind: 'matrix', cw: 34, rows: A.map((v) => [v]), label: 'A' },
    b: { at: px(110, 150), kind: 'matrix', cw: 34, rows: [B] },
    ab: { at: px(110, 300), kind: 'matrix', cw: 34, rows: AB, label: 'A × B' },
    wn: { at: px(0, 480), kind: 'matrix', cw: 40, rows: WN, label: 'W + 0,5 × A × B' },
  },
  links: [['dog', 'clip'], ['skate', 'clip'], ['tokyo', 'clip'], ['clip', 'emb'], ['emb', 'unet'], ['z', 'unet'], ['unet', 'eps'], ['eps', 'z', false, 'scheduler'], ['z', 'vae'], ['vae', 'img']],
  metrics: ['Pièce', 'Ce qui entre', 'Ce qui sort'],
  steps: [
    { name: 'Trop de pixels pour diffuser', text: 'Un <i>diffusion model</i> part d\'un bruit et le nettoie en dizaines de passages d\'un réseau, le U-Net. Sur une image couleur de 512 × 512, chaque passage traite 3 × 512 × 512 = <b>786 432</b> nombres : trop lent. L\'idée de Stable Diffusion : diffuser dans un <i>latent</i>, une version compressée de l\'image, de 4 × 64 × 64 = <b>16 384</b> nombres. 786 432 / 16 384 = <b>48 fois moins</b> à chaque passage.',
      show: ['sizes'], chart: { sizes: [{ bar: [1, 786432], color: 'grey', width: 0.8, label: '786 432' }, { bar: [2, 16384], color: 'green', width: 0.8, label: '16 384' }, say(1, -45000, 'image', 'ink', 'middle'), say(1, -130000, '3 × 512 × 512', 'ink', 'middle'), say(2, -45000, 'latent', 'green', 'middle'), say(2, -130000, '4 × 64 × 64', 'green', 'middle'), say(2, 330000, '48 fois moins', 'green', 'middle')] },
      metrics: { 'Pièce': 'le latent', 'Ce qui entre': '786 432 nombres', 'Ce qui sort': ['16 384 nombres', 'good'] } },
    { name: 'Le VAE : du latent à l\'image', text: 'Le latent ne se regarde pas : ce sont 4 grilles de 64 × 64 nombres (ici 9 d\'entre eux, inventés). Un réseau à part, le <i>VAE</i>, fait l\'aller-retour : son encoder compresse une image en latent, son decoder retransforme un latent en image. Il est entraîné avant, puis gelé : ses poids ne bougent plus. Pour générer, seul le decoder sert, une seule fois, tout à la fin.',
      show: ['z', 'vae', 'img'], rows: { z: CLEAN }, cells: { z: all('ok') }, badge: { z: 'latent propre' },
      metrics: { 'Pièce': 'VAE decoder', 'Ce qui entre': 'latent 4 × 64 × 64', 'Ce qui sort': 'image 512 × 512' } },
    { name: 'Le prompt devient des nombres', text: 'Le prompt du dépôt : « a dog riding a skateboard in tokyo… », dont voici trois mots. Un <i>text encoder</i> (le modèle CLIP dans Stable Diffusion 1.5), gelé lui aussi, le découpe en tokens et rend une ligne de nombres par token : l\'<i>embedding</i> du texte (nombres inventés ici). C\'est la seule forme sous laquelle le reste du système lira le prompt.',
      show: ['dog', 'skate', 'tokyo', 'clip', 'emb'], cells: { emb: all('on') },
      metrics: { 'Pièce': 'text encoder', 'Ce qui entre': 'le prompt', 'Ce qui sort': '1 ligne par token' } },
    { name: 'Le U-Net lit le latent et le texte', text: 'On tire un latent de bruit pur. Le U-Net le reçoit avec le numéro du pas et doit deviner le bruit à retirer, comme dans tout diffusion model. La nouveauté : à chaque étage du U-Net, des couches de <i>cross-attention</i> laissent chaque zone du latent regarder les lignes de l\'embedding et y prendre ce qui la concerne. C\'est par là que « dog » arrive dans l\'image.',
      show: ['dog', 'skate', 'tokyo', 'clip', 'emb', 'z', 'unet', 'eps'], cut: ['eps>z'], cells: { emb: all('on'), z: all('hot'), eps: all('hot') }, badge: { z: 'bruit pur' }, lit: ['emb>unet'],
      metrics: { 'Pièce': 'U-Net', 'Ce qui entre': 'latent + texte', 'Ce qui sort': 'bruit deviné' } },
    { name: 'Deux réponses : sans et avec prompt', text: 'Telle quelle, l\'influence du prompt est trop faible. Alors, pendant l\'entraînement, le prompt est remplacé par un texte vide une fois sur dix : le même U-Net sait répondre <b>sans prompt</b> et <b>avec</b>. À chaque pas on lui demande les deux. Un bruit deviné compte 16 384 nombres ; on en dessine deux, inventés, comme une flèche : sans prompt (0,8 ; 0,2), avec prompt (0,6 ; 0,6).',
      show: ['cfg'], chart: { cfg: TWO },
      metrics: { 'Pièce': 'U-Net, 2 fois', 'Ce qui entre': 'sans, puis avec', 'Ce qui sort': '2 bruits devinés' } },
    { name: 'Guidance : pousser vers le prompt', text: 'L\'écart entre les deux réponses est la direction « ce que le prompt change » : (0,6 − 0,8 ; 0,6 − 0,2) = (−0,2 ; 0,4). La <i>classifier-free guidance</i> part de la réponse sans prompt et avance w fois dans cette direction : <b>bruit = sans + w × (avec − sans)</b>. Avec w = 7,5, le réglage par défaut : 0,8 + 7,5 × (−0,2) = <b>−0,7</b> et 0,2 + 7,5 × 0,4 = <b>3,2</b>. w = 1 redonne la réponse avec prompt ; w trop grand, l\'image sature.',
      show: ['cfg'], chart: { cfg: [...TWO, { seg: [U, C], color: 'green' }, { arrow: [C, GUIDED], color: 'green' }, say(GUIDED[0], GUIDED[1] + 0.25, '(−0,7 ; 3,2)', 'green', 'middle'), { dot: C, color: 'blue', r: 4 }, say(0.1, 1.9, '7,5 × (avec − sans)', 'green')] },
      metrics: { 'Pièce': 'guidance 7,5', 'Ce qui entre': 'sans et avec', 'Ce qui sort': ['(−0,7 ; 3,2)', 'good'] } },
    { name: 'Le run complet : 25 pas, un décodage', text: 'Le run du dépôt : ce prompt, guidance 7,5, 25 pas. À chaque pas : deux réponses du U-Net, la guidance les combine, puis le <i>scheduler</i> (le sampler d\'un diffusion model : DDIM, DPM-Solver++…) retire ce bruit du latent. 25 × 2 = <b>50</b> passages du U-Net, tous sur 16 384 nombres. À la fin, le VAE decoder transforme en un seul passage le latent propre en image de 512 × 512.',
      show: PIPE, cells: { emb: all('on'), eps: all('hot') }, badge: { z: '25 pas' }, lit: ['eps>z'],
      flow: [['skate', 'clip', 'emb', 'unet'], ['z', 'unet', 'eps', 'z', 'vae', 'img']],
      metrics: { 'Pièce': 'tout le pipeline', 'Ce qui entre': 'prompt + bruit', 'Ce qui sort': ['image 512 × 512', 'good'] } },
    { name: 'LoRA : deux matrices minces', text: 'Pour apprendre un style à Stable Diffusion, réentraîner ses 860 millions de poids est trop lourd. <i>LoRA</i> gèle chaque matrice de poids W des couches d\'attention et entraîne à côté deux matrices minces, A et B, dont le produit a la taille de W. Exemple inventé en 4 × 4 : A est une colonne, B une ligne. Chaque case de A × B est un nombre de A fois un nombre de B : en haut à gauche 2 × 1 = <b>2</b>, troisième ligne et troisième colonne 1 × (−2) = <b>−2</b>.',
      show: ['w', 'a', 'b', 'ab'], cells: { a: all('ok', 1), b: all('ok', 4) }, badge: { b: 'B' },
      metrics: { 'Pièce': 'LoRA', 'Ce qui entre': 'A : 4 × 1, B : 1 × 4', 'Ce qui sort': 'A × B : 4 × 4' } },
    { name: 'Ajouter sans toucher à W', text: 'À l\'usage, la couche calcule avec <b>W + alpha × A × B</b> ; alpha règle la force. Avec alpha = 0,5, en haut à gauche : 3 + 0,5 × 2 = <b>4</b>. Le nombre de colonnes de A est le <i>rank</i> (rang) : 1 ici, 4 à 32 en vrai. Le compte pour une couche de 1 000 × 1 000 (taille inventée) au rang 8 : W a 1 000 000 de poids gelés, A et B en ont 1 000 × 8 + 8 × 1 000 = <b>16 000</b>, soit 1,6 %. D\'où des fichiers LoRA de 10 à 50 Mo, qu\'on charge par-dessus le modèle.',
      show: ['w', 'a', 'b', 'ab', 'wn'], cells: { a: all('ok', 1), b: all('ok', 4), wn: all('ok', 4) }, badge: { b: 'B' },
      metrics: { 'Pièce': 'LoRA, rang 8', 'Ce qui entre': '1 000 000 gelés', 'Ce qui sort': ['16 000 entraînés', 'good'] } },
  ],
}
}
