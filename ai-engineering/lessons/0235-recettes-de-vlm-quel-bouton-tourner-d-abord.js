// The scene of the lesson: reading ablation tables of open-weight VLMs, one knob at a time.
// Every score is the repo's, from the condensed tables of its code/main.py (orders of magnitude, dated, not re-measured here):
// encoder swap at a fixed 7B LLM and fixed data: CLIP ViT-L/14 38.5 / 56 / 70 (MMMU / CV-Bench / DocVQA), SigLIP SO400m 41 / 60 / 75, DINOv2 37 / 65 / 52;
// data mix at a fixed encoder and 7B LLM: LLaVA-Instruct 40, + ShareGPT4V 42, + Cauldron 43, PixMo alone 45.3;
// recipes: Molmo-7B-D 45.3 / 65 / 92.4, Cambrian-1-8B 42.7 / 67.8 / 77.8, Idefics2-8B 43 / 60 / 74; its « ocr » weights 0.4 / 0.3 / 1.2.
// From its text: connector swap « less than 1 point », LLM 7B → 13B « 2 to 4 points » of MMMU, the LLaVA-1.5 recipe of step 1.
// Recomputed: 41 − 38.5 = 2.5; 45.3 − 40 = 5.3; 45.3 − 43 = 2.3; 37 − 38.5 = −1.5, 65 − 56 = 9, 52 − 70 = −18;
// 0.4 × 45.3 + 0.3 × 65 + 1.2 × 92.4 = 148.5; 0.4 × 42.7 + 0.3 × 67.8 + 1.2 × 77.8 = 130.78; 0.4 × 43 + 0.3 × 60 + 1.2 × 74 = 124.
// The bars « < 1 » (drawn at 1) and « +2 à 4 » (drawn at 3) stand for a range the repo gives, not for a measured value.
// The recipe is a table, a score a bar, a gain a bar. Grey is the reference run, blue the run with one knob turned (or its gain),
// green the largest gain or the recipe kept, red a loss.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const say = (x, y, label, color = 'grey', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const fr = (v) => String(v).replace('.', ',')
const under = (names, y, step = 0) => names.map((n, i) => say(i + 1, i % 2 ? y - step : y, n))
const GAINS = [[2.5, '+2,5'], [1, '< 1'], [3, '+2 à 4'], [5.3, '+5,3']]
const gains = (n, best) => GAINS.slice(0, n).map(([v, label], i) => ({ bar: [i + 1, v], label, color: i === best ? 'green' : i === 1 ? 'grey' : 'blue' }))
const DATA = [40, 42, 43, 45.3]
const BENCH = [[38.5, 37], [56, 65], [70, 52]], DELTA = ['−1,5', '+9', '−18']
window.SCENE = {
  nodes: {
    recipe: { at: [0, 0], kind: 'matrix', cw: 165, rows: [['bouton', 'LLaVA-1.5'], ['encoder', 'CLIP ViT-L/14'], ['connector', 'MLP, 2 couches'], ['LLM', '13B'], ['données', 'LLaVA-Instruct'], ['résolution', '336 px']], label: 'Une recette = cinq choix' },
    abl: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.3, 2.7], y: [0, 52], ticks: { y: [10, 20, 30, 40] }, axes: { y: 'MMMU (%)' },
      draw: [say(1, -3.5, 'CLIP · LLM 7B'), say(2, -3.5, 'SigLIP · LLM 7B')] },
    gains: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [0, 7], ticks: { y: [1, 2, 3, 4, 5] }, axes: { y: 'points de MMMU gagnés' },
      draw: under(['encoder', 'connector', 'LLM', 'données'], -0.5) },
    data: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [0, 56], ticks: { y: [10, 20, 30, 40] }, axes: { y: 'MMMU (%) · même encoder, même LLM 7B' },
      draw: under(['LLaVA-Instruct', '+ ShareGPT4V', '+ Cauldron', 'PixMo seul'], -3.5, 4) },
    bench: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0.4, 3.6], y: [0, 88], ticks: { y: [20, 40, 60] }, axes: { y: 'score (%) · CLIP en gris, puis DINOv2' },
      draw: under(['MMMU', 'CV-Bench', 'DocVQA'], -6) },
    pick: { at: [0, 0], kind: 'matrix', cw: 88, rows: [['recette', 'MMMU', 'CV-Bench', 'DocVQA', 'score'], ['poids', '× 0,4', '× 0,3', '× 1,2', ''], ['Molmo-7B', 45.3, 65, 92.4, 148.5], ['Cambrian-8B', 42.7, 67.8, 77.8, 130.8], ['Idefics2-8B', 43, 60, 74, 124]], label: 'Produit : lire des documents' },
  },
  metrics: ['Bouton tourné', 'Avant → après', 'Gain'],
  legend: { 'un bouton tourné': '#1d5fbf', 'le plus gros gain, le choix': '#2e7d32', 'une perte': '#c4242a' },
  steps: [
    { name: 'Une recette, cinq boutons', text: 'Un <i>VLM</i> (un modèle qui lit image et texte) suit le montage de LLaVA : un <i>encoder</i> découpe l\'image en tokens, un <i>connector</i> les traduit, un LLM répond. Une recette, c\'est cinq choix : ces trois pièces, les données d\'entraînement, et la résolution des images. Voici ceux de LLaVA-1.5 d\'après le dépôt : quand ton modèle déçoit, lequel changer d\'abord ?',
      show: ['recipe'], cells: { recipe: { '0,*': 'on' } },
      metrics: { 'Bouton tourné': '–', 'Avant → après': '–', Gain: '–' } },
    { name: 'Une ablation : un seul bouton', text: 'Une <i>ablation</i> entraîne deux modèles qui ne diffèrent que par un choix, puis compare leurs notes. Ici seul l\'encoder change, de CLIP à SigLIP, et on note sur MMMU, un examen de questions sur images (en % de bonnes réponses). Chiffres du dépôt : 38,5 puis 41, donc <b>+2,5 points</b> dus à l\'encoder et à rien d\'autre.',
      show: ['abl'], chart: { abl: [{ bar: [1, 38.5], label: '38,5', color: 'grey' }, { bar: [2, 41], label: '41', color: 'blue' }, say(1.5, 47.5, '41 − 38,5 = +2,5', 'blue')] },
      metrics: { 'Bouton tourné': 'encoder', 'Avant → après': '38,5 → 41', Gain: '+2,5' } },
    { name: 'Le connector : presque rien', text: 'Même exercice en changeant le connector (MLP, Q-Former, Perceiver) : <b>moins de 1 point</b>, d\'après les papiers que résume le dépôt. À nombre égal de tokens visuels, sa forme compte peu ; ce qui compte, c\'est ce nombre. Le Q-Former garde son intérêt pour le coût : il rend 32 à 64 tokens quelle que soit l\'image, là où un MLP rend tous les patchs.',
      show: ['gains'], chart: { gains: gains(2) },
      metrics: { 'Bouton tourné': 'connector', 'Avant → après': '–', Gain: '< 1' } },
    { name: 'Le LLM fixe le plafond', text: 'Passer le LLM de 7B à 13B (milliards de poids) rapporte <b>2 à 4 points</b> de MMMU, dit le dépôt. L\'encoder ne fait que nourrir le LLM : c\'est le LLM qui raisonne. Un petit LLM avec un connector malin ne rattrape donc pas un gros, mais chaque réponse du gros coûte plus cher.',
      show: ['gains'], chart: { gains: gains(3) },
      metrics: { 'Bouton tourné': 'LLM', 'Avant → après': '7B → 13B', Gain: '+2 à 4' } },
    { name: 'Les données : décrites par des humains', text: 'Encoder et LLM fixés, on ne change que les données. Ajouter des descriptions écrites par un autre modèle (<i>distillation</i>) monte de 40 à 42, puis 43 avec Cauldron. PixMo, 712 000 images décrites longuement par des humains, atteint seul <b>45,3</b> : 2,3 de plus que tout l\'empilement, parce qu\'une description humaine dense dit plus de choses et n\'invente pas ce qui n\'est pas sur l\'image.',
      show: ['data'], chart: { data: DATA.map((v, i) => ({ bar: [i + 1, v], label: fr(v), color: i === 3 ? 'green' : i ? 'blue' : 'grey' })) },
      metrics: { 'Bouton tourné': 'données', 'Avant → après': '40 → 45,3', Gain: '+5,3' } },
    { name: 'L\'ordre des boutons', text: 'Les quatre gains côte à côte : données +5,3, LLM +2 à 4, encoder +2,5, connector moins de 1. Ils viennent d\'essais différents, donc on retient l\'ordre, pas les décimales. Avant de redessiner le connector, regarde tes données. Le cinquième bouton, la résolution, ne se lit pas sur MMMU : voir l\'étape suivante.',
      show: ['gains'], chart: { gains: gains(4, 3) },
      metrics: { 'Bouton tourné': 'les quatre', 'Avant → après': '–', Gain: ['données d\'abord', 'good'] } },
    { name: 'Un bouton, trois examens', text: 'Un gain dépend de l\'examen. De CLIP à DINOv2 : MMMU 38,5 → 37, mais CV-Bench (compter, situer les objets) 56 → 65, et DocVQA (questions sur des documents scannés) 70 → <b>52</b> : le même bouton donne +9 ici et −18 là. La résolution fait pareil : découper l\'image en tuiles rapporte 3 à 5 points sur les examens de lecture de texte, peu ailleurs.',
      show: ['bench'], chart: { bench: BENCH.flatMap(([a, b], i) => [{ bar: [i + 0.8, a], width: 0.36, label: fr(a), color: 'grey' }, { bar: [i + 1.2, b], width: 0.36, label: fr(b), color: b > a ? 'blue' : 'red' }, say(i + 1.2, b + 14, DELTA[i], b > a ? 'blue' : 'red')]) },
      metrics: { 'Bouton tourné': 'encoder', 'Avant → après': 'CLIP → DINOv2', Gain: ['+9 ou −18', 'bad'] } },
    { name: 'Choisir pour ton produit', text: 'Donc tu pèses chaque examen selon ton produit. Pour lire des documents, le code du dépôt compte MMMU × 0,4, CV-Bench × 0,3, DocVQA × 1,2. Molmo-7B : 18,12 + 19,5 + 110,88 = <b>148,5</b>. Cambrian (130,8) passe devant Idefics2 (124) alors que son MMMU est plus bas : le poids a changé le classement.',
      show: ['pick'], cells: { pick: { '0,*': 'on', '2,*': 'ok' } },
      metrics: { 'Bouton tourné': '–', 'Avant → après': 'poids 0,4 / 0,3 / 1,2', Gain: ['Molmo-7B : 148,5', 'good'] } },
  ],
}
}
