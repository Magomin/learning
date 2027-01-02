// The scene of the lesson: one sequence of 7 positions (« un », « chat », four image patches p1…p4, « joli ») read by one transformer, Transfusion-style.
// From the repo's lesson: text tokens stay discrete and image patches stay continuous, the attention mask (causal over text, bidirectional inside an image block,
// a patch sees the text before its image, text sees the images before it), the flow-matching loss x_t = (1 − t) × x0 + t × ε with target ε − x0 scored by MSE,
// the weighted sum of the two losses with the weights 1.0 and 0.1 of its code, and its exercise 4 (50 text tokens, 256 patches, 20 denoising steps).
// Invented here: the sentence, the 4 patches, the patch reduced to one number (x0 = 4, ε = 1, t = 0.5, answer −1), the errors 2, −4, 3, −3 and the text probabilities 0.5 and 0.25.
// Computed here from those: 28 cells at 1 for the causal mask and 34 once the image block is opened; x_t = 2.5, target −3, squared error 4, MSE 9.5;
// text loss (0.693 + 1.386) / 2 = 1.04; sum 10.54 (image 90 %); weighted 1.04 + 0.95 = 1.99; passes 50 + 20 = 70 against 50 + 256 = 306.
// The <image> and </image> tags around the patches are left out of the 7 positions.
// Blue = text, green = the image, yellow = noise, red = what is wrong. The mask is a matrix whose first row and column name the positions, a loss is a bar, a noised patch a point on a line.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const POS = ['un', 'chat', 'p1', 'p2', 'p3', 'p4', 'joli'], IMG = (i) => i >= 2 && i <= 5
const causal = (r, c) => c <= r, open = (r, c) => c <= r || (IMG(r) && IMG(c))
const table = (see) => [['', ...POS], ...POS.map((w, r) => [w, ...POS.map((_, c) => (see(r, c) ? 1 : '·'))])]
const tint = (pick) => Object.fromEntries(POS.flatMap((_, r) => POS.map((_, c) => [`${r + 1},${c + 1}`, pick(r, c)])).filter(([, s]) => s))
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const LINE = [{ seg: [[0, 4], [1, 1]], color: 'ink' }, { dot: [0, 4], color: 'green', label: 'patch propre : 4' }, { dot: [1, 1], color: 'yellow' }, say(1.04, 1, 'bruit : 1', 'yellow')]
const bar = (x, v, color, name) => [{ bar: [x, v], color, label: String(v).replace('.', ',') }, say(x, -0.75, name, color === 'blue' ? 'blue' : 'green', 'middle')]
const RAW = [...bar(1, 1.04, 'blue', 'texte'), ...bar(2, 9.5, 'green', 'image')]
const ROW = ['un', 'chat', 'img', 'joli'], BOTH = { un: 'on', chat: 'on', joli: 'on', img: 'ok' }
window.SCENE = {
  nodes: {
    un: { at: G(-3.3, 5.2), kind: 'token', text: 'un' },
    chat: { at: G(-1.5, 5.2), kind: 'token', text: 'chat' },
    img: { at: G(0.7, 5.5), kind: 'matrix', rows: [['p1', 'p2'], ['p3', 'p4']], label: 'image : 4 patches' },
    joli: { at: G(3, 5.2), kind: 'token', text: 'joli' },
    mask: { at: G(0, 8.1), kind: 'matrix', rows: table(causal), label: 'ligne : qui regarde · colonne : qui est regardé' },
    flow: { at: G(0, 8.1), kind: 'chart', w: 8, h: 5.4, x: [-0.12, 1.25], y: [0, 4.7], ticks: { x: [0.5, 1], y: [1, 2.5, 4] }, axes: { x: 'temps t', y: 'valeur du patch' } },
    loss: { at: G(0, 8.1), kind: 'chart', w: 8, h: 5.2, x: [0.3, 5.7], y: [0, 12], ticks: { y: [5, 10] }, label: 'les deux losses de la même passe' },
    pass: { at: G(0, 8.1), kind: 'chart', w: 8, h: 5.2, x: [0.3, 3.7], y: [0, 360], ticks: { y: [100, 200, 300] }, label: 'passes pour 50 tokens de texte + 256 patches' },
  },
  metrics: ['Cases à 1 du masque', 'Loss texte', 'Loss image'],
  legend: { texte: '#1d5fbf', image: '#2e7d32', bruit: '#b7791f', 'ce qui cloche': '#c4242a' },
  steps: [
    { name: 'Texte discret, image continue', text: 'Chameleon et Emu3 arrondissent l\'image en codes entiers pour n\'avoir qu\'une loss, et y perdent du détail. Transfusion (Zhou et al., 2024) fait le pari inverse : le texte reste en tokens, l\'image reste en <b>patches continus</b>, des vecteurs de nombres réels passés par une couche linéaire, comme à l\'entrée d\'un ViT. Exemple inventé : « un », « chat », une image de 4 patches, puis « joli ». Un seul transformer lit ces <b>7 positions</b> (les balises &lt;image&gt; et &lt;/image&gt; autour des patches sont laissées de côté).',
      show: ROW, state: BOTH,
      metrics: { 'Cases à 1 du masque': '–', 'Loss texte': '–', 'Loss image': '–' } },
    { name: 'Le masque causal ne suffit pas', text: 'Premier réglage : qui peut regarder qui. Pour le texte, c\'est le masque causal de GPT : chaque position voit elle-même et le passé, jamais la suite. Sur 7 positions : 1 + 2 + … + 7 = <b>28 cases à 1</b>. En rouge, ce qui cloche : p1 ne voit ni p2, ni p3, ni p4. Or les patches d\'une image n\'ont pas d\'avant ni d\'après : c\'est une seule photo.',
      show: ['mask'], cells: { mask: tint((r, c) => (causal(r, c) ? 'on' : IMG(r) && IMG(c) && 'hot')) },
      metrics: { 'Cases à 1 du masque': ['28', 'bad'] } },
    { name: 'On ouvre le bloc image', text: 'Transfusion ouvre donc le carré des patches : chacun voit les <b>4 patches</b> de son image, dans les deux sens (<i>bidirectional</i>). 6 cases passent à 1 : 28 + 6 = <b>34</b> sur 49. Le reste ne bouge pas : un patch voit le texte d\'avant (« un », « chat ») mais pas « joli » ; « joli » voit tout ce qui le précède, image comprise.',
      show: ['mask'], rows: { mask: table(open) }, cells: { mask: tint((r, c) => (IMG(r) && IMG(c) ? 'ok' : open(r, c) && 'on')) },
      metrics: { 'Cases à 1 du masque': ['34', 'good'] } },
    { name: 'Bruiter un patch', text: 'Deuxième réglage : comment noter un patch, qui n\'a pas de « bon token » à deviner. Comme en <i>flow matching</i> : on mélange le patch propre x<sub>0</sub> avec un bruit ε (« epsilon », tiré au hasard), à un instant t entre 0 et 1 : <b>x<sub>t</sub> = (1 − t) × x<sub>0</sub> + t × ε</b>. Patch réduit à un seul nombre, x<sub>0</sub> = 4, ε = 1, t = 0,5 : 0,5 × 4 + 0,5 × 1 = <b>2,5</b>. C\'est ce patch bruité qui entre dans le transformer.',
      show: ['flow'], chart: { flow: [...LINE, { dot: [0.5, 2.5], color: 'green' }, say(0.54, 2.85, 'patch bruité : 2,5', 'green')] } },
    { name: 'La cible : une vitesse', text: 'Pour ce patch, le transformer doit rendre la <b>vitesse</b> qui va du patch propre au bruit : cible = ε − x<sub>0</sub> = 1 − 4 = <b>−3</b>, la pente de la droite. Il répond −1 (inventé). Erreur : −1 − (−3) = 2, au carré <b>4</b>. Sur les 4 patches, des erreurs de 2, −4, 3 et −3 donnent une MSE, la moyenne des carrés : (4 + 16 + 9 + 9) / 4 = <b>9,5</b>.',
      show: ['flow'], chart: { flow: [...LINE, { arrow: [[0.5, 2.5], [0.95, 2.05]], color: 'red' }, say(0.78, 2.6, 'réponse −1', 'red'), { arrow: [[0.5, 2.5], [0.8, 1.6]], color: 'green' }, say(0.6, 1.6, 'cible −3', 'green', 'end'), { dot: [0.5, 2.5], color: 'green' }] },
      metrics: { 'Loss image': '9,5' } },
    { name: 'Deux losses, un seul gradient', text: 'Sur les positions texte, la note reste la <i>cross-entropy</i> : −ln(probabilité donnée au bon token). Deux prédictions à 0,5 et 0,25 : (0,69 + 1,39) / 2 = <b>1,04</b>. La même passe donne donc deux losses, lues sur deux sorties : l\'une rend un score par mot du vocabulaire, l\'autre une vitesse. On les additionne et un seul gradient corrige les mêmes poids. Ici 1,04 + 9,5 = 10,54 : l\'image pèse <b>90 %</b> du total.',
      show: ['loss'], chart: { loss: [...RAW, say(1.5, 11.2, 'somme : 10,54', 'red', 'middle')] },
      metrics: { 'Loss texte': '1,04', 'Loss image': ['9,5 : 90 %', 'bad'] } },
    { name: 'Peser les deux losses', text: 'Quand une loss domine, le gradient ne travaille que pour elle : le texte n\'apprendrait presque rien. On donne donc un poids à chaque loss avant d\'additionner. Avec 1 pour le texte et 0,1 pour l\'image, les poids du code du dépôt : 1 × 1,04 + 0,1 × 9,5 = 1,04 + 0,95 = <b>1,99</b>, presque moitié-moitié. Ces poids se cherchent par essais : c\'est le prix des deux losses.',
      show: ['loss'], chart: { loss: [...RAW, say(1.5, 11.2, 'sans poids', 'ink', 'middle'), ...bar(4, 1.04, 'blue', '× 1'), ...bar(5, 0.95, 'green', '× 0,1'), say(4.5, 3.2, 'somme : 1,99', 'ink', 'middle')] },
      metrics: { 'Loss texte': '1 × 1,04', 'Loss image': ['0,1 × 9,5', 'good'] } },
    { name: 'Générer : compter les passes', text: 'À l\'usage, le texte sort un token par passe. Quand le modèle émet la balise &lt;image&gt;, les patches partent du bruit pur et sont débruités <b>tous ensemble</b>, un pas par passe. Exercice du dépôt : 50 tokens de texte, puis 256 patches en 20 pas, soit 50 + 20 = <b>70 passes</b>. Un modèle qui écrit l\'image token par token en ferait 50 + 256 = 306.',
      show: ['pass'], chart: { pass: [{ bar: [1, 306], color: 'grey', label: '50 + 256 = 306' }, say(1, -22, 'token par token', 'ink', 'middle'), { bar: [3, 70], color: 'green', label: '50 + 20 = 70' }, say(3, -22, 'Transfusion', 'green', 'middle')] },
      metrics: { 'Cases à 1 du masque': '–', 'Loss texte': '–', 'Loss image': '–' } },
  ],
}
}
