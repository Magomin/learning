// The scene of the lesson: why a video is not generated frame by frame, followed on one pixel of a clip of 4 frames.
// From the repo's lesson: the raw size of a clip (10 s of 1080p at 24 fps = 240 frames of 1920 x 1080 x 3, recomputed here: 1 492 992 000 numbers),
// the 3D VAE that also compresses time, the DiT that denoises every frame at once with a position in time, height and width,
// flicker when each frame is sampled on its own, its measure in the repo's code (the mean gap between two frames that follow each other),
// and the first frame given as a condition (image-to-video).
// Invented here: the clip REAL (a pixel that brightens by 0.3 per frame), the frame-by-frame values ALONE, the noisy frames, the compression
// of the example (height and width / 8, time / 4, 16 channels), and the toy pass of step 6 (each frame becomes the mean of itself and its
// neighbours: an attention pass over time with equal weights; the real weights are learned).
// Computed here from them: the gaps (1.2, 2.1, 1.8, mean 1.7; 0.3; 0.5, 0.3, 0.4, mean 0.4), TOGETHER, the latent of 31 104 000 numbers, the ratio 48.
// The picture: the clip as a row of small frames (numbers between brackets), the sizes as bars, the pixel followed through time as a curve,
// the network as a neuron, the mask over time as a row of 0 and 1.
// Blue = filmed or given, red = generated frame by frame, green = generated together, yellow = the compressed latent.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const r1 = (v) => Math.round(v * 10) / 10 || 0
const fr = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' '), fig = (v) => String(v).replace('.', ',').replace('-', '−')
const REAL = [0.4, 0.7, 1, 1.3], ALONE = [1.3, 0.1, 2.2, 0.4]
const TOGETHER = ALONE.map((v, i) => { const near = ALONE.slice(Math.max(0, i - 1), i + 2); return r1(near.reduce((a, b) => a + b) / near.length) })
const gaps = (clip) => clip.slice(1).map((v, i) => r1(Math.abs(v - clip[i])))
const mean = (list) => r1(list.reduce((a, b) => a + b) / list.length)
const RAW = 240 * 1080 * 1920 * 3, LATENT = 60 * 135 * 240 * 16
const NOISE = [[[1.3, -0.4], [0.6, -1.1]], [[-0.8, 1.5], [0.2, 0.9]], [[0.4, -1.2], [-0.5, 1.7]], [[-1.1, 0.3], [1.4, -0.6]]]
const F = [0, 1, 2, 3], IN = F.map((i) => `f${i}`), OUT = F.map((i) => `g${i}`)
const frame = (v) => [[v, 0], [0, 0]]
const clip = (ids, values) => Object.fromEntries(ids.map((id, i) => [id, frame(values[i])]))
const lit = (ids, tint) => Object.fromEntries(ids.map((id) => [id, { '0,0': tint }]))
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const line = (values, color, dash) => [{ curve: values.map((v, i) => [i + 1, v]), color, dash }, ...values.map((v, i) => ({ dot: [i + 1, v], color, r: dash ? 3 : 6 }))]
// the gap between two frames, written near the middle of the line that joins them: places = [x, y, anchor] per gap
const marks = (values, color, places) => gaps(values).map((g, i) => ({ text: places[i].slice(0, 2), label: fig(g), color, anchor: places[i][2] || 'middle' }))
window.SCENE = {
  nodes: {
    ...Object.fromEntries(F.map((i) => [`f${i}`, { at: px(-142.5 + 95 * i, 70), kind: 'matrix', cw: 34, rows: frame(REAL[i]), label: `frame ${i + 1}` }])),
    net: { at: px(0, 160), kind: 'neuron', size: 0.9, color: 'green', label: 'DiT' },
    ...Object.fromEntries(F.map((i) => [`g${i}`, { at: px(-142.5 + 95 * i, 270), kind: 'matrix', cw: 34, rows: frame(TOGETHER[i]) }])),
    tmask: { at: px(0, 165), kind: 'matrix', cw: 95, rows: [[0, 1, 1, 1]], label: 'masque' },
    sizes: { at: px(0, 330), kind: 'chart', w: 8, h: 6, x: [0.2, 2.8], y: [0, 1700000000] },
    track: { at: px(0, 330), kind: 'chart', w: 9, h: 6, x: [0, 5], y: [0, 2.6], ticks: { x: [1, 2, 3, 4], y: [1, 2] }, axes: { x: 'frame', y: 'pixel suivi' } },
  },
  links: [...IN.map((id) => [id, 'net']), ...OUT.map((id) => ['net', id])],
  metrics: ['Clip', 'Écart entre frames', 'Taille'],
  legend: { 'filmé ou donné': '#1d5fbf', 'généré frame par frame': '#c4242a', 'généré ensemble': '#2e7d32', 'latent': '#b7791f' },
  steps: [
    { name: 'Un clip, une pile de frames', text: 'Une vidéo est une suite de <i>frames</i> (des images fixes), 24 par seconde en général. Voici un clip inventé de 4 frames de 2 × 2 pixels : le pixel en haut à gauche s\'éclaire, 0,4 puis 0,7, 1,0 et 1,3. Le compte à la vraie taille, celui du dépôt : 10 s en 1080p font 240 frames de 1 920 × 1 080 pixels à 3 couleurs, soit 240 × 6 220 800 = <b>1 492 992 000</b> nombres, environ 1,5 Go.',
      show: IN, rows: clip(IN, REAL), cells: lit(IN, 'on'),
      metrics: { 'Clip': '4 frames de 2 × 2', 'Écart entre frames': '0,3', 'Taille': '16 nombres' } },
    { name: 'Compresser aussi le temps', text: 'Un <i>diffusion model</i> nettoie un bruit en dizaines de passages d\'un réseau : impossible sur 1,5 milliard de nombres. Comme Stable Diffusion, on diffuse dans un <i>latent</i>, une version compressée. Mais le VAE qui compresse est en 3D : il réduit la hauteur, la largeur <b>et le nombre de frames</b>. Exemple inventé : hauteur et largeur divisées par 8, temps par 4, 16 canaux. Le latent fait 60 × 135 × 240 × 16 = <b>31 104 000</b> nombres, 48 fois moins.',
      show: ['sizes'], chart: { sizes: [{ bar: [1, RAW], color: 'grey', width: 0.8, label: fr(RAW) }, { bar: [2, LATENT], color: 'yellow', width: 0.8, label: fr(LATENT) },
        say(1, -85e6, 'clip brut'), say(1, -230e6, '240 × 1080 × 1920 × 3'), say(2, -85e6, 'latent', 'yellow'), say(2, -375e6, '60 × 135 × 240 × 16', 'yellow'), say(2, 620e6, `${RAW / LATENT} fois moins`, 'yellow')] },
      metrics: { 'Clip': '10 s, 1080p, 24 fps', 'Écart entre frames': '–', 'Taille': ['1,5 Go brut', 'bad'] } },
    { name: 'L\'idée naïve : frame par frame', text: 'Puisqu\'on sait générer une image, générons 4 images avec le même prompt, une par frame. Mais chaque génération part de son propre bruit, et un diffusion model rend une image différente pour chaque bruit de départ. Chaque frame est réussie, prise seule. Mises bout à bout, le pixel suivi vaut 1,3 puis 0,1, 2,2 et 0,4 (valeurs inventées), là où le clip filmé monte doucement (en pointillé).',
      show: ['track'], chart: { track: [...line(REAL, 'blue', true), say(4.15, 1.3, 'filmé', 'blue', 'start'), ...line(ALONE, 'red'), say(3.15, 2.25, 'frame par frame', 'red', 'start')] },
      metrics: { 'Clip': '4 frames, 4 bruits', 'Écart entre frames': '?', 'Taille': '–' } },
    { name: 'Mesurer le flicker', text: 'Ce scintillement s\'appelle le <i>flicker</i>. On le mesure par l\'écart moyen entre deux frames qui se suivent, sans tenir compte du signe. Frame par frame : de 1,3 à 0,1 il y a 1,2, puis 2,1, puis 1,8 ; moyenne (1,2 + 2,1 + 1,8) / 3 = <b>1,7</b>. Clip filmé : 0,3 à chaque fois, moyenne <b>0,3</b>. Presque six fois plus : l\'œil le voit tout de suite.',
      show: ['track'], chart: { track: [...line(REAL, 'blue', true), say(4.15, 1.3, 'filmé : 0,3', 'blue', 'start'), ...line(ALONE, 'red'), ...marks(ALONE, 'red', [[1.55, 0.95, 'start'], [2.38, 1.3, 'end'], [3.62, 1.55, 'start']])] },
      metrics: { 'Clip': 'frame par frame', 'Écart entre frames': [fig(mean(gaps(ALONE))), 'bad'], 'Taille': '–' } },
    { name: 'Un seul réseau, toutes les frames', text: 'La génération vidéo débruite <b>toutes les frames ensemble</b>. Le clip entier, bruité, entre dans un seul réseau, un <i>DiT</i> (un transformer de diffusion), qui devine le bruit de toutes les frames d\'un coup. Chaque morceau du clip porte sa position en temps, en hauteur et en largeur, et l\'attention relie un endroit au même endroit dans les frames voisines. Le prompt est lu comme pour une image, et la loss reste celle de la diffusion : deviner le bruit.',
      show: [...IN, 'net', ...OUT], rows: { ...Object.fromEntries(IN.map((id, i) => [id, NOISE[i]])), ...clip(OUT, TOGETHER) }, cells: lit(OUT, 'ok'), badge: { f0: 'bruit' },
      flow: [['f0', 'net', 'g0'], ['f3', 'net', 'g3']],
      metrics: { 'Clip': '4 frames, 1 réseau', 'Écart entre frames': '?', 'Taille': '–' } },
    { name: 'Pourquoi voir les voisines suffit', text: 'Un calcul jouet pour le sentir : remplace la valeur de chaque frame par la moyenne d\'elle-même et de ses voisines, comme une passe d\'attention dans le temps dont les poids seraient égaux (en vrai ils sont appris). Frame 2 : (1,3 + 0,1 + 2,2) / 3 = <b>1,2</b>. Frame 1, une seule voisine : (1,3 + 0,1) / 2 = 0,7. Le clip devient 0,7 ; 1,2 ; 0,9 ; 1,3 et l\'écart moyen tombe à (0,5 + 0,3 + 0,4) / 3 = <b>0,4</b>, contre 1,7. Ce n\'est qu\'une passe : un vrai réseau en enchaîne des dizaines, à chaque pas de débruitage.',
      show: ['track'], chart: { track: [...line(ALONE, 'red', true), ...line(TOGETHER, 'green'), ...marks(TOGETHER, 'green', [[1.5, 1.15], [2.62, 0.78], [3.5, 1.3]]), say(4.15, 1.3, 'ensemble', 'green', 'start')] },
      metrics: { 'Clip': 'frames ensemble', 'Écart entre frames': [fig(mean(gaps(TOGETHER))), 'good'], 'Taille': '–' } },
    { name: 'Image-to-video : la frame 1 donnée', text: 'La plupart des modèles acceptent aussi une image de départ : c\'est l\'<i>image-to-video</i>. On peut le lire comme un inpainting dans le temps, avec un masque à 0 sur la frame donnée et à 1 sur les autres. La frame 1 est gardée telle quelle (0,4) ; les 3 autres sont générées ensemble et doivent se raccorder à elle : 0,7, 1,0, 1,3. Sur un clip de 240 frames, 1 est donnée et 239 sont générées.',
      show: [...IN, 'tmask'], rows: clip(IN, REAL), cells: { f0: { '*,0': 'on', '*,1': 'on' }, ...Object.fromEntries(IN.slice(1).map((id) => [id, { '*,0': 'ok', '*,1': 'ok' }])), tmask: { '0,0': 'on', '0,1': 'ok', '0,2': 'ok', '0,3': 'ok' } }, badge: { f0: 'donnée' },
      metrics: { 'Clip': '1 donnée, 3 générées', 'Écart entre frames': ['0,3', 'good'], 'Taille': '–' } },
  ],
}
}
