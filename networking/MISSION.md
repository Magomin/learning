# Mission: Networking

## Why
Matthieu, 2027-01-01 : « Networking : très important, parce que j'ai aussi toute la partie BMS à apprendre », parmi les « sujets importants que je dois apprendre pour ma fonction ». C'est tout ce qu'il a dit de ce sujet.

Inférence, à confirmer avec lui : ce qui change dans son travail, c'est de pouvoir suivre un message du câble à l'application sur le réseau d'un bâtiment, et dire où chercher quand un appareil ne répond pas.

## Success looks like
Inférences, à confirmer avec lui :
- Devant deux adresses et un masque, dire si les deux machines se parlent directement ou par la passerelle.
- Raconter, message par message, ce qui se passe quand on branche un appareil neuf (DHCP, ARP, première trame).
- Expliquer pourquoi un bus RS-485 n'a qu'un maître qui parle, et ce que ça change par rapport à Ethernet.
- Lire une capture ou un symptôme (adresse en 169.254, pas de réponse ARP) et nommer la couche en cause.

## Constraints
- Il apprend mieux avec une scène pas à pas qu'avec de la prose. Une leçon = un mécanisme, 5 à 10 étapes.
- Les leçons se lisent sur son téléphone : https://magomin.github.io/learning/.
- En français, tutoiement, termes techniques gardés en anglais.
- Le programme mène aux réseaux du bâtiment (RS-485, BACnet/IP, Modbus TCP) : les exemples prennent un automate, un PC, un switch.
- Dépôt public : aucun réseau réel, aucune adresse d'un site réel ; les adresses sont celles réservées à la documentation ou privées (RFC 1918).

## Out of scope
Inférences, à confirmer avec lui :
- Les protocoles de routage (OSPF, BGP) au-delà du principe du saut par saut.
- Le Wi-Fi et les réseaux d'opérateur.
- La certification (CCNA et autres).
