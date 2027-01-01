// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "bms", name: "BMS",
  about: "La gestion technique du bâtiment : capteurs, automates, protocoles et supervision. Savoir général, rien de propre à un client.",
  sources: [["BACnet (ASHRAE 135)", "https://bacnet.org/"], ["Modbus Organization", "https://www.modbus.org/"], ["KNX Association", "https://www.knx.org/"]],
  chapters: [
    { name: "What a BMS Does", lessons: [
      { file: "0001-trois-niveaux", title: "Les trois niveaux d'une GTB", pitch: "Placer n'importe quel appareil sur le terrain, l'automatisation ou la gestion, et dire ce qui circule entre eux.", preview: 7 },
    ] },
    { name: "Field Level: Sensors & Actuators", lessons: [
      { file: "0002-chaine-de-regulation", title: "La chaîne de régulation", pitch: "Suivre une mesure de la sonde à la vanne, et voir la boucle se corriger toute seule.", preview: 6 },
    ] },
    { name: "Signals & I/O", lessons: [
      { file: "0003-ai-ao-di-do", title: "AI, AO, DI, DO : les quatre sortes de points", pitch: "Classer chaque fil d'un automate en entrée ou sortie, analogique ou tout ou rien, et lire du 0-10 V et du 4-20 mA.", preview: 7 },
    ] },
    { name: "Controllers & DDC", lessons: [
      { file: "0004-cycle-de-l-automate", title: "Le cycle de l'automate", pitch: "Lire, calculer, écrire : prédire à quel moment une sortie change quand une entrée bouge.", preview: 2 },
    ] },
    { name: "Control Loops", lessons: [
      { file: "0005-tout-ou-rien-p-pi", title: "Tout ou rien, P, PI", pitch: "Trois règles de régulation sur la même pièce : celle qui oscille, celle qui s'arrête trop tôt, celle qui atteint la consigne.", preview: 2 },
    ] },
    { name: "HVAC Basics", lessons: [
      { file: "0006-centrale-de-traitement-d-air", title: "La centrale de traitement d'air", pitch: "Les organes d'une CTA dans le sens de l'air, et pour chacun ce que la GTB commande ou lit.", preview: 6 },
    ] },
    { name: "Protocols: Modbus", lessons: [
      { file: "0007-modbus", title: "Modbus : un maître interroge", pitch: "Lire une question et une réponse Modbus octet par octet, et savoir où trouver le sens du nombre reçu.", preview: 5 },
    ] },
    { name: "Protocols: BACnet", lessons: [
      { file: "0008-bacnet", title: "BACnet : devices, objets, propriétés", pitch: "Comment un appareil BACnet se décrit, se fait découvrir par Who-Is et répond à ReadProperty.", preview: 6 },
    ] },
    { name: "Protocols: KNX", lessons: [] },
    { name: "Panels & Power", lessons: [] },
    { name: "Supervision", lessons: [] },
    { name: "Commissioning", lessons: [] },
    { name: "Energy & Standards", lessons: [] },
    { name: "Cybersecurity", lessons: [] },
  ],
})
