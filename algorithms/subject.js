// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "algorithms", name: "Algorithmes",
  about: "Structures de données et algorithmes, un mécanisme à la fois.",
  sources: [["Algo Lab", "https://byte-sized-algorithms.vercel.app/"], ["CS Lab", "https://cs-lab.in/"], ["Sedgewick & Wayne, Algorithms", "https://algs4.cs.princeton.edu/"]],
  chapters: [
    { name: "Foundations", lessons: [] },
    { name: "Arrays & Strings", lessons: [] },
    { name: "Linked Lists", lessons: [] },
    { name: "Stacks & Queues", lessons: [
      { file: "0001-parentheses-equilibrees", title: "Parenthèses équilibrées", pitch: "Vérifier que chaque parenthèse se ferme dans le bon ordre, avec une pile et une seule lecture.", preview: 2 },
    ] },
    { name: "Hashing", lessons: [] },
    { name: "Trees", lessons: [] },
    { name: "Heaps", lessons: [] },
    { name: "Graphs", lessons: [] },
    { name: "Sorting & Searching", lessons: [] },
    { name: "Greedy Algorithms", lessons: [] },
    { name: "Backtracking", lessons: [] },
    { name: "Dynamic Programming", lessons: [] },
    { name: "Bit Manipulation", lessons: [] },
    { name: "Hard Problems", lessons: [] },
  ],
})
