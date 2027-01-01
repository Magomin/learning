// The scene of the lesson: one position of « le chat dort sur le tapis » asked for three tokens ahead instead of one (DeepSeek-V3's sequential MTP).
// From the repo's lesson: the module (RMSNorm of the previous hidden state and of the true next token's embedding, put end to end, a projection M_k
//   from 2h to h, a transformer block T_k, the model's own embedding table and output head); the chain of modules against Gloeckle's parallel heads;
//   L_MTP = λ ÷ D × sum of the modules' losses, added to the main loss; λ = 0.3 for the first 10 % of training then 0.1; about 14h² weights per module
//   (2h² projection + 12h² block), 0.72 billion on paper for h = 7168 against the 14 billion announced (the block is a MoE) on a 671 billion model;
//   training about 10 % slower; more than 80 % of drafts accepted and a throughput × 1.8 at inference.
// Invented here: the sentence, the probabilities 0.5, 0.25 and 0.1, D = 2, the vectors h⁰ = [3, 4] and E(« dort ») = [1, −1], the matrix M₁.
// Computed here: −ln 0.5 = 0.693, −ln 0.25 = 1.386, −ln 0.1 = 2.303; RMS of [3, 4] = √12.5 = 3.536, so [0.85, 1.13]; RMS of [1, −1] = 1;
//   M₁ × [0.85, 1.13, 1, −1] = [1.85, 0.13]; 0.3 ÷ 2 × 3.689 = 0.553, total 1.246; 0.1 ÷ 2 × 3.689 = 0.184, total 0.878;
//   14 × 7168² = 719 million; 14 ÷ 671 = 2.1 %; 1 + 0.8 = 1.8 tokens per pass (our own reading of the × 1.8, the module's cost left out).
// The picture: the words as tokens, the vectors and M₁ as matrices, the losses, the weights and the throughput as bars, λ as a curve.
// Grey = what is read, green = the main model, blue = module 1, yellow = module 2, red = the cost.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const word = (x, y, text, color) => ({ at: px(x, y), kind: 'token', text, color })
const PLOT = { at: px(0, 300), kind: 'chart', w: 8, h: 5 }
const under = (x, y, label, color) => ({ text: [x, y], label, color })
const WORDS = ['c1', 'c2', 'f1', 'f2', 'f3', 'f4'], VECTORS = ['h0', 'e1', 'cat']
window.SCENE = {
  nodes: {
    c1: word(-55, 60, 'le', 'grey'), c2: word(55, 60, 'chat', 'grey'),
    f1: word(-165, 200, 'dort', 'green'), f2: word(-55, 200, 'sur', 'blue'), f3: word(55, 200, 'le', 'yellow'), f4: word(165, 200, 'tapis'),
    h0: { at: px(-100, 50), kind: 'matrix', cw: 44, rows: [[3, 4]], label: 'h⁰ à « chat »' },
    e1: { at: px(100, 50), kind: 'matrix', cw: 44, rows: [[1, -1]], label: 'E(« dort »)' },
    cat: { at: px(0, 150), kind: 'matrix', cw: 50, rows: [['0,85', '1,13', 1, -1]], label: 'RMSNorm, puis bout à bout' },
    m1: { at: px(-140, 270), kind: 'matrix', cw: 30, rows: [[1, 0, 1, 0], [0, 1, 0, 1]], label: 'M₁' },
    pr: { at: px(15, 255), kind: 'matrix', cw: 50, rows: [['1,85', '0,13']] },
    p1: { ...word(160, 256, 'sur', 'blue'), label: 'p = 0,25' },
    loss: { ...PLOT, x: [0.3, 3.7], y: [-0.6, 3.1], ticks: { y: [1, 2] }, axes: { y: '−ln p' } },
    lam: { ...PLOT, x: [0, 100], y: [0, 0.42], ticks: { x: [10, 50, 100], y: [0.1, 0.3] }, axes: { x: '% de l\'entraînement', y: 'λ' } },
    cost: { ...PLOT, x: [0.3, 2.7], y: [-120, 900], ticks: { y: [200, 400, 600] }, axes: { y: 'milliards de poids' } },
    rate: { ...PLOT, x: [0.3, 2.7], y: [-0.35, 2.3], ticks: { y: [1, 2] }, axes: { y: 'tokens par passage' } },
  },
  links: [['f1', 'f2'], ['f2', 'f3'], ['h0', 'cat'], ['e1', 'cat'], ['cat', 'm1'], ['m1', 'pr'], ['pr', 'p1']],
  metrics: ['Cibles par position', 'Loss totale', 'λ'],
  legend: { 'ce qui est lu': '#9a9a9a', 'modèle principal': '#2e7d32', 'module 1': '#1d5fbf', 'module 2': '#b7791f', 'le coût': '#c4242a' },
  steps: [
    { name: 'Une seule cible par position', text: 'Rappel : un GPT lit « le chat » et, à la position de « chat », donne une probabilité p au vrai token suivant, « dort ». Sa loss à cette position vaut −ln p : ici p = 0,5 (exemple inventé), donc <b>0,693</b>. Chaque position n\'a qu\'une cible, le token d\'après. Ce qui tient sur plusieurs tokens (une phrase qui se tient, un calcul) ne s\'apprend qu\'à force de signaux d\'un seul token.',
      show: WORDS, cut: ['f1>f2', 'f2>f3'], badge: { c2: 'position lue', f1: 'cible : p = 0,5' },
      metrics: { 'Cibles par position': '1', 'Loss totale': '0,693', 'λ': '–' } },
    { name: 'Demander plus loin', text: '<i>Multi-token prediction</i> (MTP, prédire plusieurs tokens) ajoute des cibles à la <b>même</b> position : depuis « chat », on demande aussi « sur », puis « le ». Le modèle principal garde la sienne. Chaque cible de plus a son <b>module MTP</b>, un petit bout de réseau posé au-dessus du modèle. D est le nombre de modules : ici D = 2, donc 3 cibles par position. DeepSeek-V3, le modèle qui a rendu l\'idée courante, en a un seul.',
      show: WORDS, cut: ['f1>f2', 'f2>f3'], badge: { f1: 'modèle', f2: 'module 1', f3: 'module 2' },
      metrics: { 'Cibles par position': '3' } },
    { name: 'Ce que le module 1 reçoit', text: 'Deux vecteurs. h⁰, ce que le modèle principal sort à la position « chat » : ici [3, 4]. Et l\'<i>embedding</i> (le vecteur d\'un token) du <b>vrai</b> token suivant, « dort » : [1, −1]. Chacun passe par <i>RMSNorm</i> : on divise le vecteur par la racine de la moyenne de ses carrés. Pour h⁰ : √((9 + 16) ÷ 2) = 3,54, d\'où [0,85 ; 1,13] ; pour l\'embedding la racine vaut 1, il ne change pas. Puis on les met bout à bout : 4 nombres.',
      show: VECTORS, cells: { cat: { '0,0': 'ok', '0,1': 'ok', '0,2': 'on', '0,3': 'on' }, h0: { '0,*': 'ok' }, e1: { '0,*': 'on' } } },
    { name: 'Projeter, puis prédire', text: 'Une matrice de projection M₁ (inventée ici) ramène ces 4 nombres à 2, la taille du modèle : ligne 1, 0,85 + 1 = 1,85 ; ligne 2, 1,13 − 1 = 0,13. Ce vecteur traverse T₁, un bloc transformer propre au module (attention puis MLP), et devient h¹. La tête de sortie du modèle principal, <b>la même</b>, change h¹ en probabilités : ici 0,25 pour « sur », soit une loss de −ln 0,25 = <b>1,386</b>.',
      show: ['cat', 'm1', 'pr', 'p1'], cells: { pr: { '0,*': 'on' } }, badge: { p1: 'T₁, puis tête' }, lit: ['cat>m1', 'm1>pr', 'pr>p1'] },
    { name: 'Une chaîne, pas des têtes côte à côte', text: 'Le module 2 refait pareil un cran plus loin : il reçoit h¹ et l\'embedding du vrai « sur », et vise « le » (p = 0,1, loss 2,303). Chaque module voit donc le token qui précède sa cible, comme un GPT qui relit ce qu\'il vient d\'écrire. La première version de MTP (Gloeckle et al., 2024) posait D têtes en parallèle sur h⁰ : chacune devinait sa cible sans connaître les tokens entre deux. Ça s\'entraîne, mais ça ne s\'enchaîne pas.',
      show: WORDS, lit: ['f1>f2', 'f2>f3'], badge: { f1: 'p = 0,5', f2: 'p = 0,25', f3: 'p = 0,1' } },
    { name: 'La loss jointe', text: 'On fait la moyenne des loss des modules et on la multiplie par un poids λ (lambda) : L_MTP = λ ÷ D × (L₁ + L₂) = 0,3 ÷ 2 × (1,386 + 2,303) = <b>0,553</b>. La loss de l\'entraînement est celle du modèle plus celle-là : 0,693 + 0,553 = <b>1,246</b>. Le gradient des modules redescend jusque dans le modèle principal : h⁰ doit maintenant porter de quoi prévoir trois tokens, pas un.',
      show: ['loss'], chart: { loss: [{ bar: [1, 0.693], color: 'green', label: '0,693' }, { bar: [2, 1.386], color: 'blue', label: '1,386' }, { bar: [3, 2.303], color: 'yellow', label: '2,303' },
        under(1, -0.35, 'modèle', 'green'), under(2, -0.35, 'module 1', 'blue'), under(3, -0.35, 'module 2', 'yellow'), { text: [0.4, 2.75], label: '0,693 + 0,15 × 3,689 = 1,246', anchor: 'start' }] },
      metrics: { 'Loss totale': '1,246', 'λ': '0,3' } },
    { name: 'λ baisse en route', text: 'λ est petit exprès : la cible du modèle principal reste la priorité, les modules ne sont qu\'une aide. DeepSeek-V3 prend λ = 0,3 pendant les premiers 10 % de l\'entraînement, puis 0,1. Avec les mêmes probabilités : 0,1 ÷ 2 × 3,689 = 0,184, total 0,693 + 0,184 = <b>0,878</b>. La loss affichée chute d\'un coup à 10 % sans que le modèle ait progressé : c\'est λ qui a changé.',
      show: ['lam'], chart: { lam: [{ curve: [[0, 0.3], [10, 0.3], [10, 0.1], [100, 0.1]], color: 'ink' }, { text: [13, 0.33], label: 'total 1,246', anchor: 'start' }, { text: [55, 0.15], label: 'total 0,878' }] },
      metrics: { 'Loss totale': '0,878', 'λ': '0,1' } },
    { name: 'Le prix : 2 % de poids', text: 'Le module ne recopie ni la table d\'embeddings ni la tête de sortie : il se sert de celles du modèle. Il n\'ajoute que M₁ (2h² poids, h étant la taille du vecteur) et son bloc (environ 12h²). Pour h = 7168 : 14 × 7168² ≈ 0,72 milliard sur le papier. DeepSeek-V3 en annonce 14 milliards, parce que le bloc du module est un <i>MoE</i> (plusieurs MLP experts) comme le reste du modèle : 14 sur 671, soit <b>2,1 %</b>. L\'entraînement ralentit d\'environ 10 %.',
      show: ['cost'], chart: { cost: [{ bar: [1, 671], color: 'green', label: '671' }, { bar: [2, 14], color: 'red', label: '14' }, under(1, -70, 'modèle', 'green'), under(2, -70, 'module MTP', 'red')] },
      metrics: { 'Cibles par position': '2 (D = 1)', 'Loss totale': '–', 'λ': '–' } },
    { name: 'À l\'inférence : un brouillon gratuit', text: 'Une fois entraîné, le module sert encore. Rappel : en <i>speculative decoding</i>, un petit modèle propose des tokens et le gros les vérifie en un seul passage. Ici le brouillon existe déjà : le modèle donne « dort », le module 1 propose « sur » dans la foulée (il reçoit cette fois le token <b>proposé</b>, plus le vrai). DeepSeek-V3 annonce plus de 80 % de propositions acceptées et un débit × 1,8. Calcul fait ici : 1 token sûr + 1 brouillon accepté 8 fois sur 10 = 1,8 token par passage.',
      show: ['rate'], chart: { rate: [{ bar: [1, 1], color: 'green', label: '1' }, { bar: [2, 1], color: 'green' }, { area: [[1.7, 1], [2.3, 1], [2.3, 1.8], [1.7, 1.8]], color: 'blue' }, { text: [2, 1.95], label: '1 + 0,8 = 1,8' },
        under(1, -0.2, 'modèle seul', 'green'), under(2, -0.2, 'avec module 1', 'blue')] } },
  ],
}
}
