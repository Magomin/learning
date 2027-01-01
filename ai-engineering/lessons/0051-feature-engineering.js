// The scene of the lesson. An invented example: four houses, a surface (one is missing) and a neighbourhood, turned step by step
// into a table a model can read, with the transforms of the repo's lesson: median imputation with its indicator column,
// standardization (population standard deviation, as the repo's code), one-hot encoding, then selection by variance.
// Recomputed here: median of 50, 100, 150 = 100; after filling, mean 100, variance (2500 + 0 + 0 + 2500) / 4 = 1250, std 35,36;
// z = −1,41 · 0 · 0 · 1,41; a new house of 200 m²: (200 − 100) / 35,36 = 2,83.
// The picture: the table itself, as numbers between brackets with the column names as first row; one table per step, so it stays large.
// Tints: red = what a model cannot use, blue = the column being read, green = what the step has just produced.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const CW = 76
const table = (rows, label, at = [0, 0]) => ({ at, kind: 'matrix', cw: CW, rows, label })
const HEAD = ['surface', 'manquait', 'centre', 'nord', 'sud']
const READY = [HEAD, [-1.41, 0, 1, 0, 0], [0, 0, 0, 1, 0], [0, 1, 0, 0, 1], [1.41, 0, 1, 0, 0]]
window.SCENE = {
  nodes: {
    raw: table([['surface', 'quartier'], [50, 'centre'], [100, 'nord'], ['?', 'sud'], [150, 'centre']], 'tableau brut'),
    filled: table([['surface', 'manquait'], [50, 0], [100, 0], [100, 1], [150, 0]], 'trou bouché'),
    zed: table([['surface', 'manquait'], [-1.41, 0], [0, 0], [0, 1], [1.41, 0]], 'surface standardisée'),
    label: table([['quartier', 'numéro'], ['centre', 0], ['nord', 1], ['sud', 2], ['centre', 0]], 'un numéro par quartier'),
    onehot: table([['quartier', 'centre', 'nord', 'sud'], ['centre', 1, 0, 0], ['nord', 0, 1, 0], ['sud', 0, 0, 1], ['centre', 1, 0, 0]], 'une colonne par quartier'),
    ready: table(READY, 'tableau prêt pour le modèle'),
    newRaw: table([['surface', 'quartier'], [200, 'nord']], 'une nouvelle maison'),
    newReady: table([HEAD, [2.83, 0, 0, 1, 0]], 'ce que le modèle reçoit', [2.9, 2.9]),
    wide: table(READY.map((row, i) => [...row, i ? 1 : 'toit']), 'avec une colonne « a un toit »'),
  },
  metrics: ['Colonnes pour le modèle', 'Moyenne surface', 'Écart-type'],
  steps: [
    { name: 'Un tableau que le modèle ne sait pas lire', text: 'Quatre maisons (exemple inventé), deux <i>features</i> (les mesures en entrée) : la surface en m² et le quartier. Un modèle ne fait que des calculs sur des nombres. Ici deux choses le bloquent : une surface manque, et « centre » n\'est pas un nombre. Le <i>feature engineering</i>, c\'est transformer ce tableau en nombres qui aident le modèle.',
      show: ['raw'], cells: { raw: { '3,0': 'hot', '1,1': 'hot', '2,1': 'hot', '3,1': 'hot', '4,1': 'hot' } },
      metrics: { 'Colonnes pour le modèle': '0', 'Moyenne surface': '–', 'Écart-type': '–' } },
    { name: 'Boucher le trou, et le dire', text: 'Pour la surface qui manque, on met la <b>médiane</b> des surfaces connues : 50, 100, 150, celle du milieu, <b>100</b>. Et on ajoute une colonne « manquait », 1 pour cette maison et 0 pour les autres : qu\'une valeur manque est parfois une information en soi.',
      show: ['filled'], cells: { filled: { '3,0': 'ok', '3,1': 'ok' } }, badge: { filled: 'médiane de 50, 100, 150 : 100' },
      metrics: { 'Colonnes pour le modèle': '2' } },
    { name: 'Standardiser : même échelle pour tous', text: 'La surface va de 50 à 150, « manquait » de 0 à 1 : dans un calcul de distance, la surface écraserait tout. On <b>standardise</b> : (valeur − moyenne) / écart-type. Moyenne : 100. Écart-type (l\'écart habituel à la moyenne) : √((50² + 0 + 0 + 50²) / 4) = 35,4. Donc 50 devient (50 − 100) / 35,4 = <b>−1,41</b>, et 150 devient +1,41.',
      show: ['zed'], cells: { zed: { '*,0': 'ok' } }, badge: { zed: '(valeur − 100) / 35,4' },
      metrics: { 'Moyenne surface': '100', 'Écart-type': '35,4' } },
    { name: 'Le piège : numéroter les quartiers', text: 'Le quartier, maintenant. L\'idée paresseuse : centre = 0, nord = 1, sud = 2. Mais le modèle calcule avec ces numéros : il lira que le sud vaut deux fois le nord, et que le nord est « entre » les deux autres. On vient d\'inventer un ordre qui n\'existe pas.',
      show: ['label'], cells: { label: { '*,0': 'on', '*,1': 'hot' } }, badge: { label: 'sud = 2 × nord ?' } },
    { name: 'One-hot : une colonne par quartier', text: 'La parade s\'appelle <b>one-hot</b> : une colonne par quartier, avec 1 dans celle du quartier de la maison et 0 dans les autres. Plus d\'ordre, plus de « deux fois ». Le prix : autant de colonnes que de valeurs possibles, donc à éviter sur une colonne qui en a des milliers.',
      show: ['onehot'], cells: { onehot: { '*,0': 'on', '1,1': 'ok', '2,2': 'ok', '3,3': 'ok', '4,1': 'ok' } }, badge: { onehot: 'un seul 1 par ligne' } },
    { name: 'Le tableau prêt', text: 'On recolle les morceaux : deux colonnes brutes sont devenues <b>cinq colonnes de nombres</b>, toutes à peu près à la même échelle. Chaque maison est maintenant un vecteur que n\'importe quel modèle du cours sait lire.',
      show: ['ready'], cells: { ready: { '0,*': 'ok' } },
      metrics: { 'Colonnes pour le modèle': ['5', 'good'] } },
    { name: 'Une nouvelle maison passe par le même moule', text: 'Une maison arrive après l\'entraînement : 200 m², quartier nord. On lui applique <b>les mêmes</b> réglages, ceux appris sur les quatre premières : (200 − 100) / 35,4 = <b>2,83</b>, et le 1 dans la colonne nord. On ne recalcule jamais la moyenne avec les données de test : ce serait laisser fuiter de l\'information (<i>data leakage</i>).',
      show: ['newRaw', 'newReady'], cells: { newRaw: { '1,*': 'on' }, newReady: { '1,*': 'ok' } }, badge: { newReady: '(200 − 100) / 35,4 = 2,83' } },
    { name: 'Trier : jeter ce qui n\'apprend rien', text: 'Dernier geste, la <i>feature selection</i>. Quelqu\'un a ajouté « a un toit » : 1 partout. Une colonne qui ne varie pas (variance 0) ne peut rien distinguer : on la retire. Même sort pour une colonne qui en répète une autre, comme la surface en pieds carrés à côté des m². Moins de colonnes inutiles, moins de bruit à apprendre par cœur.',
      show: ['wide'], cells: { wide: { '*,5': 'hot' } }, badge: { wide: 'toujours 1 : variance 0' },
      metrics: { 'Colonnes pour le modèle': '6 → 5' } },
  ],
}
}
