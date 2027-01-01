// The scene of the lesson: one transition of a rollout reused ten times, first with no guard, then under PPO's clipped objective.
// From the repo's lesson: the ratio r = π_new(a) / π_old(a), the objective min(r × A, clip(r, 1 − ε, 1 + ε) × A), ε = 0.2, the rule of its code
// (no gradient once A > 0 and r ≥ 1 + ε, or A < 0 and r ≤ 1 − ε), the rollout of 8 × 128 = 1 024 transitions, the clip fraction and its healthy range 0.1 to 0.3.
// Invented here: the crossroads with three actions, the old policy 0.5 / 0.3 / 0.2, the action « droite » taken with an advantage of +2 (then −2),
// the learning rate 0.05, the ten ratios of the last step.
// Computed here from them (my own few lines: a softmax over three logits, ten passes of θ ← θ + lr × r × A × (onehot − π) on that one transition):
// without the clip the ratio goes 1.10, 1.22, 1.35 … 2.78 (« droite » at 0.557); with it 1.10, 1.22 then it stays (« droite » at 0.244).
// Objective values: 2.2 at r = 1.1, 3 against 2.4 at r = 1.5 (A = 2); −1.6 at r = 0.5, −3 at r = 1.5 (A = −2). Clip fraction 2 / 10 = 0.2.
// The picture: the policy as bars, the agent as a person, the objective as a curve over the ratio, the ratio over the passes as two curves, the batch as points.
// Grey = the old policy, blue = the new policy under PPO, green = the allowed zone [0.8 ; 1.2], red = what happens with no clip or outside the zone.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const ACTS = ['gauche', 'tout droit', 'droite']
const OLD = [0.5, 0.3, 0.2]
const names = ACTS.map((a, i) => ({ text: [i + 1, -0.13], label: a }))
const one = (p, hot) => [...p.map((v, i) => ({ bar: [i + 1, v], color: i === hot ? 'blue' : 'grey', label: fr(v) })), ...names]
const two = (p, color) => [...OLD.flatMap((v, i) => [{ bar: [i + 0.82, v], width: 0.32, color: 'grey', label: fr(v) }, { bar: [i + 1.18, p[i]], width: 0.32, color, label: fr(p[i]) }]), ...names]
const clip = (r) => Math.max(0.8, Math.min(1.2, r))
const zone = (lo, hi) => [{ seg: [[0.8, lo], [0.8, hi]], dash: true, color: 'green' }, { seg: [[1.2, lo], [1.2, hi]], dash: true, color: 'green' }]
const FREE = [1, 1.102, 1.218, 1.353, 1.506, 1.68, 1.874, 2.086, 2.313, 2.548, 2.783].map((r, k) => [k, r])
const HELD = [1, 1.102, 1.218, 1.218, 1.218, 1.218, 1.218, 1.218, 1.218, 1.218, 1.218].map((r, k) => [k, r])
const roof = { seg: [[0, 1.2], [10, 1.2]], dash: true, color: 'green' }
const LOT = [0.95, 1.05, 1.3, 0.9, 1.1, 1, 0.7, 1.18, 1.15, 0.85]
const obj = (y, ticks) => ({ at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0, 2], y, ticks, axes: { x: 'ratio r', y: 'objectif' } })
window.SCENE = {
  nodes: {
    agent: { at: px(70, 0), kind: 'person', size: 1.5, label: 'agent' },
    pol: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0.3, 3.7], y: [-0.2, 1], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' } },
    plus: obj([0, 4], { x: [0.8, 1.2, 2], y: [2, 2.4, 3] }),
    moins: obj([-4, 0.9], { y: [-3, -1.6] }),
    passes: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0, 10], y: [0.8, 3], ticks: { x: [2, 4, 6, 8, 10], y: [1, 1.2, 2, 3] }, axes: { x: 'passes', y: 'ratio r' } },
    lot: { at: px(0, 250), kind: 'chart', w: 8, h: 5, x: [0, 11], y: [0.5, 1.5], ticks: { y: [0.8, 1, 1.2] }, axes: { x: '10 transitions', y: 'ratio r' } },
  },
  metrics: ['Ratio r', 'Avantage A', 'Objectif'],
  legend: { 'ancienne policy': '#9a9a9a', 'nouvelle policy': '#1d5fbf', 'zone permise': '#2e7d32', 'sans clip, hors zone': '#c4242a' },
  steps: [
    { name: 'Un rollout, un seul usage', text: 'Un agent à un carrefour, trois actions (exemple inventé). Sa <i>policy</i>, la règle qui donne une probabilité à chaque action, dit 0,5 / 0,3 / 0,2. Il joue et on enregistre ses pas : c\'est un <i>rollout</i>. L\'actor-critic A2C fait <b>un seul</b> pas de gradient avec ce paquet, puis le jette : dès que la policy a bougé, ces données ne viennent plus d\'elle. Le dépôt compte 8 × 128 = 1 024 pas par rollout sur Atari : cher pour un seul usage.',
      show: ['agent', 'pol'], chart: { pol: one(OLD) },
      metrics: { 'Ratio r': '–', 'Avantage A': '–', Objectif: '–' } },
    { name: 'Ce que dit un pas du rollout', text: 'Un pas parmi les autres : l\'agent a pris « droite », que la policy donnait à <b>0,2</b>. Son <i>avantage</i> A, ce que l\'action a rapporté de plus que ce que le critic attendait, vaut <b>+2</b>. A positif : il faut rendre « droite » plus probable. Toute la question de PPO (<i>Proximal Policy Optimization</i>) est : de combien, si on repasse plusieurs fois sur ce même pas ?',
      show: ['agent', 'pol'], chart: { pol: one(OLD, 2) }, badge: { agent: '« droite », A = +2' },
      metrics: { 'Avantage A': '+2' } },
    { name: 'Dix passes sans frein', text: 'On repasse dix fois sur ce pas avec le gradient habituel (calcul fait ici, <i>learning rate</i> 0,05). « Droite » monte de 0,2 à <b>0,56</b> : une seule observation a retourné la policy. Et plus elle s\'éloigne, moins le rollout, joué par l\'ancienne, la décrit : chaque passe pousse sur des données de plus en plus fausses.',
      show: ['agent', 'pol'], chart: { pol: two([0.26, 0.19, 0.56], 'red') },
      metrics: { 'Ratio r': ['2,78', 'bad'] } },
    { name: 'Le ratio mesure l\'écart', text: 'PPO note, au moment du rollout, la probabilité que l\'ancienne policy donnait à l\'action jouée, et ne la change plus. Le <i>ratio</i> r = probabilité nouvelle ÷ probabilité ancienne. Rien n\'a bougé : r = 1. Après une passe : 0,22 ÷ 0,2 = <b>1,10</b>. Après dix passes sans frein : 0,557 ÷ 0,2 = <b>2,78</b>, l\'action est presque trois fois plus probable qu\'au moment où on l\'a observée.',
      show: ['passes'], chart: { passes: [{ curve: FREE, color: 'red' }, { dot: [1, 1.102], color: 'red', label: '1,10' }, { dot: [10, 2.783], color: 'red' }, { text: [8.5, 2.8], label: 'r = 2,78', color: 'red', anchor: 'end' }] },
      metrics: { 'Ratio r': ['2,78', 'bad'] } },
    { name: 'Le plafond à 1,2', text: 'Le gradient habituel fait monter r × A. PPO fait monter <b>min(r × A, clip(r) × A)</b> : clip ramène r dans la zone [1 − ε ; 1 + ε], soit [0,8 ; 1,2] avec ε = 0,2, et min garde le plus petit des deux. Ici A = 2. À r = 1,1 : 2,2 des deux côtés. À r = 1,5 : 3 sans clip, mais 1,2 × 2 = <b>2,4</b> avec. Au-delà de 1,2 la courbe est plate : pente nulle, plus rien ne pousse l\'action.',
      show: ['plus'], chart: { plus: [...zone(0, 4), { fn: (r) => 2 * r, color: 'red', dash: true }, { fn: (r) => Math.min(2 * r, 2 * clip(r)), color: 'blue' },
        { dot: [1.5, 3], color: 'red', label: '3' }, { dot: [1.5, 2.4], color: 'blue' }, { text: [1.62, 2.05], label: 'plafond 2,4', color: 'blue' }] },
      badge: { plus: 'A = +2' },
      metrics: { 'Ratio r': '1,5', 'Avantage A': '+2', Objectif: ['2,4 au lieu de 3', 'good'] } },
    { name: 'Action ratée : le plancher', text: 'Même pas, mais A = <b>−2</b> : l\'action a déçu, on baisse sa probabilité, r descend. Sous 0,8 l\'objectif reste à 0,8 × (−2) = <b>−1,6</b> : inutile d\'enfoncer l\'action davantage. Mais si r <b>monte</b> à 1,5, l\'objectif tombe à −3, sans plafond : le min garde toujours la pire des deux valeurs. Le clip ne coupe que du côté où l\'on croit gagner ; une erreur se paie en entier.',
      show: ['moins'], chart: { moins: [...zone(-4, 0), { text: [0.8, 0.3], label: '0,8', color: 'green' }, { text: [1.2, 0.3], label: '1,2', color: 'green' }, { fn: (r) => -2 * r, color: 'red', dash: true }, { fn: (r) => Math.min(-2 * r, -2 * clip(r)), color: 'blue' },
        { dot: [0.5, -1.6], color: 'blue' }, { text: [0.4, -2.05], label: 'plancher −1,6', color: 'blue' }, { dot: [1.5, -3], color: 'blue', label: '−3' }] },
      badge: { moins: 'A = −2' },
      metrics: { 'Ratio r': '0,5', 'Avantage A': '−2', Objectif: '−1,6' } },
    { name: 'Dix passes, cette fois tenues', text: 'On reprend le pas du début (« droite », A = +2) et ses dix passes, avec la règle de PPO. Le ratio monte à 1,10, puis <b>1,22</b> : il vient de franchir 1,2, le gradient tombe à zéro et les huit passes suivantes ne changent plus rien. « Droite » finit à <b>0,244</b> au lieu de 0,56. On a tiré du rollout ce qu\'il pouvait dire, pas plus.',
      show: ['passes'], chart: { passes: [roof, { curve: FREE, color: 'red', dash: true }, { curve: HELD, color: 'blue' }, { dot: [2, 1.218], color: 'blue' },
        { text: [9.7, 1.42], label: 'PPO : r = 1,22', color: 'blue', anchor: 'end' }, { text: [8.5, 2.8], label: 'sans clip : 2,78', color: 'red', anchor: 'end' }] },
      metrics: { 'Ratio r': ['1,22', 'good'], 'Avantage A': '+2', Objectif: '2,4' } },
    { name: 'Surveiller : la clip fraction', text: 'Sur un vrai rollout, chaque pas a son ratio. La <i>clip fraction</i> est la part des pas dont le ratio est sorti de la zone. Ici dix pas inventés : deux dehors (1,3 et 0,7), donc <b>0,2</b>. Le dépôt donne 0,1 à 0,3 comme plage saine. Près de 0, le clip ne sert jamais : on peut faire plus de passes. Vers 0,5 et plus, on sur-apprend le rollout : moins de passes ou un learning rate plus petit.',
      show: ['lot'], chart: { lot: [{ seg: [[0, 0.8], [11, 0.8]], dash: true, color: 'green' }, { seg: [[0, 1.2], [11, 1.2]], dash: true, color: 'green' },
        ...LOT.map((r, i) => ({ dot: [i + 1, r], color: r > 1.2 || r < 0.8 ? 'red' : 'blue', label: r > 1.2 || r < 0.8 ? fr(r) : undefined }))] },
      badge: { lot: '2 sur 10 hors zone' },
      metrics: { 'Ratio r': '–', 'Avantage A': '–', Objectif: '–' } },
  ],
}
}
