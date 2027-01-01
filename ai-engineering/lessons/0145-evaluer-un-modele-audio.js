// The scene of the lesson: one measure per question asked of an audio model, each worked on a tiny example.
// From the repo's lesson and its code: WER and CER after normalization, the pairs « set a 5 minute timer » / « set a five minute timer »
// and « turn on the kitchen lights » / « turn off the kitchen lights » (WER 1/5 = 20 %, CER 2/26 = 7.7 %, recomputed with python),
// MOS (1 to 5, 20+ listeners, 100+ samples) and UTMOS, the TTS → ASR round trip (under 2 % for the best English TTS),
// SECS (cosine, 0.75), EER (FAR = accepted among the others at score >= threshold, FRR = refused among the same at score < threshold),
// the ten answers of its multiple-choice example (7 right of 10), MMAU (10 000 items) and MMAU-Pro (1 800 items, 4 choices, chance 25 %,
// Gemini 2.5 Pro about 60 % overall, about 22 % on multi-audio), « a 5 % WER can hide 30 % on accented speech ».
// Invented here, recomputed with python: the 20 notes (2, 4, 8, 6 listeners at 2, 3, 4, 5: MOS 78 / 20 = 3.9) ;
//   « le train part à dix heures trente » read back « … tente »: 1 / 7 = 14 % ;
//   the voice vectors (4, 3), (3, 4), (0, 5): cosines 24 / 25 = 0.96 and 15 / 25 = 0.60 ;
//   the scores 0.9 0.8 0.7 0.6 0.4 (same voice) and 0.65 0.5 0.3 0.2 0.1 (other voice): FAR = FRR = 20 % at 0.55, FAR 0 and FRR 60 % at 0.75 ;
//   1 000 test words: 900 standard with 20 errors (2.2 %), 100 accented with 30 errors (30 %), 50 / 1 000 = 5 % overall.
// The picture: texts as rows of words between brackets, notes and scores as bars, voices as arrows, the two error rates as two curves,
// models as neurons. Green = right, or the true voice ; red = wrong, or the intruder ; blue = the figure being read ; grey = a landmark.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const SAME = [0.9, 0.8, 0.7, 0.6, 0.4], OTHER = [0.65, 0.5, 0.3, 0.2, 0.1]
const far = (t) => OTHER.filter((s) => s >= t).length / OTHER.length, frr = (t) => SAME.filter((s) => s < t).length / SAME.length
const stairs = (f) => Array.from({ length: 261 }, (_, i) => [i / 200, f(i / 200)])
const under = (labels, y) => labels.map((label, i) => ({ text: [i + 1, y], label }))
const cut = (t, y0, y1, label) => ({ seg: [[t, y0], [t, y1]], dash: true, color: 'blue', label })
const dots = (t) => [...SAME.map((s) => ({ dot: [s, 1], color: 'green', r: 5 })), ...OTHER.map((s) => ({ dot: [s, 0], color: 'red', r: 5 })),
  { text: [1.3, 1], label: 'même voix', color: 'green', anchor: 'end' }, { text: [1.3, 0.28], label: 'autre voix', color: 'red', anchor: 'end' }, cut(t, -0.5, 1.5)]
const ANSWERS = ['A', 'C', 'B', 'A', 'D', 'C', 'B', 'A', 'A', 'C'], KEY = ['A', 'B', 'B', 'A', 'D', 'A', 'B', 'A', 'C', 'C']
const marked = Object.fromEntries(ANSWERS.map((a, i) => [`0,${i}`, a === KEY[i] ? 'ok' : 'hot']))
const wave = { curve: Array.from({ length: 121 }, (_, i) => [i / 120, Math.sin(i / 120 * Math.PI) * Math.sin(i / 120 * 2 * Math.PI * 9)]), color: 'ink' }
window.SCENE = {
  nodes: {
    ref: { at: px(0, -50), kind: 'matrix', cw: 62, rows: [['set', 'a', '5', 'minute', 'timer']], label: 'dit (la référence)' },
    hyp: { at: px(0, 75), kind: 'matrix', cw: 62, rows: [['set', 'a', 'five', 'minute', 'timer']], label: 'transcrit' },
    fix: { at: px(0, 200), kind: 'matrix', cw: 62, rows: [['set', 'a', 'five', 'minute', 'timer']], label: 'référence normalisée' },
    words: { at: px(0, -10), kind: 'matrix', cw: 64, rows: [['turn', 'on', 'the', 'kitchen', 'lights'], ['turn', 'off', 'the', 'kitchen', 'lights']], label: 'en mots : dit, puis transcrit' },
    chars: { at: px(0, 115), kind: 'matrix', cw: 40, size: 1.3, rows: [['o', 'n', '·'], ['o', 'f', 'f']], label: 'en caractères' },
    both: { at: px(0, 300), kind: 'chart', w: 6, h: 2.6, x: [0.4, 2.6], y: [0, 26], ticks: { y: [10, 20] }, draw: under(['WER', 'CER'], -3.4), label: 'la même erreur, deux mesures (%)' },
    mos: { at: px(0, 0), kind: 'chart', w: 8, h: 4, x: [0.4, 5.6], y: [0, 12], ticks: { x: [1, 2, 3, 4, 5], y: [4, 8] }, axes: { y: 'auditeurs' }, label: 'notes de 1 à 5' },
    utmos: { at: px(0, 175), kind: 'neuron', size: 1.1, label: 'UTMOS' },
    txt: { at: px(0, -70), kind: 'matrix', cw: 56, rows: [['le', 'train', 'part', 'à', 'dix', 'heures', 'trente']], label: 'texte à lire' },
    tts: { at: px(-140, 75), kind: 'neuron', size: 1.1, label: 'TTS' },
    snd: { at: px(0, 75), kind: 'chart', w: 3, h: 1.4, x: [0, 1], y: [-1.2, 1.2], draw: [wave], label: 'audio généré' },
    asr: { at: px(140, 75), kind: 'neuron', size: 1.1, label: 'ASR' },
    back: { at: px(0, 245), kind: 'matrix', cw: 56, rows: [['le', 'train', 'part', 'à', 'dix', 'heures', 'tente']], label: 'texte relu' },
    vec: { at: px(0, 0), kind: 'chart', w: 7, h: 7, x: [0, 5.6], y: [0, 5.6], ticks: { x: [3, 4], y: [3, 4, 5] }, label: 'une voix = une flèche' },
    sc: { at: px(0, -60), kind: 'chart', w: 8, h: 1.7, x: [0, 1.3], y: [-0.5, 1.5], ticks: { x: [0.2, 0.4, 0.8, 1] }, label: 'score de chaque essai' },
    rates: { at: px(0, 150), kind: 'chart', w: 8, h: 3.6, x: [0, 1.3], y: [0, 1.1], ticks: { x: [0.55, 0.75], y: [0.2, 0.6, 1] }, axes: { x: 'seuil' },
      draw: [{ curve: stairs(far), color: 'red' }, { curve: stairs(frr), color: 'green' }, { text: [0.13, 0.93], label: 'FAR (intrus)', color: 'red', anchor: 'start' }, { text: [1.29, 0.62], label: 'FRR (refus)', color: 'green', anchor: 'end' }], label: 'les deux taux d\'erreur selon le seuil' },
    qcm: { at: px(0, -120), kind: 'matrix', cw: 34, rows: [ANSWERS], label: 'réponses du modèle' },
    key: { at: px(0, -40), kind: 'matrix', cw: 34, rows: [KEY], label: 'corrigé' },
    acc: { at: px(0, 215), kind: 'chart', w: 7, h: 4, x: [0.2, 3.8], y: [0, 82], ticks: { y: [25, 50, 75] }, label: 'bonnes réponses (%)' },
    slice: { at: px(0, 0), kind: 'chart', w: 7, h: 4.4, x: [0.4, 3.6], y: [0, 36], ticks: { y: [10, 20, 30] }, draw: under(['tout le test', 'voix standard', 'avec accent'], -3.6), label: 'WER par tranche (%)' },
  },
  links: [['txt', 'tts'], ['tts', 'snd'], ['snd', 'asr'], ['asr', 'back']],
  metrics: ['Ce qu\'on évalue', 'Métrique', 'Valeur'],
  steps: [
    { name: 'WER : normaliser avant de compter', text: 'Le <i>WER</i> (<i>word error rate</i>), déjà vu : les mots substitués, supprimés ou insérés, divisés par le nombre de mots dits. Ici on a dit « 5 » et l\'<i>ASR</i> (la reconnaissance de la parole) a écrit « five » : 1 substitution sur 5 mots, WER = <b>20 %</b>, alors que rien n\'a été mal entendu. On <b>normalise</b> donc les deux textes avant de compter (minuscules, ponctuation retirée, nombres écrits de la même façon) : le WER tombe à 0 %. Et on dit quelle règle on a appliquée, car deux règles donnent deux WER.',
      show: ['ref', 'hyp', 'fix'], cells: { ref: { '0,2': 'on' }, hyp: { '0,2': 'hot' }, fix: { '0,*': 'ok' } }, badge: { hyp: '1 erreur sur 5 : 20 %', fix: '0 erreur : 0 %' },
      metrics: { 'Ce qu\'on évalue': 'ASR', Métrique: 'WER', Valeur: '20 % → 0 %' } },
    { name: 'CER : compter en caractères', text: 'Le <i>CER</i> (<i>character error rate</i>) applique la même formule aux caractères. « on » transcrit « off » : 1 mot faux sur 5, WER 20 %. En caractères : n devient f, puis un f en trop, 2 erreurs sur les 26 caractères de la référence (espaces compris), CER = <b>7,7 %</b>. Le CER sert quand couper en mots est ambigu, comme en mandarin. Mais ici il rassure à tort : la lumière s\'éteint au lieu de s\'allumer. Un petit chiffre ne dit pas que l\'erreur est petite.',
      show: ['words', 'chars', 'both'], cells: { words: { '0,1': 'on', '1,1': 'hot' }, chars: { '1,1': 'hot', '1,2': 'hot' } },
      chart: { both: [{ bar: [1, 20], width: 0.5, color: 'blue', label: '1 / 5 = 20 %' }, { bar: [2, 7.7], width: 0.5, color: 'blue', label: '2 / 26 = 7,7 %' }] },
      metrics: { Métrique: 'WER et CER', Valeur: '20 % et 7,7 %' } },
    { name: 'MOS : demander à des gens', text: 'Pour une voix de synthèse (<i>TTS</i>, <i>text-to-speech</i>), la question change : est-ce naturel à l\'oreille ? On le demande à des auditeurs. Le <i>MOS</i> (<i>mean opinion score</i>) est la moyenne de leurs notes de 1 à 5. Exemple inventé, 20 auditeurs : 2 × 2 + 4 × 3 + 8 × 4 + 6 × 5 = 78, et 78 / 20 = <b>3,9</b>. C\'est la référence, mais c\'est lent : le dépôt conseille au moins 20 auditeurs par extrait et 100 extraits par modèle. D\'où <i>UTMOS</i>, un modèle entraîné à prédire cette note à partir de l\'audio : immédiat, mais fiable surtout sur la parole propre qu\'il a vue à l\'entraînement.',
      show: ['mos', 'utmos'], badge: { utmos: 'prédit la note' },
      chart: { mos: [{ bar: [2, 2], width: 0.6, color: 'grey', label: '2' }, { bar: [3, 4], width: 0.6, color: 'grey', label: '4' }, { bar: [4, 8], width: 0.6, color: 'grey', label: '8' }, { bar: [5, 6], width: 0.6, color: 'grey', label: '6' }, cut(3.9, 0, 11.6), { text: [3.8, 10.9], label: 'MOS 3,9', color: 'blue', anchor: 'end' }] },
      metrics: { 'Ce qu\'on évalue': 'TTS', Métrique: 'MOS', Valeur: '3,9 sur 5' } },
    { name: 'Aller-retour : faire relire la voix', text: 'Une voix peut être agréable et dire un mot de travers : le MOS ne le voit pas. D\'où le test en aller-retour : le TTS lit un texte, un ASR (Whisper par exemple) réécrit l\'audio, et on calcule le WER entre le texte de départ et le texte relu. Exemple inventé : « trente » revient « tente », 1 erreur sur 7 mots, <b>14 %</b>. Selon le dépôt, les meilleurs TTS sont sous 2 % en anglais.',
      show: ['txt', 'tts', 'snd', 'asr', 'back'], cells: { txt: { '0,6': 'on' }, back: { '0,6': 'hot' } }, badge: { back: '1 erreur sur 7 : 14 %' },
      metrics: { Métrique: 'WER aller-retour', Valeur: ['14 %', 'bad'] } },
    { name: 'SECS : est-ce la bonne voix ?', text: 'Pour une voix clonée, troisième question : est-ce bien la voix de la personne ? Un réseau résume chaque voix en une liste de nombres (un <i>embedding</i>), qu\'on dessine comme une flèche. Le <i>SECS</i> est le cosinus entre la flèche de la référence et celle du clone : 1 quand elles pointent au même endroit. Exemple inventé à 2 nombres : référence (4, 3), clone (3, 4). Produit : 4 × 3 + 3 × 4 = 24 ; longueurs : 5 et 5 ; 24 / (5 × 5) = <b>0,96</b>. Une autre voix (0, 5) donne 15 / 25 = 0,60. Repère du dépôt : au-dessus de 0,75 le clone est reconnaissable.',
      show: ['vec'], chart: { vec: [{ arrow: [[0, 0], [0, 5]], color: 'red', label: 'autre voix : 0,60' }, { arrow: [[0, 0], [3, 4]], color: 'blue', label: 'clone : 0,96' }, { arrow: [[0, 0], [4, 3]], color: 'green', label: 'référence' }] },
      metrics: { 'Ce qu\'on évalue': 'Clonage', Métrique: 'SECS', Valeur: ['0,96', 'good'] } },
    { name: 'EER : deux erreurs qui se croisent', text: 'Pour vérifier qui parle, le système compare deux voix, sort un score, et accepte si le score atteint un seuil. Il se trompe de deux façons : accepter un intrus (<i>FAR</i>, <i>false accept rate</i>) ou refuser la bonne personne (<i>FRR</i>, <i>false reject rate</i>). Exemple inventé, 5 essais de chaque sorte, seuil à 0,55 : 1 intrus sur 5 passe (son score : 0,65), FAR = 20 % ; 1 bonne voix sur 5 est refusée (0,4), FRR = 20 %. Le point où les deux taux sont égaux est l\'<i>EER</i> (<i>equal error rate</i>) : <b>20 %</b>. Monter le seuil à 0,75 ne laisse plus passer d\'intrus, mais refuse 3 bonnes voix sur 5 : on baisse un taux en montant l\'autre.',
      show: ['sc', 'rates'], chart: { sc: dots(0.55), rates: [cut(0.55, 0, 1.1), { dot: [0.55, 0.2], color: 'blue' }, { text: [0.69, 0.2], label: 'EER 20 %', color: 'blue', anchor: 'start' }] },
      metrics: { 'Ce qu\'on évalue': 'Vérification', Métrique: 'EER', Valeur: '20 %' } },
    { name: 'MMAU : un QCM, à lire contre le hasard', text: 'Un modèle audio-langage écoute un son et répond à une question dessus. <i>MMAU</i> le note par QCM : 10 000 questions, et 1 800 plus dures dans MMAU-Pro, à 4 choix. La note est la part de bonnes réponses : sur les 10 réponses de l\'exemple du dépôt, 7 sont justes, soit <b>70 %</b>. Ce chiffre se lit contre le hasard : cocher sans écouter donne déjà 1 chance sur 4, 25 %.',
      show: ['qcm', 'key', 'acc'], cells: { qcm: marked }, badge: { qcm: '7 justes sur 10' },
      chart: { acc: [...under(['hasard', 'modèle'], -8), { bar: [1, 25], width: 0.6, color: 'grey', label: '25 %' }, { bar: [2, 70], width: 0.6, color: 'blue', label: '7 / 10 = 70 %' }] },
      metrics: { 'Ce qu\'on évalue': 'Audio-langage', Métrique: 'Bonnes réponses', Valeur: '70 %' } },
    { name: 'La moyenne cache une catégorie', text: 'MMAU-Pro range ses questions en quatre catégories : parole, sons, musique, et plusieurs audios à comparer. Chiffres du dépôt : Gemini 2.5 Pro fait environ 60 % au global, mais sur « plusieurs audios » tous les modèles tournent autour de <b>22 %</b>, sous les 25 % du hasard. La moyenne cachait une catégorie où personne ne sait faire : on publie la note de chaque catégorie.',
      show: ['acc'], chart: { acc: [...under(['hasard', 'global', 'plusieurs audios'], -8), { bar: [1, 25], width: 0.6, color: 'grey', label: '25 %' }, { bar: [2, 60], width: 0.6, color: 'blue', label: '≈ 60 %' }, { bar: [3, 22], width: 0.6, color: 'red', label: '≈ 22 %' }, { seg: [[0.2, 25], [3.8, 25]], dash: true, color: 'grey' }] },
      metrics: { Métrique: 'Par catégorie', Valeur: ['22 % < hasard', 'bad'] } },
    { name: 'Même piège pour le WER', text: 'Exemple inventé : 1 000 mots de test, 50 erreurs, WER <b>5 %</b>. Mais 900 mots viennent de voix standard (20 erreurs, 2,2 %) et 100 de voix avec accent (30 erreurs, <b>30 %</b>). Le 5 % ne décrit personne. Règle : donner la mesure par tranche, et passer le modèle sur un classement public (Open ASR Leaderboard pour l\'ASR, TTS Arena pour les voix, MMAU-Pro) en plus de tes propres enregistrements, pour être comparable aux autres.',
      show: ['slice'], chart: { slice: [{ bar: [1, 5], width: 0.6, color: 'blue', label: '5 %' }, { bar: [2, 2.2], width: 0.6, color: 'green', label: '2,2 %' }, { bar: [3, 30], width: 0.6, color: 'red', label: '30 %' }] },
      metrics: { 'Ce qu\'on évalue': 'ASR', Métrique: 'WER par tranche', Valeur: ['5 % cache 30 %', 'bad'] } },
  ],
}
}
