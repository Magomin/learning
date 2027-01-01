// The scene of the lesson. z = 3 + 2i is the repo's example number; the multiplier 1 + i, the 60° and 30° angles and the RoPE step
// of 30° per position are invented here. Every figure is recomputed: i(3 + 2i) = −2 + 3i, i(−2 + 3i) = −3 − 2i, |3 + 2i| = √13 = 3.61 at 33.7°,
// |1 + i| = √2 = 1.41 at 45°, (3 + 2i)(1 + i) = 1 + 5i of length √26 = 5.10 at 78.7°, e^(i60°) = 0.5 + 0.87i, e^(i60°) × e^(i30°) = i.
// Two plots at the same place, one shown per step: plane is the complex plane (a number is an arrow from 0), circle is the circle of radius 1.
// Blue is the number we start from, red what multiplies it, green the result, grey what came before.
// The braces keep these names out of the page: the home loads several scene files one after the other.
{
const rad = (deg) => deg * Math.PI / 180
const on = (deg, r = 1) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))]
const arc = (r, from, to, color, dash) => ({ curve: Array.from({ length: 31 }, (_, i) => on(from + (to - from) * i / 30, r)), color, dash })
const vec = (p, color, label) => ({ arrow: [[0, 0], p], color, label })
const say = (x, y, label, color, anchor = 'start') => ({ text: [x, y], label, color, anchor })
const RING = arc(1, 0, 360, 'ink')
// a point of the circle and its label, written clear of the axes
const spot = (deg, color, label) => [{ dot: on(deg), color }, deg === 90 ? say(-0.1, 1.1, label, color, 'end') : deg === 180 ? say(-1.08, 0.1, label, color, 'end') : deg === 0 ? say(1.08, -0.16, label, color) : say(...on(deg, 1.12), label, color)]
window.SCENE = {
  nodes: {
    plane: { at: [0, 0], kind: 'chart', w: 8.1, h: 7.2, x: [-4.5, 4.5], y: [-2.5, 5.5], grid: true, ticks: { x: [-3, -2, 1, 3], y: [-2, 2, 5] }, axes: { x: 'réel', y: 'imaginaire' } },
    circle: { at: [0, 0], kind: 'chart', w: 8, h: 7, x: [-1.6, 1.6], y: [-1.4, 1.4], ticks: { x: [0.5], y: [0.5] }, axes: { x: 'réel', y: 'imaginaire' }, draw: [RING] },
  },
  metrics: ['Nombre', 'Longueur', 'Angle'],
  steps: [
    { name: 'Un nombre, deux parts', text: 'Un nombre complexe s\'écrit <b>z = 3 + 2i</b>. Le 3 est sa part réelle, le 2 sa part imaginaire, et <b>i</b> est un nombre nouveau dont le carré vaut −1. On le place comme un point : 3 sur l\'axe horizontal, 2 sur l\'axe vertical. C\'est aussi une flèche qui part de 0, comme un vecteur.',
      show: ['plane'], chart: { plane: [{ seg: [[3, 0], [3, 2]], dash: true, color: 'blue' }, { seg: [[0, 2], [3, 2]], dash: true, color: 'blue' }, vec([3, 2], 'blue', '3 + 2i')] },
      metrics: { Nombre: '3 + 2i', Longueur: '–', Angle: '–' } },
    { name: 'Fois i : un quart de tour', text: 'Multiplie z par i, en développant comme d\'habitude et en remplaçant i² par −1 : i × (3 + 2i) = 3i + 2i² = 3i − 2 = <b>−2 + 3i</b>. Sur le plan, la flèche a la même longueur et a tourné d\'un quart de tour vers la gauche.',
      show: ['plane'], chart: { plane: [vec([3, 2], 'blue', '3 + 2i'), arc(1.6, 33.7, 123.7, 'red', true), say(0.55, 1.9, '× i', 'red'), vec([-2, 3], 'green'), say(-2.2, 3.3, '−2 + 3i', 'green', 'end')] },
      metrics: { Nombre: '−2 + 3i' } },
    { name: 'Encore fois i : demi-tour', text: 'Une deuxième fois : i × (−2 + 3i) = −2i + 3i² = <b>−3 − 2i</b>, l\'exact opposé de z. Deux quarts de tour font un demi-tour, et un demi-tour c\'est multiplier par −1. Voilà ce que veut dire i² = −1 : i n\'a rien de mystérieux, c\'est « tourne de 90° ».',
      show: ['plane'], chart: { plane: [vec([3, 2], 'blue', '3 + 2i'), vec([-2, 3], 'grey'), say(-2.2, 3.3, '−2 + 3i', 'grey', 'end'), arc(1.6, 33.7, 213.7, 'red', true), say(-1.5, 1.35, '× i × i', 'red', 'end'), vec([-3, -2], 'green'), say(-2.9, -2.35, '−3 − 2i', 'green', 'end')] },
      metrics: { Nombre: '−3 − 2i' } },
    { name: 'Longueur et angle', text: 'La même flèche se décrit autrement. Sa <b>longueur</b> (<i>magnitude</i>) : √(3² + 2²) = √13 = <b>3,61</b>. Son <b>angle</b> avec l\'axe réel (<i>phase</i>) : <b>33,7°</b>, que le code obtient avec atan2(2, 3). « 3 + 2i » est pratique pour additionner ; « longueur et angle » va l\'être pour multiplier.',
      show: ['plane'], chart: { plane: [vec([3, 2], 'blue'), say(1.25, 1.55, '3,61', 'blue', 'end'), arc(1.4, 0, 33.7, 'blue'), say(1.6, 0.35, '33,7°', 'blue')] },
      metrics: { Nombre: '3 + 2i', Longueur: '3,61', Angle: '33,7°' } },
    { name: 'Multiplier : × longueurs, + angles', text: 'Multiplie z par <b>1 + i</b> (longueur √2 = 1,41, angle 45°, exemple inventé) : 3 + 3i + 2i + 2i² = <b>1 + 5i</b>. Longueur du résultat : √26 = 5,10, soit 3,61 × 1,41. Angle : 78,7°, soit 33,7° + 45°. Toujours : les longueurs se multiplient, les angles s\'ajoutent.',
      show: ['plane'], chart: { plane: [vec([3, 2], 'blue', '3 + 2i'), vec([1, 1], 'red'), say(1.6, 0.3, '1 + i', 'red'), arc(2.4, 33.7, 78.7, 'red', true), say(1.75, 2.75, '+ 45°', 'red'), vec([1, 5], 'green'), say(1.3, 4.5, '1 + 5i', 'green')] },
      metrics: { Nombre: '1 + 5i', Longueur: '3,61 × 1,41 = 5,10', Angle: '33,7° + 45° = 78,7°' } },
    { name: 'Le cercle de rayon 1', text: 'Les nombres de longueur 1 forment un cercle. Celui d\'angle θ (thêta, le nom qu\'on donne à l\'angle) vaut cos θ + i sin θ, et on l\'écrit <b>e<sup>iθ</sup></b> : c\'est la formule d\'Euler. Pour 60° : cos 60° + i sin 60° = <b>0,5 + 0,87i</b>. Le code compte en radians, où un demi-tour vaut π : e<sup>iπ</sup> = −1.',
      show: ['circle'], chart: { circle: [{ seg: [[0.5, 0], on(60)], dash: true, color: 'blue' }, { seg: [[0, on(60)[1]], on(60)], dash: true, color: 'blue' }, arc(0.3, 0, 60, 'blue'), say(0.33, 0.12, '60°', 'blue'), vec(on(60), 'blue', '0,5 + 0,87i'), ...spot(180, 'grey', 'angle π : −1')] },
      metrics: { Nombre: '0,5 + 0,87i', Longueur: '1', Angle: '60°' } },
    { name: 'Tourner sans grandir', text: 'Multiplier par un nombre du cercle multiplie la longueur par 1 et ajoute son angle : c\'est une <b>rotation pure</b>. Le point à 60° fois e<sup>i30°</sup> = 0,87 + 0,5i donne (0,5 × 0,87 − 0,87 × 0,5) + (0,5 × 0,5 + 0,87 × 0,87)i = 0 + 1i = <b>i</b>, le point à 90°. La matrice de rotation 2 × 2 fait exactement ce calcul.',
      show: ['circle'], chart: { circle: [vec(on(60), 'blue'), say(0.6, 0.9, '60°', 'blue'), vec(on(30), 'red'), say(0.95, 0.42, '× e^(i30°)', 'red'), arc(0.55, 60, 90, 'red', true), vec(on(90), 'green'), say(-0.1, 1.1, '90° : i', 'green', 'end')] },
      metrics: { Nombre: 'i', Longueur: '1 × 1 = 1', Angle: '60° + 30° = 90°' } },
    { name: 'RoPE : la position est un angle', text: 'Les <i>transformers</i> récents s\'en servent pour dire où est un mot (<i>RoPE</i>, <i>Rotary Position Embedding</i>) : le vecteur du mot en position m est tourné de m × θ. Avec θ = 30° (inventé) : positions 0, 1, 2, 3 → 0°, 30°, 60°, 90°. Entre les positions 1 et 3, l\'écart est de 60° ; entre 5 et 7 aussi. L\'attention lit donc la distance entre deux mots, pas leur place absolue.',
      show: ['circle'], chart: { circle: [...spot(0, 'blue', 'pos. 0'), ...spot(30, 'green', 'pos. 1'), ...spot(60, 'blue', 'pos. 2'), ...spot(90, 'green', 'pos. 3'), { seg: [[0, 0], on(30)], color: 'green' }, { seg: [[0, 0], on(90)], color: 'green' }, arc(0.45, 30, 90, 'green'), say(0.2, 0.55, '60°', 'green')] },
      metrics: { Nombre: 'position m', Longueur: '1', Angle: 'm × 30°' } },
    { name: 'N points à égale distance', text: 'Coupe le cercle en N parts égales : tu obtiens les <i>roots of unity</i> (racines de l\'unité). Pour N = 4 : <b>1, i, −1, −i</b>, un tous les 90°. Leur somme vaut 0, car ils se compensent deux à deux. Ce sont les « vitesses de rotation » que la transformée de Fourier utilise pour mesurer les fréquences d\'un signal.',
      show: ['circle'], chart: { circle: [...spot(0, 'blue', '1'), ...spot(90, 'blue', 'i'), ...spot(180, 'blue', '−1'), { dot: on(270), color: 'blue' }, say(0.1, -1.2, '−i', 'blue'), vec(on(0), 'blue'), vec(on(90), 'blue'), vec(on(180), 'blue'), vec(on(270), 'blue'), say(0.15, -0.45, 'somme : 0', 'ink')] },
      metrics: { Nombre: '1, i, −1, −i', Longueur: '1', Angle: '0°, 90°, 180°, 270°' } },
  ],
}
}
