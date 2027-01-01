// The scene of the lesson: one sign erased from a 3 x 3 photo by inpainting, then the same rule turned into outpainting, then SDEdit.
// From the repo's lesson: the loop of its code (at each step the kept pixels are overwritten by the source noised to that step, the network
// denoises the whole grid, the kept pixels are pasted back clean at the end), the 9 input channels (4 + 4 + 1) of a trained inpainting model,
// outpainting as the same thing with the mask turned round, SDEdit and its three starting points t/T = 0.3, 0.6, 0.9.
// From the schedule of the repo's diffusion lesson (beta from 0.0001 to 0.02 over 1 000 steps), recomputed here:
// the shares of image and of noise, 0.80 / 0.60 at t = 207, 0.63 / 0.78 at t = 300, 0.16 / 0.99 at t = 600, 0.02 / 1.00 at t = 900.
// Invented here: the photo X0, the noises EPS and XT, the value of the centre in the chain (0.9), the guessed noise GUESS, the final centre (0.55),
// the 3 x 5 canvas. Computed here from them: every other matrix, 9 x 64 x 64 = 36 864 and 4 x 64 x 64 = 16 384.
// The picture: the photo, the mask, the noise and the grid being denoised as numbers between brackets, the prompt as tokens,
// the network as a neuron, the share of image left by SDEdit as a curve.
// Blue = a pixel kept from the photo, red = noise, green = what is regenerated.
// px(x, y): a place on screen in pixels, x to the right, y downwards (a flat node stands on that point).
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const BAR = []
for (let t = 1, p = 1; t <= 1000; t++) BAR[t] = p *= 1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / 999)
const img = (t) => Math.sqrt(BAR[t])
const r2 = (v) => Math.round(v * 100) / 100 || 0
const grid = (f) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => r2(f(r, c))))
const X0 = [[0.5, 0.5, 0.5], [0.5, -1, 0.5], [0, 0, 0]], MASK = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
const EPS = [[0.5, -1, 1], [-0.5, 1, 1.5], [1, -0.5, 0]], XT = [[-1.2, 0.4, 0.9], [0.3, 1.1, -0.7], [-0.4, 1.6, 0.2]]
const GUESS = [[0.3, -1, 1], [-0.5, 0.7, 1.5], [1, -0.3, 0]]
const X207 = grid((r, c) => (MASK[r][c] ? 0.9 : 0.8 * X0[r][c] + 0.6 * EPS[r][c]))
const BACK = grid((r, c) => (X207[r][c] - 0.6 * GUESS[r][c]) / 0.8)
const OUT = grid((r, c) => MASK[r][c] * 0.55 + (1 - MASK[r][c]) * X0[r][c])
const all = (tint) => ({ '*,0': tint, '*,1': tint, '*,2': tint })
const hole = (tint, around) => ({ '1,1': tint, '0,*': around, '2,*': around, '1,0': around, '1,2': around })
const WIDE = X0.map((row) => ['?', ...row, '?']), WIDE_MASK = X0.map(() => [1, 0, 0, 0, 1])
const EDGES = { '*,0': 'ok', '*,4': 'ok', '*,1': 'on', '*,2': 'on', '*,3': 'on' }
const PROMPT = ['mur', 'blanc', 'vide']
const LEFT = [{ curve: BAR.slice(1).map((_, i) => [i + 1, img(i + 1)]).filter((_, i) => i % 10 === 0), color: 'blue' },
  ...[[300, '0,63'], [600, '0,16'], [900]].map(([t, label]) => ({ dot: [t, img(t)], color: 'blue', label })), { text: [900, 0.1], label: '0,02', color: 'blue' },
  ...['t = 300 : fidèle', 't = 600 : grandes formes', 't = 900 : presque bruit'].map((label, i) => ({ text: [1180, 0.95 - 0.15 * i], label, anchor: 'end' }))]
window.SCENE = {
  nodes: {
    photo: { at: px(-148, 110), kind: 'matrix', cw: 42, rows: X0, label: 'photo' },
    mask: { at: px(0, 110), kind: 'matrix', cw: 42, rows: MASK, label: 'masque' },
    eps: { at: px(0, 110), kind: 'matrix', cw: 42, rows: EPS, label: 'bruit frais ε' },
    x: { at: px(148, 110), kind: 'matrix', cw: 42, rows: XT, label: 'grille' },
    out: { at: px(148, 110), kind: 'matrix', cw: 42, rows: OUT, label: 'résultat' },
    mur: { at: px(-65, -10), kind: 'token', text: 'mur' },
    blanc: { at: px(0, -10), kind: 'token', text: 'blanc' },
    vide: { at: px(68, -10), kind: 'token', text: 'vide' },
    now: { at: px(-148, 110), kind: 'matrix', cw: 42, rows: X207, label: 'grille' },
    unet: { at: px(0, 95), kind: 'neuron', size: 0.9, label: 'U-Net' },
    net: { at: px(0, 215), kind: 'neuron', size: 0.9, label: 'U-Net' },
    back: { at: px(148, 110), kind: 'matrix', cw: 42, rows: BACK, label: 'image devinée' },
    wide: { at: px(0, 110), kind: 'matrix', cw: 42, rows: WIDE, label: 'toile 3 × 5' },
    wmask: { at: px(0, 260), kind: 'matrix', cw: 42, rows: WIDE_MASK, label: 'masque' },
    left: { at: px(0, 300), kind: 'chart', w: 9, h: 6, x: [0, 1200], y: [0, 1.1], ticks: { x: [300, 600, 900], y: [0.5, 1] }, axes: { x: 'départ t', y: 'part d\'image' } },
  },
  links: [['mur', 'unet'], ['blanc', 'unet'], ['vide', 'unet'], ['now', 'unet'], ['unet', 'back'], ['x', 'net'], ['photo', 'net'], ['mask', 'net']],
  metrics: ['Pas t', 'Pixels gardés', 'Centre'],
  legend: { 'pixel gardé de la photo': '#1d5fbf', 'bruit': '#c4242a', 'régénéré': '#2e7d32' },
  steps: [
    { name: 'Effacer sans tout refaire', text: 'Une photo inventée de 3 × 3 pixels, de −1 (noir) à 1 (blanc) : un mur clair à 0,5, un sol à 0 et, au centre, un panneau sombre à <b>−1</b> qu\'on veut effacer. Relancer un <i>diffusion model</i> (il part d\'un bruit et le nettoie pas à pas) sur un prompt rendrait une autre photo : autre mur, autre lumière. L\'<i>inpainting</i> (repeindre dedans) ne régénère que le trou et garde les 8 autres pixels tels quels.',
      show: ['photo'], cells: { photo: hole(null, 'on') }, badge: { photo: 'panneau : −1' },
      metrics: { 'Pas t': '–', 'Pixels gardés': '8 sur 9', 'Centre': ['−1', 'bad'] } },
    { name: 'Le masque dit où', text: 'Le <i>mask</i> (masque) est une grille de la taille de la photo : <b>1</b> là où il faut régénérer, <b>0</b> là où il faut garder. Ici un seul 1, au centre. La règle finale tient en une ligne, pixel par pixel : <b>résultat = masque × généré + (1 − masque) × photo</b>. Reste à générer un centre qui aille avec ses voisins.',
      show: ['photo', 'mask'], cells: { photo: hole(null, 'on'), mask: { '1,1': 'ok' } },
      metrics: { 'Pas t': '–', 'Pixels gardés': '8 sur 9', 'Centre': 'à régénérer' } },
    { name: 'Tout part du bruit', text: 'Comme pour une image neuve, on tire un bruit pur à t = 1000 : 9 nombres au hasard (inventés ici). Si on laissait le modèle reculer seul jusqu\'à t = 0, il inventerait une image entière, sans rapport avec la photo. Il faut donc lui rappeler la photo à chaque pas.',
      show: ['photo', 'mask', 'x'], cells: { photo: hole(null, 'on'), mask: { '1,1': 'ok' }, x: all('hot') }, rows: { x: XT }, badge: { x: 't = 1000' },
      metrics: { 'Pas t': '1000', 'Pixels gardés': '8 sur 9', 'Centre': ['1,1 (bruit)', 'bad'] } },
    { name: 'Réinjecter la photo, bruitée', text: 'À chaque pas t, avant d\'appeler le réseau, on écrase les 8 pixels connus par la photo <b>bruitée au niveau de ce pas</b> : part d\'image × pixel + part de bruit × ε, où ε est un bruit frais. À t = 207 les parts valent 0,8 et 0,6. En haut à gauche : 0,8 × 0,5 + 0,6 × 0,5 = <b>0,7</b>. Le centre garde la valeur de la chaîne, 0,9. Toute la grille est ainsi au même niveau de bruit, celui que le réseau attend à ce pas.',
      show: ['photo', 'eps', 'x'], cells: { photo: hole(null, 'on'), eps: hole(null, 'hot'), x: hole('ok', 'on') }, rows: { x: X207, eps: EPS.map((row, r) => row.map((v, c) => (MASK[r][c] ? '–' : v))) }, badge: { x: 't = 207' },
      metrics: { 'Pas t': '207', 'Pixels gardés': '8 réinjectés', 'Centre': '0,9' } },
    { name: 'Le réseau voit les voisins', text: 'Le U-Net (le réseau du diffusion model) reçoit la grille entière et le prompt, qui décrit <b>toute</b> l\'image voulue, « mur blanc vide », pas seulement le trou. Il devine le bruit des 9 pixels, et on en tire l\'image devinée : (grille − 0,6 × bruit deviné) / 0,8. Au centre, pour un bruit deviné de 0,7 : (0,9 − 0,6 × 0,7) / 0,8 = <b>0,6</b>, tout près du mur à 0,5. Le réseau a appris des images cohérentes : il tire le trou vers ses voisins. Puis on recule d\'un pas, et on réinjecte.',
      show: ['now', ...PROMPT, 'unet', 'back'], cells: { now: hole('ok', 'on'), back: hole('ok', 'on') }, badge: { now: 't = 207' },
      flow: [['now', 'unet', 'back']],
      metrics: { 'Pas t': '207', 'Pixels gardés': '8 réinjectés', 'Centre': ['0,6 deviné', 'good'] } },
    { name: 'Recoller la photo d\'origine', text: 'Au bout de la chaîne, à t = 0, le centre vaut 0,55 (valeur inventée). On applique la règle du masque. Au centre : 1 × 0,55 + 0 × (−1) = <b>0,55</b>. Ailleurs : 0 × généré + 1 × photo, donc la photo. Les 8 pixels hors masque sont identiques au nombre près, 1 pixel sur 9 a changé : le panneau a disparu dans le mur.',
      show: ['photo', 'mask', 'out'], cells: { photo: hole(null, 'on'), mask: { '1,1': 'ok' }, out: hole('ok', 'on') },
      metrics: { 'Pas t': '0', 'Pixels gardés': ['8 identiques', 'good'], 'Centre': ['0,55', 'good'] } },
    { name: 'Le vrai modèle : 9 canaux', text: 'Cette méthode marche sans réentraîner, mais laisse souvent une couture au bord du masque : le réseau n\'a jamais su où était le trou. Les modèles d\'inpainting sont donc réentraînés avec une entrée plus large. Dans Stable Diffusion, le <i>latent</i> (l\'image compressée où il diffuse) a 4 canaux ; on lui colle les 4 canaux de la photo encodée et 1 canal de masque : 4 + 4 + 1 = <b>9 canaux</b>. En 64 × 64, cela fait 9 × 64 × 64 = <b>36 864</b> nombres en entrée au lieu de 16 384. À l\'entraînement, on masque des zones au hasard.',
      show: ['photo', 'mask', 'x', 'net'], cells: { photo: hole(null, 'on'), mask: { '1,1': 'ok' }, x: all('hot') }, rows: { x: XT }, badge: { photo: '4 canaux', mask: '1 canal', x: '4 canaux' },
      lit: ['photo>net', 'mask>net', 'x>net'],
      metrics: { 'Pas t': 'tous', 'Pixels gardés': 'vus par le réseau', 'Centre': '9 canaux' } },
    { name: 'Outpainting : le masque retourné', text: 'Agrandir la photo est le même calcul : l\'<i>outpainting</i> (peindre au-dehors). On pose la photo au milieu d\'une toile plus large, 3 × 5, et le masque vaut 1 sur les cases nouvelles, 0 sur la photo. 15 cases, 9 gardées, <b>6</b> à générer à partir de leurs voisines. Rien d\'autre ne change : même réseau, même règle de collage.',
      show: ['wide', 'wmask'], cells: { wide: EDGES, wmask: { '*,0': 'ok', '*,4': 'ok' } },
      metrics: { 'Pas t': '–', 'Pixels gardés': '9 sur 15', 'Centre': 'gardé' } },
    { name: 'SDEdit : retoucher sans masque', text: 'Pour changer toute l\'image en gardant sa composition (« au coucher du soleil »), SDEdit bruite la photo entière jusqu\'à un pas t, puis débruite de t à 0 avec le nouveau prompt. Le choix de t règle tout. À t = 300 il reste 0,63 de part d\'image : on retrouve presque la photo. À t = 600, 0,16 : seules les grandes formes survivent. À t = 900, 0,02 : autant partir du bruit. Le panneau à −1, avec ε = 1, à t = 300 (part de bruit 0,78) : 0,63 × (−1) + 0,78 × 1 = <b>0,15</b>.',
      show: ['left'],
      chart: { left: LEFT },
      metrics: { 'Pas t': '300 → 0', 'Pixels gardés': 'aucun tel quel', 'Centre': '0,15' } },
  ],
}
}
