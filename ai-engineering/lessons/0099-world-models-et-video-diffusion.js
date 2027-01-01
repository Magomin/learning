// The scene of the lesson: what a video costs a transformer, and what turns a video generator into a world model.
// An invented example: a clip of 4 frames of 4 x 4 pixels, a ball (1) that moves one cell to the right per frame, cut in patches of
// 2 frames x 2 x 2 pixels. The rules are the repo's lesson's: tokens = (T / Pt) x (H / Ph) x (W / Pw); joint attention = N x N pairs;
// divided attention = positions x instants² (time pass) + instants x positions² (space pass). Step 7 uses the repo's own example
// (a video of 8 x 16 x 16, patches of 2 x 2 x 2, grid 4 x 8 x 8). Every figure is computed below or by those rules.
// The picture: frames as numbers between brackets; the 8 tokens as a table (row = instant, column = position); an attention pass as
// the table of pairs it compares (row = the token that looks, column = the token looked at); the costs as bars; the model as a server.
// Blue = the ball and its patch, red = joint attention, green = divided attention, yellow = the action.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a matrix stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const frame = (col) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => (r === 1 && c === col ? 1 : 0)))
const ball = (col) => ({ [`1,${col}`]: 'on' })
const patch = (c0) => ({ [`0,${c0}`]: 'on', [`0,${c0 + 1}`]: 'on', [`1,${c0}`]: 'on', [`1,${c0 + 1}`]: 'on' })
const NAMES = ['a0', 'a1', 'a2', 'a3', 'b0', 'b1', 'b2', 'b3']   // letter = instant (a: frames 0-1, b: frames 2-3), digit = position
const TOKENS = [NAMES.slice(0, 4), NAMES.slice(4)]
const PAIRS = [['', ...NAMES], ...NAMES.map((n) => [n, ...NAMES.map(() => '')])]
const pairs = (keep, tint) => { const out = {}; NAMES.forEach((_, i) => NAMES.forEach((_, j) => { if (keep(i, j)) out[`${i + 1},${j + 1}`] = tint })); return out }
const count = (keep) => Object.keys(pairs(keep, 'ok')).length
const sameSpot = (i, j) => i % 4 === j % 4, sameTime = (i, j) => (i >> 2) === (j >> 2)
const divided = (T, P) => P * T * T + T * P * P   // instants, positions
const fr = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ')
const FRAMES = ['F0', 'F1', 'F2', 'F3']
window.SCENE = {
  nodes: {
    F0: { at: px(-80, 120), kind: 'matrix', cw: 26, rows: frame(0), label: 'frame 0' },
    F1: { at: px(80, 120), kind: 'matrix', cw: 26, rows: frame(1), label: 'frame 1' },
    F2: { at: px(-80, 335), kind: 'matrix', cw: 26, rows: frame(2), label: 'frame 2' },
    F3: { at: px(80, 335), kind: 'matrix', cw: 26, rows: frame(3), label: 'frame 3' },
    tok: { at: px(0, 455), kind: 'matrix', cw: 40, rows: TOKENS, label: 'les 8 tokens' },
    att: { at: px(0, 300), kind: 'matrix', cw: 26, rows: PAIRS, label: 'qui regarde qui' },
    cost: { at: px(0, 300), kind: 'chart', w: 7, h: 5, x: [0.3, 5.7], y: [0, 300000], label: 'paires comparées' },
    now: { at: px(-150, 290), kind: 'matrix', cw: 26, rows: frame(2), label: 'maintenant' },
    model: { at: px(0, 290), kind: 'server', label: 'modèle vidéo' },
    next: { at: px(150, 290), kind: 'matrix', cw: 26, rows: frame(3), label: 'ensuite' },
    act: { at: px(0, 130), kind: 'token', color: 'yellow', text: 'gauche' },
  },
  metrics: ['Tokens', 'Attention', 'Paires'],
  legend: { 'la balle, son patch': '#1d5fbf', 'joint attention': '#c4242a', 'divided attention': '#2e7d32', 'action': '#b7791f' },
  steps: [
    { name: 'Prédire la suite', text: 'Une vidéo est une suite d\'images, les <i>frames</i>. Ici un clip inventé : 4 frames de 4 × 4 pixels, une balle (le 1) qui avance d\'une case par frame. Un modèle capable de deviner la frame 3 à partir des trois premières a dû apprendre comment la balle bouge. C\'est l\'idée du <i>world model</i> (modèle du monde) : un simulateur appris en regardant des vidéos.',
      show: FRAMES, cells: { F0: ball(0), F1: ball(1), F2: ball(2), F3: ball(3) }, badge: { F3: 'à prédire' },
      metrics: { Tokens: '–', Attention: '–', Paires: '–' } },
    { name: 'Un patch épais dans le temps', text: 'Rappel : un <i>transformer</i> ne lit pas des pixels un par un mais des <i>tokens</i>, des paquets de nombres ; pour une image, un token est un petit carré de pixels, un <i>patch</i>. Pour une vidéo, le patch prend aussi de l\'épaisseur dans le temps : ici 2 frames × 2 × 2 pixels = <b>8 nombres</b>. Celui en bleu contient la balle à deux instants : son déplacement est dans le token.',
      show: FRAMES, cells: { F0: patch(0), F1: patch(0) }, badge: { F0: '1 patch = 2 frames' },
      metrics: { Tokens: '1 patch = 8 nombres' } },
    { name: 'Compter les tokens', text: 'On divise chaque dimension par la taille du patch : (4 / 2) instants × (4 / 2) × (4 / 2) positions = 2 × 2 × 2 = <b>8 tokens</b>. On les nomme par instant (a : frames 0 et 1, b : frames 2 et 3) et par position (0 à 3, de haut-gauche à bas-droite). La balle est dans a0, puis dans b1.',
      show: [...FRAMES, 'tok'], cells: { F0: patch(0), F1: patch(0), F2: patch(2), F3: patch(2), tok: { '0,0': 'on', '1,1': 'on' } },
      metrics: { Tokens: '2 × 2 × 2 = 8' } },
    { name: 'Joint attention : tout avec tout', text: 'Rappel : l\'<i>attention</i> laisse chaque token regarder les autres pour y prendre de l\'information ; on compte une comparaison par paire. La <i>joint attention</i> (attention conjointe) compare chaque token à tous : 8 × 8 = <b>64 paires</b>. Le coût est le carré du nombre de tokens : deux fois plus de tokens, quatre fois plus de paires.',
      show: ['att', 'tok'], cells: { att: pairs(() => true, 'hot') },
      metrics: { Attention: 'joint', Paires: [`8 × 8 = ${count(() => true)}`, 'bad'] } },
    { name: 'Une passe dans le temps', text: 'La <i>divided attention</i> (attention divisée) remplace ce grand calcul par deux petits. Premier : un token ne regarde que ceux de la <b>même position</b>, aux autres instants. a0 regarde a0 et b0, rien d\'autre. Par position : 2 × 2 = 4 paires ; pour 4 positions : <b>16 paires</b>.',
      show: ['att', 'tok'], cells: { att: pairs(sameSpot, 'ok'), tok: { '*,0': 'ok' } },
      metrics: { Attention: 'temps', Paires: `4 × 2² = ${count(sameSpot)}` } },
    { name: 'Une passe dans l\'espace', text: 'Second calcul : un token ne regarde que ceux du <b>même instant</b>. Par instant : 4 × 4 = 16 paires ; pour 2 instants : <b>32</b>. Total : 16 + 32 = <b>48</b> au lieu de 64. Rien n\'est perdu : la passe dans le temps amène a0 dans b0, puis celle dans l\'espace amène b0 dans b1, là où la balle est arrivée.',
      show: ['att', 'tok'], cells: { att: pairs(sameTime, 'ok'), tok: { '1,*': 'ok' } },
      metrics: { Attention: 'temps + espace', Paires: [`${count(sameSpot)} + ${count(sameTime)} = ${divided(2, 4)}`, 'good'] } },
    { name: 'À la vraie taille', text: 'L\'exemple du dépôt : une vidéo de 8 × 16 × 16 (temps × hauteur × largeur), patchs de 2 × 2 × 2, donc 4 × 8 × 8 = <b>256 tokens</b>. Joint : 256² = 65 536 paires. Divisée : 64 positions × 4² + 4 instants × 64² = 1 024 + 16 384 = <b>17 408</b>, presque 4 fois moins. Clip deux fois plus long : les paires de la joint attention sont multipliées par 4, celles de la divided attention par 2,1 seulement.',
      show: ['cost'],
      chart: { cost: [{ bar: [1, 256 ** 2], color: 'red', label: fr(256 ** 2) }, { bar: [2, divided(4, 64)], color: 'green', label: fr(divided(4, 64)) },
        { bar: [4, 512 ** 2], color: 'red', label: fr(512 ** 2) }, { bar: [5, divided(8, 64)], color: 'green', label: fr(divided(8, 64)) },
        { text: [1.5, -22000], label: '256 tokens' }, { text: [4.5, -22000], label: '512 tokens' }] },
      metrics: { Tokens: '4 × 8 × 8 = 256', Attention: 'joint / divisée', Paires: `${fr(256 ** 2)} / ${fr(divided(4, 64))}` } },
    { name: 'Un générateur n\'a pas de volant', text: 'Un générateur de vidéo pur (Sora 2, dans le dépôt) reçoit un texte ou une image au départ, puis prédit la suite tout seul : la balle continue vers la droite. Rien ne permet de le diriger en cours de route. Il simule un monde, mais tu ne peux pas y jouer.',
      show: ['now', 'model', 'next'], cells: { now: ball(2), next: ball(3) }, badge: { model: 'aucune commande' },
      flow: [{ path: ['now', 'model', 'next'], kind: 'la balle, son patch' }],
      metrics: { Tokens: '–', Attention: '–', Paires: '–' } },
    { name: 'Une action : le world model', text: 'Un world model conditionné par l\'action (Genie 3, dans le dépôt) reçoit les frames passées <b>et</b> une action. Même frame de départ, action « gauche » : la balle recule d\'une case au lieu d\'avancer. La frame produite redevient l\'entrée du tour suivant, avec une nouvelle action : c\'est un moteur de jeu appris.',
      show: ['now', 'model', 'next', 'act'], rows: { next: frame(1) }, cells: { now: ball(2), next: ball(1) }, badge: { next: 'redevient l\'entrée' },
      flow: [{ path: ['now', 'model', 'next'], kind: 'la balle, son patch' }, { path: ['act', 'model'], kind: 'action' }] },
  ],
}
}
