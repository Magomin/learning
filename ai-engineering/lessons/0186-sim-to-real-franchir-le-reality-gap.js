// The scene of the lesson: a policy trained in a simulator, then run on the real robot, followed on one small terrain.
// From the repo's lesson: the reality gap, domain randomization (draw the simulator's parameters again at each episode), its price (an over-cautious policy),
// system identification (measure the real robot, set the simulator to match), domain adaptation, teacher-student, the safety shield, and « slip » as the parameter that differs.
// Invented here: the terrain (a short way over one sheet of ice, 2 moves ; a detour round a wall, 6 moves ; −1 per move ; a slip on the ice ends the episode at −20),
// every slip value (0 in the simulator, 0.4 on the robot, the ranges 0 to 0.6 and 0.05 to 0.15, the 2 slips in 20 crossings). The repo's own grid is trained by its code: not run here.
// Computed here: short way = (1 − slip) × (−2) + slip × (−20) = −2 − 18 × slip ; detour = −6 whatever the slip ; they cross at slip = 4 / 18 = 0.22
//   slip 0 → −2 ; slip 0.4 → −9.2 (gap 7.2) ; mean slip 0.3 → −7.4 ; slip 0.05 → −2.9 (the detour loses 3.1) ; slip 0.1 → −3.8.
// The picture: the simulator is a laptop, the robot a person, the terrain a matrix, the returns bars then two lines on a chart, the measure a meter, the safety shield a controller.
// Blue = the short way and the policy that takes it ; green = the detour ; red = what the real robot gets ; the grey band = the slips the training draws.
// px(x, y): a place on screen in pixels. The braces keep these names out of the page: the home loads several scene files one after the other.
{
const px = (x, y) => [(x / 38.1 + y / 22) / 2, (y / 22 - x / 38.1) / 2]
const short = (p) => -2 - 18 * p
const say = (x, y, label, color, anchor = 'middle') => ({ text: [x, y], label, color, anchor })
const lines = [{ fn: short, color: 'blue' }, say(0.6, -11.2, 'court', 'blue', 'start'), { seg: [[0, -6], [0.68, -6]], color: 'green' }, say(0.67, -7.4, 'détour', 'green', 'end')]
const band = (a, b) => ({ area: [[a, -14], [b, -14], [b, 0], [a, 0]], color: 'grey' })
const at = (p, color, label) => ({ dot: [p, short(p)], color, label })
const PIPE = ['meter', 'sim', 'robot', 'shield']
window.SCENE = {
  nodes: {
    land: { at: px(0, -115), kind: 'matrix', cw: 70, rows: [['départ', 'glace', 'but'], ['↓', 'mur', '↑'], ['→', '→', '↑']], label: 'le terrain' },
    sim: { at: px(-115, 50), kind: 'laptop', size: 1.3, label: 'simulateur' },
    robot: { at: px(115, 50), kind: 'person', size: 1.5, color: 'red', label: 'robot réel' },
    gap: { at: px(0, 50), kind: 'chart', w: 8, h: 5.6, x: [0, 4], y: [-12, 2], ticks: { y: [-2, -6, -9.2] }, label: 'return par la route courte' },
    ret: { at: px(0, 50), kind: 'chart', w: 8, h: 5.6, x: [0, 0.68], y: [-14, 1.5], ticks: { x: [0.2, 0.4, 0.6], y: [-2, -6, -10] }, axes: { x: 'glisse' }, label: 'return moyen selon la glisse' },
    meter: { at: px(-115, -100), kind: 'meter', size: 1.3, label: 'mesure' },
    shield: { at: px(115, -100), kind: 'controller', label: 'garde-fou' },
  },
  links: [['sim', 'robot'], ['meter', 'sim'], ['shield', 'robot'], ['robot', 'meter']],
  metrics: ['Glisse du sim', 'Glisse réelle', 'Return réel'],
  steps: [
    { name: 'Apprendre dans un simulateur', text: 'Un vrai robot apprend lentement, et chaque chute casse du matériel. On entraîne donc sa politique (la règle qui choisit l\'action) dans un <b>simulateur</b> : des millions d\'essais, aucune casse. Puis on la copie telle quelle sur le robot. Exemple inventé : aller du départ au but, −1 par déplacement. Deux routes : la <b>courte</b> sur une plaque de glace (2 déplacements) ou le <b>détour</b> autour du mur (6).',
      show: ['land', 'sim', 'robot'], cells: { land: { '0,1': 'on', '1,0': 'ok', '2,*': 'ok', '1,2': 'ok' } }, link: { 'sim>robot': 'politique' },
      metrics: { 'Glisse du sim': '–', 'Glisse réelle': '–', 'Return réel': '–' } },
    { name: 'Dans le simulateur, rien ne glisse', text: 'Le simulateur a un réglage, la <b>glisse</b> : la chance de déraper sur la glace et de finir dans le fossé, ce qui arrête l\'épisode à −20. Ici il est à 0, comme souvent : un simulateur est trop propre. Le <i>return</i> (le total des rewards) vaut alors −2 par la route courte, −6 par le détour. La politique apprend la route courte, et elle a raison… dans ce monde-là.',
      show: ['land', 'sim'], cells: { land: { '0,*': 'on' } }, badge: { sim: 'glisse 0', land: 'court : −2 · détour : −6' },
      metrics: { 'Glisse du sim': '0', 'Glisse réelle': '–', 'Return réel': '–' } },
    { name: 'Sur le vrai robot, ça glisse', text: 'Sur la vraie glace, le robot dérape 4 fois sur 10 : glisse 0,4. Le return moyen de la route courte devient 0,6 × (−2) + 0,4 × (−20) = <b>−9,2</b>. Le simulateur promettait −2 : l\'écart, 7,2, est le <i>reality gap</i>. Le détour aurait donné −6. La politique n\'a pas appris à traverser : elle a appris par cœur un simulateur faux.',
      show: ['gap'], chart: { gap: [{ bar: [1, -2], color: 'blue' }, { bar: [2, -9.2], color: 'red' }, { bar: [3, -6], color: 'green' }, say(1, 0.4, 'promis', 'blue'), say(2, 0.4, 'obtenu', 'red'), say(3, 0.4, 'détour', 'green'), say(1, -3.3, '−2', 'blue'), say(2, -10.5, '−9,2', 'red'), say(3, -7.3, '−6', 'green'),
        { arrow: [[1.5, -2], [1.5, -9.2]], color: 'red' }, say(1.42, -6.5, 'gap 7,2', 'red', 'end')] },
      metrics: { 'Glisse du sim': '0', 'Glisse réelle': ['0,4', 'bad'], 'Return réel': ['−9,2', 'bad'] } },
    { name: 'Le return dépend de la glisse', text: 'Regarde les deux routes pour toutes les glisses à la fois. La courte : (1 − glisse) × (−2) + glisse × (−20) = <b>−2 − 18 × glisse</b>, une droite qui plonge. Le détour : −6, quoi qu\'il arrive. Elles se croisent à glisse = 4 / 18 ≈ <b>0,22</b>. En dessous, la courte gagne ; au-dessus, le détour. Le simulateur est au point bleu, le robot au point rouge : pas du même côté.',
      show: ['ret'], chart: { ret: [...lines, { seg: [[0.222, -14], [0.222, 0]], dash: true, color: 'grey' }, say(0.235, -12.8, 'croisement 0,22', 'grey', 'start'), at(0, 'blue', 'sim'), at(0.4, 'red', 'réel')] } },
    { name: 'Domain randomization', text: 'Premier remède : ne plus entraîner dans <b>un</b> simulateur mais dans mille. À chaque épisode, on retire la glisse au hasard, ici entre 0 et 0,6 (la bande grise) : c\'est la <i>domain randomization</i>. La politique ne sait pas quelle glisse est tombée, elle doit être bonne en moyenne. Glisse moyenne 0,3 : la courte vaut −2 − 18 × 0,3 = −7,4, le détour −6. Elle apprend le <b>détour</b>, et sur le robot elle touche −6 au lieu de −9,2, sans une seule donnée réelle.',
      show: ['ret'], chart: { ret: [band(0, 0.6), ...lines, say(0.3, -12.8, 'glisses tirées à l\'entraînement', 'grey'), at(0.4, 'red'), { arrow: [[0.4, -9.2], [0.4, -6.3]], color: 'green' }, { dot: [0.4, -6], color: 'green', label: 'réel : −6' }] },
      metrics: { 'Glisse du sim': '0 à 0,6', 'Glisse réelle': '0,4', 'Return réel': ['−6', 'good'] } },
    { name: 'Le prix : une politique prudente', text: 'Le piège : et si la vraie glace glisse à peine, 0,05 ? La route courte y vaut −2 − 18 × 0,05 = <b>−2,9</b>, mais la politique randomisée prend toujours le détour : −6. Elle perd 3,1 à chaque trajet, par prudence inutile. Randomiser trop large, c\'est se préparer à des mondes qui n\'existent pas. Trop étroit, et le vrai robot tombe hors de la bande. La bande doit coller à ce qu\'on attend du réel.',
      show: ['ret'], chart: { ret: [band(0, 0.6), ...lines, { dot: [0.05, -6], color: 'green' }, { arrow: [[0.05, -5.6], [0.05, -3.3]], color: 'red' }, at(0.05, 'blue'), say(0.03, -8, 'perdu : 3,1', 'red', 'start')] },
      metrics: { 'Glisse du sim': '0 à 0,6', 'Glisse réelle': '0,05', 'Return réel': ['−6 au lieu de −2,9', 'bad'] } },
    { name: 'System identification : mesurer', text: 'Deuxième remède : mesurer le vrai robot avant d\'entraîner. Sur 20 traversées de la vraie glace, il dérape 2 fois : glisse 2 / 20 = <b>0,1</b>. On règle le simulateur dessus (<i>system identification</i>) et on randomise serré autour, de 0,05 à 0,15. À 0,1 la courte vaut −2 − 1,8 = −3,8 : mieux que −6, la politique la prend, et cette fois ce qu\'elle attend est ce qu\'elle obtient. Limite : ce qu\'on n\'a pas pensé à mesurer reste invisible.',
      show: ['ret'], chart: { ret: [band(0.05, 0.15), ...lines, at(0.1, 'red', 'réel = sim : −3,8'), say(0.16, -12.8, 'bande serrée', 'grey', 'start')] },
      metrics: { 'Glisse du sim': '0,05 à 0,15', 'Glisse réelle': '0,1', 'Return réel': ['−3,8', 'good'] } },
    { name: 'La recette complète', text: 'En pratique on combine tout. <b>Mesurer</b> ce qu\'on peut sur le robot et régler le simulateur ; <b>randomiser</b> ce qu\'on ne peut pas mesurer ; déployer ; puis, si ça ne suffit pas, renvoyer un peu de données réelles pour ajuster (<i>domain adaptation</i>). Et toujours un <b>garde-fou</b> entre la politique et les moteurs : un contrôleur classique, non appris, qui borne vitesse et couple. Une politique qui marche en simulation peut encore casser du matériel.',
      show: PIPE, badge: { meter: 'glisse 0,1', shield: 'vitesse bornée' }, link: { 'sim>robot': 'politique' },
      metrics: { 'Glisse du sim': '0,05 à 0,15', 'Glisse réelle': '0,1', 'Return réel': ['−3,8', 'good'] } },
  ],
}
}
