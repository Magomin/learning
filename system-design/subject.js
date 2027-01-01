// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "system-design", name: "System design",
  about: "Comment les gros systèmes tiennent la charge et restent debout.",
  sources: [["Designed to Scale", "https://designed-to-scale.vercel.app/"], ["Learn System Design", "https://learnsystem.design/"], ["CS Lab", "https://cs-lab.in/"]],
  chapters: [
    { name: "Fondations", lessons: [
      { file: "0009-cap", title: "CAP : quand le réseau se coupe", pitch: "Deux copies ne se parlent plus : celle qu'on interroge doit répondre une valeur peut-être périmée, ou refuser.", preview: 3 },
    ] },
    { name: "Monter en charge", lessons: [
      { file: "0001-load-balancing", title: "Load balancing", pitch: "Un serveur sature. En ajouter deux ne change rien tant que personne ne répartit les requêtes.", preview: 2 },
      { file: "0002-caching", title: "Caching", pitch: "La base relit sans cesse la même donnée : un cache répond à sa place, au risque de servir une valeur périmée.", preview: 4 },
    ] },
    { name: "Données et stockage", lessons: [
      { file: "0003-indexes", title: "Indexes", pitch: "Sans index, la base lit toute la table pour trouver une ligne ; avec, elle descend un arbre trié.", preview: 4 },
      { file: "0004-replication", title: "Replication", pitch: "Un leader écrit, des followers copient : des lectures en plus, et une copie qui peut être en retard.", preview: 3 },
      { file: "0005-sharding", title: "Sharding", pitch: "Une table trop grosse se coupe entre plusieurs machines, et une mauvaise clé renvoie tout sur une seule.", preview: 3 },
      { file: "0006-consistent-hashing", title: "Consistent hashing", pitch: "Avec hash % N, ajouter une machine déplace presque toutes les clés ; sur un anneau, seulement celles du voisin.", preview: 4 },
    ] },
    { name: "Communication", lessons: [
      { file: "0007-message-queues", title: "Message queues", pitch: "Un service rapide en appelle un lent : une queue entre les deux étale la pointe, sans ajouter de capacité.", preview: 2 },
    ] },
    { name: "Fiabilité", lessons: [
      { file: "0008-rate-limiting", title: "Rate limiting", pitch: "Un client envoie 50 requêtes par seconde : un seau de jetons laisse passer sa rafale, puis le tient à un débit.", preview: 4 },
    ] },
    { name: "Architecture", lessons: [] },
    { name: "Sécurité", lessons: [] },
    { name: "Mise en production", lessons: [] },
    { name: "Systèmes complets", lessons: [] },
  ],
})
