// The scene of the lesson: the small GPT of the repo's capstone followed from the text to the generated character, with its weights counted by hand.
// From the repo's lesson and code: a decoder-only model on characters (65 of them), 4 blocks, 4 heads, d_model = 128, a context of 128,
// learned position embeddings, RMSNorm (d weights each), attention without bias (Q, K, V: 128 → 384, output 128 → 128), a SwiGLU FFN of
// three matrices 128 × int(128 × 2.67) = 128 × 341, the output head tied to the token embedding, the shift-by-one targets, gradient clipping at 1,
// AdamW, « ~4.2 → ~1.5 in 2,000 steps, about 6 minutes on a laptop », and its « base » config (50 257 tokens, 12 blocks, d = 768).
// Recomputed here from the model's code: 65 × 128 = 8 320; 128 × 128 = 16 384; 4 × 128² = 65 536; 3 × 128 × 341 = 130 944; 2 × 128 = 256;
// block 196 736; 4 blocks 786 944; final norm 128; total 811 776 (embeddings 3.0 %, attention 262 144 = 32.3 %, FFN 523 776 = 64.5 %, norms 1 152 = 0.1 %).
// The repo's own estimator prints 811 904: it counts 2 × 128 for the final norm, which has 128 weights in its model.
// ln(65) = 4.174; e^−1.5 = 0.223; 1 / 65 = 1.5 %. « base » : 50 257 × 768 = 38 597 376 of 123 704 832 = 31.2 %; nano: 8 320 of 811 776 = 1.0 %.
// Invented, and said so in the text: the word « ROMEO » as the example window and the probabilities of the next character (0.85, 0.06, 0.04, 0.05).
// The line between the two loss points is not a measurement: the repo gives only the start and the end.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const IN = ['R', 'O', 'M', 'E'], OUT = ['O', 'M', 'E', 'O'], ALL = ['in0', 'in1', 'in2', 'in3']
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const HEAD = ['pièce', 'calcul', 'poids']
const EMB = [['tokens', '65 × 128', '8 320'], ['positions', '128 × 128', '16 384']]
const BLOCK = [['attention', '4 × 128²', '65 536'], ['FFN', '3 × 128 × 341', '130 944'], ['2 normes', '2 × 128', '256'], ['un bloc', 'somme', '196 736']]
const BLANK = ['', '', '']
const nodes = {
  shapes: { at: P(1.275, 4.7), kind: 'matrix', cw: 124, rows: [['étape', 'forme'], ['caractères', '4'], ['embedding', '4 × 128'], ['4 blocs', '4 × 128'], ['scores', '4 × 65']], label: 'ce qui traverse le modèle' },
  count: { at: P(1.275, 5), kind: 'matrix', cw: 128, rows: [HEAD, ...EMB, ...BLOCK], label: 'les poids, pièce par pièce' },
  sum: { at: P(1.275, 4.4), kind: 'matrix', cw: 128, rows: [HEAD, ['embeddings', '8 320 + 16 384', '24 704'], ['4 blocs', '4 × 196 736', '786 944'], ['norme finale', '128', '128'], ['tête', 'partagée', '0'], ['total', '', '811 776']], label: 'le modèle entier' },
  share: { at: P(1.275, 5), kind: 'chart', w: 8, h: 5, x: [0.4, 4.6], y: [-90, 700], axes: { y: 'milliers de poids' }, label: 'où logent les 811 776 poids' },
  train: { at: P(1.275, 5), kind: 'chart', w: 8, h: 5, x: [0, 2300], y: [0, 5], ticks: { x: [1000, 2000], y: [1.5, 4.17] }, axes: { x: 'pas d\'entraînement', y: 'loss' }, label: 'la loss, du hasard au texte' },
  gpt: { at: P(1.275, 2), kind: 'neuron', size: 1.2, color: 'white', label: 'le modèle' },
  probs: { at: P(1.275, 6.3), kind: 'chart', w: 6.5, h: 2.7, x: [0.4, 4.6], y: [-0.3, 1.2], label: 'chances du caractère suivant' },
  scale: { at: P(1.275, 5), kind: 'chart', w: 8, h: 5, x: [0.3, 2.7], y: [-6, 42], axes: { y: 'part de l\'embedding des tokens' }, label: 'le même code, deux tailles' },
}
IN.forEach((c, n) => { nodes['in' + n] = { at: P(0.85 * n, 0), kind: 'token', color: 'white', text: c } })
OUT.forEach((c, n) => { nodes['out' + n] = { at: P(0.85 * n, 2.4), kind: 'token', color: 'white', text: c, ...(n ? {} : { label: 'à deviner' }) } })
const bars = [{ bar: [1, 523.776], label: '65 %' }, { bar: [2, 262.144], label: '32 %' }, { bar: [3, 24.704], label: '3 %' }, { bar: [4, 1.152], label: '0,1 %' },
  say(1, -55, 'FFN'), say(2, -55, 'attention'), say(3, -55, 'tables'), say(4, -55, 'normes')]
window.SCENE = {
  nodes,
  links: [...ALL.map((id, n) => [id, 'out' + n]), ...ALL.map((id) => [id, 'gpt']), ['gpt', 'probs']],
  metrics: ['Pièce', 'Poids comptés', 'Loss'],
  steps: [
    { name: 'Un texte, lu caractère par caractère', text: 'Le projet du dépôt : un petit GPT qui lit du Shakespeare et en écrit. Pas de découpage savant : un <i>token</i> (l\'unité que le modèle lit) est ici un caractère, et le texte n\'en compte que <b>65</b> différents. La tâche tient en une ligne : à chaque position, deviner le caractère suivant. Exemple inventé, le mot ROMEO : le modèle reçoit R, O, M, E et doit répondre O, M, E, O, le même texte décalé d\'un cran. Une fenêtre de texte donne ainsi autant d\'exercices que de caractères.',
      show: [...ALL, 'out0', 'out1', 'out2', 'out3'], badge: { in0: 'reçu' }, state: { out0: 'ok', out1: 'ok', out2: 'ok', out3: 'ok' },
      metrics: { 'Pièce': 'les données', 'Poids comptés': '0', Loss: '–' } },
    { name: 'Ce qui traverse le modèle', text: 'Suis la taille de ce qui circule. Quatre caractères entrent. Chacun devient un vecteur de <b>128</b> nombres (<i>embedding</i>) : une ligne d\'une table pour le caractère, plus une ligne d\'une autre table pour sa position. Les 4 blocs (attention masquée vers le passé, puis un petit réseau appelé FFN) transforment ces vecteurs sans changer leur taille. À la fin, chaque position rend <b>65</b> scores, un par caractère possible : le plus haut désigne le suivant.',
      show: [...ALL, 'shapes'], cells: { shapes: { '0,*': 'on', '4,*': 'ok' } },
      metrics: { 'Pièce': '4 blocs, d = 128', 'Poids comptés': '0' } },
    { name: 'Compter : les deux tables d\'entrée', text: 'Un paramètre est un nombre que l\'entraînement règle. Comptons-les tous. La table des caractères a une ligne de 128 nombres par caractère : 65 × 128 = <b>8 320</b>. La table des positions a une ligne par place dans la fenêtre, qui en compte 128 : 128 × 128 = <b>16 384</b>. Ensemble : 24 704.',
      show: ['count'], rows: { count: [HEAD, ...EMB, BLANK, BLANK, BLANK, BLANK] }, cells: { count: { '0,*': 'on', '1,2': 'ok', '2,2': 'ok' } },
      metrics: { 'Pièce': 'embeddings', 'Poids comptés': '24 704' } },
    { name: 'Compter : un bloc', text: 'L\'attention a quatre matrices de 128 × 128 (Q, K, V et la sortie) : 4 × 128² = <b>65 536</b>. Les 4 têtes n\'ajoutent rien : elles se partagent les 128 nombres, 32 chacune. Le FFN du dépôt (<i>SwiGLU</i>) a trois matrices de 128 × 341 (341 = 128 × 2,67, arrondi vers le bas) : 3 × 128 × 341 = <b>130 944</b>, le double de l\'attention. Les deux normalisations ont 128 poids chacune : 256. Un bloc : 65 536 + 130 944 + 256 = <b>196 736</b>.',
      show: ['count'], cells: { count: { '0,*': 'on', '3,2': 'ok', '4,2': 'ok', '5,2': 'ok', '6,*': 'ok' } },
      metrics: { 'Pièce': 'un bloc', 'Poids comptés': '196 736' } },
    { name: 'Le total : 811 776', text: 'Quatre blocs : 4 × 196 736 = <b>786 944</b>. La normalisation finale ajoute 128. La tête de sortie, qui change un vecteur de 128 en 65 scores, réutilise la table des caractères (<i>tied embeddings</i>) : <b>0</b> poids en plus. Total : 24 704 + 786 944 + 128 = <b>811 776</b>, les « environ 800 000 » annoncés par le dépôt. Savoir refaire ce compte, c\'est savoir ce que contient le modèle.',
      show: ['sum'], cells: { sum: { '0,*': 'on', '5,*': 'ok' } },
      metrics: { 'Pièce': 'tout le modèle', 'Poids comptés': ['811 776', 'good'] } },
    { name: 'Où logent les poids', text: 'Range le total par famille. Les FFN : 4 × 130 944 = 523 776, soit <b>65 %</b>. L\'attention : 4 × 65 536 = 262 144, <b>32 %</b>. Les deux tables d\'entrée : 24 704, 3 %. Les neuf normalisations : 1 152, 0,1 %. L\'attention donne son nom au modèle, mais deux poids sur trois sont dans les FFN.',
      show: ['share'], chart: { share: bars },
      metrics: { 'Pièce': 'FFN : 65 %', 'Poids comptés': '811 776' } },
    { name: 'Entraîner : partir de 4,17', text: 'La <i>loss</i> est la cross-entropy : −ln de la probabilité donnée au bon caractère. Un modèle tout neuf répond au hasard, 1 chance sur 65 : −ln(1/65) = ln(65) = <b>4,17</b>. Une loss de départ loin de 4,17 signale un bug. Puis la boucle : tirer des fenêtres de texte, calculer les scores et la loss, ses gradients, plafonner leur norme à 1 (<i>gradient clipping</i>), un pas de l\'optimizer AdamW. Le dépôt annonce environ <b>1,5</b> après 2000 pas, 6 minutes sur un portable : le bon caractère reçoit alors e<sup>−1,5</sup> = 22 % en moyenne, contre 1,5 % au départ.',
      show: ['train'], chart: { train: [{ seg: [[0, 4.17], [2300, 4.17]], dash: true, color: 'grey' }, say(2250, 4.5, 'hasard : ln(65) = 4,17', 'grey', 'end'), { seg: [[0, 4.17], [2000, 1.5]], dash: true, color: 'ink' },
        { dot: [0, 4.17], color: 'red', label: 'départ' }, { dot: [2000, 1.5], color: 'green' }, say(1960, 1.05, 'environ 1,5', 'green', 'end'), say(1150, 3.25, 'entre les deux : non mesuré', 'ink', 'start')] },
      metrics: { 'Pièce': 'la boucle', Loss: ['4,17 → 1,5', 'good'] } },
    { name: 'Générer : un caractère, puis recommencer', text: 'Le modèle entraîné reçoit R, O, M, E. Seuls les 65 scores de la dernière position comptent ; le <i>softmax</i> les change en probabilités (inventées ici : O 85 %, A 6 %, espace 4 %, tous les autres 5 %). On <b>tire</b> un caractère selon ces chances, on le colle au bout, et on redonne tout le texte au modèle pour le suivant. Ce code recalcule tout le début à chaque caractère : simple, mais lent.',
      show: [...ALL, 'gpt', 'probs'], state: { gpt: 'on' },
      chart: { probs: [{ bar: [1, 0.85], label: '85 %', color: 'green' }, { bar: [2, 0.06], label: '6 %' }, { bar: [3, 0.04], label: '4 %' }, { bar: [4, 0.05], label: '5 %' }, say(1, -0.2, 'O'), say(2, -0.2, 'A'), say(3, -0.2, 'espace'), say(4, -0.2, 'reste'), say(1.45, 0.6, '← tiré : O', 'green', 'start')] },
      flow: [{ path: ['in3', 'gpt', 'probs'] }],
      metrics: { 'Pièce': 'génération', Loss: '–' } },
    { name: 'Le même code, en grand', text: 'Pour un vrai modèle de langue on garde ce code et on change trois nombres : 50 257 tokens (des bouts de mots au lieu de caractères), 12 blocs, d = 768. Le même compte donne <b>123,7 millions</b> de poids. La table des tokens, 50 257 × 768 = 38,6 millions, pèse alors <b>31 %</b> du modèle, contre 1 % dans le petit : un vocabulaire plus riche se paie en poids avant même le premier bloc.',
      show: ['scale'], chart: { scale: [{ bar: [1, 1.02], label: '1 %' }, { bar: [2, 31.2], label: '31 %' }, say(1, -3.4, '811 776 poids'), say(2, -3.4, '123,7 millions')] },
      metrics: { 'Pièce': 'd = 768, 12 blocs', 'Poids comptés': '123,7 M' } },
  ],
}
}
