// The scene of the lesson: BERT's masked language modeling on one sentence, then on 1000 tokens.
// From the repo's lesson: 15 % of the tokens are chosen; of those 80 % become [MASK], 10 % a random token, 10 % stay unchanged;
// the label is the original token at a chosen position and −100 (ignored by the loss) elsewhere; the encoder reads both sides;
// fine-tuning swaps the MLM head for a classification head on [CLS], the encoder frozen.
// Invented here, and said so in the text: the sentence « Paul boit du lait », the four probabilities at the [MASK] (boit 0.70, verse 0.15, vend 0.10, tapis 0.05),
// the text of 1000 tokens, and « super film » → positif 90 %. Recomputed: −ln(0.70) = 0.357, −ln(0.05) = 2.996,
// 1000 × 0.15 = 150, 150 × 0.8 = 120, 150 × 0.1 = 15.
// The picture: a word is a token, what a position may read is a table, the model's answer is bars, the counts are bars.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const BLUE = 'position à deviner', GREEN = 'le bon mot'
const HEAD = ['', 'Paul', '[MASK]', 'du', 'lait']
const table = (r, rows, label) => ({ at: P(1.65, r), kind: 'matrix', cw: 62, rows, label })
const names = (list, y) => list.map((label, n) => ({ text: [n + 1, y], label }))
const PROBS = [0.7, 0.15, 0.1, 0.05]
const probs = [...PROBS.map((p, n) => ({ bar: [n + 1, p], color: n ? 'grey' : 'green', label: `${Math.round(p * 100)} %` })), ...names(['boit', 'verse', 'vend', 'tapis'], -0.09)]
const split = [{ bar: [1, 120], color: 'blue', label: '120' }, { bar: [2, 15], color: 'blue', label: '15' }, { bar: [3, 15], color: 'blue', label: '15' }, ...names(['[MASK]', 'hasard', 'inchangé'], -17)]
const nodes = {
  paul: { at: P(0, 0), kind: 'token', color: 'white', text: 'Paul' }, mask: { at: P(1.1, 0), kind: 'token', color: 'blue', text: '[MASK]' },
  du: { at: P(2.2, 0), kind: 'token', color: 'white', text: 'du' }, lait: { at: P(3.3, 0), kind: 'token', color: 'white', text: 'lait' },
  see: table(3.6, [HEAD, ['BERT', 'lu', 'lu', 'lu', 'lu'], ['GPT', 'lu', 'lu', 'caché', 'caché']], 'ce que lit la position 2'),
  probs: { at: P(1.65, 5.6), kind: 'chart', w: 6.5, h: 3.6, x: [0.4, 4.6], y: [-0.18, 0.85], label: 'réponse du modèle au [MASK]' },
  labels: table(0.5, [HEAD, ['label', '−100', 'boit', '−100', '−100'], ['loss', 'ignoré', '0,36', 'ignoré', 'ignoré']], 'ce que la loss compte'),
  count: { at: P(1.65, 5.6), kind: 'chart', w: 6.5, h: 5, x: [0.4, 2.6], y: [-180, 1000], label: 'un texte de 1000 tokens' },
  split: { at: P(1.65, 5.6), kind: 'chart', w: 6.5, h: 3.6, x: [0.4, 3.6], y: [-34, 150], label: 'les 150 positions choisies' },
  three: table(0.5, [['120', 'Paul', '[MASK]', 'du', 'lait'], ['15', 'Paul', 'tapis', 'du', 'lait'], ['15', 'Paul', 'boit', 'du', 'lait']], 'trois entrées, un label : boit'),
  cls: { at: P(0.2, 0), kind: 'token', color: 'white', text: '[CLS]' }, w1: { at: P(1.3, 0), kind: 'token', color: 'white', text: 'super' }, w2: { at: P(2.3, 0), kind: 'token', color: 'white', text: 'film' },
  enc: { at: P(0.9, 2.4), kind: 'neuron', size: 1.2, color: 'white', label: 'encoder gelé' },
  head: { at: P(2.9, 2.4), kind: 'neuron', size: 1.2, color: 'white', label: 'tête entraînée' },
  senti: { at: P(1.65, 7.1), kind: 'chart', w: 4.5, h: 2.4, x: [0.4, 2.6], y: [0, 1.25] },
}
const SENT = ['paul', 'mask', 'du', 'lait']
window.SCENE = {
  nodes,
  links: [['cls', 'enc'], ['w1', 'enc'], ['w2', 'enc'], ['enc', 'head']],
  metrics: ['Entrée', 'À deviner', 'Loss'],
  legend: { [BLUE]: '#1d5fbf', [GREEN]: '#2e7d32', 'caché au modèle': '#c4242a' },
  steps: [
    { name: 'Cacher un mot, le faire deviner', text: 'BERT (2018) est un <i>encoder</i> de transformer : une pile de blocs où chaque mot peut lire tous les autres. Pour l\'entraîner sans étiquettes écrites par des humains, on prend une phrase, on cache un mot derrière le token spécial <b>[MASK]</b> et on demande au modèle de retrouver le mot d\'origine. C\'est le <i>masked language modeling</i> (MLM). Exemple inventé : « Paul boit du lait » devient « Paul [MASK] du lait ».',
      show: SENT, badge: { mask: 'boit ?' }, state: { mask: 'on' },
      metrics: { 'Entrée': 'Paul [MASK] du lait', 'À deviner': 'boit', Loss: '–' } },
    { name: 'Lire des deux côtés', text: 'Dans un encoder, la position du [MASK] lit « Paul » à gauche <b>et</b> « du lait » à droite. Un modèle comme GPT, qui prédit le mot suivant, ne lirait que « Paul » : impossible de choisir entre boit, dort ou court. C\'est « du lait » qui désigne « boit ». On dit que BERT est <i>bidirectional</i> : il lit dans les deux sens.',
      show: [...SENT, 'see'], state: { mask: 'on' }, cells: { see: { '1,2': 'on', '2,2': 'on', '2,3': 'hot', '2,4': 'hot' } } },
    { name: 'Une probabilité par mot', text: 'À la position du [MASK], le modèle rend une probabilité pour chaque mot de son vocabulaire ; leur somme fait 100 %. Ici, chiffres inventés : « boit » <b>70 %</b>, « verse » 15 %, « vend » 10 %, « tapis » 5 %. Le bon mot est en tête, mais le modèle n\'en est pas encore sûr.',
      show: [...SENT, 'probs'], state: { mask: 'on' }, chart: { probs } },
    { name: 'La loss ne compte que la case cachée', text: 'Chaque position porte un <i>label</i>, la réponse attendue. Là où on a caché : le mot d\'origine, « boit ». Partout ailleurs : −100, le code que la loss ignore. La <i>loss</i> (la note de l\'erreur) est la cross-entropy à cette seule position : −ln(0,70) = <b>0,36</b> (ln à la calculatrice). Avec 5 % pour « boit », elle vaudrait −ln(0,05) = 3,0. Les trois autres positions ne pèsent rien.',
      show: ['labels', 'probs'], cells: { labels: { '0,2': 'on', '1,2': 'ok', '2,2': 'ok' } }, chart: { probs },
      metrics: { Loss: '−ln(0,70) = 0,36' } },
    { name: '15 % des tokens', text: 'Combien en cacher ? BERT tire au sort <b>15 %</b> des tokens. Sur un texte de 1000 tokens : 1000 × 0,15 = <b>150</b> positions à deviner, 850 laissées comme contexte. Personne n\'annote rien : le texte fournit lui-même la réponse de chaque exercice.',
      show: ['count'], chart: { count: [{ bar: [1, 850], label: '850' }, { bar: [2, 150], color: 'blue', label: '150' }, ...names(['contexte', 'à deviner'], -90)] },
      metrics: { 'Entrée': '1000 tokens', 'À deviner': '150', Loss: '–' } },
    { name: 'La règle 80 / 10 / 10', text: 'Les 150 positions choisies ne deviennent pas toutes [MASK]. 80 % le deviennent : 150 × 0,8 = <b>120</b>. 10 % sont remplacées par un mot pris au hasard dans le vocabulaire : <b>15</b>. 10 % restent telles quelles : <b>15</b>. Dans les trois cas le label est le mot d\'origine, et la loss compte la position.',
      show: ['split'], chart: { split },
      metrics: { 'À deviner': '120 + 15 + 15' } },
    { name: 'Pourquoi pas toujours [MASK]', text: '[MASK] n\'existe qu\'à l\'entraînement : en service, le modèle n\'en reçoit jamais. S\'il n\'apprenait à travailler que devant [MASK], il serait perdu devant une phrase normale. Avec les mots au hasard et les mots inchangés, n\'importe quel token peut être faux ou à retrouver : le modèle doit soigner sa lecture de <b>chaque</b> position. Trois entrées possibles ici, un seul label : « boit ».',
      show: ['three', 'split'], cells: { three: { '*,2': 'on' } }, chart: { split },
      metrics: { 'Entrée': '3 variantes', 'À deviner': 'boit' } },
    { name: 'Ensuite, on change la tête', text: 'Le BERT ainsi <i>pre-trained</i> (pré-entraîné) sert de socle. Pour classer des avis, on retire la couche qui devinait les mots et on pose une petite <b>tête</b> de classification sur le vecteur de <b>[CLS]</b>, un token spécial ajouté au début de chaque phrase pour la résumer. Dans le dépôt, seule la tête s\'entraîne, l\'encoder reste gelé : c\'est le <i>fine-tuning</i>. Exemple inventé : « super film » → positif à 90 %.',
      show: ['cls', 'w1', 'w2', 'enc', 'head', 'senti'], lit: ['enc>head'], flow: [{ path: ['cls', 'enc', 'head'] }],
      chart: { senti: [{ bar: [1, 0.9], color: 'green', label: 'positif 90 %' }, { bar: [2, 0.1], label: 'négatif 10 %' }] },
      metrics: { 'Entrée': '[CLS] super film', 'À deviner': 'positif ou négatif', Loss: '–' } },
  ],
}
}
