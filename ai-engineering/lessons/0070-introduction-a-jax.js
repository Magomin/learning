// The scene of the lesson: the three transformations of JAX (grad, vmap, jit), each one a function that takes a function.
// From the repo's lesson: f(x) = x², jax.grad(f)(3.0), jax.grad(jax.grad(f)), vmap(grad(loss)) for per-example gradients,
// the first jit call that traces and compiles, print() that runs only during tracing.
// Invented here, and recomputed: the loss (w·x − y)² with x = 2, y = 10, w = 3 (loss 16, gradient 2(w·x − y)·x = −16,
// learning rate 0.05 → w = 3.8, loss 5.76); the batch (1, 5), (2, 10), (3, 15) (predictions 3, 6, 9; gradients −4, −16, −36; mean −18.67);
// the timings (20 ms a call without jit; 100 ms then 2 ms with jit: 5 calls 100 against 108 ms, 6 calls 120 against 110, 1000 calls 20 000 against 2 098).
// The three tokens are the transformations, lit when the step uses them. A function is its curve; blue is what grad returns;
// the batch is a matrix (its first row is the header); a call's duration is a bar: grey without jit, red the compiling call, green the compiled ones.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const f = (x) => x * x, L = (w) => (2 * w - 10) ** 2
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const T = ['grad', 'vmap', 'jit']
const HEAD = ['x', 'y', 'w · x', 'gradient']
const CALLS = [1, 2, 3, 4, 5, 6]
const plain = CALLS.map((k) => ({ bar: [k - 0.2, 20], width: 0.34, color: 'grey' }))
const jitted = CALLS.map((k) => ({ bar: [k + 0.2, k === 1 ? 100 : 2], width: 0.34, color: k === 1 ? 'red' : 'green', label: k === 1 ? '100 ms' : '2' }))
window.SCENE = {
  nodes: {
    grad: { at: P(-1.5, 0), kind: 'token', text: 'grad' },
    vmap: { at: P(0, 0), kind: 'token', text: 'vmap' },
    jit: { at: P(1.5, 0), kind: 'token', text: 'jit' },
    fx: { at: P(0, 5.8), kind: 'chart', w: 8, h: 4.4, x: [0, 4.3], y: [0, 13], ticks: { x: [1, 2, 3, 4], y: [2, 6, 9] }, axes: { x: 'x' },
      draw: [{ curve: Array.from({ length: 41 }, (_, i) => [i * 3.2 / 40, f(i * 3.2 / 40)]), color: 'ink' }, say(2.5, 10.8, 'f(x) = x²', 'ink', 'end')] },
    lw: { at: P(0, 5.8), kind: 'chart', w: 8, h: 4.4, x: [1.8, 7.4], y: [0, 24], ticks: { x: [3, 3.8, 5], y: [5.76, 16] }, axes: { x: 'poids w', y: 'loss' },
      draw: [{ curve: Array.from({ length: 41 }, (_, i) => [2.7 + i * 3.3 / 40, L(2.7 + i * 3.3 / 40)]), color: 'ink' }] },
    batch: { at: P(0, 4.6), kind: 'matrix', cw: 84, rows: [HEAD, ['', '', '', ''], ['', '', '', ''], ['', '', '', '']], label: 'le batch, avec w = 3' },
    time: { at: P(0, 5.8), kind: 'chart', w: 8, h: 4.4, x: [0.4, 8.4], y: [0, 140], ticks: { x: CALLS, y: [20, 100] }, axes: { x: 'appel', y: 'ms par appel' } },
  },
  legend: { 'ce que grad renvoie': '#1d5fbf', 'sans jit': '#e4e4e4', 'appel qui compile': '#f4c4bb', 'appel compilé': '#cfe8cf' },
  metrics: ['Tu écris', 'JAX te rend', 'Résultat'],
  steps: [
    { name: 'Tout part d\'une fonction', text: 'Dans PyTorch, le gradient (la pente de la loss, vu en leçon « Descente de gradient ») est rangé dans le tensor après <code>backward()</code>. <b>JAX</b> fait autrement : tu écris une fonction Python ordinaire, et JAX la <b>transforme</b> en une autre fonction. Prenons f(x) = x² : f(3) = 9. Trois transformations suffisent à tout : <i>grad</i>, <i>vmap</i>, <i>jit</i>.',
      show: [...T, 'fx'], chart: { fx: [{ dot: [3, 9], color: 'ink' }, say(3.15, 8.2, 'f(3) = 9', 'ink')] },
      metrics: { 'Tu écris': 'f(x) = x²', 'JAX te rend': '–', 'Résultat': 'f(3) = 9' } },
    { name: 'grad rend une fonction', text: '<code>jax.grad(f)</code> ne calcule pas un nombre : il renvoie une <b>nouvelle fonction</b>, celle qui donne la pente de f en chaque point. Pour x², c\'est 2x. Tu l\'appelles comme n\'importe quelle fonction : <code>jax.grad(f)(3.0)</code> = 2 × 3 = <b>6</b>. Pas de <code>backward()</code>, rien de rangé dans un tensor.',
      show: [...T, 'fx'], state: { grad: 'on' },
      chart: { fx: [{ curve: [[0, 0], [4.3, 8.6]], color: 'blue' }, say(4.28, 10, 'grad(f) : 2x', 'blue', 'end'), { dot: [3, 9], color: 'ink', r: 4 }, { dot: [3, 6], color: 'blue' }, say(3.1, 4.6, 'pente 6', 'blue')] },
      metrics: { 'Tu écris': 'grad(f)', 'JAX te rend': 'la fonction 2x', 'Résultat': 'grad(f)(3) = 6' } },
    { name: 'grad de grad', text: 'Puisque <code>grad(f)</code> est une fonction, on peut lui appliquer <code>grad</code> à nouveau : <code>jax.grad(jax.grad(f))</code> est la pente de 2x, c\'est-à-dire la constante <b>2</b>. Les transformations s\'emboîtent : c\'est toute l\'idée de JAX.',
      show: [...T, 'fx'], state: { grad: 'on' },
      chart: { fx: [{ curve: [[0, 0], [4.3, 8.6]], color: 'blue' }, say(4.28, 10, 'grad(f) : 2x', 'blue', 'end'), { curve: [[0, 2], [4.3, 2]], color: 'blue', dash: true }, say(4.28, 3.6, 'grad(grad(f)) : 2', 'blue', 'end'), { dot: [3, 2], color: 'blue' }] },
      metrics: { 'Tu écris': 'grad(grad(f))', 'JAX te rend': 'la fonction 2', 'Résultat': '2 partout' } },
    { name: 'Un pas d\'entraînement', text: 'Vraie loss, exemple inventé : loss(w) = (w × x − y)², avec x = 2, y = 10 et le poids w = 3. Loss : (6 − 10)² = 16. <code>grad(loss)(w)</code> donne 2 × (6 − 10) × 2 = <b>−16</b>. Avec un <i>learning rate</i> (la taille du pas) de 0,05 : 3 − 0,05 × (−16) = <b>3,8</b>. La fonction renvoie un <b>nouveau</b> w ; l\'ancien vaut toujours 3 : en JAX rien n\'est modifié sur place.',
      show: [...T, 'lw'], state: { grad: 'on' },
      chart: { lw: [{ seg: [[2.7, 20.8], [3.4, 9.6]], dash: true, color: 'blue' }, say(3.05, 21.5, 'pente −16', 'blue'), { seg: [[3.8, 16], [3.8, 5.76]], dash: true, color: 'grey' }, { arrow: [[3, 16], [3.8, 16]], color: 'ink', label: '+0,8' }, { dot: [3, 16], color: 'grey', r: 5 }, { dot: [3.8, 5.76], color: 'ink', label: 'nouveau w = 3,8' }] },
      metrics: { 'Tu écris': 'grad(loss)', 'JAX te rend': 'la pente en w', 'Résultat': 'w : 3 → 3,8' } },
    { name: 'vmap : d\'un exemple à un batch', text: 'Tu as écrit la prédiction pour <b>un</b> exemple : w × x. <code>jax.vmap</code> rend la même fonction pour tout un <i>batch</i> (un paquet d\'exemples) d\'un coup, sans boucle <code>for</code>. On lui dit quoi parcourir : les x, pas w, qui est partagé. Avec w = 3 et x = 1, 2, 3 : <b>3, 6, 9</b>.',
      show: [...T, 'batch'], state: { vmap: 'on' },
      rows: { batch: [HEAD, [1, 5, 3, ''], [2, 10, 6, ''], [3, 15, 9, '']] }, cells: { batch: { '*,2': 'on' } },
      metrics: { 'Tu écris': 'vmap(predict)', 'JAX te rend': 'predict par batch', 'Résultat': '3, 6, 9' } },
    { name: 'vmap(grad) : un gradient par exemple', text: 'On emboîte : <code>vmap(grad(loss))</code> donne le gradient de <b>chaque</b> exemple, 2 × (w × x − y) × x. Ligne 1 : 2 × (3 − 5) × 1 = −4. Ligne 2 : −16. Ligne 3 : 2 × (9 − 15) × 3 = −36. L\'entraînement habituel n\'en garde que la moyenne, −18,67 ; ici tu vois quel exemple tire le plus fort. Une ligne en JAX, un bricolage en PyTorch.',
      show: [...T, 'batch'], state: { grad: 'on', vmap: 'on' },
      rows: { batch: [HEAD, [1, 5, 3, -4], [2, 10, 6, -16], [3, 15, 9, -36]] }, cells: { batch: { '*,3': 'on' } },
      metrics: { 'Tu écris': 'vmap(grad(loss))', 'JAX te rend': '1 gradient / exemple', 'Résultat': '−4, −16, −36' } },
    { name: 'Sans jit : Python relit tout', text: 'Un pas d\'entraînement est la même fonction appelée des milliers de fois. Sans rien faire, Python la relit ligne par ligne à chaque appel : disons <b>20 ms</b> par appel (chiffre inventé pour l\'exemple). Six appels : 120 ms.',
      show: [...T, 'time'], chart: { time: [...plain, say(4.6, 40, 'sans jit : 20 ms à chaque appel', 'grey', 'middle')] },
      metrics: { 'Tu écris': 'step(w, x, y)', 'JAX te rend': '–', 'Résultat': '6 appels : 120 ms' } },
    { name: 'jit : lent une fois, rapide ensuite', text: '<code>jax.jit(step)</code> rend une version <b>compilée</b>. Au premier appel JAX <i>trace</i> la fonction (il note la suite d\'opérations, sans les vrais chiffres) et la compile : 100 ms, plus lent que sans jit. Les appels suivants sautent Python : 2 ms. Six appels : 100 + 5 × 2 = <b>110 ms</b> contre 120. Sur 1 000 appels : 2 098 ms contre 20 000.',
      show: [...T, 'time'], state: { jit: 'on' }, chart: { time: [...plain, ...jitted] },
      metrics: { 'Tu écris': 'jit(step)', 'JAX te rend': 'step compilée', 'Résultat': ['6 appels : 110 ms', 'good'] } },
    { name: 'Le prix : une fonction pure', text: 'Seul le premier appel exécute ton code Python. Un <code>print()</code> dans la fonction ne s\'affiche donc qu\'<b>une fois</b>. Un <code>if x &gt; 0</code> sur une donnée échoue : au tracing x n\'a pas encore de valeur. JAX exige une <i>pure function</i> : le résultat ne dépend que des entrées, et rien d\'extérieur n\'est modifié. C\'est cette règle qui permet d\'emboîter <code>jit(vmap(grad(loss)))</code>.',
      show: [...T, 'time'], state: { grad: 'on', vmap: 'on', jit: 'on' },
      chart: { time: [...jitted, say(1.5, 70, '← print() s\'affiche ici', 'red', 'start'), say(5.2, 36, 'plus de Python : print() muet', 'green', 'middle')] },
      metrics: { 'Tu écris': 'jit(vmap(grad(loss)))', 'JAX te rend': 'un pas compilé', 'Résultat': 'print : 1 seule fois' } },
  ],
}
}
