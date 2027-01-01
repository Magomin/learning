// The scene of the lesson: four weights of a model stored on 4 bits each, by hand, and what one scale for a whole matrix does to a row of small weights.
// From the repo's lesson: 70 billion weights at 16 bits = 140 GB against the 80 GB of one A100 GPU; symmetric quantization as in its code
//   (scale = max |w| ÷ qmax, integer = round(w ÷ scale) kept between qmin and qmax, back = integer × scale; INT4: −8 to 7, so qmax = 7);
//   the rounding error of at most scale ÷ 2; one scale per tensor against one per channel (per row); AWQ protecting the weights that multiply
//   large activations, GPTQ and its calibration examples; its table for Llama 3 70B (perplexity 3.12 in FP16, 3.14 in FP8, 4.32 GPTQ INT4,
//   4.18 AWQ INT4; sizes 140, 70, 35, 35 GB), quoted as the repo gives it, and its reading of the perplexity gap (under 0.5 excellent, over 2 a problem).
// Invented here: the two rows of weights, (0.42, −0.13, 0.08, −0.29) and (0.07, −0.02, 0.04, −0.05), chosen so that the divisions fall right,
//   and the AWQ example (a rounding error of 0.02 against activations of 0.1 and 5).
// Computed here: 70 × 32 ÷ 8 = 280 GB, × 16 = 140, × 8 = 70, × 4 = 35; scale 0.42 ÷ 7 = 0.06; row 1 ÷ 0.06 = 7, −2.17, 1.33, −4.83 → 7, −2, 1, −5
//   → back 0.42, −0.12, 0.06, −0.30, errors 0, 0.01, 0.02, 0.01 (at most 0.03); row 2 with the same scale → 1, 0, 1, −1 → 0.06, 0, 0.06, −0.06;
//   row 2 with its own scale 0.07 ÷ 7 = 0.01 → 7, −2, 4, −5, no error; 0.02 × 0.1 = 0.002 and 0.02 × 5 = 0.1; 4.18 − 3.12 = 1.06, 4.32 − 3.12 = 1.20.
// The picture: memory as bars, the weights as points above a ruler whose graduations are the values 4 bits can store, the rounding as arrows.
// Blue = the weight as trained, grey = the values the format can store, green = what is stored, red = what is lost.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',').replace('-', '−')
const CHART = { at: px(0, 250), kind: 'chart', w: 8, h: 5 }
const A = [0.42, -0.13, 0.08, -0.29], B = [0.07, -0.02, 0.04, -0.05]
// the graduations of a ruler of step s: the 16 values of INT4, from −8 to 7 steps
const ruler = (s) => Array.from({ length: 16 }, (_, k) => ({ seg: [[(k - 8) * s, 0], [(k - 8) * s, 0.2]], color: 'grey' }))
const trained = (ws) => ws.flatMap((w) => [{ dot: [w, 1.6], color: 'blue', r: 5 }, { text: [w, 1.93], label: fr(w), color: 'blue' }])
// each weight falls on the nearest graduation; red when the stored value is not the weight
const stored = (ws, s) => ws.flatMap((w) => { const q = Math.round(w / s), off = Math.abs(q * s - w) > 1e-9
  return [{ arrow: [[w, 1.5], [q * s, 0.12]], color: off ? 'red' : 'green' }, { dot: [q * s, 0], color: 'green', r: 5 }, { text: [q * s, -0.3], label: fr(q), color: 'green' }] })
window.SCENE = {
  nodes: {
    mem: { ...CHART, x: [0.3, 5.5], y: [-55, 390], ticks: { y: [80, 140, 280] }, axes: { y: 'mémoire (Go)' } },
    row: { ...CHART, x: [-0.54, 0.54], y: [-0.55, 2.6], draw: trained(A) },
    tab: { at: px(0, 250), kind: 'matrix', cw: 66, size: 1.1, rows: [['poids', 0.42, -0.13, 0.08, -0.29], ['entier', 7, -2, 1, -5], ['× 0,06', 0.42, -0.12, 0.06, '−0,30'], ['erreur', 0, 0.01, 0.02, 0.01]] },
    small: { ...CHART, x: [-0.1, 0.1], y: [-0.55, 2.6], draw: trained(B) },
    awq: { ...CHART, x: [0.3, 2.7], y: [-0.03, 0.135], axes: { y: 'erreur en sortie' } },
    ppl: { ...CHART, x: [0.3, 4.7], y: [-1.6, 6], ticks: { y: [3.12] }, axes: { y: 'perplexity' } },
  },
  metrics: ['Bits par poids', 'Pas de la règle', 'Erreur max'],
  legend: { 'poids entraîné': '#1d5fbf', 'valeurs possibles': '#9a9a9a', 'valeur stockée': '#2e7d32', 'ce qui est perdu': '#c4242a' },
  steps: [
    { name: 'Un modèle, c\'est de la mémoire', text: 'Un poids est un nombre, écrit sur des <i>bits</i> (des 0 et des 1 ; 8 bits font un octet). En <b>FP16</b>, le format courant, chaque poids prend 16 bits, soit 2 octets. Un modèle de 70 milliards de poids : 70 × 2 = <b>140 Go</b>. La carte graphique A100 que cite le dépôt en a 80 : il en faut deux. La <i>quantization</i> écrit chaque poids sur moins de bits : 8 bits, 70 Go ; 4 bits, <b>35 Go</b>, une seule carte suffit.',
      show: ['mem'], chart: { mem: [{ bar: [1, 280], width: 0.6, color: 'grey', label: '280 Go' }, { bar: [2, 140], width: 0.6, color: 'blue', label: '140 Go' }, { bar: [3, 70], width: 0.6, color: 'green', label: '70 Go' }, { bar: [4, 35], width: 0.6, color: 'green', label: '35 Go' },
        { text: [1, -28], label: '32 bits' }, { text: [2, -28], label: '16 bits' }, { text: [3, -28], label: '8 bits' }, { text: [4, -28], label: '4 bits' },
        { seg: [[0.3, 80], [2.55, 80]], dash: true, color: 'red' }, { seg: [[3.45, 80], [5.5, 80]], dash: true, color: 'red' }, { text: [5.45, 100], label: 'une A100 : 80 Go', color: 'red', anchor: 'end' }] },
      metrics: { 'Bits par poids': '16 → 4', 'Pas de la règle': '–', 'Erreur max': '–' } },
    { name: '4 bits : une règle à 16 graduations', text: 'Avec 4 bits on n\'écrit que 2 × 2 × 2 × 2 = <b>16 entiers</b>, de −8 à 7 : c\'est le format <b>INT4</b>. Il faut donc une règle à 16 graduations qui couvre les poids. Exemple inventé, quatre poids : 0,42, −0,13, 0,08 et −0,29. Le plus grand en valeur absolue vaut 0,42 et doit tomber sur l\'entier 7. Le pas de la règle, le <i>scale</i>, vaut donc 0,42 ÷ 7 = <b>0,06</b>.',
      show: ['row'], chart: { row: [...ruler(0.06), { text: [0.27, 0.6], label: 'pas : 0,42 ÷ 7 = 0,06', color: 'grey' }, { text: [-0.27, 0.6], label: '16 graduations', color: 'grey' }, { text: [-0.48, -0.3], label: '−8', color: 'grey' }, { text: [0, -0.3], label: '0', color: 'grey' }, { text: [0.42, -0.3], label: '7', color: 'grey' }] },
      metrics: { 'Bits par poids': '4', 'Pas de la règle': '0,06' } },
    { name: 'Diviser, arrondir', text: 'Chaque poids est divisé par le pas, puis arrondi à l\'entier le plus proche. 0,42 ÷ 0,06 = 7. −0,13 ÷ 0,06 = −2,17, arrondi à <b>−2</b>. 0,08 ÷ 0,06 = 1,33, arrondi à <b>1</b>. −0,29 ÷ 0,06 = −4,83, arrondi à <b>−5</b>. Le fichier ne garde que <b>7, −2, 1, −5</b>, sur 4 bits chacun, et le pas 0,06 une seule fois.',
      show: ['row'], chart: { row: [...ruler(0.06), ...stored(A, 0.06)] },
      metrics: { 'Bits par poids': '4', 'Pas de la règle': '0,06' } },
    { name: 'Revenir : entier × pas', text: 'Pour calculer, le modèle refait le chemin inverse : entier × pas. 7 × 0,06 = 0,42 ; −2 × 0,06 = −0,12 ; 1 × 0,06 = 0,06 ; −5 × 0,06 = −0,30. Trois poids sur quatre ont bougé : c\'est l\'erreur d\'arrondi, ici 0,01 ou 0,02. Elle ne dépasse jamais un demi-pas, soit <b>0,03</b>. Règle à retenir : petit pas, petite erreur.',
      show: ['tab'], cells: { tab: { '1,*': 'ok', '3,2': 'hot', '3,3': 'hot', '3,4': 'hot' } },
      metrics: { 'Erreur max': ['0,03', 'good'] } },
    { name: 'Un seul pas pour tout : la ligne écrasée', text: 'Une matrice a beaucoup de lignes. Avec <b>un seul pas pour toute la matrice</b> (<i>per-tensor</i>), il reste fixé par le plus gros poids : 0,06. Prends une autre ligne, aux poids petits : 0,07, −0,02, 0,04 et −0,05. Divisés par 0,06 et arrondis : 1, 0, 1, −1. Relus : 0,06, 0, 0,06, −0,06. Le −0,02 a disparu, 0,07 et 0,04 sont devenus le même nombre : la ligne n\'a plus que trois valeurs possibles.',
      show: ['small'], chart: { small: [...ruler(0.06), ...stored(B, 0.06), { text: [0, 2.38], label: 'règle de la matrice : pas 0,06', color: 'red' }] },
      metrics: { 'Pas de la règle': ['0,06 pour tout', 'bad'], 'Erreur max': ['0,03', 'bad'] } },
    { name: 'Un pas par ligne', text: 'La parade, <i>per-channel</i> : chaque ligne a <b>son propre pas</b>. Pour celle-ci : 0,07 ÷ 7 = <b>0,01</b>. Divisés et arrondis : 7, −2, 4, −5. Relus : 0,07, −0,02, 0,04, −0,05, sans erreur ici parce que l\'exemple tombe juste ; en général l\'erreur reste sous un demi-pas, 0,005 au lieu de 0,03. Le prix : un pas à stocker par ligne au lieu d\'un par matrice. Toutes les méthodes sérieuses font au moins ça.',
      show: ['small'], chart: { small: [...ruler(0.01), ...stored(B, 0.01), { text: [0, 2.38], label: 'règle de la ligne : pas 0,01', color: 'green' }] },
      metrics: { 'Pas de la règle': ['0,01 pour la ligne', 'good'], 'Erreur max': ['0,005', 'good'] } },
    { name: 'Toutes les erreurs ne se valent pas', text: 'Dans le calcul, un poids multiplie une <i>activation</i> : le nombre qui lui arrive d\'en amont. Exemple inventé : deux poids arrondis avec la même erreur, 0,02. L\'un reçoit 0,1 : la sortie bouge de 0,002. L\'autre reçoit 5 : elle bouge de <b>0,1</b>, cinquante fois plus. <b>AWQ</b> fait passer quelques exemples dans le modèle (la <i>calibration</i>), repère les poids aux grandes activations et les protège. <b>GPTQ</b> mesure aussi, puis corrige les poids suivants pour compenser chaque arrondi.',
      show: ['awq'], chart: { awq: [{ bar: [1, 0.002], width: 0.6, color: 'green', label: '0,02 × 0,1 = 0,002' }, { bar: [2, 0.1], width: 0.6, color: 'red', label: '0,02 × 5 = 0,1' },
        { text: [1, -0.016], label: 'activation 0,1' }, { text: [2, -0.016], label: 'activation 5' }] },
      metrics: { 'Pas de la règle': '–', 'Erreur max': '0,02 des deux côtés' } },
    { name: 'Le prix en qualité', text: 'Un modèle quantizé se juge comme un autre, par sa <i>perplexity</i> (entre combien de tokens il hésite, plus bas est mieux). Tableau du dépôt pour Llama 3 70B : 3,12 en FP16, 3,14 en FP8 (8 bits), <b>4,18</b> en 4 bits avec AWQ, 4,32 avec GPTQ. L\'écart en 4 bits : 4,18 − 3,12 = 1,06. Sa grille de lecture : moins de 0,5, excellent ; de 1 à 2, acceptable ; plus de 2, quelque chose a cassé. Quatre fois moins de mémoire pour un point de perplexity.',
      show: ['ppl'], chart: { ppl: [{ bar: [1, 3.12], width: 0.6, color: 'blue', label: '3,12' }, { bar: [2, 3.14], width: 0.6, color: 'green', label: '3,14' }, { bar: [3, 4.18], width: 0.6, color: 'green', label: '4,18' }, { bar: [4, 4.32], width: 0.6, color: 'green', label: '4,32' },
        { text: [1, -0.55], label: 'FP16' }, { text: [2, -0.55], label: 'FP8' }, { text: [3, -0.55], label: 'AWQ' }, { text: [4, -0.55], label: 'GPTQ' },
        { text: [1, -1.2], label: '140 Go', color: 'grey' }, { text: [2, -1.2], label: '70 Go', color: 'grey' }, { text: [3, -1.2], label: '35 Go', color: 'grey' }, { text: [4, -1.2], label: '35 Go', color: 'grey' },
        { seg: [[0.3, 3.12], [4.7, 3.12]], dash: true, color: 'blue' }, { text: [3.5, 5.5], label: 'en 4 bits : + 1,06 et + 1,20', color: 'red' }] },
      metrics: { 'Bits par poids': '4', 'Pas de la règle': 'un par ligne', 'Erreur max': '+ 1,06 de perplexity' } },
  ],
}
}
