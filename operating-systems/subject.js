// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "operating-systems", name: "Operating systems",
  about: "Ce que fait le système entre ton programme et la machine.",
  sources: [["OS Visualized", "https://os-visualized.vercel.app/"], ["OSTEP", "https://pages.cs.wisc.edu/~remzi/OSTEP/"], ["CS Lab", "https://cs-lab.in/"]],
  chapters: [
    { name: "Foundations", lessons: [] },
    { name: "Processes & Threads", lessons: [] },
    { name: "CPU Scheduling", lessons: [
      { file: "0001-fifo-et-sjf", title: "FIFO et SJF", pitch: "Trois jobs, un seul CPU. L'ordre dans lequel ils passent fait plus que doubler l'attente moyenne.", preview: 1 },
    ] },
    { name: "Concurrency", lessons: [] },
    { name: "Memory", lessons: [] },
    { name: "I/O & Storage", lessons: [] },
    { name: "File Systems", lessons: [] },
    { name: "Protection & Security", lessons: [] },
    { name: "Virtualization", lessons: [] },
    { name: "Putting It All Together", lessons: [] },
  ],
})
