// The scene of the lesson: a 2 × 2 depth map, an invented example, scored with the repo's lesson's two metrics after its scale-and-shift alignment.
// Truth in metres (near to far): 1.3, 2.7, 4.7, 7.3. Relative prediction (no unit): 0.5, 1, 1.5, 2.
// Least-squares fit of a × prediction + b = truth, recomputed here: a = 4, b = −1 exactly (the residuals +0.3, −0.3, −0.3, +0.3 are chosen for that).
// Aligned: 1, 3, 5, 7. AbsRel = mean(|aligned − truth| / truth) = (0.231 + 0.111 + 0.064 + 0.041) / 4 = 0.112; without alignment 0.663.
// delta = max(aligned / truth, truth / aligned): 1.30, 1.11, 1.06, 1.04 → 3 of 4 under 1.25 = 0.75.
// Lifting, with the intrinsics of the repo's lesson (fx = fy = 320, cx = 160, cy = 120, image 320 × 240): pixel (240, 180) at 4 m → X = 80 × 4 / 320 = 1, Y = 60 × 4 / 320 = 0.75, Z = 4;
// the same pixel at 2 m → (0.5, 0.375, 2). The pixel and its depths are invented.
// The picture: the depth maps as matrices; each pixel as a dot (predicted, true) with the fitted line; the errors as bars; the camera seen from above with the pixel's ray.
// Green = the truth, blue = the model's prediction, red = a pixel that fails, grey = a guide.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const P = [0.5, 1, 1.5, 2], T = [1.3, 2.7, 4.7, 7.3], AL = P.map((p) => 4 * p - 1)
const dots = P.map((p, i) => ({ dot: [p, T[i]], color: 'ink', r: 5 }))
const diag = { seg: [[0, 0], [2.5, 2.5]], dash: true, color: 'grey' }
const line = { seg: [[0.25, 0], [2.25, 8]], color: 'blue' }
// a bar between two heights, in the chart's units
const bar = (x, from, to, color) => ({ area: [[x - 0.3, from], [x + 0.3, from], [x + 0.3, to], [x - 0.3, to]], color })
const names = (y) => T.map((t, i) => say(i + 1, y, String(t).replace('.', ',') + ' m', 'green'))
const REL = [0.231, 0.111, 0.064, 0.041], RATIO = [1.3, 1.11, 1.06, 1.04]
const cam = [{ seg: [[0, 0], [1.2, 4.8]], dash: true, color: 'blue' }, { dot: [0, 0], color: 'ink', r: 7 }, say(-0.25, 0.25, 'caméra', 'ink', 'end')]
window.SCENE = {
  nodes: {
    gt: { at: px(-115, 0), kind: 'matrix', cw: 50, size: 1.5, rows: [[7.3, 4.7], [2.7, 1.3]], label: 'vraie profondeur (m)' },
    rel: { at: px(115, 0), kind: 'matrix', cw: 50, size: 1.5, rows: [[2, 1.5], [1, 0.5]], label: 'prédiction (sans unité)' },
    fit: { at: px(0, 0), kind: 'chart', w: 9, h: 6, x: [0, 2.5], y: [0, 8], ticks: { x: [0.5, 1, 1.5, 2], y: [1.3, 2.7, 4.7, 7.3] }, axes: { x: 'prédit', y: 'vrai (m)' }, label: 'un point par pixel' },
    err: { at: px(0, 0), kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [0, 0.3], ticks: { y: [0.1, 0.2] }, axes: { y: 'erreur ÷ vraie profondeur' } },
    ratio: { at: px(0, 0), kind: 'chart', w: 9, h: 6, x: [0.4, 4.6], y: [1, 1.4], ticks: { y: [1.25] }, axes: { y: 'rapport grand ÷ petit' } },
    top: { at: px(0, 0), kind: 'chart', w: 9, h: 6, x: [-3.6, 3.6], y: [0, 4.8], ticks: { x: [-2, 1, 2], y: [2, 4] }, axes: { x: 'X (m)', y: 'Z (m)' }, label: 'la scène vue de dessus' },
  },
  metrics: ['Pixels', 'Calcul', 'Résultat'],
  legend: { 'vérité': '#2e7d32', 'prédiction': '#1d5fbf', 'pixel raté': '#c4242a' },
  steps: [
    { name: 'Une distance par pixel', text: 'Une <i>depth map</i> (carte de profondeur) est une image à un seul nombre par pixel : la distance entre la caméra et ce que le pixel montre. Ici une image minuscule de 2 × 2 pixels : le fond en haut (7,3 m et 4,7 m), le sol proche en bas (2,7 m et 1,3 m). Un LiDAR mesure ces nombres ; la profondeur <b>monoculaire</b> les devine à partir d\'<b>une seule photo</b>, grâce aux indices que le réseau a appris : les lignes qui convergent, les textures qui rétrécissent, la taille connue des objets.',
      show: ['gt'], cells: { gt: { '1,1': 'ok' } },
      metrics: { Pixels: '2 × 2 = 4', Calcul: '–', 'Résultat': 'de 1,3 m à 7,3 m' } },
    { name: 'Le modèle répond sans unité', text: 'La plupart des modèles (MiDaS, Depth Anything) donnent une profondeur <b>relative</b> : l\'ordre est juste, 0,5 est plus près que 1, lui-même plus près que 2, mais ces nombres ne sont pas des mètres. D\'autres (ZoeDepth, UniDepth) visent la profondeur <b>métrique</b>, en mètres, et dépendent alors des réglages de la caméra. Ici le modèle est relatif.',
      show: ['gt', 'rel'], cells: { gt: { '1,1': 'ok' }, rel: { '1,1': 'on' } },
      metrics: { Pixels: '4', Calcul: '0,5 < 1 < 1,5 < 2', 'Résultat': 'ordre juste' } },
    { name: 'Noté tel quel : injuste', text: 'La note classique est <i>AbsRel</i> : pour chaque pixel, |prédit − vrai| ÷ vrai, puis la moyenne. Pixel le plus proche : |0,5 − 1,3| ÷ 1,3 = 0,62. Sur les quatre : <b>0,66</b>, soit 66 % d\'erreur, alors que l\'ordre est parfait. Sur le dessin, chaque pixel est un point (prédit, vrai) : tous sont loin de la diagonale « prédit = vrai ».',
      show: ['fit'], chart: { fit: [diag, say(2.45, 3.1, 'prédit = vrai', 'grey', 'end'), ...dots, say(0.62, 1.1, '(0,5 ; 1,3)', 'ink', 'start')] },
      metrics: { Pixels: '4', Calcul: '0,8 ÷ 1,3 = 0,62', 'Résultat': ['AbsRel 0,66', 'bad'] } },
    { name: 'Aligner : échelle et décalage', text: 'Un modèle relatif a droit à deux réglages avant d\'être noté : une échelle a et un décalage b (<i>scale-and-shift</i>). On cherche la droite vrai ≈ a × prédit + b qui passe au plus près des points, par moindres carrés comme en régression linéaire. Ici <b>a = 4</b> et <b>b = −1</b>. Les prédictions alignées : 4 × 0,5 − 1 = 1 m, puis 3 m, 5 m et 7 m.',
      show: ['fit'], chart: { fit: [diag, line, say(1.5, 7.2, 'vrai ≈ 4 × prédit − 1', 'blue', 'end'), ...dots, ...P.map((p, i) => ({ dot: [p, AL[i]], color: 'blue', r: 4 })), ...P.map((p, i) => say(p + 0.1, AL[i] - 0.45, AL[i] + ' m', 'blue', 'start'))] },
      metrics: { Pixels: '4', Calcul: '4 × prédit − 1', 'Résultat': '1, 3, 5 et 7 m' } },
    { name: 'AbsRel après alignement', text: 'Chaque pixel aligné est à 0,3 m du vrai. Mais AbsRel divise par la vraie profondeur : 0,3 ÷ 1,3 = 0,23 tout près, 0,3 ÷ 2,7 = 0,11, 0,3 ÷ 4,7 = 0,06 et 0,3 ÷ 7,3 = 0,04 au fond. Moyenne : <b>0,11</b>. La même erreur en mètres coûte bien plus cher sur un objet proche. Un modèle en production tourne entre 0,05 et 0,1.',
      show: ['err'], chart: { err: [...REL.map((e, i) => ({ bar: [i + 1, e], color: 'blue', label: String(e.toFixed(2)).replace('.', ',') })), ...names(-0.025), { seg: [[0.4, 0.112], [4.6, 0.112]], dash: true, color: 'ink' }, say(4.6, 0.135, 'moyenne 0,11', 'ink', 'end')] },
      metrics: { Pixels: '4', Calcul: 'moyenne des 4', 'Résultat': ['AbsRel 0,11', 'good'] } },
    { name: 'δ < 1,25 : combien de pixels justes ?', text: 'Deuxième note : pour chaque pixel, le rapport entre le plus grand et le plus petit des deux nombres, prédit et vrai. Sous 1,25 (moins de 25 % d\'écart), le pixel est compté juste. Ici 1,3 ÷ 1 = <b>1,30</b> : raté. Puis 3 ÷ 2,7 = 1,11, 5 ÷ 4,7 = 1,06 et 7,3 ÷ 7 = 1,04 : justes. δ = 3 pixels sur 4 = <b>0,75</b> ; les meilleurs modèles dépassent 0,9.',
      show: ['ratio'], chart: { ratio: [bar(1, 1, 1.3, 'red'), ...[1, 2, 3].map((i) => bar(i + 1, 1, RATIO[i], 'blue')), ...RATIO.map((r, i) => say(i + 1, r + 0.03, r.toFixed(2).replace('.', ','), i ? 'blue' : 'red')), ...names(0.965), { seg: [[0.4, 1.25], [4.6, 1.25]], dash: true, color: 'ink' }, say(4.6, 1.275, 'seuil 1,25', 'ink', 'end')] },
      metrics: { Pixels: '3 justes sur 4', Calcul: '1,30 > 1,25', 'Résultat': 'δ = 0,75' } },
    { name: 'Du pixel au point 3D', text: 'Avec la profondeur, un pixel devient un point de l\'espace. La caméra est décrite par 4 nombres, ses <i>intrinsics</i> : les focales fx et fy (en pixels) et le centre de l\'image (cx, cy). Ici fx = fy = 320, centre (160, 120). Le pixel (u, v) = (240, 180), à 4 m : X = (240 − 160) × 4 ÷ 320 = <b>1 m</b> à droite, Y = (180 − 120) × 4 ÷ 320 = 0,75 m vers le bas, Z = 4 m devant.',
      show: ['top'], chart: { top: [...cam, { dot: [1, 4], color: 'blue' }, say(1.15, 3.75, '(X = 1 ; Z = 4)', 'blue', 'start'), say(0.75, 1.9, 'rayon du pixel', 'blue', 'start')] },
      metrics: { Pixels: '(240, 180)', Calcul: '80 × 4 ÷ 320', 'Résultat': 'X = 1 m, Z = 4 m' } },
    { name: 'Ce qu\'une photo ne dit pas', text: 'Sans la profondeur, un pixel ne désigne qu\'un <b>rayon</b> qui part de la caméra. À 2 m sur ce rayon : X = 80 × 2 ÷ 320 = 0,5 m. À 4 m : 1 m. Une tasse à 2 m et une tasse deux fois plus grosse à 4 m donnent la même photo : c\'est pourquoi une seule image ne fixe pas l\'échelle en mètres. Elle ne dit rien non plus du dos des objets, et se trompe sur un miroir ou une vitre.',
      show: ['top'], chart: { top: [...cam, { dot: [1, 4], color: 'blue' }, say(1.15, 3.75, 'à 4 m : X = 1', 'blue', 'start'), { dot: [0.5, 2], color: 'blue' }, say(0.65, 1.75, 'à 2 m : X = 0,5', 'blue', 'start')] },
      metrics: { Pixels: '(240, 180)', Calcul: '80 × 2 ÷ 320 = 0,5', 'Résultat': '2 points possibles' } },
  ],
}
}
