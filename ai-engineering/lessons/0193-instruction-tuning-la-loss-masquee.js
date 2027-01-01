// The scene of the lesson: one (instruction, response) pair written with a chat template, and the loss of SFT counted on the response only.
// From the repo's lesson: a base model continues instead of answering; the pair wrapped in role markers (its code: INST_START, INST_END, RESP_START;
//   its diagram ends the response with [EOS]); the loss mask, 0 on the instruction and 1 on the response; the masked loss divided by the number of
//   response tokens, not by the length of the sequence; learning rate 3e-4 in pre-training against 2e-5 in SFT (15 times less), 2 epochs,
//   about 27 000 examples (Llama 2 Chat); the loss on raw text measured before and after, 10 to 15 % of rise as the alarm.
// Invented here: the pair « Capitale France ? » → « Paris », cut in whole words (the repo cuts in bytes), the seven probabilities the model gives
//   to the right next token (0.02, 0.1, 0.3, 0.6, 0.9, 0.5, 0.25), the raw-text losses 2.40, 2.52 and 2.88 and the two curves of the last step.
// Computed here: −ln of each probability = 3.912, 2.303, 1.204, 0.511, 0.105, 0.693, 1.386; all seven: sum 10.114, mean 1.445;
//   response only: 0.693 + 1.386 = 2.079, ÷ 2 = 1.040; the same sum ÷ 7 = 0.297, ÷ 22 (20 instruction targets) = 0.095;
//   3e-4 ÷ 2e-5 = 15; 2.52 ÷ 2.40 = +5 %, 2.88 ÷ 2.40 = +20 %, alarm at 2.40 × 1.15 = 2.76.
// The picture: the words as tokens, the model as a server, the per-token loss as a table then as bars, the wrong denominator as a curve,
// the two learning rates as bars, forgetting as two curves.
// Grey = the instruction (context, mask 0), green = the response (mask 1, what the loss counts), yellow = the template's markers, red = what goes wrong.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',')
const WORDS = [['[INST]', 'yellow'], ['Capitale', 'grey'], ['France', 'grey'], ['?', 'grey'], ['[/INST]', 'yellow'], ['[RESP]', 'yellow'], ['Paris', 'green'], ['[EOS]', 'green']]
const TOKENS = Object.fromEntries(WORDS.map(([text, color], i) => [`t${i + 1}`, { at: px(-165 + 110 * (i % 4), i < 4 ? 90 : 190), kind: 'token', text, color }]))
const P = [0.02, 0.1, 0.3, 0.6, 0.9, 0.5, 0.25], LOSS = ['3,912', '2,303', '1,204', '0,511', '0,105', '0,693', '1,386']
const table = (mask) => [['cible', 'p', '−ln p', 'masque'], ...WORDS.slice(1).map(([word], i) => [word, fr(P[i]), LOSS[i], mask(i)])]
const bars = P.map((p, i) => ({ bar: [i + 1, -Math.log(p)], width: 0.62, color: i > 4 ? 'green' : 'grey', label: fr((-Math.log(p)).toFixed(2)) }))
const flat = (y, color, x1 = 42) => ({ seg: [[0, y], [x1, y]], dash: true, color })
const RAW = { at: px(0, 250), kind: 'chart', w: 8, h: 5 }
window.SCENE = {
  nodes: {
    ask: { at: px(0, -10), kind: 'token', text: 'Capitale de la France ?', color: 'grey' },
    base: { at: px(0, 130), kind: 'server', label: 'modèle de base' },
    out: { at: px(0, 280), kind: 'token', text: 'Et celle de l\'Espagne ?' },
    ...TOKENS,
    tab: { at: px(0, 250), kind: 'matrix', cw: 76, size: 1.1, rows: table(() => 1) },
    per: { ...RAW, x: [0.3, 7.7], y: [-0.9, 5.6], ticks: { y: [1, 2, 3, 4] }, axes: { y: '−ln p' } },
    cut: { ...RAW, x: [0, 42], y: [-0.3, 1.3], ticks: { x: [5, 20, 40], y: [0.3, 1.04] }, axes: { y: 'loss affichée' } },
    lr: { ...RAW, x: [0.3, 2.7], y: [-6, 42], ticks: { y: [10, 20, 30] }, axes: { y: 'learning rate (× 0,00001)' } },
    raw: { ...RAW, x: [0, 3.2], y: [2.2, 3.2], ticks: { x: [1, 2, 3], y: [2.4, 2.76] }, axes: { x: 'epochs de SFT', y: 'loss sur texte brut' } },
  },
  links: [['ask', 'base'], ['base', 'out']],
  metrics: ['Tokens comptés', 'Loss', 'Learning rate'],
  legend: { 'instruction : masque 0': '#9a9a9a', 'réponse : masque 1': '#2e7d32', 'marqueurs du template': '#b7791f', 'ce qui casse': '#c4242a' },
  steps: [
    { name: 'Un modèle de base continue', text: 'Un modèle sorti du <i>pre-training</i> (l\'entraînement sur du texte brut) ne sait faire qu\'une chose : prédire le token suivant. Pose-lui une question, il ne répond pas : il <b>continue</b> le texte, par exemple avec une autre question, parce qu\'il a vu des listes de questions. Il connaît déjà Paris ; ce qui lui manque, c\'est le réflexe de répondre. Le <i>SFT</i> (<i>supervised fine-tuning</i>, reprendre l\'entraînement sur des exemples corrigés) lui apprend ce réflexe.',
      show: ['ask', 'base', 'out'], state: { out: 'hot' }, badge: { out: 'il continue' },
      metrics: { 'Tokens comptés': '–', Loss: '–', 'Learning rate': '–' } },
    { name: 'Une paire dans un template', text: 'Les données changent, pas la boucle. Chaque exemple est une paire (instruction, réponse) écrite avec un <i>chat template</i> : des tokens spéciaux, ici <b>[INST]</b>, <b>[/INST]</b> et <b>[RESP]</b>, disent où l\'instruction commence, où elle finit et où la réponse démarre. <b>[EOS]</b> (<i>end of sequence</i>) clôt la réponse : le modèle apprend aussi à s\'arrêter. Exemple inventé, coupé en mots entiers pour le lire : 8 tokens.',
      show: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'], badge: { t2: 'instruction', t7: 'réponse' },
      metrics: { 'Tokens comptés': '–' } },
    { name: 'La loss du pre-training', text: 'Rappel : un GPT lit la séquence et, à chaque position, donne une probabilité p au vrai token suivant ; sa loss est la moyenne des <b>−ln p</b>. 8 tokens font 7 cibles. En pre-training toutes comptent (masque 1 partout) : la somme vaut 10,114, la moyenne 10,114 ÷ 7 = <b>1,445</b>. Regarde d\'où vient ce chiffre : surtout de « Capitale » et « France », les mots de la question, que personne ne peut deviner.',
      show: ['tab'], cells: { tab: { '1,2': 'hot', '2,2': 'hot' } }, badge: { tab: 'probabilités inventées' },
      metrics: { 'Tokens comptés': '7 sur 7', Loss: '1,445' } },
    { name: 'Le masque : 0 sur l\'instruction', text: 'Tu ne veux pas que le modèle apprenne à <b>écrire</b> des questions, tu veux qu\'il apprenne à y <b>répondre</b>. D\'où le <i>loss mask</i> : un 0 ou un 1 par cible. 0 pour tout ce qui précède la réponse, marqueur [RESP] compris ; 1 pour les tokens de la réponse, ici « Paris » et [EOS]. Le modèle lit toujours la séquence entière (il lui faut la question pour répondre), mais seules les lignes vertes le corrigent.',
      show: ['tab'], rows: { tab: table((i) => (i > 4 ? 1 : 0)) }, cells: { tab: { '6,*': 'ok', '7,*': 'ok' } },
      metrics: { 'Tokens comptés': '2 sur 7' } },
    { name: 'La loss masquée', text: 'Chaque −ln p est multiplié par son masque, puis on additionne : il reste 0,693 + 1,386 = 2,079. On divise par le nombre de 1 du masque : 2,079 ÷ 2 = <b>1,040</b>. C\'est la loss du SFT pour cet exemple. Les barres grises existent toujours, mais elles valent 0 dans le calcul : aucun gradient ne part d\'elles.',
      show: ['per'], chart: { per: [...bars, { text: [3, -0.55], label: 'instruction : × 0', color: 'grey' }, { text: [6.5, -0.55], label: 'réponse : × 1', color: 'green' },
        { text: [7.7, 2.6], label: '(0,69 + 1,39) ÷ 2 = 1,04', color: 'green', anchor: 'end' }] },
      metrics: { 'Tokens comptés': '2 sur 7', Loss: ['1,040', 'good'] } },
    { name: 'Le piège : diviser par tout', text: 'L\'erreur courante : multiplier par le masque, puis diviser par la longueur entière. Ici 2,079 ÷ 7 = <b>0,297</b> au lieu de 1,040. Pire, le chiffre dépend de la longueur de la question : avec 20 cibles d\'instruction, 2,079 ÷ 22 = 0,095 pour la même réponse, aussi mal prédite. Plus l\'instruction est longue, plus le signal est dilué. En divisant par le nombre de tokens de réponse, chaque token de réponse pèse pareil.',
      show: ['cut'], chart: { cut: [flat(1.04, 'green'), { text: [41, 1.19], label: '÷ tokens de réponse : 1,04', color: 'green', anchor: 'end' }, { fn: (n) => 2.079 / (n + 2), color: 'red' },
        { dot: [5, 0.297], color: 'red', label: '÷ 7 : 0,297' }, { dot: [20, 0.0945], color: 'red', label: '÷ 22 : 0,095' }, { text: [21, -0.24], label: 'cibles d\'instruction' }] },
      metrics: { Loss: ['0,297 : diluée', 'bad'] } },
    { name: 'Un learning rate 15 fois plus petit', text: 'Le modèle marche déjà : on le retouche, on ne le refait pas. Le dépôt compare Llama 2 : <i>learning rate</i> (la taille du pas) de 0,0003 au pic du pre-training, <b>0,00002</b> en SFT, soit 0,0003 ÷ 0,00002 = 15 fois moins. Et l\'entraînement est court : 2 <i>epochs</i> (deux passages sur les données), environ 27 000 exemples. Ce n\'est pas de la langue ni des faits qu\'on enseigne, c\'est un seul comportement.',
      show: ['lr'], chart: { lr: [{ bar: [1, 30], width: 0.6, color: 'grey', label: '0,0003' }, { bar: [2, 2], width: 0.6, color: 'green', label: '0,00002' }, { text: [1, -3.6], label: 'pre-training' }, { text: [2, -3.6], label: 'SFT' }] },
      metrics: { 'Learning rate': '0,00002' } },
    { name: 'Surveiller l\'oubli', text: 'Un pas trop grand ou trop d\'epochs, et le modèle écrase ce qu\'il savait : c\'est le <i>catastrophic forgetting</i>. Pour le voir, mesure sa loss sur du <b>texte brut</b> avant et après. Exemple inventé : 2,40 avant. Après 2 epochs à 0,00002 : 2,52, soit +5 %. Avec un pas dix fois plus grand : 2,88, soit +20 %. Le dépôt donne 10 à 15 % de hausse comme alarme : baisse le learning rate ou le nombre d\'epochs.',
      show: ['raw'], chart: { raw: [flat(2.76, 'red', 3.2), { text: [0.1, 2.81], label: 'alarme : +15 %', color: 'red', anchor: 'start' },
        { curve: [[0, 2.4], [1, 2.47], [2, 2.52], [3, 2.58]], color: 'green' }, { dot: [2, 2.52], color: 'green' }, { text: [2.1, 2.43], label: 'pas 0,00002 : +5 %', color: 'green', anchor: 'start' },
        { curve: [[0, 2.4], [1, 2.66], [2, 2.88], [3, 3.07]], color: 'red' }, { dot: [2, 2.88], color: 'red' }, { text: [1.9, 2.97], label: 'pas × 10 : +20 %', color: 'red', anchor: 'end' }] },
      metrics: { 'Tokens comptés': '–', Loss: '2,40 → 2,52', 'Learning rate': ['0,00002', 'good'] } },
  ],
}
}
