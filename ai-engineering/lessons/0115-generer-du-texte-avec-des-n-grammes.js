// The scene of the lesson: a bigram language model, counted by hand on the ten sentences of the repo's code/main.py
// (the cat sat on the mat . / the dog sat by the window . / …), scored on its test sentence « the dog watched the mouse . ».
// The repo prints only two perplexities for its two test sentences together, Laplace 10.29 and Kneser-Ney 4.42; both recomputed here
// with the repo's formulas, and so is everything else:
// vocabulary 28 (26 words and marks + the start and end tokens); « dog » is seen 3 times, followed by sat, ran, chased (1 each), never by watched;
// raw P along the test sentence: 7/10, 3/17, 0/3, 1/1, 1/17, 1/2, 10/10;
// Laplace (count + 1) / (count of the context + 28): 8/38, 4/45, 1/31, 2/29, 2/45, 2/30, 11/38, so −ln: 1.56 2.42 3.43 2.67 3.11 2.71 1.24,
// sum 17.15, mean 2.45, perplexity e^2.45 = 11.6; ln 28 = 3.33;
// Kneser-Ney (discount 0.75, 50 distinct bigrams): P(watched | dog) = 0.75 × 3/3 × 1/50 = 0.015, −ln: 0.43 1.95 4.20 0.99 3.38 1.29 0.08, mean 1.76, perplexity 5.8.
// The sentence of the last step, « the cat ran after the cat . », is one possible draw written here by hand (each of its pairs is in the corpus), not an output of the repo.
// Words are tokens, the corpus lines and the counts are matrices, every probability and every surprise is a bar.
// White bars are raw counts turned into probabilities, blue is Laplace, green is Kneser-Ney, red is the pair never seen.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const fr = (v, d = 2) => v.toFixed(d).replace('.', ',')
const say = (x, y, label, color = 'grey', anchor = 'end') => ({ text: [x, y], label, color, anchor })
const tokens = {}
;['the', 'dog', 'watched', 'the', 'mouse', '.'].forEach((text, k) => { tokens['t' + k] = { at: G(-2.2 + (k % 3) * 2.2, k < 3 ? 0.9 : 1.9), kind: 'token', text } })
tokens.ask = { at: G(2.2, 0.9), kind: 'token', text: '?' }
;['the', 'cat', 'ran', 'after', 'the', 'cat', '.'].forEach((text, k) => { tokens['g' + k] = { at: G(-2.7 + (k % 4) * 1.8, k < 4 ? 0.9 : 1.9), kind: 'token', text } })
const ASK = ['t0', 't1', 'ask'], TEST = ['t0', 't1', 't2', 't3', 't4', 't5'], DRAWN = ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']
const BOX = { at: G(0, 6.8), kind: 'chart', w: 8.4, h: 3.8 }
// the words under the bars, on two lines in turn so that neighbours never touch
const under = (names, y) => names.map((label, k) => ({ text: [k + 1, y * (names.length > 4 && k % 2 ? 2.3 : 1)], label, color: 'ink' }))
// the test sentence, one prediction per word: raw, Laplace, Kneser-Ney
const RAW = [7 / 10, 3 / 17, 0, 1, 1 / 17, 1 / 2, 1], LAP = [8 / 38, 4 / 45, 1 / 31, 2 / 29, 2 / 45, 2 / 30, 11 / 38]
const KN = [0.649, 0.142059, 0.015, 0.37, 0.034118, 0.275, 0.9265]
const S = (p) => -Math.log(p), SL = LAP.map(S), SK = KN.map(S)
const one = (values, color, d = 2) => values.map((v, k) => ({ bar: [k + 1, v], width: 0.6, label: fr(v, d).replace(/,00$/, ''), color: k === 2 && color === 'white' ? 'red' : color }))
const two = (a, b) => a.flatMap((v, k) => [{ bar: [k + 0.8, v], width: 0.36, color: 'blue' }, { bar: [k + 1.2, b[k]], width: 0.36, label: fr(b[k]), color: 'green' }])
const level = (y, color) => ({ seg: [[0.3, y], [7.7, y]], dash: true, color })
window.SCENE = {
  nodes: {
    ...tokens,
    corpus: { at: G(0, 4.4), kind: 'matrix', cw: 250, rows: [['the dog sat by the window .'], ['the dog ran after the cat .'], ['the dog chased the ball .']], label: '3 des 10 phrases du corpus' },
    counts: { at: G(0, 7), kind: 'matrix', cw: 82, rows: [['sat', 'ran', 'chased', 'watched'], ['', '', '', '']], label: 'vu après « dog »' },
    next: { ...BOX, x: [0.4, 4.6], y: [0, 0.56], ticks: { y: [0.1, 0.2, 0.3] }, axes: { y: 'P(mot | dog)' }, draw: under(['sat', 'ran', 'chased', 'watched'], -0.045) },
    prob: { ...BOX, x: [0.3, 7.7], y: [0, 1.6], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' }, draw: under(['the', 'dog', 'watched', 'the', 'mouse', '.', 'fin'], -0.13) },
    surp: { ...BOX, x: [0.3, 7.7], y: [0, 7.2], ticks: { y: [1, 2, 3, 4] }, axes: { y: 'surprise −ln(p)' }, draw: under(['the', 'dog', 'watched', 'the', 'mouse', '.', 'fin'], -0.58) },
    after: { ...BOX, x: [0.3, 11.7], y: [0, 0.56], ticks: { y: [0.1, 0.2, 0.3] }, axes: { y: 'P(mot | the)' },
      draw: [{ text: [1, -0.045], label: 'cat', color: 'ink' }, { text: [2.6, -0.045], label: 'dog', color: 'ink' }, { text: [7.6, -0.045], label: 'mat, room, mouse…', color: 'ink' }] },
  },
  metrics: ['P(watched | dog)', 'Surprise moyenne', 'Perplexity'],
  steps: [
    { name: 'Deviner le mot suivant', text: 'Un <i>language model</i> (modèle de langue) joue à un seul jeu : on lui montre le début d\'une phrase, il donne à chaque mot une probabilité d\'être le suivant. Avant les réseaux de neurones, il le faisait en comptant dans un <i>corpus</i>, les textes qu\'on lui donne. Ici le corpus du dépôt : dix petites phrases, dont trois contiennent « dog ».',
      show: [...ASK, 'corpus'], state: { ask: 'on' }, at: { corpus: G(0, 5) },
      metrics: { 'P(watched | dog)': '–', 'Surprise moyenne': '–', Perplexity: '–' } },
    { name: 'Compter les paires', text: 'Le modèle le plus simple ne regarde que le mot d\'avant : il compte les <i>bigrams</i>, les paires de deux mots qui se suivent. Dans le corpus, « dog » apparaît 3 fois, suivi une fois de « sat », une fois de « ran », une fois de « chased ». « dog watched » n\'y est jamais : compte 0.',
      show: [...ASK, 'corpus', 'counts'], rows: { counts: [['sat', 'ran', 'chased', 'watched'], [1, 1, 1, 0]] }, cells: { counts: { '1,3': 'hot' } }, state: { t1: 'on' } },
    { name: 'Diviser : une probabilité', text: 'Probabilité d\'un mot après « dog » = compte de la paire ÷ compte de « dog ». Pour sat, ran et chased : 1 ÷ 3 = <b>0,33</b> chacun. Pour watched : 0 ÷ 3 = <b>0</b>. Les barres font bien 1 en tout : c\'est une distribution.',
      show: [...ASK, 'next'], state: { t1: 'on' },
      chart: { next: [{ bar: [1, 1 / 3], label: '1/3', color: 'white' }, { bar: [2, 1 / 3], label: '1/3', color: 'white' }, { bar: [3, 1 / 3], label: '1/3', color: 'white' }, { bar: [4, 0], label: '0/3 = 0', color: 'red' }] },
      metrics: { 'P(watched | dog)': ['0/3 = 0', 'bad'] } },
    { name: 'Un seul zéro tue la phrase', text: 'La probabilité d\'une phrase est le produit des probabilités de ses mots, chacun sachant le précédent (un token spécial marque le début, un autre la fin). Pour « the dog watched the mouse . » : 0,70 × 0,18 × <b>0</b> × 1 × 0,06 × 0,50 × 1 = <b>0</b>. Une phrase correcte, jugée impossible, parce qu\'une seule paire manquait au corpus.',
      show: [...TEST, 'prob'], state: { t2: 'hot' }, badge: { t2: 'jamais vu' },
      chart: { prob: [...one(RAW, 'white'), say(7.7, 1.32, 'produit des 7 barres : 0', 'red')] },
      metrics: { Perplexity: ['infinie', 'bad'] } },
    { name: 'Laplace : +1 à chaque compte', text: 'Le <i>smoothing</i> (lissage) retire les zéros. Le plus simple, <b>Laplace</b> : ajouter 1 à chaque compte, donc diviser par le compte du contexte + la taille du vocabulaire, ici 28 mots. watched : (0 + 1) ÷ (3 + 28) = <b>0,032</b>. Mais sat : (1 + 1) ÷ 31 = <b>0,065</b>, cinq fois moins qu\'avant : les 25 mots jamais vus après « dog » ont pris 25/31 de la masse.',
      show: [...ASK, 'next'], state: { t1: 'on' },
      chart: { next: [...[1, 2, 3].flatMap((x) => [{ bar: [x - 0.2, 1 / 3], width: 0.36, label: x === 1 ? '0,33' : '', color: 'white' }, { bar: [x + 0.2, 2 / 31], width: 0.36, label: '0,065', color: 'blue' }]), { bar: [4.2, 1 / 31], width: 0.36, label: '0,032', color: 'blue' }, say(4.6, 0.455, 'blanc : comptes bruts · bleu : Laplace')] },
      metrics: { 'P(watched | dog)': '1/31 = 0,032', Perplexity: '–' } },
    { name: 'La surprise de chaque mot', text: 'Pour noter le modèle, on mesure sa surprise devant chaque mot d\'une phrase qu\'il n\'a jamais lue : <b>−ln(p)</b>, la même note que la <i>cross-entropy</i> (ln est une touche de la calculatrice). Mot attendu, petite barre ; mot inattendu, grande barre. Avec Laplace, « watched » coûte −ln(0,032) = <b>3,43</b>. Somme des sept barres : 17,15.',
      show: [...TEST, 'surp'], state: { t2: 'hot' },
      chart: { surp: [...one(SL, 'blue'), say(7.7, 5.9, 'Laplace : somme 17,15', 'blue')] },
      metrics: { 'Surprise moyenne': '17,15 ÷ 7' } },
    { name: 'Perplexity : un seul chiffre', text: 'Surprise moyenne : 17,15 ÷ 7 = <b>2,45</b>. La <i>perplexity</i> est e à la puissance cette moyenne (la touche eˣ, l\'inverse de ln) : e^2,45 = <b>11,6</b>. Elle se lit ainsi : le modèle hésite comme s\'il tirait chaque mot au hasard parmi 11,6 mots. Sans rien savoir, parmi les 28 du vocabulaire, ce serait 28. Plus bas, c\'est mieux.',
      show: [...TEST, 'surp'],
      chart: { surp: [...SL.map((v, k) => ({ bar: [k + 1, v], width: 0.6, color: 'blue' })), level(2.45, 'blue'), level(Math.log(28), 'grey'), say(7.7, 6.1, 'moyenne 2,45 → perplexity 11,6', 'blue'), say(7.7, 4.7, 'au hasard : 3,33 → 28')] },
      metrics: { 'Surprise moyenne': '2,45', Perplexity: '11,6' } },
    { name: 'Kneser-Ney : mieux partager', text: 'Le lissage qui a gagné, <b>Kneser-Ney</b>, retire 0,75 à chaque compte vu, puis partage ce qui est libéré selon le nombre de mots <b>différents</b> qui précèdent chaque mot dans le corpus. « watched » n\'en a qu\'un : il reçoit 0,015, peu. Une paire vue souvent garde presque tout : « the cat » passe de 0,29 à 0,27. Moyenne <b>1,76</b>, perplexity e^1,76 = <b>5,8</b>, la moitié de Laplace.',
      show: [...TEST, 'surp'],
      chart: { surp: [...two(SL, SK), level(2.45, 'blue'), level(1.76, 'green'), say(7.7, 6.1, 'Laplace : 11,6', 'blue'), say(7.7, 4.9, 'Kneser-Ney : 5,8', 'green')] },
      metrics: { 'P(watched | dog)': '0,015', 'Surprise moyenne': ['1,76', 'good'], Perplexity: ['5,8', 'good'] } },
    { name: 'Générer : tirer au sort', text: 'Pour écrire, le modèle tire le mot suivant au sort selon les barres du mot courant, puis recommence. Après « the » : cat 5 fois sur 17, dog 3 sur 17, neuf autres mots 1 sur 17. Un tirage possible : « the cat ran after the cat . ». Chaque paire existe dans le corpus, la phrase ne veut rien dire : le modèle ne se souvient que d\'un mot.',
      show: [...DRAWN, 'after'], state: { g4: 'on', g5: 'ok' },
      chart: { after: [{ bar: [1, 5 / 17], label: '5/17', color: 'green' }, { bar: [2.6, 3 / 17], label: '3/17', color: 'white' }, ...Array.from({ length: 9 }, (_, k) => ({ bar: [4.2 + k * 0.85, 1 / 17], width: 0.5, color: 'white' })), say(7.6, 0.1, '9 mots : 1/17 chacun', 'grey', 'middle'), say(11.7, 0.455, 'vert : le mot tiré', 'green')] },
      metrics: { 'P(watched | dog)': '–', 'Surprise moyenne': '–', Perplexity: '–' } },
  ],
}
}
