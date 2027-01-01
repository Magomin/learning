// The scene of the lesson: cutting text into pieces of words, and the four names met around it: BPE, WordPiece, Unigram, SentencePiece.
// From the repo's lesson: « untokenizable » → [UNK] for a word tokenizer, un + token + izable for a subword one; the BPE loop of its code
// (letters plus the end mark </w>, count the pairs of neighbours weighted by the word's count, merge the most frequent one, a tie goes to the first pair met,
// then replay the merges in the order learnt to encode a word); SentencePiece writing the space as ▁; byte-level BPE and GPT-2's 256 + 50 000 + 1 = 50 257.
// WordPiece's score, count of the pair ÷ (count of its first piece × count of its second), is the one of the Hugging Face page the repo's lesson links;
// the repo itself only says « maximize likelihood ».
// Invented example, computed here with my own lines (the repo's code was read, not run): the corpus port × 6, porte × 4, sport × 3, carte × 5.
// Pair counts: r·t 18, p·o 13, o·r 13, t·e 9, c·a 5. Merges: rt (18), po (13), port (13), port</w> (9), e</w> (9), ca (5). « carport », never seen, → ca + r + port</w>.
// WordPiece scores: c·a 5 ÷ (5 × 5) = 0,2 ; p·o 13 ÷ (13 × 13) = 0,077 ; r·t 18 ÷ (18 × 18) = 0,056 ; t·e 9 ÷ (18 × 9) = 0,056.
// Also invented: the five Unigram probabilities and the three cuts of « porte » (0,01 ; 0,2 × 0,1 = 0,02 ; 0,05 × 0,08 = 0,004), the cut ▁le ▁s port,
// and every number of the vocabulary tables of the last three steps. « café » in UTF-8 is the bytes 63 61 66 C3 A9 (computed).
// Blue is the line being read or chosen, green a result, red a trap.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const piece = (text, c, r) => ({ at: P(c, r), kind: 'token', text })
const say = (x, y, label, color = 'ink') => ({ text: [x, y], label, color, anchor: 'middle' })
const PROBS = [['port', 0.2], ['e', 0.1], ['te', 0.08], ['por', 0.05], ['porte', 0.01]]
const probs = (tones) => PROBS.flatMap(([text, p], k) => [{ bar: [k + 1, p], label: String(p).replace('.', ','), color: tones[k] || 'grey' }, say(k + 1, -0.042, text)])
const MERGES = [['1 · r + t → rt (18)'], ['2 · p + o → po (13)'], ['3 · po + rt → port (13)'], ['4 · port + </w> → port</w> (9)'], ['5 · e + </w> → e</w> (9)'], ['6 · c + a → ca (5)']]
window.SCENE = {
  nodes: {
    word: piece('untokenizable', 0, 0.6), unk: piece('[UNK]', 0, 2.3), chars: piece('u n t o k e n i z a b l e', 0, 4), un: piece('un', -1.1, 5.7), token: piece('token', 0, 5.7), izable: piece('izable', 1.1, 5.7),
    corpus: { at: P(0, 1.8), kind: 'matrix', cw: 70, rows: [['port', 'porte', 'sport', 'carte'], [6, 4, 3, 5]], label: 'le corpus : mot, nombre de fois' },
    pairs: { at: P(0, 6.9), kind: 'matrix', cw: 90, rows: [['paire', 'fois'], ['r t', 18], ['p o', 13], ['o r', 13], ['t e', 9], ['c a', 5]], label: 'paires de voisins' },
    merges: { at: P(0, 6.9), kind: 'matrix', cw: 250, rows: MERGES, label: 'fusions apprises, dans l\'ordre' },
    porte: piece('porte', 0, 0.6), port: piece('port', -0.6, 2.2), eEnd: piece('e</w>', 0.6, 2.2),
    carport: piece('carport', 0, 0.6), ca: piece('ca', -1.1, 2.2), r: piece('r', -0.2, 2.2), portEnd: piece('port</w>', 0.9, 2.2),
    rt: piece('rt', -0.9, 1.4), caW: piece('ca', 0.9, 1.4),
    score: { at: P(0, 6.4), kind: 'matrix', cw: 90, rows: [['paire', 'fois', 'score'], ['r t', 18, '0,056'], ['p o', 13, '0,077'], ['t e', 9, '0,056'], ['c a', 5, '0,2']], label: 'score = fois ÷ (1er × 2e)' },
    prob: { at: P(0, 3.2), kind: 'chart', w: 7, h: 2.6, x: [0.4, 5.6], y: [0, 0.33], axes: { y: 'probabilité du morceau' } },
    cuts: { at: P(0, 7.1), kind: 'matrix', cw: 170, rows: [['découpage', 'produit'], ['porte', '0,01'], ['port + e', '0,2 × 0,1 = 0,02'], ['por + te', '0,05 × 0,08 = 0,004']], label: 'on garde le plus grand produit' },
    raw: piece('le sport', 0, 0.6), le: piece('▁le', -1.1, 2.3), s: piece('▁s', 0, 2.3), port2: piece('port', 1.1, 2.3),
    ids: { at: P(0, 6.4), kind: 'matrix', cw: 100, rows: [['morceau', 'numéro'], ['▁le', 41], ['▁s', 230], ['port', 87], ['▁port', 301]], label: 'deux lignes différentes' },
    cafe: piece('café', 0, 0.6), b1: piece('63', -0.8, 2.3), b2: piece('61', 0, 2.3), b3: piece('66', 0.8, 2.3), b4: piece('C3', -0.4, 4), b5: piece('A9', 0.4, 4),
    gpt: { at: P(0, 6.4), kind: 'matrix', cw: 80, rows: [['octets', 'fusions', 'spécial', 'total'], [256, '50 000', 1, '50 257']], label: 'le vocabulaire de GPT-2' },
    drift: { at: P(0, 6.2), kind: 'matrix', cw: 100, rows: [['morceau', 'vocab A', 'vocab B'], ['port', 12, 12], ['e</w>', 13, 15], ['ca', 14, 13]], label: 'mêmes morceaux, autres numéros' },
  },
  legend: { 'la ligne lue': '#1d5fbf', 'résultat': '#2e7d32', 'piège': '#c4242a' },
  metrics: ['Méthode', 'Entrée', 'Sortie'],
  steps: [
    { name: 'Trois façons de couper', text: 'Tu sais couper une phrase en mots. Mais un vocabulaire de mots, même de 50 000, ne contient pas « untokenizable » : le mot devient <b>[UNK]</b> (<i>unknown</i>, inconnu) et le modèle ne sait plus rien de lui. Couper en lettres ne rate jamais, mais donne 13 tokens pour un seul mot. Entre les deux, les <i>subwords</i> (sous-mots) : un mot courant reste entier, un mot rare se décompose en morceaux connus, ici 3.',
      show: ['word', 'unk', 'chars', 'un', 'token', 'izable'], state: { unk: 'hot', un: 'ok', token: 'ok', izable: 'ok' }, badge: { unk: 'par mots', chars: 'par lettres : 13', token: 'en sous-mots : 3' },
      metrics: { 'Méthode': 'trois coupes', 'Entrée': 'untokenizable', Sortie: ['un + token + izable', 'good'] } },
    { name: 'BPE : compter les paires', text: '<i>BPE</i> (<i>byte-pair encoding</i>) apprend ses morceaux sur un corpus. Rappel : chaque mot est coupé en lettres, plus une marque de fin &lt;/w&gt;, et on compte chaque paire de voisins autant de fois que son mot apparaît. Corpus inventé : port × 6, porte × 4, sport × 3, carte × 5. La paire « r t » est dans les quatre mots : 6 + 4 + 3 + 5 = <b>18</b>. C\'est la plus fréquente : elle devient un seul morceau, « rt ».',
      show: ['corpus', 'pairs'], cells: { pairs: { '1,*': 'on' } },
      metrics: { 'Méthode': 'BPE', 'Entrée': '4 mots', Sortie: 'r + t → rt' } },
    { name: 'Une liste de fusions, ordonnée', text: 'On recompte, on fusionne, et on recommence : po (13), puis po + rt = port (13), port + &lt;/w&gt; (9), e + &lt;/w&gt; (9), c + a (5). À égalité, le code du dépôt prend la première paire rencontrée. Le résultat de l\'apprentissage est cette <b>liste ordonnée</b>. Le vocabulaire : 9 symboles de départ + 6 fusions = <b>15 morceaux</b>. « porte » s\'écrit maintenant port + e&lt;/w&gt;, où e&lt;/w&gt; veut dire « un e en fin de mot ».',
      show: ['porte', 'port', 'eEnd', 'merges'], state: { port: 'ok', eEnd: 'ok' }, cells: { merges: { '0,*': 'on', '1,*': 'on', '2,*': 'on', '4,*': 'on' } },
      metrics: { 'Entrée': 'porte', Sortie: ['port + e</w>', 'good'] } },
    { name: 'Coder un mot jamais vu', text: '« carport » n\'est pas dans le corpus. On part de ses lettres, c a r p o r t &lt;/w&gt;, et on <b>rejoue les fusions dans l\'ordre</b> appris. La 1 colle le dernier r au t, la 2 fait po, la 3 fait port, la 4 donne port&lt;/w&gt; ; la 5 ne trouve rien ; la 6 fait ca. Il reste <b>ca + r + port&lt;/w&gt;</b> : 3 morceaux connus, aucun [UNK]. Dans un autre ordre, le résultat changerait : la fusion 3 ne peut rien faire tant que 1 et 2 ne sont pas passées.',
      show: ['carport', 'ca', 'r', 'portEnd', 'merges'], state: { ca: 'ok', r: 'ok', portEnd: 'ok' }, badge: { carport: 'jamais vu' }, cells: { merges: { '0,*': 'on', '1,*': 'on', '2,*': 'on', '3,*': 'on', '5,*': 'on' } },
      metrics: { 'Entrée': 'carport', Sortie: ['ca + r + port</w>', 'good'] } },
    { name: 'WordPiece : un autre critère', text: '<i>WordPiece</i>, le tokenizer de BERT, fusionne aussi des paires, mais ne choisit pas la plus fréquente. Son score : fois où la paire apparaît ÷ (fois du premier morceau × fois du second). « r t » : 18 ÷ (18 × 18) = 0,056. « c a » : 5 ÷ (5 × 5) = <b>0,2</b>. WordPiece commence donc par « ca », que BPE gardait pour la fin : il préfère deux morceaux qui ne vont presque jamais l\'un sans l\'autre.',
      show: ['rt', 'caW', 'score'], state: { rt: 'on', caW: 'ok' }, badge: { rt: 'choix de BPE', caW: 'WordPiece' }, cells: { score: { '1,*': 'on', '4,*': 'ok' } },
      metrics: { 'Méthode': 'WordPiece', 'Entrée': '4 mots', Sortie: 'c + a → ca' } },
    { name: 'Unigram : partir large, élaguer', text: '<i>Unigram</i> fait le chemin inverse : il part d\'un très grand stock de morceaux, donne à chacun une probabilité, puis retire peu à peu ceux qui manquent le moins. Pour couper un mot, il multiplie les probabilités des morceaux et garde le plus grand produit. Chiffres inventés : « porte » entier 0,01 ; port + e : 0,2 × 0,1 = <b>0,02</b> ; por + te : 0,05 × 0,08 = 0,004. « por » ne sert dans aucun meilleur découpage : il sera élagué tôt.',
      show: ['prob', 'cuts'], chart: { prob: probs({ 0: 'green', 1: 'green', 3: 'red' }) }, cells: { cuts: { '2,*': 'ok' } },
      metrics: { 'Méthode': 'Unigram', 'Entrée': 'porte', Sortie: ['port + e : 0,02', 'good'] } },
    { name: 'SentencePiece : l\'espace devient ▁', text: '<i>SentencePiece</i> n\'est pas un algorithme mais une bibliothèque : elle entraîne BPE ou Unigram directement sur le texte brut, sans le couper en mots avant. L\'espace est écrit <b>▁</b> (un trait bas) et collé au morceau qui le suit : « le sport » donne ▁le, ▁s, port (découpe inventée). Pour revenir au texte, on recolle tout et on remet les espaces : rien n\'est perdu. Le piège : « port » et « ▁port » sont deux lignes du vocabulaire, avec deux numéros.',
      show: ['raw', 'le', 's', 'port2', 'ids'], state: { le: 'ok', s: 'ok', port2: 'ok' }, badge: { raw: 'texte brut' }, cells: { ids: { '3,*': 'hot', '4,*': 'hot' } },
      metrics: { 'Méthode': 'SentencePiece', 'Entrée': 'le sport', Sortie: ['▁le + ▁s + port', 'good'] } },
    { name: 'En octets : jamais de [UNK]', text: 'Et une lettre absente du corpus, un é, un emoji ? Le <i>byte-level BPE</i> part des <b>octets</b> (<i>bytes</i>) du texte au lieu des lettres. Il n\'existe que 256 octets, donc tout texte s\'écrit avec les symboles de départ. « café » fait 5 octets : 63, 61, 66 pour c, a, f, puis C3 et A9 pour le seul é (notation des octets, en base 16). GPT-2 : 256 octets + 50 000 fusions + 1 token spécial = <b>50 257</b>.',
      show: ['cafe', 'b1', 'b2', 'b3', 'b4', 'b5', 'gpt'], state: { b4: 'on', b5: 'on' }, badge: { b4: 'é = 2 octets' }, cells: { gpt: { '*,3': 'ok' } },
      metrics: { 'Méthode': 'BPE sur octets', 'Entrée': 'café', Sortie: ['5 octets', 'good'] } },
    { name: 'Le même tokenizer, partout', text: 'Le modèle ne voit que des numéros. S\'il a été entraîné avec le vocabulaire A et qu\'on le sert avec le vocabulaire B, « porte » lui arrive comme 12, 15 au lieu de 12, 13 : pour lui, 15 est un autre morceau. Aucune erreur ne s\'affiche, les réponses deviennent absurdes. On fige donc le fichier du tokenizer avec le modèle, et un test compare son empreinte à chaque livraison.',
      show: ['porte', 'port', 'eEnd', 'drift'], badge: { port: '12', eEnd: '13 ou 15 ?' }, state: { eEnd: 'hot' }, cells: { drift: { '2,1': 'ok', '2,2': 'hot' } },
      metrics: { 'Méthode': '–', 'Entrée': 'porte', Sortie: ['12, 15', 'bad'] } },
  ],
}
}
