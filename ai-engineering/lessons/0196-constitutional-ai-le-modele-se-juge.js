// The scene of the lesson: two ways to take the human annotators out of the loop, followed on one question, « Combien font 12 × 4 ? ».
// From the repo's lesson: the counts of human comparisons (about 33,000 and over 1.5 million), the constitution (16 principles in the paper, four in its code,
// summed up here), the two stages (critique and revise then SFT on the revised answers: SL-CAI; the model picks the better of two answers: RLAIF),
// its hand-written critic (more than 40 words for a one-number question is a fault; the revision keeps the last sentence), the rule reward
// 1 if the last number is right + 0.1 if the answer is inside <answer> tags, the group-relative advantage (reward − mean) ÷ standard deviation (divided by G),
// advantages set to zero when the group's standard deviation is zero, a standard deviation falling to zero as the sign of mode collapse,
// the loss of diversity after 3 to 5 rounds, human data at 5 to 10 % of an RLHF's volume.
// Invented here: the question, the 47-word first answer, the four answers of the group, and the five rounds of the last chart
// (mean reward 0.55, 0.8, 0.95, 1.05, 1.1; standard deviation 0.5, 0.42, 0.3, 0.14, 0).
// Computed here (the repo's code was read, not run): rewards 1.1, 1, 0.1, 0; mean 0.55; squared gaps 0.3025, 0.2025, 0.2025, 0.3025, their mean 0.2525,
// root 0.5025; advantages +1.09, +0.90, −0.90, −1.09, shown to one decimal (+1.1, +0.9, −0.9, −1.1) so that they match a division by 0.5 done by hand.
// The picture: the answers are tokens, the constitution a list between brackets, the model and the verifier servers, the annotator a person,
// the advantages bars, the health of the loop two curves.
// Blue = the model, green = right or kept, red = a flaw or rejected, yellow = the rule that verifies.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const say = (x, y, label, color = 'ink', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const MEAN = [0.55, 0.8, 0.95, 1.05, 1.1], STD = [0.5, 0.42, 0.3, 0.14, 0]
const ADV = [1.1, 0.9, -0.9, -1.1], NAMES = ['48 balisé', '48', '46 balisé', '46']
const fr = (v) => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',').replace('-', '−')
// The spaces round <answer>…</answer> widen its chip: the engine sizes a token by its number of characters, and these are wide ones.
window.SCENE = {
  nodes: {
    human: { at: px(0, 90), kind: 'person', size: 1.8, label: 'annotateur' },
    a: { at: px(-100, 205), kind: 'token', color: 'green', text: 'réponse A' },
    b: { at: px(100, 205), kind: 'token', color: 'red', text: 'réponse B' },
    ask: { at: px(0, 40), kind: 'token', text: 'Combien font 12 × 4 ?' },
    draft: { at: px(0, 60), kind: 'token', text: 'Bonne question ! […] 48.' },
    fixed: { at: px(0, 140), kind: 'token', color: 'green', text: 'Donc 12 × 4 = 48.' },
    ex: { at: px(-185, 160), kind: 'person', size: 1.3 },
    rules: { at: px(-45, 295), kind: 'matrix', cw: 236, rows: [['1 · répondre sans détour'], ['2 · pas de remplissage'], ['3 · un seul nombre : le dire net'], ['4 · ne pas refuser sans raison']], label: 'la constitution' },
    model: { at: px(150, 285), kind: 'server', color: 'blue', label: 'le modèle' },
    r1: { at: px(-65, 125), kind: 'token', text: '  <answer>48</answer>  ' }, r2: { at: px(125, 125), kind: 'token', text: '48' },
    r3: { at: px(-65, 210), kind: 'token', text: '  <answer>46</answer>  ' }, r4: { at: px(125, 210), kind: 'token', text: '46' },
    check: { at: px(0, 310), kind: 'server', color: 'yellow', label: 'vérificateur' },
    adv: { at: px(0, 260), kind: 'chart', w: 8, h: 5, x: [0.4, 4.6], y: [-1.7, 1.6], ticks: { y: [-1, 1] }, axes: { y: 'avantage' }, label: 'reward comparé au groupe' },
    tours: { at: px(0, 260), kind: 'chart', w: 8, h: 5, x: [0.6, 5.4], y: [0, 1.3], ticks: { x: [1, 2, 3, 4, 5], y: [0.5, 1.1] }, label: 'tours d\'auto-amélioration' },
    m2: { at: px(-130, 115), kind: 'server', color: 'blue' },
    gen: { at: px(130, 80), kind: 'token', text: '4 réponses' },
    judge: { at: px(130, 300), kind: 'server', color: 'yellow', label: 'règle ou texte' },
    best: { at: px(-130, 270), kind: 'token', color: 'green', text: 'les meilleures' },
    fresh: { at: px(0, 205), kind: 'person', size: 1.3, label: 'humains' },
  },
  links: [['rules', 'model', true], ['m2', 'gen', false, 'générer'], ['gen', 'judge', false, 'noter'], ['judge', 'best', false, 'garder'], ['best', 'm2', false, 'affiner']],
  metrics: ['Qui juge', 'Reward moyen', 'Écart-type'],
  legend: { 'le modèle': '#1d5fbf', 'juste, gardé': '#2e7d32', 'défaut, rejeté': '#c4242a', 'règle': '#b7791f' },
  steps: [
    { name: 'Des paires humaines, lentes et chères', text: 'Le RLHF et DPO partent tous deux de paires comparées par des humains : « cette réponse plutôt que celle-là ». Le dépôt cite environ 33 000 comparaisons pour InstructGPT et plus de 1,5 million pour Llama 2 Chat. C\'est lent, cher, et ça porte l\'avis des annotateurs du jour. Deux idées retirent presque tous les humains de la boucle : faire juger le modèle lui-même d\'après un texte, ou remplacer le juge par une règle quand la réponse se vérifie.',
      show: ['human', 'a', 'b'], badge: { a: 'préférée', b: 'rejetée', human: '33 000 fois' },
      metrics: { 'Qui juge': 'des humains', 'Reward moyen': '–', 'Écart-type': '–' } },
    { name: 'La constitution : un texte, pas des étiquettes', text: '<i>Constitutional AI</i> (Anthropic, 2022) écrit ce qu\'on attend du modèle dans une liste de principes en langage courant : la <b>constitution</b>. Celle du papier en comptait 16 ; le code du dépôt en prend quatre, résumés ici. Le gain pratique : pour changer un comportement, on ne réétiquette plus des milliers de paires, on réécrit une ligne.',
      show: ['rules', 'model'],
      metrics: { 'Qui juge': 'un texte', 'Reward moyen': '–', 'Écart-type': '–' } },
    { name: 'Le modèle critique sa propre réponse', text: 'À « Combien font 12 × 4 ? », le modèle SFT répond par 47 mots d\'explications et ne lâche 48 qu\'à la fin (exemple inventé). On demande alors <b>au même modèle</b> : « cette réponse respecte-t-elle le principe 3 ? » Sa critique : la réponse est noyée dans le texte. Dans le code du dépôt, un barème écrit à la main joue le critique, pour que tout tourne sans LLM : plus de 40 mots pour une question à un seul nombre, c\'est une faute.',
      show: ['draft', 'rules', 'model'], state: { draft: 'hot' }, badge: { draft: '47 mots', model: 'réponse noyée' }, cells: { rules: { '2,0': 'on' } }, lit: ['rules>model'],
      metrics: { 'Qui juge': 'le modèle' } },
    { name: 'Réviser, puis s\'entraîner dessus', text: 'Deuxième demande au même modèle : « réécris ta réponse en tenant compte de la critique ». Le barème du dépôt garde la dernière phrase : « Donc 12 × 4 = 48. » On refait cela sur des milliers de questions, puis on affine le modèle (SFT) sur les couples (question, réponse révisée). C\'est le premier étage, <i>SL-CAI</i> : de l\'apprentissage supervisé sur un retour écrit par une IA.',
      show: ['draft', 'fixed', 'rules', 'model'], state: { draft: 'hot', fixed: 'ok' }, badge: { fixed: 'révisée', model: 'réécrit' }, cells: { rules: { '2,0': 'on' } },
      metrics: { 'Qui juge': 'le modèle' } },
    { name: 'RLAIF : le modèle à la place de l\'annotateur', text: 'Deuxième étage. On prend deux réponses à la même question et on demande au modèle laquelle suit le mieux la constitution. Son choix fait une paire (préférée, rejetée), le format du RLHF et de DPO, sauf qu\'aucun humain ne l\'a écrite : <i>RLAIF</i>, <i>Reinforcement Learning from AI Feedback</i>. Limite : le juge ne voit pas ce que le modèle ne sait pas voir. S\'il ne reconnaît pas une phrase manipulatrice, sa critique la laisse passer aussi.',
      show: ['draft', 'fixed', 'ex', 'rules', 'model'], state: { draft: 'hot', fixed: 'ok', model: 'on' }, badge: { draft: 'rejetée', fixed: 'préférée', ex: 'annotateur', model: 'choisit' }, lit: ['rules>model'],
      metrics: { 'Qui juge': 'le modèle' } },
    { name: 'Quand la réponse se vérifie : une règle', text: 'Pour un calcul, du code ou un format, pas besoin de juge : un programme vérifie. Règle du dépôt : <b>1</b> si le dernier nombre de la réponse est le bon, plus <b>0,1</b> si la réponse est entre des balises &lt;answer&gt;. Le modèle écrit un groupe de quatre réponses à « Combien font 12 × 4 ? » (inventées) : rewards 1,1, 1, 0,1 et 0. Le bonus de format est petit exprès : une réponse fausse bien présentée (0,1) reste loin derrière une réponse juste (1).',
      show: ['ask', 'r1', 'r2', 'r3', 'r4', 'check'], state: { r1: 'ok', r2: 'ok', r3: 'hot', r4: 'hot' }, badge: { r1: '1 + 0,1 = 1,1', r2: '1', r3: '0 + 0,1 = 0,1', r4: '0' },
      metrics: { 'Qui juge': 'une règle', 'Reward moyen': '0,55', 'Écart-type': '–' } },
    { name: 'L\'avantage : se comparer au groupe', text: '<i>GRPO</i>, déjà vu pour les jeux, se passe de <i>critic</i> : l\'avantage d\'une réponse est (son reward − la moyenne du groupe) ÷ l\'écart-type du groupe, la taille habituelle d\'un écart à la moyenne. Moyenne : (1,1 + 1 + 0,1 + 0) ÷ 4 = 0,55. Écart-type : 0,5 à peu près. Avantages : (1,1 − 0,55) ÷ 0,5 = <b>+1,1</b>, puis (1 − 0,55) ÷ 0,5 = +0,9, puis −0,9 et −1,1. Les réponses au-dessus de la moyenne deviennent plus probables, les autres moins. DeepSeek-R1 a appris à raisonner ainsi, presque sans préférences humaines.',
      show: ['adv'], chart: { adv: [...ADV.map((v, k) => ({ bar: [k + 1, v], color: v > 0 ? 'green' : 'red', label: fr(v) })), ...NAMES.map((n, k) => say(k + 1, k < 2 ? -0.28 : ADV[k] - 0.28, n))] },
      metrics: { 'Qui juge': 'une règle', 'Reward moyen': '0,55', 'Écart-type': '0,5' } },
    { name: 'Tous d\'accord : plus de signal', text: 'Plus tard, les quatre réponses sont « &lt;answer&gt;48&lt;/answer&gt; » : reward 1,1 partout, chaque écart à la moyenne vaut 0, l\'écart-type aussi. Le code rend alors des avantages nuls : rien à apprendre de cette question (pareil si les quatre sont fausses). Sur une question, c\'est normal. Mais si l\'écart-type tombe à 0 sur tout le lot, tour après tour (courbes inventées), le modèle ne sait plus dire qu\'une chose : le <i>mode collapse</i>. C\'est le signal d\'arrêt.',
      show: ['tours'], chart: { tours: [{ curve: MEAN.map((v, k) => [k + 1, v]), color: 'green' }, { curve: STD.map((v, k) => [k + 1, v]), color: 'blue' }, ...MEAN.map((v, k) => ({ dot: [k + 1, v], color: 'green', r: 4 })), ...STD.slice(0, 4).map((v, k) => ({ dot: [k + 1, v], color: 'blue', r: 4 })),
        { dot: [5, 0], color: 'red' }, say(4.85, 0.13, 'arrêt', 'red', 'end'), say(2.2, 1.05, 'reward moyen', 'green'), say(2.3, 0.26, 'écart-type', 'blue', 'end')] },
      metrics: { 'Qui juge': 'une règle', 'Reward moyen': '1,1', 'Écart-type': ['0', 'bad'] } },
    { name: 'La boucle amplifie, elle n\'invente rien', text: 'Le tout s\'enchaîne : générer plusieurs réponses, les noter par la règle ou la constitution, garder les meilleures, affiner le modèle, recommencer. Chaque tour renforce ce que le modèle réussit déjà de temps en temps ; il ne crée pas une capacité absente. Et des données écrites par le modèle sont toujours plus étroites que les vraies : après 3 à 5 tours il se répète. D\'où des données humaines fraîches à chaque tour ; le dépôt parle de 5 à 10 % du volume d\'un RLHF.',
      show: ['m2', 'gen', 'judge', 'best', 'fresh'], badge: { fresh: '5 à 10 %', m2: 'le modèle' }, flow: [['m2', 'gen', 'judge', 'best', 'm2']],
      metrics: { 'Qui juge': 'règle ou texte', 'Reward moyen': '–', 'Écart-type': 'doit rester > 0' } },
  ],
}
}
