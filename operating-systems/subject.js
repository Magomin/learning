// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "operating-systems", name: "Operating systems",
  about: "Ce que fait le système entre ton programme et la machine.",
  sources: [["OS Visualized", "https://os-visualized.vercel.app/"], ["OSTEP", "https://pages.cs.wisc.edu/~remzi/OSTEP/"], ["CS Lab", "https://cs-lab.in/"]],
  chapters: [
    { name: "Fondations", lessons: [
      { file: "0002-role-du-systeme", title: "Ce que fait un système d'exploitation", pitch: "Un CPU, une mémoire, plusieurs programmes : l'OS se place entre eux et le matériel, et le system call est la seule porte.", preview: 5 },
    ] },
    { name: "Process et threads", lessons: [
      { file: "0003-context-switch", title: "Le process et le context switch", pitch: "Pour passer le CPU d'un process à l'autre, l'OS sauve les registres du premier et restaure ceux du second.", preview: 3 },
    ] },
    { name: "Ordonnancement du CPU", lessons: [
      { file: "0001-fifo-et-sjf", title: "FIFO et SJF", pitch: "Trois jobs, un seul CPU. L'ordre dans lequel ils passent fait plus que doubler l'attente moyenne.", preview: 1 },
      { file: "0004-round-robin", title: "Round robin", pitch: "Une tranche de temps pour chacun : tout le monde commence vite, mais personne ne finit tôt.", preview: 2 },
    ] },
    { name: "Concurrence", lessons: [
      { file: "0005-race-condition", title: "Race condition", pitch: "Deux threads ajoutent chacun 1 au même compteur, et il n'avance que de 1.", preview: 6 },
      { file: "0006-lock-et-deadlock", title: "Le lock, puis le deadlock", pitch: "Un lock laisse passer un seul thread à la fois ; deux locks pris dans deux ordres peuvent tout figer.", preview: 7 },
    ] },
    { name: "Mémoire", lessons: [
      { file: "0007-memoire-virtuelle", title: "Mémoire virtuelle : pages et page table", pitch: "Chaque programme croit avoir sa mémoire à partir de l'adresse 0 ; la page table dit où elle est vraiment.", preview: 5 },
      { file: "0008-page-fault", title: "Page fault et remplacement de pages", pitch: "Quand la mémoire est pleine, il faut sortir une page pour en charger une autre : le choix fait la vitesse.", preview: 2 },
    ] },
    { name: "Entrées/sorties et stockage", lessons: [] },
    { name: "Systèmes de fichiers", lessons: [
      { file: "0009-du-chemin-aux-blocs", title: "Du chemin aux blocs", pitch: "Ouvrir /foo/bar, c'est cinq lectures sur le disque avant le premier octet du fichier.", preview: 5 },
    ] },
    { name: "Protection et sécurité", lessons: [] },
    { name: "Virtualisation", lessons: [] },
    { name: "Tout assembler", lessons: [] },
  ],
})
