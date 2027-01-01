// The scene of the lesson: rectified flow worked by hand on an image of two pixels (a point of the plane), then the network that runs it, a DiT.
// From the repo's lesson: x_t = (1 − t) × image + t × noise, the target velocity = noise − image, the MSE loss, the Euler step x ← x − dt × v,
// the patch → token → blocks → unpatchify pipeline, AdaLN = norm(x) × (1 + scale) + shift with scale, shift and gate starting at 0,
// and the step counts quoted in the text (1000 for DDPM, 20 to 30 Euler steps, 1 to 4 for distilled models).
// Invented here: the images A = (3, 1) and B = (1, 4), the noise (−1, −1), the network's answer (−3.6, −2.2), the 4 × 4 image X0 and its noise EPS,
// the normalised token [1, −1] with scale 0.5 and shift 0.2. Every other figure is computed from them.
// Steps 5 and 6 (two images) are not in the repo's lesson: the path is the one of an ideal network, whose answer at (x, t) is the average velocity
// of the lines through x, v = (x − m) / t, m being the average of A and B weighted by how likely each is to have led to x (ideal() below).
// The picture: the images, the noise and the paths as points and arrows on a chart; the 4 × 4 image and a token as numbers between brackets; patches as tokens.
// Blue = an image, red = the noise, green = what the network answers or generates, yellow = the time t, grey = what is only a landmark.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const A = [3, 1], B = [1, 4], E = [-1, -1], MEAN = [2, 2.5]
const at = (t) => [(1 - t) * A[0] + t * E[0], (1 - t) * A[1] + t * E[1]]
const ideal = (steps) => {
  let x = [...E], t = 1
  const path = [x]
  for (let n = 0; n < steps; n++, t -= 1 / steps) {
    const w = (img) => Math.exp(-((x[0] - (1 - t) * img[0]) ** 2 + (x[1] - (1 - t) * img[1]) ** 2) / (2 * t * t)), wa = w(A) / (w(A) + w(B))
    const m = [wa * A[0] + (1 - wa) * B[0], wa * A[1] + (1 - wa) * B[1]]
    x = [x[0] - (x[0] - m[0]) / t / steps, x[1] - (x[1] - m[1]) / t / steps]
    path.push(x)
  }
  return path
}
const PATH = ideal(4)
const r2 = (v) => Math.round(v * 100) / 100 || 0
const X0 = [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]]
const EPS = [[-0.6, 0.2, 0.4, -0.8], [1, -1.4, 1.2, 0.4], [-0.8, 0.4, -0.2, 0.2], [1.2, -0.4, -0.6, 1]]
const XT = X0.map((row, r) => row.map((v, c) => r2(0.75 * v + 0.25 * EPS[r][c]))), V = X0.map((row, r) => row.map((v, c) => r2(EPS[r][c] - v)))
const patch1 = (tint) => ({ '0,0': tint, '0,1': tint, '1,0': tint, '1,1': tint })
const imgA = (label = 'image, t = 0') => [{ dot: A, color: 'blue' }, { text: [3.2, 1.6], label, color: 'blue' }]
const noise = (label = 'bruit, t = 1') => [{ dot: E, color: 'red' }, { text: [-1.15, -1.65], label, color: 'red' }]
const LINE = { seg: [A, E], color: 'grey', dash: true }
const two = [{ seg: [A, B], color: 'grey', dash: true }, { dot: A, color: 'blue' }, { text: [3.2, 1.6], label: 'image A', color: 'blue' }, { dot: B, color: 'blue' }, { text: [1.25, 4.05], label: 'image B (1 ; 4)', color: 'blue', anchor: 'start' },
  { dot: MEAN, color: 'grey' }, { text: [2.2, 2.55], label: 'moyenne (2 ; 2,5)', color: 'grey', anchor: 'start' }, ...noise('bruit')]
window.SCENE = {
  nodes: {
    plan: { at: px(0, 0), kind: 'chart', w: 9, h: 5.2, x: [-2, 4.5], y: [-2, 4.9], ticks: { x: [1, 2, 3], y: [1, 2.5, 4] }, axes: { x: 'pixel 1', y: 'pixel 2' } },
    xt: { at: px(-105, -150), kind: 'matrix', cw: 40, rows: XT, label: 'image bruitée' },
    p1: { at: px(20, -200), kind: 'token', text: 'p1', color: 'blue' }, p2: { at: px(68, -200), kind: 'token', text: 'p2' }, p3: { at: px(116, -200), kind: 'token', text: 'p3' }, p4: { at: px(164, -200), kind: 'token', text: 'p4' },
    tt: { at: px(165, -85), kind: 'token', text: 't = 0,25', color: 'yellow' },
    dit: { at: px(70, -75), kind: 'neuron', color: 'green', label: 'blocs DiT' },
    vel: { at: px(-105, 25), kind: 'matrix', cw: 40, rows: V, label: 'vitesse par pixel' },
    t8: { at: px(-110, -215), kind: 'token', text: 't = 0,25', color: 'yellow' },
    mlp: { at: px(-110, -135), kind: 'neuron', size: 0.9, color: 'yellow', label: 'petit réseau' },
    ss: { at: px(-110, 15), kind: 'matrix', cw: 52, rows: [['scale', 0.5], ['shift', 0.2]], label: 'réglages' },
    norm: { at: px(100, -200), kind: 'matrix', cw: 46, rows: [[1, -1]], label: 'token normalisé' },
    out: { at: px(100, 0), kind: 'matrix', cw: 46, rows: [[1.7, -1.3]], label: 'token réglé' },
  },
  links: [['xt', 'p1'], ['p1', 'dit'], ['p2', 'dit'], ['p3', 'dit'], ['p4', 'dit'], ['tt', 'dit'], ['dit', 'vel'], ['t8', 'mlp'], ['mlp', 'ss'], ['ss', 'out'], ['norm', 'out']],
  metrics: ['Temps t', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Une image, un point', text: 'Rappel : un modèle de diffusion génère une image en partant de bruit pur et en le retirant peu à peu ; le DDPM classique y met 1 000 petits pas. Pour tout calculer à la main, prends une image de deux pixels (exemple inventé) : c\'est un <b>point</b> du plan, ici (3 ; 1). Le bruit tiré au hasard est un autre point, (−1 ; −1). Générer, c\'est aller du point rouge à un point bleu.',
      show: ['plan'], chart: { plan: [...imgA('image (3 ; 1)'), ...noise('bruit (−1 ; −1)')] },
      metrics: { 'Temps t': '–', Calcul: '–', 'Résultat': '–' } },
    { name: 'Rectified flow : la ligne droite', text: 'Le <i>rectified flow</i> (« flot redressé ») relie l\'image au bruit par une ligne droite, avec un temps t de 0 (image) à 1 (bruit) : <b>x<sub>t</sub> = (1 − t) × image + t × bruit</b>. À t = 0,25 : 0,75 × (3 ; 1) + 0,25 × (−1 ; −1) = <b>(2 ; 0,5)</b>. Plus de programme de bruit à régler comme en DDPM : deux poids dont la somme fait 1.',
      show: ['plan'], chart: { plan: [{ seg: [A, E], color: 'ink' }, ...imgA(), ...noise(), { dot: at(0.5), color: 'grey', r: 4 }, { dot: at(0.75), color: 'grey', r: 4 }, { dot: at(0.25), color: 'ink' }, { text: [1.6, -1.4], label: 't = 0,25 : (2 ; 0,5)', anchor: 'start' }, { seg: [[2, 0.5], [2.2, -1.1]], color: 'grey', dash: true }] },
      metrics: { 'Temps t': '0,25', Calcul: 'poids 0,75 et 0,25', 'Résultat': '(2 ; 0,5)' } },
    { name: 'La cible : une vitesse', text: 'Le long de cette droite on avance toujours dans la même direction : la <b>vitesse v = bruit − image</b> = (−1 − 3 ; −1 − 1) = <b>(−4 ; −2)</b>. Le réseau reçoit x<sub>t</sub> et t, et doit répondre cette vitesse. Ici il répond (−3,6 ; −2,2) : les deux flèches partent de l\'image pour les comparer. La loss est une MSE, la moyenne des écarts au carré : (0,4² + 0,2²) / 2 = <b>0,1</b>.',
      show: ['plan'], chart: { plan: [{ arrow: [A, E], color: 'ink' }, { text: [1.4, 1.15], label: 'cible (−4 ; −2)' }, { arrow: [A, [-0.6, -1.2]], color: 'green' }, { text: [2.1, -1.3], label: 'réponse (−3,6 ; −2,2)', color: 'green' }, ...imgA('image'), ...noise('bruit')] },
      metrics: { 'Temps t': 'tous', Calcul: 'bruit − image', 'Résultat': ['loss 0,1', 'bad'] } },
    { name: 'Générer : remonter la vitesse', text: 'Pour générer on part du bruit (t = 1) et on recule : <b>x ← x − dt × v</b>, où dt est la durée du pas. C\'est la méthode d\'Euler : avancer tout droit pendant un petit temps. Avec la vitesse exacte (−4 ; −2) et dt = 0,5 : (−1 ; −1) − 0,5 × (−4 ; −2) = <b>(1 ; 0)</b>, puis (1 ; 0) − 0,5 × (−4 ; −2) = <b>(3 ; 1)</b>. Deux pas et l\'image est là ; sur une droite, un seul pas de dt = 1 aurait suffi.',
      show: ['plan'], chart: { plan: [LINE, { arrow: [E, at(0.5)], color: 'green' }, { arrow: [at(0.5), A], color: 'green' }, { dot: at(0.5), color: 'green' }, { text: [1.15, -1.4], label: 'pas 1 : (1 ; 0)', color: 'green', anchor: 'start' }, ...imgA('pas 2 : (3 ; 1)'), ...noise()] },
      metrics: { 'Temps t': '1 → 0,5 → 0', Calcul: 'x − 0,5 × v', 'Résultat': ['(3 ; 1)', 'good'] } },
    { name: 'Deux images : un pas vise la moyenne', text: 'Un vrai modèle apprend des millions d\'images. Ajoutes-en une seule, B = (1 ; 4). Au bruit pur, rien ne dit si ce bruit mène à A ou à B : la réponse qui minimise la MSE est la vitesse moyenne, bruit − moyenne des images = (−1 ; −1) − (2 ; 2,5) = <b>(−3 ; −3,5)</b>. Un seul pas de dt = 1 atterrit donc sur (2 ; 2,5) : la moyenne de A et B, un flou qui n\'est aucune des deux.',
      show: ['plan'], chart: { plan: [...two, { arrow: [E, MEAN], color: 'green' }, { text: [1.2, 0.8], label: 'un seul pas', color: 'green', anchor: 'start' }] },
      metrics: { 'Temps t': '1 → 0', Calcul: 'bruit − moyenne', 'Résultat': ['(2 ; 2,5) : flou', 'bad'] } },
    { name: 'Plusieurs pas : le chemin se courbe', text: 'Même départ, quatre pas de dt = 0,25. Le premier : (−1 ; −1) − 0,25 × (−3 ; −3,5) = <b>(−0,25 ; −0,125)</b>. À chaque arrêt le réseau répond à nouveau : plus on approche de A, plus sa vitesse pointe vers A. On passe par (0,56 ; 0,67) et (1,63 ; 1,06), et on arrive sur <b>A = (3 ; 1)</b>. Le chemin appris est presque droit, pas tout à fait : d\'où 20 à 30 pas d\'Euler en pratique, contre 1 000 en DDPM.',
      show: ['plan'], chart: { plan: [...two, { seg: [E, MEAN], color: 'grey', dash: true }, ...PATH.slice(1).map((p, n) => ({ arrow: [PATH[n], p], color: 'green' })), ...PATH.slice(1, 4).map((p) => ({ dot: p, color: 'green', r: 4 })), { text: [1.1, 0.4], label: '4 pas', color: 'green', anchor: 'start' }] },
      metrics: { 'Temps t': '1 → 0, en 4 pas', Calcul: 'x − 0,25 × v', 'Résultat': ['(3 ; 1) : image A', 'good'] } },
    { name: 'Le réseau : un DiT', text: 'Qui répond la vitesse ? Plus un U-Net à convolutions mais un <i>transformer</i>, le réseau des LLM : c\'est le <b>DiT</b>, <i>Diffusion Transformer</i>. L\'image bruitée (ici 4 × 4, t = 0,25) est coupée en <i>patches</i> de 2 × 2 ; chaque patch devient un <i>token</i>, un vecteur. Les blocs du transformer font se consulter tous les tokens (l\'<i>attention</i>), puis on recolle leurs sorties en une grille : une vitesse par pixel. Vérifie en haut à gauche avec cette réponse parfaite : 0,6 − 0,25 × (−1,6) = <b>1</b>, le pixel de l\'image d\'origine.',
      show: ['xt', 'p1', 'p2', 'p3', 'p4', 'tt', 'dit', 'vel'], cells: { xt: patch1('on'), vel: patch1('ok') },
      metrics: { 'Temps t': '0,25', Calcul: '(4 / 2)² = 4 tokens', 'Résultat': '16 vitesses' } },
    { name: 'AdaLN : le temps règle chaque bloc', text: 'Le réseau doit savoir où il en est : près du bruit ou près de l\'image. Dans chaque bloc, un petit réseau tire de t deux réglages, <i>scale</i> et <i>shift</i>, appliqués au token une fois normalisé (ramené à moyenne 0 et écart 1) : <b>token réglé = normalisé × (1 + scale) + shift</b>. Avec 0,5 et 0,2 : 1 × 1,5 + 0,2 = <b>1,7</b> et −1 × 1,5 + 0,2 = <b>−1,3</b>. C\'est l\'<i>AdaLN</i> (<i>adaptive layer norm</i>). Au départ scale, shift et un troisième réglage, <i>gate</i>, qui multiplie ce que le bloc ajoute, valent 0 : chaque bloc commence par ne rien changer, ce qui stabilise l\'entraînement.',
      show: ['t8', 'mlp', 'ss', 'norm', 'out'], cells: { out: { '0,*': 'ok' } },
      metrics: { 'Temps t': '0,25', Calcul: '1 × (1 + 0,5) + 0,2', 'Résultat': '[1,7 ; −1,3]' } },
  ],
}
}
