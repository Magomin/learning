// The scene of the lesson: three answers to « one vector per word », each drawn as itself.
// From the repo's lesson: the word « where » and its character n-grams (3 to 6 characters, between < and >), the unseen word « whereupon »,
// the BPE corpus low × 5, lower × 2, newest × 6, widest × 3 and its result « lowest » → low + est</w>, the GloVe target dot product + biases ≈ ln(X).
// Recomputed here with my own few lines (the repo's code was read, not run): <where> has 5 + 4 + 3 + 2 n-grams plus the whole word = 15
// (the repo's printed set shows 13: it leaves out « <where » and « where> »); <whereupon> has 31, 10 of them shared with <where>;
// first pair counts e·s 9, s·t 9, t·</w> 9, w·e 8, l·o 7, o·w 7; first five merges es, est, est</w>, lo, low (ties go to the first pair met).
// Invented examples: the embedding table of step 1, the three sentences « le chat dort », « le chien dort », « le chat mange » (neighbours at distance 1)
// with the trial vectors (1 ; 0,5) and (0,4 ; 0,2) and biases 0,1, and the three 2-D piece vectors of step 5.
// Blue is a word or a piece the model has seen, red a word it never saw, grey a piece it does not know.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const piece = (text, c, r, color = 'blue') => ({ at: P(c, r), kind: 'token', text, color })
const LN = Array.from({ length: 64 }, (_, i) => [1 + i / 3, Math.log(1 + i / 3)])
const PAIRS = [['e s', 9], ['s t', 9], ['t </w>', 9], ['w e', 8], ['l o', 7], ['o w', 7]]
const bars = (won) => PAIRS.flatMap(([pair, n], k) => [{ bar: [k + 1, n], label: String(n), color: k === won ? 'blue' : 'grey' }, say(k + 1, -0.9, pair, k === won ? 'blue' : 'grey', 'middle')])
const GRAMS = ['g1', 'g2', 'g3', 'g4'], NEW = ['u1', 'u2', 'u3', 'u4', 'u5']
window.SCENE = {
  nodes: {
    where: piece('where', -0.9, 0.4),
    upon: piece('whereupon', 0.9, 0.4, 'red'),
    table: { at: P(0, 4.6), kind: 'matrix', cw: 88, rows: [['where', 0.2, -0.4, 0.7], ['there', 0.3, -0.5, 0.6], ['whereupon', '?', '?', '?']], label: 'table : une ligne par mot' },
    cooc: { at: P(0, 6.2), kind: 'matrix', cw: 56, rows: [['', 'le', 'chat', 'chien', 'dort', 'mange'], ['le', 0, 2, 1, 0, 0], ['chat', 2, 0, 0, 1, 1], ['chien', 1, 0, 0, 1, 0], ['dort', 0, 1, 1, 0, 0], ['mange', 0, 1, 0, 0, 0]], label: 'X : qui est voisin de qui' },
    logc: { at: P(0, 6.6), kind: 'chart', w: 8, h: 4.6, x: [0, 22], y: [0, 3.7], ticks: { x: [1, 2, 10, 20], y: [0.69, 2.3, 3] }, axes: { x: 'compte X', y: 'cible ln(X)' }, draw: [{ curve: LN, color: 'ink' }] },
    g1: piece('<wh', -1.5, 2), g2: piece('whe', -0.5, 2), g3: piece('her', 0.5, 2), g4: piece('ere', 1.5, 2), g5: piece('re>', 0, 3.2),
    u1: piece('reu', -1, 3.2, 'grey'), u2: piece('eup', 0, 3.2, 'grey'), u3: piece('upo', 1, 3.2, 'grey'), u4: piece('pon', -0.5, 4.4, 'grey'), u5: piece('on>', 0.5, 4.4, 'grey'),
    sum: { at: P(0, 6.6), kind: 'chart', w: 7, h: 4.4, x: [0, 5.2], y: [0, 4.2] },
    pairs: { at: P(0, 6.6), kind: 'chart', w: 8, h: 4.2, x: [0.4, 6.6], y: [0, 11.5], axes: { y: 'fois dans le corpus' } },
    newest: piece('newest', 0, 1.2), lowest: piece('lowest', 0, 1.2, 'red'),
    n1: piece('n', -1.4, 2.7), n2: piece('e', -0.7, 2.7), n3: piece('w', 0, 2.7), est: piece('est</w>', 1.1, 2.7), low: piece('low', -0.55, 2.7),
    merges: { at: P(0, 7), kind: 'matrix', cw: 230, rows: [['1 · e + s → es (9)'], ['2 · es + t → est (9)'], ['3 · est + </w> → est</w> (9)'], ['4 · l + o → lo (7)'], ['5 · lo + w → low (7)']], label: 'fusions apprises, dans l\'ordre' },
  },
  legend: { 'vu à l\'entraînement': '#c9dcf4', 'jamais vu': '#f4c4bb' },
  metrics: ['Méthode', 'Unité', 'Mot jamais vu'],
  steps: [
    { name: 'Un vecteur par mot, et après ?', text: 'Avec Word2Vec, chaque mot du vocabulaire a sa ligne dans une table de vecteurs (un <i>embedding</i> : quelques nombres qui placent le mot près de ceux qui s\'emploient comme lui). « where » a sa ligne. « whereupon » n\'a jamais été vu à l\'entraînement : pas de ligne, donc aucun vecteur. C\'est un mot <i>OOV</i> (<i>out of vocabulary</i>, hors vocabulaire).',
      show: ['where', 'upon', 'table'], cells: { table: { '0,*': 'on', '2,*': 'hot' } }, badge: { upon: 'aucune ligne' },
      metrics: { 'Méthode': 'Word2Vec', 'Unité': 'le mot', 'Mot jamais vu': ['aucun vecteur', 'bad'] } },
    { name: 'GloVe : d\'abord compter', text: '<i>GloVe</i> apprend aussi un vecteur par mot, mais commence par compter sur tout le corpus : combien de fois chaque mot a chaque autre pour voisin. C\'est la <i>co-occurrence matrix</i>, notée X. Exemple inventé, trois phrases : « le chat dort », « le chien dort », « le chat mange », voisins immédiats seulement. « le » touche « chat » deux fois : X[le][chat] = <b>2</b>.',
      show: ['cooc'], cells: { cooc: { '1,2': 'on', '2,1': 'on' } },
      metrics: { 'Méthode': 'GloVe', 'Unité': 'le mot', 'Mot jamais vu': ['aucun vecteur', 'bad'] } },
    { name: 'GloVe : viser ln(X)', text: 'GloVe règle les vecteurs pour que le <i>dot product</i> de deux mots (on multiplie case par case, on additionne), plus un <i>bias</i> par mot (un nombre ajouté), tombe sur <b>ln(X)</b>. Pour « le » et « chat » la cible est ln(2) = 0,69. Essai : (1 ; 0,5) · (0,4 ; 0,2) = 0,4 + 0,1 = 0,5, plus 0,1 + 0,1 = <b>0,7</b> : presque. Le ln tasse les gros comptes : une paire vue 20 fois vise 3,0. Mais « whereupon » reste sans vecteur.',
      show: ['logc'], chart: { logc: [{ dot: [2, Math.log(2)], color: 'blue' }, say(2.8, 0.45, 'le, chat : X = 2, cible 0,69', 'blue'), { dot: [20, Math.log(20)], color: 'blue' }, say(19.6, 2.2, 'X = 20 : cible 3,0', 'blue', 'end')] },
      metrics: { 'Méthode': 'GloVe', 'Unité': 'le mot' } },
    { name: 'FastText : couper le mot', text: '<i>FastText</i> change l\'unité. On entoure le mot de &lt; et &gt; (début, fin), puis on prend toutes les suites de 3 à 6 caractères : ses <i>character n-grams</i>. Pour &lt;where&gt;, 7 caractères : 5 morceaux de 3 (dessinés), 4 de 4, 3 de 5, 2 de 6, plus le mot entier, soit <b>15 morceaux</b>.',
      show: ['where', ...GRAMS, 'g5'], at: { where: P(0, 0.4) },
      metrics: { 'Méthode': 'FastText', 'Unité': '15 morceaux', 'Mot jamais vu': '–' } },
    { name: 'Le vecteur du mot : une somme', text: 'La table a maintenant une ligne par morceau, et le vecteur du mot est la <b>somme</b> des vecteurs de ses morceaux. Dessin réduit à trois morceaux et deux nombres par vecteur, valeurs inventées : (2 ; 0,5) + (1 ; 2) + (0,5 ; 1) = <b>(3,5 ; 3,5)</b>. L\'entraînement reste celui de Word2Vec ; seule la fabrication du vecteur change.',
      show: ['where', 'sum'], at: { where: P(0, 1.2) },
      chart: { sum: [{ arrow: [[0, 0], [2, 0.5]], color: 'blue' }, say(1.1, -0.45, 'her (2 ; 0,5)', 'blue', 'middle'), { arrow: [[2, 0.5], [3, 2.5]], color: 'blue' }, say(2.75, 1.35, '<wh (1 ; 2)', 'blue'), { arrow: [[3, 2.5], [3.5, 3.5]], color: 'blue' }, say(3.45, 2.85, 'ere (0,5 ; 1)', 'blue'),
        { arrow: [[0, 0], [3.5, 3.5]], color: 'ink' }, say(3.5, 3.85, 'where = (3,5 ; 3,5)', 'ink', 'middle')] },
      metrics: { 'Méthode': 'FastText', 'Unité': 'somme des morceaux' } },
    { name: 'Un mot jamais vu reçoit un vecteur', text: '« whereupon » n\'a jamais été vu. On le coupe pareil : 31 morceaux, dont <b>10</b> sont déjà dans la table grâce à « where » (&lt;wh, whe, her, ere et six plus longs). Son vecteur est la somme de ces morceaux connus : il tombe près de celui de « where ». Même secours pour un pluriel, une faute de frappe, un mot inventé hier.',
      show: ['upon', ...GRAMS, ...NEW], at: { upon: P(0, 0.4) }, state: { g1: 'on', g2: 'on', g3: 'on', g4: 'on' }, badge: { upon: '10 morceaux connus sur 31' },
      metrics: { 'Méthode': 'FastText', 'Unité': '10 connus sur 31', 'Mot jamais vu': ['un vecteur', 'good'] } },
    { name: 'BPE : compter les paires', text: 'Les LLM vont plus loin avec <i>BPE</i> (<i>byte-pair encoding</i>) : les morceaux eux-mêmes sont appris. Corpus du dépôt : low × 5, lower × 2, newest × 6, widest × 3. Chaque mot est coupé en lettres, plus une marque de fin &lt;/w&gt;. On compte chaque paire de voisins : « e s » est dans newest (6) et widest (3), donc <b>9</b>.',
      show: ['pairs'], chart: { pairs: bars(0) },
      metrics: { 'Méthode': 'BPE', 'Unité': 'la lettre', 'Mot jamais vu': '–' } },
    { name: 'Fusionner, recompter, recommencer', text: 'La paire la plus fréquente devient un seul morceau, « es », et on recompte. Ensuite es + t (9), est + &lt;/w&gt; (9), l + o (7), lo + w (7) ; à égalité, le code prend la première paire rencontrée. Après ces 5 fusions, « newest » s\'écrit n · e · w · est&lt;/w&gt; : une suite fréquente est devenue un seul morceau.',
      show: ['newest', 'n1', 'n2', 'n3', 'est', 'merges'], cells: { merges: { '0,0': 'on' } },
      metrics: { 'Méthode': 'BPE', 'Unité': 'lettres + 5 fusions' } },
    { name: '« lowest », jamais vu, se découpe', text: '« lowest » n\'est pas dans le corpus. On part de ses lettres, l o w e s t &lt;/w&gt;, et on rejoue les 5 fusions dans l\'ordre : il reste <b>low</b> + <b>est&lt;/w&gt;</b>, deux morceaux connus. Aucun mot n\'est OOV : au pire il retombe en lettres. Les vrais <i>tokenizers</i> apprennent 30 000 à 100 000 fusions.',
      show: ['lowest', 'low', 'est', 'merges'], at: { est: P(0.55, 2.7) }, state: { low: 'on', est: 'on' }, cells: { merges: { '2,0': 'on', '4,0': 'on' } }, badge: { lowest: '2 morceaux' },
      metrics: { 'Méthode': 'BPE', 'Unité': 'low + est</w>', 'Mot jamais vu': ['2 morceaux connus', 'good'] } },
  ],
}
}
