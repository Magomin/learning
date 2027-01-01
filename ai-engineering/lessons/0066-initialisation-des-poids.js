// The scene of the lesson. From the repo's lesson: the rule Var(z) = fan_in × Var(w) × Var(x), the width 64 of its experiment,
// its two bad settings N(0, 1) and N(0, 0.01), Kaiming 2/fan_in, Xavier 2/(fan_in + fan_out), the halving by ReLU, and the inputs 0.5 and −0.3 of its symmetry demo.
// Recomputed here: sigmoid(0) = 0.5; 64^10 = 1.15e18; (64 × 0.0001)^10 = 0.0064^10 = 1.15e-22; 0.5^10 = 0.00098; 0.5^50 = 8.9e-16.
// Invented example: the random weights of step 3 (0.4, −0.2 and −0.6, 0.5), giving sigmoid(0.26) = 0.565 and sigmoid(−0.45) = 0.389.
// Two neurons fed by two inputs show the symmetry; then a plot of the signal's size layer after layer, its vertical axis counting the zeros (log10):
// red = explodes, yellow = dies out, green = stays put. A second plot carries the same story over 50 layers with ReLU.
// G(x, y): a place on screen, x to the right and y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const G = (x, y) => [y + x / Math.sqrt(3), y - x / Math.sqrt(3)]
const NET = ['x1', 'x2', 'n1', 'n2']
// the signal after each of `n` layers when one layer multiplies it by `m`
const run = (m, n, color, label) => ({ curve: Array.from({ length: n + 1 }, (_, k) => [k, k * Math.log10(m)]), color, label })
const end = (m, n, color) => ({ dot: [n, n * Math.log10(m)], color })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const BOOM = [run(64, 10, 'red', '× 64 par couche'), end(64, 10, 'red')]
const FADE = [run(0.0064, 10, 'yellow'), end(0.0064, 10, 'yellow'), say(0.5, -17, '× 0,0064 par couche', 'yellow')]
const FLAT = [run(1, 10, 'green'), end(1, 10, 'green'), say(3.2, 2.8, '× 1 par couche', 'green')]
window.SCENE = {
  nodes: {
    x1: { at: G(0, 0.3), kind: 'neuron', size: 0.7, color: 'blue', label: 'entrée 1' },
    x2: { at: G(0, 4.7), kind: 'neuron', size: 0.7, color: 'blue', label: 'entrée 2' },
    n1: { at: G(5, -0.8), kind: 'neuron', size: 1.1, label: 'neurone A' },
    n2: { at: G(5, 5.8), kind: 'neuron', size: 1.1, label: 'neurone B' },
    deep: { at: G(2.5, 4.2), kind: 'chart', w: 9, h: 6, x: [0, 10.4], y: [-24, 24], ticks: { x: [2, 4, 6, 8, 10], y: [-18, -12, -6, 6, 12, 18] }, axes: { x: 'couche', y: 'zéros du signal' }, label: '64 entrées par neurone, 10 couches' },
    relu: { at: G(2.5, 4.2), kind: 'chart', w: 9, h: 6, x: [0, 52], y: [-18, 4], ticks: { x: [10, 20, 30, 40, 50], y: [-15, -9, -3] }, axes: { x: 'couche', y: 'zéros du signal' }, label: '64 entrées par neurone, ReLU, 50 couches' },
  },
  links: [['x1', 'n1', false, '0'], ['x1', 'n2', false, '0'], ['x2', 'n1', false, '0'], ['x2', 'n2', false, '0']],
  metrics: ['Variance des poids', 'Facteur par couche', 'Signal au bout'],
  steps: [
    { name: 'Tous à zéro : deux copies', text: 'Avant d\'entraîner, chaque poids (<i>weight</i>) a besoin d\'une valeur de départ. Premier réflexe : zéro partout. Entrées 0,5 et −0,3 : chaque neurone calcule 0 × 0,5 + 0 × (−0,3) = 0, puis la <i>sigmoid</i>, qui écrase un nombre entre 0 et 1, donne sigmoid(0) = <b>0,5</b>. Deux neurones, une seule réponse.',
      show: NET, badge: { x1: '0,5', x2: '−0,3', n1: 'sortie 0,5', n2: 'sortie 0,5' },
      metrics: { 'Variance des poids': '0', 'Facteur par couche': '–', 'Signal au bout': '–' } },
    { name: 'Même sortie, même correction', text: 'Le pire vient après. Comme ils répondent pareil, la <i>backpropagation</i> (le calcul des corrections, de la sortie vers l\'entrée) leur envoie le même gradient, et ils bougent du même pas. Ils restent des copies pour toujours : le dépôt parle de 512 neurones payés pour 1. C\'est le problème de <b>symétrie</b>.',
      show: NET, badge: { x1: '0,5', x2: '−0,3', n1: 'même gradient', n2: 'même gradient' }, state: { n1: 'hot', n2: 'hot' }, flow: [['n1', 'x1'], ['n2', 'x2']] },
    { name: 'Le hasard casse la symétrie', text: 'On tire donc les poids au hasard (ici un exemple inventé). Neurone A : 0,4 × 0,5 + (−0,2) × (−0,3) = 0,26, sortie sigmoid(0,26) = <b>0,565</b>. Neurone B : −0,6 × 0,5 + 0,5 × (−0,3) = −0,45, sortie <b>0,389</b>. Deux réponses, deux gradients : chacun apprendra autre chose.',
      show: NET, badge: { x1: '0,5', x2: '−0,3', n1: 'sortie 0,565', n2: 'sortie 0,389' }, state: { n1: 'on', n2: 'ok' },
      link: { 'x1>n1': '0,4', 'x2>n1': '−0,2', 'x1>n2': '−0,6', 'x2>n2': '0,5' }, lit: ['x1>n1', 'x2>n1', 'x1>n2', 'x2>n2'],
      metrics: { 'Variance des poids': 'au hasard' } },
    { name: 'Quel hasard ? La règle', text: 'Reste à choisir la taille du hasard. On mesure un signal par sa <i>variance</i> : la moyenne de ses carrés, quand il tourne autour de zéro. Un neurone additionne <i>fan_in</i> produits poids × entrée (fan_in : son nombre d\'entrées), et la règle est : variance de la somme = fan_in × variance des poids × variance des entrées. Avec 64 entrées et des poids de variance 1 : 64 × 1 × 1 = <b>64</b>. Une couche, et le signal est 64 fois plus gros.',
      show: ['deep'], chart: { deep: [run(64, 1, 'red'), { dot: [0, 0], color: 'ink' }, end(64, 1, 'red'), say(1.3, 4.5, 'couche 1 : × 64', 'red')] },
      metrics: { 'Variance des poids': '1', 'Facteur par couche': '× 64', 'Signal au bout': '–' } },
    { name: 'Dix couches : ça explose', text: 'Chaque couche multiplie encore par 64. Après dix : 64¹⁰ ≈ <b>1,2 × 10¹⁸</b>, un 1 suivi de 18 zéros. L\'axe vertical compte ces zéros : +6 veut dire un million de fois plus gros, −6 un million de fois plus petit. Quelques couches plus loin, l\'ordinateur ne sait plus écrire le nombre.',
      show: ['deep'], chart: { deep: BOOM },
      metrics: { 'Signal au bout': ['× 1,2 × 10¹⁸', 'bad'] } },
    { name: 'Trop petit : ça s\'éteint', text: 'On vise plus petit : des poids d\'écart-type 0,01 (l\'écart-type est la racine de la variance), donc de variance 0,01² = 0,0001. Facteur par couche : 64 × 0,0001 = <b>0,0064</b>. Après dix couches : 0,0064¹⁰ ≈ 1,2 × 10⁻²², un zéro virgule suivi de 21 zéros. Plus de signal, donc plus de gradient : rien n\'apprend.',
      show: ['deep'], chart: { deep: [...BOOM, ...FADE] },
      metrics: { 'Variance des poids': '0,0001', 'Facteur par couche': '× 0,0064', 'Signal au bout': ['× 1,2 × 10⁻²²', 'bad'] } },
    { name: 'Le réglage neutre : 1/fan_in', text: 'Entre les deux, un seul réglage laisse le signal tel quel : celui qui rend le facteur égal à 1. Il faut fan_in × variance des poids = 1, donc variance = 1/fan_in = <b>1/64</b> (écart-type 1/8 = 0,125). Le signal traverse dix couches, ou cent, sans grossir ni fondre.',
      show: ['deep'], chart: { deep: [...BOOM, ...FADE, ...FLAT] },
      metrics: { 'Variance des poids': '1/64', 'Facteur par couche': ['× 1', 'good'], 'Signal au bout': ['× 1', 'good'] } },
    { name: 'ReLU jette la moitié', text: 'Ce réglage suppose que l\'activation ne touche à rien. Or <i>ReLU</i> garde les nombres positifs et met les négatifs à zéro : la moitié du signal disparaît à chaque couche. Le facteur retombe à 1 × 0,5 = <b>0,5</b>. Dix couches : 0,5¹⁰ ≈ 0,001. Cinquante : 0,5⁵⁰ ≈ 8,9 × 10⁻¹⁶. Ça s\'éteint encore, juste plus lentement.',
      show: ['relu'], chart: { relu: [run(0.5, 50, 'yellow'), end(0.5, 50, 'yellow'), end(0.5, 10, 'yellow'), say(23, -3.9, 'couche 10 : × 0,001', 'yellow'), say(36, -14, '× 0,5 par couche', 'yellow', 'end')] },
      metrics: { 'Variance des poids': '1/64', 'Facteur par couche': ['× 0,5', 'bad'], 'Signal au bout': ['× 8,9 × 10⁻¹⁶', 'bad'] } },
    { name: 'Kaiming : on double', text: 'La réparation de <b>Kaiming</b> (ou He) : doubler la variance pour compenser la moitié perdue, soit <b>2/fan_in</b> = 2/64 = 1/32. Facteur : 64 × 1/32 × 0,5 = 1. Avec sigmoid ou tanh, qui ne jettent rien près de zéro, on prend <b>Xavier</b> : 2/(fan_in + fan_out), où <i>fan_out</i> est le nombre de sorties. Ici 2/(64 + 64) = 1/64, le réglage neutre.',
      show: ['relu'], chart: { relu: [run(0.5, 50, 'yellow'), end(0.5, 50, 'yellow'), say(36, -14, '1/fan_in : × 0,5', 'yellow', 'end'), run(1, 50, 'green'), end(1, 50, 'green'), say(6, 1.7, '2/fan_in : × 1', 'green')] },
      metrics: { 'Variance des poids': '2/64 = 1/32', 'Facteur par couche': ['× 1', 'good'], 'Signal au bout': ['× 1', 'good'] } },
  ],
}
}
