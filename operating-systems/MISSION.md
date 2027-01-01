# Mission: Operating systems

## Why
Matthieu veut apprendre « les operating systems, comment ils marchent ». Le 2027-01-01 : « Operating Systems : j'ai besoin de cette culture aussi », parmi « les sujets importants que je dois apprendre pour ma fonction ». C'est tout ce qu'il a dit de ce sujet.

Inférence, à confirmer avec lui : ce qui change dans son travail, c'est de pouvoir expliquer ce que fait la machine sous son programme (pourquoi il attend, pourquoi il ralentit quand la mémoire manque, pourquoi deux threads se marchent dessus) au lieu de le subir. Il a dit « culture » : il n'a pas dit vouloir écrire un noyau ni administrer des serveurs.

## Success looks like
Inférences, à confirmer avec lui :
- Dérouler à la main, sur un petit exemple, chacun des mécanismes de base (scheduling, context switch, race condition et lock, traduction d'une adresse virtuelle, page fault, ouverture d'un fichier) et prédire l'étape suivante.
- Dire ce que l'OS fait entre un programme et le matériel, et pourquoi le system call est la seule porte.
- Devant un symptôme (programme lent, bloqué, résultat faux une fois sur dix), nommer le mécanisme en cause.

## Constraints
- Il apprend mieux avec une scène pas à pas qu'avec de la prose (2027-01-01). Une leçon = un mécanisme, 5 à 10 étapes.
- Les leçons se lisent sur son téléphone : https://magomin.github.io/learning/.
- En français, tutoiement, termes techniques gardés en anglais.
- Cinq autres sujets avancent en parallèle (AI Engineering, System design, Algorithms, Networking, BMS) : des leçons courtes.

## Out of scope
Inférences, à confirmer avec lui :
- Écrire du code noyau, un driver ou un scheduler.
- Le détail d'un système précis (réglages de Linux ou de Windows, administration).
- Les chapitres avancés du programme (Protection & Security, Virtualization) tant que les bases ci-dessus ne sont pas acquises.
