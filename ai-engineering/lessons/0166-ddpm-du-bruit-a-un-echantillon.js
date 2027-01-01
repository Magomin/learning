// The scene of the lesson: DDPM on a single number, from the schedule to a whole reverse chain worked by hand.
// From the repo's lesson: the data (one number around -2 or around +2, spread 0.4), alpha = 1 - beta, alpha-bar = the product of the alphas,
// x_t = sqrt(alpha-bar) x0 + sqrt(1 - alpha-bar) eps, the reverse step x_(t-1) = (x_t - beta / sqrt(1 - alpha-bar) x eps-hat) / sqrt(alpha) + sqrt(beta) x z
// with no z at the last step, the DDPM schedule (beta from 0.0001 to 0.02 over 1000 steps), its toy code (the same betas over 40 steps),
// and the step counts of the samplers (DDIM 20 to 50, DPM-Solver 10 to 20, distillation 1 to 4).
// Recomputed here from those schedules: alpha-bar = 0.00004 after 1000 steps, 0.667 after 40 (sqrt 0.82, bumps at +-1.63).
// Invented here: the 4-step schedule (beta 0.2, 0.4, 0.6, 0.8), the starting numbers 0.5 and -0.8, the draws z, the 0.05 s per pass.
// The network's answers are not a trained network's: eps() below is the ideal answer for these two bumps (the mean of the noise given x_t), rounded to 0.01.
// The chain is computed below with every coefficient rounded to 0.01, as the text gives them, so the learner finds the same figures by hand:
//   0.5 -> -0.11 -> 0.61 -> 1.63 -> 1.94 (z = -0.5, 1, 0.5) and -0.8 -> -1.41 -> -1.13 -> -1.98 -> -2.09 (z = -1, 0.5, -0.5)
// The picture: a distribution as its curve, the schedule as a table, the network's answer as a curve, the chain as a path over the steps, the cost as bars.
// Blue = the data ; red = the noise and what is drawn at random ; green = the network's answer and the path it gives.
// px(x, y): a place on screen in pixels (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const r2 = (v) => Math.round(v * 100) / 100 || 0
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const BETA = [0.2, 0.4, 0.6, 0.8], BAR = []
BETA.reduce((p, b, i) => (BAR[i] = p * (1 - b)), 1)
const SPREAD = 0.16, xs = Array.from({ length: 161 }, (_, i) => -4 + i * 0.05)
// the density of the noised data when a share bar of the signal is left: two bells at +-2 sqrt(bar)
const dens = (bar) => (x) => { const v = bar * SPREAD + 1 - bar, m = 2 * Math.sqrt(bar); return 0.5 * (Math.exp(-((x - m) ** 2) / 2 / v) + Math.exp(-((x + m) ** 2) / 2 / v)) / Math.sqrt(2 * Math.PI * v) }
const curve = (bar, color, dash) => ({ curve: xs.map((x) => [x, dens(bar)(x)]), color, dash })
const area = (bar, color) => ({ area: [[-4, 0], ...xs.map((x) => [x, dens(bar)(x)]), [4, 0]], color })
const bell = { curve: xs.map((x) => [x, Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)]), color: 'red', dash: true }
// the ideal answer of the network at x when a share bar of the signal is left
const eps = (x, bar) => { const v = bar * SPREAD + 1 - bar, p = 1 / (1 + Math.exp(-4 * Math.sqrt(bar) * x / v)), back = (mu) => mu + Math.sqrt(bar) * SPREAD / v * (x - Math.sqrt(bar) * mu)
  return (x - Math.sqrt(bar) * (p * back(2) + (1 - p) * back(-2))) / Math.sqrt(1 - bar) }
const COEF = BETA.map((b, i) => [r2(b / Math.sqrt(1 - BAR[i])), r2(1 / Math.sqrt(1 - b)), r2(Math.sqrt(b))])
const chain = (x, draws) => [x, ...[4, 3, 2, 1].map((t, i) => { const [cut, grow, rnd] = COEF[t - 1]; return (x = r2(grow * (x - cut * r2(eps(x, BAR[t - 1]))) + (t > 1 ? rnd * draws[i] : 0))) })]
const A = chain(0.5, [-0.5, 1, 0.5]), B = chain(-0.8, [-1, 0.5, -0.5])
const frame = [{ seg: [[-0.5, 2], [5, 2]], dash: true, color: 'blue' }, { seg: [[-0.5, -2], [5, -2]], dash: true, color: 'blue' }, { text: [-0.28, 2.3], label: '+2', color: 'blue' }, { text: [-0.28, -2.8], label: '−2', color: 'blue' },
  ...[4, 3, 2, 1, 0].map((t, i) => ({ text: [i, 3.5], label: 't = ' + t, color: 'grey' }))]
// said: the places along the path whose number is written beside the point
const walk = (path, upTo, said = [0, 1, 2, 3, 4]) => [{ curve: path.slice(0, upTo + 1).map((v, i) => [i, v]), color: 'green' }, ...path.slice(0, upTo + 1).map((v, i) => ({ dot: [i, v], color: i ? 'green' : 'red', label: said.includes(i) ? fr(v) : null }))]
const SCHED = [['pas t', 'β', 'α', 'ᾱ'], ...BETA.map((b, i) => [i + 1, b, r2(1 - b), +BAR[i].toFixed(4)])]
const STEPS = [['pas t', 'retirer', 'regonfler', 'hasard'], ...[4, 3, 2, 1].map((t) => [t, COEF[t - 1][0], COEF[t - 1][1], t > 1 ? COEF[t - 1][2] : 'aucun'])]
const bars = [[1000, 'DDPM'], [50, 'DDIM'], [20, 'Solver'], [4, 'distillé']].flatMap(([n, who], i) => [{ bar: [i + 1, n], width: 0.5, color: 'grey', label: n === 1000 ? '1 000' : String(n) }, { text: [i + 1, -90], label: who }])
window.SCENE = {
  nodes: {
    dist: { at: px(0, 250), kind: 'chart', w: 9, h: 5.5, x: [-4, 4], y: [0, 0.62], ticks: { x: [-2, 2] } },
    guess: { at: px(0, 250), kind: 'chart', w: 9, h: 5.5, x: [-3.2, 3.2], y: [-2.2, 2.2], ticks: { y: [-1, 1] }, axes: { x: 'x', y: 'ε̂' } },
    path: { at: px(0, 250), kind: 'chart', w: 9, h: 5.5, x: [-0.5, 5], y: [-3.2, 4] },
    cost: { at: px(0, 250), kind: 'chart', w: 9, h: 5.5, x: [0.4, 4.6], y: [0, 1200], axes: { y: 'passages du réseau par image' } },
    sched: { at: px(0, 450), kind: 'matrix', cw: 80, rows: SCHED },
    coef: { at: px(0, 450), kind: 'matrix', cw: 84, rows: STEPS },
  },
  metrics: ['Pas t', 'ᾱ : signal restant', 'Nombre x'],
  steps: [
    { name: 'Des données : deux bosses', text: "Un <i>diffusion model</i> apprend à enlever du bruit, puis génère en partant d'un bruit pur. On reprend ici DDPM, la recette de Ho et al. (2020), sur le plus petit cas possible, celui du dépôt : une donnée est <b>un seul nombre</b>, qui tombe autour de −2 ou autour de +2. Cette courbe est leur <i>distribution</i> : haute là où les données sont nombreuses. Générer, c'est tirer un nombre neuf qui tombe dans une des deux bosses, sans recopier une donnée.",
      show: ['dist'], chart: { dist: [area(1, 'blue'), curve(1, 'blue'), { text: [-2, 0.55], label: 'vers −2', color: 'blue' }, { text: [2, 0.55], label: 'vers +2', color: 'blue' }] },
      metrics: { 'Pas t': '0', 'ᾱ : signal restant': '1', 'Nombre x': '–' } },
    { name: 'Le schedule : β, α, ᾱ', text: "Le bruitage se règle par une dose β<sub>t</sub> (bêta) à chaque pas t. On en tire α<sub>t</sub> = 1 − β<sub>t</sub>, ce que le pas garde, puis <b>ᾱ<sub>t</sub></b> (« alpha barre ») : le produit de tous les α jusqu'à t, ce qui reste du signal après t pas. Ici 4 pas, aux doses inventées : ᾱ<sub>2</sub> = 0,8 × 0,6 = <b>0,48</b> ; ᾱ<sub>3</sub> = 0,48 × 0,4 = 0,192 ; ᾱ<sub>4</sub> = 0,192 × 0,2 = <b>0,0384</b>. Avec ᾱ on saute d'un coup au pas t : x<sub>t</sub> = √ᾱ<sub>t</sub> × x<sub>0</sub> + √(1 − ᾱ<sub>t</sub>) × ε, où x<sub>0</sub> est la donnée et ε (epsilon) un bruit tiré au hasard.",
      show: ['dist', 'sched'], cells: { sched: { '1,3': 'on', '2,3': 'on', '3,3': 'on', '4,3': 'on' } }, chart: { dist: [area(1, 'blue'), curve(1, 'blue')] },
      metrics: { 'Pas t': '1 à 4', 'ᾱ : signal restant': '0,8 → 0,0384' } },
    { name: 'Le bruit fait fondre les bosses', text: "Applique ce saut à toutes les données à la fois. Chaque bosse glisse vers 0, car son centre est multiplié par √ᾱ. À t = 2 : 2 × √0,48 = 2 × 0,69 = <b>1,39</b>. Et elle s'élargit, car la part de bruit √(1 − ᾱ) monte. À t = 4 les centres sont à 2 × √0,0384 = 0,39 : les deux bosses ont fondu en une seule cloche, presque celle d'un bruit pur (en pointillé rouge).",
      show: ['dist', 'sched'], cells: { sched: { '2,*': 'on', '4,*': 'on' } },
      chart: { dist: [curve(1, 'grey'), area(BAR[1], 'blue'), curve(BAR[1], 'blue'), curve(BAR[3], 'ink'), bell, { text: [-2.6, 0.3], label: 't = 2', color: 'blue' }, { text: [1.35, 0.4], label: 't = 4', color: 'ink', anchor: 'start' }, { text: [-3.9, 0.52], label: 't = 0', color: 'grey', anchor: 'start' }] },
      metrics: { 'Pas t': '4', 'ᾱ : signal restant': '0,0384' } },
    { name: 'Vérifier la fin : ᾱ proche de 0', text: "La génération partira d'un bruit pur : il faut donc que le bruitage y arrive, c'est-à-dire <b>ᾱ<sub>T</sub> ≈ 0</b> au dernier pas T. Le schedule de DDPM, β de 0,0001 à 0,02, y arrive en 1 000 pas : ᾱ = 0,00004. Le code jouet du dépôt garde ces mêmes doses sur 40 pas seulement : ᾱ<sub>40</sub> = <b>0,667</b>. Il reste √0,667 = 0,82 du signal, soit deux bosses nettes à ±1,63 : le bruitage s'arrête loin de la cloche d'où part la génération. Moins de pas demande de plus grosses doses ; c'est pourquoi les nôtres montent jusqu'à 0,8.",
      show: ['dist'], chart: { dist: [area(0.667, 'blue'), curve(0.667, 'blue'), bell, { text: [-2.3, 0.36], label: '40 pas', color: 'blue' }, { text: [0.2, 0.46], label: 'bruit pur', color: 'red', anchor: 'start' }] },
      metrics: { 'Pas t': ['40', 'bad'], 'ᾱ : signal restant': ['0,667', 'bad'] } },
    { name: 'Le bruit deviné est une direction', text: "Le réseau reçoit x<sub>t</sub> et t, et rend ε̂ (« epsilon chapeau »), le bruit qu'il devine. On l'entraîne avec une MSE, la moyenne des écarts au carré entre ε et ε̂, à un pas t tiré au hasard. Lis sa réponse comme une direction. À t = 2, pour x = 0,61, il répond <b>−0,75</b> : ce nombre a été poussé vers le bas, la donnée est plus haut. Pour x = 2 : +0,74, la donnée est plus bas. La réponse s'annule au centre des bosses bruitées, à ±1,38 : retirer le bruit deviné, c'est marcher vers la bosse la plus proche. Le dépôt appelle cette direction le <i>score</i>. À x = 0 elle vaut 0 aussi : là, le réseau ne sait pas de quel côté aller.",
      show: ['guess'],
      chart: { guess: [{ curve: xs.map((x) => [x, eps(x, BAR[1])]), color: 'green' }, { dot: [-1.38, 0], color: 'blue' }, { dot: [1.38, 0], color: 'blue' }, { text: [-1.38, 0.45], label: '−1,38', color: 'blue' }, { text: [1.38, -0.55], label: '1,38', color: 'blue' },
        { seg: [[0.61, 0], [0.61, -0.75]], dash: true, color: 'grey' }, { dot: [0.61, -0.75], color: 'green' }, { text: [0.5, -1.3], label: '−0,75', color: 'green', anchor: 'middle' }, { arrow: [[0.61, 0.45], [1.25, 0.45]], color: 'green' },
        { seg: [[2, 0], [2, 0.74]], dash: true, color: 'grey' }, { dot: [2, 0.74], color: 'green' }, { text: [2.1, 1.15], label: '+0,74', color: 'green', anchor: 'end' }, { arrow: [[2.7, -1], [1.6, -1]], color: 'green' }] },
      metrics: { 'Pas t': '2', 'ᾱ : signal restant': '0,48', 'Nombre x': '0,61' } },
    { name: 'Un pas en arrière, à la main', text: "Générer : on tire x<sub>4</sub> dans un bruit pur, ici <b>0,5</b>, puis on recule d'un pas : <b>x<sub>t−1</sub> = regonfler × (x<sub>t</sub> − retirer × ε̂) + hasard × z</b>, où z est un nouveau tirage. Les trois coefficients sortent du schedule : retirer = β<sub>t</sub> / √(1 − ᾱ<sub>t</sub>), regonfler = 1 / √α<sub>t</sub>, hasard = √β<sub>t</sub>. À t = 4 : 0,8 / √0,9616 = 0,82 ; 1 / √0,2 = 2,24 ; √0,8 = 0,89. Le réseau répond ε̂ = 0,43 et on tire z = −0,5 : 2,24 × (0,5 − 0,82 × 0,43) + 0,89 × (−0,5) = 0,33 − 0,445 ≈ <b>−0,11</b>.",
      show: ['path', 'coef'], cells: { coef: { '1,*': 'ok' } }, chart: { path: [...frame, ...walk(A, 1)] },
      metrics: { 'Pas t': '4 → 3', 'ᾱ : signal restant': '0,0384', 'Nombre x': '0,5 → −0,11' } },
    { name: 'Toute la chaîne, jusqu\'à x₀', text: "On recommence à t = 3, 2 puis 1, chaque fois avec sa ligne du tableau. À −0,11 le réseau répond presque 0, il hésite : c'est le tirage z = 1 qui envoie le nombre du côté positif, à 0,61. Ensuite il tire fort vers la bosse : 1,29 × (0,61 + 0,55 × 0,75) + 0,63 × 0,5 = 1,63, puis <b>1,94</b>. Au dernier pas on n'ajoute <b>aucun hasard</b> : ce nombre est la réponse. Un autre départ et d'autres tirages (−0,8, en bas) finissent à −2,09. Quatre passages du réseau, et un nombre neuf dans une bosse.",
      show: ['path', 'coef'], cells: { coef: { '4,*': 'ok' } }, chart: { path: [...frame, ...walk(B, 4, [0, 4]), ...walk(A, 4)] },
      metrics: { 'Pas t': '1 → 0', 'ᾱ : signal restant': '0,8', 'Nombre x': ['1,94', 'good'] } },
    { name: 'Le prix : un passage par pas', text: "Chaque pas en arrière coûte un passage du réseau : <b>temps = nombre de pas × temps d'un passage</b>. Le DDPM du papier fait 1 000 pas. À 0,05 s le passage (chiffre inventé), cela fait 50 s par image : personne ne livre ça. Trois leviers, selon le dépôt. Changer de <i>sampler</i> (la façon de reculer) sans toucher au réseau : DDIM, 20 à 50 pas, ou DPM-Solver, 10 à 20. Distiller : réentraîner un élève qui fait le chemin en 1 à 4 pas. Compiler le réseau, ce qui raccourcit chaque passage.",
      show: ['cost'], chart: { cost: bars },
      metrics: { 'Pas t': '1 000 → 4', 'ᾱ : signal restant': '–', 'Nombre x': '50 s → 0,2 s' } },
  ],
}
}
