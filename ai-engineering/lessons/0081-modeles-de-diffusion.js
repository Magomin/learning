// The scene of the lesson: a 2x2 image noised then denoised, with the linear noise schedule of the repo's lesson
// (beta from 0.0001 to 0.02 over T = 1000 steps), recomputed here: share of image = sqrt(product of (1 - beta)), share of noise = sqrt(1 - that product).
// From that schedule: t = 207 gives 0.80 and 0.60, t = 141 gives 0.90 and 0.44, t = 500 gives 0.28 and 0.96, t = 1000 gives 0.006 and 1.00;
// the DDPM step at t = 1000 has the coefficients 1.01, 0.02 and 0.14 (1/sqrt(1 - beta), beta/share of noise, sqrt(beta)).
// Invented here: the image X0, the noise EPS, the network's answers (GUESS, GUESS_T), the starting noise XT and the fresh noise Z.
// Every matrix below is computed from them with the shares rounded as the text gives them, so the learner finds the same figures by hand.
// The picture: the two shares as curves on a chart, the image, the noise and their mix as numbers between brackets.
// Blue = the image, red = the noise, green = what the network answers.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const BAR = []
for (let t = 1, p = 1; t <= 1000; t++) BAR[t] = p *= 1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / 999)
const img = (t) => Math.sqrt(BAR[t]), noi = (t) => Math.sqrt(1 - BAR[t])
const r2 = (v) => Math.round(v * 100) / 100 || 0, r3 = (v) => Math.round(v * 1000) / 1000 || 0
const map2 = (f, round = r2) => [0, 1].map((r) => [0, 1].map((c) => round(f(r, c))))
const X0 = [[1, -1], [0.5, 0]], EPS = [[0.5, -1], [1.5, -0.5]], GUESS = [[0.3, -1], [1.5, -0.1]]
const mix = (a, b, round) => map2((r, c) => a * X0[r][c] + b * EPS[r][c], round)
const X207 = mix(0.8, 0.6), BACK = map2((r, c) => (X207[r][c] - 0.6 * GUESS[r][c]) / 0.8)
const XT = [[-1.2, 0.4], [0.9, -0.3]], GUESS_T = [[-1.1, 0.5], [0.8, -0.3]], Z = [[0.5, -1], [0, 1]]
const X999 = map2((r, c) => 1.01 * (XT[r][c] - 0.02 * GUESS_T[r][c]) + 0.14 * Z[r][c])
const X141 = map2((r, c) => 0.9 * BACK[r][c] + 0.44 * GUESS[r][c])
const all = (tint) => ({ '*,0': tint, '*,1': tint })
const CURVES = [{ curve: BAR.slice(1).map((_, i) => [i + 1, img(i + 1)]).filter((_, i) => i % 10 === 0), color: 'blue' }, { text: [640, 0.42], label: 'part d\'image', color: 'blue', anchor: 'start' },
  { curve: BAR.slice(1).map((_, i) => [i + 1, noi(i + 1)]).filter((_, i) => i % 10 === 0), color: 'red' }, { text: [640, 0.7], label: 'part de bruit', color: 'red', anchor: 'start' }]
// the two shares read at step t: a dashed line and a dot on each curve, with the figure beside it
const read = (t, a, b, anchor = 'start') => { const d = anchor === 'start' ? 22 : -22; return [{ seg: [[t, 0], [t, 1.06]], dash: true, color: 'grey' },
  { dot: [t, img(t)], color: 'blue' }, { text: [t + d, img(t) + (img(t) < 0.1 ? 0.2 : 0.07)], label: a, color: 'blue', anchor },
  { dot: [t, noi(t)], color: 'red' }, { text: [t + d, noi(t) - 0.12], label: b, color: 'red', anchor }] }
window.SCENE = {
  nodes: {
    plot: { at: px(0, 0), kind: 'chart', w: 9, h: 5, x: [0, 1000], y: [0, 1.1], ticks: { x: [207, 500, 1000], y: [0.5, 1] }, axes: { x: 'pas t' } },
    x0: { at: px(-145, 135), kind: 'matrix', cw: 58, rows: X0, label: 'image' },
    eps: { at: px(0, 135), kind: 'matrix', cw: 58, rows: EPS, label: 'bruit ε' },
    xt: { at: px(145, 135), kind: 'matrix', cw: 58, rows: X207, label: 'mélange' },
    net: { at: px(65, 212), kind: 'neuron', size: 0.9, color: 'green', label: 'U-Net' },
    back: { at: px(-145, 340), kind: 'matrix', cw: 58, rows: BACK, label: 'image devinée' },
    guess: { at: px(0, 340), kind: 'matrix', cw: 58, rows: GUESS, label: 'bruit deviné' },
    next: { at: px(145, 340), kind: 'matrix', cw: 58, rows: X999, label: 'pas suivant' },
  },
  links: [['xt', 'net'], ['net', 'guess']],
  metrics: ['Pas t', 'Parts image / bruit', 'Résultat'],
  steps: [
    { name: 'Un petit pas de bruit', text: 'Un <i>diffusion model</i> (modèle de diffusion) apprend à enlever du bruit d\'une image. Il faut donc d\'abord savoir en mettre. Voici une image inventée de 2 × 2 pixels, de −1 (noir) à 1 (blanc), et un bruit ε (epsilon) : un nombre tiré au hasard par pixel. Un pas de bruit a une dose, β (bêta), ici 0,0001 : on garde √(1 − β) = 0,99995 de l\'image et on ajoute √β = 0,01 du bruit. En haut à gauche : 0,99995 × 1 + 0,01 × 0,5 = <b>1,005</b>. Rien ne se voit encore.',
      show: ['plot', 'x0', 'eps', 'xt'], cells: { x0: all('on'), eps: all('hot') }, rows: { xt: mix(0.99995, 0.01, r3) }, badge: { xt: 't = 1' },
      chart: { plot: [{ dot: [1, 0.99995], color: 'blue', label: 'image : 0,99995' }, { dot: [1, 0.01], color: 'red', label: 'bruit : 0,01' }] },
      metrics: { 'Pas t': '1', 'Parts image / bruit': '0,99995 / 0,01', 'Résultat': '1,005' } },
    { name: 'Mille pas : le noise schedule', text: 'On refait ce pas 1 000 fois, avec une dose β qui monte en ligne droite de 0,0001 à 0,02 : c\'est le <i>noise schedule</i>, le programme de bruit. À chaque pas l\'image est multipliée par un nombre un peu sous 1 ; ces produits s\'accumulent et la <b>part d\'image</b> (en bleu) fond, pendant que la <b>part de bruit</b> (en rouge) monte. À t = 500 il reste 0,28 d\'image pour 0,96 de bruit.',
      show: ['plot', 'x0', 'eps'], cells: { x0: all('on'), eps: all('hot') },
      chart: { plot: [...CURVES, ...read(500, '0,28', '0,96')] },
      metrics: { 'Pas t': '500', 'Parts image / bruit': '0,28 / 0,96', 'Résultat': '–' } },
    { name: 'Sauter d\'un coup à t = 207', text: 'Inutile de faire les 207 pas un par un : des bruits gaussiens (en cloche autour de 0) ajoutés bout à bout font un seul bruit gaussien. On lit les deux parts sur les courbes et on mélange en une ligne : <b>mélange = part d\'image × image + part de bruit × ε</b>. À t = 207 : 0,8 × 1 + 0,6 × 0,5 = <b>1,1</b>. Les deux parts sont liées : 0,8² + 0,6² = 1.',
      show: ['plot', 'x0', 'eps', 'xt'], cells: { x0: all('on'), eps: all('hot') }, badge: { xt: 't = 207' },
      chart: { plot: [...CURVES, ...read(207, '0,8', '0,6')] },
      metrics: { 'Pas t': '207', 'Parts image / bruit': '0,8 / 0,6', 'Résultat': '1,1' } },
    { name: 't = 1000 : il ne reste que le bruit', text: 'Au bout du programme, la part d\'image vaut 0,006 et la part de bruit 1,00. En haut à gauche : 0,006 × 1 + 1 × 0,5 = <b>0,506</b>. Le mélange est presque exactement ε : l\'image a disparu. C\'est ce qui permettra de générer : un bruit pur, on sait en tirer un au hasard sans avoir d\'image.',
      show: ['plot', 'x0', 'eps', 'xt'], cells: { x0: all('on'), eps: all('hot'), xt: all('hot') }, rows: { xt: mix(0.006, 1, r3) }, badge: { xt: 't = 1000' },
      chart: { plot: [...CURVES, ...read(1000, '0,006', '1,00', 'end')] },
      metrics: { 'Pas t': '1000', 'Parts image / bruit': ['0,006 / 1,00', 'bad'], 'Résultat': '0,506' } },
    { name: 'Entraîner : deviner le bruit', text: 'Le réseau, un U-Net (il rend une grille de la taille de son entrée), reçoit le mélange et le numéro du pas, t = 207. Il doit rendre le bruit ε qu\'on y a mis : nous le connaissons, c\'est nous qui l\'avons tiré. Sa réponse, inventée ici, se trompe de 0,2 en haut à gauche et de 0,4 en bas à droite. La loss est une MSE, la moyenne des écarts au carré : (0,2² + 0² + 0² + 0,4²) / 4 = <b>0,05</b>. Tout l\'entraînement répète ça : une image, un t au hasard, un bruit, une MSE.',
      show: ['plot', 'eps', 'xt', 'net', 'guess'], cells: { eps: all('hot'), guess: all('ok') }, badge: { xt: 't = 207' },
      chart: { plot: [...CURVES, ...read(207, '0,8', '0,6')] },
      metrics: { 'Pas t': '207', 'Parts image / bruit': '0,8 / 0,6', 'Résultat': ['loss 0,05', 'bad'] } },
    { name: 'Du bruit deviné à l\'image', text: 'Qui connaît le bruit retrouve l\'image : on retourne la ligne du mélange. <b>Image devinée = (mélange − part de bruit × bruit deviné) / part d\'image</b>. En haut à gauche : (1,1 − 0,6 × 0,3) / 0,8 = <b>1,15</b>, pour un vrai pixel à 1. L\'erreur de 0,2 sur le bruit est devenue 0,15 sur l\'image. À t = 1000 on diviserait par 0,006 : la même erreur serait multipliée par plus de 150. Voilà pourquoi on ne revient pas du bruit pur en un seul saut.',
      show: ['plot', 'x0', 'xt', 'net', 'guess', 'back'], cells: { x0: all('on'), guess: all('ok'), back: all('ok') }, badge: { xt: 't = 207' },
      chart: { plot: [...CURVES, ...read(207, '0,8', '0,6')] },
      metrics: { 'Résultat': ['1,15', 'good'] } },
    { name: 'Générer : mille petits pas en arrière', text: 'On tire un bruit pur à t = 1000 et on recule d\'un pas à la fois. Le réseau devine le bruit, on en retire une petite dose, puis on rajoute un peu de hasard frais z : <b>pas suivant = 1,01 × (mélange − 0,02 × bruit deviné) + 0,14 × z</b>. Pour le pixel à −1,2, avec un bruit deviné de −1,1 et z = 0,5 : 1,01 × (−1,2 + 0,022) + 0,07 = <b>−1,12</b>. Mille passages du réseau pour une image : c\'est le <i>sampler</i> (la façon de reculer) DDPM.',
      show: ['plot', 'xt', 'net', 'guess', 'next'], cells: { xt: all('hot'), guess: all('ok') }, rows: { xt: XT, guess: GUESS_T }, badge: { xt: 't = 1000', next: 't = 999' },
      chart: { plot: [...CURVES, { dot: [1000, img(1000)], color: 'blue' }, { dot: [1000, 1], color: 'red' }, { arrow: [[990, 0.2], [820, 0.2]], color: 'ink' }, { text: [800, 0.17], label: 'pas à pas', anchor: 'end' }] },
      metrics: { 'Pas t': '1000 → 999', 'Parts image / bruit': '0,006 / 1,00', 'Résultat': '−1,12' } },
    { name: 'DDIM : sauter des pas', text: 'Même réseau, autre sampler : DDIM. Du bruit deviné on tire l\'image devinée (1,15), puis on la re-bruite directement à un pas bien plus bas, avec le même bruit deviné et sans hasard ajouté. À t = 141 les parts valent 0,9 et 0,44 : 0,9 × 1,15 + 0,44 × 0,3 = <b>1,17</b>. Ici 66 pas franchis en un seul passage du réseau. Réglé sur 50 arrêts (les points gris), DDIM fait 20 fois moins de passages que DDPM, pour une qualité proche.',
      show: ['plot', 'xt', 'net', 'guess', 'back', 'next'], cells: { guess: all('ok'), back: all('ok') }, rows: { next: X141 }, badge: { xt: 't = 207', next: 't = 141' },
      chart: { plot: [...CURVES, ...Array.from({ length: 50 }, (_, i) => ({ dot: [1000 - 20 * i, 0], color: 'grey', r: 2.5 })),
        { dot: [207, img(207)], color: 'blue' }, { arrow: [[207, img(207)], [141, img(141)]], color: 'ink' }, { dot: [141, img(141)], color: 'blue' }, { text: [235, 0.93], label: '207 → 141', anchor: 'start' }] },
      metrics: { 'Pas t': '207 → 141', 'Parts image / bruit': '0,9 / 0,44', 'Résultat': ['1,17', 'good'] } },
  ],
}
}
