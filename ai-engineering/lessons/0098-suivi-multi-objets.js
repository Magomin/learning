// The scene of the lesson: two people walking side by side and a third one coming in, over three frames. Every box is an invented example, computed here;
// the rules are the repo's lesson's tracker: cost = 1 − IoU, a pair under IoU 0.3 is forbidden, one-to-one assignment of the lowest total cost (Hungarian),
// an unmatched detection starts a new track, an unmatched track is kept until frame − last_frame > max_age (5).
// Boxes are 20 × 40 pixels at the same height, so IoU = common width / covered width. Tracks at t − 1: ID 1 = x 30–50, ID 2 = x 44–64.
// Detections at t: d1 = 40–60, d2 = 54–74, d3 = 100–120. IoU: ID 1–d1 10/30 = 0.33; ID 2–d1 16/24 = 0.67; ID 2–d2 10/30 = 0.33; every other pair 0.
// Greedy (best pair first) gives ID 2–d1 and loses ID 1; the Hungarian total is 0.67 + 0.67 = 1.33, the only one without a forbidden pair.
// The picture: the frame as a plot in pixels (y downwards), each box a rectangle; the IoU then the cost table as a matrix whose first row and column are the names.
// Blue = ID 1, green = ID 2, yellow = ID 3, grey = a detection nobody owns yet, red = a mistake. Dashed = where a track was at its last update.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const box = (x, color, dash) => ({ curve: [[x, 30], [x + 20, 30], [x + 20, 70], [x, 70], [x, 30]], color, dash })
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const up = (x, label, color) => say(x + 10, 25, label, color), down = (x, label, color) => say(x + 10, 76, label, color)
const frame = (label) => say(128, 23, label, 'ink', 'end')
const was = [box(30, 'blue', true), box(44, 'green', true)]
const IOU = [['', 'd1', 'd2', 'd3'], ['ID 1', 0.33, 0, 0], ['ID 2', 0.67, 0.33, 0]]
const COST = [['', 'd1', 'd2', 'd3'], ['ID 1', 0.67, '∞', '∞'], ['ID 2', 0.33, 0.67, '∞']]
window.SCENE = {
  nodes: {
    img: { at: px(0, 0), kind: 'chart', w: 9, h: 4.5, x: [0, 130], y: [85, 20], ticks: { x: [30, 50, 100, 120] } },
    m: { at: px(0, 162), kind: 'matrix', cw: 58, size: 1.4, rows: IOU, label: 'pistes × détections' },
  },
  metrics: ['Pistes', 'Calcul', 'Résultat'],
  legend: { 'ID 1': '#1d5fbf', 'ID 2': '#2e7d32', 'ID 3': '#b7791f', 'erreur': '#c4242a' },
  steps: [
    { name: 'Un détecteur n\'a pas de mémoire', text: 'Un détecteur comme YOLO rend des boîtes pour <b>une</b> image. Sur une vidéo il recommence à chaque image, sans rien relier. Le <i>tracker</i> (suiveur) donne à chaque objet un numéro, son <b>ID</b>, qu\'il doit garder d\'une image à l\'autre : c\'est ce qui permet de compter qui franchit une ligne. Ici deux personnes marchent côte à côte ; leurs boîtes font 20 × 40 pixels. Chaque objet suivi s\'appelle une <i>track</i> (piste).',
      show: ['img'], chart: { img: [frame('image t − 1'), box(30, 'blue'), box(44, 'green'), up(26, 'ID 1', 'blue'), up(48, 'ID 2', 'green')] },
      metrics: { Pistes: '2', Calcul: '–', 'Résultat': 'ID 1 et ID 2' } },
    { name: 'Image suivante : trois boîtes sans nom', text: 'À l\'image t, le détecteur rend trois boîtes : d1, d2 et d3. Rien ne dit laquelle est la personne ID 1. Suivre, c\'est <b>détecter puis associer</b> : relier chaque détection à une piste de l\'image d\'avant (en pointillé), ou décider qu\'elle est nouvelle.',
      show: ['img'], chart: { img: [frame('image t'), ...was, box(40, 'grey'), box(54, 'grey'), box(100, 'grey'), up(26, 'ID 1', 'blue'), up(48, 'ID 2', 'green'), down(36, 'd1', 'grey'), down(58, 'd2', 'grey'), down(100, 'd3', 'grey')] },
      metrics: { Pistes: '2', Calcul: '3 détections', 'Résultat': 'qui est qui ?' } },
    { name: 'Un IoU par paire', text: 'On mesure le recouvrement de chaque piste avec chaque détection par l\'<i>IoU</i> : surface commune ÷ surface couverte par les deux. Les boîtes ont la même hauteur, donc on compte en largeur. ID 1 et d1 : 10 pixels communs sur 30 couverts = <b>0,33</b>. ID 2 et d1 : 16 sur 24 = <b>0,67</b>. ID 2 et d2 : 10 sur 30 = 0,33. Les autres paires ne se touchent pas : 0.',
      show: ['img', 'm'], chart: { img: [frame('image t'), ...was, box(40, 'grey'), box(54, 'grey'), box(100, 'grey'), up(26, 'ID 1', 'blue'), up(48, 'ID 2', 'green'), down(36, 'd1', 'grey'), down(58, 'd2', 'grey'), down(100, 'd3', 'grey')] },
      rows: { m: IOU }, cells: { m: { '1,1': 'on', '2,1': 'on', '2,2': 'on' } },
      metrics: { Pistes: '2 × 3 paires', Calcul: '16 ÷ 24 = 0,67', 'Résultat': 'table des IoU' } },
    { name: 'Un coût, et un seuil', text: 'On transforme l\'IoU en <b>coût</b> = 1 − IoU : plus deux boîtes se recouvrent, moins la paire coûte. Et on interdit toute paire dont l\'IoU est sous 0,3 (coût noté ∞) : deux boîtes qui se touchent à peine ne sont pas le même objet. Restent trois paires permises : 0,67, 0,33 et 0,67.',
      show: ['img', 'm'], chart: { img: [frame('image t'), ...was, box(40, 'grey'), box(54, 'grey'), box(100, 'grey'), up(26, 'ID 1', 'blue'), up(48, 'ID 2', 'green'), down(36, 'd1', 'grey'), down(58, 'd2', 'grey'), down(100, 'd3', 'grey')] },
      rows: { m: COST }, cells: { m: { '1,1': 'on', '2,1': 'on', '2,2': 'on' } },
      metrics: { Pistes: '2', Calcul: '1 − 0,67 = 0,33', 'Résultat': '3 paires permises' } },
    { name: 'Le piège : servir le meilleur d\'abord', text: 'Idée naïve : prendre la paire la moins chère, puis la suivante. La moins chère est ID 2–d1 (0,33). Mais d1 est alors prise, et il ne reste à ID 1 que des ∞ : la piste ID 1 est perdue, et d2 devient une « nouvelle » personne. Les deux marcheurs ont changé de numéro : c\'est un <i>ID switch</i>, l\'erreur type du suivi.',
      show: ['img', 'm'], chart: { img: [frame('image t'), ...was, box(40, 'green'), box(54, 'red'), box(100, 'grey'), down(32, 'ID 2 ?', 'green'), down(64, 'nouveau ?', 'red'), up(26, 'ID 1 perdu', 'red')] },
      rows: { m: COST }, cells: { m: { '2,1': 'on', '1,2': 'hot', '1,3': 'hot' } },
      metrics: { Pistes: ['ID 1 perdu', 'bad'], Calcul: '0,33 d\'abord', 'Résultat': ['1 ID switch', 'bad'] } },
    { name: 'Hongrois : le plus petit total', text: 'L\'algorithme <b>hongrois</b> (<i>Hungarian</i>) cherche l\'affectation un pour un dont le <b>total</b> est le plus bas. ID 1–d1 et ID 2–d2 : 0,67 + 0,67 = <b>1,33</b>. Tout autre choix passe par un ∞. Chaque piste prend la position de sa détection : les deux personnes ont avancé de 10 pixels et gardé leur numéro. En production, un <i>Kalman filter</i> déplace d\'abord chaque piste là où sa vitesse l\'emmène, ce qui remonte les IoU.',
      show: ['img', 'm'], chart: { img: [frame('image t'), ...was, box(40, 'blue'), box(54, 'green'), box(100, 'grey'), down(32, 'ID 1', 'blue'), down(64, 'ID 2', 'green'), down(100, 'd3', 'grey')] },
      rows: { m: COST }, cells: { m: { '1,1': 'ok', '2,2': 'ok' } },
      metrics: { Pistes: '2 retrouvées', Calcul: '0,67 + 0,67', 'Résultat': ['total 1,33', 'good'] } },
    { name: 'Naissance d\'une piste', text: 'd3 n\'a été donnée à personne : sa colonne n\'a que des ∞. Une détection sans piste <b>ouvre une nouvelle piste</b> avec le prochain numéro libre : ID 3. Quelqu\'un vient d\'entrer dans l\'image.',
      show: ['img', 'm'], chart: { img: [frame('image t'), box(40, 'blue'), box(54, 'green'), box(100, 'yellow'), down(32, 'ID 1', 'blue'), down(64, 'ID 2', 'green'), down(100, 'ID 3', 'yellow')] },
      rows: { m: COST }, cells: { m: { '1,1': 'ok', '2,2': 'ok', '*,3': 'hot' } },
      metrics: { Pistes: '3', Calcul: 'd3 sans piste', 'Résultat': 'ID 3 naît' } },
    { name: 'Une détection manque', text: 'Image t + 1 : ID 3 passe derrière un poteau, le détecteur ne la voit plus. Sa piste n\'est pas supprimée tout de suite : elle reste à sa dernière position et son <b>âge</b> monte de 1 à chaque image sans détection. Si une boîte revient près d\'elle avant 5 images (<i>max_age</i>), elle reprend son ID ; au-delà la piste est supprimée. ByteTrack ajoute une seconde passe avec les détections peu sûres, souvent celles d\'un objet à moitié caché.',
      show: ['img'], chart: { img: [frame('image t + 1'), box(50, 'blue'), box(64, 'green'), box(100, 'yellow', true), down(42, 'ID 1', 'blue'), down(74, 'ID 2', 'green'), down(100, 'ID 3 : âge 1', 'yellow')] },
      metrics: { Pistes: '3, dont 1 sans boîte', Calcul: 'âge 1 ≤ 5', 'Résultat': 'ID 3 gardée' } },
    { name: 'Longue absence : la mémoire', text: 'ID 3 reparaît 40 images plus tard, ailleurs. Sa piste est supprimée depuis longtemps, et l\'IoU avec son ancienne place vaut 0 : un tracker à IoU lui donne un nouveau numéro. SAM 2 suit autrement : il garde une <b>mémoire</b> de l\'apparence de l\'objet et la compare à chaque nouvelle image, sans IoU ni hongrois. Il retrouve ID 3, mais il est plus lent quand les objets sont nombreux.',
      show: ['img'], chart: { img: [frame('40 images plus tard'), box(100, 'yellow', true), down(100, 'ancienne place', 'yellow'), box(40, 'yellow'), up(40, 'par IoU : ID 4', 'red'), down(40, 'par mémoire : ID 3', 'yellow')] },
      metrics: { Pistes: 'ID 3 supprimée', Calcul: 'IoU = 0', 'Résultat': 'mémoire : ID 3' } },
  ],
}
}
