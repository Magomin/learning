// The scene of the lesson. The resistances come from the linear formula and the 0.00385 coefficient given by Kuphaldt (ch. 21.3); the 2 Ω of wire and the 50 kΩ thermistor are his example.
// Steps 1 to 5: one sensing element at a time, wired to the controller's input; the wire's 2 Ω are written on it.
// Steps 6 to 9: the four places where a sensor is mounted, two by two, and the sensor drawn where it goes at the place the step speaks of.
{
  // P(h, v): h across the screen, v down it (at = the place whose x − y is h and x + y is v).
  const P = (h, v, z = 0, dx = 0, dy = 0) => [(v + h) / 2 + dx, (v - h) / 2 + dy, z]
  const PLACES = ['tuyau', 'gaine', 'piece', 'facade']
  const only = (id) => [id, 'ai']
  const posed = (...ids) => [...PLACES, ...ids]
  window.SCENE = {
    nodes: {
      pt100: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'PT100' },
      pt1000: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'PT1000' },
      ntc: { at: P(-2.8, 5), kind: 'sensor', color: 'yellow', label: 'NTC' },
      ai: { at: P(2.8, 5), kind: 'controller', color: 'green', label: 'Entrée AI' },
      // no pipe and no duct among the models: two plain solids, each seen cut at its near end
      tuyau: { at: P(-2.3, 0), dims: [2.4, 0.7, 0.7], color: 'grey', label: 'Tuyau' },
      gaine: { at: P(2.3, 0), dims: [2.2, 1.1, 1.1], color: 'grey', label: 'Gaine' },
      piece: { at: P(-2.3, 10), kind: 'room', color: 'grey', label: 'Pièce' },
      facade: { at: P(2.3, 10), kind: 'building', color: 'grey', label: 'Façade' },
      // the sensor at each place: its stem hangs in the cut end of the pipe and of the duct
      surTuyau: { at: P(-2.3, 0, 0.3, 1.24), kind: 'sensor', size: 0.8, color: 'yellow' },
      surGaine: { at: P(2.3, 0, 0.64, 1.14), kind: 'sensor', size: 0.8, color: 'yellow' },
      capillaire: { at: P(2.3, 0, 0.5, 1.13), dims: [0.05, 0.95, 0.05], color: 'yellow' },
      // drawn after the room (its first place is in front of it), then hung on the back wall by the step
      auMur: { at: P(-2.3, 10, 0, 0.5, 0.5), kind: 'thermostat', size: 0.5, color: 'yellow' },
      dehors: { at: P(2.3, 10, 0.45, 0.74, 0.225), kind: 'thermostat', turn: true, size: 0.6, color: 'yellow' },
      soleil: { at: P(-0.2, 10, 2.5), kind: 'neuron', size: 0.8, color: 'yellow', label: 'Soleil' }, // no sun among the models: a yellow sphere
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
        show: only('pt100'), state: { ai: 'hot' }, badge: { pt100: '107,7 Ω', ai: '25,2 °C' }, link: { 'pt100>ai': '+ 2 Ω' },
        flow: [{ path: ['pt100', 'ai'], kind: 'mesure' }],
        metrics: { 'Résistance lue': ['109,7 Ω', 'bad'], 'Erreur due au fil': ['5,2 °C', 'bad'] } },
      { name: 'PT1000', text: "<b>PT1000</b> : le même platine, mais 1000 Ω à 0 °C. Tout est dix fois plus grand : 3,85 Ω par degré, 1077 Ω à 20 °C. Les mêmes 2 Ω de fil ne font plus qu'un demi-degré d'erreur.",
        show: only('pt1000'), state: { pt1000: 'on', ai: 'ok' }, badge: { pt1000: '1077 Ω', ai: '20,5 °C' }, link: { 'pt1000>ai': '+ 2 Ω' },
        flow: [{ path: ['pt1000', 'ai'], kind: 'mesure' }],
        metrics: { 'Élément': 'PT1000', 'Résistance lue': '1079 Ω', 'Erreur due au fil': '0,5 °C' } },
      { name: 'NTC', text: "<b>NTC</b>, <i>negative temperature coefficient</i> : une thermistance, dont la résistance <b>baisse</b> quand la température monte. Elle vaut des dizaines de milliers d'ohms : 2 Ω de fil sur 50 000 Ω ne pèsent que 0,004 %. En échange sa courbe n'est pas droite, et chaque fabricant a la sienne.",
        show: only('ntc'), state: { ntc: 'on', ai: 'ok' }, badge: { ntc: '50 000 Ω' }, link: { 'ntc>ai': '+ 2 Ω' },
        flow: [{ path: ['ntc', 'ai'], kind: 'mesure' }],
        metrics: { 'Élément': 'NTC', 'Résistance lue': '50 002 Ω', 'Erreur due au fil': 'négligeable' } },
      { name: 'Sur un tuyau', text: "Reste à bien poser la sonde. Dans l'eau, elle plonge dans un <b>doigt de gant</b> : toute sa longueur active doit être immergée, face au sens du courant. Après un point où deux eaux se mélangent, on laisse 10 à 15 diamètres de tuyau avant la sonde, le temps que le mélange se fasse.",
        show: posed('surTuyau'), state: { tuyau: 'on' }, badge: { surTuyau: '10 à 15 × d' },
        metrics: { 'Élément': 'PT1000', 'Résistance lue': '–', 'Erreur due au fil': '–' } },
      { name: 'Dans une gaine', text: "Dans l'air, toute la tige doit être dans le flux. Juste après une batterie ou des registres de mélange, l'air circule en couches de températures différentes : une sonde à tige n'en lit qu'une. Là, on pose une <b>sonde moyenne</b>, un long capillaire tendu en travers de la gaine.",
        show: posed('surGaine', 'capillaire'), state: { gaine: 'on' }, badge: { surGaine: 'sonde moyenne' } },
      { name: 'Dans une pièce', text: "La sonde d'ambiance se pose à 1,5 m du sol, à 50 cm au moins du mur voisin, sur un mur intérieur. Jamais au soleil, au-dessus d'un radiateur, derrière un rideau ni à côté d'une porte : elle mesurerait autre chose que la pièce.",
        show: posed('auMur'), state: { piece: 'on' }, badge: { auMur: '1,5 m du sol' }, at: { auMur: P(-2.3, 10, 0.45, -0.45, -0.83) } },
      { name: 'Dehors', text: "La sonde extérieure ne doit pas recevoir le soleil direct, ni la chaleur qui monte d'une fenêtre ou d'une bouche de ventilation placée dessous. Pas non plus sous l'avant-toit. La façade à choisir dépend de l'installation.",
        show: posed('dehors', 'soleil'), state: { facade: 'on' }, badge: { facade: 'sans soleil' } },
    ],
  }
}
