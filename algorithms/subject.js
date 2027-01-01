// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "algorithms", name: "Algorithmes",
  about: "Structures de données et algorithmes, un mécanisme à la fois.",
  sources: [["Algo Lab", "https://byte-sized-algorithms.vercel.app/"], ["CS Lab", "https://cs-lab.in/"], ["Sedgewick & Wayne, Algorithms", "https://algs4.cs.princeton.edu/"]],
  chapters: [
    { name: "Fondations", lessons: [
      { file: "0002-big-o-compter-les-pas", title: "Big-O : compter les pas", pitch: "Compter les comparaisons d'un algorithme et voir comment ce compte grandit quand l'entrée double.", preview: 7 },
    ] },
    { name: "Tableaux et chaînes", lessons: [
      { file: "0004-deux-pointeurs", title: "Deux pointeurs", pitch: "Trouver dans un tableau trié deux valeurs qui font une somme donnée, en une seule traversée.", preview: 3 },
    ] },
    { name: "Listes chaînées", lessons: [
      { file: "0005-inverser-une-liste-chainee", title: "Inverser une liste chaînée", pitch: "Retourner une liste sur place, flèche par flèche, avec trois pointeurs et sans perdre de nœud.", preview: 4 },
    ] },
    { name: "Piles et files", lessons: [
      { file: "0001-parentheses-equilibrees", title: "Parenthèses équilibrées", pitch: "Vérifier que chaque parenthèse se ferme dans le bon ordre, avec une pile et une seule lecture.", preview: 2 },
      { file: "0007-file-fifo", title: "La file, face à la pile", pitch: "Les mêmes arrivées sortent d'une pile à l'envers et d'une file dans l'ordre : savoir laquelle choisir.", preview: 3 },
    ] },
    { name: "Hachage", lessons: [
      { file: "0006-table-de-hachage", title: "Table de hachage", pitch: "Ranger et retrouver une clé en un calcul, et régler les collisions par chaînage.", preview: 5 },
    ] },
    { name: "Arbres", lessons: [
      { file: "0008-arbre-binaire-de-recherche", title: "Arbre binaire de recherche", pitch: "Chercher et insérer une clé en descendant un seul chemin, une comparaison par niveau.", preview: 2 },
    ] },
    { name: "Tas", lessons: [] },
    { name: "Graphes", lessons: [
      { file: "0009-parcours-en-largeur", title: "Parcours en largeur (BFS)", pitch: "Explorer un graphe niveau par niveau avec une file, et en tirer les plus courts chemins.", preview: 3 },
    ] },
    { name: "Tri et recherche", lessons: [
      { file: "0003-recherche-dichotomique", title: "Recherche dichotomique", pitch: "Retrouver une valeur dans un tableau trié en jetant la moitié des cases à chaque comparaison.", preview: 2 },
    ] },
    { name: "Algorithmes gloutons", lessons: [] },
    { name: "Backtracking", lessons: [] },
    { name: "Programmation dynamique", lessons: [] },
    { name: "Manipulation de bits", lessons: [] },
    { name: "Problèmes difficiles", lessons: [] },
  ],
})
