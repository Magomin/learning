// The scene of the lesson: generating music the MusicGen way, a language model over the tokens of a neural codec.
// From the repo's lesson: MusicGen predicts EnCodec tokens one after the other (32 kHz, 4 codebooks), conditioned on the text,
// then EnCodec decodes them ; it struggles past 30 s ; Stable Audio is a diffusion on compressed audio ; FAD is a Fréchet distance
// between real and generated embeddings, lower is better ; the model map (length, vocals, licence) ; its code asks for 10 s.
// From the MusicGen paper the repo links (not from the repo's text): 50 frames per second, the 4 tokens of a frame in one pass.
// Counts recomputed: 32 000 / 50 = 640 samples per frame ; 50 × 4 = 200 tokens per second, 160 times fewer than 32 000 ;
//   10 s → 320 000 samples, 500 frames, 2 000 tokens.
// Invented here: the shape of the waveform, the token ids of the grid, the five candidates and their probabilities ;
//   the residual example (one number 6,74 instead of a vector, four codebooks of four entries: 0 2 4 6 · 0 0,5 1 1,5 · 0 0,1 0,2 0,3 · 0 0,02 0,04 0,06,
//   which give 6 → 6,5 → 6,7 → 6,74, remainders 0,74 0,24 0,04 0) ;
//   the FAD example in one dimension, (difference of the means)² + (difference of the spreads)²: real music mean 4 spread 1,
//   model A mean 5,5 spread 1,5 → 2,25 + 0,25 = 2,5 ; model B mean 4,5 spread 1 → 0,25.
// The picture: the sound as a curve, the tokens as a grid (one column per frame, one row per codebook), the prompt as word chips,
// the model's answer as bars, the residual codebooks as a curve that climbs to its target, the diffusion as three curves from noise to music,
// the FAD as bell curves, the model map as a table.
// Black = real sound, yellow = the text of the prompt, blue = tokens the model writes, grey = noise or a target, green = good, red = bad.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const music = (x) => 0.85 * Math.sin(2 * Math.PI * 1.5 * x) * (0.45 + 0.55 * Math.abs(Math.sin(Math.PI * x / 2))) + 0.22 * Math.sin(2 * Math.PI * 7 * x)
const noise = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 1.15
const line = (mix, color) => ({ curve: Array.from({ length: 241 }, (_, i) => [i / 40, mix * music(i / 40) + (1 - mix) * noise(i)]), color })
const CUTS = [1, 2, 3, 4, 5].map((x) => ({ seg: [[x, -1.3], [x, 1.3]], dash: true, color: 'grey' }))
const NAMES = [1, 2, 3, 4, 5, 6].map((n) => ({ text: [n - 0.5, -1.16], label: `t${n}`, color: 'grey' }))
const IDS = [[731, 204, 731, 1209, 204, 731], [88, 1520, 90, 412, 1520, 88], [1901, 37, 640, 1333, 37, 1901], [5, 977, 1644, 260, 977, 12]]
// the grid with its first n columns written, the next one asked (?), the others still to come
const grid = (n) => IDS.map((row, k) => [`cb ${k + 1}`, ...row.map((id, c) => (c < n ? id : c === n ? '?' : '·'))])
const column = (c, tint) => ({ [`*,${c}`]: tint })
const CANDIDATES = [17, 204, 731, 1209, 1890]
const bars = (values, pick) => [...values.map((v, i) => ({ bar: [i + 1, v], width: 0.55, color: i === pick ? 'blue' : 'grey', label: String(v).replace('.', ',') })), ...CANDIDATES.map((id, i) => ({ text: [i + 1, -0.17], label: String(id) }))]
const bell = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
const REAL = [{ fn: bell(4, 1), color: 'ink' }, { text: [3.2, 0.43], label: 'vraie musique', anchor: 'end' }, { seg: [[4, 0], [4, 0.399]], dash: true, color: 'ink' }]
const stack = (y, label) => ({ at: px(0, y), kind: 'chart', w: 9, h: 2, x: [0, 6], y: [-1.3, 1.3], draw: [], label })
window.SCENE = {
  nodes: {
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 3.5, x: [0, 6], y: [-1.3, 1.3], draw: [], label: 'le son : une courbe au fil du temps' },
    codes: { at: px(0, 200), kind: 'matrix', cw: 46, rows: grid(6), label: 'tokens : 1 colonne = 1 trame' },
    p1: { at: px(-115, -120), kind: 'token', text: 'lo-fi', color: 'yellow' },
    p2: { at: px(0, -120), kind: 'token', text: 'hip-hop', color: 'yellow', label: 'le prompt' },
    p3: { at: px(115, -120), kind: 'token', text: 'drums', color: 'yellow' },
    probs: { at: px(0, 215), kind: 'chart', w: 9, h: 2.4, x: [0.4, 5.6], y: [0, 1.15], axes: { y: 'probabilité du token suivant' }, draw: [] },
    rvq: { at: px(0, 130), kind: 'chart', w: 9, h: 5, x: [0, 4.6], y: [5.6, 7], ticks: { x: [1, 2, 3, 4], y: [6, 6.5, 7] }, axes: { x: 'codebooks utilisés', y: 'valeur reconstruite' }, draw: [] },
    d0: stack(-70, 'départ : du bruit'), d1: stack(75, 'à mi-chemin'), d2: stack(220, 'fin : le clip'),
    fad: { at: px(0, 130), kind: 'chart', w: 9, h: 5, x: [0, 10], y: [0, 0.48], ticks: { x: [2, 4, 6, 8] }, draw: [], label: 'le résumé de chaque clip, en un nombre' },
    names: { at: px(-139, 150), kind: 'matrix', cw: 160, rows: [['modèle'], ['MusicGen-large'], ['Stable Audio Open'], ['ACE-Step XL'], ['Suno v5']] },
    vals: { at: px(89, 150), kind: 'matrix', cw: 86, rows: [['durée', 'voix', 'licence'], ['30 s', 'non', 'MIT'], ['47 s', 'non', 'non comm.'], ['> 2 min', 'oui', 'Apache-2.0'], ['4 min', 'oui', 'payante']] },
  },
  metrics: ['Clip', 'À prédire', 'FAD (bas = mieux)'],
  steps: [
    { name: 'Un son, c\'est trop de nombres', text: 'Tu écris « lo-fi hip-hop drums » et tu veux de la musique. Rappel : un son numérique est une courbe, mesurée ici 32 000 fois par seconde (32 kHz). Un clip de 10 s, c\'est donc <b>320 000 nombres</b>. Un <i>language model</i> écrit un élément à la fois en relisant tout ce qui précède : à cette longueur, il perd le fil bien avant la première mesure de batterie.',
      show: ['wave'], at: { wave: px(0, 110) }, chart: { wave: [line(1, 'ink')] },
      metrics: { Clip: '10 s', 'À prédire': ['320 000 nombres', 'bad'], 'FAD (bas = mieux)': '–' } },
    { name: 'Le codec : des trames et des tokens', text: 'MusicGen ne touche pas à la courbe. Un <i>codec</i> neuronal, EnCodec, la coupe en <b>trames</b> : 50 par seconde, soit 32 000 / 50 = 640 mesures chacune (t1 à t6 ici). Il remplace chaque trame par <b>4 tokens</b>, des numéros d\'entrées dans 4 dictionnaires de sons appelés <i>codebooks</i> (cb 1 à cb 4). Une seconde : 50 × 4 = <b>200 tokens</b> au lieu de 32 000 nombres, 160 fois moins.',
      show: ['wave', 'codes'], chart: { wave: [...CUTS, line(1, 'ink'), ...NAMES] }, cells: { codes: column(1, 'on') }, flow: [['wave', 'codes']],
      metrics: { Clip: '1 s', 'À prédire': '200 tokens' } },
    { name: 'Pourquoi 4 codebooks : chacun corrige le reste', text: 'Exemple inventé, avec un seul nombre par trame : <b>6,74</b>. Le codebook 1 n\'a que 4 entrées (0, 2, 4, 6) : la plus proche est 6, il reste 0,74. Le codebook 2 (0 ; 0,5 ; 1 ; 1,5) code ce reste : 0,5, il reste 0,24. Le 3 (pas de 0,1) donne 0,2, reste 0,04 ; le 4 (pas de 0,02) donne 0,04. Somme : 6 + 0,5 + 0,2 + 0,04 = 6,74. Le premier token porte le gros du son, les suivants le détail.',
      show: ['rvq'], chart: { rvq: [{ seg: [[0, 6.74], [4.6, 6.74]], dash: true, color: 'grey' }, { text: [2.4, 6.88], label: 'cible : 6,74', color: 'grey' },
        { curve: [[1, 6], [2, 6.5], [3, 6.7], [4, 6.74]], color: 'blue' }, { dot: [1, 6], color: 'blue', label: '6' }, { dot: [2, 6.5], color: 'blue', label: '6,5' }, { dot: [3, 6.7], color: 'blue', label: '6,7' }, { dot: [4, 6.74], color: 'blue', label: '6,74' },
        { seg: [[1, 6], [1, 6.74]], dash: true, color: 'red' }, { text: [0.93, 6.4], label: 'reste 0,74', color: 'red', anchor: 'end' }, { seg: [[2, 6.5], [2, 6.74]], dash: true, color: 'red' }, { text: [2.1, 6.3], label: 'reste 0,24', color: 'red', anchor: 'start' }] },
      metrics: { Clip: '1 trame', 'À prédire': '4 tokens' } },
    { name: 'Le modèle devine le token suivant', text: 'La musique est devenue une grille de numéros : c\'est un texte, dans une langue de sons. MusicGen est un language model entraîné sur cette langue. Il lit le prompt (en jaune) et la grille déjà écrite, encore vide ici (les « ? » sont la trame demandée), puis donne une probabilité à chaque numéro possible. Sur 5 candidats inventés, le 731 reçoit 0,6 : on tire au sort selon ces probabilités, et le 731 sort.',
      show: ['p1', 'p2', 'p3', 'codes', 'probs'], at: { codes: px(0, 40) }, rows: { codes: grid(0) }, chart: { probs: bars([0.05, 0.1, 0.6, 0.2, 0.05], 2) },
      metrics: { Clip: '10 s', 'À prédire': '2 000 tokens' } },
    { name: 'La boucle : une trame par pas', text: 'Le token choisi est écrit dans la grille, et le modèle recommence avec une grille plus longue. MusicGen sort les 4 tokens d\'une trame dans le même pas : 50 pas par seconde de musique. Ici 3 trames sont écrites (en bleu), la quatrième est demandée (les « ? »). Pour 10 s : 10 × 50 = 500 pas, 500 × 4 = <b>2 000 tokens</b>. Chaque pas relit tout : passé 30 s, le modèle se répète ou dérive.',
      show: ['p1', 'p2', 'p3', 'codes', 'probs'], at: { codes: px(0, 40) }, rows: { codes: grid(3) }, cells: { codes: { '*,1': 'on', '*,2': 'on', '*,3': 'on' } }, chart: { probs: bars([0.05, 0.1, 0.15, 0.65, 0.05], 3) },
      metrics: { Clip: 'pas 4 sur 500' } },
    { name: 'Le décodeur rend le son', text: 'Quand la grille est pleine, elle repart dans le codec, côté décodeur cette fois : chaque colonne de 4 tokens redevient 640 mesures de la courbe, et les trames mises bout à bout font le clip. Le language model n\'a jamais vu une seule mesure du son : il a écrit 2 000 numéros, et le codec a fait le reste.',
      show: ['wave', 'codes'], chart: { wave: [...CUTS, line(1, 'blue'), ...NAMES] }, cells: { codes: { '*,1': 'on', '*,2': 'on', '*,3': 'on', '*,4': 'on', '*,5': 'on', '*,6': 'on' } }, flow: [['codes', 'wave']],
      metrics: { Clip: '10 s', 'À prédire': ['2 000 tokens', 'good'] } },
    { name: 'L\'autre famille : la diffusion', text: 'Stable Audio ne lit pas de gauche à droite. Rappel : la <i>diffusion</i> part d\'un clip de bruit pur et le nettoie en plusieurs passes, tout le clip à la fois, guidée par le texte (en vrai sur une version compressée du son, pas sur la courbe). Le dépôt la conseille pour les boucles, les ambiances et le <i>sound design</i>, moins pour une chanson avec couplets et refrain.',
      show: ['d0', 'd1', 'd2'], chart: { d0: [line(0, 'grey')], d1: [line(0.55, 'grey')], d2: [line(1, 'blue')] },
      metrics: { Clip: '47 s max', 'À prédire': 'tout le clip' } },
    { name: 'Noter un modèle : le FAD', text: 'Comment savoir si la sortie ressemble à de la musique ? Un réseau qui écoute résume chaque clip en nombres (<i>embedding</i>), et on compare le nuage des vrais morceaux à celui des clips générés : c\'est le <i>Fréchet Audio Distance</i>. Avec un seul nombre par clip (exemple inventé) : FAD = (écart des moyennes)² + (écart des étalements)². Modèle A : (4 − 5,5)² + (1 − 1,5)² = <b>2,5</b>. Modèle B : (4 − 4,5)² + 0 = <b>0,25</b>, bien plus proche.',
      show: ['fad'], chart: { fad: [...REAL, { fn: bell(5.5, 1.5), color: 'red' }, { text: [6.7, 0.29], label: 'A : FAD 2,5', color: 'red', anchor: 'start' }, { fn: bell(4.5, 1), color: 'green' }, { text: [5.1, 0.43], label: 'B : FAD 0,25', color: 'green', anchor: 'start' }] },
      metrics: { Clip: '–', 'À prédire': '–', 'FAD (bas = mieux)': ['A 2,5 · B 0,25', 'good'] } },
    { name: 'Choisir : durée, voix, licence', text: 'Le dernier tri n\'est pas technique. Les modèles ouverts sous licence libre (en vert) se livrent sans souci, mais MusicGen ne chante pas. La licence de Stable Audio Open interdit l\'usage commercial (en rouge). Pour une chanson avec voix : ACE-Step en ouvert, ou un service payant comme Suno, qui vend une licence par morceau. Et la loi (EU AI Act en Europe, SB 942 en Californie) demande de déclarer qu\'un morceau est généré.',
      show: ['names', 'vals'], cells: { vals: { '1,2': 'ok', '3,2': 'ok', '2,2': 'hot' } },
      metrics: { 'FAD (bas = mieux)': '–' } },
  ],
}
}
