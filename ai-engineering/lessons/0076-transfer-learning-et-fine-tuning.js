// The scene of the lesson: a network trained on ImageNet is reused for a task of 3 classes.
// From the repo's lesson: the stages of ResNet-18 (conv1, layer1 to layer4, fc), freezing the backbone and replacing the head,
// one learning rate per stage (base 0.001 for the head, each stage below at 0.3 × the one above: 0.3, 0.09, 0.027, 0.0081, 0.00243
// times the base, so 0.00000243 for conv1), unfreezing one stage per epoch from the end, the table of recipes,
// about 2 000 GPU-hours for a ResNet-50 on ImageNet, and about 86 % (head alone) and 93 % (fine-tuned) on CIFAR-10.
// Invented here: the task (rayure, fissure, bonne), the edge filter and the 4 features drawn (so a head of 4 × 3 + 3 = 15 weights),
// the gradient of 5 on the filter's weight 2 (2 − 0.1 × 5 = 1.5 ; 2 − 0.00000243 × 5 = 1.99999), the failed fine-tuning at 74 %,
// and keeping each stage's own rate during the progressive unfreezing.
// The picture: the backbone is one of its filters (numbers between brackets), the features a column of numbers, the head its neurons;
// then the learning rate of each stage as bars. Grey is frozen, green is training, red is damaged.
// P(column, row): a place on screen, columns to the right and rows downwards.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const STAGES = ['conv1', 'layer1', 'layer2', 'layer3', 'layer4', 'tête']
const RATES = [0.00243, 0.0081, 0.027, 0.09, 0.3, 1]
const SHOWN = ['0,002', '0,008', '0,027', '0,09', '0,3', '1']
const names = (list) => list.map((n, i) => ({ text: [i + 1, -0.1], label: n }))
// the stages from `from` on are training, at their own rate; the others are frozen
const rates = (from) => [...STAGES.map((_, i) => (i >= from ? { bar: [i + 1, RATES[i]], width: 0.5, color: 'green', label: SHOWN[i] } : { text: [i + 1, 0.06], label: 'gelé', color: 'grey' })), ...names(STAGES)]
const say = (label, color = 'ink') => ({ text: [0.7, 0.88], label, color, anchor: 'start' })
const FILTER = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
const head = (r, label) => ({ at: P(2.5, r), kind: 'neuron', size: 0.7, label })
const HEAD = ['h1', 'h2', 'h3'], BODY = ['filt', 'feat']
const training = { h1: 'ok', h2: 'ok', h3: 'ok' }
window.SCENE = {
  nodes: {
    rate: { at: P(0, 0), kind: 'chart', w: 9, h: 5, x: [0.4, 6.6], y: [0, 1.2], ticks: { y: [0.5, 1] }, axes: { y: '× le LR de base' }, draw: [] },
    acc: { at: P(0, 0), kind: 'chart', w: 9, h: 5, x: [0.4, 3.6], y: [0, 115], ticks: { y: [50, 100] }, axes: { y: 'accuracy, %' }, draw: [] },
    filt: { at: P(-1.7, -1.5), kind: 'matrix', cw: 46, size: 1.2, rows: FILTER, label: 'backbone : un filtre' },
    feat: { at: P(0.55, -1.25), kind: 'matrix', cw: 52, size: 1.2, rows: [[0.9], [0.1], [0.7], [0.3]], label: 'features' },
    old: { at: P(2.5, -2.1), kind: 'neuron', size: 1.1, label: '1 000 classes' },
    h1: head(-4.1, 'rayure'), h2: head(-2.1, 'fissure'), h3: head(-0.1, 'bonne'),
    table: { at: P(0, -1.2), kind: 'matrix', cw: 138, rows: [['tes images', 'domaine', 'recette'], ['moins de 1 000', 'proche', 'tête seule'], ['1 000 à 10 000', 'proche', 'geler 2 ou 3 étages'], ['10 000 à 100 000', 'tous', 'tout, un LR par étage'], ['plus de 100 000', 'loin', 'tout, ou de zéro']], label: 'proche : des photos ordinaires, comme ImageNet' },
  },
  links: [['filt', 'feat'], ['feat', 'old'], ['feat', 'h1'], ['feat', 'h2'], ['feat', 'h3']],
  legend: { 'gelé': '#e4e4e4', 's\'entraîne': '#cfe8cf', 'abîmé': '#f4c4bb' },
  metrics: ['Backbone', 'Ce qui s\'entraîne', 'LR des premiers filtres'],
  steps: [
    { name: 'Un réseau déjà entraîné', text: 'Entraîner un ResNet-50 sur ImageNet (des photos rangées en 1 000 classes) coûte environ 2 000 heures de GPU, dit le dépôt. Ce travail se télécharge. Le <i>backbone</i> (le corps du réseau, ses filtres de convolution) a appris à voir des bords, puis des textures, puis des morceaux d\'objets. Il résume une photo en une liste de nombres, les <i>features</i>. La dernière couche, la <i>head</i> (la tête), en tire 1 000 notes. Le filtre et les 4 features dessinés sont un exemple inventé.',
      show: [...BODY, 'old'], badge: { filt: 'appris sur ImageNet' },
      metrics: { Backbone: 'pré-entraîné', 'Ce qui s\'entraîne': '–', 'LR des premiers filtres': '–' } },
    { name: 'Changer la tête', text: 'Ta tâche (inventée) : trier des photos de pièces en 3 classes, rayure, fissure, bonne. Les 1 000 notes d\'ImageNet ne te servent pas : on retire la tête et on en pose une neuve, tirée au hasard, à 3 sorties. Elle a un poids par feature et par classe, plus un biais par classe : 4 × 3 + 3 = <b>15</b> poids. Un vrai backbone sort des centaines de features, pas 4 ; la formule reste la même.',
      show: [...BODY, ...HEAD], state: { h1: 'on', h2: 'on', h3: 'on' }, badge: { h1: 'tête neuve', feat: '4 features' },
      metrics: { 'Ce qui s\'entraîne': '4 × 3 + 3 = 15 poids' } },
    { name: 'Feature extraction : backbone gelé', text: 'On <b>gèle</b> le backbone : ses poids ne reçoivent plus de gradient (<code>requires_grad = False</code>), le filtre reste tel quel. Seuls les 15 poids de la tête s\'entraînent : elle apprend quelles features déjà prêtes peser pour reconnaître une rayure. C\'est rapide, et c\'est la recette quand tu as peu d\'images. On dit aussi <i>linear probe</i>.',
      show: [...BODY, ...HEAD], state: training, badge: { filt: 'gelé : ne bouge pas', h1: 's\'entraîne' },
      metrics: { Backbone: 'gelé', 'Ce qui s\'entraîne': 'la tête : 15 poids', 'LR des premiers filtres': '0' } },
    { name: 'Tout dégeler d\'un coup : le filtre casse', text: 'Pour gagner plus, on dégèle le backbone : c\'est le <i>fine-tuning</i>. Rappel de la règle : poids ← poids − <i>learning rate</i> × gradient. Avec un learning rate (LR) de 0,1 partout et un gradient de 5 (inventé), le poids 2 du filtre devient 2 − 0,1 × 5 = <b>1,5</b> en un seul pas. Encore quelques pas et ce n\'est plus un filtre de bords : le réseau a oublié ce qu\'ImageNet lui avait appris. C\'est le <i>catastrophic forgetting</i>.',
      show: [...BODY, ...HEAD], state: training, rows: { filt: [[-1, 0, 1], [-2, 0, 1.5], [-1, 0, 1]] }, cells: { filt: { '1,2': 'hot' } }, badge: { filt: '2 − 0,1 × 5 = 1,5' },
      metrics: { Backbone: ['abîmé', 'bad'], 'Ce qui s\'entraîne': 'tout, au même LR', 'LR des premiers filtres': ['0,1', 'bad'] } },
    { name: 'Un learning rate par étage', text: 'Un ResNet-18 a six étages : conv1, layer1 à layer4, puis la tête. Les premiers tiennent ce qui sert partout (les bords) : ils doivent à peine bouger. Recette du dépôt : LR de base 0,001 pour la tête, et chaque étage prend <b>0,3 ×</b> le LR de l\'étage du dessus : 0,3, puis 0,09, 0,027, 0,0081, 0,0024 fois la base. Pour conv1 : 0,00000243. Le même poids 2, avec le même gradient 5, devient 2 − 0,00000243 × 5 = <b>1,99999</b> : le filtre de bords est sauf.',
      show: ['rate'], chart: { rate: [...rates(0), say('LR de base : 0,001')] },
      metrics: { Backbone: 'dégelé', 'Ce qui s\'entraîne': 'tout, un LR par étage', 'LR des premiers filtres': ['0,00000243', 'good'] } },
    { name: 'Dégel progressif', text: 'Autre prudence : dégeler un étage par <i>epoch</i> (un passage sur toutes les images), en partant de la fin. Epoch 0 : la tête et layer4. Epoch 1, dessinée ici : on ajoute layer3. Puis layer2, puis layer1. Les filtres du début ne bougent que lorsque la tête a cessé d\'envoyer de gros gradients. Ici chaque étage dégelé garde son LR d\'étage. À chaque dégel on recrée l\'<i>optimizer</i>, pour qu\'il reçoive les nouveaux poids.',
      show: ['rate'], chart: { rate: [...rates(3), say('epoch 1 : tête, layer4, layer3')] },
      metrics: { Backbone: 'dégelé en partie', 'Ce qui s\'entraîne': '3 étages sur 6', 'LR des premiers filtres': '0' } },
    { name: 'Choisir la recette', text: 'Combien geler ? Deux questions : combien d\'images as-tu, et ressemblent-elles aux photos d\'ImageNet ? Le dépôt donne ces repères. Pour 800 photos de pièces prises à l\'appareil photo : moins de 1 000, domaine proche, donc <b>la tête seule</b>. Des scanners médicaux ou des vues satellite sont un domaine lointain : il faut laisser plus d\'étages s\'adapter.',
      show: ['table'], cells: { table: { '1,*': 'ok' } }, badge: { table: '800 photos de pièces' },
      metrics: { Backbone: 'gelé', 'Ce qui s\'entraîne': 'la tête', 'LR des premiers filtres': '0' } },
    { name: 'Deux chiffres à imprimer', text: 'Note toujours l\'accuracy de la tête seule, ton plancher, puis celle après fine-tuning. Sur CIFAR-10 avec un ResNet-18, le dépôt annonce environ <b>86 %</b> puis <b>93 %</b>. Si le fine-tuning finit <b>sous</b> le plancher (74 %, chiffre inventé), tu as abîmé le backbone : LR trop fort, ou statistiques de BatchNorm déréglées par trop peu d\'images.',
      show: ['acc'], chart: { acc: [{ bar: [1, 86], width: 0.5, color: 'grey', label: '86 %' }, { bar: [2, 93], width: 0.5, color: 'green', label: '93 %' }, { bar: [3, 74], width: 0.5, color: 'red', label: '74 %' },
        { seg: [[0.4, 86], [3.6, 86]], dash: true, color: 'grey' }, { text: [3.6, 100], label: 'plancher : 86 %', color: 'grey', anchor: 'end' },
        ...[['tête seule', 1], ['fine-tuné', 2], ['fine-tuné, raté', 3]].map(([label, x]) => ({ text: [x, -10], label }))] },
      metrics: { Backbone: 'dégelé', 'Ce qui s\'entraîne': 'tout', 'LR des premiers filtres': 'à vérifier' } },
  ],
}
}
