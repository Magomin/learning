# Mission: System design

## Why
Matthieu : « le système design, j'ai besoin de beaucoup apprendre ça », et le 2027-01-01 il l'a mis en deuxième des « sujets importants que je dois apprendre pour ma fonction ». C'est tout ce qu'il a dit de ce sujet.

Inférence, à confirmer avec lui : ce qui change dans son travail, c'est de pouvoir dessiner l'architecture d'un service avant de l'écrire, dire où il cassera quand la charge monte, et juger une architecture qu'un agent lui propose.

## Success looks like
Inférences, à confirmer avec lui :
- Devant un schéma, nommer ce qui tombe en premier et le remède (cache, réplique, file, limite de débit).
- Pour chaque brique (load balancer, cache, index, réplication, sharding, queue), dire ce qu'elle coûte en échange de ce qu'elle apporte.
- Dessiner de tête un service simple qui tient une panne de serveur.

## Constraints
- Il apprend mieux avec une scène pas à pas qu'avec de la prose. Une leçon = un mécanisme, 5 à 10 étapes.
- Les leçons se lisent sur son téléphone : https://magomin.github.io/learning/.
- En français, tutoiement, termes techniques gardés en anglais.
- Les chiffres d'une scène viennent de la source citée, ou la leçon dit que l'exemple est inventé.
- Cinq autres sujets avancent en parallèle (AI Engineering, Algorithms, Operating systems, Networking, BMS).

## Out of scope
Inférences, à confirmer avec lui :
- La préparation d'entretiens (« design Twitter en 45 minutes »).
- Les algorithmes de consensus (Paxos, Raft) dans le détail.
- Un fournisseur cloud en particulier : les leçons citent leurs docs comme sources, sans enseigner leurs produits.
