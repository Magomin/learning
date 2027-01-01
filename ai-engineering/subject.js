// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "ai-engineering", name: "AI Engineering",
  about: "Construire l'IA depuis zéro, des maths aux agents, en suivant le dépôt AI Engineering from Scratch.",
  sources: [["AI Engineering from Scratch (rohitg00)", "https://github.com/rohitg00/ai-engineering-from-scratch"]],
  chapters: [
    { name: "Setup & Tooling", lessons: [] },
    { name: "Math Foundations", lessons: [
      { file: "0001-vecteurs-et-produit-scalaire", title: "Vecteurs et produit scalaire", pitch: "Multiplier deux listes de nombres position par position, additionner, et lire dans le résultat si elles se ressemblent.", preview: 4 },
      { file: "0002-derivee-et-chain-rule", title: "Dérivée et chain rule sur un petit graphe", pitch: "Un gradient qui remonte un graphe de trois opérations, multiplié à chaque nœud par la dérivée locale.", preview: 6 },
      { file: "0003-descente-de-gradient", title: "Descente de gradient", pitch: "Descendre une courbe de loss pas à pas, et voir ce que fait un learning rate trop grand ou trop petit.", preview: 3 },
    ] },
    { name: "ML Fundamentals", lessons: [
      { file: "0004-regression-lineaire", title: "Régression linéaire", pitch: "Ajuster une droite à quatre points en réduisant l'erreur, un pas de gradient après l'autre.", preview: 3 },
    ] },
    { name: "Deep Learning Core", lessons: [
      { file: "0005-un-neurone", title: "Un neurone : poids, biais, activation", pitch: "Ce que calcule un neurone, et ce que changent ses poids et son biais.", preview: 3 },
      { file: "0006-backpropagation", title: "Backpropagation dans un réseau à deux couches", pitch: "L'erreur d'un réseau remonte de la sortie vers chaque poids, en un seul passage.", preview: 6 },
    ] },
    { name: "Computer Vision", lessons: [] },
    { name: "NLP: Foundations to Advanced", lessons: [] },
    { name: "Speech & Audio", lessons: [] },
    { name: "Transformers Deep Dive", lessons: [
      { file: "0007-attention", title: "Attention : un token regarde les autres", pitch: "Un token compare sa question aux autres tokens et leur emprunte de l'information, à proportion.", preview: 5 },
    ] },
    { name: "Generative AI", lessons: [] },
    { name: "Reinforcement Learning", lessons: [] },
    { name: "LLMs from Scratch", lessons: [] },
    { name: "LLM Engineering", lessons: [] },
    { name: "Multimodal AI", lessons: [] },
    { name: "Tools & Protocols", lessons: [] },
    { name: "Agent Engineering", lessons: [
      { file: "0008-boucle-agent", title: "La boucle d'un agent", pitch: "Le modèle demande un outil, le programme l'exécute, le résultat revient dans la liste, et on recommence.", preview: 4 },
    ] },
    { name: "Autonomous Systems", lessons: [] },
    { name: "Multi-Agent & Swarms", lessons: [] },
    { name: "Infrastructure & Production", lessons: [] },
    { name: "Ethics, Safety & Alignment", lessons: [] },
    { name: "Capstone Projects", lessons: [] },
  ],
})
