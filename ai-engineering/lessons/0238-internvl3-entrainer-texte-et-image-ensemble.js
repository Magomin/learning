// The scene of the lesson: a VLM grafted after the fact against a VLM trained on text and images together (InternVL3), then its two serving tricks.
// From the repo's lesson and its code: the post-hoc recipe (a trained LLM, a trained ViT, a projector learnt first) and its « alignment debt » ;
// the regressions of the code's table (MMLU −2 to −8, GSM8K −3 to −10 for post-hoc, 0 for native) ; the corpus mix 40 % text / 35 % interleaved /
// 20 % captions / 5 % video over 500 000 steps ; about 30k against 300k GPU-hours ; the router's three tiers (256, 576, 2048 tokens) and the traffic
// 50 % / 30 % / 20 % ; the split deployment with 300 GFLOPs per image and 8 per output token over 128 tokens.
// From the papers, where the repo is wrong: InternVL3 (arXiv:2504.10479) starts from a pre-trained LLM and ViT, not from scratch ; ViR and DvD are InternVL3.5's (arXiv:2508.18265).
// INVENTED here: nothing but the two calendars of step 3, which show an order and are not to scale.
// Recomputed with python: 500000 × 0.40 / 0.35 / 0.20 / 0.05 = 200000 / 175000 / 100000 / 25000 ; 300 / 30 = 10 ;
//   0.5 × 256 + 0.3 × 576 + 0.2 × 2048 = 128 + 172.8 + 409.6 = 710.4 ; 2048 / 710.4 = 2.88 ; 8 × 128 = 1024 ; 300 + 1024 = 1324 ; 1324 / 1024 = 1.29.
// The picture: the image, the ViT, the LLM, the GPUs and the user are their models, the projector and the router a neuron, the two trainings strips
// on a chart, the regressions, the mix, the hours and the token counts bars.
// Blue = text, yellow = what carries images, red = what the choice costs, green = what it saves.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const say = (x, y, label, color = 'ink', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const box = (a, b, lo, hi, color) => [{ area: [[a, lo], [b, lo], [b, hi], [a, hi]], color }, { curve: [[a, lo], [b, lo], [b, hi], [a, hi], [a, lo]], color }]
const fr = (v) => v.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')
// bars with one or two lines under each: [value, colour, label above, first line, second line]
const bars = (list, y1, y2) => list.flatMap(([v, color, top, under, under2], i) => [{ bar: [i + 1, v], width: 0.55, color, label: top }, say(i + 1, y1, under), ...(under2 ? [say(i + 1, y2, under2, 'grey')] : [])])
const drop = (x, lo, hi, who) => [...box(x - 0.45, x - 0.05, -hi, -lo, 'red'), say(x - 0.25, -hi - 1.1, `−${lo} à −${hi}`, 'red'), { dot: [x + 0.3, 0], color: 'green', r: 6 }, say(x + 0.3, -1.1, '0', 'green'), say(x, 1.4, who)]
const TIERS = [[256, 'yellow', '256', 'basse', '50 %'], [576, 'yellow', null, 'moyenne', '30 %'], [2048, 'yellow', '2 048', 'haute', '20 %']]
const MIX = [[40, 'blue', '40 %', 'texte', '200 000'], [35, 'yellow', '35 %', 'entrelacé', '175 000'], [20, 'yellow', '20 %', 'légendes', '100 000'], [5, 'yellow', '5 %', 'vidéo', '25 000']]
const GRAFT = ['img', 'vit', 'proj', 'llm'], ROUTE = ['user', 'vir', 'vit2', 'llm']
window.SCENE = {
  nodes: {
    img: { at: px(0, 0), kind: 'screen', color: 'yellow', label: 'Image' },
    vit: { at: px(230, 0), kind: 'server', color: 'yellow', label: 'ViT' },
    proj: { at: px(230, 235), kind: 'neuron', size: 1.3, label: 'Projector' },
    llm: { at: px(0, 235), kind: 'server', color: 'blue', label: 'LLM' },
    user: { at: px(0, 0), kind: 'person', label: 'Question + image' },
    vir: { at: px(230, 0), kind: 'neuron', size: 1.3, label: 'ViR' },
    vit2: { at: px(230, 235), kind: 'server', color: 'yellow', label: 'ViT' },
    gpu1: { at: px(0, 0), kind: 'server', color: 'yellow', label: 'GPU 1 : ViT' },
    gpu2: { at: px(230, 0), kind: 'server', color: 'blue', label: 'GPU 2 : LLM' },
    debt: { at: px(115, 200), kind: 'chart', w: 8.6, h: 5.2, x: [0.3, 2.8], y: [-12.5, 5], axes: { y: 'points perdus en texte' }, draw: [] },
    cal: { at: px(115, 170), kind: 'chart', w: 9.4, h: 4, x: [0, 100], y: [0, 4], draw: [] },
    mix: { at: px(115, 200), kind: 'chart', w: 9.4, h: 5.4, x: [0.4, 4.6], y: [-17, 50], draw: [] },
    hours: { at: px(115, 200), kind: 'chart', w: 7, h: 5.2, x: [0.3, 2.7], y: [-50, 350], axes: { y: 'heures de GPU' }, draw: [] },
    tok: { at: px(115, 200), kind: 'chart', w: 8.6, h: 5.4, x: [0.4, 3.6], y: [-700, 2450], draw: [] },
    load: { at: px(115, 250), kind: 'chart', w: 7, h: 3.4, x: [0.3, 2.7], y: [-500, 1700], draw: [] },
  },
  links: [['img', 'vit'], ['vit', 'proj'], ['proj', 'llm'], ['user', 'vir'], ['vir', 'vit2'], ['vit2', 'llm'], ['gpu1', 'gpu2']],
  metrics: ['Recette', 'Chiffre', 'Gain ou coût'],
  legend: { 'le texte': '#1d5fbf', 'ce qui porte l\'image': '#b7791f', 'ce que ça coûte': '#c4242a', 'ce que ça économise': '#2e7d32' },
  steps: [
    { name: 'Rappel : le VLM greffé', text: 'Les VLM vus jusqu\'ici (LLaVA, BLIP-2, Qwen-VL) suivent la même recette : prendre un LLM déjà entraîné sur du texte seul, lui brancher un ViT déjà entraîné, et apprendre d\'abord le pont entre les deux, le <i>projector</i>. Le dépôt appelle ça <i>post-hoc</i> : la vision arrive après coup. Le LLM a dépensé tout son entraînement sans voir un seul token d\'image.',
      show: GRAFT, flow: [GRAFT], badge: { llm: 'entraîné : texte seul', vit: 'déjà entraîné', proj: 'appris après' },
      metrics: { Recette: 'greffe (post-hoc)', Chiffre: '–', 'Gain ou coût': '–' } },
    { name: 'La dette d\'alignement', text: 'La greffe a un prix, que le dépôt nomme <i>alignment debt</i>. Quand on dégèle le LLM pour lui apprendre les images, il oublie du texte : le dépôt annonce 2 à 8 points perdus sur MMLU (un QCM de culture générale) et 3 à 10 sur GSM8K (des problèmes de maths d\'école), contre 0 pour un modèle natif. Deux autres symptômes : la réponse change quand on reformule la question, et le modèle décrit bien l\'image puis se contredit.',
      show: ['debt'], chart: { debt: [...drop(1, 2, 8, 'MMLU'), ...drop(2, 3, 10, 'GSM8K'), say(2.75, -5, 'greffé', 'red', 'end'), say(2.75, -1.1, 'natif', 'green', 'end')] },
      metrics: { Chiffre: 'MMLU, GSM8K', 'Gain ou coût': ['jusqu\'à −10 points', 'bad'] } },
    { name: 'Natif : une seule étape', text: 'InternVL3 (avril 2025) refuse la greffe : <i>native multimodal pretraining</i>, une seule étape où tous les poids apprennent ensemble, sur du texte, des images et de la vidéo mélangés. Plus de pont appris seul, et le texte seul reste dans le mélange : le LLM l\'entretient au lieu de l\'oublier. Le dépôt dit « à partir de zéro » ; l\'article précise que le LLM et le ViT partent de poids déjà entraînés, pour réduire le calcul.',
      show: ['cal'], chart: { cal: [
        ...box(0, 40, 2.5, 3.2, 'grey'), ...box(40, 60, 2.5, 3.2, 'yellow'), ...box(60, 100, 2.5, 3.2, 'yellow'), say(20, 2.85, 'déjà entraînés'), say(50, 2.85, 'pont', 'yellow'), say(80, 2.85, 'images', 'yellow'), say(1, 3.6, 'greffé : le pont, puis les images', 'ink', 'start'),
        ...box(0, 40, 0.5, 1.2, 'grey'), say(20, 0.85, 'déjà entraînés'), ...Array.from({ length: 6 }, (_, i) => [...box(40 + 10 * i, 44 + 10 * i, 0.5, 1.2, 'blue'), ...box(44 + 10 * i, 50 + 10 * i, 0.5, 1.2, 'yellow')]).flat(), say(1, 1.6, 'natif : texte et images mélangés', 'ink', 'start')] },
      metrics: { Recette: 'natif', Chiffre: '1 seule étape', 'Gain ou coût': '–' } },
    { name: 'Le mélange, compté en pas', text: 'Le mélange donné par le dépôt : 40 % de texte seul, 35 % de documents <i>interleaved</i> (texte et images entrelacés, comme une page web), 20 % de paires image-légende, 5 % de vidéo. Sur 500 000 pas d\'entraînement : 200 000, 175 000, 100 000 et 25 000. Les 40 % de texte gardent les compétences d\'un LLM ; l\'entrelacé apprend à raisonner sur plusieurs images à la fois.',
      show: ['mix'], chart: { mix: bars(MIX, -5, -11.5) },
      metrics: { Chiffre: '40 / 35 / 20 / 5', 'Gain ou coût': '200 000 pas de texte' } },
    { name: 'Le prix du natif', text: 'Le tableau du dépôt compte environ 30 000 heures de GPU pour une greffe et 300 000 pour un natif parti de zéro : dix fois plus. Partir de poids déjà entraînés, comme InternVL3, en épargne une partie. Mais on ne peut plus changer de LLM en ne réentraînant que le pont : voilà pourquoi les VLM greffés continuent d\'exister.',
      show: ['hours'], chart: { hours: bars([[30, 'grey', '≈ 30 000', 'greffé'], [300, 'red', '≈ 300 000', 'natif']], -22) },
      metrics: { Chiffre: '300 000 heures', 'Gain ou coût': ['× 10', 'bad'] } },
    { name: 'ViR : choisir la résolution d\'abord', text: 'Deux astuces, arrivées avec InternVL3.5, font tourner le modèle moins cher. La première, le <i>Visual Resolution Router</i> (ViR) : un petit classifieur lit la question et l\'image, et choisit la plus petite résolution qui suffit, avant le ViT. Trois paliers dans le dépôt : 256, 576 ou 2 048 tokens par image. Une photo d\'un seul objet n\'a pas besoin de 2 048 tokens ; une facture en petits caractères, si.',
      show: ROUTE, flow: [ROUTE], state: { vir: 'on' }, badge: { vir: 'quel palier ?', vit2: '256, 576 ou 2 048' },
      metrics: { Recette: 'ViR', Chiffre: '3 paliers', 'Gain ou coût': '–' } },
    { name: 'Le compte moyen', text: 'Le trafic du code du dépôt : 50 % des requêtes au palier bas, 30 % au milieu, 20 % en haut. Moyenne : 0,5 × 256 + 0,3 × 576 + 0,2 × 2 048 = 128 + 172,8 + 409,6 = <b>710</b> tokens par image. Tout encoder en haute résolution coûterait 2 048 : le routeur divise la facture par 2 048 ÷ 710 = <b>2,9</b>.',
      show: ['tok'], chart: { tok: [...bars(TIERS, -210, -480), say(2, 290, '576'), { seg: [[0.4, 710.4], [3.6, 710.4]], color: 'green', dash: true }, say(0.5, 860, 'moyenne : 710', 'green', 'start')] },
      metrics: { Chiffre: '710 tokens', 'Gain ou coût': ['÷ 2,9', 'good'] } },
    { name: 'DvD : deux machines', text: 'La seconde, <i>Decoupled Vision-Language deployment</i> (DvD) : le ViT sur un GPU, qui envoie ses tokens image au LLM sur un autre. Exemple du code : 300 unités de calcul pour l\'image, puis 8 par token écrit sur 128 tokens, soit 1 024. Sur un seul GPU, une requête l\'occupe 300 + 1 024 = 1 324 ; sur deux, le rythme est celui du plus lent, 1 024 : <b>1,29</b> fois plus de requêtes. Le gain n\'atteint 2 que si les deux moitiés pèsent autant.',
      show: ['gpu1', 'gpu2', 'load'], flow: [['gpu1', 'gpu2']], badge: { gpu1: '300', gpu2: '8 × 128 = 1 024' },
      chart: { load: bars([[1324, 'grey', '1 324', '1 GPU'], [1024, 'green', '1 024', '2 GPU']], -290) },
      metrics: { Recette: 'DvD', Chiffre: '1 324 → 1 024', 'Gain ou coût': ['× 1,29', 'good'] } },
  ],
}
}
