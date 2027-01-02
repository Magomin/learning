// The scene of the lesson: Chameleon's early fusion followed on one tiny image, from its patches to one sequence of integers.
// From the repo's lesson and its code: the quantizer (nearest codebook entry by squared distance, the entry's index is the token),
// the shared vocabulary (text ids, then image ids = offset + code, then <image> and </image>), one sequence, one next-token softmax,
// the program that sends the ids after <image> to the VQ decoder, and Chameleon's figures: 1024 tokens for a 512 × 512 image, a codebook
// of 8192 entries, a single vocabulary of 65 536 ids.
// Every other figure is an invented example, recomputed with python:
//   codebook of 4 codes of 2 numbers: c0 [1, 1], c1 [4, 1], c2 [1, 4], c3 [4, 4]
//   4 patch vectors: p1 [1.5, 3.5], p2 [0.5, 1.5], p3 [3, 3.5], p4 [4.5, 4.5]
//   squared distances of p3: 10.25, 7.25, 4.25, 1.25 → code 3 ; p1 → 2 (0.5), p2 → 0 (0.5), p4 → 3 (0.5) ; codes 2, 0, 3, 3
//   vocabulary of 12 ids: words 0 to 5 (dessine, un, chat, il, dort, « . »), image codes 6 to 9, <image> 10, </image> 11 ; ids 8, 6, 9, 9
//   next-token probabilities after « un chat <image> »: 0.01 for each of the 8 ids that are not a likely code, 0.10, 0.04, 0.60, 0.15
//   for the ids 6 to 9 and 0.04 for </image> (sum 1) ; loss −ln(0.60) = 0.51
//   512 × 512 × 24 = 6 291 456 bits ; 8192 = 2^13, 1024 × 13 = 13 312 bits ; ratio 472.6
// The picture: the codebook and the patches as points on a plot, the codes, the vocabulary and the sequences as numbers between brackets,
// the document as word chips, the next-token distribution as bars, the adapter model as a server.
// Blue = what comes from the image, green = what the step computes or chooses, yellow = a separator, red = what is lost or impossible.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const CODES = [[1, 1], [4, 1], [1, 4], [4, 4]], PATCHES = [[1.5, 3.5], [0.5, 1.5], [3, 3.5], [4.5, 4.5]], BASE = 6
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
const nearest = (p) => CODES.reduce((best, c, k) => (d2(p, c) < d2(p, CODES[best]) ? k : best), 0)
const PICKED = PATCHES.map(nearest), IDS = PICKED.map((k) => k + BASE)
const fr = (x) => String(x).replace('.', ',')
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const book = CODES.flatMap((c, k) => [{ dot: c, color: 'ink', r: 7 }, say(c[0], c[1] - 0.5, `c${k}`)])
// p3's name goes above its point: to its right runs the line to c3
const patch = (n) => (n === 2 ? [{ dot: PATCHES[n], color: 'blue', r: 5 }, say(2.8, 3.95, 'p3', 'blue')] : [{ dot: PATCHES[n], color: 'blue', r: 5, label: `p${n + 1}` }])
const PROBS = [0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.10, 0.04, 0.60, 0.15, 0.01, 0.04]
const chip = (x, y, text, color) => ({ at: px(x, y), kind: 'token', text, color })
window.SCENE = {
  nodes: {
    pic: { at: px(-115, 185), kind: 'matrix', cw: 40, rows: [['p1', 'p2'], ['p3', 'p4']], label: 'image : 4 patches' },
    llm: { at: px(5, 200), kind: 'server', color: 'grey', label: 'LLM' },
    word: { at: px(120, 170), kind: 'token', text: 'un chat', label: 'sortie' },
    cb: { at: px(0, 340), kind: 'chart', w: 7, h: 5, x: [0, 5.6], y: [0, 5.4], ticks: { x: [1, 4], y: [1, 4] } },
    codes: { at: px(0, 75), kind: 'matrix', rows: [PICKED.slice(0, 2), PICKED.slice(2)], label: 'codes de l\'image' },
    vocab: { at: px(0, 170), kind: 'matrix', cw: 110, rows: [['6 mots', '0 à 5'], ['4 codes image', '6 à 9'], ['<image>', '10'], ['</image>', '11']], label: 'un seul vocabulaire : 12 ids' },
    ids: { at: px(0, 300), kind: 'matrix', rows: [IDS.slice(0, 2), IDS.slice(2)], label: 'ids de l\'image' },
    t1: chip(-120, 110, 'un', 'white'), t2: chip(-55, 110, 'chat', 'white'), t3: chip(30, 110, '<image>', 'yellow'), t4: chip(115, 110, '8', 'blue'),
    t5: chip(-125, 165, '6', 'blue'), t6: chip(-70, 165, '9', 'blue'), t7: chip(-15, 165, '9', 'blue'), t8: chip(70, 165, '</image>', 'yellow'),
    line: { at: px(0, 270), kind: 'matrix', rows: [[1, 2, 10, ...IDS, 11]], label: 'ce que lit le transformer' },
    next: { at: px(0, 340), kind: 'chart', w: 7.4, h: 4.6, x: [-0.7, 11.7], y: [0, 0.75], ticks: { x: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], y: [0.25, 0.5] }, axes: { y: 'probabilité du token suivant' } },
    out: { at: px(0, 110), kind: 'matrix', rows: [[10, ...IDS, 11, 3, 4]], label: 'ce que le modèle écrit' },
    back: { at: px(0, 320), kind: 'matrix', cw: 74, rows: [['id', 'code', 'vecteur'], ...IDS.map((id) => [id, id - BASE, `[${CODES[id - BASE].join(' ; ')}]`])], label: 'ce que rend le décodeur' },
  },
  links: [['pic', 'llm'], ['llm', 'word']],
  metrics: ['L\'image est', 'Calcul', 'Résultat'],
  legend: { 'vient de l\'image': '#1d5fbf', 'calculé, choisi': '#2e7d32', 'séparateur': '#b7791f', 'perdu, impossible': '#c4242a' },
  steps: [
    { name: 'Jusqu\'ici : l\'image entre, ne sort pas', text: 'Dans les modèles vus jusqu\'ici (LLaVA, BLIP-2…), l\'image entre dans le LLM par un pont, sous forme de vecteurs à virgule qui n\'ont <b>aucun numéro</b> dans le vocabulaire. Or un LLM ne sait écrire qu\'une chose : le numéro du token suivant, pris dans ce vocabulaire. Il peut donc lire une image, jamais en écrire une.',
      show: ['pic', 'llm', 'word'], cells: { pic: { '*,0': 'on', '*,1': 'on' } }, state: { llm: 'hot' }, badge: { llm: 'écrit des mots, rien d\'autre' },
      metrics: { 'L\'image est': '4 vecteurs', Calcul: '–', 'Résultat': ['texte seul', 'bad'] } },
    { name: 'Un codebook : la liste des vecteurs permis', text: 'Chameleon (Meta, 2024) donne un numéro à chaque morceau d\'image. Il lui faut un <i>codebook</i> : une liste de vecteurs appris, numérotés. Exemple inventé : 4 codes de 2 nombres, c0 = [1 ; 1], c1 = [4 ; 1], c2 = [1 ; 4], c3 = [4 ; 4], chacun un point sur le dessin. Celui de Chameleon en compte 8192.',
      show: ['cb'], chart: { cb: book },
      metrics: { 'L\'image est': '4 vecteurs', Calcul: '–', 'Résultat': '4 codes permis' } },
    { name: 'Quantifier : le code le plus proche', text: 'Un encodeur change chaque patch de l\'image en un vecteur : p3 donne [3 ; 3,5]. On mesure son écart à chaque code, la somme des différences au carré : avec c3, (3 − 4)² + (3,5 − 4)² = 1 + 0,25 = <b>1,25</b> ; avec les autres, 4,25, 7,25 et 10,25. Le plus proche gagne : p3 devient l\'entier <b>3</b>.',
      show: ['cb'], chart: { cb: [
        ...CODES.map((c, k) => ({ seg: [PATCHES[2], c], dash: true, color: k === 3 ? 'green' : 'grey', label: fr(d2(PATCHES[2], c)) })),
        ...book, ...patch(2)] },
      metrics: { Calcul: '(3 − 4)² + (3,5 − 4)²', 'Résultat': ['code 3', 'good'] } },
    { name: 'Quatre patches, quatre entiers', text: 'Même calcul pour les trois autres : p1 tombe sur c2, p2 sur c0, p4 sur c3. L\'image tient maintenant en <b>4 entiers : 2, 0, 3, 3</b>. C\'est un <i>tokenizer</i> d\'image, comme celui qui change un texte en numéros. Chez Chameleon, une image de 512 × 512 pixels devient 32 × 32 = 1024 entiers.',
      show: ['cb', 'codes'], cells: { codes: { '0,*': 'ok', '1,*': 'ok' } },
      chart: { cb: [...PATCHES.map((p, n) => ({ seg: [p, CODES[PICKED[n]]], color: 'green' })), ...book, ...PATCHES.flatMap((_, n) => patch(n))] },
      metrics: { 'L\'image est': '4 codes', Calcul: 'le plus proche, 4 fois', 'Résultat': '2, 0, 3, 3' } },
    { name: 'Un seul vocabulaire', text: 'Le code 3 ne doit pas se confondre avec le mot numéro 3. On range donc tout dans <b>une seule liste de numéros</b> (<i>shared vocabulary</i>) : ici les mots de 0 à 5, les codes image à la suite, de 6 à 9, puis deux séparateurs, <code>&lt;image&gt;</code> = 10 et <code>&lt;/image&gt;</code> = 11. L\'id d\'un code est 6 + code : 2, 0, 3, 3 deviennent <b>8, 6, 9, 9</b>.',
      show: ['vocab', 'ids'], cells: { vocab: { '1,*': 'on' }, ids: { '0,*': 'ok', '1,*': 'ok' } },
      metrics: { 'L\'image est': '4 ids', Calcul: '6 + 2', 'Résultat': 'id 8' } },
    { name: 'Un document, une seule suite', text: 'Un document qui mêle texte et image devient une seule suite d\'entiers : « un chat », <code>&lt;image&gt;</code>, les 4 ids de l\'image, <code>&lt;/image&gt;</code>. Soit 1, 2, 10, 8, 6, 9, 9, 11. Le transformer ne voit aucune différence de nature : chaque id a sa ligne dans la même table d\'<i>embeddings</i>. C\'est l\'<i>early fusion</i> : texte et image sont fondus dès l\'entrée.',
      show: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 'line'], cells: { line: { '0,3': 'on', '0,4': 'on', '0,5': 'on', '0,6': 'on' } },
      metrics: { 'L\'image est': '4 ids parmi 8', Calcul: '2 + 1 + 4 + 1', 'Résultat': '8 tokens' } },
    { name: 'Une seule sortie, une seule loss', text: 'Après « un chat <code>&lt;image&gt;</code> », le modèle rend une probabilité pour <b>chacun des 12 ids</b>, mots et codes dans le même <i>softmax</i>. Ici (chiffres inventés) il donne 0,60 à l\'id 8, le bon. La loss est celle de GPT : −ln(0,60) = <b>0,51</b>. La même formule note un mot ou un morceau d\'image.',
      show: ['next'], chart: { next: [
        ...PROBS.map((p, id) => ({ bar: [id, p], width: 0.7, color: id === 8 ? 'green' : id >= BASE && id < 10 ? 'blue' : 'grey', label: p >= 0.1 ? fr(p.toFixed(2)) : null })),
        say(2.5, 0.1, 'mots'), say(7.3, 0.4, 'codes image', 'blue', 'end'), say(10.5, 0.1, 'sép.')] },
      metrics: { 'L\'image est': '4 ids', Calcul: '−ln(0,60)', 'Résultat': 'loss 0,51' } },
    { name: 'Générer : des mots et une image, un seul appel', text: 'On demande « dessine un chat ». Le modèle écrit 10, puis 8, 6, 9, 9, puis 11, puis deux mots : « il dort ». Le programme autour voit passer l\'id 10 : il sait que les ids suivants, jusqu\'au 11, sont des codes. Il retire 6 à chacun, relit le vecteur dans le codebook et le passe au décodeur du tokenizer, qui en fait des pixels.',
      show: ['out', 'back'], cells: { out: { '0,1': 'on', '0,2': 'on', '0,3': 'on', '0,4': 'on' }, back: { '1,*': 'ok', '2,*': 'ok', '3,*': 'ok', '4,*': 'ok' } },
      metrics: { 'L\'image est': '4 ids écrits', Calcul: '8 − 6', 'Résultat': ['code 2 → [1 ; 4]', 'good'] } },
    { name: 'Le prix : ce que le code a arrondi', text: 'Le décodeur ne reçoit que les codes : p3 = [3 ; 3,5] et p4 = [4,5 ; 4,5] reviennent tous deux en [4 ; 4], et l\'écart, en rouge, est <b>perdu</b>. Chez Chameleon, 512 × 512 pixels de 24 bits font 6 291 456 bits ; 1024 tokens de 13 bits (8192 = 2¹³) en font 13 312, soit <b>473 fois moins</b>. Le tokenizer fixe donc le plafond de qualité de toute image générée.',
      show: ['cb'], chart: { cb: [...PATCHES.map((p, n) => ({ seg: [p, CODES[PICKED[n]]], color: 'red' })), ...book, ...PATCHES.flatMap((_, n) => patch(n)), say(3.1, 4.75, 'p3, p4 → c3', 'red')] },
      metrics: { 'L\'image est': '4 codes, arrondis', Calcul: '6 291 456 / 13 312', 'Résultat': ['473 fois moins', 'bad'] } },
  ],
}
}
