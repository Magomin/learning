// The scene of the lesson: Word2Vec, skip-gram with negative sampling, as in the repo's lesson.
// From the repo: the sentence « the cat sat on mat » and its pairs with a window of 2, the two tables W and W′, the score sigmoid(v · u),
// the errors (sigmoid − 1 for a true pair, sigmoid for a false one), the three updates of train_pair, 5 negatives per pair in its code.
// Invented here, to be drawn and computed by hand: vectors of 2 numbers, cat [2, 1] in W, sat [0, 1] and mat [1, 0] in W′, one negative, learning rate 0.5.
// Recomputed: sigmoid(1) = 0.731, sigmoid(2) = 0.881; sat → [0.269, 1.134], mat → [0.119, −0.440], cat → [1.560, 1.134];
// scores after the step 1.706 and −0.314, so 0.846 and 0.422.
// The step « Mêmes voisins, même coin » is one run of a 2-D skip-gram written for this lesson (not the repo's code), on the ten sentences of the repo's
// code/main.py, each 20 times: window 2, 5 negatives, learning rate 0.05, 60 passes, start from random.Random(0).gauss(0, 0.1). The dots are its table W.
// The last step (man, woman, king, queen) is invented positions.
// Words are tokens, the tables matrices, the vectors arrows on a plane. Blue is the word at the centre (table W, the embeddings kept),
// green a true neighbour, red a false one, dashed grey where a vector was, yellow the move man → woman.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const word = (x, y, text, color) => ({ at: G(x, y), kind: 'token', text, ...(color ? { color } : {}) })
const vec = (to, color, label, dash) => ({ arrow: [[0, 0], to], color, label, dash })
const say = (x, y, label, color = 'ink', anchor = 'end') => ({ text: [x, y], label, color, anchor })
const CAT = [2, 1], SAT = [0, 1], MAT = [1, 0], CAT2 = [1.56, 1.134], SAT2 = [0.269, 1.134], MAT2 = [0.119, -0.44]
const W0 = [['cat', 2, 1], ['sat', '…', '…'], ['mat', '…', '…']], C0 = [['cat', '…', '…'], ['sat', 0, 1], ['mat', 1, 0]]
const W1 = [['cat', '1,56', '1,13'], ['sat', '…', '…'], ['mat', '…', '…']], C1 = [['cat', '…', '…'], ['sat', '0,27', '1,13'], ['mat', '0,12', '−0,44']]
const PLANE = { at: G(0, 7.6), kind: 'chart', w: 7, h: 4.3 }
const TABLES = ['W', 'C', 'plane'], SENTENCE = ['s0', 's1', 's2', 's3', 's4']
// table W after the run described above; the three pairs the step names are drawn in blue
const RUN = { the: [-1.75, 1.77], cat: [-0.22, 1], sat: [-1.75, 2.2], on: [-1.47, 1.49], mat: [-4.11, 4.75], dog: [-0.4, 1.01], rug: [-4.43, 4.74], a: [0.09, 1], chased: [0.05, 1.01], mouse: [0.17, 0.99], kitten: [-2.86, 2.87], slept: [-2.19, 2.2], puppy: [-2.81, 3.13], cats: [1.16, 1.49], and: [2.84, 2.89], dogs: [1.69, 1.49], are: [3.03, 2.61], pets: [3.67, 3.79], kittens: [3.52, 3.54], puppies: [2.48, 2.53], young: [3.83, 4.07], chase: [0.72, 1.12], mice: [0.81, 1.18], squirrels: [1.33, 1.6] }
const NAMED = ['cat', 'dog', 'kitten', 'puppy', 'mat', 'rug']
const DOTS = [...Object.keys(RUN).filter((w) => !NAMED.includes(w)).map((w) => ({ dot: RUN[w], color: 'grey', r: 3.5 })), ...NAMED.map((w) => ({ dot: RUN[w], color: 'blue', r: 4.5 }))]
window.SCENE = {
  nodes: {
    dog: word(-1, 1.7, 'dog'), puppy: word(1, 1.7, 'puppy'),
    s0: word(-2.1, 1, 'the'), s1: word(-0.7, 1, 'cat'), s2: word(0.7, 1, 'sat'), s3: word(2.1, 1, 'on'), s4: word(-2.1, 2, 'mat', 'grey'),
    k0: word(-2.61, 1.7, 'king'), k1: word(-1.07, 1.7, 'man'), k2: word(0.57, 1.7, 'woman'), k3: word(2.39, 1.7, 'queen'),
    W: { at: G(-2.05, 2.1), kind: 'matrix', cw: 50, rows: W0, label: 'W : mot au centre' },
    C: { at: G(2.05, 2.1), kind: 'matrix', cw: 50, rows: C0, label: 'W′ : mot voisin' },
    after: { at: G(0, 2.1), kind: 'matrix', cw: 64, rows: [['cat', '−0,22', '1,00'], ['dog', '−0,40', '1,01'], ['kitten', '−2,86', '2,87'], ['puppy', '−2,81', '3,13']], label: 'W après l\'entraînement' },
    pairs: { at: G(0, 6.2), kind: 'matrix', cw: 84, rows: [['centre', 'voisin'], ['cat', 'the'], ['cat', 'sat'], ['cat', 'on']], label: 'paires vraies' },
    onehot: { ...PLANE, x: [-0.4, 2.2], y: [-0.3, 1.45] },
    plane: { ...PLANE, x: [-1, 3.2], y: [-1.1, 1.5], grid: true, ticks: { x: [1, 2], y: [1] } },
    map: { ...PLANE, x: [-5.2, 4.6], y: [0, 6.2], ticks: { x: [-4, -2, 2, 4], y: [2, 4] } },
    analogy: { ...PLANE, x: [-0.3, 4.6], y: [0, 4.5], grid: true, ticks: { x: [1, 2, 3, 4], y: [1, 2, 3] } },
  },
  metrics: ['Vrai voisin : sat', 'Faux voisin : mat', 'Learning rate'],
  steps: [
    { name: 'dog et puppy : aucun rapport', text: 'Dans un sac de mots, chaque mot a sa colonne : « dog » vaut [1, 0] et « puppy » [0, 1]. Leur produit scalaire (multiplier case par case, additionner) vaut 0 : pour le modèle, deux mots aussi étrangers que « dog » et « tax ». On veut l\'inverse : un vecteur court par mot, où les mots de sens voisin sont proches.',
      show: ['dog', 'puppy', 'onehot'], chart: { onehot: [vec([1, 0], 'ink', 'dog [1, 0]'), vec([0, 1], 'ink', 'puppy [0, 1]'), say(2.2, 0.55, '1 × 0 + 0 × 1 = 0')] },
      metrics: { 'Vrai voisin : sat': '–', 'Faux voisin : mat': '–', 'Learning rate': '–' } },
    { name: 'Un mot se connaît à ses voisins', text: 'L\'idée de Word2Vec : deux mots entourés des mêmes mots veulent dire à peu près la même chose. Les exemples se fabriquent donc seuls, depuis du texte brut. Phrase du dépôt : « the cat sat on mat ». Autour du centre « cat », avec une fenêtre (<i>window</i>) de 2 mots de chaque côté : the, sat, on. Trois paires vraies ; « mat » est trop loin. C\'est le <i>skip-gram</i> : depuis le centre, deviner les voisins.',
      show: [...SENTENCE, 'pairs'], state: { s1: 'on', s0: 'ok', s2: 'ok', s3: 'ok' }, badge: { s1: 'centre' }, cells: { pairs: { '*,0': 'on', '*,1': 'ok' } } },
    { name: 'Deux vecteurs par mot', text: 'Chaque mot reçoit une courte liste de nombres, tirés au hasard au départ : ici 2 nombres, inventés pour pouvoir les dessiner (100 à 300 en vrai). Il y a deux tables : <b>W</b>, le vecteur du mot quand il est au centre, et <b>W′</b>, son vecteur quand il est le voisin. À la fin on garde W : ce sont les <i>embeddings</i>.',
      show: TABLES, cells: { W: { '0,*': 'on' } },
      chart: { plane: [vec(SAT, 'ink', 'sat'), vec(MAT, 'ink', 'mat'), vec(CAT, 'blue', 'cat')] } },
    { name: 'Le score d\'une paire vraie', text: 'Paire (cat, sat). Son score est le produit scalaire du vecteur centre de cat et du vecteur voisin de sat : 2 × 0 + 1 × 1 = <b>1</b>. La <i>sigmoid</i> (vue avec la régression logistique) change un score en probabilité entre 0 et 1 : sigmoid(1) = <b>0,73</b>. La cible est 1, puisque sat est un vrai voisin. Erreur : 0,73 − 1 = <b>−0,27</b>.',
      show: TABLES, cells: { W: { '0,*': 'on' }, C: { '1,*': 'ok' } },
      chart: { plane: [vec(MAT, 'grey', 'mat'), vec(SAT, 'green', 'sat'), vec(CAT, 'blue', 'cat'), say(3.2, -0.6, 'cat · sat = 1 → 0,73', 'green')] },
      metrics: { 'Vrai voisin : sat': '0,73', 'Faux voisin : mat': '–', 'Learning rate': '–' } },
    { name: 'Un faux voisin tiré au hasard', text: 'Avec seulement des paires vraies, il suffirait de tout rapprocher. Il faut des contre-exemples, mais comparer cat à tout le vocabulaire (100 000 mots) coûterait trop cher. Le <i>negative sampling</i> en tire quelques-uns au hasard : 5 par paire dans le code du dépôt, 1 ici, « mat ». Score : 2 × 1 + 1 × 0 = 2, sigmoid(2) = <b>0,88</b>. La cible est 0 : erreur <b>+0,88</b>.',
      show: TABLES, cells: { W: { '0,*': 'on' }, C: { '1,*': 'ok', '2,*': 'hot' } },
      chart: { plane: [vec(MAT, 'red', 'mat'), vec(SAT, 'green', 'sat'), vec(CAT, 'blue', 'cat'), say(3.2, -0.6, 'cat · sat = 1 → 0,73', 'green'), say(3.2, -0.92, 'cat · mat = 2 → 0,88', 'red')] },
      metrics: { 'Faux voisin : mat': ['0,88', 'bad'] } },
    { name: 'Les voisins bougent', text: 'Chaque vecteur voisin bouge de −<i>learning rate</i> × erreur × vecteur de cat, avec un learning rate de 0,5 (inventé, pour que le pas se voie). sat : [0 ; 1] − 0,5 × (−0,27) × [2 ; 1] = <b>[0,27 ; 1,13]</b> : il se tourne vers cat. mat : [1 ; 0] − 0,5 × 0,88 × [2 ; 1] = <b>[0,12 ; −0,44]</b> : il s\'en écarte.',
      show: TABLES, rows: { C: C1 }, cells: { W: { '0,*': 'on' }, C: { '1,*': 'ok', '2,*': 'hot' } },
      chart: { plane: [vec(SAT, 'grey', null, true), vec(MAT, 'grey', null, true), vec(MAT2, 'red', 'mat'), vec(SAT2, 'green', 'sat'), vec(CAT, 'blue', 'cat')] },
      metrics: { 'Learning rate': '0,5' } },
    { name: 'Le centre bouge aussi', text: 'cat fait le chemin inverse : il avance vers sat et recule devant mat (leurs vecteurs d\'avant le pas). [2 ; 1] − 0,5 × (−0,27 × [0 ; 1] + 0,88 × [1 ; 0]) = <b>[1,56 ; 1,13]</b>. On recalcule les deux scores : la probabilité de sat monte de 0,73 à <b>0,85</b>, celle de mat tombe de 0,88 à <b>0,42</b>. Voilà un pas, sur une paire.',
      show: TABLES, rows: { W: W1, C: C1 }, cells: { W: { '0,*': 'on' }, C: { '1,*': 'ok', '2,*': 'hot' } },
      chart: { plane: [vec(CAT, 'grey', null, true), vec(MAT2, 'red', 'mat'), vec(SAT2, 'green', 'sat'), vec(CAT2, 'blue', 'cat'), say(3.2, -0.6, 'sat : 0,73 → 0,85', 'green'), say(3.2, -0.92, 'mat : 0,88 → 0,42', 'red')] },
      metrics: { 'Vrai voisin : sat': ['0,85', 'good'], 'Faux voisin : mat': ['0,42', 'good'] } },
    { name: 'Mêmes voisins, même coin', text: 'On répète ce pas sur toutes les paires, des milliers de fois. Ici, un entraînement en 2 dimensions lancé pour cette leçon, sur les dix phrases du code du dépôt. « kitten » et « puppy » ne sont jamais dans la même phrase, mais tous deux sont suivis de « slept on the » : tirés vers les mêmes voisins, ils finissent côte à côte. Pareil pour mat et rug, cat et dog.',
      show: ['after', 'map'], cells: { after: { '*,0': 'on' } },
      chart: { map: [...DOTS, say(-0.75, 0.9, 'cat, dog', 'blue'), say(-2.4, 3, 'kitten, puppy', 'blue', 'start'), say(-3.85, 4.75, 'mat, rug', 'blue', 'start'), say(4.6, 5.8, 'gris : autres mots', 'grey')] },
      metrics: { 'Vrai voisin : sat': '–', 'Faux voisin : mat': '–', 'Learning rate': '0,05' } },
    { name: 'L\'arithmétique des mots', text: 'Sur des milliards de mots, les directions prennent un sens. Exemple inventé en 2 dimensions : man [1 ; 1], woman [1 ; 2,5], king [3 ; 1,5]. king − man + woman = [3 − 1 + 1 ; 1,5 − 1 + 2,5] = <b>[3 ; 3]</b>, et le mot le plus proche de ce point est queen, en [3,1 ; 3,1]. Le modèle ne sait rien des rois : le trajet man → woman est le même que king → queen. Limite : un seul vecteur par mot, même pour « bank », la rive ou la banque.',
      show: ['k0', 'k1', 'k2', 'k3', 'analogy'],
      chart: { analogy: [{ arrow: [[1, 1], [1, 2.5]], color: 'yellow' }, { arrow: [[3, 1.5], [3, 3]], color: 'yellow' },
        { dot: [1, 1], color: 'blue' }, { dot: [1, 2.5], color: 'blue' }, { dot: [3, 1.5], color: 'blue' }, { dot: [3.1, 3.1], color: 'blue' },
        say(1.15, 1, 'man', 'blue', 'start'), say(1.15, 2.5, 'woman', 'blue', 'start'), say(3.2, 1.5, 'king', 'blue', 'start'), say(3.3, 3.15, 'queen', 'blue', 'start'),
        say(4.6, 4.15, 'king − man + woman = [3 ; 3]', 'yellow')] },
      metrics: { 'Learning rate': '–' } },
  ],
}
}
