// The scene of the lesson: LLaVA followed on one image and one question, then its two training stages and where its data comes from.
// From the repo's lesson: CLIP ViT-L/14 at 336 px → 576 patches of 1024 numbers; the projector 1024 → 4096 → 4096; the prompt
// « USER: <image> … ASSISTANT: » whose <image> is replaced by the 576 projected tokens; 2048-token training sequences (576 taken, 1472 left);
// 256 tokens at 224 px for the first LLaVA; AnyRes 2 × 2 tiles + one thumbnail = 2880 tokens; the Q-Former's 32 tokens and 188 M parameters;
// stage 1 on 558k image-caption pairs (projector alone), stage 2 on 158k instruction turns (projector + LLM), « a few hours » and « ~20 hours on 8 A100 »;
// the 158k turns written by text-only GPT-4 from 5 COCO captions + bounding boxes, in three kinds.
// INVENTED here: the question « Que vois-tu ? » and the 40 text tokens of the prompt (30 before the image, 10 after).
// Recomputed: 336 / 14 = 24, 24 × 24 = 576; 224 / 14 = 16, 16 × 16 = 256; 576 / 32 = 18; 30 + 576 + 10 = 616; 576 / 2048 = 28.1 %; 5 × 576 = 2880;
// 2880 / 32768 = 8.8 %; 1024 × 4096 + 4096 + 4096 × 4096 + 4096 = 20 979 712 (the repo rounds it to « ~22M »).
// The picture: the image, the ViT, the LLM, GPT-4 and the data are their models, the projector a neuron, the prompt its words as tokens,
// the sequence a strip on a chart, the token cost bars against the window, the comparison a table.
// Green = tokens that come from the image, blue = text tokens, red = weights being trained.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const say = (x, y, label, color = 'grey', anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const block = (a, b, color) => [{ area: [[a, 0.2], [b, 0.2], [b, 0.8], [a, 0.8]], color }, { curve: [[a, 0.2], [b, 0.2], [b, 0.8], [a, 0.8], [a, 0.2]], color }]
const BRIDGES = [[1, 32, 'Q-Former'], [2, 256, 'LLaVA 224 px'], [3, 576, 'LLaVA 336 px']]
const bars = (list) => list.flatMap(([x, v, who], i) => [{ bar: [x, v], width: 0.5, color: 'green', label: v.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') }, say(x, i % 2 ? -520 : -270, who)])
const PIPE = ['img', 'vit', 'proj', 'llm']
window.SCENE = {
  nodes: {
    img: { at: px(0, 0), kind: 'screen', label: 'Image' },
    vit: { at: px(230, 0), kind: 'server', label: 'ViT (CLIP)' },
    proj: { at: px(230, 235), kind: 'neuron', size: 1.3, label: 'Projector' },
    llm: { at: px(0, 235), kind: 'server', label: 'LLM' },
    data: { at: px(115, 168), kind: 'database', size: 0.8, label: 'Données' },
    tu: { at: px(-63, 40), kind: 'token', text: 'USER:', color: 'blue' },
    timg: { at: px(21, 40), kind: 'token', text: '<image>', color: 'green' },
    tq: { at: px(140, 40), kind: 'token', text: 'Que vois-tu ?', color: 'blue' },
    ta: { at: px(271, 40), kind: 'token', text: 'ASSISTANT:', color: 'blue' },
    seq: { at: px(115, 215), kind: 'chart', w: 9, h: 2.4, x: [0, 640], y: [0, 1], ticks: { x: [0, 30, 606] }, label: 'Ce que lit le LLM, en tokens' },
    cost: { at: px(115, 225), kind: 'chart', w: 8.6, h: 5.2, x: [0.4, 4.6], y: [0, 3300], ticks: { y: [1000, 2000, 3000] }, axes: { y: 'tokens par image' } },
    coco: { at: px(230, 0), kind: 'database', label: 'Légendes + boîtes' },
    gpt: { at: px(230, 235), kind: 'server', label: 'GPT-4, texte seul' },
    kinds: { at: px(10, 245), kind: 'matrix', cw: 170, rows: [['conversation'], ['description détaillée'], ['raisonnement']], label: '158 000 tours' },
    cmp: { at: px(115, 215), kind: 'matrix', cw: 128, rows: [['', 'Q-Former', 'MLP de LLaVA'], ['tokens par image', '32', '576'], ['poids du pont', '188 M', '≈ 21 M'], ['loss', 'trois, à part', 'une seule'], ['changer de LLM', 'tout refaire', 'le pont seul']] },
  },
  links: [['img', 'vit'], ['vit', 'proj'], ['proj', 'llm'], ['timg', 'seq'], ['img', 'coco', false, 'humains'], ['coco', 'gpt', false, 'texte'], ['gpt', 'kinds']],
  metrics: ['Tokens image', 'Suite lue par le LLM', 'Poids entraînés'],
  legend: { 'tokens de l\'image': '#2e7d32', 'tokens de texte': '#1d5fbf', 'poids entraînés': '#c4242a' },
  steps: [
    { name: 'La chaîne la plus copiée', text: 'Rappel : un VLM enchaîne un ViT (l\'image devient un vecteur par patch), un <i>projector</i> (un petit MLP) et un LLM. LLaVA (2023) en est la version la plus simple, et la plus copiée. Dans LLaVA-1.5, une image de 336 px donne 24 × 24 = <b>576 patches</b> de 1 024 nombres ; le projector (1 024 → 4 096 → 4 096) en fait 576 vecteurs de 4 096 nombres, la taille des mots du LLM.',
      show: PIPE, flow: [{ path: PIPE, kind: 'tokens de l\'image' }], badge: { img: '336 × 336 px', vit: '576 × 1 024', proj: '576 × 4 096' },
      metrics: { 'Tokens image': '576', 'Suite lue par le LLM': '–', 'Poids entraînés': '–' } },
    { name: '<image> devient 576 tokens', text: 'Le prompt de LLaVA s\'écrit « USER: &lt;image&gt; question ASSISTANT: ». Avant d\'entrer dans le LLM, &lt;image&gt; est remplacé par les 576 vecteurs projetés, posés tels quels au milieu du texte : une simple mise bout à bout. Si le texte fait 40 tokens (chiffre inventé : 30 avant l\'image, 10 après), le LLM lit une seule suite de 30 + 576 + 10 = <b>616 tokens</b>.',
      show: ['tu', 'timg', 'tq', 'ta', 'seq'],
      chart: { seq: [...block(0, 30, 'blue'), ...block(30, 606, 'green'), ...block(606, 616, 'blue'), say(318, 0.44, '576 tokens de l\'image', 'green'), say(15, 0.95, '30', 'blue'), say(611, 0.95, '10', 'blue')] },
      metrics: { 'Suite lue par le LLM': '30 + 576 + 10 = 616' } },
    { name: 'Aucun résumé : tous les patches passent', text: 'Le Q-Former de BLIP-2 résumait l\'image en 32 tokens : peu cher, mais ce qui ne tient pas dans 32 vecteurs est perdu avant le LLM. LLaVA ne résume rien : chaque patch devient un token. Cela fait 256 tokens pour le premier LLaVA (224 px, 16 × 16 patches) et 576 pour LLaVA-1.5 : <b>18 fois</b> plus que le Q-Former.',
      show: ['cost'], chart: { cost: bars(BRIDGES) },
      metrics: { 'Tokens image': '576 contre 32', 'Suite lue par le LLM': '–' } },
    { name: 'La facture dans la fenêtre', text: 'Ces tokens occupent la fenêtre du LLM, le nombre maximal de tokens qu\'il lit. LLaVA-1.5 s\'entraîne sur des suites de 2 048 tokens : l\'image en prend 576, soit 28 %, et il en reste <b>1 472</b> pour le texte. LLaVA-NeXT coupe une grande image en 2 × 2 tuiles plus une vue d\'ensemble (<i>AnyRes</i>) : 5 × 576 = 2 880 tokens, plus que ces 2 048. Dans une fenêtre de 32 768 tokens, c\'est 9 %.',
      show: ['cost'], chart: { cost: [...bars([...BRIDGES, [4, 2880, 'AnyRes 2 × 2']]), { seg: [[0.4, 2048], [4.6, 2048]], dash: true }, say(0.5, 2200, 'fenêtre de 2 048 tokens', 'ink', 'start')] },
      metrics: { 'Tokens image': '576, ou 2 880', 'Suite lue par le LLM': '2 048 au plus' } },
    { name: 'Stage 1 : aligner le projector', text: 'Le ViT et le LLM arrivent déjà entraînés ; le projector part de poids tirés au hasard. Stage 1 : on gèle le ViT et le LLM (leurs poids ne bougent plus) et seul le projector apprend, sur 558 000 paires image-légende. La consigne est celle d\'un LLM ordinaire : prédire le mot suivant de la légende, placée après les tokens de l\'image. Quelques heures suffisent, selon le dépôt.',
      show: [...PIPE, 'data'], state: { proj: 'hot' }, badge: { vit: 'gelé', llm: 'gelé', proj: 'entraîné', data: '558 000 légendes' },
      metrics: { 'Tokens image': '576', 'Suite lue par le LLM': 'légende', 'Poids entraînés': 'projector seul' } },
    { name: 'Stage 2 : visual instruction tuning', text: 'Après le stage 1, le modèle sait légender, pas dialoguer. Stage 2 : on dégèle le LLM (en entier, ou avec LoRA, de petites matrices ajoutées à ses poids) et on l\'entraîne avec le projector sur <b>158 000</b> tours question-réponse à propos d\'images. La loss ne change pas : prédire le mot suivant de la réponse. Le dépôt compte environ 20 heures sur 8 GPU A100.',
      show: [...PIPE, 'data'], state: { proj: 'hot', llm: 'hot' }, badge: { vit: 'souvent gelé', llm: 'entraîné', proj: 'entraîné', data: '158 000 tours' },
      metrics: { 'Suite lue par le LLM': 'question, réponse', 'Poids entraînés': 'projector + LLM' } },
    { name: 'Des tours écrits sans voir l\'image', text: 'Personne n\'a écrit ces dialogues à la main. Pour chaque image du jeu COCO, on envoie à GPT-4, qui ne lit ici que du texte, ses 5 légendes écrites par des humains et la liste de ses objets avec leurs boîtes (<i>bounding boxes</i>). On lui demande trois sortes de tours : une conversation, une description détaillée, une question de raisonnement avec sa réponse. GPT-4 ne voit jamais l\'image : il invente parfois un détail plausible, et ce bruit entre dans les données.',
      show: ['img', 'coco', 'gpt', 'kinds'], badge: { gpt: 'ne voit pas l\'image', coco: '5 légendes' }, flow: [{ path: ['coco', 'gpt', 'kinds'], kind: 'tokens de texte' }],
      metrics: { 'Tokens image': '–', 'Suite lue par le LLM': '–', 'Poids entraînés': '–' } },
    { name: 'Pourquoi le plus simple a gagné', text: 'Le pont de LLaVA compte 1 024 × 4 096 + 4 096 + 4 096 × 4 096 + 4 096 = <b>20 979 712</b> poids, environ 21 millions (le dépôt arrondit à 22), contre 188 millions pour le Q-Former. Une seule loss du début à la fin, et changer de LLM ne demande que de réentraîner ce pont. Le prix, 576 tokens au lieu de 32, a cessé de compter quand les fenêtres sont passées à 32 000 tokens et plus.',
      show: ['cmp'], cells: { cmp: { '1,1': 'ok', '1,2': 'ok', '2,1': 'hot', '2,2': 'hot' } },
      metrics: { 'Tokens image': '576 contre 32', 'Poids entraînés': 'pont : ≈ 21 M' } },
  ],
}
}
