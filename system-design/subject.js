// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "system-design", name: "System design",
  about: "Comment les gros systèmes tiennent la charge et restent debout.",
  sources: [["Designed to Scale", "https://designed-to-scale.vercel.app/"], ["Learn System Design", "https://learnsystem.design/"], ["CS Lab", "https://cs-lab.in/"]],
  chapters: [
    { name: "Foundations", lessons: [] },
    { name: "Scaling", lessons: [
      { file: "0001-load-balancing", title: "Load balancing", pitch: "Un serveur sature. En ajouter deux ne change rien tant que personne ne répartit les requêtes.", preview: 2 },
    ] },
    { name: "Data & Storage", lessons: [] },
    { name: "Communication", lessons: [] },
    { name: "Reliability", lessons: [] },
    { name: "Architecture", lessons: [] },
    { name: "Security", lessons: [] },
    { name: "Shipping", lessons: [] },
    { name: "Whole Systems", lessons: [] },
  ],
})
