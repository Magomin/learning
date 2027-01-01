# Networking Resources

## Knowledge

- [Book: _Computer Networks: A Systems Approach_ (Peterson & Davie)](https://book.systemsapproach.org/)
  Free, maintained textbook. Use for: the explanation behind a mechanism, in plain words. Sections cited: [1.3 architecture](https://book.systemsapproach.org/foundation/architecture.html) (lesson 0001), [2.6 Ethernet](https://book.systemsapproach.org/direct/ethernet.html) (0001), [3.2 switched Ethernet](https://book.systemsapproach.org/internetworking/ethernet.html) (0002), [3.3 IP: forwarding, subnetting, ARP, DHCP](https://book.systemsapproach.org/internetworking/basic-ip.html) (0003, 0004, 0005, 0007), [5.1 UDP](https://book.systemsapproach.org/e2e/udp.html) and [5.2 TCP](https://book.systemsapproach.org/e2e/tcp.html) (0006).
- RFCs, at [rfc-editor.org](https://www.rfc-editor.org/): the primary source for what a protocol does, field by field. Use for: any figure (header size, address range, timer).
  - [RFC 791](https://www.rfc-editor.org/rfc/rfc791.html) IP, [RFC 792](https://www.rfc-editor.org/rfc/rfc792.html) ICMP, [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html) host requirements. Lessons 0001, 0004, 0005.
  - [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html) ARP. Lesson 0003.
  - [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632.html) CIDR, [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html) private addresses. Lesson 0004.
  - [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html) TCP, [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html) UDP. Lessons 0001, 0006.
  - [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131.html) DHCP, [RFC 3927](https://www.rfc-editor.org/rfc/rfc3927.html) link-local 169.254 addresses. Lesson 0007.
  - [RFC 7042](https://www.rfc-editor.org/rfc/rfc7042.html): the MAC range reserved for documentation, used in every example. Lessons 0002, 0003.
- [Registry: IANA service names and port numbers](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)
  Use for: confirming a port (502 Modbus, 47808 BACnet). Lesson 0006.
- [Specifications: Modbus](https://www.modbus.org/modbus-specifications)
  _Modbus over Serial Line_ and the _Application Protocol_: master and slaves on RS-485, addresses 1 to 247, 0 for broadcast, 32 devices per segment, termination at both ends. Lesson 0008. The specification allows two terminations (150 Ω, or 120 Ω with a capacitor): the lesson gives no value.
- [Course: CS Lab, Computer Networks](https://cs-lab.in/)
  Free visual course, named in `subject.js`. Not used in a lesson yet.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- Nothing yet for: HTTP & TLS, VLANs & Segmentation, Firewalls & NAT, Building Networks (BACnet/IP, Modbus TCP), Troubleshooting. DNS has no lesson either (the chapter holds DHCP only).
- No public primary source for RS-485 itself (TIA-485 is a paid standard): lesson 0008 rests on the Modbus serial specification.
