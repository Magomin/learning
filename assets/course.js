// Every subject, its chapters and its lessons. The sidebar and the home page are drawn from this list:
// a lesson that is not here cannot be reached. A lesson's file sits in <subject id>/lessons/, with its scene in <file>.js.
window.COURSE = [
  {
    id: 'system-design', name: 'System design',
    sources: [['Designed to Scale', 'https://designed-to-scale.vercel.app/'], ['Learn System Design', 'https://learnsystem.design/'], ['CS Lab', 'https://cs-lab.in/']],
    chapters: [
      { name: 'Foundations', lessons: [] },
      { name: 'Scaling', lessons: [
        { file: '0001-load-balancing', title: 'Load balancing', pitch: 'Un serveur sature. En ajouter deux ne change rien tant que personne ne répartit les requêtes.', preview: 2 },
      ] },
      { name: 'Data & Storage', lessons: [] },
      { name: 'Communication', lessons: [] },
      { name: 'Reliability', lessons: [] },
      { name: 'Architecture', lessons: [] },
      { name: 'Security', lessons: [] },
      { name: 'Shipping', lessons: [] },
      { name: 'Whole Systems', lessons: [] },
    ],
  },
  {
    id: 'operating-systems', name: 'Operating systems',
    sources: [['OS Visualized', 'https://os-visualized.vercel.app/'], ['CS Lab', 'https://cs-lab.in/']],
    chapters: [
      { name: 'Foundations', lessons: [] },
      { name: 'Processes & Threads', lessons: [] },
      { name: 'CPU Scheduling', lessons: [
        { file: '0001-fifo-et-sjf', title: 'FIFO et SJF', pitch: 'Trois jobs, un seul CPU. L\'ordre dans lequel ils passent fait plus que doubler l\'attente moyenne.', preview: 1 },
      ] },
      { name: 'Concurrency', lessons: [] },
      { name: 'Memory', lessons: [] },
      { name: 'I/O & Storage', lessons: [] },
      { name: 'File Systems', lessons: [] },
      { name: 'Protection & Security', lessons: [] },
      { name: 'Virtualization', lessons: [] },
      { name: 'Putting It All Together', lessons: [] },
    ],
  },
  {
    id: 'algorithms', name: 'Algorithmes',
    sources: [['Algo Lab', 'https://byte-sized-algorithms.vercel.app/'], ['CS Lab', 'https://cs-lab.in/']],
    chapters: [
      { name: 'Foundations', lessons: [] },
      { name: 'Arrays & Strings', lessons: [] },
      { name: 'Linked Lists', lessons: [] },
      { name: 'Stacks & Queues', lessons: [
        { file: '0001-parentheses-equilibrees', title: 'Parenthèses équilibrées', pitch: 'Vérifier que chaque parenthèse se ferme dans le bon ordre, avec une pile et une seule lecture.', preview: 2 },
      ] },
      { name: 'Hashing', lessons: [] },
      { name: 'Trees', lessons: [] },
      { name: 'Heaps', lessons: [] },
      { name: 'Graphs', lessons: [] },
      { name: 'Sorting & Searching', lessons: [] },
      { name: 'Greedy Algorithms', lessons: [] },
      { name: 'Backtracking', lessons: [] },
      { name: 'Dynamic Programming', lessons: [] },
      { name: 'Bit Manipulation', lessons: [] },
      { name: 'Hard Problems', lessons: [] },
    ],
  },
]
