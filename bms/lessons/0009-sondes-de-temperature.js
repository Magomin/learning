// The scene of the lesson. The resistances come from the linear formula and the 0.00385 coefficient given by Kuphaldt (ch. 21.3); the 2 Ω of wire and the 50 kΩ thermistor are his example.
// Top row: one sensing element at a time, wired to the controller's input. Bottom row: the four places where a sensor is mounted, lit one by one.
{
  const PLACES = ['tuyau', 'gaine', 'piece', 'facade']
  const only = (id) => [id, 'ai', ...PLACES]
  window.SCENE = {
    nodes: {
      pt100: { at: [-2, 2], kind: 'sensor', size: 0.9, color: 'yellow', label: 'PT100' },
      pt1000: { at: [-2, 2], kind: 'sensor', size: 0.9, color: 'yellow', label: 'PT1000' },
      ntc: { at: [-2, 2], kind: 'sensor', size: 0.9, color: 'yellow', label: 'NTC' },
      ai: { at: [2, -2], kind: 'controller', color: 'green', label: 'Automate · entrée AI' },
      tuyau: { at: [1.5, 7.5], dims: [2, 0.5, 0.5], color: 'grey', label: 'Tuyau' },
      gaine: { at: [3.5, 5.5], dims: [1.6, 0.9, 0.9], color: 'blue', label: 'Gaine' },
      piece: { at: [5.5, 3.5], kind: 'room', size: 0.8, label: 'Pièce' },
      facade: { at: [7.5, 1.5], kind: 'building', size: 0.8, color: 'grey', label: 'Façade' },
    },
    links: [['pt100', 'ai'], ['pt1000', 'ai'], ['ntc', 'ai']],
    metrics: ['Élément', 'Résistance lue', 'Erreur due au fil'],
    legend: { mesure: '#1d5fbf' },
    steps: [
      { name: 'Une résistance', text: "Une sonde de température passive n'est qu'une <b>résistance</b> dont la valeur change avec la température. L'automate mesure des ohms, puis en déduit des degrés. Tout dépend donc de l'élément posé au bout du fil.",
        show: only('pt100'),
        metrics: { 'Élément': '–', 'Résistance lue': '–', 'Erreur due au fil': '–' } },
      { name: 'PT100', text: "<b>PT100</b> : du platine (Pt), 100 Ω à 0 °C. Sa résistance monte d'environ 0,385 Ω par degré, presque en ligne droite. À 20 °C elle vaut 107,7 Ω.",
        show: only('pt100'), state: { pt100: 'on', ai: 'on' }, badge: { pt100: '107,7 Ω', ai: '20 °C' },
        flow: [{ path: ['pt100', 'ai'], kind: 'mesure' }],
        metrics: { 'Élément': 'PT100', 'Résistance lue': '107,7 Ω', 'Erreur due au fil': '–' } },
      { name: 'Le fil compte aussi', text: "Le câble a sa propre résistance, et l'automate la lit avec celle de la sonde. Avec 2 Ω de fil, il voit 109,7 Ω et affiche 25,2 °C. Cinq degrés d'erreur pour deux petits ohms : une PT100 change trop peu par degré.",
        show: only('pt100'), state: { ai: 'hot' }, badge: { pt100: '107,7 Ω', ai: '25,2 °C' },
        flow: [{ path: ['pt100', 'ai'], kind: 'mesure' }],
        metrics: { 'Résistance lue': ['109,7 Ω', 'bad'], 'Erreur due au fil': ['5,2 °C', 'bad'] } },
      { name: 'PT1000', text: "<b>PT1000</b> : le même platine, mais 1000 Ω à 0 °C. Tout est dix fois plus grand : 3,85 Ω par degré, 1077 Ω à 20 °C. Les mêmes 2 Ω de fil ne font plus qu'un demi-degré d'erreur.",
        show: only('pt1000'), state: { pt1000: 'on', ai: 'ok' }, badge: { pt1000: '1077 Ω', ai: '20,5 °C' },
        flow: [{ path: ['pt1000', 'ai'], kind: 'mesure' }],
        metrics: { 'Élément': 'PT1000', 'Résistance lue': '1079 Ω', 'Erreur due au fil': '0,5 °C' } },
      { name: 'NTC', text: "<b>NTC</b>, <i>negative temperature coefficient</i> : une thermistance, dont la résistance <b>baisse</b> quand la température monte. Elle vaut des dizaines de milliers d'ohms : 2 Ω de fil sur 50 000 Ω ne pèsent que 0,004 %. En échange sa courbe n'est pas droite, et chaque fabricant a la sienne.",
        show: only('ntc'), state: { ntc: 'on', ai: 'ok' }, badge: { ntc: '50 000 Ω' },
        flow: [{ path: ['ntc', 'ai'], kind: 'mesure' }],
        metrics: { 'Élément': 'NTC', 'Résistance lue': '50 002 Ω', 'Erreur due au fil': 'négligeable' } },
      { name: 'Sur un tuyau', text: "Reste à bien poser la sonde. Dans l'eau, elle plonge dans un <b>doigt de gant</b> : toute sa longueur active doit être immergée, face au sens du courant. Après un point où deux eaux se mélangent, on laisse 10 à 15 diamètres de tuyau avant la sonde, le temps que le mélange se fasse.",
        show: only('pt1000'), state: { tuyau: 'on' }, badge: { tuyau: '10 à 15 × d' },
        metrics: { 'Élément': 'PT1000', 'Résistance lue': '–', 'Erreur due au fil': '–' } },
      { name: 'Dans une gaine', text: "Dans l'air, toute la tige doit être dans le flux. Juste après une batterie ou des registres de mélange, l'air circule en couches de températures différentes : une sonde à tige n'en lit qu'une. Là, on pose une <b>sonde moyenne</b>, un long capillaire tendu en travers de la gaine.",
        show: only('pt1000'), state: { gaine: 'on' }, badge: { gaine: 'sonde moyenne' } },
      { name: 'Dans une pièce', text: "La sonde d'ambiance se pose à 1,5 m du sol, à 50 cm au moins du mur voisin, sur un mur intérieur. Jamais au soleil, au-dessus d'un radiateur, derrière un rideau ni à côté d'une porte : elle mesurerait autre chose que la pièce.",
        show: only('pt1000'), state: { piece: 'on' }, badge: { piece: '1,5 m du sol' } },
      { name: 'Dehors', text: "La sonde extérieure ne doit pas recevoir le soleil direct, ni la chaleur qui monte d'une fenêtre ou d'une bouche de ventilation placée dessous. Pas non plus sous l'avant-toit. La façade à choisir dépend de l'installation.",
        show: only('pt1000'), state: { facade: 'on' }, badge: { facade: 'sans soleil' } },
    ],
  }
}
