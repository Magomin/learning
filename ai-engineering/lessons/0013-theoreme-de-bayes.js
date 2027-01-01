// The scene of the lesson. An invented example: 1000 people, 1 % of them sick, a test that finds 90 % of the sick
// and is wrongly positive for 10 % of the healthy. Every count is computed from those three numbers.
// The picture is the 1000 people themselves, one dot each (40 columns of 25, filled column by column from the top left):
// amber is sick, grey is healthy, red is a healthy person whose test is positive; a positive test is a bigger dot (on a faint blue zone),
// a person who no longer counts is a smaller one. The last step is the same test with half the people sick.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const SEEN = { color: 'grey', r: 2.6 }, SICK = { color: 'yellow', r: 3.6 }, MISSED = { color: 'yellow', r: 2.6 }, HIT = { color: 'yellow', r: 4.2 }, ALARM = { color: 'red', r: 4.2 }, OUT = { r: 2 }
// groups: [[how many, look], …] in the order the people stand
const people = (...groups) => groups.flatMap(([count, look]) => Array(count).fill(look)).map((look, n) => ({ color: 'grey', ...look, dot: [Math.floor(n / 25) + 0.5, 24.5 - n % 25] }))
// the positive tests: people a to b of the line (b not included), as one zone
const zone = (a, b) => { const ca = Math.floor(a / 25), ra = a % 25, cb = Math.floor(b / 25), rb = b % 25
  return { area: [[ca, 25 - ra], [ca + 1, 25 - ra], [ca + 1, 25], [cb + (rb ? 1 : 0), 25], [cb + (rb ? 1 : 0), 25 - rb], [cb, 25 - rb], [cb, 0], [ca, 0]], color: 'blue' } }
const top = (x, label, color, anchor = 'start') => ({ text: [x, 26.3], label, color, anchor })
const SPLIT = (sick, healthyPlus, rest) => [zone(1, 109), ...people([1, sick.fn], [9, sick.tp], [99, healthyPlus], [891, rest])]
window.SCENE = {
  nodes: {
    crowd: { at: [0, 0], kind: 'chart', w: 10, h: 6.25, x: [0, 40], y: [0, 25] },
  },
  metrics: ['Prior', 'Tests positifs', 'Posterior'],
  legend: { malade: '#b7791f', sain: '#9a9a9a', 'sain, test positif': '#c4242a' },
  steps: [
    { name: 'Positif : 90 % de risque ?', text: 'Un test trouve 90 % des malades et se trompe sur 10 % des gens sains (exemple inventé). Ton test revient positif. La réponse qui vient toute seule, « 90 % de chances d\'être malade », est fausse. Pour le voir, on fait passer le test à <b>1000 personnes</b> et on compte.',
      chart: { crowd: [...people([1000, SEEN]), top(0, '1000 personnes, un point chacune')] },
      metrics: { Prior: '?', 'Tests positifs': '?', Posterior: '?' } },
    { name: 'Le prior : 10 malades', text: 'Avant tout test, la maladie touche 1 % des gens : 1000 × 0,01 = <b>10 malades</b>, et 990 personnes saines. C\'est le <i>prior</i>, P(malade) = 0,01 : ce que tu crois avant d\'avoir vu la moindre preuve.',
      chart: { crowd: [...people([10, SICK], [990, SEEN]), top(0, '10 malades', 'yellow'), top(40, '990 sains', 'grey', 'end')] },
      metrics: { Prior: '1 %' } },
    { name: 'La likelihood : 9 sur 10', text: 'Le test trouve 90 % des malades : 10 × 0,9 = <b>9 positifs</b>, et 1 malade qu\'il rate. C\'est la <i>likelihood</i>, P(positif | malade) = 0,9 : la preuve, si l\'hypothèse est vraie. C\'est ce chiffre qu\'on prend à tort pour la réponse.',
      chart: { crowd: [zone(1, 10), ...people([1, MISSED], [9, HIT], [990, SEEN]), top(0, '9 malades positifs, 1 raté', 'yellow')] } },
    { name: 'Les fausses alertes : 99', text: 'Le test se trompe sur 10 % des gens sains, et ils sont nombreux : 990 × 0,1 = <b>99 positifs</b> qui n\'ont rien. Les 891 autres sont négatifs, à raison.',
      chart: { crowd: [...SPLIT({ fn: MISSED, tp: HIT }, ALARM, SEEN), top(0, '9 malades positifs', 'yellow'), top(12, '99 sains positifs', 'red'), top(40, '891 sains négatifs', 'grey', 'end')] } },
    { name: 'Tous les positifs : 108', text: 'Toi, tu sais une seule chose : ton test est positif. Tu es donc l\'un des 9 + 99 = <b>108 positifs</b>, sans savoir lequel. C\'est l\'<i>evidence</i>, P(positif) = 108 / 1000 ; les négatifs ne te concernent plus.',
      chart: { crowd: [...SPLIT({ fn: { ...MISSED, ...OUT }, tp: HIT }, ALARM, OUT), top(0, '108 positifs : 9 + 99', 'blue')] },
      metrics: { 'Tests positifs': '108' } },
    { name: 'Le posterior : 9 sur 108', text: 'Parmi ces 108 positifs, 9 sont malades : 9 / 108 = <b>8,3 %</b>. C\'est le <i>posterior</i>, P(malade | positif). Le test a bien fait monter ta croyance, de 1 % à 8,3 %, mais les fausses alertes restent onze fois plus nombreuses que les vrais malades.',
      chart: { crowd: [...SPLIT({ fn: { ...MISSED, ...OUT }, tp: HIT }, ALARM, OUT), top(0, '9 vrais', 'yellow'), top(6, '99 fausses alertes', 'red'), top(40, '9 / 108 = 8,3 %', 'ink', 'end')] },
      metrics: { Posterior: ['8,3 %', 'good'] } },
    { name: 'La formule, c\'est ce comptage', text: 'Bayes : posterior = likelihood × prior / evidence. Divise chaque groupe par 1000 : 0,9 × 0,01 = 0,009 en haut ; 0,009 + 0,1 × 0,99 = 0,108 en bas. <b>0,009 / 0,108 = 0,083</b>. Le même 9 / 108, écrit en probabilités.',
      chart: { crowd: [...SPLIT({ fn: { ...MISSED, ...OUT }, tp: HIT }, ALARM, OUT), top(0, '0,9 × 0,01 = 0,009', 'yellow'), top(14, '0,1 × 0,99 = 0,099', 'red'), top(40, '0,009 / 0,108 = 0,083', 'ink', 'end')] } },
    { name: 'Changer le prior change tout', text: 'Même test, mais sur 1000 personnes qui ont déjà des symptômes, dont la moitié est malade. 500 × 0,9 = 450 vrais positifs ; 500 × 0,1 = 50 fausses alertes. Posterior : 450 / 500 = <b>90 %</b>. Le test n\'a pas changé, c\'est le prior qui décide.',
      chart: { crowd: [zone(50, 550), ...people([50, { ...MISSED, ...OUT }], [450, HIT], [50, ALARM], [450, OUT]), top(0, '450 vrais', 'yellow'), top(9, '50 fausses alertes', 'red'), top(40, '450 / 500 = 90 %', 'ink', 'end')] },
      metrics: { Prior: '50 %', 'Tests positifs': '500', Posterior: '90 %' } },
  ],
}
}
