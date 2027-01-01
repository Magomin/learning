// The scene of the lesson: two defenses against cloned voices, a detector (judged by its EER) and a watermark (judged by the bits read back).
// From the repo's lesson and its code: the detector gives a score per clip and a threshold cuts ; FAR = fakes accepted, FRR = real voices rejected,
// the EER is the error where the two are equal (its eer() function, redone here in a few lines of node) ; 0.42 % EER on ASVspoof 2019 LA,
// 7.23 % on ASVspoof 5, 5 to 10 % expected in the wild ; AudioSeal adds a signal to the sound (watermarked = audio + watermark) that carries
// 16 bits and survives MP3 ; the 16-bit payload 1011010011010110 is the one of its code ; under pitch shift every watermark falls below 0.6
// of Bit Recovery Accuracy (AudioMarkBench, quoted by the repo) ; C2PA is a signed manifest that re-encoding strips.
// Invented here, recomputed with node: the 10 scores (real 0.9 0.8 0.7 0.6 0.3, fake 0.1 0.2 0.4 0.5 0.75) and all that follows from them
// (threshold 0.55 → FAR 1/5, FRR 1/5 ; 0.35 → 3/5 and 1/5 ; 0.85 → 0 and 4/5 ; EER 20 %) ; the two curves of the watermark step ;
// the 16 bits read after the pitch shift (7 wrong, 9 / 16 = 56 %).
// The picture: each clip as a dot on the score axis, the threshold as a line, FAR and FRR as two stepped curves, the sound and its watermark as two waves,
// the payload as a table folded in two lines of 8 bits, the three layers as a table (its first row is the header).
// Green = a real voice, yellow = a fake, black = the threshold and the sound, blue = the watermark and a bit read right, red = a bit lost.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const REAL = [0.9, 0.8, 0.7, 0.6, 0.3], FAKE = [0.1, 0.2, 0.4, 0.5, 0.75]
const fr = (v) => String(v).replace('.', ',')
const row = (scores, y, color) => scores.flatMap((s) => [{ dot: [s, y], color }, { text: [s, y + 0.45], label: fr(s), color }])
const CLIPS = [...row(REAL, 2.2, 'green'), ...row(FAKE, 0.9, 'yellow'), { text: [1.08, 2.2], label: 'vrais', color: 'green', anchor: 'end' }, { text: [1.08, 0.9], label: 'faux', color: 'yellow', anchor: 'end' }]
const cut = (t, label, dash) => [{ seg: [[t, 0], [t, 3.3]], color: 'ink', dash }, { text: [t, 3.55], label }]
const FAR = { curve: [[0, 100], [0.1, 100], [0.1, 80], [0.2, 80], [0.2, 60], [0.4, 60], [0.4, 40], [0.5, 40], [0.5, 20], [0.75, 20], [0.75, 0], [1, 0]], color: 'yellow' }
const FRR = { curve: [[0, 0], [0.3, 0], [0.3, 20], [0.6, 20], [0.6, 40], [0.7, 40], [0.7, 60], [0.8, 60], [0.8, 80], [0.9, 80], [0.9, 100], [1, 100]], color: 'green' }
const SOUND = { curve: Array.from({ length: 201 }, (_, i) => [i / 2, 2 + 1.2 * Math.sin(2 * Math.PI * i / 50) + 0.5 * Math.sin(2 * Math.PI * i / 18)]), color: 'ink' }
const MARK = { curve: Array.from({ length: 201 }, (_, i) => [i / 2, -1.7 + 0.3 * Math.sin(2 * Math.PI * i / 7) * Math.sin(2 * Math.PI * i / 90)]), color: 'blue' }
const SENT = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0], LOST = [1, 3, 4, 8, 10, 13, 15]
const BACK = SENT.map((bit, i) => (LOST.includes(i) ? 1 - bit : bit))
const fold = (read) => [['posé', ...SENT.slice(0, 8)], ['lu', ...read.slice(0, 8)], ['posé', ...SENT.slice(8)], ['lu', ...read.slice(8)]]
const tint = (read) => Object.fromEntries(read.map((bit, i) => [`${i < 8 ? 1 : 3},${i % 8 + 1}`, bit === SENT[i] ? 'on' : 'hot']))
window.SCENE = {
  nodes: {
    scores: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0, 1.1], y: [0, 4], ticks: { x: [0.2, 0.4, 0.6, 0.8, 1] }, axes: { x: 'score' }, draw: CLIPS },
    rates: { at: px(0, 0), kind: 'chart', w: 9, h: 5, x: [0, 1.05], y: [0, 115], ticks: { x: [0.2, 0.4, 0.6, 0.8, 1], y: [20, 40, 60, 80, 100] }, axes: { x: 'seuil', y: '%' }, draw: [] },
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0, 100], y: [-3, 4.6], draw: [] },
    bits: { at: px(0, 0), kind: 'matrix', cw: 44, rows: fold(SENT), label: '16 bits, sur deux lignes' },
    layers: { at: px(0, 0), kind: 'matrix', cw: 132, rows: [['défense', 'ce qu\'elle dit', 'tombe si'], ['manifeste C2PA', 'qui, quand', 'ré-encodage'], ['watermark', 'fait par IA', 'pitch shift'], ['détecteur', 'sonne faux', 'attaque inconnue']], label: 'trois couches' },
  },
  metrics: ['Seuil', 'FAR · FRR', 'Bits relus'],
  steps: [
    { name: 'Un détecteur : un score par clip', text: 'Une voix se clone à partir de quelques secondes d\'audio. Première défense : un <b>détecteur</b> (la famille AASIST dans le dépôt), un classifieur qui écoute un clip et sort un score : proche de 1, « ça sonne vrai » ; proche de 0, « ça sonne synthétique ». Exemple inventé : 10 clips, 5 vraies voix (vert) et 5 faux (jaune). Les deux groupes se chevauchent : un faux monte à 0,75, un vrai tombe à 0,3.',
      show: ['scores'],
      metrics: { Seuil: '–', 'FAR · FRR': '–', 'Bits relus': '–' } },
    { name: 'Un seuil, deux erreurs', text: 'Pour décider, on pose un seuil : score ≥ 0,55, le clip est accepté comme vrai. Deux erreurs possibles. Le <b>FAR</b> (<i>false acceptance rate</i>) : la part des faux acceptés, ici 1 sur 5 (le 0,75) = <b>20 %</b>. Le <b>FRR</b> (<i>false rejection rate</i>) : la part des vrais rejetés, ici 1 sur 5 (le 0,3) = <b>20 %</b>.',
      show: ['scores'], chart: { scores: [...cut(0.55, 'seuil 0,55 : accepté →')] },
      metrics: { Seuil: '0,55', 'FAR · FRR': '20 % · 20 %' } },
    { name: 'Bouger le seuil : l\'une contre l\'autre', text: 'Seuil à 0,35 : trois faux passent (0,4, 0,5, 0,75), FAR = 3 / 5 = <b>60 %</b> ; le FRR reste à 20 %. Seuil à 0,85 : plus aucun faux ne passe, FAR = 0 %, mais quatre vrais sont rejetés (0,8, 0,7, 0,6, 0,3) : FRR = 4 / 5 = <b>80 %</b>. On ne baisse jamais une erreur sans monter l\'autre : le seuil se choisit selon ce qui coûte le plus cher, une fraude ou un client bloqué.',
      show: ['scores'], chart: { scores: [...cut(0.35, '0,35 : FAR 60 %', true), ...cut(0.85, '0,85 : FRR 80 %', true)] },
      metrics: { Seuil: '0,35 ou 0,85', 'FAR · FRR': ['60 % ou 80 %', 'bad'] } },
    { name: 'L\'EER : là où elles se croisent', text: 'On trace les deux erreurs pour tous les seuils : le FAR (jaune) descend, le FRR (vert) monte. Le point où elles sont égales est l\'<b>EER</b> (<i>equal error rate</i>) : ici <b>20 %</b>. C\'est la note d\'un détecteur en un seul nombre, sans avoir à choisir de seuil. Le dépôt donne 0,42 % sur le vieux benchmark ASVspoof 2019 LA, 7,23 % sur ASVspoof 5 (32 attaques, prises de son réelles), et 5 à 10 % à attendre sur le terrain.',
      show: ['rates'], chart: { rates: [FAR, FRR, { text: [0.27, 88], label: 'FAR', color: 'yellow' }, { text: [0.93, 108], label: 'FRR', color: 'green' }, { dot: [0.55, 20], color: 'ink' }, { text: [0.55, 7], label: 'EER 20 %' }] },
      metrics: { Seuil: '0,5 à 0,6', 'FAR · FRR': '20 % = 20 %' } },
    { name: 'Le watermark : un signal ajouté', text: 'Deuxième défense, pour celui qui <b>produit</b> la voix : le <i>watermark</i> (filigrane). Un réseau, le générateur d\'AudioSeal (Meta), fabrique un petit signal inaudible et on l\'additionne au son, échantillon par échantillon : son marqué = son + watermark. Un second réseau, le détecteur, a appris à le retrouver. Ce signal porte un message de <b>16 bits</b> : quel modèle, quel utilisateur.',
      show: ['wave'], chart: { wave: [SOUND, MARK, { text: [50, 4.1], label: 'le son' }, { text: [50, -0.9], label: '+ le watermark (grossi ici)', color: 'blue' }] },
      metrics: { Seuil: '–', 'FAR · FRR': '–', 'Bits relus': '–' } },
    { name: 'Relire les 16 bits', text: 'Le message posé est celui du code du dépôt : 1011 0100 1101 0110. Après une compression MP3, le détecteur relit les 16 bits sans faute : la <i>Bit Recovery Accuracy</i> (part des bits relus justes) vaut 16 / 16 = <b>100 %</b>. AudioSeal a été entraîné pour ça : il tient la compression MP3 et AAC, l\'égalisation, le bruit, un changement de vitesse de ±10 %.',
      show: ['bits'], rows: { bits: fold(SENT) }, cells: { bits: tint(SENT) },
      metrics: { 'Bits relus': ['16 / 16 = 100 %', 'good'] } },
    { name: 'Pitch shift : le watermark tombe', text: 'L\'attaquant décale la hauteur de la voix (<i>pitch shift</i>). Ici (exemple inventé) 7 bits sortent faux, en rouge : 9 / 16 = <b>56 %</b>. Or répondre au hasard donne déjà 50 %, un bit sur deux. D\'après AudioMarkBench, cité par le dépôt, tous les watermarks passent sous 60 % avec cette attaque : autant dire effacés. D\'où la règle : un watermark seul ne suffit pas, il faut aussi le détecteur.',
      show: ['bits'], rows: { bits: fold(BACK) }, cells: { bits: tint(BACK) },
      metrics: { 'Bits relus': ['9 / 16 = 56 %', 'bad'] } },
    { name: 'Trois couches, chacune sa faille', text: 'Le dépôt empile trois défenses. Le <b>manifeste C2PA</b> : une fiche signée dans le fichier (outil, auteur, date) ; il suffit de ré-encoder le fichier pour la perdre. Le <b>watermark</b> : il est dans le son, il survit au ré-encodage, pas au pitch shift. Le <b>détecteur</b> : il ne demande rien au fraudeur, mais il se trompe 5 à 10 % du temps, plus encore sur une attaque qu\'il n\'a jamais vue. Chacune couvre la faille d\'une autre.',
      show: ['layers'], cells: { layers: { '1,2': 'hot', '2,2': 'hot', '3,2': 'hot' } },
      metrics: { 'Bits relus': '–' } },
  ],
}
}
