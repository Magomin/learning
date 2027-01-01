// The scene of the lesson. From the repo's lesson: the formulas of the five schedules (constant, step decay, cosine, warmup + cosine, 1cycle with
// its lr_max/25 start and lr_max/10000 end), lr_min = lr_max/10, and the reason for warmup.
// Invented example: a run of 1000 steps, lr_max = 0.1, lr_min = 0.01, 100 warmup steps, a step decay that halves every 250 steps,
// and the loss (w − 3)² of the first step with its learning rates 0.9 and 0.05.
// Recomputed here: hops at 0.9: 0 → 5.4 → 1.08 → 4.536; at 0.05: 0 → 0.3 → 0.57 → 0.813. Step decay at step 600: 0.025.
// Cosine at 0, 250, 500, 750, 1000: 0.1, 0.0868, 0.055, 0.0232, 0.01. Warmup at 25, 50, 100: 0.025, 0.05, 0.1.
// Warmup + cosine at 400 and 550: 0.0775 and 0.055. 1cycle at 0, 250, 500, 1000: 0.004, 0.052, 0.1, 0.00001.
// One plot of the learning rate against the step: grey = constant, ink = step decay, green = cosine, blue = warmup, yellow = 1cycle. Red, on the loss curve of step 1, is a defect.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const L = (w) => (w - 3) ** 2
const T = 1000, MAX = 0.1, MIN = 0.01, WARM = 100
const cosine = (p) => MIN + (MAX - MIN) * (1 + Math.cos(Math.PI * p)) / 2
const warmCos = (t) => (t < WARM ? MAX * t / WARM : cosine((t - WARM) / (T - WARM)))
const oneCycle = (t) => (t < T / 2 ? MAX / 25 + (MAX - MAX / 25) * t / (T / 2) : MAX + (MAX / 10000 - MAX) * (t - T / 2) / (T / 2))
const line = (f, from, to, color, label, dash) => ({ curve: Array.from({ length: 101 }, (_, i) => [from + (to - from) * i / 100, f(from + (to - from) * i / 100)]), color, label, dash })
const at = (t, lr, color, label) => ({ dot: [t, lr], color, label })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const hops = (ws, color) => ws.slice(1).map((w, k) => ({ arrow: [[ws[k], L(ws[k])], [w, L(w)]], color }))
const CONST = { curve: [[0, MAX], [T, MAX]], color: 'grey', dash: true }
const STAIRS = { curve: [0, 1, 2, 3].flatMap((k) => [[250 * k, MAX * 0.5 ** k], [250 * (k + 1), MAX * 0.5 ** k]]), color: 'ink' }
const RAMP = line(warmCos, 0, WARM, 'blue')
window.SCENE = {
  nodes: {
    loss: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-0.6, 6.6], y: [0, 10], ticks: { x: [0, 1.5, 3, 4.5, 6], y: [3, 6, 9] }, axes: { x: 'poids w', y: 'loss' }, label: 'la loss (w − 3)², un exemple inventé',
      draw: [{ fn: L, color: 'ink' }] },
    lr: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [0, 1060], y: [0, 0.118], ticks: { x: [250, 500, 750, 1000], y: [0.01, 0.055, 0.1] }, axes: { x: 'pas', y: 'learning rate' }, label: 'le learning rate au fil de 1000 pas' },
  },
  metrics: ['Schedule', 'Pas', 'Learning rate'],
  steps: [
    { name: 'Un seul réglage, deux défauts', text: 'Rappel : à chaque pas, poids ← poids − <i>learning rate</i> × gradient. Sur la loss (w − 3)², avec 0,9, on file vite mais on saute par-dessus le fond à chaque fois : 0 → 5,4 → 1,08 → 4,54. Avec 0,05, on ne saute rien mais on rampe : 0 → 0,3 → 0,57 → 0,81. On voudrait le grand au début et le petit à la fin.',
      show: ['loss'], chart: { loss: [...hops([0, 5.4, 1.08, 4.536], 'red'), say(2.4, 9.4, '0,9 : ça rebondit', 'red'), ...[0.3, 0.57, 0.813].map((w) => ({ dot: [w, L(w)], color: 'red', r: 4 })), say(1.1, 6.1, '0,05 : ça rampe', 'red')] },
      metrics: { Schedule: '–', Pas: '–', 'Learning rate': ['0,9 ou 0,05', 'bad'] } },
    { name: 'Un schedule : une fonction du pas', text: 'Un <i>schedule</i> est une fonction : tu lui donnes le numéro du pas (une mise à jour des poids), il te rend le learning rate à utiliser. Le plus simple rend toujours la même chose. Exemple inventé pour toute la scène : 1000 pas, un maximum de <b>0,1</b>. C\'est le réglage de l\'étape d\'avant, avec ses deux défauts.',
      show: ['lr'], chart: { lr: [{ ...CONST, dash: false, label: 'constant : 0,1' }] },
      metrics: { Schedule: 'constant', Pas: 'tous', 'Learning rate': '0,1' } },
    { name: 'Step decay : des marches', text: 'Première idée : couper le learning rate par paliers. Ici on le multiplie par 0,5 tous les 250 pas. Au pas 600, deux paliers sont passés : 0,1 × 0,5 × 0,5 = <b>0,025</b>. Le classique cité par le dépôt : ResNet-50, divisé par 10 aux époques 30, 60 et 90 (une époque : un passage complet sur les données). Défaut : les marches sont brutales et il faut deviner où les mettre.',
      show: ['lr'], chart: { lr: [CONST, STAIRS, at(600, 0.025, 'ink', 'pas 600 : 0,025')] },
      metrics: { Schedule: 'step decay', Pas: '600', 'Learning rate': '0,025' } },
    { name: 'Cosine : une descente lisse', text: 'Le cosinus (cos) est une courbe lisse : cos(π × a) part de 1 quand a = 0, passe par 0 quand a = 0,5 et finit à −1 quand a = 1. Ici a est l\'avancement, pas ÷ total. Formule : lr = min + (max − min) × (1 + cos(π × a)) ÷ 2, avec max 0,1 et min 0,01. Au départ : 0,01 + 0,09 × 2 ÷ 2 = 0,1. À mi-chemin : 0,01 + 0,09 × 1 ÷ 2 = <b>0,055</b>. À la fin : 0,01.',
      show: ['lr'], chart: { lr: [CONST, line((t) => cosine(t / T), 0, T, 'green'), at(0, 0.1, 'green'), at(500, 0.055, 'green', 'pas 500 : 0,055'), at(1000, 0.01, 'green'), say(990, 0.022, '0,01', 'green', 'end')] },
      metrics: { Schedule: 'cosine', Pas: '500', 'Learning rate': '0,055' } },
    { name: 'Doux, raide, doux', text: 'Au quart du chemin, cos(π × 0,25) = 0,707 : lr = 0,01 + 0,09 × 1,707 ÷ 2 = <b>0,0868</b>. Le learning rate n\'a perdu que 15 % de sa course. Aux trois quarts, cos = −0,707 : lr = <b>0,0232</b>. Presque toute la chute se fait au milieu, et l\'arrivée est douce : plus de marche brutale, et rien à régler à part le max et le min.',
      show: ['lr'], chart: { lr: [CONST, line((t) => cosine(t / T), 0, T, 'green'), at(250, cosine(0.25), 'green', 'pas 250 : 0,0868'), at(750, cosine(0.75), 'green', 'pas 750 : 0,0232')] },
      metrics: { Pas: '250', 'Learning rate': '0,0868' } },
    { name: 'Warmup : démarrer petit', text: 'Un optimizer comme Adam règle chaque pas d\'après une moyenne des gradients déjà vus. Au pas 0 cette moyenne vaut zéro : ses premières estimations sont fausses, et un grand learning rate en ferait de grands pas mal dirigés. Le <i>warmup</i> monte donc en ligne droite : lr = max × pas ÷ durée du warmup. Sur 100 pas : au pas 25, 0,1 × 25 ÷ 100 = 0,025 ; au pas 50, <b>0,05</b> ; au pas 100, 0,1.',
      show: ['lr'], chart: { lr: [CONST, RAMP, at(50, 0.05, 'blue', 'pas 50 : 0,05'), at(100, 0.1, 'blue'), say(135, 0.091, 'pas 100 : 0,1', 'blue')] },
      metrics: { Schedule: 'warmup', Pas: '50', 'Learning rate': '0,05' } },
    { name: 'Warmup + cosine : le standard', text: 'On colle les deux : 100 pas de montée, puis le cosine sur les 900 pas qui restent. L\'avancement se compte après le warmup : a = (pas − 100) ÷ 900. Au pas 400 : a = 300 ÷ 900 = 1/3, cos(π/3) = 0,5, lr = 0,01 + 0,09 × 1,5 ÷ 2 = <b>0,0775</b>. Au pas 550 : a = 0,5, lr = 0,055. C\'est ce que le dépôt donne comme réglage par défaut des Transformers, avec un warmup de 1 à 5 % des pas (ici 10 %, pour qu\'il se voie).',
      show: ['lr'], chart: { lr: [CONST, RAMP, line(warmCos, WARM, T, 'green'), at(400, warmCos(400), 'green', 'pas 400 : 0,0775'), at(550, 0.055, 'green', 'pas 550 : 0,055')] },
      metrics: { Schedule: 'warmup + cosine', Pas: '400', 'Learning rate': ['0,0775', 'good'] } },
    { name: '1cycle : monter, puis redescendre', text: 'Dernière forme, le <i>1cycle</i> : monter pendant la première moitié, de max ÷ 25 = 0,004 jusqu\'à 0,1, puis redescendre jusqu\'à max ÷ 10 000 = 0,00001. Au pas 250, à mi-montée : 0,004 + 0,096 × 0,5 = <b>0,052</b>. L\'idée : un grand learning rate au milieu secoue le modèle et lui fait explorer. Souvent plus rapide quand le budget est court, mais il faut connaître d\'avance le nombre total de pas.',
      show: ['lr'], chart: { lr: [CONST, RAMP, line(warmCos, WARM, T, 'green'), line(oneCycle, 0, T, 'yellow'), at(250, 0.052, 'yellow'), say(290, 0.034, 'pas 250 : 0,052', 'yellow'), at(500, 0.1, 'yellow'), say(525, 0.109, '1cycle', 'yellow'), say(870, 0.066, 'warmup + cosine', 'green')] },
      metrics: { Schedule: '1cycle', Pas: '250', 'Learning rate': '0,052' } },
  ],
}
}
