// The scene of the lesson: what a generative model does with p(x), the probability it gives to a value, and the five families that follow from it.
// From the repo's lesson: the split explicit density (a p(x) you can evaluate) / implicit density (a sampler only), shown in its code/main.py by a histogram
// against a generator that takes a training point and adds a noise of 0.1 ; the autoregressive product p(x) = p(x1) × p(x2 | x1) × … ; the five families ;
// the dates (2013 VAE, 2014 GAN, 2020 DDPM, 2022 Stable Diffusion 1, 2023 flow matching, 2024 Sora) ; 512 × 512 × 3 = 786 432 ; cost = number of steps × cost of a step.
// Invented here: the 20 training values (8 around −2, 12 around +2, the 40 % / 60 % of the repo's mixture), the bins of width 1, the generated points,
// the three word probabilities 0.5, 0.4, 0.3, and the 40 ms of one pass with its 50 and 4 steps.
// Computed here: counts per bin 1, 6, 1, 0, 3, 5, 4 → 0.05, 0.30, 0.05, 0, 0.15, 0.25, 0.20 ; 0.5 × 0.4 × 0.3 = 0.06 ; 50 × 40 = 2 000 ms, 4 × 40 = 160 ms.
// The picture: the examples as points on their axis, p(x) as bars, a sentence as its tokens with the product as bars, the families as a table, the dates on a time axis, the costs as bars.
// Green = the training examples ; blue = the model (its p(x), what it generates) ; red = what the model cannot answer.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const fr = (v) => String(v).replace('.', ',')
const DATA = [-2.9, -2.4, -2.2, -2.1, -1.9, -1.8, -1.6, -1.2, 0.6, 1.1, 1.4, 1.7, 1.9, 2.0, 2.2, 2.3, 2.6, 2.8, 3.1, 3.4]
const points = DATA.map((x, n) => ({ dot: [x, n % 2 ? 0.03 : 0.012], color: 'green', r: 4 }))
const BINS = [-3, -2, -1, 0, 1, 2, 3].map((c) => [c, DATA.filter((x) => x >= c - 0.5 && x < c + 0.5).length])
const bars = (lit = []) => BINS.map(([c, n]) => ({ bar: [c, n / 20], width: 0.92, color: lit.includes(c) ? 'yellow' : 'blue', label: n ? `${n}/20` : null }))
const none = { text: [0.27, 0.03], label: '0' }
const fresh = (list, y) => list.map((x) => ({ dot: [x, y], color: 'blue', r: 6 }))
const COPIES = [[-2.2, -2.27], [-1.6, -1.52], [1.1, 1.17], [1.9, 1.98], [2.8, 2.74]]
const TABLE = [['famille', 'p(x) ?', 'générer'], ['autorégressif', 'exacte', 'n passes'], ['VAE, diffusion', 'une borne', '1 ou N pas'], ['GAN', 'aucune', '1 passe'], ['flow matching', 'sa pente', 'peu de pas'], ['tokens + GPT', 'exacte', 'n passes']]
const DATES = [[2013, 2, 'VAE'], [2014, 1, 'GAN'], [2020, 2, 'DDPM'], [2022, 3, 'Stable Diffusion'], [2023, 4, 'flow matching'], [2024, 5, 'Sora']]
const COSTS = [['1 passe', 40, 'GAN'], ['50 pas', 2000, 'diffusion'], ['4 pas', 160, 'distillée']]
window.SCENE = {
  nodes: {
    data: { at: [0, 0], kind: 'chart', w: 9, h: 5, x: [-4, 4.9], y: [0, 0.4], ticks: { x: [-3, -2, -1, 0, 1, 2, 3] }, axes: { x: 'valeur x' }, label: '20 exemples, un nombre chacun' },
    t1: { at: px(-124, -180), kind: 'token', text: 'le' }, t2: { at: px(0, -180), kind: 'token', text: 'chat' }, t3: { at: px(124, -180), kind: 'token', text: 'dort' },
    ar: { at: [0, 0], kind: 'chart', w: 9, h: 2.7, x: [0.4, 3.6], y: [0, 0.62], label: 'la probabilité du début de phrase' },
    fam: { at: px(0, -20), kind: 'matrix', cw: 118, rows: TABLE, label: 'cinq familles' },
    time: { at: [0, 0], kind: 'chart', w: 9, h: 5, x: [2006, 2026], y: [0, 6], ticks: { x: [2013, 2020, 2024] }, label: 'les dates du dépôt',
      draw: DATES.flatMap(([year, y, what]) => [{ seg: [[year, 0], [year, y]], color: 'grey' }, { dot: [year, y] }, year === 2014 ? { text: [year + 0.5, y], label: `${year} · ${what}`, anchor: 'start' } : { text: [year - 0.5, y], label: `${year} · ${what}`, anchor: 'end' }]) },
    cost: { at: [0, 0], kind: 'chart', w: 9, h: 5, x: [0.4, 3.6], y: [0, 2400], label: 'temps pour une image, 40 ms la passe',
      draw: COSTS.flatMap(([what, ms, who], n) => [{ bar: [n + 1, ms], width: 0.5, color: 'blue', label: `${who} : ${String(ms).replace(/(\d)(\d{3})$/, '$1 $2')} ms` }, { text: [n + 1, -200], label: what }]) },
  },
  metrics: ['Le modèle connaît', 'p(x) d\'un point', 'Pour générer'],
  steps: [
    { name: 'Vingt exemples, une loi cachée', text: 'Un modèle génératif reçoit des exemples et doit en fabriquer de nouveaux, qui ont l\'air de sortir du même endroit. Ici un exemple est un seul nombre x (exemple inventé : 20 mesures). Ils se serrent autour de −2 et de +2, et aucun ne tombe vers 0. Cette façon de se répartir est la <i>distribution</i> des données : personne ne la connaît, on n\'en a que des points.',
      show: ['data'], chart: { data: [...points, { text: [-2, 0.09], label: '8 points', color: 'green' }, { text: [2.1, 0.09], label: '12 points', color: 'green' }, { text: [-0.15, 0.16], label: 'aucun', color: 'grey', anchor: 'end' }] },
      metrics: { 'Le modèle connaît': '20 points', 'p(x) d\'un point': '–', 'Pour générer': '–' } },
    { name: 'Densité explicite : compter', text: 'Première voie : le modèle écrit une probabilité p(x) pour chaque valeur. Le plus simple est un histogramme : on découpe l\'axe en cases de largeur 1 et on compte. 6 points sur 20 tombent entre −2,5 et −1,5 : p = 6 / 20 = <b>0,30</b>. Les sept barres font 1 au total. On appelle cela une <i>explicit density</i> (densité explicite) : le modèle est une formule qu\'on peut interroger.',
      show: ['data'], chart: { data: [...bars([-2]), none, ...points] },
      metrics: { 'Le modèle connaît': '7 barres', 'p(x) d\'un point': '6 / 20 = 0,30', 'Pour générer': '–' } },
    { name: 'On peut lui demander une note', text: 'Pose-lui une valeur, il répond. Autour de 2 : 5 / 20 = <b>0,25</b>, une valeur courante. Autour de 0 : 0 / 20 = <b>0</b>, une valeur jamais vue. Cette note sert à trois choses : repérer une donnée anormale, comparer deux modèles (le meilleur donne plus de probabilité aux vrais exemples), et entraîner, puisque la loss est toute trouvée : rendre les exemples probables.',
      show: ['data'], chart: { data: [...bars([2]), ...points, none, { text: [-0.15, 0.13], label: 'p = 0', color: 'red', anchor: 'end' }] },
      metrics: { 'Le modèle connaît': '7 barres', 'p(x) d\'un point': '0,25 et 0', 'Pour générer': '–' } },
    { name: 'Et générer : tirer dans les barres', text: 'Pour fabriquer un point, deux tirages : une case, choisie selon la hauteur de sa barre (celle de 2 sort 25 fois sur 100), puis un nombre au hasard dans cette case. Les cinq gros points bleus sont nouveaux : aucun ne copie un exemple, et aucun ne tombe vers 0. Le modèle sait donc faire les deux : noter et générer.',
      show: ['data'], chart: { data: [...bars(), none, ...points, ...fresh([-2.31, -1.74, 1.28, 2.07, 2.93], 0.07), { text: [0.15, 0.36], label: '5 points générés', color: 'blue', anchor: 'start' }] },
      metrics: { 'Le modèle connaît': '7 barres', 'p(x) d\'un point': 'oui', 'Pour générer': '2 tirages' } },
    { name: 'Densité implicite : générer sans p(x)', text: 'Autre voie : un générateur, et rien d\'autre. Le jouet du dépôt prend un exemple au hasard et le décale d\'un petit bruit : 1,9 devient 1,98. Les nouveaux points sont bons, mais demande-lui la probabilité d\'une valeur vers 2 : il n\'a <b>aucune réponse</b>, il n\'y a plus de barres. C\'est une <i>implicit density</i>, celle des GANs (leçon « Générer des images : les GANs ») : des images nettes en une passe, aucune probabilité à lire.',
      show: ['data'], chart: { data: [...points, ...COPIES.flatMap(([from, to]) => [{ seg: [[from, 0.03], [to, 0.12]], dash: true, color: 'blue' }, { dot: [to, 0.12], color: 'blue', r: 6 }]), { text: [2.2, 0.3], label: 'p(x vers 2) = ?', color: 'red' }, { text: [-2, 0.2], label: 'exemple + bruit', color: 'blue' }] },
      metrics: { 'Le modèle connaît': 'un générateur', 'p(x) d\'un point': ['aucune', 'bad'], 'Pour générer': '1 passe' } },
    { name: 'Autorégressif : un produit', text: 'Une image de 512 × 512 pixels en couleur, c\'est 786 432 nombres : plus question de compter dans des cases. Les modèles <i>autoregressive</i> coupent x en morceaux et notent chaque morceau sachant les précédents, comme GPT avec le token suivant. Exemple inventé : p(le) = 0,5 ; p(chat | le), la probabilité de « chat » après « le », = 0,4 ; p(dort | le chat) = 0,3. La phrase : 0,5 × 0,4 × 0,3 = <b>0,06</b>. p(x) est exact, mais générer coûte une passe par morceau.',
      show: ['t1', 't2', 't3', 'ar'], badge: { t1: '0,5', t2: '× 0,4', t3: '× 0,3' },
      chart: { ar: [{ bar: [1, 0.5], width: 0.5, color: 'blue', label: '0,5' }, { bar: [2, 0.2], width: 0.5, color: 'blue', label: '0,2' }, { bar: [3, 0.06], width: 0.5, color: 'blue', label: '0,06' }, { text: [1, -0.07], label: 'le' }, { text: [2, -0.07], label: 'le chat' }, { text: [3, -0.07], label: 'le chat dort' }] },
      metrics: { 'Le modèle connaît': 'la suite', 'p(x) d\'un point': ['0,06', 'good'], 'Pour générer': '3 passes' } },
    { name: 'Cinq familles, cinq compromis', text: 'Le dépôt range tout selon ce que le modèle fait de p(x). <b>1.</b> Il la calcule : autorégressifs, et <i>normalizing flows</i>. <b>2.</b> Il n\'en calcule qu\'une borne basse, l\'<i>ELBO</i> : VAE et diffusion (leçon « Diffusion : générer en débruitant »). <b>3.</b> Il s\'en passe : GAN. <b>4.</b> Il apprend sa pente, le <i>score</i> : dans quel sens pousser x pour le rendre plus probable ; c\'est le <i>flow matching</i>. <b>5.</b> Il compresse d\'abord x en tokens, puis revient à la famille 1.',
      show: ['fam'], cells: { fam: { '3,1': 'hot' } },
      metrics: { 'Le modèle connaît': '5 familles', 'p(x) d\'un point': '3 cas', 'Pour générer': '1 à n passes' } },
    { name: 'Douze ans en six dates', text: 'Chaque famille a eu son heure. 2013 : le VAE, premier modèle profond avec une loss utilisable. 2014 : le GAN et ses images nettes. 2020 : DDPM rend la diffusion praticable, et 2022 la met dans toutes les mains avec Stable Diffusion. 2023 : le <i>flow matching</i>, des trajets plus droits donc moins de pas. 2024 : Sora passe à la vidéo.',
      show: ['time'],
      metrics: { 'Le modèle connaît': '–', 'p(x) d\'un point': '–', 'Pour générer': '2013 → 2024' } },
    { name: 'Le coût : pas × coût d\'un pas', text: 'Dernière chose que la famille décide : le temps pour générer, soit nombre de pas × coût d\'un pas. Exemple inventé, 40 ms la passe de réseau. GAN : 1 × 40 = <b>40 ms</b>. Diffusion en 50 pas : 50 × 40 = <b>2 000 ms</b>. La même, distillée en 4 pas : <b>160 ms</b>. Quand un article annonce « plus rapide que la diffusion », traduis : moins de pas, ou un pas moins cher.',
      show: ['cost'],
      metrics: { 'Le modèle connaît': '–', 'p(x) d\'un point': '–', 'Pour générer': ['50 × 40 ms = 2 s', 'bad'] } },
  ],
}
}
