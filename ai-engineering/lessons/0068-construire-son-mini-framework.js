// The scene of the lesson: one training step followed through the pieces of the repo's mini framework
// (Module, Linear, ReLU, Sequential, MSELoss, SGD, Dropout), with the rules of its code:
// Linear.forward w·x + b; Linear.backward adds grad × input to its weight's cell, grad to its bias's cell, and passes grad × w back;
// ReLU passes the gradient where its input was positive; MSELoss.backward 2(p − t)/n; SGD value −= lr × grad.
// The network and its numbers are an invented example: Sequential(Linear(1,1), ReLU, Linear(1,1)), x = 2, target 1,
// w1 = 0.5, b1 = 1, w2 = 1.5, b2 = 0, lr = 0.025. Forward 2 → 2 → 3, loss 4; gradients 12, 6, 8, 4;
// after the step 0.2, 0.85, 1.3, −0.1, prediction 1.525, loss 0.2756; the next gradient of w2 is 1.05 × 1.25 = 1.3125.
// The dropout example of the last step is invented too: [2, 1, 3, 4] with p = 0.5, survivors × 1/(1 − p) = × 2.
// The modules are chips (they are names in code), what travels between two of them is written on their link,
// and the list the optimizer receives is the table below: one line per parameter, its value and its gradient.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const table = (values, grads) => ({ params: [['', 'valeur', 'grad'], ...['w₁', 'b₁', 'w₂', 'b₂'].map((p, n) => [p, values[n], grads[n]])] })
const V0 = [0.5, 1, 1.5, 0], V1 = [0.2, 0.85, 1.3, -0.1], NONE = [0, 0, 0, 0]
const CHAIN = ['l1', 'relu', 'l2', 'loss'], ALL = [...CHAIN, 'params', 'sgd']
const FWD = { 'l1>relu': '2', 'relu>l2': '2', 'l2>loss': '3' }
const go = (...path) => [{ path, kind: 'valeurs (forward)' }], back = (...path) => [{ path, kind: 'gradients (backward)' }]
window.SCENE = {
  nodes: {
    l1: { at: P(0, 0), kind: 'token', text: 'Linear', label: 'w₁, b₁' },
    relu: { at: P(2.4, 0), kind: 'token', text: 'ReLU' },
    l2: { at: P(4.8, 0), kind: 'token', text: 'Linear', label: 'w₂, b₂' },
    loss: { at: P(7.2, 0), kind: 'token', text: 'MSELoss', color: 'grey' },
    params: { at: P(2.2, 6.4), kind: 'matrix', cw: 76, rows: table(V0, NONE).params, label: 'parameters()' },
    sgd: { at: P(6.8, 4.7), kind: 'token', text: 'SGD', color: 'yellow', label: 'optimizer' },
    dropout: { at: P(3.6, 0.6), kind: 'token', text: 'Dropout(0.5)' },
    drop: { at: P(3.6, 5), kind: 'matrix', cw: 62, rows: [['entrée', 2, 1, 3, 4], ['train()', 4, 0, 6, 0], ['eval()', 2, 1, 3, 4]], label: 'ce que Dropout laisse sortir' },
  },
  links: [['l1', 'relu'], ['relu', 'l2'], ['l2', 'loss'], ['sgd', 'params']],
  metrics: ['Appel', 'Prédiction', 'Loss'],
  legend: { 'valeurs (forward)': '#1d5fbf', 'gradients (backward)': '#2e7d32' },
  steps: [
    { name: 'Trois pièces, une seule forme', text: 'Un réseau est fait de pièces : une couche <i>Linear</i> (w × entrée + b), une activation <i>ReLU</i> (garde un nombre positif, remplace un négatif par 0), une <i>loss</i> (la note de l\'erreur). Un <i>framework</i>, la boîte à outils qui les assemble, leur donne à toutes la même forme, le <b>Module</b> : forward() calcule la sortie, backward() fait remonter le gradient, parameters() donne ses poids. <i>Sequential</i> les met en file, et il est lui-même un Module.',
      show: CHAIN, badge: { relu: 'Sequential' },
      metrics: { Appel: '–', 'Prédiction': '–', Loss: '–' } },
    { name: 'parameters() : une liste à plat', text: 'Sequential demande ses paramètres à chaque module et les met bout à bout : w₁ et b₁ du premier Linear, w₂ et b₂ du second. ReLU n\'en a aucun. Chaque ligne a deux cases : la valeur, et le gradient (la pente de la loss par rapport à ce paramètre), à 0 pour l\'instant. L\'<i>optimizer</i>, ici SGD, ne reçoit que cette liste : il ne sait rien de l\'architecture. Les valeurs sont un exemple inventé.',
      show: ALL, cut: ['sgd>params'], cells: { params: { '1,1': 'on', '2,1': 'on', '3,1': 'on', '4,1': 'on' } }, state: { l1: 'on', l2: 'on' },
      metrics: { Appel: 'parameters()' } },
    { name: 'forward() : de gauche à droite', text: 'Entrée x = 2, cible 1. Linear : 0,5 × 2 + 1 = 2. ReLU : 2 est positif, il passe. Linear : 1,5 × 2 + 0 = <b>3</b>. MSELoss : (3 − 1)² = <b>4</b>. Sequential.forward() n\'est qu\'une boucle : la sortie d\'un module est l\'entrée du suivant. Chaque module garde en mémoire ce qu\'il a reçu : il en aura besoin au retour.',
      show: ALL, cut: ['sgd>params'], link: FWD, badge: { l1: 'x = 2', loss: 'loss 4' }, flow: go('l1', 'relu', 'l2', 'loss'),
      metrics: { Appel: 'forward()', 'Prédiction': '3', Loss: ['4', 'bad'] } },
    { name: 'backward() : la loss ouvre le retour', text: 'Le retour part de la loss : sa pente vaut 2 × (prédiction − cible) = 2 × (3 − 1) = <b>4</b>. Le second Linear reçoit ce 4 et fait deux choses. Il range ses propres gradients : 4 × son entrée = 4 × 2 = <b>8</b> pour w₂, et <b>4</b> pour b₂. Puis il passe au module d\'avant 4 × w₂ = 4 × 1,5 = <b>6</b>.',
      show: ALL, cut: ['sgd>params'], link: { 'l1>relu': '2', 'relu>l2': '← 6', 'l2>loss': '← 4' }, lit: ['relu>l2', 'l2>loss'], badge: { l1: 'x = 2', loss: 'loss 4' }, state: { l2: 'ok' },
      rows: table(V0, [0, 0, 8, 4]), cells: { params: { '3,2': 'ok', '4,2': 'ok' } }, flow: back('loss', 'l2', 'relu'),
      metrics: { Appel: 'backward()' } },
    { name: 'backward() : jusqu\'au début', text: 'ReLU avait laissé passer un nombre positif : il laisse passer le gradient, 6. S\'il avait mis 0 à l\'aller, il renverrait 0. Le premier Linear range 6 × x = 6 × 2 = <b>12</b> pour w₁ et <b>6</b> pour b₁. Sequential.backward() est la même boucle que forward(), dans l\'autre sens. La colonne grad est pleine.',
      show: ALL, cut: ['sgd>params'], link: { 'l1>relu': '← 6', 'relu>l2': '← 6', 'l2>loss': '← 4' }, lit: ['l1>relu'], badge: { l1: 'x = 2', loss: 'loss 4' }, state: { l1: 'ok', relu: 'ok' },
      rows: table(V0, [12, 6, 8, 4]), cells: { params: { '1,2': 'ok', '2,2': 'ok' } }, flow: back('l2', 'relu', 'l1') },
    { name: 'step() : l\'optimizer corrige', text: 'SGD parcourt la liste et applique la même règle à chaque ligne : valeur ← valeur − <i>learning rate</i> × grad. Avec un learning rate (la taille du pas) de 0,025 : w₁ = 0,5 − 0,025 × 12 = <b>0,2</b> ; b₁ = 0,85 ; w₂ = 1,3 ; b₂ = −0,1. Il n\'a regardé aucun module, seulement la liste.',
      show: ALL, link: { 'sgd>params': 'step()' }, lit: ['sgd>params'], state: { sgd: 'on' },
      rows: table(V1, [12, 6, 8, 4]), cells: { params: { '1,1': 'on', '2,1': 'on', '3,1': 'on', '4,1': 'on' } },
      metrics: { Appel: 'step()' } },
    { name: 'zero_grad() : vider avant de recommencer', text: 'Un nouveau forward avec ces valeurs donne 1,525 : la loss tombe de 4 à <b>0,28</b>. Avant le backward suivant, zero_grad() remet la colonne grad à 0. Il le faut, parce que chaque module <b>ajoute</b> à sa case au lieu de l\'écraser. Sans zero_grad(), w₂ afficherait 8 + 1,3125 = 9,3125 au lieu de 1,3125 : le vieux gradient fausserait le pas.',
      show: ALL, link: { 'l1>relu': '1,25', 'relu>l2': '1,25', 'l2>loss': '1,525', 'sgd>params': 'zero_grad()' }, badge: { l1: 'x = 2', loss: 'loss 0,28' }, state: { sgd: 'on' },
      rows: table(V1, NONE), cells: { params: { '1,2': 'hot', '2,2': 'hot', '3,2': 'hot', '4,2': 'hot' } }, flow: go('l1', 'relu', 'l2', 'loss'),
      metrics: { Appel: 'zero_grad()', 'Prédiction': '1,525', Loss: ['0,28', 'good'] } },
    { name: 'train() et eval() : deux modes', text: 'Certains modules changent de comportement entre l\'entraînement et l\'évaluation. <i>Dropout</i>(0,5) en mode train() met chaque nombre à 0 avec une chance sur deux et double les survivants, pour que la moyenne ne bouge pas : [2, 1, 3, 4] devient ici [4, 0, 6, 0], moyenne 2,5 dans les deux cas. En mode eval() il laisse tout passer. model.train() et model.eval() règlent ce drapeau sur tous les modules d\'un coup.',
      show: ['dropout', 'drop'], cells: { drop: { '1,2': 'hot', '1,4': 'hot', '1,1': 'on', '1,3': 'on' } },
      metrics: { Appel: 'train() / eval()', 'Prédiction': '–', Loss: '–' } },
  ],
}
}
