// The scene of the lesson: from audio frames to a sentence, and the three families of speech recognition.
// From the repo's lesson: one distribution per frame with a blank, greedy decoding (best symbol per frame, merge the repeats,
// remove the blanks), beam search that adds up the paths reaching the same text (its code), CTC deciding each frame alone
// and the fusion with a language model, RNN-T (predictor + joiner, streamable, Parakeet), the attention encoder-decoder
// (Whisper, 30-second window), WER = (S + D + I) / N with its marks (20 %, 5 %, 1.4 % on LibriSpeech test-clean),
// « okay » lasting 200 ms or 1200 ms, Whisper inventing « Thanks for watching! » on silence and the VAD that prevents it.
// Lesson 0090 (OCR) already decodes a CTC row by hand and adds up the paths of a target: this scene starts where it stops.
// Invented here, recomputed with python: the row « o o _ u u u i _ » → « oui » and its waveform ;
//   2 frames, each a 0.4 and blank 0.6: greedy path _ _ = 0.36 (empty text) ; text « a » = a_ 0.24 + _a 0.24 + aa 0.16 = 0.64 ;
//   the three homophones of « un … d'eau »: audio vert 0.40 verre 0.35 ver 0.25 ; LM 0.02 0.90 0.08 ; products 0.008 0.315 0.02 ;
//   « allume la lumière de la cuisine » read « allume la lumière la cousine »: 1 deletion + 1 substitution, 2 / 6 = 33 % ;
//   the clip of 10 s with 4 s of speech.
// The picture: the audio as a waveform, the rows of symbols and the tables between brackets, totals as bars, the networks as neurons,
// the words as tokens. Blue = what greedy (or the audio alone) picks, green = the right text, red = wrong or invented, grey = left out.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const wave = (amps, per, n = 50) => ({ curve: Array.from({ length: amps.length * n + 1 }, (_, i) => [i / n, amps[Math.min(amps.length - 1, Math.floor(i / n))] * Math.sin(2 * Math.PI * per * i / n)]), color: 'ink' })
const OUI = [2, 2, 0.15, 1.4, 1.4, 1.4, 2.4, 0.1]
const CUTS = [1, 2, 3, 4, 5, 6, 7].map((x) => ({ seg: [[x, -3], [x, 3]], dash: true, color: 'grey' }))
const DIST = [['', 'trame 1', 'trame 2'], ['a', 0.4, 0.4], ['_', 0.6, 0.6]]
const under = (labels, y) => labels.map((label, i) => ({ text: [i + 1, y], label }))
const pair = (n, audio, fused, best) => [{ bar: [n - 0.17, audio], width: 0.3, color: best === 'audio' ? 'blue' : 'grey' }, { bar: [n + 0.17, fused], width: 0.3, color: best === 'fused' ? 'green' : 'grey' }]
window.SCENE = {
  nodes: {
    wave: { at: px(0, 0), kind: 'chart', w: 9, h: 2.6, x: [0, 8], y: [-3, 3], draw: [] },
    raw: { at: px(0, 55), kind: 'matrix', cw: 47, rows: [['o', 'o', '_', 'u', 'u', 'u', 'i', '_']], label: '8 trames, un symbole chacune' },
    out: { at: px(0, 135), kind: 'token', size: 1.3, text: 'oui', color: 'green', label: 'texte lu' },
    dist: { at: px(0, -40), kind: 'matrix', cw: 80, size: 1.2, rows: DIST, label: 'probabilités par trame' },
    empty: { at: px(0, 60), kind: 'token', text: '(rien)', color: 'red', label: 'texte lu par greedy' },
    paths: { at: px(0, 30), kind: 'matrix', cw: 80, size: 1.1, rows: [['chemin', 'texte', 'proba'], ['_ _', 'rien', '0,36'], ['a _', 'a', '0,24'], ['_ a', 'a', '0,24'], ['a a', 'a', '0,16']], label: 'les 4 chemins' },
    totals: { at: px(0, 215), kind: 'chart', w: 7, h: 2.6, x: [0.4, 2.6], y: [0, 0.85], ticks: { y: [0.5] }, draw: under(['texte vide', 'texte « a »'], -0.11), label: 'probabilité de chaque texte' },
    beam: { at: px(0, 110), kind: 'matrix', cw: 96, size: 1.2, rows: [['texte', 'après t 1', 'après t 2'], ['rien', 0.6, 0.36], ['a', 0.4, 0.64]], label: 'beam : 2 textes suivis' },
    lm: { at: px(0, 0), kind: 'matrix', cw: 80, size: 1.1, rows: [['mot', 'audio', 'LM', 'produit'], ['vert', '0,40', '0,02', '0,008'], ['verre', '0,35', '0,90', '0,315'], ['ver', '0,25', '0,08', '0,020']], label: '« un … d\'eau »' },
    fus: { at: px(0, 185), kind: 'chart', w: 8, h: 2.6, x: [0.4, 3.6], y: [0, 0.55], ticks: { y: [0.2, 0.4] }, draw: under(['vert', 'verre', 'ver'], -0.07), label: 'gris ou bleu : audio seul · à droite : audio × LM' },
    fr: { at: px(-100, -80), kind: 'matrix', cw: 36, size: 1.3, rows: [['t 1', 't 2', 't 3', 't 4']], label: 'trames audio' },
    prev: { at: px(105, -80), kind: 'token', size: 1.3, text: 'un verre', label: 'déjà écrit' },
    enc: { at: px(-100, 40), kind: 'neuron', size: 1.2, label: 'encodeur' },
    pred: { at: px(105, 40), kind: 'neuron', size: 1.2, label: 'prédicteur' },
    join: { at: px(-30, 200), kind: 'neuron', size: 1.2, label: 'joiner' },
    dec: { at: px(-30, 200), kind: 'neuron', size: 1.2, label: 'décodeur' },
    next: { at: px(125, 197), kind: 'token', size: 1.3, text: 'd\'eau', color: 'green', label: 'mot suivant' },
    ref: { at: px(0, -20), kind: 'matrix', cw: 62, rows: [['allume', 'la', 'lumière', 'de', 'la', 'cuisine']], label: 'dit (la référence)' },
    hyp: { at: px(0, 90), kind: 'matrix', cw: 62, rows: [['allume', 'la', 'lumière', '·', 'la', 'cousine']], label: 'transcrit' },
    sil: { at: px(0, 0), kind: 'chart', w: 9, h: 3, x: [0, 10], y: [-4, 4], draw: [], label: 'un clip de 10 secondes' },
    said: { at: px(-105, 100), kind: 'token', text: 'allume la lumière', color: 'green', label: 'ce qui est dit' },
    hall: { at: px(100, 100), kind: 'token', text: 'Thanks for watching!', color: 'red', label: 'inventé sur le silence' },
  },
  links: [['fr', 'enc'], ['prev', 'pred'], ['enc', 'join'], ['pred', 'join'], ['join', 'next'], ['enc', 'dec'], ['prev', 'dec'], ['dec', 'next']],
  metrics: ['Greedy', 'Meilleur texte', 'WER'],
  steps: [
    { name: 'Des trames aux lettres', text: 'La reconnaissance de la parole (<i>ASR</i>, <i>automatic speech recognition</i>) reçoit un clip et rend une phrase. Le réseau coupe l\'audio en trames (de courtes tranches de temps) et sort pour chacune une probabilité par symbole. Mais une lettre ne dure pas un nombre fixe de trames : « okay » peut prendre 200 ms ou 1 200 ms. La réponse <i>CTC</i>, déjà vue pour l\'OCR : un symbole par trame, dont le <i>blank</i> « _ » (rien de nouveau), puis on fusionne les répétitions et on retire les blanks. o o _ u u u i _ donne <b>oui</b>.',
      show: ['wave', 'raw', 'out'], chart: { wave: [wave(OUI, 2), ...CUTS] }, cells: { raw: { '0,0': 'ok', '0,3': 'ok', '0,6': 'ok' } },
      metrics: { Greedy: 'oui', 'Meilleur texte': '–', WER: '–' } },
    { name: 'Greedy : le meilleur de chaque trame', text: 'Exemple inventé, tout petit : 2 trames, et à chaque trame a vaut 0,4 et le blank 0,6. Le décodage <i>greedy</i> (glouton) prend le symbole le plus probable de chaque trame, en bleu : blank, blank. Les blanks retirés, il ne reste rien : le texte lu est vide. Ce chemin a une probabilité de 0,6 × 0,6 = <b>0,36</b>.',
      show: ['dist', 'empty'], cells: { dist: { '2,1': 'on', '2,2': 'on' } },
      metrics: { Greedy: ['vide : 0,36', 'bad'] } },
    { name: 'Meilleur chemin ≠ meilleur texte', text: 'Plusieurs chemins donnent le même texte, et leurs probabilités s\'additionnent. Le texte « a » s\'écrit de trois façons : a _ (0,4 × 0,6 = 0,24), _ a (0,24) et a a (0,4 × 0,4 = 0,16, les deux a fusionnent). Total : <b>0,64</b>, contre 0,36 pour le texte vide. Greedy a trouvé le chemin le plus probable, pas le texte le plus probable.',
      show: ['paths', 'totals'], cells: { paths: { '1,*': 'on', '2,*': 'ok', '3,*': 'ok', '4,*': 'ok' } },
      chart: { totals: [{ bar: [1, 0.36], width: 0.4, color: 'blue', label: '0,36' }, { bar: [2, 0.64], width: 0.4, color: 'green', label: '0,24 + 0,24 + 0,16 = 0,64' }] },
      metrics: { 'Meilleur texte': ['a : 0,64', 'good'] } },
    { name: 'Beam search : suivre plusieurs textes', text: 'Compter tous les chemins devient vite impossible. Le <i>beam search</i> avance trame par trame en gardant les meilleurs textes (ici 2) au lieu d\'un seul chemin, et additionne les chemins qui arrivent au même texte. Après la trame 1 : rien 0,6 ; a 0,4. Trame 2 : « rien » suivi d\'un blank reste rien (0,6 × 0,6 = 0,36) ; on arrive à « a » par rien + a (0,24), a + blank (0,24) ou a + a (0,16) : 0,64. Le beam rend <b>a</b>.',
      show: ['dist', 'beam'], cells: { beam: { '1,1': 'on', '1,2': 'on', '2,2': 'ok' } },
      metrics: { Greedy: 'vide : 0,36' } },
    { name: 'CTC n\'a pas de grammaire', text: 'CTC décide chaque trame sans regarder ce qu\'il a déjà écrit : il ne sait pas quels mots vont ensemble. Dans « un … d\'eau » (chiffres inventés), l\'audio seul hésite entre trois mots qui se prononcent pareil et préfère « vert » (0,40). On lui ajoute un modèle de langue (<i>LM</i>) qui donne la probabilité d\'un mot d\'après ses voisins : verre 0,90. On multiplie : 0,35 × 0,90 = <b>0,315</b> pour « verre », contre 0,40 × 0,02 = 0,008 pour « vert ». C\'est la <i>LM fusion</i>, faite pendant le beam search.',
      show: ['lm', 'fus'], cells: { lm: { '1,1': 'on', '2,3': 'ok' } },
      chart: { fus: [...pair(1, 0.4, 0.008, 'audio'), ...pair(2, 0.35, 0.315, 'fused'), ...pair(3, 0.25, 0.02), { text: [2.17, 0.37], label: '0,315' }, { text: [0.83, 0.455], label: '0,40' }] },
      metrics: { Greedy: 'un vert d\'eau', 'Meilleur texte': ['un verre d\'eau', 'good'] } },
    { name: 'RNN-T : se relire en écrivant', text: 'Deuxième famille, le <i>RNN-T</i>. Un second réseau, le prédicteur, lit les mots déjà écrits ; le <i>joiner</i> combine son avis avec la trame en cours et sort le mot suivant, ou « rien » si la trame n\'apporte rien. La grammaire est maintenant dans le modèle. Et il ne lui faut que les trames déjà arrivées (en bleu) : il écrit pendant que tu parles, en <i>streaming</i>. C\'est le choix de Parakeet.',
      show: ['fr', 'prev', 'enc', 'pred', 'join', 'next'], cells: { fr: { '0,0': 'on', '0,1': 'on', '0,2': 'on' } }, badge: { fr: 't 4 pas encore là' },
      metrics: { Greedy: '–', 'Meilleur texte': '–' } },
    { name: 'Attention : tout écouter, puis écrire', text: 'Troisième famille, l\'encodeur-décodeur à attention, celle de Whisper. L\'encodeur lit tout le clip ; le décodeur écrit mot après mot, en regardant où il veut dans l\'audio (l\'attention) et ce qu\'il a déjà écrit. C\'est la meilleure qualité sur un fichier déjà enregistré. Mais il lui faut le clip entier : pas de streaming sans bricolage, et chez Whisper une fenêtre de 30 secondes à la fois.',
      show: ['fr', 'prev', 'enc', 'dec', 'next'], cells: { fr: { '0,*': 'on' } }, badge: { fr: 'tout le clip' } },
    { name: 'WER : compter les mots faux', text: 'Le <i>WER</i> (<i>word error rate</i>) = (S + D + I) / N : les mots substitués, supprimés (<i>deletions</i>) et insérés, divisés par le nombre de mots de la référence. Ici « de » a disparu (D = 1) et « cuisine » est devenu « cousine » (S = 1) : 2 / 6 = <b>33 %</b>. Repères du dépôt : au-dessus de 20 % c\'est inutilisable, sous 5 % on égale un humain sur de la lecture ; les meilleurs modèles sont vers 1,4 % sur LibriSpeech test-clean.',
      show: ['ref', 'hyp'], cells: { ref: { '0,3': 'ok', '0,5': 'ok' }, hyp: { '0,3': 'hot', '0,5': 'hot' } }, badge: { hyp: '2 erreurs sur 6 mots' },
      metrics: { WER: ['33 %', 'bad'] } },
    { name: 'Le piège du silence', text: 'En production, un piège classique : donner du silence à Whisper. Son décodeur veut écrire quelque chose et invente une phrase ; le dépôt cite « Thanks for watching! ». Le remède est un <i>VAD</i> (<i>voice activity detector</i>) placé avant le modèle : il repère où quelqu\'un parle et coupe le reste (la zone grise). Le modèle ne reçoit que la parole.',
      show: ['sil', 'said', 'hall'], chart: { sil: [{ area: [[4, -4], [10, -4], [10, 4], [4, 4]], color: 'grey' }, wave([2, 2.4, 1.6, 2.2, 0.04, 0.04, 0.04, 0.04, 0.04, 0.04], 3), { text: [7, 3], label: 'silence (6 s)' }, { text: [7, 1.3], label: 'coupé par le VAD' }, { text: [2, -3.5], label: 'parole (4 s)', color: 'green' }] },
      metrics: { WER: '–' } },
  ],
}
}
