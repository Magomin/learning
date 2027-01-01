// The scene of the lesson: CLIP, an image and sentences placed as arrows in one shared plane, then the table that trains it.
// From the repo's lesson: two encoders ending in vectors of length 1, cosine similarity, zero-shot = one prompt per class then the
// largest similarity, the × 100 before the softmax of its OpenCLIP example, the N × N table whose diagonal holds the true pairs,
// the loss = cross-entropy over the rows and over the columns, averaged, the temperature 0.07 (so a scale of 1 / 0.07 = 14.3).
// Every figure is an invented example (real CLIP vectors have 512 or 1024 numbers, here 2), recomputed with node:
//   image (0.6, 0.8) · dog (0.8, 0.6) = 0.96 · cat (−0.28, 0.96) = 0.60 · car (0.8, −0.6) = 0 · bird (−0.96, 0.28) = −0.352
//   softmax of 0.96, 0.60, 0, −0.352 → 0.43, 0.30, 0.16, 0.11 ; of the same × 100 → 1.00, 0, 0, 0
//   table before training (scale 10, invented for round figures): row « img chien » 2, 3, 1 → softmax 0.24, 0.67, 0.09 → loss 1.41 ;
//     column « txt chien » 2, 1, 3 → 0.24, 0.09, 0.67 → loss 1.41 ; rows 1.74, columns 1.81, whole loss 1.78 ; ln 3 = 1.10
//   table after training: row 9, 2, 1 → 0.999 → loss 0.001 ; whole loss 0.003
// Blue = the image's vector, yellow = a sentence's vector, green = the pair that goes together, red = a pair that does not.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',').replace('-', '−')
const IMG = [0.6, 0.8], TXT = { dog: [0.8, 0.6], cat: [-0.28, 0.96], car: [0.8, -0.6], bird: [-0.96, 0.28] }
const cos = (t) => IMG[0] * t[0] + IMG[1] * t[1]
const circle = { curve: Array.from({ length: 73 }, (_, i) => [Math.cos(i / 36 * Math.PI), Math.sin(i / 36 * Math.PI)]), dash: true, color: 'grey' }
const image = { arrow: [[0, 0], IMG], color: 'blue', label: 'image' }
const text = (word, color = 'yellow', label = `${word} ${fr(cos(TXT[word]))}`) => ({ arrow: [[0, 0], TXT[word]], color, label })
const softmax = (row) => row.map((v) => Math.exp(v) / row.reduce((sum, w) => sum + Math.exp(w), 0))
const BEFORE = [[0.2, 0.3, 0.1], [0.1, 0, 0.2], [0.3, 0.1, 0.2]], AFTER = [[0.9, 0.2, 0.1], [0.1, 0.8, 0.3], [0.2, 0.1, 0.9]]
const table = (m) => [['', 'txt chien', 'txt chat', 'txt auto'], ...m.map((row, i) => [['img chien', 'img chat', 'img auto'][i], ...row])]
const CAPTIONS = ['chien', 'chat', 'auto']
// three bars: what one line of the table gives once multiplied by 10 and passed through softmax; `right` is the true pair
const bars = (values, right) => [
  ...softmax(values.map((v) => v * 10)).map((p, i) => ({ bar: [i + 1, p], width: 0.5, color: i === right ? 'green' : 'red', label: p > 0.99 ? '0,999' : fr(p) })),
  ...CAPTIONS.map((n, i) => ({ text: [i + 1, -0.1], label: n }))]
const SIMS = ['dog', 'cat', 'car', 'bird'].map((w) => cos(TXT[w]))
const duel = [
  ...softmax(SIMS).map((p, i) => ({ bar: [i + 0.75, p], width: 0.4, color: 'grey', label: fr(p) })),
  ...softmax(SIMS.map((v) => v * 100)).map((p, i) => ({ bar: [i + 1.25, p], width: 0.4, color: 'green', label: fr(p) })),
  ...['dog', 'cat', 'car', 'bird'].map((n, i) => ({ text: [i + 1, -0.1], label: n })),
  { text: [4.55, 0.9], label: 'gris : sans échelle', anchor: 'end' }, { text: [4.55, 0.75], label: 'vert : × 100', anchor: 'end', color: 'green' }]
const sentence = (w) => [`a photo of a ${w}`]
window.SCENE = {
  nodes: {
    img: { at: px(-125, -40), kind: 'matrix', cw: 34, rows: [[200, 180, 60], [190, 120, 50], [90, 80, 40]], label: 'image : pixels' },
    txt: { at: px(125, -55), kind: 'token', text: 'a photo of a dog', color: 'yellow' },
    p3: { at: px(120, -40), kind: 'matrix', cw: 170, rows: ['dog', 'cat', 'car'].map(sentence), label: '3 prompts' },
    p4: { at: px(120, -40), kind: 'matrix', cw: 170, rows: ['dog', 'cat', 'car', 'bird'].map(sentence), label: '4 prompts' },
    plan: { at: px(0, 330), kind: 'chart', w: 6.9, h: 6, x: [-1.15, 1.15], y: [-0.85, 1.15], ticks: { x: [-1, 1] }, draw: [] },
    probs: { at: px(0, 330), kind: 'chart', w: 6.9, h: 5, x: [0.4, 4.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, draw: [] },
    table: { at: px(0, 90), kind: 'matrix', cw: 80, rows: table(BEFORE), label: 'similarités du batch' },
    line: { at: px(0, 340), kind: 'chart', w: 6.9, h: 4.4, x: [0.4, 3.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, draw: [] },
  },
  links: [['img', 'plan', false, 'image encoder'], ['txt', 'plan', false, 'text encoder'], ['p3', 'plan', false, 'text encoder'], ['p4', 'plan', false, 'text encoder']],
  metrics: ['Similarité', 'Réponse', 'Loss'],
  steps: [
    { name: 'Deux encodeurs, un seul plan', text: 'Un classifieur classique ne connaît que ses étiquettes : 1000 classes apprises, pas une de plus. CLIP fait autrement, avec deux réseaux. L\'<i>image encoder</i> transforme une image en vecteur (une liste de nombres, dessinée ici comme une flèche). Le <i>text encoder</i> transforme une phrase en vecteur <b>du même espace</b>. Une image et une phrase deviennent deux flèches qu\'on peut comparer. (Vrai CLIP : 512 ou 1024 nombres par vecteur ; ici 2, un exemple inventé.)',
      show: ['img', 'txt', 'plan'], chart: { plan: [image, text('dog', 'yellow', 'phrase')] },
      metrics: { 'Similarité': '–', 'Réponse': '–', Loss: '–' } },
    { name: 'Comparer : le cosine', text: 'Les deux encodeurs ramènent chaque flèche à la longueur 1 : toutes finissent sur le cercle. Il ne reste que leur direction. Leur ressemblance est le <i>dot product</i> (on multiplie nombre à nombre, puis on additionne) : 0,6 × 0,8 + 0,8 × 0,6 = <b>0,96</b>. Entre flèches de longueur 1, ce nombre s\'appelle la <i>cosine similarity</i> : 1 si elles pointent pareil, 0 si elles sont à angle droit, −1 si elles s\'opposent.',
      show: ['img', 'txt', 'plan'], chart: { plan: [circle, image, text('dog', 'green', 'phrase : 0,96')] },
      metrics: { 'Similarité': ['0,96', 'good'] } },
    { name: 'Zero-shot : une phrase par classe', text: 'Pour classer l\'image, on écrit un <i>prompt</i> (une phrase) par classe et on encode les trois. Trois flèches, trois similarités avec l\'image : dog <b>0,96</b>, cat 0,60, car 0. On garde la plus grande : « dog ». C\'est le <i>zero-shot</i> : aucune image étiquetée de chien, de chat ou de voiture n\'a servi à régler ce classifieur.',
      show: ['img', 'p3', 'plan'], cells: { p3: { '0,0': 'ok' } }, chart: { plan: [circle, image, text('cat'), text('car'), text('dog', 'green')] },
      metrics: { 'Similarité': '0,96 · 0,60 · 0', 'Réponse': ['dog', 'good'] } },
    { name: 'Une classe de plus : une phrase de plus', text: 'Il manque « oiseau » ? On ajoute une ligne, « a photo of a bird », et le text encoder donne sa flèche. Ni nouvelle donnée, ni réentraînement : le vocabulaire est <b>ouvert</b>. Pour cette image, bird obtient −0,35 : sa flèche part presque à l\'opposé, et dog reste en tête.',
      show: ['img', 'p4', 'plan'], cells: { p4: { '0,0': 'ok', '3,0': 'on' } }, chart: { plan: [circle, image, text('cat'), text('car'), text('bird'), text('dog', 'green')] },
      metrics: { 'Similarité': '0,96 · 0,60 · 0 · −0,35' } },
    { name: 'Des similarités aux probabilités', text: 'Le <i>softmax</i> change des notes en probabilités qui font 1 au total (e<sup>note</sup> pour chacune, divisé par leur somme). Mais un cosine reste entre −1 et 1 : des notes aussi serrées donnent 0,43, 0,30, 0,16 et 0,11, comme si le modèle hésitait. On multiplie donc les similarités par une échelle avant : × 100 dans l\'exemple du dépôt. 96 contre 60 : dog prend <b>1,00</b>.',
      show: ['img', 'p4', 'probs'], cells: { p4: { '0,0': 'ok' } }, chart: { probs: duel },
      metrics: { 'Réponse': ['dog : 1,00', 'good'] } },
    { name: 'Entraîner : un batch, une table', text: 'D\'où vient cet espace commun ? De 400 millions d\'images du web avec leur légende. On prend un <i>batch</i> (un paquet) de paires, ici 3, et on calcule la similarité de chaque image avec chaque légende : une table 3 × 3. La <b>diagonale</b> (en vert) contient les vraies paires, les 6 autres cases les fausses. Avant l\'entraînement tout se ressemble : 0,2 pour le chien et sa légende, 0,3 pour le chien et la légende du chat.',
      show: ['table'], cells: { table: { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok' } }, badge: { table: '3 vraies paires sur 9' },
      metrics: { 'Similarité': '0,2 sur la diagonale', 'Réponse': '–', Loss: '–' } },
    { name: 'La loss d\'une ligne', text: 'Chaque ligne est un petit classement : « quelle légende va avec cette image ? ». Ligne du chien : 0,2, 0,3, 0,1, fois l\'échelle (10 ici, pour des chiffres ronds) : 2, 3, 1. Softmax : 0,24, 0,67, 0,09. La <i>cross-entropy</i> lit la probabilité de la bonne légende : −ln(0,24) = <b>1,41</b> (ln à la calculatrice). Le modèle met 67 % sur la légende du chat : la loss est haute.',
      show: ['table', 'line'], cells: { table: { '1,1': 'ok', '1,2': 'hot', '1,3': 'hot' } }, chart: { line: [...bars(BEFORE[0], 0), { text: [3.55, 1.1], label: 'légendes · loss 1,41', anchor: 'end' }] },
      metrics: { 'Réponse': ['chat : 0,67', 'bad'], Loss: ['1,41', 'bad'] } },
    { name: 'Dans les deux sens', text: 'Chaque colonne pose la question inverse : « quelle image va avec cette légende ? ». Colonne « txt chien » : 2, 1, 3, donc 0,24 pour la bonne image, loss 1,41 aussi. La loss de CLIP est la moyenne des deux sens : les 3 lignes (1,74) et les 3 colonnes (1,81), soit <b>1,78</b>. Sans le sens des colonnes, chercher une image à partir d\'un texte marcherait mal.',
      show: ['table', 'line'], cells: { table: { '1,1': 'ok', '2,1': 'hot', '3,1': 'hot' } }, chart: { line: [...bars(BEFORE.map((row) => row[0]), 0), { text: [3.55, 1.1], label: 'images · loss 1,41', anchor: 'end' }] },
      metrics: { 'Réponse': ['auto : 0,67', 'bad'], Loss: ['1,78', 'bad'] } },
    { name: 'Après l\'entraînement', text: 'La descente de gradient règle les deux encodeurs pour faire baisser cette loss. Un seul moyen : monter la diagonale et baisser le reste, donc rapprocher chaque image de sa légende et l\'éloigner des autres. Ligne du chien : 9, 2, 1, softmax <b>0,999</b> pour la bonne légende. Loss totale : 0,003. C\'est ce tri, répété sur 400 millions de paires, qui range images et phrases dans le même espace.',
      show: ['table', 'line'], rows: { table: table(AFTER) }, cells: { table: { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok' } }, chart: { line: [...bars(AFTER[0], 0), { text: [3.55, 1.1], label: 'légendes · loss 0,001', anchor: 'end' }] },
      metrics: { 'Similarité': ['0,9 sur la diagonale', 'good'], 'Réponse': ['chien : 0,999', 'good'], Loss: ['0,003', 'good'] } },
  ],
}
}
