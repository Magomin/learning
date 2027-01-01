// The scene of the lesson: flow matching in one dimension, and the reflow of rectified flow, drawn as paths on one chart (time t across, value x upwards).
// From the repo's lesson: x_t = (1 − t) × data + t × noise with t = 0 at the data and t = 1 at the noise, the target velocity = noise − data, the Euler step x ← x − dt × v,
// a toy with two modes at −2 and +2, the comparison of 1, 2, 4 and 20 Euler steps, and the reflow procedure (pair each noise with where the first model lands it, train a second model on those pairs).
// Invented here: the data are exactly −2 and +2 (the repo's toy spreads them a little, σ = 0.3), the four noise draws −1.5, −0.5, 0.5, 1.5 and the random pairing of step 2.
// The learned paths are those of an ideal network, computed here (v() below): its answer at (x, t) is the average velocity of every straight line through that point,
// v = (x − m) / t, where m = 2 × tanh(2 × (1 − t) × x / t²) is the average of −2 and +2 weighted by how likely each is to have led to x with a noise drawn from a bell curve of width 1.
// From the noise 0.5: 1 step lands on 0, 2 steps on 0.25 then 1.52, 4 steps on 0.375, 0.46, 1.18 then 2.00, 20 steps dip to 0.44 then reach 2.00.
// Blue = a datum, red = a noise, black = a training line (a pair), green = what the network answers or a generation that reaches a datum, yellow = a generation with too few steps, grey = what is only a landmark.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const v = (x, t) => (x - 2 * Math.tanh(2 * (1 - t) * x / (t * t))) / t
// the Euler path from the noise x in n steps, as points [t, x]
const run = (x, n) => { const path = [[1, x]]; for (let i = 0; i < n; i++) { x -= v(x, 1 - i / n) / n; path.push([1 - (i + 1) / n, x]) } return path }
const NOISE = [1.5, 0.5, -0.5, -1.5], LAND = [2, 2, -2, -2]
const say = (t, x, label, color, anchor = 'start') => ({ text: [t, x], label, color, anchor })
const BASE = [{ dot: [0, 2], color: 'blue' }, { dot: [0, -2], color: 'blue' }, ...NOISE.map((n) => ({ dot: [1, n], color: 'red', label: String(n).replace('.', ',').replace('-', '−') })),
  say(0.03, -2.85, 'données, t = 0', 'blue'), say(1.14, -2.85, 'bruit, t = 1', 'red', 'end')]
const pair = (datum, noise, color = 'ink') => ({ seg: [[0, datum], [1, noise]], color })
const RANDOM = [[-2, 0.5], [2, -0.5], [2, 1.5], [-2, -1.5]]
const hops = (path, color = 'green') => [...path.slice(1).map((p, n) => ({ arrow: [path[n], p], color })), ...path.slice(1, -1).map((p) => ({ dot: p, color, r: 4 }))]
const CURVES = NOISE.map((n) => ({ curve: run(n, 20), color: 'green' }))
const FADED = NOISE.map((n) => ({ curve: run(n, 20), color: 'grey', dash: true }))
window.SCENE = {
  nodes: {
    plan: { at: [0, 0], kind: 'chart', w: 9, h: 6.4, x: [-0.15, 1.45], y: [-3.1, 3.1], ticks: { x: [0.5], y: [-2, 2] }, axes: { x: 'temps t', y: 'valeur x' } },
  },
  metrics: ['Paires', 'Pas d\'Euler', 'Arrivée'],
  steps: [
    { name: 'Une donnée, un bruit, une droite', text: 'Rappel : le <i>flow matching</i> relie une donnée à un bruit par une droite, <b>x<sub>t</sub> = (1 − t) × donnée + t × bruit</b>, et le réseau apprend la vitesse <b>v = bruit − donnée</b>. Ici tout tient en un seul nombre x (exemple inventé) : les données valent −2 ou +2, le bruit est tiré au hasard autour de 0. Pour la paire (donnée 2, bruit 0,5) : à t = 0,5 on est en 0,5 × 2 + 0,5 × 0,5 = <b>1,25</b>, et v = 0,5 − 2 = <b>−1,5</b>.',
      chart: { plan: [pair(2, 0.5), ...BASE, { dot: [0.5, 1.25], color: 'ink' }, say(0.5, 0.75, 't = 0,5 : 1,25', 'ink', 'end')] },
      metrics: { Paires: '1', 'Pas d\'Euler': '–', 'Arrivée': '–' } },
    { name: 'Paires au hasard : les droites se croisent', text: 'À l\'entraînement, chaque donnée reçoit un bruit tiré <b>au hasard</b>, sans rapport avec elle. Quatre tirages : le bruit 0,5 tombe avec la donnée −2, le bruit −0,5 avec la donnée +2, et deux autres paires. Les deux premières droites se <b>croisent</b> : à t = 0,8 elles passent toutes deux en x = 0 (0,2 × (−2) + 0,8 × 0,5 = 0 et 0,2 × 2 + 0,8 × (−0,5) = 0).',
      chart: { plan: [...RANDOM.map(([d, n]) => pair(d, n)), ...BASE, { dot: [0.8, 0], color: 'ink' }, say(0.78, -0.75, 'croisement', 'ink', 'middle')] },
      metrics: { Paires: '4, au hasard', 'Pas d\'Euler': '–', 'Arrivée': '–' } },
    { name: 'Au croisement, deux cibles opposées', text: 'En ce point (x = 0, t = 0,8) le réseau reçoit deux cibles : 0,5 − (−2) = <b>+2,5</b> pour une droite, −0,5 − 2 = <b>−2,5</b> pour l\'autre. Or il ne donne qu\'une réponse par point. Celle qui minimise la MSE (la moyenne des écarts au carré) est la <b>moyenne des cibles : 0</b>. La loss ne peut pas descendre sous (2,5² + 2,5²) / 2 = 6,25 : ce n\'est pas un défaut du réseau, c\'est le croisement.',
      chart: { plan: [pair(-2, 0.5), pair(2, -0.5), ...BASE, say(0.3, -1.75, 'cible +2,5', 'ink'), say(0.3, 1.9, 'cible −2,5', 'ink'),
        { arrow: [[0.8, 0], [0.55, 0]], color: 'green' }, { dot: [0.8, 0], color: 'green' }, say(0.66, 0.4, 'réponse 0', 'green', 'middle')] },
      metrics: { Paires: '2 se croisent', 'Pas d\'Euler': '–', 'Arrivée': '–' } },
    { name: 'Le chemin appris se courbe', text: 'Avec tous les bruits possibles, chaque point est un croisement, et le réseau y répond la vitesse moyenne des droites qui passent. Générer, c\'est partir d\'un bruit et reculer par la méthode d\'Euler : <b>x ← x − dt × v</b>, dt étant la durée du pas. En 20 petits pas (réseau idéal, calculé ici), le bruit 0,5 glisse d\'abord vers 0, jusqu\'à 0,44, puis tourne et arrive sur <b>+2</b>. Les droites d\'entraînement étaient droites ; le chemin appris est <b>courbe</b>.',
      chart: { plan: [...CURVES, ...BASE, say(0.62, 0.95, '0,5 → +2', 'green')] },
      metrics: { Paires: 'au hasard', 'Pas d\'Euler': '20', 'Arrivée': ['+2 ou −2', 'good'] } },
    { name: 'Un seul pas : entre les deux', text: 'Tente un seul pas, dt = 1, depuis le bruit 0,5. À t = 1 le réseau ne sait pas encore vers quelle donnée aller : il répond bruit − moyenne des données = 0,5 − 0 = 0,5. Donc x = 0,5 − 1 × 0,5 = <b>0</b>. Le pas suit la tangente du chemin courbe jusqu\'au bout et atterrit entre −2 et +2, sur une valeur qui n\'est pas une donnée.',
      chart: { plan: [FADED[1], ...BASE, { arrow: [[1, 0.5], [0, 0]], color: 'yellow' }, say(0.04, 0.45, '1 pas : 0', 'yellow')] },
      metrics: { Paires: 'au hasard', 'Pas d\'Euler': '1', 'Arrivée': ['0 : raté', 'bad'] } },
    { name: 'Deux pas, quatre pas', text: 'Deux pas de dt = 0,5 : 0,5 − 0,5 × 0,5 = 0,25, puis le réseau, mieux renseigné, répond −2,55 : 0,25 − 0,5 × (−2,55) = <b>1,52</b>. Mieux, pas encore +2. Quatre pas de 0,25 : 0,375, puis 0,46, puis 1,18, puis <b>2,00</b>. Plus le chemin est courbe, plus il faut de pas pour le suivre ; ici quatre suffisent, comme dans l\'essai du dépôt.',
      chart: { plan: [FADED[1], ...BASE, ...hops(run(0.5, 2), 'yellow'), say(0.02, 0.2, '2 pas : 1,52', 'yellow'), ...hops(run(0.5, 4)), say(0.2, 2.1, '4 pas : 2,00', 'green')] },
      metrics: { Paires: 'au hasard', 'Pas d\'Euler': '2, puis 4', 'Arrivée': '1,52, puis 2,00' } },
    { name: 'Reflow : refaire les paires', text: 'L\'idée du <i>rectified flow</i> (« flot redressé ») : garder ce que le modèle 1 a trouvé. Pour chaque bruit, tu génères en 20 pas et tu notes l\'arrivée : 1,5 et 0,5 mènent à +2 ; −0,5 et −1,5 à −2. Ces couples (bruit, arrivée) deviennent les <b>nouvelles paires</b>, et leurs droites ne se croisent plus. C\'est le <i>reflow</i>. Son prix : une génération complète par paire, ici 4 × 20 = 80 appels au réseau.',
      chart: { plan: [...FADED, ...NOISE.map((n, k) => pair(LAND[k], n)), ...BASE] },
      metrics: { Paires: '4, refaites', 'Pas d\'Euler': '4 × 20 = 80', 'Arrivée': '–' } },
    { name: 'Modèle 2 : un pas suffit', text: 'Entraîne un modèle 2 sur ces paires, avec la même loss. Au bruit 0,5 ne passe plus qu\'une droite : une seule cible, 0,5 − 2 = <b>−1,5</b>, que le réseau peut apprendre exactement. Un pas de dt = 1 : 0,5 − 1 × (−1,5) = <b>2</b>. Le modèle 1 y arrivait en 4 pas, le modèle 2 en un. Avec des images, des droites peuvent encore se croiser : le dépôt parle de 2 reflows pour générer en 2 à 4 pas.',
      chart: { plan: [...NOISE.map((n, k) => pair(LAND[k], n, 'grey')), ...BASE, { arrow: [[1, 0.5], [0, 2]], color: 'green' }, say(0.3, 2.1, '1 pas : 2', 'green')] },
      metrics: { Paires: 'refaites', 'Pas d\'Euler': '1', 'Arrivée': ['2 : exact', 'good'] } },
  ],
}
}
