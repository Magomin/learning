// The scene of the lesson: a plain autoencoder, why its code space cannot be sampled, and the three pieces a VAE adds.
// From the repo's lesson and its code/main.py: x → encoder → z → decoder → x̂ with loss = sum of (x − x̂)² ; the VAE encoder gives μ and ln σ² ;
// z = μ + σ × ε with ε drawn from N(0, 1) (the reparameterization) ; KL = ½ × sum of (σ² + μ² − ln σ² − 1) ; loss = reconstruction + β × KL with β = 0.2 in its code ;
// generation = z drawn from N(0, 1) through the decoder alone ; posterior collapse when the KL wins ; a latent of 2 numbers, two families of data (+1 … −1 and −1 … +1).
// Invented here: x reduced to 4 numbers (8 in the repo), every value of z, μ, σ, ε and x̂, and all the points of the latent plane.
// Computed here: plain autoencoder, x̂ = (0.9, 1.1, −0.8, −1.0) → gap 0.01 + 0.01 + 0.04 + 0 = 0.06
//   VAE: μ = (1, −0.5), σ = (0.5, 0.5), ε = (0.6, −1.2) → z = (1.3, −1.1) ; KL = 0.818 + 0.443 = 1.26 (ln 0.25 = −1.386)
//   x̂ = (0.8, 1.1, −0.7, −1.0) → gap 0.04 + 0.01 + 0.09 + 0 = 0.14 ; loss = 0.14 + 0.2 × 1.26 = 0.39
// The picture: the encoder and the decoder as neurons, x, z and x̂ as numbers between brackets, the code space as a plane where a code is a point
// and what the VAE encoder gives is a dashed circle (centre μ, radius σ).
// Green = the training examples and their codes ; blue = what the VAE draws (its cloud, its z) ; grey = the target N(0, 1) ; red = a failure.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const col = (list) => list.map((v) => [v])
const X = [1, 1, -1, -1], AE = [0.9, 1.1, -0.8, -1.0], VAE = [0.8, 1.1, -0.7, -1.0]
const circle = (cx, cy, r, color) => ({ curve: Array.from({ length: 41 }, (_, i) => [cx + r * Math.cos(i / 20 * Math.PI), cy + r * Math.sin(i / 20 * Math.PI)]), dash: true, color })
const dots = (list, color, r = 4) => list.map((p) => ({ dot: p, color, r }))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// the codes of a plain autoencoder: two lumps, far from the centre
const LUMP_A = [[2.6, 1.8], [3.1, 2.2], [2.2, 2.4], [3.3, 1.4], [2.8, 2.6], [2.1, 1.5]], LUMP_B = [[-2.8, -1.5], [-3.3, -1.1], [-2.4, -2.1], [-3.1, -2.3], [-2.2, -1.2], [-3.5, -1.8]]
const lumps = [...dots(LUMP_A, 'green'), ...dots(LUMP_B, 'green'), say(2.7, 0.75, 'famille A', 'green'), say(-2.8, -2.85, 'famille B', 'green')]
// the centres the trained VAE gives to the same examples
const MU_A = [[1, -0.5], [0.7, -0.9], [1.3, -0.1], [0.6, -0.2]], MU_B = [[-0.9, 0.5], [-1.2, 0.1], [-0.6, 0.9], [-1.3, 0.8]]
const clouds = (color) => [...MU_A, ...MU_B].flatMap(([x, y]) => [circle(x, y, 0.5, color), { dot: [x, y], color: 'green', r: 3 }])
const target = [circle(0, 0, 1, 'grey')]
const cloud = [circle(1, -0.5, 0.5, 'blue'), { dot: [1, -0.5], color: 'green', r: 5 }]
const LAT = [['μ', 1, -0.5], ['σ', 0.5, 0.5], ['ε', 0.6, -1.2], ['z', 1.3, -1.1]]
window.SCENE = {
  nodes: {
    x: { at: px(-150, -195), kind: 'matrix', rows: col(X), label: 'x' },
    enc: { at: px(-30, -234), kind: 'neuron', color: 'blue', label: 'encodeur' },
    z: { at: px(120, -115), kind: 'matrix', cw: 44, rows: col([2.6, 1.8]), label: 'code z' },
    lat: { at: px(130, -85), kind: 'matrix', cw: 40, rows: LAT, label: 'z = μ + σ × ε' },
    dec: { at: px(-30, -39), kind: 'neuron', color: 'blue', label: 'décodeur' },
    xh: { at: px(-150, 0), kind: 'matrix', rows: col(AE), label: 'x̂ reconstruit' },
    plane: { at: px(0, 0), kind: 'chart', w: 8, h: 6, x: [-4, 4], y: [-3, 3], ticks: { x: [-2, 2], y: [-2, 2] }, axes: { x: 'z₁', y: 'z₂' }, label: 'le plan des codes' },
    near: { at: px(0, 0), kind: 'chart', w: 8, h: 6, x: [-2.4, 2.4], y: [-1.8, 1.8], ticks: { x: [-2, 2] }, axes: { x: 'z₁', y: 'z₂' }, label: 'le centre du plan, de près' },
  },
  links: [['x', 'enc'], ['enc', 'z'], ['z', 'dec'], ['enc', 'lat'], ['lat', 'dec'], ['dec', 'xh']],
  metrics: ['Écart x − x̂', 'KL', 'Loss'],
  steps: [
    { name: 'Autoencoder : comprimer, reconstruire', text: 'Un <i>autoencoder</i> est fait de deux réseaux. L\'encodeur comprime l\'entrée x en un <b>code z</b> plus court (le <i>latent</i>) ; le décodeur doit retrouver x à partir de z seul. Exemple inventé : x = (1, 1, −1, −1) devient z = (2,6 ; 1,8), puis x̂ = (0,9 ; 1,1 ; −0,8 ; −1). La loss est l\'écart : 0,1² + 0,1² + 0,2² + 0² = <b>0,06</b>. Il reconstruit bien, mais sait-il générer ?',
      show: ['x', 'enc', 'z', 'dec', 'xh'], flow: [['x', 'enc', 'z', 'dec', 'xh']], cells: { z: { '*,0': 'ok' } }, badge: { x: '4 nombres', z: '2 nombres' },
      metrics: { 'Écart x − x̂': '0,06', KL: '–', Loss: '0,06' } },
    { name: 'Un code est un point dans un plan', text: 'Un code de 2 nombres se dessine : c\'est un point. Voici les codes de 12 exemples de deux familles, celle de x (A) et son opposée (B). L\'encodeur les a posés où il voulait : deux paquets, loin du centre, et un grand vide entre eux. Rien dans la loss ne lui demandait de ranger.',
      show: ['plane'], chart: { plane: [...lumps, { dot: [2.6, 1.8], color: 'green', r: 7 }, say(1.95, 1.8, 'z de x', 'green', 'end')] },
      metrics: { 'Écart x − x̂': '0,06', KL: '–', Loss: '0,06' } },
    { name: 'Tirer un code au hasard : raté', text: 'Pour générer, on voudrait tirer un z au hasard et le donner au décodeur. Mais où tirer ? Un point pris vers le centre, (−0,4 ; 0,5), tombe dans le vide : le décodeur n\'a jamais rien reçu de tel pendant l\'entraînement, il sort n\'importe quoi. Un autoencoder simple compresse, il ne génère pas.',
      show: ['plane'], chart: { plane: [...lumps, { dot: [-0.4, 0.5], color: 'red', r: 7 }, say(-0.25, 1.15, 'jamais vu', 'red', 'end')] },
      metrics: { 'Écart x − x̂': ['n\'importe quoi', 'bad'], KL: '–', Loss: '–' } },
    { name: 'VAE : l\'encodeur rend un centre et une largeur', text: 'Le <i>VAE</i> (<i>variational autoencoder</i>) change la sortie de l\'encodeur : pour chaque nombre du code, un centre <b>μ</b> et une largeur <b>σ</b>. Puis il tire ε au hasard dans la loi normale N(0, 1), la courbe en cloche centrée sur 0, et calcule <b>z = μ + σ × ε</b>. Ici : 1 + 0,5 × 0,6 = <b>1,3</b> et −0,5 + 0,5 × (−1,2) = <b>−1,1</b>. Le hasard est rangé à part dans ε : z reste une formule de μ et σ, et la backpropagation peut les corriger. C\'est la <i>reparameterization</i>.',
      show: ['x', 'enc', 'lat', 'dec', 'xh'], rows: { xh: col(VAE) }, cells: { lat: { '3,*': 'on' } }, lit: ['enc>lat'],
      metrics: { 'Écart x − x̂': '–', KL: '–', Loss: '–' } },
    { name: 'Un exemple devient un nuage', text: 'Dans le plan, x n\'est plus un point mais un <b>nuage</b> : un disque de centre μ = (1 ; −0,5) et de rayon σ = 0,5, où z tombe à un endroit différent à chaque passage. La flèche est le tirage de l\'étape d\'avant. Le décodeur doit reconstruire x depuis n\'importe quel point du nuage : deux codes voisins donnent donc des sorties voisines.',
      show: ['near'], chart: { near: [...cloud, ...dots([[0.8, -0.2], [1.4, -0.6], [0.7, -0.8]], 'blue', 3), { arrow: [[1, -0.5], [1.3, -1.1]], color: 'blue' }, say(1.3, -1.45, 'z = (1,3 ; −1,1)', 'blue'), say(0.15, 0.5, 'centre μ, rayon σ', 'green', 'start')] },
      metrics: { 'Écart x − x̂': '–', KL: '–', Loss: '–' } },
    { name: 'La KL ramène les nuages au centre', text: 'Pour que tous les nuages couvrent la même zone, la loss reçoit une pénalité, la <b>KL</b> : l\'écart entre le nuage et la cible N(0, 1), centre 0 et largeur 1 (en gris). Pour chaque nombre du code : (σ² + μ² − ln σ² − 1) / 2. Ici (0,25 + 1 + 1,386 − 1) / 2 = 0,818 et (0,25 + 0,25 + 1,386 − 1) / 2 = 0,443 : KL = <b>1,26</b>. Elle vaut 0 seulement si μ = 0 et σ = 1.',
      show: ['near'], chart: { near: [...target, ...cloud, { arrow: [[0.85, -0.42], [0.25, -0.12]], color: 'grey' }, say(-0.8, 1.15, 'cible N(0, 1)', 'grey', 'end'), say(1.1, -1.35, 'KL = 1,26', 'blue')] },
      metrics: { 'Écart x − x̂': '–', KL: '1,26', Loss: '–' } },
    { name: 'La loss : deux forces opposées', text: 'Le décodeur rend x̂ = (0,8 ; 1,1 ; −0,7 ; −1) : écart 0,2² + 0,1² + 0,3² + 0² = <b>0,14</b>. La loss du VAE est écart + β × KL. Avec β = 0,2 comme dans le code du dépôt : 0,14 + 0,2 × 1,26 = <b>0,39</b>. L\'écart veut des nuages petits et bien séparés, pour ne pas confondre les exemples ; la KL les veut tous larges et au centre. β règle le compromis.',
      show: ['x', 'enc', 'lat', 'dec', 'xh'], rows: { xh: col(VAE) }, cells: { lat: { '3,*': 'on' }, xh: { '0,0': 'hot', '2,0': 'hot' } }, badge: { xh: 'écart 0,14', lat: 'KL 1,26' },
      metrics: { 'Écart x − x̂': '0,14', KL: '× 0,2 : 0,25', Loss: ['0,39', 'good'] } },
    { name: 'Générer : tirer z, décoder', text: 'Après l\'entraînement, les nuages des deux familles se touchent et remplissent la cible : plus de vide au centre. Pour générer, on jette l\'encodeur : on tire z dans N(0, 1), par exemple (0,4 ; −0,7), et on fait <b>une passe</b> du décodeur. Le point tombe dans un nuage de la famille A : la sortie ressemble à un exemple de A, sans en copier aucun.',
      show: ['near'], chart: { near: [...target, ...clouds('blue'), { dot: [0.4, -0.7], color: 'blue', r: 7 }, say(0.4, -1.68, 'z tiré', 'blue'), { seg: [[0.4, -0.8], [0.4, -1.5]], color: 'blue' }, say(1.55, 0.75, 'famille A', 'green'), say(-1.5, -0.95, 'famille B', 'green')] },
      metrics: { 'Écart x − x̂': '–', KL: '–', Loss: '–' } },
    { name: 'Panne : β trop fort', text: 'Si la KL pèse trop, tous les nuages deviennent exactement la cible : même centre 0, même largeur 1 pour tous les exemples. La KL tombe à 0, mais z ne dit plus rien de x : c\'est le <i>posterior collapse</i>. Le décodeur ne peut plus que rendre la moyenne de tout, une sortie floue. Remède du dépôt : partir d\'un β presque nul et le monter peu à peu.',
      show: ['near'], chart: { near: [circle(0, 0, 1, 'red'), { dot: [0, 0], color: 'green', r: 5 }, say(0.9, 1.1, '8 nuages identiques', 'red', 'start'), say(0.9, -1.15, 'KL = 0', 'red', 'start')] },
      metrics: { 'Écart x − x̂': ['grand', 'bad'], KL: ['0', 'bad'], Loss: '–' } },
  ],
}
}
