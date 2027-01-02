// The scene of the lesson: the two mechanisms of the Qwen-VL family, a position with three numbers (M-RoPE) and a frame rate chosen per video.
// From the repo's lesson and its code: a token's position is (t, h, w) and the vector is cut in three bands, one per number (96 numbers → 32 / 32 / 32) ;
// a word is (rank, 0, 0), a patch of a single image (0, h, w), a patch of a video (t, h, w), with the demo's figures (12, 0, 0), (0, 5, 7), (3, 5, 7) ;
// Qwen2.5-VL sets t from the frame's timestamp ; the sampler: fps_max = budget / (duration × tokens per frame), then the highest rate of a list that fits,
// lists [8, 4, 2, 1, …] for high motion, [4, 2, 1, …] for medium, [1, 0.5, 0.25, 0.1] for low ; 81 tokens per frame, budget 32768 ;
// the three videos (30 s tennis, 30 s recipe, 10 min security camera).
// INVENTED here: the video of 2 frames of 3 × 4 patches, the vector of 6 numbers (3 pairs), 30° per unit (the real first pair turns 1 radian per unit),
// the pairs worth [1, 0] before the rotation, the two samplings at 1 and 4 frames per second over 4 seconds.
// Recomputed with python: cos 30° = 0.866, 1 + 0.866 + 1 = 2.87 ; 600 × 81 = 48600 ; 32768 / 48600 = 0.674 ; 300 × 81 = 24300 ; 150 × 81 = 12150 ; 60 × 81 = 4860 ;
//   32768 / (30 × 81) = 13.48 ; 240 × 81 = 19440 ; 120 × 81 = 9720.
// The picture: the frames and the positions are matrices, each band an arrow on its own plane, time a line of dots, the token counts bars against the budget.
// Blue = the patch we follow (its cell, its arrows, its frame), yellow = the other patch, green = fits in the budget, red = goes over it.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const turn = (deg, r = 1) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)]
const CIRCLE = { curve: Array.from({ length: 31 }, (_, i) => turn(i * 6)), color: 'grey', dash: true }
const say = (x, y, label, color = 'ink', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
// one band: the followed patch's arrow, and the other patch's when there is one
const band = (deg, other) => [CIRCLE, ...(other == null ? [] : [{ arrow: [[0, 0], turn(other)], color: 'yellow', dash: true }]), { arrow: [[0, 0], turn(deg)], color: 'blue' },
  say(0, -0.18, other == null ? `${deg}°` : `écart ${deg - other}°`, other == null ? 'blue' : 'ink')]
const FRAME = (from) => [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => from + 4 * r + c))
const BUDGET = 32768, fr = (v) => v.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')
const limit = (x0, x1) => [{ seg: [[x0, BUDGET], [x1, BUDGET]], dash: true }, say(x1, BUDGET + 2600, 'budget : 32 768', 'ink', 'end')]
const bars = (list) => list.flatMap(([v, color, under, under2], i) => [{ bar: [i + 1, v], width: 0.55, color, label: fr(v) }, say(i + 1, -4200, under), ...(under2 ? [say(i + 1, -8800, under2, 'grey')] : [])])
const RATES = [[48600, 'red', '1 FPS'], [24300, 'green', '0,5 FPS'], [12150, 'grey', '0,25 FPS'], [4860, 'grey', '0,1 FPS']]
const bandNode = (x, label) => ({ at: px(x, 0), kind: 'chart', w: 3, h: 2.02, x: [-1.3, 1.3], y: [-0.25, 1.5], label, draw: [] })
window.SCENE = {
  nodes: {
    f0: { at: px(-85, 0), kind: 'matrix', cw: 32, rows: FRAME(0), label: 'image t = 0' },
    f1: { at: px(85, 0), kind: 'matrix', cw: 32, rows: FRAME(12), label: 'image t = 1' },
    pos: { at: px(0, 175), kind: 'matrix', cw: 80, rows: [['', 't', 'h', 'w'], ['patch 23', 1, 2, 3], ['au-dessus', 1, 1, 3], ['avant', 0, 2, 3]], label: 'trois numéros' },
    bt: bandNode(-140, 'bande t'), bh: bandNode(0, 'bande h'), bw: bandNode(140, 'bande w'),
    all: { at: px(0, 40), kind: 'matrix', cw: 98, rows: [['', 't', 'h', 'w'], ['mot n° 12', 12, 0, 0], ['patch image', 0, 5, 7], ['patch vidéo', 3, 5, 7]], label: 'une position pour tout' },
    time: { at: px(0, 40), kind: 'chart', w: 9, h: 3.6, x: [-1.1, 4.5], y: [0, 3], ticks: { x: [0, 1, 2, 3, 4] }, axes: { x: 'secondes' }, draw: [] },
    cost: { at: px(0, 60), kind: 'chart', w: 9.4, h: 5.6, x: [0.4, 4.6], y: [-11000, 56000], draw: [] },
  },
  metrics: ['Position', 'FPS', 'Tokens vidéo'],
  legend: { 'le patch suivi': '#1d5fbf', 'l\'autre patch': '#b7791f', 'tient dans le budget': '#2e7d32', 'dépasse': '#c4242a' },
  steps: [
    { name: 'Un seul numéro ne suffit plus', text: 'Rappel : <i>RoPE</i> fait tourner le vecteur d\'un token d\'un angle égal à sa position × un pas, et le score d\'attention ne lit plus que l\'écart entre deux positions. Numérote ainsi les patches (les carrés d\'image devenus tokens) d\'une vidéo de 2 images de 3 × 4 patches. Pour le patch 23, le voisin du dessus (19) est à 4 numéros, la même case une image plus tôt (11) à 12. Rien dans « 4 » ou « 12 » ne dit « au-dessus » ni « avant ».',
      show: ['f0', 'f1'], cells: { f1: { '2,3': 'on' } }, badge: { f1: 'patch 23' },
      metrics: { Position: '1 numéro : 23', FPS: '–', 'Tokens vidéo': '–' } },
    { name: 'Trois numéros par token', text: 'Qwen2-VL (2024) donne à chaque token trois numéros : <b>t</b>, l\'image dans la vidéo ; <b>h</b>, la ligne ; <b>w</b>, la colonne. Le patch 23 devient (t = 1, h = 2, w = 3). Son voisin du dessus ne change que h, la même case une image plus tôt ne change que t.',
      show: ['f0', 'f1', 'pos'], cells: { f1: { '2,3': 'on' }, pos: { '1,*': 'on' } },
      metrics: { Position: '(1, 2, 3)' } },
    { name: 'M-RoPE : une bande par numéro', text: '<i>M-RoPE</i> (Multimodal RoPE) coupe le vecteur du token en trois bandes, une par numéro, et fait tourner chaque bande de son propre angle. Ici le vecteur a 6 nombres, donc 3 paires, et une paire tourne de 30° par unité (exemple inventé ; le dépôt coupe 96 nombres en 3 bandes de 32). Le patch (1, 2, 3) tourne de <b>30°</b>, <b>60°</b> et <b>90°</b>.',
      show: ['bt', 'bh', 'bw'], chart: { bt: band(30), bh: band(60), bw: band(90) }, badge: { bt: 't = 1', bh: 'h = 2', bw: 'w = 3' },
      metrics: { Position: '30°, 60°, 90°' } },
    { name: 'Le score lit trois écarts', text: 'Chaque bande ne lit que l\'écart sur son axe, et le score additionne les trois. Avec le voisin du dessus (1, 1, 3), en pointillé : 0° d\'écart en t, 30° en h, 0° en w. Si chaque paire vaut [1, 0] avant de tourner, le score est 1 + cos 30° + 1 = <b>2,87</b> (cos 30° = 0,87), au lieu de 3 pour deux patches au même endroit : « au-dessus » s\'écrit dans la bande h seule et ne se confond plus avec « une image plus tôt ».',
      show: ['bt', 'bh', 'bw'], chart: { bt: band(30, 30), bh: band(60, 30), bw: band(90, 90) }, badge: { bt: '1 et 1', bh: '2 et 1', bw: '3 et 3' },
      metrics: { Position: 'score 2,87' } },
    { name: 'Texte, image, vidéo : un seul code', text: 'Le même code sert pour tout ce qui entre dans le modèle. Un mot n\'a qu\'un rang : (rang, 0, 0). Un patch d\'une image seule n\'a pas de temps : (0, h, w). Un patch de vidéo a les trois. Les trois lignes sont les exemples du code du dépôt.',
      show: ['all'], cells: { all: { '3,*': 'on' } },
      metrics: { Position: '(t, h, w)' } },
    { name: 't en secondes, pas en rang', text: 'On ne garde pas toutes les images d\'une vidéo : on en prend quelques-unes par seconde, le <i>FPS</i> (<i>frames per second</i>). Si t est le rang de l\'image gardée, l\'image n° 4 est à la seconde 4 quand on en garde 1 par seconde, et à la seconde 1 quand on en garde 4. Qwen2.5-VL (2025) règle t sur l\'heure de l\'image : l\'écart entre deux t suit les secondes écoulées, quel que soit le rythme, sans ajouter un seul token.',
      show: ['time'], chart: { time: [
        ...[0, 1, 2, 3].map((s) => ({ dot: [s, 2], color: 'grey', r: 5 })), { dot: [4, 2], color: 'blue', r: 7 }, say(4.4, 2.45, 'n° 4 : 4 s', 'blue', 'end'), say(-1.05, 2, '1 FPS', 'ink', 'start'),
        ...Array.from({ length: 17 }, (_, i) => i / 4).filter((s) => s !== 1).map((s) => ({ dot: [s, 1], color: 'grey', r: 4 })), { dot: [1, 1], color: 'blue', r: 7 }, say(1, 1.45, 'n° 4 : 1 s', 'blue'), say(-1.05, 1, '4 FPS', 'ink', 'start')] },
      metrics: { Position: 't = secondes', FPS: '1 ou 4' } },
    { name: 'Chaque image gardée coûte', text: 'Tokens d\'une vidéo = durée × FPS × tokens par image. Le dépôt compte 81 tokens par image et se donne un budget de 32 768 tokens. Une caméra de surveillance, 10 minutes à 1 FPS : 600 images × 81 = <b>48 600</b> tokens. Ça dépasse le budget.',
      show: ['cost'], chart: { cost: [...bars(RATES.slice(0, 1)), ...limit(0.4, 4.6)] },
      metrics: { Position: '–', FPS: '1', 'Tokens vidéo': ['48 600', 'bad'] } },
    { name: 'Le FPS le plus haut qui tient', text: 'La règle du <i>dynamic FPS</i> : FPS maximal = budget ÷ (durée × tokens par image), puis on prend, dans une liste, le FPS le plus haut qui ne le dépasse pas. Ici 32 768 ÷ (600 × 81) = 0,67. La liste d\'une vidéo calme, dans le code du dépôt : 1 ; 0,5 ; 0,25 ; 0,1. On prend <b>0,5</b> : 300 images, 24 300 tokens.',
      show: ['cost'], chart: { cost: [...bars(RATES), ...limit(0.4, 4.6)] },
      metrics: { FPS: '0,5', 'Tokens vidéo': ['24 300', 'good'] } },
    { name: 'Le mouvement choisit la liste', text: 'Un échange de tennis de 30 secondes : FPS maximal = 32 768 ÷ (30 × 81) = 13,5. La liste d\'une vidéo agitée commence à 8, donc <b>8 FPS</b> : 240 images, 19 440 tokens. Une recette de 30 secondes, mouvement moyen, liste qui commence à 4 : 120 images, 9 720 tokens. Peu d\'images là où rien ne bouge, beaucoup là où un geste dure un quart de seconde.',
      show: ['cost'], chart: { cost: [...bars([[19440, 'green', 'tennis', '8 FPS'], [9720, 'green', 'recette', '4 FPS'], [24300, 'green', 'caméra', '0,5 FPS']]), ...limit(0.4, 3.6)] },
      metrics: { FPS: '8 · 4 · 0,5', 'Tokens vidéo': ['tous sous 32 768', 'good'] } },
  ],
}
}
