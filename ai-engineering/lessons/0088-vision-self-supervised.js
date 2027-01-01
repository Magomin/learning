// The scene of the lesson: learning from images without labels. SimCLR's loss (InfoNCE) worked by hand, then MAE's masking, then the linear probe.
// From the repo's lesson: 1.3 million ImageNet images for about 10 million dollars, 100 M unlabelled against 10 k labelled, the InfoNCE formula
// (cosine similarity / tau, softmax over the 2N - 1 other views, tau = 0.1 in SimCLR, batches of 512 to 8192), ln(31) = 3.43 for 16 pairs,
// MAE's 75 % mask (196 patches: 49 visible, 147 masked), and the linear-probe scores (SimCLR about 71 %, MAE 76 %, DINO 77 %, DINOv2 86 %).
// Invented here: the two images A and B and the angles of their four views (before training a1 0°, a2 120°, b1 60°, b2 180°; after a2 60°, b1 120°),
// tau = 0.5 to count by hand, and the 4 x 4 grid of patch brightness (row + column + 1).
// Computed: cos 120° = -0.5, cos 60° = 0.5, cos 180° = -1; before, scores -1, 1, -2, softmax 0.114, 0.844, 0.042, loss -ln(0.114) = 2.17;
// after, scores 1, -1, -2, softmax 0.844, loss 0.17; ln(3) = 1.10, ln(1023) = 6.93; 16 patches at 75 %: 12 hidden, 4 visible.
// The picture: an embedding is an arrow on the unit circle, the similarities a table, the softmax its bars, the patches a grid of numbers,
// the encoder a neuron, the two sets of images databases, the scores bars.
// Blue = what the model must bring together or reads (the two views of image A, the visible patches), yellow = the other image (the negatives),
// red = hidden, green = redrawn.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const rad = (deg) => deg * Math.PI / 180, tip = (deg, r = 1) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const HALF = { curve: Array.from({ length: 61 }, (_, i) => tip(i * 3)), dash: true, color: 'grey' }
const NAMES = ['a1', 'a2', 'b1', 'b2'], TINT = ['blue', 'blue', 'yellow', 'yellow']
// the four arrows at their angles, and the arc that measures the angle from a1 to a2
const views = (angles, arc) => [HALF, ...angles.flatMap((deg, n) => [{ arrow: [[0, 0], tip(deg)], color: TINT[n] }, say(tip(deg, 1.22)[0], tip(deg, 1.22)[1] + (deg % 180 ? 0 : 0.12), NAMES[n], TINT[n])]),
  ...(arc ? [{ curve: Array.from({ length: 21 }, (_, i) => tip(angles[1] * i / 20, 0.3)), color: 'blue' }, say(...tip(30, 0.55), `${angles[1]}°`, 'blue')] : [])]
const BEFORE = [0, 120, 60, 180], AFTER = [0, 60, 120, 180]
const cos = (a, b) => Math.round(Math.cos(rad(a - b)) * 1000) / 1000
const sims = (angles) => [['', ...NAMES], ...angles.map((a, r) => [NAMES[r], ...angles.map((b, c) => (r === c ? '–' : cos(a, b)))])]
// the softmax of row a1: the similarities to a2, b1, b2 divided by tau = 0.5
const softmax = (angles) => { const e = angles.slice(1).map((b) => Math.exp(cos(angles[0], b) / 0.5)), sum = e.reduce((s, v) => s + v, 0); return e.map((v) => v / sum) }
const probs = (angles) => softmax(angles).flatMap((p, n) => [{ bar: [0.7 + n * 1.1, p], color: n ? 'yellow' : 'blue', label: p.toFixed(2).replace('.', ','), width: 0.7 }, say(0.7 + n * 1.1, -0.13, ['a2 : positif', 'b1', 'b2'][n])])
const GRID = [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => r + c + 1))
const SEEN = ['0,1', '1,3', '2,0', '3,2']
const masked = GRID.map((row, r) => row.map((v, c) => (SEEN.includes(`${r},${c}`) ? v : '?')))
const tint = (state, keep) => Object.fromEntries(GRID.flatMap((row, r) => row.map((_, c) => `${r},${c}`)).filter(keep).map((cell) => [cell, state]))
const column = (x, value, label, name, below) => [{ bar: [x, value], label, width: 0.7 }, say(x, below, name)]
window.SCENE = {
  nodes: {
    free: { at: px(-130, 270), kind: 'database', label: 'Sans label' },
    labelled: { at: px(130, 270), kind: 'database', label: 'Avec label' },
    enc: { at: px(0, 440), kind: 'neuron', size: 1.5, label: 'Encoder' },
    ring: { at: px(0, 200), kind: 'chart', w: 6.8, h: 4.1, x: [-1.5, 1.5], y: [-0.35, 1.45], ticks: { x: [-1, 1] }, label: 'embeddings' },
    sim: { at: px(0, 440), kind: 'matrix', cw: 56, rows: sims(BEFORE), label: 'similarités' },
    probs: { at: px(0, 420), kind: 'chart', w: 6.8, h: 3, x: [0, 3.6], y: [0, 1.1], ticks: { y: [0.5, 1] }, label: 'softmax de la ligne a1' },
    chance: { at: px(0, 400), kind: 'chart', w: 8, h: 6, x: [0, 4], y: [0, 8], ticks: { y: [2, 4, 6] }, axes: { y: 'loss au hasard' } },
    one: { at: px(0, 340), kind: 'matrix', cw: 46, rows: GRID, label: '16 patches' },
    patches: { at: px(-140, 340), kind: 'matrix', cw: 30, rows: masked, label: '4 visibles' },
    enc2: { at: px(0, 320), kind: 'neuron', label: 'Encoder' },
    out: { at: px(140, 340), kind: 'matrix', cw: 30, rows: GRID, label: 'decoder : redessiné' },
    probe: { at: px(0, 400), kind: 'chart', w: 8, h: 6, x: [0, 4.8], y: [0, 105], ticks: { y: [50] }, axes: { y: '% juste' } },
  },
  links: [['free', 'enc'], ['labelled', 'enc'], ['patches', 'enc2'], ['enc2', 'out']],
  metrics: ['Famille', 'p du positif', 'Loss'],
  steps: [
    { name: 'Les labels sont le goulot', text: 'Entraîner un modèle de vision demande des images étiquetées à la main, et c\'est cher : le dépôt cite environ 10 millions de dollars pour les 1,3 million d\'images d\'ImageNet. Le <i>self-supervised learning</i> s\'en passe : on invente un exercice, la <i>pretext task</i>, dont la réponse est déjà dans l\'image. L\'<i>encoder</i> (le réseau qui transforme une image en vecteur, son <i>embedding</i>) s\'y entraîne sur des millions d\'images sans label ; il ne reste qu\'à le régler sur un petit lot étiqueté. On déroule à la main le premier exercice.',
      show: ['free', 'labelled', 'enc'], badge: { free: '100 M : pré-entraînement', labelled: '10 000 : réglage' }, state: { free: 'on' }, flow: [['free', 'enc']],
      metrics: { Famille: '–', 'p du positif': '–', Loss: '–' } },
    { name: 'Deux vues de la même image', text: '<i>SimCLR</i> : chaque image est déformée deux fois au hasard (recadrage, miroir, couleurs), ce qui donne deux <i>vues</i>. Exemple inventé : deux images A et B, donc quatre vues a1, a2, b1, b2. L\'encoder rend pour chacune un vecteur de longueur 1 : une flèche sur le cercle. La consigne : a1 et a2 viennent de la même image, leurs flèches doivent se coller ; celles de l\'autre image doivent s\'écarter. Au départ l\'encoder ne sait rien : a2 est loin de a1, b1 tout près.',
      show: ['ring'], chart: { ring: views(BEFORE) },
      metrics: { Famille: 'SimCLR' } },
    { name: 'Mesurer : la similarité', text: 'La <i>cosine similarity</i> de deux flèches de longueur 1 est le cosinus de l\'angle entre elles : 1 si elles se confondent, 0 à angle droit, −1 si elles s\'opposent. a1 et a2 sont à 120° : <b>−0,5</b>. a1 et b1 à 60° : 0,5. a1 et b2 à 180° : −1. C\'est la ligne a1 du tableau ; une vue n\'est jamais comparée à elle-même.',
      show: ['ring', 'sim'], chart: { ring: views(BEFORE, true) }, cells: { sim: { '1,2': 'on' } } },
    { name: 'InfoNCE : retrouver le positif', text: 'Pour a1, a2 est le <i>positif</i> ; b1 et b2 sont les <i>négatifs</i>. On divise chaque similarité par une <i>temperature</i> τ (ici 0,5 pour compter de tête ; SimCLR prend 0,1) : −1, 1, −2. Puis un softmax : e<sup>score</sup> divisé par la somme des e<sup>score</sup>, avec e ≈ 2,718. Pour a2 : 0,368 / (0,368 + 2,718 + 0,135) = <b>0,11</b>. La loss est −ln(0,11) = <b>2,17</b> (ln, le logarithme naturel) : une cross-entropy dont la bonne réponse est le positif. C\'est la loss <i>InfoNCE</i>.',
      show: ['ring', 'probs'], chart: { ring: views(BEFORE, true), probs: probs(BEFORE) },
      metrics: { 'p du positif': ['0,11', 'bad'], Loss: ['2,17', 'bad'] } },
    { name: 'Après entraînement', text: 'La descente de gradient tourne les flèches pour faire baisser cette loss. Après entraînement (toujours inventé) : a2 à 60° de a1, b1 à 120°, b2 à 180°. Similarités 0,5, −0,5 et −1 ; divisées par τ : 1, −1, −2. Softmax pour a2 : 2,718 / 3,221 = <b>0,84</b>, loss −ln(0,84) = <b>0,17</b>. Personne n\'a dit ce que montrent les images : l\'encoder a appris à reconnaître une image sous ses déformations.',
      show: ['ring', 'probs'], chart: { ring: views(AFTER, true), probs: probs(AFTER) },
      metrics: { 'p du positif': ['0,84', 'good'], Loss: ['0,17', 'good'] } },
    { name: 'Il faut beaucoup de négatifs', text: 'Avec N images par batch il y a 2N vues, donc 2N − 1 candidats pour chaque vue. Un encoder qui ne sait rien donne la même similarité à tous : le positif reçoit 1 / (2N − 1), et la loss vaut ln(2N − 1). Deux images : 1 chance sur 3, loss 1,10 ; l\'exercice est trop facile, on le réussit sans rien comprendre. 512 images : 1 chance sur 1 023, loss 6,93 ; il faut des détails fins pour s\'en sortir. C\'est pourquoi SimCLR demande des batchs de 512 à 8 192 images.',
      show: ['chance'], chart: { chance: [...column(0.7, Math.log(3), '1,10', 'N = 2', -0.55), ...column(2, Math.log(31), '3,43', 'N = 16', -0.55), ...column(3.3, Math.log(1023), '6,93', 'N = 512', -0.55)] },
      metrics: { 'p du positif': '1 / (2N − 1)', Loss: 'ln(2N − 1)' } },
    { name: 'MAE : cacher un patch', text: 'Autre exercice, le <i>MAE</i> (<i>masked autoencoder</i>) : on découpe l\'image en <i>patches</i> (petits carrés), on en cache, et le modèle doit redessiner les pixels cachés. Image inventée : 16 patches, la luminosité de chacun. Cache-en un seul : ses voisins valent 3 et 5 à gauche et à droite, 3 et 5 en haut et en bas. Leur moyenne, 4, est la bonne réponse. Dans une image, un patch se devine par ses voisins, sans rien comprendre de ce qu\'elle montre.',
      show: ['one'], rows: { one: GRID.map((row, r) => row.map((v, c) => (r === 1 && c === 2 ? '?' : v))) }, cells: { one: { '1,2': 'hot', '1,1': 'on', '1,3': 'on', '0,2': 'on', '2,2': 'on' } },
      metrics: { Famille: 'MAE', 'p du positif': '–', Loss: '–' } },
    { name: 'MAE : cacher 75 %', text: 'MAE cache donc <b>75 %</b> des patches : ici 12 sur 16, il en reste 4. Plus de voisin à recopier : pour redessiner, il faut avoir compris l\'image. L\'encoder ne lit que les patches visibles, quatre fois moins de calcul ; un petit <i>decoder</i> redessine le reste, et la loss est l\'écart au carré entre pixels redessinés et vrais pixels, sur les seuls patches cachés. Sur une image de 196 patches : 49 visibles, 147 cachés. Après l\'entraînement on jette le decoder et on garde l\'encoder.',
      show: ['patches', 'enc2', 'out'], cells: { patches: { ...tint('hot', (cell) => !SEEN.includes(cell)), ...tint('on', (cell) => SEEN.includes(cell)) }, out: tint('ok', (cell) => !SEEN.includes(cell)) },
      badge: { enc2: 'lit 4 patches' }, flow: [['patches', 'enc2', 'out']] },
    { name: 'Noter l\'encoder : linear probe', text: 'Comment savoir si l\'encoder a appris quelque chose ? <i>Linear probe</i> : on gèle l\'encoder et on entraîne par-dessus une seule couche linéaire, avec des labels. Elle ne peut que trier ce que l\'encoder a déjà extrait : sa note mesure l\'encoder seul. Sur ImageNet, chiffres du dépôt : SimCLR 71 %, MAE 76 %, DINO 77 %, DINOv2 86 %. DINO est la troisième famille : un réseau <i>student</i> apprend à donner la même sortie qu\'un <i>teacher</i>, qui est une moyenne lente du student lui-même.',
      show: ['probe'], chart: { probe: [...column(0.7, 71, '71 %', 'SimCLR', -7), ...column(1.8, 76, '76 %', 'MAE', -7), ...column(2.9, 77, '77 %', 'DINO', -7), ...column(4, 86, '86 %', 'DINOv2', -7)] },
      metrics: { Famille: 'les trois' } },
  ],
}
}
