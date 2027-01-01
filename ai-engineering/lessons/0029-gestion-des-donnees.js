// The scene of the lesson: where the data lives and how a dataset is cut in three. The dataset (rotten_tomatoes), its first 500 rows,
// the 80/10/10 split in two cuts (test_size 0.2, then 0.5 of what was set aside) and seed=42 are those of the repo's
// code/data_utils.py (read, not run); 400, 100, 50 and 50 are recomputed from them. The table of formats and the three ways to keep
// a large file out of git are the repo lesson's. The Hub, the PC, the cache, the git repo and the remote storage are their models;
// the split is three bars on a chart, the formats and the seed are tables between brackets.
// P(column, row): a place on screen. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const P = (c, r) => [c + r, r - c]
const names = (...list) => list.map((word, n) => ({ text: [n + 1, -45], label: word }))
const bars = (...list) => list.map((v, n) => ({ bar: [n + 1, v], width: 0.55, color: 'grey', label: String(v) }))
window.SCENE = {
  nodes: {
    pc: { at: P(1.2, 0.3), kind: 'laptop', size: 1.5, label: 'Ton PC' },
    pc2: { at: P(2.3, 0.6), kind: 'laptop', size: 1.2, label: 'Ton PC' },
    hub: { at: P(4.2, 0.2), kind: 'cloud', size: 1.3, color: 'grey', label: 'Le Hub' },
    store: { at: P(4.6, 0.8), kind: 'server', size: 0.9, label: 'Stockage à part' },
    cache: { at: P(4.4, 5.8), kind: 'database', label: 'Cache' },
    git: { at: P(0, 0.8), kind: 'database', color: 'yellow', label: 'Dépôt git' },
    fmt: { at: P(0.5, 5.8), kind: 'matrix', size: 1.3, cw: 84, rows: [['Format', 'Taille', 'Lecture'], ['CSV', 'grosse', 'lente'], ['JSON', 'grosse', 'lente'], ['Parquet', 'petite', 'rapide'], ['Arrow', 'petite', 'très rapide']], label: 'Quatre formats' },
    split: { at: P(1.6, 5), kind: 'chart', w: 8, h: 4.2, x: [0.3, 3.7], y: [0, 500], ticks: { y: [100, 400] }, axes: { y: 'lignes' } },
    seed: { at: P(1.6, 4), kind: 'matrix', size: 1.3, cw: 88, rows: [['', '1er essai', '2e essai'], ['seed=42', 'test A', 'test A'], ['sans seed', 'test A', 'test B']], label: 'Les 50 lignes du test' },
    big: { at: P(2.3, 6), kind: 'matrix', size: 1.5, cw: 150, rows: [['.gitignore · ignoré'], ['Git LFS · pointeur'], ['DVC · fiche .dvc']], label: 'Trois façons' },
  },
  links: [['hub', 'pc'], ['pc', 'cache', 'both'], ['pc2', 'git'], ['pc2', 'store']],
  metrics: ['Lignes', 'Train', 'Val · Test'],
  legend: { 'les données': '#1d5fbf', 'un pointeur': '#b7791f' },
  steps: [
    { name: 'Les données sont ailleurs', text: 'Un projet d\'IA commence par des données, et elles ne sont pas sur ton PC. Le Hub de Hugging Face est le site où l\'on partage les <i>datasets</i> (les jeux de données) et les modèles. Une ligne de Python, <code>load_dataset("cornell-movie-review-data/rotten_tomatoes")</code>, va y chercher des critiques de films.',
      show: ['pc', 'hub'], state: { pc: 'on' }, badge: { pc: 'load_dataset(…)' }, flow: [{ path: ['hub', 'pc'], kind: 'les données' }],
      metrics: { Lignes: '–', Train: '–', 'Val · Test': '–' } },
    { name: 'Le cache', text: 'Ce qui est téléchargé est rangé dans un <i>cache</i>, un dossier de copies locales : <code>~/.cache/huggingface/</code>, c\'est-à-dire <code>C:\\Users\\toi\\.cache\\huggingface\\</code> sous Windows. Au deuxième <code>load_dataset</code>, rien ne repasse par le réseau : la librairie relit le cache.',
      show: ['pc', 'hub', 'cache'], cut: ['hub>pc'], state: { cache: 'ok' }, badge: { cache: 'déjà téléchargé' }, flow: [{ path: ['cache', 'pc'], kind: 'les données' }] },
    { name: 'Trop gros pour le disque', text: 'Un dataset plus gros que ton disque ne se télécharge pas. Avec <code>streaming=True</code>, les lignes arrivent une par une et tu les traites au passage : rien n\'est écrit dans le cache, et la mémoire utilisée reste la même quelle que soit la taille du dataset.',
      show: ['pc', 'hub', 'cache'], cut: ['pc>cache'], state: { pc: 'on' }, badge: { pc: '1 ligne à la fois', cache: 'rien d\'écrit' }, flow: [{ path: ['hub', 'pc'], kind: 'les données' }] },
    { name: 'Quatre formats de fichier', text: 'Sur le disque, un dataset a un format. CSV et JSON sont du texte : lisibles à l\'œil, mais gros et lents. Parquet range les valeurs colonne par colonne et les compresse : petit et rapide. Arrow est la forme en mémoire, celle que la librairie utilise elle-même. Tu stockes en Parquet, tu travailles en Arrow, tu échanges en CSV ou JSON.',
      show: ['cache', 'fmt'], cells: { fmt: { '3,*': 'ok', '4,*': 'on' } }, badge: { cache: 'to_parquet(…)' } },
    { name: 'Première coupe : 400 et 100', text: 'Le script du dépôt prend 500 lignes et vise 80 % pour <i>train</i> (ce que le modèle apprend), 10 % pour <i>validation</i> et 10 % pour <i>test</i>. La fonction ne coupe qu\'en deux, donc on coupe deux fois. D\'abord <code>train_test_split(test_size=0.2, seed=42)</code> : 0,2 × 500 = <b>100</b> lignes mises de côté, il en reste <b>400</b> pour train.',
      show: ['split'], chart: { split: [...bars(400, 100), ...names('train', 'de côté')] }, badge: { split: 'test_size=0.2' },
      metrics: { Lignes: '500', Train: '400', 'Val · Test': '100 à couper' } },
    { name: 'Deuxième coupe : 50 et 50', text: 'On recoupe le morceau mis de côté, pas le total : <code>test_size=0.5</code> sur ces 100 lignes donne <b>50</b> pour validation et <b>50</b> pour test. La validation sert pendant l\'entraînement, pour régler le modèle. Le test ne sert qu\'une fois, à la fin : c\'est la seule note sur des lignes que le modèle n\'a jamais influencées.',
      show: ['split'], chart: { split: [...bars(400, 50, 50), ...names('train', 'validation', 'test')] }, badge: { split: 'test_size=0.5 sur les 100' },
      metrics: { 'Val · Test': ['50 · 50', 'good'] } },
    { name: 'Le seed fige le tirage', text: 'La coupe mélange les lignes au hasard avant de trancher. Le <i>seed</i> (la graine) est le nombre qui fixe ce hasard : avec <code>seed=42</code>, les 50 mêmes lignes tombent dans le test à chaque lancement. Sans seed, le test change d\'un essai à l\'autre, et deux scores ne se comparent plus.',
      show: ['seed'], cells: { seed: { '1,*': 'ok', '2,2': 'hot' } } },
    { name: 'Les gros fichiers hors de git', text: 'Un dataset ou les poids d\'un modèle ne vont pas dans git, fait pour du texte léger. Le plus simple : une ligne dans <code>.gitignore</code> (<code>*.safetensors</code>, <code>data/*.parquet</code>) et git ne les voit plus ; tu les retélécharges au besoin. Git LFS et DVC vont plus loin : git garde un petit <i>pointeur</i> (une fiche qui dit quel fichier, quelle version), le fichier lui-même part sur un stockage à part.',
      show: ['pc2', 'git', 'store', 'big'], cells: { big: { '0,0': 'ok' } }, badge: { git: 'la fiche', store: 'le fichier' },
      flow: [{ path: ['pc2', 'git'], kind: 'un pointeur' }, { path: ['pc2', 'store'], kind: 'les données' }] },
  ],
}
}
