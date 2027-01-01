// The scene of the lesson: two ways to add something to a frozen image model without breaking it, ControlNet and LoRA,
// both built on the same trick: the added part is multiplied by something that starts at zero.
// From the repo's lesson: ControlNet (the encoder half of the U-Net cloned, the original frozen, the clone reads a guide image, its outputs
// are added through a layer that starts at zero), several ControlNets added with weights whose sum stays near 1, LoRA as W + alpha x B x A
// with B of d x r and A of r x d, 2 x d x r weights instead of d x d, the case d = 640, r = 16 (20 480 against 409 600, 20 times fewer, recomputed),
// alpha from 0.5 to 1.5, files of 20 to 200 MB against 5 GB.
// From the repo's code (read, not run): the toy ControlNet out = x + gate x w x c with the gate at 0 and the target x + 0.7 x c, its two slopes
// 2 x err x w x c and 2 x err x gate x c; B starting at zero and A at random; « a LoRA needs a rank at least that of the change ».
// Invented here: x = 2, c = 1, w = 0.5, the learning rate 0.1 (the code draws w at random and uses 0.03), and so the whole curve of gate x w,
// computed below by the same rule; the vectors of the two ControlNets; every number of W, A and B.
// The picture: the prompt as tokens, the guide image as a grid of 0 and 1, the networks as neurons, the gate's opening as a curve, the weights as matrices.
// Grey = frozen, blue = what is added and trained, red = what is zero at the start, green = the result.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const all = (tint, n) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`*,${c}`, tint]))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const EDGES = ['·111·', '1···1', '1···1', '1···1', '·111·'].map((row) => [...row])
// the toy ControlNet: the push is gate x w, trained towards 0.7
const RAMP = [[0, 0]]
for (let g = 0, w = 0.5, n = 1; n <= 40; n++) { const e = g * w - 0.7; [g, w] = [g - 0.1 * 2 * e * w, w - 0.1 * 2 * e * g]; RAMP.push([n, g * w]) }
const at = (n, label) => ({ dot: RAMP[n], color: 'blue', r: 5, label })
const W = [[1, 0, 2], [0, 1, 1], [2, 1, 0]], A = [1, 0, -1], B = [2, 0, 1], A2 = [A, [0, 1, 0]], B2 = [[2, 0], [0, 3], [1, 0]]
const BA = B.map((b) => A.map((a) => b * a || 0)), WN = W.map((row, r) => row.map((v, c) => v + BA[r][c]))
const BA2 = B2.map((b) => [0, 1, 2].map((c) => b[0] * A2[0][c] + b[1] * A2[1][c] || 0))
const ZERO = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
const m = (x, y, rows, cw, label) => ({ at: px(x, y), kind: 'matrix', cw, rows, label })
window.SCENE = {
  nodes: {
    woman: { at: px(-168, 40), kind: 'token', text: 'woman' },
    dress: { at: px(-82, 40), kind: 'token', text: 'dress' },
    dog: { at: px(-4, 40), kind: 'token', text: 'dog' },
    guide: m(120, 160, EDGES, 24, 'image-guide'),
    base: { at: px(-75, 250), kind: 'neuron', size: 1.2, color: 'grey', label: 'U-Net gelé' },
    copy: { at: px(120, 250), kind: 'neuron', color: 'blue', label: 'copie' },
    img: { at: px(-75, 430), kind: 'screen', color: 'green', label: 'image' },
    tx: m(-90, 120, [[2]], 50), tc: m(90, 120, [[1]], 50),
    fb: { at: px(-90, 210), kind: 'neuron', color: 'grey', label: 'base' },
    fs: { at: px(90, 210), kind: 'neuron', color: 'blue', label: 'copie' },
    gate: m(90, 335, [[0]], 50, 'porte'),
    to: m(0, 440, [[2]], 60, 'sortie'),
    ramp: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0, 43], y: [0, 0.88], ticks: { x: [10, 20, 30, 40], y: [0.7] }, axes: { x: 'pas', y: 'porte × w' } },
    h5: m(0, 110, [[2, -1]], 50, 'U-Net gelé'),
    a5: m(-95, 240, [[1, 2]], 50, 'profondeur'), b5: m(95, 240, [[1, 1]], 50, 'pose'),
    o5: m(0, 380, [[3, 0.6]], 56, 'somme'),
    w: m(-135, 300, W, 34, 'W gelée'),
    b: m(-15, 300, B.map((v) => [v]), 34, 'B'),
    a: m(110, 170, [A], 34),
    ba: m(110, 300, BA, 34, 'B × A'),
    wn: m(0, 450, WN, 38, 'W + B × A'),
    b2: m(-15, 300, B2, 34, 'B'),
    a2: m(110, 170, A2, 34),
    ba2: m(110, 300, BA2, 34, 'B × A'),
    count: { at: px(0, 400), kind: 'chart', w: 8, h: 6.2, x: [0.3, 2.7], y: [0, 470000] },
  },
  links: [['woman', 'base'], ['dress', 'base'], ['dog', 'base'], ['guide', 'copy'], ['copy', 'base'], ['base', 'img'],
    ['tx', 'fb'], ['tc', 'fs'], ['fb', 'to'], ['fs', 'gate'], ['gate', 'to'], ['h5', 'o5'], ['a5', 'o5'], ['b5', 'o5']],
  metrics: ['Ce qu\'on ajoute', 'Au départ', 'Résultat'],
  steps: [
    { name: 'Le texte ne dit pas où', text: 'Rappel : dans Stable Diffusion, un réseau, le <i>U-Net</i>, fabrique l\'image en lisant le <i>prompt</i> (le texte demandé). Mais « a woman in a red dress walking a dog » ne dit ni où est le chien, ni la pose de la femme, ni l\'angle de la rue : le modèle choisit au hasard. Et réentraîner ses milliards de poids pour chaque besoin est hors de prix. Cette leçon : deux façons d\'<b>ajouter</b> quelque chose à un modèle gelé, sans le casser.',
      show: ['woman', 'dress', 'dog', 'base', 'img'],
      metrics: { 'Ce qu\'on ajoute': 'rien', 'Au départ': '–', 'Résultat': ['pose au hasard', 'bad'] } },
    { name: 'ControlNet : une copie qui lit un guide', text: '<i>ControlNet</i> gèle le U-Net et <b>copie</b> sa première moitié, celle qui lit et compresse (l\'<i>encoder</i>). La copie reçoit en plus une image-guide : des contours (ici une grille où 1 = un trait), une carte de profondeur ou un squelette de pose. Ce qu\'elle calcule est <b>ajouté</b> à ce que calcule l\'original. Seule la copie s\'entraîne, sur des triplets (prompt, guide, image). Le texte dit quoi, le guide dit où.',
      show: ['woman', 'dress', 'dog', 'base', 'img', 'guide', 'copy'], lit: ['copy>base'], link: { 'copy>base': 'ajout' },
      metrics: { 'Ce qu\'on ajoute': 'une copie', 'Résultat': 'pose imposée' } },
    { name: 'Une porte qui démarre à zéro', text: 'Danger : une copie pas encore entraînée ajouterait n\'importe quoi au modèle. Alors son ajout passe par une <b>porte</b> qui démarre à 0 (dans ControlNet, une <i>zero convolution</i> : une petite couche dont tous les poids valent 0 au départ). Le modèle jouet du dépôt : la base gelée rend x, la copie rend w × c, où c est le guide, et <b>sortie = x + porte × w × c</b>. Avec x = 2, c = 1, w = 0,5 (inventés) : 2 + 0 × 0,5 × 1 = <b>2</b>. Le modèle est intact.',
      show: ['tx', 'tc', 'fb', 'fs', 'gate', 'to'], cells: { to: { '0,0': 'ok' }, gate: { '0,0': 'hot' } }, badge: { tx: 'x', tc: 'guide c' },
      metrics: { 'Ce qu\'on ajoute': 'porte × w × c', 'Au départ': ['porte = 0', 'good'], 'Résultat': 'sortie 2, inchangée' } },
    { name: 'L\'entraînement ouvre la porte', text: 'On veut maintenant que le guide compte : cible = x + 0,7 × c = 2,7. Erreur = sortie − cible = 2 − 2,7 = −0,7. La pente de la porte vaut 2 × erreur × w × c = 2 × (−0,7) × 0,5 = −0,7 ; avec un <i>learning rate</i> (la taille du pas) de 0,1 : porte = 0 − 0,1 × (−0,7) = <b>0,07</b>. La pente de w vaut 2 × erreur × porte × c = <b>0</b> : tant que la porte est fermée, la copie ne bouge pas. Puis les deux montent ensemble et porte × w arrive à 0,7 en une quarantaine de pas.',
      show: ['ramp'], chart: { ramp: [{ seg: [[0, 0.7], [43, 0.7]], dash: true, color: 'green' }, say(42, 0.745, 'cible 0,7', 'green', 'end'), { curve: RAMP, color: 'blue' }, at(0), at(1), at(10, '0,44'), at(20), at(40), say(3, 0.1, 'pas 1 : 0,035', 'blue', 'start')] },
      metrics: { 'Au départ': 'porte = 0', 'Résultat': ['porte × w = 0,7', 'good'] } },
    { name: 'Deux guides : on dose', text: 'Plusieurs ControlNets s\'additionnent, chacun avec un poids. Exemple inventé sur deux nombres : le U-Net gelé calcule [2 ; −1], le ControlNet de profondeur [1 ; 2], celui de pose [1 ; 1]. Avec les poids 0,6 et 0,4 : 2 + 0,6 × 1 + 0,4 × 1 = <b>3</b> et −1 + 0,6 × 2 + 0,4 × 1 = <b>0,6</b>. Avec 1 et 1, on aurait [4 ; 2] : le modèle est poussé trop loin et l\'image se déforme. Le réglage sûr du dépôt : une somme des poids proche de 1.',
      show: ['h5', 'a5', 'b5', 'o5'], cells: { a5: all('on', 2), b5: all('on', 2), o5: all('ok', 2) }, badge: { a5: '0,6 ×', b5: '0,4 ×' },
      metrics: { 'Ce qu\'on ajoute': '2 ControlNets', 'Au départ': 'poids 0,6 et 0,4', 'Résultat': '[3 ; 0,6]' } },
    { name: 'LoRA : le même départ à zéro', text: 'Pour apprendre un style ou un visage, on ajoute cette fois aux <b>poids</b>. La <a href="0082-stable-diffusion.html">leçon sur Stable Diffusion</a> l\'a montré : <i>LoRA</i> gèle une matrice de poids W et entraîne deux matrices minces dont le produit a la taille de W. Le dépôt les note B (une colonne) et A (une ligne). Ce qu\'on n\'avait pas vu : A démarre au hasard et <b>B à zéro</b>. Donc B × A = 0 et W + B × A = W. Comme la porte : rien ne casse au départ.',
      show: ['w', 'b', 'a', 'ba'], rows: { b: [[0], [0], [0]], ba: ZERO }, cells: { b: all('hot', 1), ba: all('hot', 3), a: all('on', 3) }, badge: { a: 'A' },
      metrics: { 'Ce qu\'on ajoute': 'B × A', 'Au départ': ['B = 0', 'good'], 'Résultat': 'W inchangée' } },
    { name: 'Après l\'entraînement : rang 1', text: 'L\'entraînement remplit B : disons [2 ; 0 ; 1] (inventé). Chaque ligne de B × A est la ligne A multipliée par un nombre de B : en haut 2 × [1 ; 0 ; −1] = <b>[2 ; 0 ; −2]</b>, au milieu 0, en bas 1 × A. La couche calcule avec W + alpha × B × A ; alpha règle la force, ici 1 : en haut à gauche 1 + 2 = <b>3</b>. Poids entraînés : 3 + 3 = 6 au lieu de 9. Une seule colonne dans B : c\'est un LoRA de <i>rank</i> (rang) 1.',
      show: ['w', 'b', 'a', 'ba', 'wn'], cells: { b: all('on', 1), a: all('on', 3), ba: all('on', 3), wn: all('ok', 3) }, badge: { a: 'A' },
      metrics: { 'Au départ': '–', 'Résultat': '6 poids entraînés' } },
    { name: 'Le rang limite ce qu\'on apprend', text: 'Au rang 1, toutes les lignes de B × A sont des multiples de la même ligne A. Si le changement voulu contient en plus la ligne [0 ; 3 ; 0], qui n\'est pas un multiple de [1 ; 0 ; −1], aucun B ne peut la produire. Il faut un rang 2 : une deuxième ligne dans A, [0 ; 1 ; 0], et une deuxième colonne dans B. Ligne du milieu : 0 × [1 ; 0 ; −1] + 3 × [0 ; 1 ; 0] = <b>[0 ; 3 ; 0]</b>. Le rang doit être au moins celui du changement à apprendre. (Ici B et A font 12 poids, plus que les 9 de W : LoRA ne paie que sur de grandes matrices.)',
      show: ['w', 'b2', 'a2', 'ba2'], cells: { b2: all('on', 2), a2: all('on', 3), ba2: { '0,*': 'on', '2,*': 'on', '1,*': 'ok' } }, badge: { a2: 'A' },
      metrics: { 'Ce qu\'on ajoute': 'B × A, rang 2', 'Résultat': '12 poids entraînés' } },
    { name: 'Le compte en vrai', text: 'B fait d × r et A fait r × d : 2 × d × r poids au lieu de d × d. L\'exemple du dépôt, une couche d\'attention de SDXL : d = 640, r = 16. W : 640 × 640 = <b>409 600</b> poids gelés. LoRA : 2 × 640 × 16 = <b>20 480</b>, soit 20 fois moins. Sur tout le modèle, un fichier de 20 à 200 Mo à côté d\'une base de 5 Go. Plusieurs LoRA s\'additionnent sur la même W, chacun avec son alpha, à garder entre 0,5 et 1,5.',
      show: ['count'], chart: { count: [{ bar: [1, 409600], color: 'grey', width: 0.7, label: '409 600' }, { bar: [2, 20480], color: 'blue', width: 0.7, label: '20 480' },
        say(1, -25000, 'W gelée'), say(2, -25000, 'B et A', 'blue'), say(1, -62000, '640 × 640'), say(2, -62000, '2 × 640 × 16', 'blue'), say(2, 130000, '20 fois moins', 'blue')] },
      metrics: { 'Ce qu\'on ajoute': 'B × A, rang 16', 'Au départ': 'B = 0', 'Résultat': ['20 480 sur 409 600', 'good'] } },
  ],
}
}
