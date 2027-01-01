// The scene of the lesson: softmax on the logits [100, 101, 102] of the repo's lesson, naive then with the max subtracted.
// From the repo: those logits, the float32 limits (largest 3.4e38, reached by exp(88.7); smallest 1.4e-45), the shifted
// exps 0.135, 0.368, 1, their sum 1.503 and the probabilities 0.090, 0.245, 0.665. Invented here: the start on [0, 1, 2],
// the logits [−200, −201, −202] and the class whose loss is computed. Recomputed here: exp(100) = 2.7e43,
// exp(−200) = 1.4e-87, 102 + ln(1.503) = 102.408, 102.408 − 101 = 1.408 = −ln(0.245).
// Two plots at the same place, one shown per step: the three probabilities as bars; and, for each x, how large exp(x) is, as a power of ten
// (a straight line), with the band float32 can write. Green: float32 holds it. Red: it does not. Blue: a probability.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const pow = (x) => x / Math.LN10
const probs = (list) => list.map((p, n) => ({ bar: [n + 1, p], width: 0.5, color: 'blue', label: String(p).replace('.', ',') }))
const under = (...words) => words.map((w, n) => ({ text: [n + 1, -0.08], label: w }))
const at = (x, color, label) => [{ dot: [x, pow(x)], color }, { text: x < -100 ? [x + 12, pow(x) - 2] : [x - 12, pow(x) + 9], label, color, anchor: x < -100 ? 'start' : 'end' }]
const move = (from) => ({ arrow: [[from, pow(from)], [from > 0 ? 9 : -9, pow(from > 0 ? 9 : -9)]], color: 'green' })
const SAME = probs([0.09, 0.245, 0.665])
window.SCENE = {
  nodes: {
    bars: { at: [0, 0], kind: 'chart', w: 9, h: 5, x: [0.3, 3.7], y: [0, 1], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' } },
    size: { at: [0, 0], kind: 'chart', w: 9, h: 6, x: [-230, 130], y: [-100, 60], ticks: { x: [-200, -100, 100] }, label: 'logit x → taille de exp(x), en puissance de 10',
      draw: [{ area: [[-230, -45], [130, -45], [130, 38.5], [-230, 38.5]], color: 'green' }, { seg: [[-230, 38.5], [130, 38.5]], color: 'ink' }, { seg: [[-230, -45], [130, -45]], color: 'ink' },
        { fn: pow, color: 'ink' }, { text: [-224, 46], label: 'plafond : 3,4 × 10³⁸', anchor: 'start' }, { text: [126, -54], label: 'plancher : 1,4 × 10⁻⁴⁵', anchor: 'end' },
        { text: [-224, 24], label: 'float32 sait l\'écrire', color: 'green', anchor: 'start' }] },
  },
  metrics: ['Logits', 'Plus grand exp', 'Probabilités'],
  steps: [
    { name: 'Softmax sur 0, 1, 2', text: 'Un modèle sort des scores, les <i>logits</i>. <i>Softmax</i> en fait des probabilités : exp de chaque score, divisé par la somme des exp (exp(x), c\'est 2,718 multiplié x fois par lui-même). Pour 0, 1, 2 : exp donne 1, 2,718 et 7,389, somme 11,107. Donc 1 / 11,107 = <b>0,090</b>, puis <b>0,245</b> et <b>0,665</b>.',
      show: ['bars'], chart: { bars: [...SAME, ...under('logit 0', 'logit 1', 'logit 2')] },
      metrics: { Logits: '0 · 1 · 2', 'Plus grand exp': '7,389', Probabilités: '0,09 · 0,245 · 0,665' } },
    { name: 'Float32 a un plafond', text: 'L\'ordinateur range chaque nombre dans 32 bits, le format <i>float32</i>. Le plus grand qu\'il sait écrire : 3,4 × 10³⁸. Or exp grossit très vite : la droite donne la taille de exp(x) en puissance de 10, et elle touche le plafond à x = <b>88,7</b>. Nos logits 0, 1, 2 sont loin dessous, dans la bande verte.',
      show: ['size'], chart: { size: [{ seg: [[88.7, -24], [88.7, 38.5]], dash: true, color: 'grey' }, { text: [88.7, -33], label: 'x = 88,7' }, ...at(1, 'green', '0, 1, 2')] },
      metrics: { 'Plus grand exp': ['7,389', 'good'] } },
    { name: 'Logits 100, 101, 102 : inf', text: 'Après des heures d\'entraînement les logits ont grossi : 100, 101, 102. exp(100) = 2,7 × 10⁴³, au-dessus du plafond : float32 écrit <b>inf</b> (infini) pour les trois. Puis inf divisé par inf : il répond <b>nan</b>, « pas un nombre ». Un seul nan contamine tous les calculs suivants : la loss devient nan, l\'entraînement est mort.',
      show: ['size'], chart: { size: at(101, 'red', '10⁴³ : inf') },
      metrics: { Logits: '100 · 101 · 102', 'Plus grand exp': ['inf', 'bad'], Probabilités: ['nan · nan · nan', 'bad'] } },
    { name: 'L\'astuce : soustraire le max', text: 'Avant exp, on retire à chaque logit le plus grand, 102. Il reste <b>−2, −1, 0</b>. exp donne 0,135, 0,368 et 1 : somme <b>1,503</b>. Le plus grand exp vaut toujours exp(0) = 1 : plus rien ne peut dépasser le plafond.',
      show: ['size'], chart: { size: [{ dot: [101, pow(101)], color: 'grey', r: 4 }, move(101), ...at(-1, 'green', '−2, −1, 0')] },
      metrics: { Logits: '−2 · −1 · 0', 'Plus grand exp': ['1', 'good'], Probabilités: '–' } },
    { name: 'Les mêmes probabilités', text: '0,135 / 1,503 = <b>0,090</b> ; 0,368 / 1,503 = <b>0,245</b> ; 1 / 1,503 = <b>0,665</b>. Exactement les barres de 0, 1, 2. Normal : exp(x − 102) = exp(x) / exp(102), donc le haut et le bas de la division sont divisés par le même nombre. Softmax ne voit que les écarts entre logits, pas leur hauteur.',
      show: ['bars'], chart: { bars: [...SAME, ...under('100 − 102', '101 − 102', '102 − 102')] },
      metrics: { Probabilités: ['0,09 · 0,245 · 0,665', 'good'] } },
    { name: 'L\'autre bord : −200, −201, −202', text: 'Float32 a aussi un plancher : sous 1,4 × 10⁻⁴⁵ il écrit 0. exp(−200) = 1,4 × 10⁻⁸⁷ : les trois exp valent <b>0</b>, et 0 divisé par 0 donne encore nan. Même astuce : on retire le max, −200. Il reste 0, −1, −2, et les probabilités sortent : 0,665, 0,245, 0,090.',
      show: ['size'], chart: { size: [...at(-201, 'red', '10⁻⁸⁷ : 0'), move(-201), ...at(-1, 'green', '0, −1, −2')] },
      metrics: { Logits: '−200 · −201 · −202', 'Plus grand exp': ['1', 'good'], Probabilités: '0,665 · 0,245 · 0,09' } },
    { name: 'La loss, par le même chemin', text: 'La <i>cross-entropy</i> vaut −ln(probabilité de la bonne classe). On la calcule sans jamais former exp(100) : ln(somme des exp) = max + ln(somme des exp décalés) = 102 + ln(1,503) = <b>102,408</b>. C\'est <i>log-sum-exp</i>. Si la bonne classe est celle du logit 101 : loss = 102,408 − 101 = <b>1,408</b>, soit −ln(0,245).',
      show: ['bars'], chart: { bars: [...SAME, ...under('logit 100', 'logit 101', 'logit 102'), { text: [1.5, 0.78], label: 'bonne classe : logit 101' }, { text: [1.5, 0.68], label: 'loss = 102,408 − 101 = 1,408' }] },
      metrics: { Logits: '100 · 101 · 102', 'Plus grand exp': ['1', 'good'], Probabilités: 'loss 1,408' } },
  ],
}
}
