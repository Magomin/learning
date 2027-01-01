// The scene of the lesson: reading a word off a ticket, from the detected zone to the text, by CTC decoding.
// From the repo's lesson: the three stages (detect, recognise, order), the raw output « h h h _ _ e e l l _ l l o _ _ » that
// decodes to « hello » (merge the repeats, then remove the blanks), CTC adding up every alignment of the target, the CER
// (edit distance / length of the reference, under 2 % on clean scans), Donut reading an image straight into JSON.
// From its code: 16 px per character and a width divided by 4 (two MaxPool2d(2)), so 4 slices per character.
// Invented here, recomputed with node: the ticket ; the first slice's distribution (h 0.7, blank 0.2, e 0.1) ; the run without
// the blank between the two l, « h h h _ _ e e l l l l l o _ _ » → « helo », CER 1 / 5 = 20 % ; the CTC example, target « ab » on 3 slices:
//   slices: a 0.8 0.3 0.1 · b 0.1 0.3 0.8 · _ 0.1 0.4 0.1 ; the 5 alignments: aab 0.192, abb 0.192, a_b 0.256, ab_ 0.024, _ab 0.024 ;
//   sum 0.688 ; loss −ln(0.688) = 0.37
// The picture: the ticket, the rows of symbols and the tables as text between brackets, one slice's distribution as bars, Donut as a server.
// Blue = what the step reads or keeps, green = right, red = wrong or lost.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const RAW = [...'hhh__eell_llo__'], BAD = [...'hhh__eelllllo__']
// the first symbol of each run of identical symbols: what merging the repeats keeps
const firsts = (row) => row.flatMap((c, i) => (c !== row[i - 1] ? [i] : []))
const merged = (row) => firsts(row).map((i) => row[i])
const pad = (row, n) => [...row, ...Array(n - row.length).fill('')]
const tint = (places, state) => Object.fromEntries(places.map((c) => [`0,${c}`, state]))
const letters = (row) => row.flatMap((c, i) => (c && c !== '_' ? [i] : []))
const M = merged(RAW), MB = pad(merged(BAD), 8)
const SLICE = [{ bar: [1, 0.7], width: 0.5, color: 'blue', label: '0,7' }, { bar: [2, 0.2], width: 0.5, color: 'grey', label: '0,2' }, { bar: [3, 0.1], width: 0.5, color: 'grey', label: '0,1' },
  ...['h', 'blank', 'e'].map((n, i) => ({ text: [i + 1, -0.12], label: n })), { text: [3.55, 0.85], label: 'tranche 1', anchor: 'end' }]
const stack = ['word', 'raw']
window.SCENE = {
  nodes: {
    doc: { at: px(-90, 150), kind: 'matrix', cw: 70, rows: [['hello', ''], ['cafe', '3.50'], ['total', '3.50']], label: 'image du ticket' },
    crop: { at: px(115, 120), kind: 'token', text: 'hello', label: 'zone découpée' },
    word: { at: px(0, -10), kind: 'token', text: 'hello', label: 'zone découpée' },
    slice: { at: px(0, 290), kind: 'chart', w: 5, h: 3, x: [0.4, 3.6], y: [0, 1], ticks: { y: [0.5, 1] }, draw: [] },
    raw: { at: px(0, 75), kind: 'matrix', cw: 22, rows: [RAW], label: '15 tranches' },
    merged: { at: px(0, 165), kind: 'matrix', cw: 26, rows: [M], label: 'répétitions fusionnées' },
    out: { at: px(0, 255), kind: 'token', text: 'hello', color: 'green', label: 'texte lu' },
    out2: { at: px(0, 255), kind: 'token', text: 'helo', color: 'red', label: 'texte lu' },
    dist: { at: px(0, 80), kind: 'matrix', cw: 52, rows: [['', 't 1', 't 2', 't 3'], ['a', 0.8, 0.3, 0.1], ['b', 0.1, 0.3, 0.8], ['_', 0.1, 0.4, 0.1]], label: 'probabilités par tranche' },
    paths: { at: px(0, 310), kind: 'matrix', cw: 96, rows: [['a a b', '0,192'], ['a b b', '0,192'], ['a _ b', '0,256'], ['a b _', '0,024'], ['_ a b', '0,024'], ['somme', '0,688']], label: '5 chemins pour « ab »' },
    ref: { at: px(0, 90), kind: 'matrix', cw: 34, size: 1.3, rows: [[...'hello']], label: 'attendu' },
    got: { at: px(0, 210), kind: 'matrix', cw: 34, size: 1.3, rows: [['h', 'e', 'l', '·', 'o']], label: 'lu' },
    donut: { at: px(130, 200), kind: 'server', color: 'blue', label: 'Donut' },
    json: { at: px(0, 320), kind: 'matrix', cw: 90, rows: [['vendeur', 'cafe'], ['total', '3.50']], label: 'champs (JSON)' },
  },
  links: [['doc', 'crop', false, 'découpe'], ['doc', 'donut'], ['donut', 'json']],
  metrics: ['Tranches', 'Texte lu', 'CER'],
  steps: [
    { name: 'Trouver où est le texte', text: 'Un ticket photographié n\'est qu\'une grille de pixels. L\'<i>OCR</i> (lire le texte d\'une image) classique travaille en trois étages : <b>détecter</b> les zones de texte, <b>reconnaître</b> les caractères de chaque zone, puis <b>remettre en ordre</b> de lecture. Premier étage : le détecteur entoure 5 zones (en bleu) et on découpe chacune. On suit la zone « hello ». (Ce ticket est un exemple inventé.)',
      show: ['doc', 'crop'], cells: { doc: { '0,0': 'on', '1,0': 'on', '1,1': 'on', '2,0': 'on', '2,1': 'on' } }, badge: { doc: '5 zones' },
      metrics: { Tranches: '–', 'Texte lu': '–', CER: '–' } },
    { name: 'Des tranches, pas des lettres', text: 'Le réseau ne sait pas où finit une lettre et où commence la suivante. Il coupe donc la zone en fines tranches verticales, de gauche à droite (dans le code du dépôt : 4 tranches par caractère). Pour chaque tranche, il sort une distribution : une probabilité par caractère, plus un symbole spécial, le <i>blank</i>, noté « _ ». Tranche 1 : h à 0,7. On garde le plus probable.',
      show: [...stack, 'slice'], rows: { raw: [pad(['h'], 15)] }, cells: { raw: { '0,0': 'on' } }, chart: { slice: SLICE },
      metrics: { Tranches: '1 sur 15' } },
    { name: 'Le plus probable, tranche par tranche', text: 'On fait pareil pour les 15 tranches : c\'est le décodage <i>greedy</i> (glouton : le meilleur symbole à chaque pas, sans regarder les voisins). Résultat brut : h h h _ _ e e l l _ l l o _ _. Une lettre large couvre plusieurs tranches, donc elle se répète ; le blank veut dire « rien de nouveau ici ».',
      show: [...stack, 'slice'], cells: { raw: { '0,0': 'on' } }, chart: { slice: SLICE },
      metrics: { Tranches: '15 sur 15' } },
    { name: 'Règle 1 : fusionner les répétitions', text: 'Des symboles identiques qui se suivent n\'en font qu\'un : on garde le premier de chaque série (en bleu). h h h devient h, _ _ devient _, e e devient e. Il reste 8 symboles : h _ e l _ l o _.',
      show: [...stack, 'merged'], cells: { raw: tint(firsts(RAW), 'on') },
      metrics: { Tranches: '15 → 8' } },
    { name: 'Règle 2 : retirer les blanks', text: 'On enlève ensuite tous les « _ » : h e l l o, <b>hello</b>. L\'ordre des deux règles compte. Regarde les deux l : ils ont survécu à la fusion parce qu\'un blank les séparait. Sans blank, aucun mot à lettre doublée ne pourrait sortir.',
      show: [...stack, 'merged', 'out'], cells: { merged: { ...tint(letters(M), 'ok'), '0,4': 'on' } },
      metrics: { Tranches: '8 → 5', 'Texte lu': ['hello', 'good'] } },
    { name: 'Un blank raté : « helo »', text: 'Même mot, mais à la tranche 10 le réseau sort « l » au lieu du blank (en rouge). Les cinq l se suivent maintenant sans séparation : la fusion n\'en garde qu\'un. Texte lu : <b>helo</b>. Une seule tranche fausse, une lettre perdue.',
      show: [...stack, 'merged', 'out2'], rows: { raw: [BAD], merged: [MB] }, cells: { raw: { '0,9': 'hot' }, merged: { '0,3': 'hot' } },
      metrics: { Tranches: '15 → 6 → 4', 'Texte lu': ['helo', 'bad'] } },
    { name: 'Mesurer : le CER', text: 'Le <i>CER</i> (<i>character error rate</i>) compte les caractères à ajouter, enlever ou remplacer pour retrouver le texte attendu, divisé par sa longueur. Ici il manque un l sur 5 caractères : 1 / 5 = <b>20 %</b>. Le dépôt donne la cible en production : moins de 2 % sur des scans propres.',
      show: ['ref', 'got'], cells: { ref: { '0,3': 'ok' }, got: { '0,3': 'hot' } }, badge: { got: '1 erreur sur 5' },
      metrics: { Tranches: '–', CER: ['20 %', 'bad'] } },
    { name: 'Entraîner sans dire où sont les lettres', text: 'Pour entraîner, on a l\'image et son texte, pas la position de chaque lettre. La loss <i>CTC</i> s\'en passe : elle additionne la probabilité de <b>tous</b> les chemins qui se décodent en ce texte. Exemple inventé : texte « ab », 3 tranches, 5 chemins. Un chemin vaut le produit de ses tranches : a a b = 0,8 × 0,3 × 0,8 = 0,192. Somme des 5 : 0,688. Loss = −ln(0,688) = <b>0,37</b> (ln à la calculatrice). L\'entraînement fait monter cette somme.',
      show: ['dist', 'paths'], cells: { dist: { '1,1': 'on', '1,2': 'on', '2,3': 'on' }, paths: { '0,*': 'on', '5,*': 'ok' } },
      metrics: { 'Texte lu': 'ab', CER: '–' } },
    { name: 'Du texte aux champs', text: 'Lire « total » et « 3.50 » ne dit pas encore que 3.50 <b>est</b> le total. Il reste à comprendre la page : repérer les régions (titre, tableau) puis sortir des champs. Des modèles comme Donut sautent les trois étages : une image entre, un JSON sort, sans détecteur ni CTC. Ils évitent que les erreurs d\'un étage s\'ajoutent à celles du suivant, mais demandent plus de données et de calcul.',
      show: ['doc', 'donut', 'json'], cells: { json: { '1,*': 'ok' } }, state: { donut: 'on' },
      metrics: { 'Texte lu': 'total = 3.50' } },
  ],
}
}
