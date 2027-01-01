// The scene of the lesson: an audio-language model, the three pieces the repo's lesson names (audio encoder → projector → LLM).
// From the repo's lesson and its code: the clip (a dog barks, someone yells « stop ! », then silence) ; the encoder gives 50 frames
// per second of 1 280 numbers each (3 s → 150 frames) ; the projector brings them to the LLM's 4 096 ; the audio positions are put
// in front of the text tokens ; stage 1 trains the projector alone, encoder and LLM frozen ; the MMAU-Pro scores (overall and
// multi-audio: Gemini 2.5 Pro ~60 and ~22, GPT-4o Audio 52,5 and 26,5, Qwen2.5-Omni-7B 52,2 and ~20) against 25 % of pure chance.
// Recomputed here: 3 × 50 = 150 ; 150 + 4 = 154 positions ; the repo's projector, Linear(1 280 → 4 096) then Linear(4 096 → 4 096):
//   1 280 × 4 096 + 4 096 = 5 246 976, 4 096 × 4 096 + 4 096 = 16 781 312, 22 028 288 weights in all, 0,3 % of a 7-billion LLM.
// Invented here: the shape of the waveform, the 4-token question, the numbers in the features table, and the tiny projector
//   (3 numbers in, 2 out, to draw the result on a plane): frame f = (2, 1, 0) ;
//   untrained W = [[−1, 0, 1], [1, 0,5, 0]] → (−2, 2,5) ; trained W = [[1, 0,6, 0], [0,5, 0,6, 1]] → (2,6, 1,6) ;
//   the word arrows chien (3,2, 0,8), stop (1, 3), piano (−3, 1,6).
// The picture: the clip as a waveform, the encoder and the LLM as servers, the projector as the matrix it is, a frame and its
// projection as columns of numbers, then as an arrow among the arrows of the words, the sequence as chips, the scores as bars.
// Blue = audio, yellow = text (words, question), green = the answer or what is right, red = what is wrong, grey = the rest.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point, a model has its foot there).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const bark = (t, a) => (t >= a && t < a + 0.3 ? 1.1 * Math.exp(-7 * (t - a)) * Math.sin(2 * Math.PI * 21 * t) : 0)
const yell = (t) => (t >= 1.1 && t < 1.9 ? 0.75 * Math.sin(Math.PI * (t - 1.1) / 0.8) * (0.65 + 0.35 * Math.sin(2 * Math.PI * 5 * t)) * Math.sin(2 * Math.PI * 11 * t) : 0)
const SOUND = { curve: Array.from({ length: 601 }, (_, i) => [i / 200, bark(i / 200, 0.1) + bark(i / 200, 0.55) + yell(i / 200) + 0.015 * Math.sin(i)]), color: 'blue' }
const ZONES = [[1, 2].map((x) => ({ seg: [[x, -1.3], [x, 1.3]], dash: true, color: 'grey' })), ['le chien', '« stop ! »', 'silence'].map((label, i) => ({ text: [i + 0.5, 1.1], label }))].flat()
const FRAMES = [0, 1, 2].map((i) => ({ text: [i + 0.5, -1.12], label: '50 trames', color: 'blue' }))
const W0 = [[-1, 0, 1], [1, 0.5, 0]], W1 = [[1, 0.6, 0], [0.5, 0.6, 1]], E0 = [-2, 2.5], E1 = [2.6, 1.6]
const WORDS = [{ arrow: [[0, 0], [3.2, 0.8]], color: 'yellow', label: 'chien' }, { arrow: [[0, 0], [1, 3]], color: 'yellow', label: 'stop' }, { arrow: [[0, 0], [-3, 1.6]], color: 'yellow', label: 'piano' }]
const TOP = { mW: px(-120, -60), mF: px(30, -45), mE: px(150, -60) }
const pair = (n, all, multi, a, m) => [{ bar: [n - 0.17, all], width: 0.3, color: 'grey', label: a }, { bar: [n + 0.17, multi], width: 0.3, color: 'red', label: m }]
window.SCENE = {
  nodes: {
    clip: { at: px(0, 10), kind: 'chart', w: 9, h: 3.5, x: [0, 3], y: [-1.3, 1.3], draw: [], label: 'le clip : 3 s, une zone par seconde' },
    feat: { at: px(0, 240), kind: 'matrix', cw: 62, rows: [['t1', 0.31, -0.52, '…', 0.08], ['t2', 0.27, -0.48, '…', 0.11], ['…', '…', '…', '…', '…'], ['t150', 0.02, 0.01, '…', -0.03]], label: '150 lignes × 1 280 nombres' },
    clipS: { at: px(-110, -70), kind: 'chart', w: 4, h: 1.6, x: [0, 3], y: [-1.3, 1.3], draw: [SOUND], label: 'clip : 3 s' },
    enc: { at: px(120, -75), kind: 'server', color: 'blue', label: 'Encoder audio' },
    proj: { at: px(120, 140), kind: 'matrix', cw: 40, rows: [['w', 'w', 'w'], ['w', 'w', 'w']], label: 'Projector' },
    quest: { at: px(-120, 60), kind: 'token', text: 'Danger ou pas ?', color: 'yellow', label: 'la question' },
    llm: { at: px(-60, 250), kind: 'server', color: 'yellow', label: 'LLM' },
    ans: { at: px(120, 240), kind: 'token', text: 'Oui, danger', color: 'green', label: 'la réponse' },
    mW: { at: px(-120, 80), kind: 'matrix', cw: 50, rows: W0, label: 'W (projector)' },
    mF: { at: px(30, 95), kind: 'matrix', cw: 44, rows: [[2], [1], [0]], label: '× f (trame)' },
    mE: { at: px(150, 80), kind: 'matrix', cw: 56, rows: [[E0[0]], [E0[1]]], label: '= e (vers LLM)' },
    plane: { at: px(0, 250), kind: 'chart', w: 9, h: 5.4, x: [-3.5, 4.5], y: [-0.4, 4.4], draw: [], label: 'l\'espace des mots du LLM' },
    a1: { at: px(-150, 30), kind: 'token', text: 'a1', color: 'blue' }, a2: { at: px(-55, 30), kind: 'token', text: 'a2', color: 'blue', label: 'audio : 150 positions' },
    a3: { at: px(40, 30), kind: 'token', text: '…', color: 'blue' }, a4: { at: px(140, 30), kind: 'token', text: 'a150', color: 'blue' },
    q1: { at: px(-150, 110), kind: 'token', text: 'Danger', color: 'yellow' }, q2: { at: px(-55, 110), kind: 'token', text: 'ou', color: 'yellow', label: 'texte : 4 tokens' },
    q3: { at: px(40, 110), kind: 'token', text: 'pas', color: 'yellow' }, q4: { at: px(140, 110), kind: 'token', text: '?', color: 'yellow' },
    bench: { at: px(0, 200), kind: 'chart', w: 9, h: 5, x: [-0.6, 3.6], y: [0, 95], ticks: { y: [50] }, axes: { y: '% de bonnes réponses' }, draw: ['Gemini 2.5', 'GPT-4o', 'Qwen2.5'].map((label, i) => ({ text: [i + 1, -6], label })), label: 'MMAU-Pro, QCM à 4 choix' },
  },
  links: [['clipS', 'enc'], ['enc', 'proj', false, '1 280'], ['proj', 'llm', false, '4 096'], ['quest', 'llm'], ['llm', 'ans']],
  metrics: ['Audio', 'Ce que lit le LLM', 'Poids entraînés'],
  steps: [
    { name: 'Un clip, une question', text: 'Trois secondes de son : un chien aboie deux fois, quelqu\'un crie « stop ! », puis plus rien. La question : « Danger ou pas ? ». Un <i>ASR</i> (la reconnaissance de la parole) ne rend que le texte « stop » : ni le chien, ni le cri, ni le silence. Un <i>audio-language model</i> écoute tout le clip et répond en phrases libres.',
      show: ['clip', 'q1', 'q2', 'q3', 'q4'], chart: { clip: [...ZONES, SOUND] },
      metrics: { Audio: '3 s', 'Ce que lit le LLM': '–', 'Poids entraînés': '–' } },
    { name: 'Trois pièces, toujours les mêmes', text: 'Tous ces modèles ont le même squelette. Un <b>encoder audio</b> (souvent celui de Whisper) transforme le son en listes de nombres. Un <b>LLM</b> lit et écrit du texte. Entre les deux, un <b>projector</b> : une petite matrice de poids qui traduit les listes de l\'encoder (1 280 nombres chacune) dans le format que le LLM sait lire (4 096 nombres). La question, elle, entre dans le LLM comme d\'habitude.',
      show: ['clipS', 'enc', 'proj', 'quest', 'llm', 'ans'], cells: { proj: { '0,*': 'on', '1,*': 'on' } },
      metrics: { 'Ce que lit le LLM': 'audio + texte' } },
    { name: 'L\'encoder : 150 listes de nombres', text: 'L\'encoder découpe le clip en <b>trames</b>, 50 par seconde : 3 × 50 = <b>150 trames</b>. Pour chacune (t1 à t150) il sort une liste de <b>1 280 nombres</b> (<i>features</i>) qui décrit ce qu\'on y entend. Problème : le LLM, lui, représente chaque token par une liste de <b>4 096 nombres</b>. Des listes de 1 280 n\'entrent pas, et leurs nombres ne veulent rien dire pour lui.',
      show: ['clip', 'feat'], chart: { clip: [...ZONES, SOUND, ...FRAMES] }, cells: { feat: { '0,*': 'on', '1,*': 'on', '3,*': 'on' } },
      metrics: { Audio: '150 × 1 280' } },
    { name: 'Le projector : une multiplication', text: 'Version miniature, inventée : une trame de 3 nombres, f = (2, 1, 0), à amener en 2 nombres. Le projector est une matrice W de 2 lignes. Chaque ligne donne un nombre : on multiplie terme à terme et on additionne. Ligne 1 : −1 × 2 + 0 × 1 + 1 × 0 = <b>−2</b>. Ligne 2 : 1 × 2 + 0,5 × 1 + 0 × 0 = <b>2,5</b>. Résultat : e = (−2 ; 2,5). En vrai : 1 280 nombres en entrée, 4 096 en sortie, et deux couches de ce type.',
      show: ['mW', 'mF', 'mE'], cells: { mF: { '*,0': 'on' } },
      metrics: { Audio: 'f = (2, 1, 0)', 'Ce que lit le LLM': 'e = (−2 ; 2,5)' } },
    { name: 'Où tombe le son parmi les mots ?', text: 'Pour le LLM, chaque mot est une flèche (son <i>embedding</i>) : « chien », « stop », « piano », en jaune. Le vecteur e est une flèche du même espace, et le LLM le lit comme un mot de plus. Avec ce W tiré au hasard, l\'aboiement tombe en (−2 ; 2,5), juste à côté de « piano ». Le LLM « entend » un piano : la réponse sera fausse, alors que l\'encoder et le LLM sont excellents.',
      show: ['mW', 'mF', 'mE', 'plane'], at: TOP, cells: { mF: { '*,0': 'on' }, mE: { '*,0': 'hot' } }, chart: { plane: [...WORDS, { arrow: [[0, 0], E0], color: 'red', label: 'le son' }] }, badge: { mE: 'W au hasard' }, state: { mE: 'hot' },
      metrics: { 'Ce que lit le LLM': ['« piano » ?', 'bad'] } },
    { name: 'Stage 1 : on n\'entraîne que le projector', text: 'On gèle l\'encoder et le LLM, et on montre des paires (son, texte attendu) : seuls les poids de W bougent. Après entraînement, W donne e = (1 × 2 + 0,6 × 1 ; 0,5 × 2 + 0,6 × 1) = <b>(2,6 ; 1,6)</b> : l\'aboiement pointe vers « chien ». Le projector du dépôt pèse 22 millions de poids, contre 7 milliards pour le LLM : 0,3 %. Le <i>stage 2</i> affine ensuite le tout sur des questions-réponses audio.',
      show: ['mW', 'mF', 'mE', 'plane'], at: TOP, rows: { mW: W1, mE: [[E1[0]], [E1[1]]] }, cells: { mF: { '*,0': 'on' }, mE: { '*,0': 'ok' }, mW: { '0,*': 'ok', '1,*': 'ok' } }, chart: { plane: [...WORDS, { arrow: [[0, 0], E0], color: 'grey', dash: true }, { arrow: [[0, 0], E1], color: 'blue', label: 'le son' }] }, badge: { mE: 'W entraîné' }, state: { mE: 'ok' },
      metrics: { 'Ce que lit le LLM': ['« chien »', 'good'], 'Poids entraînés': '22 M sur 7 000 M' } },
    { name: 'La séquence : l\'audio puis le texte', text: 'Les 150 vecteurs projetés (a1 à a150) sont posés devant les tokens de la question, et le LLM lit le tout comme une seule suite : 150 + 4 = <b>154 positions</b>. Il écrit ensuite sa réponse token par token. Note la facture : 50 positions par seconde de son. Dix minutes d\'enregistrement, c\'est 600 × 50 = 30 000 positions avant le premier mot de ta question.',
      show: ['a1', 'a2', 'a3', 'a4', 'q1', 'q2', 'q3', 'q4', 'llm', 'ans'], flow: [['a2', 'q2', 'llm'], ['llm', 'ans']], state: { llm: 'on' },
      metrics: { Audio: '150 positions', 'Ce que lit le LLM': '150 + 4 = 154' } },
    { name: 'Le test qui fâche : comparer deux clips', text: 'MMAU-Pro pose 1 800 questions sur de la parole, des sons, de la musique. En gris, le score global : 52 à 60 %. En rouge, les questions où il faut comparer <b>deux clips</b> : 20 à 26,5 %. Or sur un QCM à 4 choix, répondre au hasard donne 1 / 4 = <b>25 %</b>. Sur ce type de question, les meilleurs modèles de 2026 ne font pas mieux qu\'un dé : regarde le score par catégorie, jamais la moyenne seule.',
      show: ['bench'], chart: { bench: [{ seg: [[-0.6, 25], [3.6, 25]], dash: true, color: 'ink' }, { text: [-0.55, 31], label: 'hasard : 25 %', anchor: 'start' }, ...pair(1, 60, 22, '≈ 60', '≈ 22'), ...pair(2, 52.5, 26.5, '52,5', '26,5'), ...pair(3, 52.2, 20, '52,2', '≈ 20'), { text: [0.6, 84], label: 'gris : toutes les questions', color: 'grey', anchor: 'start' }, { text: [0.6, 74], label: 'rouge : deux clips à comparer', color: 'red', anchor: 'start' }] },
      metrics: { Audio: ['2 clips : ≈ hasard', 'bad'], 'Ce que lit le LLM': '–', 'Poids entraînés': '–' } },
  ],
}
}
