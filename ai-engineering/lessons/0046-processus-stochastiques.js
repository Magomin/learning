// The scene of the lesson. Two pictures, one shown per step.
// walk: a random walk of 16 coin flips, position against step. The flips are invented here (four fixed sequences, ending at +2, +6, −4, +6);
// the envelope ±√n and the figures √100 = 10, √10000 = 100 are the repo's lesson.
// P and dist: the repo's weather chain (sunny, rainy, cloudy) with its transition matrix, and the distribution of the weather day after day,
// recomputed here by multiplying by P: from sunny 0.7/0.1/0.2, 0.60/0.15/0.25, 0.565/0.17/0.265, 0.5525/0.1775/0.27;
// from rainy 0.3/0.4/0.3 … day 8: 0.545/0.182/0.273. The fixed point is exactly 6/11, 2/11, 3/11 (the repo rounds it to 0.55, 0.18, 0.27).
// Colours: yellow sunny, blue rainy, green cloudy, grey an earlier day or another walk, red the √n envelope.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const fr = (v) => String(v).replace('.', ',')
const path = (flips) => { let p = 0; return [[0, 0], ...[...flips].map((c, n) => [n + 1, p += c === '+' ? 1 : -1])] }
const MAIN = path('+-++--+-+--+++-+'), OTHERS = ['++-+++-+--++-+++', '-+--+---++--+-+-', '--+-+++++-++++-+'].map(path)
const root = (sign) => ({ curve: Array.from({ length: 65 }, (_, i) => [i / 4, sign * Math.sqrt(i / 4)]), color: 'red', dash: true })
const COLOR = ['yellow', 'blue', 'green'], NAMES = ['soleil', 'pluie', 'nuages']
const M = [['', ...NAMES], ['soleil', 0.7, 0.1, 0.2], ['pluie', 0.3, 0.4, 0.3], ['nuages', 0.4, 0.2, 0.4]]
const bars = (d, x = 0, width = 0.5, grey) => d.map((v, n) => ({ bar: [n + 1 + x, v], width, color: grey ? 'grey' : COLOR[n], label: grey ? null : fr(v) }))
const FIXED = [0.545, 0.182, 0.273]
const fixed = FIXED.map((v, n) => ({ seg: [[n + 0.55, v], [n + 1.45, v]], dash: true, color: 'ink' }))
const day = (n, d) => ({ Jour: String(n), Soleil: fr(d[0]), Pluie: fr(d[1]), Nuages: fr(d[2]) })
const CHAIN = ['P', 'dist']
window.SCENE = {
  nodes: {
    walk: { at: P(0, 5.6), kind: 'chart', w: 8, h: 8, x: [0, 19.5], y: [-5.4, 6.8], ticks: { x: [4, 8, 12, 16], y: [-4, -2, 2, 4] }, axes: { x: 'pas n', y: 'position' } },
    P: { at: P(0, 0), kind: 'matrix', cw: 72, size: 1.15, rows: M, label: 'P : aujourd\'hui → demain' },
    dist: { at: P(0, 5.6), kind: 'chart', w: 8, h: 4, x: [0.3, 3.7], y: [0, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' },
      draw: NAMES.map((word, n) => ({ text: [n + 1, -0.13], label: word })) },
  },
  metrics: ['Jour', 'Soleil', 'Pluie', 'Nuages'],
  steps: [
    { name: 'Une pièce, un pas', text: 'Un <i>processus stochastique</i> est du hasard qui avance dans le temps, chaque pas partant du précédent. Le plus simple, la <i>random walk</i> (marche au hasard) : on part de 0, on lance une pièce, face +1, pile −1. Ici 16 lancers inventés : la marche finit à <b>+2</b>.',
      show: ['walk'], chart: { walk: [{ curve: MAIN, color: 'ink' }, { dot: [16, 2], color: 'ink' }, { text: [15.7, 2.9], label: 'fin : +2', anchor: 'end' }] },
      metrics: { Jour: '–', Soleil: '–', Pluie: '–', Nuages: '–' } },
    { name: 'L\'écart grandit comme √n', text: 'Trois autres marches finissent à +6, −4 et +6. En moyenne elles restent autour de 0, la pièce est juste. Mais l\'écart typique à 0 après n pas vaut <b>√n</b>, la racine carrée de n : √16 = <b>4</b> ici, 10 après 100 pas, 100 après 10 000. Pour aller deux fois plus loin, il faut quatre fois plus de pas.',
      show: ['walk'], chart: { walk: [root(1), root(-1), { text: [0.8, -4.7], label: 'pointillé : ±√n', color: 'red', anchor: 'start' }, ...OTHERS.map((curve) => ({ curve, color: 'grey' })), { curve: MAIN, color: 'ink' },
        { dot: [16, 4], color: 'red', r: 5 }, { text: [16.5, 4], label: '√16 = 4', color: 'red', anchor: 'start' }, { dot: [16, -4], color: 'red', r: 5 }, { text: [16.5, -4], label: '−4', color: 'red', anchor: 'start' }] } },
    { name: 'Demain ne dépend que d\'aujourd\'hui', text: 'Une <i>Markov chain</i> (chaîne de Markov) saute entre des états, ici la météo du dépôt. Sa règle : demain ne dépend que d\'aujourd\'hui, pas des jours d\'avant. Tout tient dans la matrice P : une ligne par météo d\'aujourd\'hui, qui donne les chances de demain et dont la somme fait 1. Aujourd\'hui il fait soleil, c\'est sûr.',
      show: CHAIN, cells: { P: { '1,*': 'on' } }, chart: { dist: bars([1, 0, 0]) },
      metrics: day(0, [1, 0, 0]) },
    { name: 'Demain : la ligne du soleil', text: 'Demain se lit sur la ligne « soleil » : <b>0,7</b> soleil, <b>0,1</b> pluie, <b>0,2</b> nuages. On ne sait plus quel temps il fera, on connaît une distribution : trois chances dont la somme fait 1.',
      show: CHAIN, cells: { P: { '1,*': 'on' } }, chart: { dist: [...bars([1, 0, 0], -0.22, 0.3, true), ...bars([0.7, 0.1, 0.2], 0.15, 0.4)] },
      metrics: day(1, [0.7, 0.1, 0.2]) },
    { name: 'Après-demain : on repasse par P', text: 'Pour le soleil d\'après-demain, trois chemins mènent à lui : chaque chance de demain fois la colonne « soleil ». 0,7 × 0,7 + 0,1 × 0,3 + 0,2 × 0,4 = <b>0,60</b>. Pareil pour la pluie (0,15) et les nuages (0,25). Avancer d\'un jour, c\'est multiplier la distribution par P.',
      show: CHAIN, cells: { P: { '*,1': 'ok' } }, chart: { dist: [...bars([0.7, 0.1, 0.2], -0.22, 0.3, true), ...bars([0.6, 0.15, 0.25], 0.15, 0.4)] },
      metrics: day(2, [0.6, 0.15, 0.25]) },
    { name: 'Jour 3, jour 4 : ça se tasse', text: 'On recommence. Jour 3 : 0,565 / 0,17 / 0,265. Jour 4 : <b>0,55 / 0,18 / 0,27</b>. Le soleil a bougé de 0,10, puis 0,035, puis 0,013 : chaque multiplication change moins que la précédente.',
      show: CHAIN, chart: { dist: [...bars([0.6, 0.15, 0.25], -0.22, 0.3, true), ...bars([0.55, 0.18, 0.27], 0.15, 0.4)] },
      metrics: day(4, [0.55, 0.18, 0.27]) },
    { name: 'Le point fixe', text: 'La limite est la <i>stationary distribution</i> (distribution stationnaire) : celle que P ne change plus. Ici 6/11, 2/11, 3/11, soit <b>0,545 / 0,182 / 0,273</b>. Vérifie le soleil : 0,545 × 0,7 + 0,182 × 0,3 + 0,273 × 0,4 = 0,545. Sur le long terme, il fait soleil 55 % du temps.',
      show: CHAIN, cells: { P: { '*,1': 'ok' } }, chart: { dist: [...bars(FIXED), ...fixed] },
      metrics: { Jour: '∞', Soleil: ['0,545', 'good'], Pluie: '0,182', Nuages: '0,273' } },
    { name: 'Parti de la pluie : même arrivée', text: 'Repars d\'un jour de pluie. Jour 1 : 0,3 / 0,4 / 0,3 (en gris). Jour 8 : <b>0,545 / 0,182 / 0,273</b>, les traits pointillés. La chaîne a oublié son départ. Un modèle de langage fait le même geste à chaque mot : tirer le suivant dans une distribution qui dépend de l\'état présent.',
      show: CHAIN, cells: { P: { '2,*': 'on' } }, chart: { dist: [...bars([0.3, 0.4, 0.3], -0.22, 0.3, true), ...bars(FIXED, 0.15, 0.4), ...fixed] },
      metrics: { Jour: '8', Soleil: ['0,545', 'good'], Pluie: '0,182', Nuages: '0,273' } },
  ],
}
}
