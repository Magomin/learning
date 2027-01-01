// This subject: its chapters and its lessons, in reading order. The sidebar, the home and this subject's page are drawn from it:
// a lesson that is not listed here cannot be reached. A lesson is lessons/<file>.html, with its scene in lessons/<file>.js.
// preview: the step (counted from 0) its picture freezes on.
COURSE.push({
  id: "networking", name: "Networking",
  about: "Comment un message traverse un réseau, du câble à l'application, jusqu'aux réseaux d'un bâtiment.",
  sources: [["CS Lab, Computer Networks", "https://cs-lab.in/"], ["Computer Networks: A Systems Approach", "https://book.systemsapproach.org/"]],
  chapters: [
    { name: "Foundations", lessons: [
      { file: "0001-encapsulation", title: "Encapsulation", pitch: "Un message de 12 octets gagne un en-tête à chaque couche en descendant, et les perd dans l'ordre inverse à l'arrivée.", preview: 3 },
    ] },
    { name: "Ethernet & Switching", lessons: [
      { file: "0002-switch-et-table-mac", title: "Le switch et sa table MAC", pitch: "Le switch apprend qui est derrière quel port en lisant la source des trames, et cesse alors de tout diffuser.", preview: 2 },
      { file: "0003-arp", title: "ARP : d'une adresse IP à une adresse MAC", pitch: "Avant la première trame, une question posée à tout le réseau : qui a cette adresse IP ?", preview: 1 },
    ] },
    { name: "IP Addressing & Subnetting", lessons: [
      { file: "0004-adresse-et-masque", title: "Adresse, masque, et « même réseau ou pas ? »", pitch: "Le masque découpe les adresses en blocs : deux machines du même bloc se parlent directement, les autres passent par la passerelle.", preview: 4 },
    ] },
    { name: "Routing", lessons: [
      { file: "0005-routage-saut-par-saut", title: "Le routage, saut par saut", pitch: "Un paquet sort de son réseau par la passerelle, et chaque routeur ne décide que du prochain saut.", preview: 3 },
    ] },
    { name: "TCP & UDP", lessons: [
      { file: "0006-tcp-et-udp", title: "TCP et UDP", pitch: "Trois segments pour ouvrir une connexion, un minuteur pour rattraper un segment perdu, et ce qu'UDP ne fait pas.", preview: 2 },
    ] },
    { name: "DNS & DHCP", lessons: [
      { file: "0007-dhcp", title: "DHCP : obtenir une adresse quand on ne sait rien", pitch: "Un automate neuf n'a aucune adresse : quatre messages, Discover, Offer, Request, Ack, lui en prêtent une.", preview: 1 },
    ] },
    { name: "HTTP & TLS", lessons: [] },
    { name: "VLANs & Segmentation", lessons: [] },
    { name: "Firewalls & NAT", lessons: [] },
    { name: "Serial Buses: RS-485", lessons: [
      { file: "0008-rs485-maitre-esclaves", title: "RS-485 : une paire de fils, un seul qui parle", pitch: "Tous les appareils partagent deux fils : le maître interroge chaque esclave à son tour, comme le fait Modbus RTU.", preview: 4 },
    ] },
    { name: "Building Networks: BACnet/IP & Modbus TCP", lessons: [] },
    { name: "Troubleshooting", lessons: [] },
  ],
})
