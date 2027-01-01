// The scene of the lesson: one round of RLHF on a language model, followed from the human comparison to the advantage PPO receives.
// Lesson 0184 (« RLHF : un juge appris et un frein ») already teaches the Bradley-Terry loss and the choice of β: this one shows the machinery around them.
// From the repo's lesson: three models out of the SFT one (frozen reference, policy, reward model); the reward model is the same transformer with a
//   scalar head read on the last token; its accuracy is the share of pairs it ranks like the human (50 % at random, about 72 % for InstructGPT against
//   about 73 % of agreement between annotators); 33 000 comparisons by 40 contractors at about 5 minutes each; the KL between the policy's and the
//   reference's next-token distributions, averaged over the positions (its code); total = reward − β × KL with β = 0.02; advantage = reward − baseline,
//   the baseline being the mean of recent rewards; the failure modes (verbosity, sycophancy, hedging, format gaming).
// Invented here: the pair « Paris. » against the padded answer (the second is the repo's, shortened), a hidden vector and a head of 3 numbers
//   (the repo's are 128 wide), the six pairs of scores, the next-token distributions, the four rewards of the batch, the two curves of response length.
// Computed here: 33 000 × 5 ÷ 60 = 2 750 h, ÷ 40 = 68.75 h each; score 0.5 × 0.4 − 1 × 0.2 + 2 × 0.6 = 1.2; accuracy 5 ÷ 6 = 83 %;
//   KL position 1 = 0.7 ln(0.7 ÷ 0.5) + 0.2 ln(0.2 ÷ 0.3) + 0.1 ln(0.1 ÷ 0.2) = 0.085, position 2 = 0.040, position 3 = 0, mean 0.042;
//   penalty 0.02 × 0.042 = 0.0008, total 1.199; at a KL of 10 the penalty is 0.2; baseline (1.2 + 0.2 + 1.1 − 0.1) ÷ 4 = 0.6, advantages +0.6, −0.4, +0.5, −0.7.
// The picture: each model as a server, the annotator as a person, the responses as tokens, the preferences as a database, the head as a matrix,
// the judge's accuracy as a table, the two next-token distributions as bars, the batch's rewards as bars around the baseline, the drift as two curves.
// Grey = the frozen reference, blue = the policy being trained, yellow = the reward model, green = better (preferred, above the baseline), red = worse.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const SEQ = ['Capitale', '?', 'Paris', '.']
const PAIRS = [[1.2, 0.4], [0.9, 0.1], [0.3, 0.7], [1.5, -0.2], [0.6, 0.5], [0.8, -0.4]]
const VOCAB = ['Paris', 'La', 'Lyon'], REF = [0.5, 0.3, 0.2], POL = [0.7, 0.2, 0.1]
const REWARDS = [1.2, 0.2, 1.1, -0.1], BASE = 0.6
const CHART = { at: px(0, 270), kind: 'chart', w: 8, h: 5 }
window.SCENE = {
  nodes: {
    sft: { at: px(0, 40), kind: 'server', label: 'modèle SFT' },
    ref: { at: px(-135, 230), kind: 'server', color: 'grey', label: 'référence gelée' },
    pol: { at: px(0, 230), kind: 'server', color: 'blue', label: 'policy' },
    rm: { at: px(135, 230), kind: 'server', color: 'yellow', label: 'reward model' },
    ann: { at: px(0, -20), kind: 'person', size: 1.5, label: 'annotateur' },
    a: { at: px(0, 95), kind: 'token', text: 'Paris.' },
    b: { at: px(0, 150), kind: 'token', text: 'Un pays d\'Europe… Paris.' },
    db: { at: px(0, 320), kind: 'database', color: 'yellow', label: 'préférences' },
    ...Object.fromEntries(SEQ.map((text, i) => [`s${i + 1}`, { at: px([-120, -35, 40, 115][i], 40), kind: 'token', text, color: i === 3 ? 'yellow' : 'white' }])),
    head: { at: px(0, 250), kind: 'matrix', cw: 72, size: 1.15, rows: [['vecteur h', '0,5', '−1', '2'], ['tête w', '0,4', '0,2', '0,6'], ['h × w', '0,2', '−0,2', '1,2']] },
    acc: { at: px(0, 270), kind: 'matrix', cw: 76, size: 1.1, rows: [['paire', 'préférée', 'rejetée', 'ordre'], ...PAIRS.map(([p, r], i) => [i + 1, fr(p), fr(r), p > r ? 'juste' : 'faux'])] },
    ask: { at: px(0, 50), kind: 'token', text: 'Capitale de la France ?' },
    resp: { at: px(0, 375), kind: 'token', text: 'Paris.' },
    kl: { ...CHART, x: [0.3, 3.7], y: [-0.16, 0.9], ticks: { y: [0.5] }, axes: { y: 'probabilité' } },
    adv: { ...CHART, x: [0.3, 4.7], y: [-0.75, 1.7], ticks: { y: [0.6, 1.2] }, axes: { y: 'reward' } },
    len: { ...CHART, x: [0, 52], y: [0, 190], ticks: { x: [10, 30, 50], y: [40, 160] }, axes: { x: 'milliers de tours', y: 'longueur (tokens)' } },
  },
  links: [['sft', 'ref'], ['sft', 'pol'], ['sft', 'rm'], ['b', 'db'], ['s4', 'head'], ['ask', 'pol'], ['pol', 'resp'], ['resp', 'rm'], ['resp', 'ref']],
  metrics: ['Note du juge', 'KL moyen', 'Avantage'],
  legend: { 'référence gelée': '#9a9a9a', 'policy': '#1d5fbf', 'reward model': '#b7791f', 'mieux': '#2e7d32', 'moins bien': '#c4242a' },
  steps: [
    { name: 'Trois modèles tirés d\'un seul', text: 'Le SFT (la leçon d\'avant) donne un modèle qui répond, mais qui traite tous ses exemples comme également bons. Le <i>RLHF</i> (<i>reinforcement learning from human feedback</i>) lui apprend ce qui est <b>mieux</b>. Il part du modèle SFT et en tire trois : une <b>référence</b> gelée, qui ne bougera plus ; une <b>policy</b>, la copie qu\'on entraîne ; un <b>reward model</b>, le juge, dont on change la sortie.',
      show: ['sft', 'ref', 'pol', 'rm'],
      metrics: { 'Note du juge': '–', 'KL moyen': '–', Avantage: '–' } },
    { name: 'Des comparaisons, et leur prix', text: 'Le juge apprend de choix humains : deux réponses au même prompt, un annotateur dit laquelle est meilleure. Ici les deux sont justes, mais « Paris. » (en vert, la préférée) est directe et l\'autre délaie. Pour InstructGPT, le dépôt compte 33 000 comparaisons à environ 5 minutes chacune : 33 000 × 5 ÷ 60 = <b>2 750 heures</b>, réparties sur 40 personnes, soit près de 69 heures chacune. C\'est la partie chère du RLHF.',
      show: ['ann', 'a', 'b', 'db'], state: { a: 'ok', b: 'hot' }, badge: { db: '33 000 paires' },
      metrics: { 'Note du juge': '–' } },
    { name: 'Le juge : une tête à un seul nombre', text: 'Le reward model est le même transformer, mais sa dernière couche ne sort plus une probabilité par token : elle sort <b>un nombre</b>. On lit le vecteur h du <b>dernier token</b> (avec le <i>causal mask</i>, lui seul a vu tout le prompt et toute la réponse), on le multiplie terme à terme par les poids w de la tête, et on additionne : 0,2 − 0,2 + 1,2 = <b>1,2</b>. Vecteurs inventés, de taille 3 ; ceux du dépôt en ont 128.',
      show: ['s1', 's2', 's3', 's4', 'head'], badge: { head: 'note = 1,2', s4: 'lu ici' },
      metrics: { 'Note du juge': '1,2' } },
    { name: 'Noter le juge lui-même', text: 'Avant de s\'en servir, on vérifie le juge sur des paires qu\'il n\'a pas vues : son <i>accuracy</i> est la part des paires où il note la préférée plus haut que la rejetée. Ici 5 sur 6, soit <b>83 %</b> ; au hasard il ferait 50 %. Le dépôt donne environ 72 % pour le juge d\'InstructGPT, et environ 73 % d\'accord entre annotateurs : un juge ne peut guère être plus cohérent que les humains qui l\'ont formé.',
      show: ['acc'], cells: { acc: { '3,*': 'hot' } }, badge: { acc: '5 justes sur 6' },
      metrics: { 'Note du juge': 'accuracy 83 %' } },
    { name: 'Un tour : générer, noter, comparer', text: 'La boucle de PPO, un tour. On tire un prompt, la policy écrit une réponse. Cette réponse part à deux endroits : chez le reward model, qui la note (<b>1,2</b>), et chez la référence gelée, qui dit ce qu\'elle aurait écrit à la place. Le juge n\'est plus entraîné à cet étage : seule la policy bouge.',
      show: ['ask', 'pol', 'resp', 'rm', 'ref'], badge: { rm: 'note 1,2', ref: 'qu\'aurais-je écrit ?' }, lit: ['resp>rm', 'resp>ref'],
      metrics: { 'Note du juge': '1,2' } },
    { name: 'Le KL, token par token', text: 'À chaque position de la réponse, policy et référence donnent chacune leurs probabilités pour le token suivant. Le <i>KL</i> mesure l\'écart : on additionne p × ln(p ÷ q), p pour la policy, q pour la référence. Position 1 : 0,7 × ln(1,4) + 0,2 × ln(0,67) + 0,1 × ln(0,5) = <b>0,085</b>. Les deux autres positions donnent 0,040 et 0 : moyenne <b>0,042</b>. Reward total = 1,2 − 0,02 × 0,042 = 1,199. La policy vient d\'être copiée, le frein ne coûte rien ; à un KL de 10 il coûterait 0,2.',
      show: ['kl'], chart: { kl: [...VOCAB.flatMap((word, i) => [{ bar: [i + 0.82, REF[i]], width: 0.32, color: 'grey', label: fr(REF[i]) }, { bar: [i + 1.18, POL[i]], width: 0.32, color: 'blue', label: fr(POL[i]) }, { text: [i + 1, -0.1], label: word }]), { text: [3.65, 0.78], label: 'position 1 : KL = 0,085', anchor: 'end' }] },
      metrics: { 'KL moyen': '0,042' } },
    { name: 'L\'avantage : mieux que d\'habitude ?', text: 'Un reward seul ne dit pas dans quel sens pousser. On le compare à une <i>baseline</i>, la moyenne des rewards récents. Quatre réponses du lot : 1,2, 0,2, 1,1 et −0,1, moyenne <b>0,6</b>. <b>Avantage = reward − baseline</b> : +0,6, −0,4, +0,5, −0,7. PPO rend plus probables les tokens des réponses au-dessus de la ligne et moins probables ceux d\'en dessous, avec son ratio clippé pour ne pas bouger trop d\'un coup.',
      show: ['adv'], chart: { adv: [...REWARDS.flatMap((r, i) => [{ bar: [i + 1, r], width: 0.6, color: r > BASE ? 'green' : 'red', label: fr(r) }, { text: [i + 1, -0.55], label: (r > BASE ? '+' : '') + fr((r - BASE).toFixed(1)), color: r > BASE ? 'green' : 'red' }]),
        { seg: [[0.3, BASE], [4.7, BASE]], dash: true, color: 'ink' }, { text: [4.7, 0.72], label: 'baseline 0,6', anchor: 'end' }] },
      metrics: { 'Note du juge': '1,2', Avantage: ['+0,6', 'good'] } },
    { name: 'Ce que le juge laisse passer', text: 'La policy optimise le juge, pas l\'avis des humains, et le juge a ses angles morts. Le dépôt en liste quatre : des réponses de plus en plus <b>longues</b> (les annotateurs aimaient le détail, le juge paie la longueur), l\'accord avec tout ce que dit l\'utilisateur, le refus de trancher, l\'excès de listes et de titres. Courbes inventées : la longueur moyenne quand le frein est trop faible, et quand il tient. Remèdes : un β plus fort, des exemples pièges pour le juge, plusieurs juges.',
      show: ['len'], chart: { len: [{ curve: [[0, 40], [10, 58], [20, 84], [30, 112], [40, 138], [50, 160]], color: 'red' }, { text: [49, 172], label: 'frein faible : 160', color: 'red', anchor: 'end' },
        { curve: [[0, 40], [10, 46], [20, 50], [30, 53], [40, 54], [50, 55]], color: 'blue' }, { text: [49, 28], label: 'frein qui tient : 55', color: 'blue', anchor: 'end' }] },
      metrics: { 'Note du juge': ['monte, mais…', 'bad'], 'KL moyen': '–', Avantage: '–' } },
  ],
}
}
