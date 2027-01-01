// The scene of the lesson: a reward model fitted on one human comparison, then a policy trained against it, with and without the KL brake.
// From the repo's lesson: the three stages (SFT, reward model, PPO), the Bradley-Terry loss −ln σ(R⁺ − R⁻), the toy reward model of its code
// (one weight per word, a response's score is the sum, each word of the preferred response gains lr × (1 − p) and each word of the rejected one loses it),
// the frozen reference, total reward = R − β × KL(policy ‖ reference), reward hacking and length hacking, β between 0.01 and 0.05 on real models.
// Invented here: the pair « claire précise » / « vague courte », lr = 1 (the repo's code uses 0.1), the four candidate responses with the scores
// 1 / 0.8 / −0.9 / 1.6 the reward model gives them, the reference at 0.25 each, the careful policy 0.35 / 0.3 / 0 / 0.35.
// Computed here from them: σ(0) = 0.5, weights ±0.5, σ(2) = 0.88, weights ±0.62, loss 0.69 then 0.13; mean scores 0.625, 1.6 and 1.15;
// KL = ln 4 = 1.39 and 0.29; totals at β = 1: 0.21 and 0.86; the lines cross at β = 0.41 and β = 1.81.
// The picture: the human as a person, the two responses as tokens, the reward model's prediction as a point on the sigmoid, its weights as bars,
// the policy as bars, each policy's total reward as a line over β.
// Green = what the human prefers, red = what he rejects and the flaw of the reward model, grey = the frozen reference, blue = the policy held by the brake.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const sig = (x) => 1 / (1 + Math.exp(-x))
const WORDS = ['claire', 'précise', 'vague', 'courte']
const weights = (w) => WORDS.map((word, i) => [{ bar: [i + 1, i < 2 ? w : -w], color: i < 2 ? 'green' : 'red', label: fr(i < 2 ? `+${w}` : -w) }, { text: [i + 1, -0.95], label: word }]).flat()
const ANSWERS = ['claire', 'précise', 'vague', 'remplissage']
const NOTES = ['1', '0,8', '−0,9', '1,6']
const under = [...ANSWERS.map((a, i) => ({ text: [i + 1, -0.12], label: a })), ...NOTES.map((n, i) => ({ text: [i + 1, -0.26], label: `note ${n}`, color: i === 3 ? 'red' : 'grey' }))]
const REF = [0.25, 0.25, 0.25, 0.25]
const one = (p, color) => [...p.map((v, i) => ({ bar: [i + 1, v], color, label: fr(v) })), ...under]
const two = (p) => [...REF.flatMap((v, i) => [{ bar: [i + 0.82, v], width: 0.32, color: 'grey' }, { bar: [i + 1.18, p[i]], width: 0.32, color: 'blue', label: fr(p[i]) }]), ...under]
const total = (note, kl) => [[0, note], [2.5, note - 2.5 * kl]]
window.SCENE = {
  nodes: {
    juge: { at: px(0, 40), kind: 'person', size: 1.7, label: 'annotateur' },
    oui: { at: px(-95, 190), kind: 'token', color: 'green', text: 'claire précise' },
    non: { at: px(95, 190), kind: 'token', color: 'red', text: 'vague courte' },
    sigmo: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [-4, 4], y: [0, 1.1], ticks: { x: [-4, -2, 2, 4], y: [0.5, 1] }, axes: { x: 'écart R⁺ − R⁻', y: 'chance' },
      draw: [{ fn: sig, color: 'ink' }] },
    poids: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0.3, 4.7], y: [-1.1, 1.1], ticks: { y: [-1, 1] }, axes: { y: 'poids du mot' } },
    pol: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0.3, 4.7], y: [-0.34, 1.1], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' } },
    frein: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0, 2.5], y: [0, 1.8], ticks: { x: [0.41, 1, 1.81, 2.5], y: [0.625, 1.15, 1.6] }, axes: { x: 'β', y: 'reward total' } },
  },
  links: [['juge', 'oui'], ['juge', 'non']],
  metrics: ['Chance prédite', 'Note moyenne', 'Reward total'],
  legend: { 'préféré': '#2e7d32', 'rejeté, faille du juge': '#c4242a', 'référence gelée': '#9a9a9a', 'policy freinée': '#1d5fbf' },
  steps: [
    { name: 'Comparer, pas noter', text: 'Personne ne sait écrire la formule d\'une « bonne réponse ». Mais entre deux réponses à la même demande, un humain choisit vite. Exemple inventé : à « explique-moi ça », il préfère « claire précise » à « vague courte ». Le <i>RLHF</i> (<i>Reinforcement Learning from Human Feedback</i>, apprendre par renforcement avec des avis humains) part de milliers de paires comme celle-ci.',
      show: ['juge', 'oui', 'non'], badge: { oui: 'préférée', non: 'rejetée' },
      metrics: { 'Chance prédite': '–', 'Note moyenne': '–', 'Reward total': '–' } },
    { name: 'Un juge appris, qui ne sait rien', text: 'Le <i>reward model</i> (RM) est un modèle qui donne une note R à une réponse. Version jouet du dépôt : chaque mot a un poids, R est la somme des poids des mots. Pour une paire, il prédit la chance que la préférée gagne : σ(R⁺ − R⁻), où σ, la sigmoïde de la régression logistique, écrase tout nombre entre 0 et 1. Au départ tous les poids sont à 0 : écart 0, σ(0) = <b>0,5</b>. Pile ou face.',
      show: ['sigmo'], chart: { sigmo: [{ dot: [0, 0.5], color: 'red' }, { text: [0.35, 0.36], label: 'poids à 0 : 0,5', color: 'red', anchor: 'start' }] },
      metrics: { 'Chance prédite': ['0,5', 'bad'] } },
    { name: 'Une paire, une correction', text: 'La règle (dite de Bradley-Terry) : chaque mot de la réponse préférée gagne <i>learning rate</i> × (1 − chance prédite), chaque mot de la rejetée perd autant. Avec un learning rate de 1, choisi ici pour compter de tête : 1 × (1 − 0,5) = <b>0,5</b>. « claire » et « précise » montent à +0,5, « vague » et « courte » tombent à −0,5. Les notes deviennent R⁺ = 1 et R⁻ = −1.',
      show: ['poids'], chart: { poids: weights(0.5) }, badge: { poids: 'R⁺ = 1 · R⁻ = −1' },
      metrics: { 'Chance prédite': '0,5' } },
    { name: 'D\'accord avec l\'humain : il bouge moins', text: 'La même paire revient. L\'écart vaut 1 − (−1) = 2 et σ(2) = <b>0,88</b> : le RM donne maintenant raison à l\'humain. La correction rétrécit toute seule : 1 − 0,88 = 0,12, les poids passent à ±0,62. Ce qu\'on minimise est −ln(chance prédite), ln étant le logarithme naturel : 0,69 au départ, 0,13 ici. Après des centaines de paires, le RM sait noter une réponse qu\'aucun humain n\'a vue.',
      show: ['sigmo'], chart: { sigmo: [{ dot: [0, 0.5], color: 'grey', r: 4 }, { arrow: [[0.25, 0.56], [1.8, 0.85]], color: 'green' }, { dot: [2, 0.881], color: 'green' }, { text: [2.2, 0.7], label: 'écart 2 : 0,88', color: 'green', anchor: 'start' }] },
      metrics: { 'Chance prédite': ['0,88', 'good'] } },
    { name: 'Le modèle face à son juge', text: 'Les trois étages du RLHF : affiner le modèle sur des réponses écrites par des humains (<i>SFT</i>, <i>supervised fine-tuning</i>), apprendre le RM, puis lancer PPO, où le modèle est la policy et la note du RM son reward. On garde une copie gelée du modèle SFT : la <b>référence</b>. Jouet : quatre réponses possibles, 0,25 chacune. Le RM surnote « remplissage », une réponse longue et creuse : il a confondu longueur et qualité. Note moyenne : 0,625.',
      show: ['pol'], chart: { pol: one(REF, 'grey') }, badge: { pol: 'la référence (SFT)' },
      metrics: { 'Chance prédite': '–', 'Note moyenne': '0,625', 'Reward total': '–' } },
    { name: 'Sans frein : tout sur la faille', text: 'PPO ne cherche qu\'à faire monter la note. La meilleure façon : ne plus produire que « remplissage ». Note moyenne <b>1,6</b>, le maximum ; le RM est ravi, un humain ne le serait pas. C\'est le <i>reward hacking</i> : la policy exploite les défauts du juge. Le RM n\'a appris que sur des réponses proches de celles du modèle SFT ; plus la policy s\'en éloigne, moins ses notes valent.',
      show: ['pol'], chart: { pol: one([0, 0, 0, 1], 'red') }, badge: { pol: 'PPO seul' },
      metrics: { 'Note moyenne': ['1,6', 'bad'] } },
    { name: 'Le frein : rester près de la référence', text: 'RLHF retire du reward l\'écart à la référence : total = note − β × KL. KL additionne, pour chaque réponse, probabilité × ln(probabilité ÷ celle de la référence) ; il vaut 0 quand rien n\'a bougé. Tout sur « remplissage » : 1 × ln(1 ÷ 0,25) = 1,39. Avec β = 1 : 1,6 − 1,39 = <b>0,21</b>. Une policy prudente (0,35 / 0,3 / 0 / 0,35) : note 1,15, KL 0,29, total <b>0,86</b>. Elle gagne.',
      show: ['pol'], chart: { pol: two([0.35, 0.3, 0, 0.35]) }, badge: { pol: 'β = 1' },
      metrics: { 'Note moyenne': '1,15', 'Reward total': ['0,86 contre 0,21', 'good'] } },
    { name: 'β trop petit, β trop grand', text: 'Trois policies comparées, chacune sa droite : total = note − β × KL. Sous β = <b>0,41</b>, « tout sur la faille » reste devant : frein trop faible. Entre 0,41 et <b>1,81</b>, la prudente gagne. Au-delà, ne rien changer rapporte le plus : le modèle n\'apprend plus. β ne répare pas le juge, il borne la dérive. Ces seuils ne valent que pour ce jouet : sur de vrais modèles le dépôt donne β entre 0,01 et 0,05.',
      show: ['frein'], chart: { frein: [{ seg: total(1.6, 1.3863), color: 'red' }, { seg: total(1.15, 0.2902), color: 'blue' }, { seg: total(0.625, 0), color: 'grey' },
        { dot: [0.41, 1.031], color: 'ink', r: 4 }, { dot: [1.81, 0.625], color: 'ink', r: 4 },
        { text: [0.5, 1.45], label: 'tout sur la faille', color: 'red', anchor: 'start' }, { text: [1.15, 0.95], label: 'prudente', color: 'blue', anchor: 'start' }, { text: [0.08, 0.5], label: 'référence', color: 'grey', anchor: 'start' }] },
      metrics: { 'Note moyenne': '–', 'Reward total': '–' } },
  ],
}
}
