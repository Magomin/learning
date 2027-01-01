// The scene of the lesson: how a language model picks its next token. An invented example: four candidate tokens with logits 2, 1, 0, −1.
// The rules are the repo's lesson: p = softmax(logits / T), the discrete inverse-CDF draw (first token whose cumulative sum passes u),
// top-k (keep the k most probable, renormalise), top-p (keep the smallest set whose sum reaches p, renormalise).
// Every figure is computed below from those rules. T = 1: 0.644, 0.237, 0.087, 0.032. T = 0.5: 0.865, 0.117, 0.016, 0.002. T = 2: 0.455, 0.276, 0.167, 0.102.
// Three pictures, stacked: the logits (a matrix), the probabilities (bars), and a ruler from 0 to 1 cut in four segments as wide as the probabilities,
// where the uniform number u lands. A colour is a token through the whole scene (blue chat, green chien, yellow lapin, red vélo); grey is a token cut off.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const TOK = ['chat', 'chien', 'lapin', 'vélo'], COL = ['blue', 'green', 'yellow', 'red']
const softmax = (z, T = 1) => { const e = z.map((v) => Math.exp(v / T)), s = e.reduce((a, b) => a + b); return e.map((v) => v / s) }
const keep = (p, n) => { const s = p.slice(0, n).reduce((a, b) => a + b); return p.map((v, i) => (i < n ? v / s : 0)) }
const pct = (v) => (v < 0.01 ? (v * 100).toFixed(1).replace('.', ',') : Math.round(v * 100)) + ' %'
// the bars: the probabilities in force; a token cut off keeps its old height, in grey
const bars = (p, old = p) => p.flatMap((v, i) => [{ text: [i + 1, -0.1], label: TOK[i], color: 'ink' }, v ? { bar: [i + 1, v], width: 0.62, color: COL[i], label: pct(v) } : { bar: [i + 1, old[i]], width: 0.62, color: 'grey', label: 'coupé' }])
// the ruler: the same probabilities end to end, and where u falls
const ruler = (p, u) => {
  let c = 0, shown = 0, hit = null
  const marks = [{ text: [0, -0.4], label: '0', color: 'ink' }, { text: [1, -0.4], label: '1', color: 'ink' }]
  p.forEach((v, i) => {
    if (!v) return
    marks.push({ bar: [c + v / 2, 1], width: v, color: COL[i] })
    if (v > 0.11) marks.push({ text: [c + v / 2, 0.5], label: TOK[i], color: 'ink' })
    if (hit == null && u != null && u < c + v) hit = i
    c += v
    if (c - shown > 0.09 && 1 - c > 0.07) { marks.push({ text: [c, -0.4], label: c.toFixed(2).replace('.', ','), color: 'ink' }); shown = c }
  })
  if (u != null) marks.push({ arrow: [[u, 1.75], [u, 1.05]], color: 'ink' }, { text: u > 0.5 ? [u - 0.02, 1.55] : [u + 0.02, 1.55], label: 'u = ' + u.toFixed(2).replace('.', ',') + ' → ' + TOK[hit], color: 'ink', anchor: u > 0.5 ? 'end' : 'start' })
  return marks
}
const Z = [2, 1, 0, -1], P1 = softmax(Z), COLD = softmax(Z, 0.5), HOT = softmax(Z, 2), SURE = softmax([5, 1, 0, -1])
window.SCENE = {
  nodes: {
    logits: { at: [-5.6, -5.6], kind: 'matrix', cw: 62, rows: [TOK, Z], label: 'logits : un score par token' },
    probs: { at: [0, 0], kind: 'chart', w: 9, h: 4.4, x: [0.4, 4.6], y: [0, 1.3], ticks: { y: [0.5, 1] }, axes: { y: 'probabilité' } },
    rule: { at: [3.1, 3.1], kind: 'chart', w: 9, h: 1, x: [0, 1], y: [0, 1] },
  },
  metrics: ['Réglage', 'Nombre tiré u', 'Token choisi'],
  steps: [
    { name: 'Des scores aux probabilités', text: 'Le modèle a lu « J\'ai adopté un » et sort un score par token possible, un <i>logit</i> : chat 2, chien 1, lapin 0, vélo −1 (exemple inventé, quatre <i>tokens</i> au lieu de 50 000). <i>Softmax</i> les change en probabilités : e ≈ 2,718 à la puissance du score, divisé par la somme. e² = 7,39 ; e¹ = 2,72 ; e⁰ = 1 ; e⁻¹ = 0,37 ; somme 11,47. Chat : 7,39 ÷ 11,47 = <b>64 %</b>.',
      show: ['logits', 'probs'], chart: { probs: bars(P1) },
      metrics: { Réglage: 'aucun', 'Nombre tiré u': '–', 'Token choisi': '–' } },
    { name: 'Tirer : une règle de 0 à 1', text: 'Pour choisir, on pose les probabilités bout à bout sur une règle : chat de 0 à 0,64, chien jusqu\'à 0,88, lapin jusqu\'à 0,97, vélo jusqu\'à 1. Puis on tire un nombre u au hasard entre 0 et 1, tous aussi probables. Ici <b>u = 0,70</b> : il tombe dans le segment de <b>chien</b>. Plus un segment est large, plus u y tombe souvent.',
      chart: { probs: bars(P1), rule: ruler(P1, 0.7) },
      metrics: { 'Nombre tiré u': '0,70', 'Token choisi': 'chien' } },
    { name: 'Un autre tirage : lapin', text: 'Nouveau tirage, <b>u = 0,95</b> : entre 0,88 et 0,97, donc <b>lapin</b>. C\'est ça, le <i>sampling</i> : sur 100 tirages, environ 64 chat, 24 chien, 9 lapin, 3 vélo. Prendre toujours le plus probable (<i>greedy</i>) donnerait « chat » à chaque fois, et la même phrase à chaque fois.',
      chart: { probs: bars(P1), rule: ruler(P1, 0.95) },
      metrics: { 'Nombre tiré u': '0,95', 'Token choisi': 'lapin' } },
    { name: 'Température 0,5 : plus tranché', text: 'La <i>temperature</i> T divise les logits avant softmax. Avec T = 0,5 ils doublent : 4, 2, 0, −2. Les écarts grandissent, et chat passe de 64 % à <b>86 %</b>. Le même u = 0,95 tombe maintenant sur <b>chien</b> : lapin n\'a plus que 2 % de la règle.',
      rows: { logits: [TOK, [4, 2, 0, -2]] }, cells: { logits: { '1,*': 'on' } }, badge: { logits: 'logits ÷ 0,5' }, chart: { probs: bars(COLD), rule: ruler(COLD, 0.95) },
      metrics: { Réglage: 'T = 0,5', 'Nombre tiré u': '0,95', 'Token choisi': 'chien' } },
    { name: 'Température 2 : plus plat', text: 'Avec T = 2 les logits sont divisés par deux : 1 ; 0,5 ; 0 ; −0,5. Les écarts fondent : chat tombe à <b>46 %</b>, vélo monte de 3 % à <b>10 %</b>. Le même u = 0,95 sort <b>vélo</b> : « J\'ai adopté un vélo ». La température ne retire aucun token, elle déplace la probabilité.',
      rows: { logits: [TOK, [1, 0.5, 0, -0.5]] }, cells: { logits: { '1,*': 'on' } }, badge: { logits: 'logits ÷ 2' }, chart: { probs: bars(HOT), rule: ruler(HOT, 0.95) },
      metrics: { Réglage: ['T = 2', 'bad'], 'Nombre tiré u': '0,95', 'Token choisi': ['vélo', 'bad'] } },
    { name: 'Top-k : garder les k premiers', text: 'Retour à T = 1. <i>Top-k</i> coupe la queue : avec k = 2 on garde chat et chien, on jette le reste. Leurs probabilités ne font plus que 0,88 : on divise chacune par 0,88 pour revenir à 100 %. Chat : 0,64 ÷ 0,88 = <b>73 %</b> ; chien : <b>27 %</b>. u = 0,95 sort <b>chien</b>, et vélo ne peut plus sortir.',
      chart: { probs: bars(keep(P1, 2), P1), rule: ruler(keep(P1, 2), 0.95) },
      metrics: { Réglage: 'top-k, k = 2', 'Nombre tiré u': '0,95', 'Token choisi': 'chien' } },
    { name: 'Top-p : garder jusqu\'à p', text: '<i>Top-p</i> ne compte pas les tokens, il additionne les probabilités, de la plus grande à la plus petite, et s\'arrête dès que la somme atteint p. Avec p = 0,9 : 0,64, puis 0,88, puis 0,97 ≥ 0,9 : <b>trois tokens</b> gardés. Divisées par 0,97 : 67 %, 24 %, 9 %. u = 0,95 sort <b>lapin</b>.',
      chart: { probs: bars(keep(P1, 3), P1), rule: ruler(keep(P1, 3), 0.95) },
      metrics: { Réglage: 'top-p, p = 0,9', 'Nombre tiré u': '0,95', 'Token choisi': 'lapin' } },
    { name: 'Quand le modèle est sûr', text: 'Autre phrase, où le logit de chat vaut 5 : softmax lui donne <b>97 %</b>. Top-p à 0,9 s\'arrête au premier token, puisque 0,97 ≥ 0,9 : un seul candidat, qui prend 100 % de la règle. Top-k à 2 en garderait toujours deux, même quand le second ne vaut que 2 %. Top-p s\'adapte à la certitude du modèle, top-k non.',
      rows: { logits: [TOK, [5, 1, 0, -1]] }, cells: { logits: { '1,0': 'on' } }, chart: { probs: bars(keep(SURE, 1), SURE), rule: ruler(keep(SURE, 1), 0.95) },
      metrics: { Réglage: ['top-p, p = 0,9', 'good'], 'Nombre tiré u': '0,95', 'Token choisi': ['chat', 'good'] } },
  ],
}
}
