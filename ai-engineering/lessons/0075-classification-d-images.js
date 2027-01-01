// The scene of the lesson: one image, three classes (chat, chien, oiseau), followed from the logits to the loss, then to the confusion matrix.
// The formulas are the repo's lesson's: softmax, cross-entropy = −ln(p of the right class), label smoothing (eps = 0.1), mixup, confusion matrix.
// Every figure is an invented example, recomputed with node:
//   logits [2, 1, 0] → e^ = 7.39, 2.72, 1 (sum 11.11) → softmax 0.665, 0.245, 0.090 → loss −ln(0.665) = 0.408
//   softmax applied twice → 0.451, 0.296, 0.253 → loss 0.797 ; a perfect answer [1, 0, 0] softmaxed again gives 0.576 → loss never below 0.551
//   label smoothing, eps 0.1, 3 classes → target 0.933, 0.033, 0.033 → loss 0.508 ; a model answering 0.9999 for chat gets 0.667
//   mixup, lambda 0.7 → pixels 0.7 × [200, 120, 80, 40] + 0.3 × [100, 20, 180, 140] = [170, 90, 110, 70] ; target 0.7, 0.3, 0 ;
//     the model answers 0.6, 0.3, 0.1 → loss −(0.7 ln 0.6 + 0.3 ln 0.3) = 0.719
//   confusion matrix of 150 images: accuracy 124 / 150 = 82.7 % ; chien: recall 36 / 50 = 72 %, precision 36 / 45 = 80 %
// The picture: pixels and tables as numbers between brackets, the model's answer and the target as bars side by side.
// Green is the target (and a right answer), blue what the model answers, red what is wrong.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const CLASSES = ['chat', 'chien', 'oiseau']
const fr = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',')
const names = CLASSES.map((c, i) => ({ text: [i + 1, -0.1], label: c }))
const bars = (values, color, dx = 0) => values.map((v, i) => ({ bar: [i + 1 + dx, v], width: 0.36, color, label: fr(v) }))
const both = (target, answer, color = 'blue') => [...bars(target, 'green', -0.2), ...bars(answer, color, 0.2), ...names]
const say = (label, color, y = 1.1) => ({ text: [3.55, y], label, color, anchor: 'end' })
const SOFT = [0.665, 0.2447, 0.09]
const TABLE = [['', 'chat', 'chien', 'oiseau'], ['chat', 40, 8, 2], ['chien', 12, 36, 2], ['oiseau', 1, 1, 48]]
const small = (at, rows, label) => ({ at, kind: 'matrix', cw: 50, size: 1.2, rows, label })
window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 9, h: 5, x: [0.45, 3.55], y: [0, 1.2], ticks: { y: [0.5, 1] }, draw: [] },
    img: { at: P(-1.75, -1), kind: 'matrix', cw: 44, size: 1.15, rows: [[200, 180, 60, 40], [190, 120, 50, 30], [90, 80, 40, 20], [60, 40, 20, 10]], label: 'image : ses pixels' },
    logits: { at: P(1.95, -1.25), kind: 'matrix', cw: 64, size: 1.15, rows: [['chat', 2], ['chien', 1], ['oiseau', 0]], label: 'logits' },
    a: small(P(-2.5, -1.8), [[200, 120], [80, 40]], 'un chat'),
    b: small(P(0, -1.8), [[100, 20], [180, 140]], 'un chien'),
    mix: small(P(2.5, -1.8), [[170, 90], [110, 70]], 'le mélange'),
    table: { at: P(0, -1.2), kind: 'matrix', cw: 62, size: 1.3, rows: TABLE, label: 'ligne : vraie classe · colonne : réponse' },
  },
  links: [['img', 'logits', false, 'CNN'], ['a', 'b', false, '+'], ['b', 'mix', false, '=']],
  legend: { cible: '#cfe8cf', 'réponse du modèle': '#c9dcf4', 'faux': '#f4c4bb' },
  metrics: ['Réponse pour la bonne classe', 'Cible', 'Loss'],
  steps: [
    { name: 'Des pixels, trois notes', text: 'Une image est une grille de nombres, ses pixels. Le CNN (le réseau à convolutions de la leçon précédente) la transforme en une note par classe : ici <b>2</b> pour chat, <b>1</b> pour chien, <b>0</b> pour oiseau. Ces notes brutes s\'appellent les <i>logits</i>. Ce ne sont pas des probabilités : elles peuvent être négatives ou dépasser 1. (Tous les chiffres de cette scène sont un exemple inventé.)',
      show: ['img', 'logits'], cells: { logits: { '0,*': 'on' } }, badge: { logits: '3 classes, 3 notes' },
      metrics: { 'Réponse pour la bonne classe': '–', Cible: 'chat', Loss: '–' } },
    { name: 'Softmax : des notes aux probabilités', text: '<i>Softmax</i> fait deux gestes. Un : e<sup>note</sup> pour chaque classe (e ≈ 2,718, à la calculatrice) : e² = 7,39, e¹ = 2,72, e⁰ = 1. Deux : diviser par leur somme, 11,11. On obtient <b>0,67</b>, <b>0,24</b> et <b>0,09</b> : trois nombres positifs qui font 1 au total.',
      show: ['plot'], chart: { plot: [...bars(SOFT, 'blue'), ...names, say('7,39 / 11,11 = 0,67', 'blue')] },
      metrics: { 'Réponse pour la bonne classe': '0,67' } },
    { name: 'Cross-entropy : une seule barre compte', text: 'La cible dit « chat » : 1 pour chat, 0 ailleurs. La <i>cross-entropy</i>, la loss du classifieur, ne lit que la probabilité donnée à la bonne classe : −ln(0,665) = <b>0,41</b> (ln à la calculatrice). Si la vraie classe avait été oiseau, elle aurait lu 0,09 : −ln(0,09) = 2,41, six fois plus.',
      show: ['plot'], chart: { plot: [...both([1, 0, 0], SOFT), say('loss = −ln(0,665) = 0,41', 'ink')] },
      metrics: { 'Réponse pour la bonne classe': '0,67', Cible: '1, 0, 0', Loss: '0,41' } },
    { name: 'Le bug : softmax deux fois', text: 'Dans PyTorch, la cross-entropy fait le softmax elle-même : on lui donne les logits. Si tu appliques softmax avant, elle le refait sur 0,67, 0,24 et 0,09, et tout s\'aplatit : 0,45, 0,30, 0,25. La loss vaut 0,80 au lieu de 0,41. Pire : même une réponse parfaite (1, 0, 0) redonnerait 0,58, donc la loss ne descend jamais sous <b>0,55</b>. Aucune erreur affichée, juste une courbe qui plafonne.',
      show: ['plot'], chart: { plot: [...both([1, 0, 0], [0.451, 0.296, 0.253], 'red'), say('loss 0,80 · plancher 0,55', 'red')] },
      metrics: { 'Réponse pour la bonne classe': ['0,45', 'bad'], Loss: ['0,80', 'bad'] } },
    { name: 'Label smoothing : une cible moins dure', text: 'Avec la cible 1, 0, 0, la loss ne vaut 0 que si le modèle répond 1 tout rond : il pousse ses logits sans fin et devient trop sûr de lui. Le <i>label smoothing</i> (lisser l\'étiquette) prend ε = 0,1 à la bonne classe et le partage entre les 3 : chacune reçoit 0,1 / 3 = 0,033. Cible : <b>0,93</b>, 0,03, 0,03. La loss additionne alors cible × −ln(probabilité) sur les trois barres : <b>0,51</b>. Un modèle qui répondrait 0,9999 pour chat paierait 0,67 : être trop sûr coûte.',
      show: ['plot'], chart: { plot: [...both([0.933, 0.033, 0.033], SOFT), say('loss = 0,51', 'ink')] },
      metrics: { 'Réponse pour la bonne classe': '0,67', Cible: '0,93 · 0,03 · 0,03', Loss: '0,51' } },
    { name: 'Mixup : mélanger deux images', text: 'L\'<i>augmentation</i> montre au modèle des variantes d\'une image (retournée, recadrée) qui gardent la même étiquette. Le <i>mixup</i> va plus loin : il fond deux images, pixel par pixel. Avec λ = 0,7 (tiré au hasard à chaque fois) : 0,7 × 200 + 0,3 × 100 = <b>170</b>, puis 90, 110 et 70.',
      show: ['a', 'b', 'mix'], cells: { a: { '0,0': 'on' }, b: { '0,0': 'on' }, mix: { '0,0': 'on' } }, badge: { a: '× 0,7', b: '× 0,3', mix: '0,7 × 200 + 0,3 × 100' },
      metrics: { 'Réponse pour la bonne classe': '–', Cible: '?', Loss: '–' } },
    { name: 'Mixup : l\'étiquette se mélange aussi', text: 'C\'est la seule augmentation qui touche à l\'étiquette : la cible devient <b>0,7</b> chat et <b>0,3</b> chien. Le modèle répond 0,6, 0,3 et 0,1. Loss : −(0,7 × ln 0,6 + 0,3 × ln 0,3) = <b>0,72</b>. Elle est plus haute à l\'entraînement qu\'avec des images nettes, c\'est normal : le modèle apprend à doser au lieu de trancher.',
      show: ['plot'], chart: { plot: [...both([0.7, 0.3, 0], [0.6, 0.3, 0.1]), say('loss = 0,72', 'ink')] },
      metrics: { 'Réponse pour la bonne classe': '0,6 et 0,3', Cible: '0,7 · 0,3 · 0', Loss: '0,72' } },
    { name: 'La confusion matrix', text: 'Le modèle entraîné passe 150 images de validation, 50 par classe. Chaque image tombe dans une case : sa <b>ligne</b> est sa vraie classe, sa <b>colonne</b> la réponse du modèle. La diagonale, c\'est juste : 40 + 36 + 48 = 124, soit une <i>accuracy</i> de 124 / 150 = <b>83 %</b>. Ce chiffre seul cache où ça casse : 12 chiens pris pour des chats, 8 chats pris pour des chiens, et presque rien sur les oiseaux.',
      show: ['table'], cells: { table: { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok', '2,1': 'hot', '1,2': 'hot' } }, badge: { table: 'diagonale : 124 sur 150' },
      metrics: { 'Réponse pour la bonne classe': '–', Cible: '150 images', Loss: '–' } },
    { name: 'Lire une classe : chien', text: 'La <b>ligne</b> chien donne le <i>recall</i> : sur 50 vrais chiens, 36 trouvés, soit <b>72 %</b>. La <b>colonne</b> chien donne la <i>precision</i> : le modèle a dit « chien » 8 + 36 + 1 = 45 fois, dont 36 à raison, soit <b>80 %</b>. Le remède se lit dans les cases rouges : plus d\'images de chiens et de chats qui se ressemblent, pas plus d\'oiseaux.',
      show: ['table'], cells: { table: { '2,2': 'ok', '2,1': 'hot', '2,3': 'hot', '1,2': 'hot', '3,2': 'hot' } }, badge: { table: 'recall 36 / 50 · precision 36 / 45' },
      metrics: { Cible: 'chien', 'Réponse pour la bonne classe': '72 % et 80 %' } },
  ],
}
}
