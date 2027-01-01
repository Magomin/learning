// The scene of the lesson: what happens to raw text before a model is pre-trained on it. From the repo's lesson: the order of the pipeline
// (clean, quality filter, near-duplicate removal, tokenize with an end token after each document, pack into fixed-length sequences, shuffled batches);
// the filter's rules (too few words, more than 30 % of words in capitals, more than 10 % of special characters; its default is 50 words);
// shingles, Jaccard similarity and the 0.8 threshold, MinHash signatures and LSH bands; the mask 1 = real token, 0 = PAD of its code;
// the number of batches (n + size − 1) // size; 15.6 trillion tokens for Llama 3 and about 38 % of its web data removed as duplicates.
// Invented example, computed here with my own lines (the repo's code was read, not run): six documents, a minimum of 5 words, shingles of 3 words.
// A = « le chat dort sur le tapis du salon » (6 shingles), B = A + « promo » (7), C = « le chien dort sur le tapis du salon » (6).
// Jaccard: A·B 6 ÷ 7 = 0.857, A·C 4 ÷ 8 = 0.5. MinHash with 8 hashes, each the smallest of sha256("i:shingle") mod 100 over the shingles:
// A 29 3 2 40 22 34 12 9 · B 29 3 2 40 22 14 12 9 · C 29 3 43 24 22 23 12 15 → A·B agree on 7 of 8 (0.875), A·C on 4 of 8 (0.5).
// LSH with 2 bands of 4: A and B share the first band, C shares none with A. 1 000 000 documents make 499 999 500 000 pairs.
// Token counts are invented: A 10, C 10, D 50, plus one end token each = 73. Sequences of 16: padded one by one, 6 sequences, 96 places, 23 PAD (76 %);
// packed, 5 sequences, 80 places, 7 PAD (91.25 %). 5 sequences in batches of 2: (5 + 2 − 1) // 2 = 3.
// Blue is what the step looks at, green what is kept, red what is thrown away or wasted.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const piece = (text, c, r) => ({ at: P(c, r), kind: 'token', text })
const run = (...parts) => parts.flatMap(([what, n]) => Array(n).fill(what))
// tint every E (end token) blue and every P (PAD) red
const marks = (rows) => Object.fromEntries(rows.flatMap((row, r) => row.map((v, c) => [`${r},${c}`, v === 'E' ? 'on' : v === 'P' ? 'hot' : null])).filter(([, tint]) => tint))
const NAIVE = [run(['A', 10], ['E', 1], ['P', 5]), run(['C', 10], ['E', 1], ['P', 5]), run(['D', 16]), run(['D', 16]), run(['D', 16]), run(['D', 2], ['E', 1], ['P', 13])]
const PACKED = [run(['A', 10], ['E', 1], ['C', 5]), run(['C', 5], ['E', 1], ['D', 10]), run(['D', 16]), run(['D', 16]), run(['D', 8], ['E', 1], ['P', 7])]
const SIGS = [['doc', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8'], ['A', 29, 3, 2, 40, 22, 34, 12, 9], ['B', 29, 3, 2, 40, 22, 14, 12, 9], ['C', 29, 3, 43, 24, 22, 23, 12, 15]]
const FLOW = ['web', 'sieve', 'store', 'gpu']
window.SCENE = {
  nodes: {
    web: { at: P(-2.1, 1.7), kind: 'cloud', size: 1.3, color: 'grey', label: 'Web brut' },
    sieve: { at: P(-0.7, 1.7), kind: 'filter', color: 'yellow', label: 'Tri' },
    store: { at: P(0.7, 1.7), kind: 'database', color: 'green', label: 'Séquences' },
    gpu: { at: P(2.1, 1.7), kind: 'server', color: 'blue', label: 'GPU' },
    docs: { at: P(0, 5.4), kind: 'matrix', cw: 92, rows: [['doc', 'contenu', 'mots', 'en MAJ.'], ['A', 'article chat', 8, 0], ['B', 'A + pub', 9, 0], ['C', 'article chien', 8, 0], ['S', 'PROMO…', 6, 4], ['P', 'page vide', 2, 0], ['D', 'long article', 40, 0]], label: 'six documents bruts' },
    b: piece('le chat dort sur le tapis du salon promo', 0, 1), c: piece('le chien dort sur le tapis du salon', 0, 1),
    ab: { at: P(0, 6.6), kind: 'matrix', cw: 124, rows: [['le chat dort', '✓', '✓'], ['chat dort sur', '✓', '✓'], ['dort sur le', '✓', '✓'], ['sur le tapis', '✓', '✓'], ['le tapis du', '✓', '✓'], ['tapis du salon', '✓', '✓'], ['du salon promo', '–', '✓']], label: 'shingle · dans A · dans B' },
    ac: { at: P(0, 5.3), kind: 'matrix', cw: 124, rows: [['le chat dort', '✓', '–'], ['chat dort sur', '✓', '–'], ['le chien dort', '–', '✓'], ['chien dort sur', '–', '✓'], ['les 4 autres', '✓', '✓']], label: 'shingle · dans A · dans C' },
    sig: { at: P(0, 3.6), kind: 'matrix', cw: 42, rows: SIGS, label: 'signatures MinHash : 8 nombres par document' },
    naive: { at: P(0, 5), kind: 'matrix', cw: 25, rows: NAIVE, label: 'un document par séquence : 6 séquences' },
    packed: { at: P(0, 4.3), kind: 'matrix', cw: 25, rows: PACKED, label: 'bout à bout : 5 séquences' },
    mask: { at: P(0, 6.6), kind: 'matrix', cw: 25, rows: [run([1, 9], [0, 7])], label: 'masque de la séquence 5' },
    lots: { at: P(0, 5.5), kind: 'matrix', cw: 90, rows: [['lot 1', 'séq. 4', 'séq. 1'], ['lot 2', 'séq. 3', 'séq. 5'], ['lot 3', 'séq. 2', '']], label: 'ordre tiré au hasard' },
  },
  links: [['web', 'sieve'], ['sieve', 'store'], ['store', 'gpu']],
  legend: { 'ce qu\'on regarde': '#1d5fbf', 'gardé': '#2e7d32', 'jeté ou perdu': '#c4242a' },
  metrics: ['Étape', 'Documents', 'Mesure'],
  steps: [
    { name: 'Du web brut au GPU', text: 'Tu as un tokenizer. Il faut maintenant du texte, beaucoup : Llama 3 a lu 15 600 milliards de tokens. Les grands modèles ont presque la même architecture ; ce qui les sépare, ce sont surtout les données. Entre le web brut et le GPU, un <i>pipeline</i> (une chaîne d\'étapes) trie, dédoublonne, tokenize et range en séquences. On le suit sur six documents inventés.',
      show: FLOW, flow: [{ path: FLOW, kind: 'ce qu\'on regarde' }],
      metrics: { 'Étape': 'vue d\'ensemble', Documents: '6', Mesure: '–' } },
    { name: 'Filtre de qualité', text: 'D\'abord on retire les balises HTML, puis chaque document passe trois règles simples du dépôt : trop peu de mots, plus de 30 % de mots en majuscules, plus de 10 % de caractères spéciaux. S : 4 mots en majuscules sur 6 = <b>0,67</b>, c\'est du spam, rejeté. P : 2 mots, sous le minimum (5 dans cet exemple, 50 dans le code du dépôt), rejeté. Il reste <b>4 documents</b>.',
      show: ['docs'], cells: { docs: { '4,*': 'hot', '5,*': 'hot', '1,*': 'ok', '2,*': 'ok', '3,*': 'ok', '6,*': 'ok' } },
      metrics: { 'Étape': 'filtre qualité', Documents: ['4', 'good'], Mesure: 'S : 0,67 > 0,3' } },
    { name: 'Presque pareil : les shingles', text: 'A est « le chat dort sur le tapis du salon » ; B est le même article suivi d\'un mot de pub. Un hash du texte entier les verrait différents. On découpe donc chaque document en <i>shingles</i> : toutes les suites de 3 mots qui se suivent. A en a 6, B en a 7. Leur <i>Jaccard similarity</i> (similarité de Jaccard) = shingles en commun ÷ shingles distincts en tout = 6 ÷ 7 = <b>0,86</b>. Au-dessus du seuil 0,8 : B est un presque-doublon, on le jette.',
      show: ['b', 'ab'], badge: { b: 'B = A + « promo »' }, state: { b: 'hot' }, cells: { ab: { '6,*': 'on' } },
      metrics: { 'Étape': 'doublons', Documents: ['3', 'good'], Mesure: '6 ÷ 7 = 0,86' } },
    { name: 'Un mot changé casse plusieurs shingles', text: 'C parle d\'un chien : un seul mot diffère de A. Mais ce mot appartient à plusieurs shingles. Ici, deux de A disparaissent et deux nouveaux arrivent : 4 en commun, 8 distincts, Jaccard = 4 ÷ 8 = <b>0,5</b>. Sous 0,8 : C est un autre document, on le garde. Au milieu d\'un long texte, un mot changé toucherait 3 shingles, autant que leur longueur.',
      show: ['c', 'ac'], badge: { c: 'C = A, chat → chien' }, state: { c: 'ok' }, cells: { ac: { '0,*': 'on', '1,*': 'on', '2,*': 'on', '3,*': 'on' } },
      metrics: { 'Étape': 'doublons', Documents: '3', Mesure: '4 ÷ 8 = 0,5' } },
    { name: 'MinHash : huit nombres par document', text: 'Comparer des ensembles de shingles coûte cher sur des milliards de pages. <i>MinHash</i> résume chaque document en une signature courte. Une fonction de hachage change chaque shingle en nombre ; on garde le plus petit. On recommence avec 8 fonctions : 8 nombres. La part de positions égales estime le Jaccard : A et B, 7 sur 8 = <b>0,875</b> (le vrai : 0,857) ; A et C, 4 sur 8 = 0,5.',
      show: ['sig'], cells: { sig: { '2,6': 'hot', '3,3': 'hot', '3,4': 'hot', '3,6': 'hot', '3,8': 'hot' } },
      metrics: { 'Étape': 'MinHash', Documents: '3', Mesure: '7 ÷ 8 = 0,875' } },
    { name: 'LSH : ne comparer que les candidats', text: 'Un million de documents font environ 500 milliards de paires : impossible de toutes les comparer. <i>LSH</i> (<i>locality-sensitive hashing</i>) coupe chaque signature en bandes, ici 2 bandes de 4 nombres, et range ensemble les documents qui ont une bande identique. A et B partagent la première : <b>candidats</b>, on calcule leur vrai Jaccard. C n\'a aucune bande en commun avec A : jamais comparé.',
      show: ['sig'], cells: { sig: { '1,1': 'on', '1,2': 'on', '1,3': 'on', '1,4': 'on', '2,1': 'on', '2,2': 'on', '2,3': 'on', '2,4': 'on' } },
      metrics: { 'Étape': 'LSH', Documents: '3', Mesure: '1 bande égale' } },
    { name: 'Tokens, fin de document, longueur fixe', text: 'Le tokenizer change chaque document en numéros, et on ajoute après chacun un token de fin, <b>E</b>. Comptes inventés : A 10, C 10, D 50, soit 73 tokens avec les trois E. Le modèle veut des séquences de même longueur, ici 16. Un document par séquence, complété par du <i>padding</i> (le token vide <b>P</b>) : 6 séquences, 96 places, dont <b>23 P</b> qui n\'apprennent rien. 73 ÷ 96 = 76 % d\'utile.',
      show: ['naive'], cells: { naive: marks(NAIVE) },
      metrics: { 'Étape': 'séquences', Documents: '3', Mesure: ['76 % utile', 'bad'] } },
    { name: 'Packing : tout bout à bout', text: 'Mieux : on met tous les tokens à la file, les E marquant les frontières, et on coupe tous les 16. C\'est le <i>sequence packing</i>. 5 séquences, 80 places, 7 P dans la dernière seulement : 73 ÷ 80 = <b>91 %</b> d\'utile. Chaque séquence porte un <i>attention mask</i> : 1 pour un vrai token, 0 pour un P, que le modèle ignore. Le dépôt vise plus de 90 %.',
      show: ['packed', 'mask'], cells: { packed: marks(PACKED), mask: Object.fromEntries(run(['ok', 9], ['hot', 7]).map((tint, c) => [`0,${c}`, tint])) },
      metrics: { 'Étape': 'packing', Documents: '3', Mesure: ['91 % utile', 'good'] } },
    { name: 'Des lots mélangés pour le GPU', text: 'Dernière pièce, le <i>dataloader</i> : à chaque passage il tire les séquences dans un ordre au hasard et les sert par lots (<i>batches</i>). 5 séquences par lots de 2 : (5 + 2 − 1) ÷ 2, arrondi en dessous = <b>3 lots</b>, le dernier incomplet. Il doit aller plus vite que le GPU, sinon le GPU attend. Les pipelines réels font tout cela en flux, sans jamais charger le corpus entier en mémoire.',
      show: ['store', 'gpu', 'lots'], at: { store: P(-1, 1.7), gpu: P(1, 1.7) }, state: { gpu: 'on' }, badge: { store: '5 séquences', gpu: 'lots de 2' }, flow: [{ path: ['store', 'gpu'], kind: 'gardé' }], cells: { lots: { '2,*': 'on' } },
      metrics: { 'Étape': 'dataloader', Documents: '3', Mesure: '3 lots' } },
  ],
}
}
