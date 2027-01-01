// The scene of the lesson. An invented example: 1000 people, 1 % of them sick, a test that finds 90 % of the sick
// and is wrongly positive for 10 % of the healthy. Every count is computed from those three numbers; a bar's height is its count
// (2 high for 1000 people, with a floor so that 1 person stays visible). Yellow is sick, grey is healthy; a state marks the positive tests. The last step is the same test with half the people sick.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const bar = (c, count, color, label) => ({ at: P(c, 0), dims: [0.9, 0.9, Math.max(count * 2 / 1000, 0.04)], color, label, text: String(count) })
const GROUPS = ['tp', 'fn', 'fp', 'tn'], HALF = ['tp2', 'fn2', 'fp2', 'tn2']
window.SCENE = {
  nodes: {
    all: bar(2.4, 1000, 'white', '1000 personnes'),
    sick: bar(0.8, 10, 'yellow', 'malades'), healthy: bar(4, 990, 'grey', 'sains'),
    tp: bar(0, 9, 'yellow', 'malades +'), fn: bar(1.6, 1, 'yellow', 'malades −'), fp: bar(3.2, 99, 'grey', 'sains +'), tn: bar(4.8, 891, 'grey', 'sains −'),
    tp2: bar(0, 450, 'yellow', 'malades +'), fn2: bar(1.6, 50, 'yellow', 'malades −'), fp2: bar(3.2, 50, 'grey', 'sains +'), tn2: bar(4.8, 450, 'grey', 'sains −'),
  },
  metrics: ['Prior', 'Tests positifs', 'Posterior'],
  legend: { malade: '#f6e3a6', sain: '#e4e4e4' },
  steps: [
    { name: 'Positif : 90 % de risque ?', text: 'Un test trouve 90 % des malades et se trompe sur 10 % des gens sains (exemple inventé). Ton test revient positif. La réponse qui vient toute seule, « 90 % de chances d\'être malade », est fausse. Pour le voir, on fait passer le test à <b>1000 personnes</b> et on compte.',
      show: ['all'],
      metrics: { Prior: '?', 'Tests positifs': '?', Posterior: '?' } },
    { name: 'Le prior : 10 malades', text: 'Avant tout test, la maladie touche 1 % des gens : 1000 × 0,01 = <b>10 malades</b>, et 990 personnes saines. C\'est le <i>prior</i>, P(malade) = 0,01 : ce que tu crois avant d\'avoir vu la moindre preuve.',
      show: ['sick', 'healthy'],
      metrics: { Prior: '1 %' } },
    { name: 'La likelihood : 9 sur 10', text: 'Le test trouve 90 % des malades : 10 × 0,9 = <b>9 positifs</b>, et 1 malade qu\'il rate. C\'est la <i>likelihood</i>, P(positif | malade) = 0,9 : la preuve, si l\'hypothèse est vraie. C\'est ce chiffre qu\'on prend à tort pour la réponse.',
      show: ['tp', 'fn', 'healthy'], state: { tp: 'on' } },
    { name: 'Les fausses alertes : 99', text: 'Le test se trompe sur 10 % des gens sains, et ils sont nombreux : 990 × 0,1 = <b>99 positifs</b> qui n\'ont rien. Les 891 autres sont négatifs, à raison.',
      show: GROUPS, state: { tp: 'on', fp: 'hot' } },
    { name: 'Tous les positifs : 108', text: 'Toi, tu sais une seule chose : ton test est positif. Tu es donc l\'un des 9 + 99 = <b>108 positifs</b>, sans savoir lequel. C\'est l\'<i>evidence</i>, P(positif) = 108 / 1000 ; les négatifs ne te concernent plus.',
      show: GROUPS, state: { tp: 'on', fp: 'on', fn: 'off', tn: 'off' },
      metrics: { 'Tests positifs': '108' } },
    { name: 'Le posterior : 9 sur 108', text: 'Parmi ces 108 positifs, 9 sont malades : 9 / 108 = <b>8,3 %</b>. C\'est le <i>posterior</i>, P(malade | positif). Le test a bien fait monter ta croyance, de 1 % à 8,3 %, mais les fausses alertes restent onze fois plus nombreuses que les vrais malades.',
      show: GROUPS, state: { tp: 'ok', fp: 'hot', fn: 'off', tn: 'off' }, badge: { tp: '9 vrais', fp: '99 fausses alertes' },
      metrics: { Posterior: ['8,3 %', 'good'] } },
    { name: 'La formule, c\'est ce comptage', text: 'Bayes : posterior = likelihood × prior / evidence. Divise chaque barre par 1000 : 0,9 × 0,01 = 0,009 en haut ; 0,009 + 0,1 × 0,99 = 0,108 en bas. <b>0,009 / 0,108 = 0,083</b>. Le même 9 / 108, écrit en probabilités.',
      show: GROUPS, state: { tp: 'ok', fp: 'hot', fn: 'off', tn: 'off' }, badge: { tp: '0,9 × 0,01', fp: '0,1 × 0,99' } },
    { name: 'Changer le prior change tout', text: 'Même test, mais sur 1000 personnes qui ont déjà des symptômes, dont la moitié est malade. 500 × 0,9 = 450 vrais positifs ; 500 × 0,1 = 50 fausses alertes. Posterior : 450 / 500 = <b>90 %</b>. Le test n\'a pas changé, c\'est le prior qui décide.',
      show: HALF, state: { tp2: 'ok', fp2: 'hot', fn2: 'off', tn2: 'off' },
      metrics: { Prior: '50 %', 'Tests positifs': '500', Posterior: '90 %' } },
  ],
}
}
