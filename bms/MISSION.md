# Mission: BMS (gestion technique du bâtiment)

## Why
Matthieu, 2027-01-01 : le BMS fait partie des « sujets importants que je dois apprendre pour ma fonction ». Il a ajouté que Networking est « très important, parce que j'ai aussi toute la partie BMS à apprendre », et que pour le BMS « il faut créer un espace dédié ». C'est tout ce qu'il a dit de ce sujet.

Inférence, à confirmer avec lui : ce qui change dans son travail, c'est de pouvoir suivre une installation de bout en bout (du capteur à l'écran de supervision), lire une liste de points ou une table de registres, et comprendre ce que disent les automaticiens et les intégrateurs. Il n'a pas dit s'il doit programmer des automates lui-même ni quels protocoles comptent le plus pour lui.

## Success looks like
Inférences, à confirmer avec lui :
- Placer n'importe quel appareil sur l'un des trois niveaux (terrain, automatisation, gestion) et dire ce qui circule entre eux.
- Classer un point en AI, AO, DI ou DO, et lire une mesure en 0-10 V ou en 4-20 mA.
- Expliquer une boucle de régulation sur une machine réelle (une centrale de traitement d'air) : ce qui est mesuré, ce qui est commandé, ce qui se passe quand la mesure s'écarte.
- Lire un échange Modbus et un échange BACnet, et dire où trouver le sens d'une valeur dans chacun.

## Constraints
- Il apprend mieux avec une scène pas à pas qu'avec de la prose (2027-01-01). Une leçon = un mécanisme, 5 à 10 étapes.
- Les leçons se lisent sur son téléphone : https://magomin.github.io/learning/.
- En español de España, de tú, con el vocabulario del oficio en español (Matthieu, 2027-01-02 : « il faut que j'aie le vocabulaire en espagnol »). Le glossaire est dans `NOTES.md` ; les noms propres aux protocoles (Who-Is, Present_Value, function code) restent en anglais.
- Le dépôt est public : uniquement du savoir général tiré de sources publiques. Rien de propre à une entreprise ou à un client.
- Cinq autres sujets avancent en parallèle (AI Engineering, System design, Algorithms, Operating systems, Networking) : des leçons courtes. Le sujet Networking porte les bases réseau dont BACnet/IP et Modbus TCP ont besoin.

## Out of scope
Inférences, à confirmer avec lui :
- La programmation d'un automate d'une marque donnée et ses outils.
- Le dimensionnement thermique et aéraulique (calcul de puissances, de débits).
- Le câblage d'armoire dans le détail et les normes électriques, tant que le chapitre « Panels & Power » n'est pas ouvert.
- Les chapitres avancés du programme (mise en service, énergie et normes, cybersécurité) tant que les bases ci-dessus ne sont pas acquises.
