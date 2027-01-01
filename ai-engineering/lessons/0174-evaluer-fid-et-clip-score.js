// The scene of the lesson: the three measures of the repo's lesson, each worked by hand. FID as two bell curves, the CLIP score as the angle between two arrows
// then as the diagonal of a matrix, human preference as an Elo rating moved vote after vote.
// From the repo's lesson: FID = squared gap of the means + a term on the covariances (on one number per image it is (σ real − σ generated)²), Inception-v3 and its 2048 features,
// N ≥ 10 000, the CLIP score = cosine between the image's vector and the prompt's, averaged over the images, CLIP's weak reading of composition (the cube and the sphere),
// and the Elo update: expected = 1 / (1 + 10^((rB − rA) / 400)), new rating = rating + 32 × (result − expected). The variance divides by N − 1, as the repo's code does.
// Invented here: one number per image, the real images 1, 3, 5 (mean 3, σ 2) and the generated ones 4, 5, 6 (mean 5, σ 1), the second handful 2, 4, 6,
// the vectors of the prompts (4, 3) and (3.9, 3.1) and of the images (3, 4) and (−3, 4), the matrix of cosines but its first cell, and the three votes.
// Computed here: FID = 4 + 1 = 5; two handfuls of one source, FID 1; the mean term of two handfuls is 2σ²/N on average (8/3 = 2.67 at N = 3, 0.0008 at N = 10 000);
// cosines 0.96, 0 and 0.97; CLIP score (0.96 + 0.84 + 0.60) / 3 = 0.80; Elo 1016 / 984, then 1030.5 / 969.5 (expected 0.546), then 1011.7 / 988.3 (expected 0.587).
// Blue = real images, green = generated images (our model), yellow = a prompt, grey = a landmark or the other model, black = what is being measured.
// px(x, y): a place on screen in pixels, x to the right, y downwards. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const bell = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI))
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const dots = (values, y, color) => values.map((v) => ({ dot: [v, y], color, r: 5 }))
const REAL = [1, 3, 5], GEN = [4, 5, 6]
const POOLS = [...dots(REAL, 0.03, 'blue'), ...dots(GEN, 0.075, 'green')]
const BELLS = [{ fn: bell(3, 2), color: 'blue' }, { fn: bell(5, 1), color: 'green' }, ...POOLS]
const MEANS = [{ seg: [[3, 0], [3, 0.44]], color: 'blue', dash: true }, { seg: [[5, 0], [5, 0.44]], color: 'green', dash: true }]
const vec = (to, color, label) => ({ arrow: [[0, 0], to], color, label })
const PROMPT = vec([4, 3], 'yellow', 'prompt (4 ; 3)')
const ELO = [[16, -16], [30.5, -30.5], [11.7, -11.7]], RATING = [['1016', '984'], ['1030,5', '969,5'], ['1011,7', '988,3']], WON = ['A gagne', 'A gagne', 'B gagne']
const votes = (n) => ELO.slice(0, n).flatMap(([a, b], k) => [{ bar: [k + 0.8, a], color: 'green', width: 0.34, label: RATING[k][0] }, { bar: [k + 1.2, b], color: 'grey', width: 0.34 },
  say(k + 1.2, b - 9, RATING[k][1], 'grey', 'middle'), say(k + 1, -49, WON[k], 'ink', 'middle')])
window.SCENE = {
  nodes: {
    fid: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [-2.5, 9.5], y: [0, 0.5], ticks: { x: [1, 3, 5, 7] }, axes: { x: 'feature' } },
    clip: { at: [0, 0], kind: 'chart', w: 8.3, h: 5.5, x: [-4, 5.5], y: [-0.8, 5.5] },
    w1: { at: px(-45, -262), kind: 'token', size: 1.3, text: 'chat', color: 'yellow' }, w2: { at: px(45, -262), kind: 'token', size: 1.3, text: 'roux', color: 'yellow' },
    c1: { at: px(-140, -262), kind: 'token', size: 1.3, text: 'cube', color: 'yellow' }, c2: { at: px(-48, -262), kind: 'token', size: 1.3, text: 'rouge', color: 'yellow' }, c3: { at: px(52, -262), kind: 'token', size: 1.3, text: 'sphère', color: 'yellow' }, c4: { at: px(150, -262), kind: 'token', size: 1.3, text: 'bleue', color: 'yellow' },
    sims: { at: [0, 0], kind: 'matrix', cw: 80, rows: [['', 'image 1', 'image 2', 'image 3'], ['chat roux', 0.96, 0.28, 0.2], ['vélo bleu', 0.28, 0.84, 0.1], ['tasse verte', 0.2, 0.12, 0.6]], label: 'cosinus prompt–image' },
    elo: { at: [0, 0], kind: 'chart', w: 9, h: 5.6, x: [0.3, 3.7], y: [-55, 50] },
  },
  metrics: ['Mesure', 'Calcul', 'Résultat'],
  steps: [
    { name: 'Une image devient un nombre', text: 'Ton modèle génère des images : ressemblent-elles aux vraies ? Comparer pixel par pixel ne dit rien. Le <b>FID</b> (<i>Fréchet Inception Distance</i>) passe chaque image dans Inception-v3, un réseau entraîné à classer des photos, et garde ses 2 048 nombres de sortie, les <i>features</i>. Pour compter à la main, une image donne ici <b>un seul nombre</b> (exemple inventé) : trois vraies valent 1, 3, 5 ; trois générées 4, 5, 6.',
      show: ['fid'], chart: { fid: [...POOLS, say(5.5, 0.03, 'vraies', 'blue'), say(6.5, 0.075, 'générées', 'green')] },
      metrics: { Mesure: 'FID', Calcul: '3 vraies, 3 générées', 'Résultat': '–' } },
    { name: 'Deux cloches', text: 'Le FID résume chaque groupe par une cloche (une gaussienne) : sa <b>moyenne</b> et sa largeur, l\'<b>écart-type σ</b>. Vraies : moyenne (1 + 3 + 5) / 3 = <b>3</b> ; variance = somme des écarts au carré / (N − 1) = (4 + 0 + 4) / 2 = 4, donc σ = √4 = <b>2</b>. Générées : moyenne <b>5</b>, variance (1 + 0 + 1) / 2 = 1, σ = <b>1</b>.',
      show: ['fid'], chart: { fid: [...BELLS, say(-0.4, 0.2, 'vraies : 3, σ 2', 'blue', 'end'), say(6.3, 0.4, 'générées : 5, σ 1', 'green')] },
      metrics: { Mesure: 'FID', Calcul: 'moyenne et σ', 'Résultat': '(3 ; 2) et (5 ; 1)' } },
    { name: 'Premier morceau : les moyennes', text: 'Le FID additionne deux écarts entre ces cloches. Le premier : l\'écart des moyennes, au carré. (3 − 5)² = <b>4</b>. Il grossit quand les images générées sont, en moyenne, ailleurs que les vraies : trop lisses, trop sombres, un autre genre de photo.',
      show: ['fid'], chart: { fid: [...BELLS, ...MEANS, { arrow: [[3, 0.46], [5, 0.46]], color: 'ink' }, say(5.4, 0.46, '(3 − 5)² = 4', 'ink')] },
      metrics: { Mesure: 'FID', Calcul: '(3 − 5)²', 'Résultat': '4' } },
    { name: 'Second morceau : les largeurs', text: 'Le second : l\'écart des largeurs, au carré. (2 − 1)² = <b>1</b>. Il grossit quand le modèle varie moins que la réalité, par exemple un GAN qui ressort toujours les mêmes images. <b>FID = 4 + 1 = 5</b> ; plus bas = mieux, 0 = mêmes cloches. Avec 2 048 nombres par image, σ devient un tableau (la covariance) et la formule garde ces deux morceaux.',
      show: ['fid'], chart: { fid: [...BELLS, { seg: [[3, 0.121], [5, 0.121]], color: 'blue' }, say(2.8, 0.13, 'σ = 2', 'blue', 'end'), { seg: [[5, 0.242], [6, 0.242]], color: 'green' }, say(6.4, 0.25, 'σ = 1', 'green'), say(9.4, 0.46, 'FID = 4 + 1 = 5', 'ink', 'end')] },
      metrics: { Mesure: 'FID', Calcul: '4 + (2 − 1)²', 'Résultat': ['5', 'bad'] } },
    { name: 'Trop peu d\'images : un FID gonflé', text: 'Compare maintenant deux poignées de <b>vraies</b> images : 1, 3, 5 et 2, 4, 6. Même source, et pourtant FID = (3 − 4)² + (2 − 2)² = <b>1</b> au lieu de 0 : c\'est le hasard du tirage. Entre deux poignées de N images, le premier morceau vaut en moyenne 2 × σ² / N : 2 × 4 / 3 = 2,67 ici, 2 × 4 / 10 000 = <b>0,0008</b> avec 10 000 images. D\'où la règle du dépôt : au moins 10 000 images, et jamais comparer deux FID calculés sur des N différents.',
      show: ['fid'], chart: { fid: [{ fn: bell(3, 2), color: 'blue' }, { fn: bell(4, 2), color: 'blue', dash: true }, ...dots(REAL, 0.03, 'blue'), ...dots([2, 4, 6], 0.075, 'blue'), say(-0.4, 0.2, '1, 3, 5', 'blue', 'end'), say(7.2, 0.2, '2, 4, 6', 'blue'), say(9.4, 0.46, 'même source, FID = 1', 'ink', 'end')] },
      metrics: { Mesure: 'FID', Calcul: 'N = 3, même source', 'Résultat': ['1 au lieu de 0', 'bad'] } },
    { name: 'CLIP score : un angle', text: 'Le FID ne lit jamais le prompt : une belle photo de chien a un bon FID même si tu demandais un chat. Le <b>CLIP score</b> mesure ce respect. CLIP est un réseau qui range une image et un texte dans le même espace de vecteurs ; le score est leur <b>cosinus</b> = produit scalaire / (longueur × longueur). Prompt (4 ; 3), image (3 ; 4) : (12 + 12) / (5 × 5) = <b>0,96</b>. Une image hors sujet, (−3 ; 4) : (−12 + 12) / 25 = <b>0</b>.',
      show: ['clip', 'w1', 'w2'], chart: { clip: [PROMPT, vec([3, 4], 'green', 'image : 0,96'), vec([-3, 4], 'grey'), say(-3.9, 4.6, 'hors sujet : 0', 'grey')] },
      metrics: { Mesure: 'CLIP score', Calcul: '24 / 25', 'Résultat': ['0,96', 'good'] } },
    { name: 'Le score d\'un modèle : la diagonale', text: 'Pour noter un modèle, génère une image par prompt et range tous les cosinus dans un tableau : une ligne par prompt, une colonne par image. La <b>diagonale</b> est chaque image face à son propre prompt. Le CLIP score du modèle est sa moyenne : (0,96 + 0,84 + 0,60) / 3 = <b>0,80</b> ; plus haut = mieux. L\'image 3 tire la note vers le bas : elle suit mal « tasse verte ». Le dépôt fait cette moyenne sur 30 000 images.',
      show: ['sims'], cells: { sims: { '1,1': 'ok', '2,2': 'ok', '3,3': 'ok' } },
      metrics: { Mesure: 'CLIP score', Calcul: '2,40 / 3', 'Résultat': '0,80' } },
    { name: 'L\'angle mort de CLIP', text: 'CLIP lit mal la composition : qui est sur quoi, quelle couleur va à quel objet. « Cube rouge sur sphère bleue » et « cube bleu sur sphère rouge » ont presque le même vecteur, ici (4 ; 3) et (3,9 ; 3,1) (exemple inventé). La même image obtient 0,96 et 0,97 : elle ne peut pas respecter les deux, et le score ne tranche pas. Ajouter « 4k, masterpiece » au prompt gonfle aussi le score sans rien changer au respect du contenu.',
      show: ['clip', 'c1', 'c2', 'c3', 'c4'], chart: { clip: [vec([4, 3], 'yellow', '2 prompts'), vec([3.9, 3.1], 'yellow'), vec([3, 4], 'green', '0,96 et 0,97')] },
      metrics: { Mesure: 'CLIP score', Calcul: 'prompt inversé', 'Résultat': ['0,96 et 0,97', 'bad'] } },
    { name: 'Le troisième avis : des humains, un Elo', text: 'Dernière mesure : montrer à des gens deux images du même prompt, une par modèle, sans dire laquelle vient d\'où, et compter les votes par un <b>Elo</b>, comme aux échecs. A et B partent à 1000. Attendu pour A = 1 / (1 + 10<sup>(B − A) / 400</sup>) = 0,5 à égalité. A gagne : 1000 + 32 × (1 − 0,5) = <b>1016</b>, B 984. A regagne (attendu 0,546) : 1030,5. Puis B gagne contre toute attente (0,587 pour A) : A perd 18,8 points, plus qu\'il n\'en avait gagné en un vote.',
      show: ['elo'], chart: { elo: [...votes(3), say(0.35, 45, 'A en vert, B en gris, départ 1000', 'ink')] },
      metrics: { Mesure: 'Elo', Calcul: '3 votes', 'Résultat': 'A 1011,7' } },
  ],
}
}
