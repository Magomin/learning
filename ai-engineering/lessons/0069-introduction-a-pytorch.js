// The scene of the lesson: autograd followed by hand on the formula of the repo's lesson, y = x ** 2 + 3 * x, z = y.sum(),
// whose gradient is 2x + 3. The repo draws x at random; x = [1, 2, −1] is an invented example.
// Forward: x² = [1, 4, 1], 3x = [3, 6, −3], y = [4, 10, −2], z = 12. Backward: every y gets 1, a and b get 1 each,
// x.grad = 2x·1 + 3·1 = [5, 7, 1]; a second backward without zeroing adds up to [10, 14, 2].
// The last step's count is the repo's: 784·256 + 256 + 256·128 + 128 + 128·10 + 10 = 235 146, recomputed.
// The function is its curve on a chart (the three values of x are three points, a gradient is the dashed tangent at a point);
// the tape is the table below: one line per recorded operation, its result, and the gradient that comes back to it.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const f = (x) => x * x + 3 * x
const XS = [[1, 'start', 0.25, -1.6], [2, 'end', -0.25, 0.6], [-1, 'start', 0.25, -1.5]]
// the three points, each with its label on the side the curve leaves free
const pts = (color, labels = []) => XS.flatMap(([x, anchor, dx, dy], n) => [{ dot: [x, f(x)], color, r: labels.length ? 6 : 4 }, ...(labels[n] ? [{ text: [x + dx, f(x) + dy], label: labels[n], color, anchor }] : [])])
const tangent = (x, k, d, color = 'green') => ({ seg: [[x - d, f(x) - k * d], [x + d, f(x) + k * d]], dash: true, color })
const SLOPES = [tangent(1, 5, 0.6), tangent(2, 7, 0.5), tangent(-1, 1, 0.8)]
const OPS = [['x', '1, 2, −1'], ['a = x ** 2', '1, 4, 1'], ['b = 3 * x', '3, 6, −3'], ['y = a + b', '4, 10, −2'], ['z = y.sum()', '12']]
// the tape with its first n lines written, and the gradients known so far (one per line, '' when not yet)
const tape = (n, grads = []) => ({ tape: [['opération', 'résultat', 'gradient'], ...OPS.map(([op, out], k) => (k < n ? [op, out, grads[k] || ''] : ['', '', '']))] })
const ONES = ['', '1, 1, 1', '1, 1, 1', '1, 1, 1', '1']
const row = (r, tint) => ({ [`${r},0`]: tint, [`${r},1`]: tint })
window.SCENE = {
  nodes: {
    plot: { at: P(0, 0), kind: 'chart', w: 8, h: 4.6, x: [-3.2, 2.8], y: [-4, 12], ticks: { x: [-1, 1, 2], y: [4, 10] }, axes: { x: 'x', y: 'y' }, label: 'y = x² + 3x',
      draw: [{ fn: f, color: 'ink' }] },
    tape: { at: P(0, 6.5), kind: 'matrix', cw: 112, rows: tape(1).tape, label: 'la tape' },
    loop: { at: P(0, 4.4), kind: 'matrix', cw: 200, label: 'un tour d\'entraînement',
      rows: [['mini framework', 'PyTorch'], ['optimizer.zero_grad()', 'optimizer.zero_grad()'], ['model.forward(x)', 'model(x)'], ['criterion(pred, t)', 'criterion(pred, t)'], ['model.backward(grad)', 'loss.backward()'], ['optimizer.step()', 'optimizer.step()']] },
  },
  metrics: ['Sur la tape', 'z', 'x.grad'],
  steps: [
    { name: 'Tu n\'écris plus backward()', text: 'Dans ton mini framework, chaque module avait son backward() écrit à la main. PyTorch n\'en demande aucun : tu écris seulement le calcul aller. Ici x est un <i>tensor</i> (un tableau de nombres) de trois valeurs, [1, 2, −1], créé avec requires_grad=True : « je voudrai le gradient par rapport à lui ». Le calcul sera y = x² + 3x, la courbe. La formule est celle du dépôt, les trois valeurs sont inventées.',
      show: ['plot', 'tape'], chart: { plot: [...[-1, 1, 2].map((x) => ({ seg: [[x, 0], [x, f(x)]], dash: true, color: 'grey' })), ...[-1, 1, 2].map((x) => ({ dot: [x, 0], color: 'blue', r: 5 }))] }, cells: { tape: row(1, 'on') },
      metrics: { 'Sur la tape': '0 opération', z: '–', 'x.grad': '–' } },
    { name: 'Chaque opération s\'écrit sur la tape', text: 'y = x ** 2 + 3 * x s\'exécute tout de suite, valeur par valeur : x² donne [1, 4, 1], 3x donne [3, 6, −3], leur somme [4, 10, −2]. En même temps PyTorch note chaque opération, dans l\'ordre, avec ce qu\'elle a reçu. Cette liste est la <i>tape</i> (la bande d\'enregistrement), et le mécanisme s\'appelle <i>autograd</i>.',
      show: ['plot', 'tape'], chart: { plot: pts('blue', ['y = 4', 'y = 10', 'y = −2']) }, rows: tape(4), cells: { tape: { ...row(2, 'on'), ...row(3, 'on'), ...row(4, 'on') } },
      metrics: { 'Sur la tape': '3 opérations' } },
    { name: 'sum : un seul nombre au bout', text: 'z = y.sum() = 4 + 10 − 2 = <b>12</b>. backward() part toujours d\'un seul nombre ; pendant un entraînement, ce nombre est la <i>loss</i>. Quatre opérations sont maintenant sur la tape.',
      show: ['plot', 'tape'], chart: { plot: [...pts('blue', ['4', '10', '−2']), { text: [-3.1, 10.2], label: 'z = 12', color: 'blue', anchor: 'start' }] }, rows: tape(5), cells: { tape: row(5, 'on') },
      metrics: { 'Sur la tape': '4 opérations', z: '12' } },
    { name: 'backward() relit la tape à l\'envers', text: 'z.backward() part de la dernière ligne avec 1 et remonte. sum : chaque y compte une fois dans z, donc chaque y reçoit <b>1</b>. L\'addition y = a + b passe ce 1 tel quel à a et à b. Tu n\'as écrit aucun backward() : chaque opération de PyTorch connaît déjà sa dérivée.',
      show: ['plot', 'tape'], chart: { plot: pts('blue') }, rows: tape(5, ONES), cells: { tape: { '5,2': 'ok', '4,2': 'ok', '3,2': 'ok', '2,2': 'ok' } } },
    { name: 'x.grad = 2x + 3', text: 'Restent les deux opérations qui ont lu x. a = x² : dérivée 2x, soit [2, 4, −2]. b = 3x : dérivée 3, soit [3, 3, 3]. x a servi deux fois, ses deux gradients s\'additionnent : x.grad = [<b>5, 7, 1</b>]. C\'est bien 2x + 3, la pente de la courbe en chaque point : raide en x = 2, presque plate en x = −1.',
      show: ['plot', 'tape'], chart: { plot: [...SLOPES, ...pts('green', ['pente 5', 'pente 7', 'pente 1'])] }, rows: tape(5, ['5, 7, 1', ...ONES.slice(1)]), cells: { tape: { '1,2': 'ok' } },
      metrics: { 'x.grad': ['5, 7, 1', 'good'] } },
    { name: 'Les gradients s\'accumulent', text: 'Tu refais le même calcul et tu rappelles backward() : x.grad ne vaut pas [5, 7, 1] mais [<b>10, 14, 2</b>]. Comme dans ton mini framework, backward() ajoute à ce qui est déjà là. En x = 2 il annonce 14 alors que la pente est 7. D\'où optimizer.zero_grad() avant chaque backward : même ligne, même raison.',
      show: ['plot', 'tape'], chart: { plot: [...SLOPES, tangent(2, 14, 0.32, 'red'), ...pts('green'), { text: [1.6, 11], label: 'dit 14', color: 'red', anchor: 'end' }, { text: [2.75, 6.4], label: 'pente 7', color: 'green', anchor: 'end' }] }, rows: tape(5, ['10, 14, 2', ...ONES.slice(1)]), cells: { tape: { '1,2': 'hot' } },
      metrics: { 'x.grad': ['10, 14, 2', 'bad'] } },
    { name: 'no_grad : aucune tape', text: 'Pour évaluer un modèle, tu ne veux que le résultat. Sous « with torch.no_grad(): » le calcul donne les mêmes valeurs, mais rien n\'est noté : pas de tape, moins de mémoire, et backward() n\'a plus rien à relire. Ce n\'est pas model.eval(), qui règle Dropout et BatchNorm : en évaluation on met les deux.',
      show: ['plot', 'tape'], chart: { plot: pts('blue', ['4', '10', '−2']) }, rows: { tape: [['opération', 'résultat', 'gradient'], ['x', '1, 2, −1', '–'], ['–', '–', '–'], ['–', '–', '–'], ['–', '–', '–'], ['z', '12', '–']] }, cells: { tape: row(5, 'on') },
      metrics: { 'Sur la tape': '0 opération', 'x.grad': '–' } },
    { name: 'Les cinq mêmes lignes', text: 'Un tour d\'entraînement PyTorch a les cinq lignes de ton mini framework. Une seule change vraiment : loss.backward() remplace tous tes backward() écrits à la main, grâce à la tape. Le reste est sous le capot : les calculs tournent en C++ ou sur GPU (la carte graphique), sur un paquet entier d\'exemples à la fois. Le réseau du dépôt (784 → 256 → 128 → 10) a 235 146 paramètres : model.parameters() les donne tous à l\'optimizer.',
      show: ['loop'], cells: { loop: { '4,0': 'ok', '4,1': 'ok' } },
      metrics: { 'Sur la tape': '–', z: '–' } },
  ],
}
}
