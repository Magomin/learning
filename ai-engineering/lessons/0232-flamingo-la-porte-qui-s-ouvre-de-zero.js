// The scene of the lesson: Flamingo's gated cross-attention, followed on one word's vector while the gate opens.
// From the repo's lesson and its code/main.py (read, not run): the LLM stays frozen and its input stays text; new cross-attention layers
// are inserted between its blocks (one every 4 blocks, the repo says); the rule y = tanh(alpha) × cross + x with alpha starting at 0;
// the mask where a word looks only at the last image placed before it; the Perceiver resampler's 64 latents whatever the number of
// patches (196 for a 224 × 224 image, 900 for a 480 × 480 one); 188 million trained parameters for BLIP-2 against about 10 billion for Flamingo.
// Invented here, recomputed with node: the word's vector x = [1, 2], what the cross-attention brings back from the image, cross = [4, −2],
// the LLM of 8 blocks, and the prompt « <img1> un chat <img2> un chien <img3> un ».
//   tanh(0) = 0, tanh(0.5) = 0.462, tanh(2) = 0.964
//   alpha 0: y = [1, 2] ; alpha 0.5: y = [1 + 0.462 × 4, 2 − 0.462 × 2] = [2.85, 1.08] ; alpha 2: y = [4.86, 0.07] ; gate fully open: [5, 0]
// The picture: the LLM's blocks and the new layer as chips in a column, the gate as the tanh curve, the vectors as arrows on a plot
// (x, then the gated part of cross put at its tip, then y), the mask as a matrix whose first row is the images, the counts as bars.
// Yellow = text, blue = what comes from the image, green = new and trained (the gated layer, its result), grey = frozen or not reached.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const X = [1, 2], CROSS = [4, -2]
const fr = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',').replace('-', '−')
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const FULL = { seg: [X, [X[0] + CROSS[0], X[1] + CROSS[1]]], dash: true, color: 'grey' }
// the word's vector, the part of cross the gate lets through, and their sum
const mix = (alpha, at, anchor) => {
  const g = Math.tanh(alpha), y = [X[0] + g * CROSS[0], X[1] + g * CROSS[1]]
  return [FULL, { arrow: [[0, 0], X], color: 'yellow' }, say(1.15, 2.3, 'x = [1 ; 2]', 'yellow', 'start'),
    { arrow: [X, y], color: 'blue' }, say((X[0] + y[0]) / 2 + 0.25, (X[1] + y[1]) / 2 + 0.45, `${fr(g)} × cross`, 'blue', 'start'),
    { arrow: [[0, 0], y], color: 'green' }, say(at[0], at[1], `y = [${fr(y[0])} ; ${fr(y[1])}]`, 'green', anchor)]
}
const bars = (list) => list.flatMap(([value, label, color, under, low], i) => [{ bar: [i + 1, value], width: 0.5, color, label }, say(i + 1, low, under)])
const MASK = [['', 'img1', 'img2', 'img3'], ['un', 1, '·', '·'], ['chat', 1, '·', '·'], ['un', '·', 1, '·'], ['chien', '·', 1, '·'], ['un', '·', '·', 1]]
window.SCENE = {
  nodes: {
    tin: { at: px(-55, 50), kind: 'token', text: '« un chat »', color: 'yellow' },
    b1: { at: px(-55, 130), kind: 'token', text: 'blocs 1 à 4 · gelés', color: 'grey' },
    g: { at: px(-55, 210), kind: 'token', text: 'cross-attention neuve', color: 'green' },
    b2: { at: px(-55, 290), kind: 'token', text: 'blocs 5 à 8 · gelés', color: 'grey' },
    img: { at: px(115, 210), kind: 'token', text: 'image', color: 'blue' },
    gate: { at: px(0, 310), kind: 'chart', w: 7, h: 4, x: [-3, 3], y: [-1.3, 1.3], ticks: { x: [0.5, 2] }, axes: { x: 'α', y: 'porte = tanh(α)' },
      draw: [{ seg: [[-3, 1], [3, 1]], dash: true, color: 'grey' }, { seg: [[-3, -1], [3, -1]], dash: true, color: 'grey' }, { fn: Math.tanh, color: 'ink' }, say(-2.9, 1.13, '1', 'grey', 'start'), say(-2.9, -0.87, '−1', 'grey', 'start')] },
    vec: { at: px(0, 310), kind: 'chart', w: 7.2, h: 3.84, x: [-0.4, 5.6], y: [-0.6, 2.6], ticks: { x: [1], y: [2] } },
    mask: { at: px(0, 290), kind: 'matrix', cw: 56, rows: MASK, label: 'ligne : le mot · colonne : l\'image vue' },
    res: { at: px(0, 310), kind: 'chart', w: 7, h: 4.4, x: [0.4, 4.6], y: [0, 1050], ticks: { y: [300, 600, 900] }, axes: { y: 'tokens' } },
    bill: { at: px(0, 310), kind: 'chart', w: 7, h: 4.4, x: [0.4, 2.6], y: [0, 12], ticks: { y: [5, 10] }, axes: { y: 'milliards entraînés' } },
  },
  links: [['tin', 'b1'], ['b1', 'g'], ['g', 'b2'], ['img', 'g']],
  metrics: ['α', 'Porte tanh(α)', 'Sortie y'],
  legend: { 'texte': '#b7791f', 'vient de l\'image': '#1d5fbf', 'nouveau, entraîné': '#2e7d32' },
  steps: [
    { name: 'Ne pas toucher à l\'entrée du LLM', text: 'BLIP-2 pose ses tokens image devant le texte, à l\'entrée du LLM. Flamingo fait autrement : l\'entrée reste <b>du texte seul</b>, et le LLM reste <i>gelé</i> (ses poids ne bougent pas). On glisse une couche neuve entre ses blocs, une tous les 4 d\'après le dépôt. Dans cette couche, chaque mot regarde l\'image par <i>cross-attention</i> : il rapporte un mélange des tokens image, pondéré par ses scores. Exemple inventé : un LLM de 8 blocs.',
      show: ['tin', 'b1', 'g', 'b2', 'img'],
      metrics: { 'α': '–', 'Porte tanh(α)': '–', 'Sortie y': '–' } },
    { name: 'La porte : tanh(α)', text: 'Danger : au début, la couche neuve sort du hasard. L\'ajouter au milieu d\'un LLM qui marche le casserait. Flamingo met donc une porte : ce que rapporte la cross-attention est multiplié par <b>tanh(α)</b>. tanh est une fonction en forme de S, qui vaut 0 en 0 et reste entre −1 et 1. α est un seul nombre, appris, qui <b>démarre à 0</b> : la porte est fermée. Plus tard : tanh(0,5) = 0,46 et tanh(2) = 0,96.',
      show: ['gate'], chart: { gate: [{ dot: [0, 0], color: 'green' }, say(-0.2, 0.25, 'α = 0 : porte 0', 'green', 'end'),
        { dot: [0.5, Math.tanh(0.5)], color: 'grey', r: 4 }, say(0.8, 0.28, 'α = 0,5 : 0,46', 'grey', 'start'), { dot: [2, Math.tanh(2)], color: 'grey', r: 4 }, say(2.1, 0.68, 'α = 2 : 0,96', 'grey')] },
      metrics: { 'α': '0', 'Porte tanh(α)': '0' } },
    { name: 'α = 0 : le LLM est intact', text: 'La règle de la couche : <b>y = x + tanh(α) × cross</b>. x est le vecteur du mot à la sortie du bloc d\'avant, ici [1 ; 2]. cross est ce que le mot rapporte de l\'image, ici [4 ; −2] (le pointillé). Avec α = 0 : y = [1 ; 2] + 0 × [4 ; −2] = <b>[1 ; 2]</b>. y = x, exactement. Au premier jour, le modèle est le LLM d\'origine : il n\'a rien perdu.',
      show: ['vec'], chart: { vec: [FULL, say(3.3, 1.35, 'cross = [4 ; −2]', 'grey', 'start'), { arrow: [[0, 0], X], color: 'yellow' }, say(1.15, 2.3, 'x = [1 ; 2]', 'yellow', 'start'), { dot: X, color: 'green' }, say(0.8, 1.2, 'y = x', 'green', 'start')] },
      metrics: { 'α': '0', 'Porte tanh(α)': '0', 'Sortie y': ['[1 ; 2] = x', 'good'] } },
    { name: 'α = 0,5 : la porte s\'entrouvre', text: 'L\'entraînement pousse α, parce que regarder l\'image aide à écrire la bonne légende. À α = 0,5 la porte vaut 0,46 : y = [1 + 0,46 × 4 ; 2 − 0,46 × 2] = <b>[2,85 ; 1,08]</b>. Sur le dessin : on part de x, on avance de 46 % du pointillé. L\'image entre peu à peu, à mesure que la couche neuve apprend à dire quelque chose d\'utile.',
      show: ['vec'], chart: { vec: mix(0.5, [3.3, 1.45], 'start') },
      metrics: { 'α': '0,5', 'Porte tanh(α)': '0,46', 'Sortie y': '[2,85 ; 1,08]' } },
    { name: 'α = 2 : presque grande ouverte', text: 'À α = 2 la porte vaut 0,96 : y = <b>[4,86 ; 0,07]</b>, presque x + cross = [5 ; 0]. Elle ne dépassera jamais 1, même si α monte à 100 : la part de l\'image est bornée. Et x est toujours là, ajouté tel quel : l\'image <b>s\'ajoute</b> à ce que le LLM sait du texte, elle ne le remplace pas.',
      show: ['vec'], chart: { vec: mix(2, [4.86, -0.38], 'end') },
      metrics: { 'α': '2', 'Porte tanh(α)': '0,96', 'Sortie y': '[4,86 ; 0,07]' } },
    { name: 'Plusieurs images : chaque mot voit la dernière', text: 'Comme l\'image n\'est pas dans la suite de texte, on peut en mettre plusieurs, mêlées aux mots : « &lt;img1&gt; un chat &lt;img2&gt; un chien &lt;img3&gt; un ». Un masque règle qui regarde quoi : un mot ne voit que <b>la dernière image placée avant lui</b>. « chien » voit img2, pas img1. Le dernier « un » voit img3, et le LLM, qui a lu deux exemples dans le prompt, continue le motif et nomme ce qu\'elle montre. C\'est du <i>few-shot</i> : des exemples dans le prompt, aucun réentraînement.',
      show: ['mask'], cells: { mask: { '1,1': 'on', '2,1': 'on', '3,2': 'on', '4,2': 'on', '5,3': 'ok' } }, badge: { mask: '1 = regarde' },
      metrics: { 'α': '–', 'Porte tanh(α)': '–', 'Sortie y': '3 images, 1 prompt' } },
    { name: 'Resampler : toujours 64 tokens', text: 'Avant la cross-attention, chaque image passe par un <i>Perceiver resampler</i> : le principe des queries du Q-Former, des vecteurs appris qui résument les patches. Ici ils s\'appellent <i>latents</i> et il y en a 64. Une image de 196 patches sort en <b>64</b> tokens ; une de 900 patches aussi. Un mot regarde donc toujours 64 tokens, quelles que soient la taille et le nombre des images.',
      show: ['res'], chart: { res: [...bars([[196, '196', 'blue', 'patches', -70], [64, '64', 'green', 'latents', -70], [900, '900', 'blue', 'patches', -70], [64, '64', 'green', 'latents', -70]]), say(1.5, -165, 'petite image'), say(3.5, -165, 'grande image')] },
      metrics: { 'Sortie y': '64 tokens par image' } },
    { name: 'La facture', text: 'Le LLM est gelé, mais les couches neuves sont grosses : une par tranche de 4 blocs, chacune avec sa cross-attention. Le dépôt compte environ <b>10 milliards</b> de paramètres entraînés pour Flamingo, contre 188 millions pour le Q-Former de BLIP-2, et des semaines de calcul contre des jours. Ce que ça achète : plusieurs images dans un prompt et le few-shot, que BLIP-2 fait mal.',
      show: ['bill'], chart: { bill: bars([[0.188, '0,188', 'green', 'BLIP-2', -0.9], [10, '10', 'green', 'Flamingo', -0.9]]) },
      metrics: { 'Sortie y': ['10 contre 0,188', 'bad'] } },
  ],
}
}
