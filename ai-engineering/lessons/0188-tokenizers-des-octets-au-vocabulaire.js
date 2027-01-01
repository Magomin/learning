// The scene of the lesson: a BPE trained on the bytes of one short text, what it compresses, and what the size of the vocabulary costs.
// Lesson 0118 already teaches BPE on words, WordPiece, Unigram and SentencePiece: this one only adds the byte stream, the ratio tokens ÷ bytes and the price of a vocabulary.
// From the repo's lesson: BPE on raw UTF-8 bytes (256 start symbols, the new tokens numbered 256, 257…, a tie going to the first pair met, as in its code),
// the compression ratio tokens ÷ bytes, a text unlike the corpus falling back to bytes, the embedding table 32 000 × 4 096 = 131 million and 128 000 × 4 096 = 524 million,
// « 100 tokens might take 70 » with the larger vocabulary, about 1.3 tokens per English word and 2 to 3 per Korean word with GPT-2's tokenizer,
// the vocabulary sizes 50 257 (GPT-2), about 100 000 (GPT-4), 128 256 (Llama 3), 200 019 (GPT-4o), 32 000 (Llama 2).
// Invented example, computed here with my own lines (the repo's code was read, not run): the text « thé, blé, pré », 16 bytes (é is the two bytes C3 A9).
//   pairs: C3 A9 × 3, A9 « , » × 2, « , » space × 2, the others × 1. Merges: 256 = é (3 times), 257 = é + comma (2), 258 = é + comma + space (2).
//   tokens 16 → 13 → 11 → 9 ; ratio 9 ÷ 16 = 0.5625. « clé, thé » : 10 bytes → c, l, 258, t, h, 256 = 6 tokens, 0.6. « chat » : 4 bytes → 4 tokens, 1.
//   1 000 tokens ÷ 1.3 = 769 words ; ÷ 2.5 (the middle of the repo's « 2 to 3 ») = 400 words. 524 − 131 = 393 million.
// The picture: the text is a grid of its bytes (one line per word), the merges a list, the shrinking a curve, the costs bars.
// Blue = the pair or the line being read ; green = a token learnt, or what is gained ; red = what is paid.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const say = (x, y, label, color = 'ink') => ({ text: [x, y], label, color })
const SP = '␣', E = 'é', EC = 'é,', ECS = 'é,' + SP
const grid = (...lines) => lines.map((l) => [...l, '', '', '', '', '', ''].slice(0, 6))
const B0 = grid(['t', 'h', 'C3', 'A9', ',', SP], ['b', 'l', 'C3', 'A9', ',', SP], ['p', 'r', 'C3', 'A9'])
const B1 = grid(['t', 'h', E, ',', SP], ['b', 'l', E, ',', SP], ['p', 'r', E])
const B3 = grid(['t', 'h', ECS], ['b', 'l', ECS], ['p', 'r', E])
const COUNTS = [16, 13, 11, 9]
const bars = (list, y) => list.flatMap(([name, value, label, color], k) => [{ bar: [k + 1, value], label, color }, say(k + 1, y, name)])
window.SCENE = {
  nodes: {
    raw: { at: P(0, 0.8), kind: 'token', text: 'thé, blé, pré' },
    txt: { at: P(0, 3.6), kind: 'matrix', cw: 42, rows: B0, label: 'un mot par ligne' },
    pairs: { at: P(0, 7.4), kind: 'matrix', cw: 84, rows: [['paire', 'fois'], ['C3 A9', 3], ['A9 ,', 2], [', ' + SP, 2]], label: 'paires de voisins' },
    merges: { at: P(0, 6.8), kind: 'matrix', cw: 230, rows: [['256 · C3 + A9 → é (3 fois)'], ['257 · é + , → é, (2 fois)'], ['258 · é, + ' + SP + ' → é,' + SP + ' (2 fois)']], label: 'les fusions, dans l\'ordre' },
    curve: { at: P(0, 6), kind: 'chart', w: 7, h: 4.4, x: [-0.4, 3.4], y: [0, 19], ticks: { x: [0, 1, 2, 3], y: [8] }, axes: { x: 'fusions', y: 'tokens' }, label: 'le même texte, 16 octets' },
    fresh: { at: P(0, 2.4), kind: 'matrix', cw: 42, rows: grid(['c', 'l', ECS, 't', 'h', E], ['c', 'h', 'a', 't']), label: 'deux textes jamais vus' },
    ratio: { at: P(0, 5.8), kind: 'matrix', cw: 74, rows: [['texte', 'octets', 'tokens', 'ratio'], ['clé, thé', 10, 6, '0,6'], ['chat', 4, 4, '1']], label: 'ratio = tokens ÷ octets' },
    table: { at: P(0, 6), kind: 'chart', w: 6, h: 4.4, x: [0.3, 2.7], y: [0, 620], axes: { y: 'millions de nombres' }, label: 'table, selon le vocabulaire' },
    seq: { at: P(0, 6), kind: 'chart', w: 6, h: 4.4, x: [0.3, 2.7], y: [0, 120], axes: { y: 'tokens' }, label: 'un paragraphe, selon le vocabulaire' },
    tax: { at: P(0, 6), kind: 'chart', w: 6, h: 4.4, x: [0.3, 2.7], y: [0, 920], axes: { y: 'mots' }, label: 'dans 1 000 tokens' },
    sizes: { at: P(0, 6), kind: 'chart', w: 7, h: 4.4, x: [0.3, 4.7], y: [0, 240], axes: { y: 'milliers de tokens' }, label: 'taille du vocabulaire' },
  },
  metrics: ['Vocabulaire', 'Tokens', 'Tokens ÷ octets'],
  steps: [
    { name: 'Le modèle lit des octets', text: 'Tu connais BPE : fusionner la paire de voisins la plus fréquente, recommencer. Les GPT l\'appliquent non pas à des lettres mais aux <b>octets</b> du texte, sans le couper en mots avant. Texte inventé : « thé, blé, pré ». Il fait <b>16 octets</b> : un par lettre, virgule ou espace (notée ␣), et deux pour chaque é, C3 et A9. Au départ, un token par octet : le vocabulaire a 256 lignes, une par octet possible, et rien n\'est jamais inconnu.',
      show: ['raw', 'txt'], cells: { txt: { '*,2': 'on', '*,3': 'on' } }, badge: { raw: '16 octets' },
      metrics: { Vocabulaire: '256', Tokens: '16', 'Tokens ÷ octets': '1' } },
    { name: 'Première fusion : les deux octets du é', text: 'On compte chaque paire de voisins dans tout le texte. C3 suivi de A9 revient <b>3 fois</b> : c\'est la paire la plus fréquente. Elle devient un seul token, qui reçoit le premier numéro libre : <b>256</b>. Le tokenizer vient de réapprendre la lettre é, sans que personne ne lui ait dit ce qu\'est une lettre. Le texte passe de 16 à 13 tokens.',
      show: ['txt', 'pairs'], rows: { txt: B1 }, cells: { txt: { '*,2': 'ok' }, pairs: { '1,*': 'on' } }, badge: { txt: '13 tokens' },
      metrics: { Vocabulaire: '257', Tokens: '13', 'Tokens ÷ octets': '0,81' } },
    { name: 'Encore deux fusions', text: 'On recompte. « é » suivi d\'une virgule : 2 fois, comme la virgule suivie d\'un espace. À égalité, le code du dépôt prend la première paire rencontrée : token 257, « é, ». Puis 257 suivi d\'un espace, 2 fois : token <b>258</b>, « é,␣ ». Ce token n\'est pas un morceau de mot : une lettre, une virgule et un espace. BPE ne connaît ni mots ni grammaire, seulement ce qui se répète. Il reste <b>9 tokens</b>.',
      show: ['txt', 'merges'], rows: { txt: B3 }, cells: { txt: { '0,2': 'ok', '1,2': 'ok', '2,2': 'ok' }, merges: { '2,*': 'on' } }, badge: { txt: '9 tokens' },
      metrics: { Vocabulaire: '259', Tokens: '9', 'Tokens ÷ octets': '0,56' } },
    { name: 'Mesurer : tokens ÷ octets', text: 'Chaque fusion ajoute une ligne au vocabulaire et raccourcit le texte : 16, 13, 11, 9 tokens. On mesure un tokenizer par son <b>ratio de compression</b> : tokens produits ÷ octets du texte. Ici 9 ÷ 16 = <b>0,56</b>. Plus il est bas, moins le modèle a de tokens à lire et à écrire pour le même texte. Or chaque token se paie : en calcul, en place dans la fenêtre de contexte, et sur la facture.',
      show: ['curve'], chart: { curve: [{ curve: COUNTS.map((v, k) => [k, v]), color: 'green' }, ...COUNTS.map((v, k) => ({ dot: [k, v], color: 'green', label: String(v) })), say(2.4, 16.5, '9 ÷ 16 = 0,56', 'green')] },
      metrics: { Vocabulaire: '259', Tokens: '9', 'Tokens ÷ octets': ['0,56', 'good'] } },
    { name: 'Un texte qui ne ressemble pas au corpus', text: 'On code deux textes nouveaux en rejouant les trois fusions dans l\'ordre. « clé, thé », 10 octets : c, l, é,␣, t, h, é, soit 6 tokens, ratio <b>0,6</b>. « chat », 4 octets : aucune fusion ne s\'applique, 4 tokens, ratio <b>1</b>. Pas d\'erreur, mais plus aucune compression : un tokenizer ne compresse que ce qui ressemble à son corpus d\'entraînement. tiktoken, celui d\'OpenAI, est le même algorithme avec 100 000 fusions apprises sur des centaines de gigaoctets.',
      show: ['fresh', 'ratio'], cells: { fresh: { '0,2': 'ok', '0,5': 'ok', '1,0': 'hot', '1,1': 'hot', '1,2': 'hot', '1,3': 'hot' }, ratio: { '1,3': 'ok', '2,3': 'hot' } },
      metrics: { Vocabulaire: '259', Tokens: '6 et 4', 'Tokens ÷ octets': '0,6 et 1' } },
    { name: 'Ce qu\'un grand vocabulaire coûte', text: 'Alors pourquoi ne pas apprendre des millions de fusions ? Parce que chaque token du vocabulaire a sa ligne dans la table d\'<i>embeddings</i> : les nombres qui le représentent à l\'entrée du modèle. Avec 4 096 nombres par ligne : 32 000 tokens font 32 000 × 4 096 = <b>131 millions</b> de nombres à apprendre, 128 000 tokens en font <b>524 millions</b>. 393 millions de plus, rien que par le choix du tokenizer.',
      show: ['table'], chart: { table: bars([['32 000', 131, '131'], ['128 000', 524, '524', 'red']], -38) },
      metrics: { Vocabulaire: '32 000 → 128 000', Tokens: '–', 'Tokens ÷ octets': '–' } },
    { name: 'Ce qu\'il rapporte', text: 'En échange, le texte raccourcit. Ordre de grandeur donné par le dépôt : un paragraphe anglais de 100 tokens avec un vocabulaire de 32 000 peut n\'en faire que 70 avec 128 000. Le modèle écrit un token par passage dans le réseau : <b>30 % de passages en moins</b> pour la même réponse, et 30 % de place gagnée dans le contexte. La table se paie une fois, en mémoire ; les tokens se paient à chaque requête.',
      show: ['seq'], chart: { seq: bars([['32 000', 100, '100'], ['128 000', 70, '70', 'green']], -7.5) },
      metrics: { Vocabulaire: '32 000 → 128 000', Tokens: '100 → 70', 'Tokens ÷ octets': ['−30 %', 'good'] } },
    { name: 'La taxe des autres langues', text: 'Un tokenizer appris surtout sur de l\'anglais a dépensé ses fusions pour l\'anglais. D\'après le dépôt, celui de GPT-2 prend environ 1,3 token par mot anglais, mais 2 à 3 par mot coréen. Dans 1 000 tokens tiennent donc 1 000 ÷ 1,3 = <b>769 mots</b> anglais, et 1 000 ÷ 2,5 = <b>400 mots</b> coréens : une fenêtre de contexte moitié plus petite, au même prix par token.',
      show: ['tax'], chart: { tax: bars([['anglais', 769, '769', 'green'], ['coréen', 400, '400', 'red']], -56) },
      metrics: { Vocabulaire: '50 257', Tokens: '1 000', 'Tokens ÷ octets': '–' } },
    { name: 'Les vocabulaires grandissent', text: 'D\'où la tendance, chiffres du dépôt : GPT-2 50 257 tokens, GPT-4 environ 100 000, Llama 3 128 256, GPT-4o 200 019. Llama 2 en avait 32 000 : Llama 3 a quadruplé, surtout pour donner des tokens aux écritures autres que l\'anglais. Le tokenizer n\'est pas un prétraitement qu\'on change après coup : il fixe la taille de la table, la longueur des séquences et le prix de chaque langue.',
      show: ['sizes'], chart: { sizes: bars([['GPT-2', 50, '50'], ['GPT-4', 100, '≈ 100'], ['Llama 3', 128, '128'], ['GPT-4o', 200, '200']], -15) },
      metrics: { Vocabulaire: '50 257 → 200 019', Tokens: '–', 'Tokens ÷ octets': '–' } },
  ],
}
}
