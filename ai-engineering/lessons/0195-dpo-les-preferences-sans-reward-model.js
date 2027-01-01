// The scene of the lesson: the DPO loss worked on one preference pair, from the copy of the SFT model to a trained policy.
// From the repo's lesson: DPO keeps the preference pairs of RLHF and drops the reward model and PPO; the frozen reference; the loss
// −ln σ(β × (ratio of the preferred − ratio of the rejected)), ratio = ln(policy ÷ reference); a response's log-probability is the sum over its tokens;
// the implicit reward β × ratio; four forward passes per pair; a large β keeps the policy near the reference; β typically 0.1 to 0.5.
// Invented here: the prompt « Capitale de la France ? », the pair « Paris . » / « Euh Paris », the token probabilities 0.2 × 0.5 and 0.5 × 0.4,
// the trained policy at 0.4 and 0.05, β = 0.5.
// Computed here from them: ln 0.1 = −2.30, ln 0.2 = −1.61; ratios ln 4 = +1.39 and ln 0.25 = −1.39, gap 2.77; σ(0) = 0.5, loss 0.693;
// σ(0.5 × 2.77) = σ(ln 4) = 0.8, loss 0.223; implicit rewards ±0.69; the gap that gives σ = 0.8 is 1.39 ÷ β: 13.9, 2.77 and 1.39 for β = 0.1, 0.5 and 1.
// The picture: the responses are tokens, the models servers, a response's probability a table then bars, the loss a curve with the pair as a point on it,
// the implicit reward bars, β three curves of the loss over the gap.
// Green = the preferred response, red = the rejected one (and what DPO removes), grey = the frozen reference, blue = the policy being trained.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const sig = (x) => 1 / (1 + Math.exp(-x))
const loss = (u) => -Math.log(sig(u))
const say = (x, y, label, color = 'ink', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const REF = [0.1, 0.2]
const under = [say(1, -0.05, 'Paris .', 'green'), say(2, -0.05, 'Euh Paris', 'red')]
const bars = (p) => [...REF.flatMap((v, i) => [{ bar: [i + 0.8, v], width: 0.34, color: 'grey', label: fr(v) }, { bar: [i + 1.2, p[i]], width: 0.34, color: 'blue', label: fr(p[i]) }]), ...under]
const word = (text, x, color) => ({ at: px(x, 70), kind: 'token', text, color })
const over = (beta, color = 'ink') => ({ fn: (gap) => loss(beta * gap), color })
window.SCENE = {
  nodes: {
    oui: { at: px(-85, 60), kind: 'token', color: 'green', text: 'Paris .' },
    non: { at: px(85, 60), kind: 'token', color: 'red', text: 'Euh Paris' },
    sft: { at: px(-125, 235), kind: 'server', color: 'grey', label: 'modèle SFT' },
    rm: { at: px(0, 235), kind: 'server', label: 'reward model' },
    ppo: { at: px(125, 235), kind: 'server', color: 'blue', label: 'policy' },
    w1: word('Paris', -135, 'green'), w2: word('.', -70, 'green'), l1: word('Euh', 45, 'red'), l2: word('Paris', 115, 'red'),
    table: { at: px(0, 215), kind: 'matrix', cw: 74, rows: [['réponse', 'token 1', 'token 2', 'produit', 'ln'], ['Paris .', '0,2', '0,5', '0,1', '−2,30'], ['Euh Paris', '0,5', '0,4', '0,2', '−1,61']], label: 'selon le modèle SFT' },
    pol: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0.3, 2.7], y: [-0.1, 0.5], ticks: { y: [0.2, 0.4] }, axes: { y: 'probabilité' } },
    courbe: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [-2, 4], y: [0, 2.3], ticks: { x: [-2, 1.39, 4], y: [0.22, 2] }, axes: { x: 'β × écart', y: 'loss' },
      draw: [{ fn: loss, color: 'ink' }] },
    rew: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0.3, 2.7], y: [-1, 1], ticks: { y: [-0.69, 0.69] }, axes: { y: 'β × ratio' } },
    laisse: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0, 16], y: [0, 0.8], ticks: { x: [2.77, 13.9], y: [0.22, 0.69] }, axes: { x: 'écart', y: 'loss' },
      draw: [over(0.1), over(0.5, 'blue'), over(1)] },
  },
  metrics: ['β × écart', 'σ', 'Loss'],
  legend: { 'préférée': '#2e7d32', 'rejetée, supprimé': '#c4242a', 'référence gelée': '#9a9a9a', 'policy entraînée': '#1d5fbf' },
  steps: [
    { name: 'Garder les paires, enlever le juge', text: 'Le <i>RLHF</i> apprend d\'abord un <i>reward model</i>, un juge qui note les réponses, puis pousse le modèle vers les bonnes notes avec PPO : trois modèles à entraîner, et PPO diverge pour un réglage de travers. <i>DPO</i> (<i>Direct Preference Optimization</i>, optimiser directement sur les préférences) garde les mêmes paires, une réponse préférée et une rejetée par un humain, et supprime le juge et PPO. Exemple inventé : à « Capitale de la France ? », l\'annotateur préfère « Paris . » à « Euh Paris ».',
      show: ['oui', 'non', 'sft', 'rm', 'ppo'], state: { rm: 'hot' }, badge: { oui: 'préférée', non: 'rejetée', rm: 'supprimé' },
      metrics: { 'β × écart': '–', 'σ': '–', Loss: '–' } },
    { name: 'La probabilité d\'une réponse', text: 'Un modèle de langage donne une probabilité à chaque token, sachant ce qui précède. La probabilité d\'une réponse entière est le produit : « Paris » 0,2 × « . » 0,5 = <b>0,1</b> ; « Euh » 0,5 × « Paris » 0,4 = <b>0,2</b>. En pratique on additionne les logarithmes (ln, le logarithme naturel) : ln 0,2 + ln 0,5 = −1,61 − 0,69 = −2,30 = ln 0,1. Le modèle SFT, lui, penche pour la mauvaise réponse : il la trouve deux fois plus probable.',
      show: ['w1', 'w2', 'l1', 'l2', 'table'], badge: { w1: '0,2', w2: '0,5', l1: '0,5', l2: '0,4' }, cells: { table: { '1,3': 'ok', '2,3': 'hot' } },
      metrics: { 'β × écart': '–', 'σ': '–', Loss: '–' } },
    { name: 'Deux copies : la référence et la policy', text: 'On copie le modèle SFT deux fois. La <b>référence</b> est gelée : ses poids ne bougeront plus. La <b>policy</b> est celle qu\'on entraîne. Pour chaque réponse on suit un <b>ratio</b> : ln(probabilité selon la policy ÷ probabilité selon la référence). Positif : la policy y croit plus que la référence. Au départ les deux copies sont identiques : ln(1) = 0 pour les deux réponses.',
      show: ['pol'], chart: { pol: bars(REF) }, badge: { pol: 'ratios : 0 et 0' },
      metrics: { 'β × écart': '0', 'σ': '–', Loss: '–' } },
    { name: 'La loss : un écart dans une sigmoid', text: 'DPO calcule l\'<b>écart</b> = ratio de la préférée − ratio de la rejetée, le multiplie par un réglage β (ici 0,5), et le passe dans la sigmoid σ, qui écrase tout nombre entre 0 et 1. La loss est <b>−ln σ(β × écart)</b> : la forme de la loss du reward model, où les deux notes sont remplacées par les deux ratios. Au départ : écart 0, σ(0) = 0,5, loss = −ln 0,5 = <b>0,693</b>. Pile ou face.',
      show: ['courbe'], chart: { courbe: [{ dot: [0, 0.693], color: 'red' }, say(0.25, 0.95, 'départ : 0,693', 'red', 'start')] },
      metrics: { 'β × écart': '0', 'σ': ['0,5', 'bad'], Loss: '0,693' } },
    { name: 'L\'entraînement écarte les deux réponses', text: 'La descente de gradient sur cette loss fait deux choses à la fois : la préférée monte, la rejetée descend. Après quelques pas (chiffres inventés) la policy donne 0,4 à « Paris . » et 0,05 à « Euh Paris ». Ratios : ln(0,4 ÷ 0,1) = ln 4 = <b>+1,39</b> et ln(0,05 ÷ 0,2) = ln 0,25 = <b>−1,39</b>. Écart : 1,39 − (−1,39) = <b>2,77</b>.',
      show: ['pol'], chart: { pol: bars([0.4, 0.05]) }, badge: { pol: 'ratios : +1,39 et −1,39' },
      metrics: { 'β × écart': '0,5 × 2,77', 'σ': '–', Loss: '–' } },
    { name: 'La loss descend, la poussée aussi', text: 'β × écart = 0,5 × 2,77 = 1,39 ; σ(1,39) = <b>0,8</b> ; loss = −ln 0,8 = <b>0,223</b>, contre 0,693 au départ. La force de la correction est proportionnelle à 1 − σ : 0,5 au départ, 0,2 maintenant. Une paire déjà bien classée pèse de moins en moins. Tout cela est de l\'apprentissage supervisé ordinaire : quatre passages dans un modèle par paire (deux modèles × deux réponses), aucune réponse à générer, aucun reward à estimer.',
      show: ['courbe'], chart: { courbe: [{ dot: [0, 0.693], color: 'grey', r: 4 }, { arrow: [[0.2, 0.62], [1.2, 0.3]], color: 'green' }, { dot: [1.386, 0.223], color: 'green' }, say(1.6, 0.45, 'après : 0,223', 'green', 'start')] },
      metrics: { 'β × écart': '1,39', 'σ': ['0,8', 'good'], Loss: '0,223' } },
    { name: 'Le reward caché dans le modèle', text: 'Où est passé le juge ? Le RLHF cherchait la policy au meilleur reward sans trop s\'écarter de la référence. Le papier de DPO montre que pour cette policy-là, le reward d\'une réponse vaut <b>β × son ratio</b>, plus une constante qui ne dépend que de la question. Dans une paire la question est la même : la constante s\'annule dans la soustraction. Ici : 0,5 × 1,39 = <b>+0,69</b> pour la préférée, <b>−0,69</b> pour la rejetée. Le modèle porte son propre reward model.',
      show: ['rew'], chart: { rew: [{ bar: [1, 0.69], color: 'green', label: '+0,69' }, { bar: [2, -0.69], color: 'red', label: '−0,69' }, say(1, -0.18, 'Paris .', 'green'), say(2, -0.87, 'Euh Paris', 'red')] }, badge: { rew: 'reward implicite' },
      metrics: { 'β × écart': '1,39', 'σ': '0,8', Loss: '0,223' } },
    { name: 'β : la longueur de la laisse', text: 'Pour arriver à σ = 0,8 il faut β × écart = 1,39, donc écart = 1,39 ÷ β. Avec β = 1 : 1,39, la loss est vite contente et la policy reste près de la référence. Avec β = 0,5 : 2,77. Avec β = 0,1 : <b>13,9</b> ; la policy doit s\'éloigner cinq fois plus, et risque d\'y perdre ce que le SFT lui avait appris. β tient le rôle du frein KL du RLHF ; le dépôt donne 0,1 à 0,5 comme plage habituelle.',
      show: ['laisse'], chart: { laisse: [{ seg: [[0, 0.223], [16, 0.223]], dash: true, color: 'grey' }, { dot: [1.386, 0.223], color: 'ink', r: 4 }, { dot: [2.773, 0.223], color: 'blue' }, { dot: [13.863, 0.223], color: 'ink', r: 4 },
        say(16, 0.66, 'β = 1 : écart 1,39', 'ink', 'end'), say(16, 0.58, 'β = 0,5 : écart 2,77', 'blue', 'end'), say(16, 0.5, 'β = 0,1 : écart 13,9', 'ink', 'end'), say(12, 0.13, 'même loss : 0,223', 'grey')] },
      metrics: { 'β × écart': '1,39', 'σ': '0,8', Loss: '0,223' } },
  ],
}
}
