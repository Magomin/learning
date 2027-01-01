# BMS Resources

## Knowledge

- [Paper: Li et al., _A critical review of cyber-physical security for building automation systems_ (arXiv 2210.11726)](https://arxiv.org/abs/2210.11726)
  Section 2 describes the three levels of a building automation system (management, automation, field), what each holds and the protocols found there. Use for: the overall architecture. Lesson 0001.
- [Book: Kuphaldt, _Lessons In Industrial Instrumentation_ (CC BY)](https://www.ibiblio.org/kuphaldt/socratic/sinst/)
  The primary source for signals, controllers and control loops. It describes industrial instrumentation and PLCs, not building controllers: what a lesson carries over to a building controller is marked as an inference in that lesson. Chapters read and cited:
  - ch. 9: switches and the dry contact. Lesson 0003.
  - ch. 12: PLCs, analog I/O in 0-10 V and 4-20 mA, I/O updated before or after each program scan, a scan lasting milliseconds. Lessons 0003, 0004.
  - ch. 13: the 4-20 mA signal, its live zero and broken-wire detection. Lesson 0003.
  - ch. 29.1, 29.3 to 29.6: the feedback loop, on/off cycling, the offset of proportional-only control, integral action removing it. Lessons 0002, 0005.
- [Data sheet: Siemens SB..P electromotive valve actuators](https://sid.siemens.com/api/khub/documents/viw4JZgTLduN9dT54fyXPg/content)
  A real 0-10 V actuator: positioning signal from closed to open over 0 to 100 % of the stroke. Use for: what an analog order means for an actuator. Lesson 0002. The straight line between order and opening shown in lessons 0002 and 0003 is our own simplification, not a figure from the sheet.
- [Specification: Duke University, _Sequences of Operations, HVAC_ (23 09 93)](https://facilities.duke.edu/sites/default/files/23%2009%2093%20Sequences%20of%20Operations%20HVAC.pdf)
  What the controller of an air handling unit must do: supply fan speed on duct static pressure, supply air temperature, low temperature limit (freeze protection) with an alarm, return and outside air dampers. Use for: what a BMS commands and reads on an air handling unit. Lesson 0006, which simplifies to an all-outdoor-air unit.
- [Data sheet: Siemens QBM81 differential pressure switch](https://sid.siemens.com/api/khub/documents/lRB1g8tCdagZpO84K5KfDg/content)
  A switch that monitors a filter by the pressure difference across it. Use for: the "filter dirty" digital input. Lesson 0006.
- [Specifications: Modbus Organization](https://www.modbus.org/modbus-specifications)
  The application protocol and the serial line specifications: addresses 1 to 247, 0 for broadcast, slaves that never speak unasked, function codes (01, 03, 06), registers numbered from 0, 16-bit big-endian values, CRC, response time-out, vendor-specific register mapping. Lesson 0007.
- [Tutorial: _The Language of BACnet_ (bacnet.org)](https://bacnet.org/wp-content/uploads/sites/4/2022/06/The-Language-of-BACnet-1.pdf)
  Objects and properties, the unique Device instance, Who-Is and I-Am, ReadProperty as the mandatory service. Lesson 0008.
- [Siemens, _Sensor Installation Handbook_](https://sid.siemens.com/api/khub/documents/oj_R1bsR2zyr9cmuLERhsA/content)
  Where to put a temperature sensor: immersion, duct, averaging, room, outdoor. Lesson 0009 (with Kuphaldt ch. 21.3 and 21.6 for RTDs, thermistors and thermowells).
- [Data sheet: Siemens VVF42 / VXF42 valves](https://sid.siemens.com/api/khub/documents/r48145jEegOn8yzMsUy0Ow/content)
  Ports A, B and AB, mixing and diverting, the kvs value. Lesson 0010 (with Kuphaldt ch. 27.12 for the flow coefficient).
- [Siemens SAX / SAL actuators, basic documentation](https://sid.siemens.com/api/khub/documents/f2BFeXk1IUBOqPpbLH1QJw/content)
  3-position and modulating control, stroke time, position feedback, calibration. Lesson 0011 (with Kuphaldt ch. 27.6.4). Lesson 0012 rests on Kuphaldt ch. 28 alone (AC motor drives).
- [Énergie+ (energieplus-lesite.be)](https://energieplus-lesite.be/)
  Free French-language reference on building energy, by a Belgian university team. Use for: heating curves, hydraulic circuits, air recycling, heat recovery, deadband between heating and cooling. Lessons 0013, 0014, 0015, 0016 (0014 and 0016 also use the Duke sequences above).
- [Modbus Application Protocol specification (PDF)](https://www.modbus.org/file/secure/modbusprotocolspecification.pdf)
  The four tables and the function codes that read and write them, exception responses. Lesson 0017.
- Priority array: [a controller maker's public BACnet documentation](https://infosys.beckhoff.com/content/1033/tf8020_bacnetrev14/12319323787.html) and the [OPC 30030 summary](https://reference.opcfoundation.org/specs/OPC-30030/3.2.1). Lesson 0018. Nothing on bacnet.org covers it.
- MS/TP: [the same maker's MS/TP page](https://infosys.beckhoff.com/content/1033/el6861/4104700811.html) and [a router maker's note](https://www.ccontrols.com/pdf/CC_Essentials76_09.pdf). Lesson 0019. The two disagree on slave addresses (0 to 254, or above 127 only); the lesson says masters 0 to 127, slaves may go above, 255 is broadcast.
- [Kuphaldt, _Lessons In Electric Circuits_, vol. IV, ch. 5 and 6](https://www.ibiblio.org/kuphaldt/electricCircuits/Digital/DIGI_5.html)
  Relays, contactors, overload protection, motor control circuits. Lesson 0020; its voltages (24 / 230 / 400 V) are a European example, the book uses 12 / 120 / 480 V.
- [BACnet (ASHRAE 135)](https://bacnet.org/), [KNX Association](https://www.knx.org/)
  Named in `subject.js`. The KNX site is not used in a lesson yet.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- No source written for building controllers (DDC) specifically: lesson 0004 leans on an industrial PLC text. A public DDC reference would replace the inference.
- The ASHRAE 135 standard itself is not free and was not read; lesson 0008 rests on the bacnet.org tutorial.
- Sites opened and set aside, not to be cited: the old `modbus.org/docs/…` paths, ddc-online.org, belimo.com, bapihvac.com, tuvsud.com, ctms.engin.umich.edu.
- The programme (`planned` in `subject.js`) was drawn up from general knowledge of the trade, not from a curriculum: Matthieu corrects it.
- No lesson yet in: Protocols: KNX, Other Buses & Integration, Supervision, Commissioning, Energy & Standards, Cybersecurity.
- Claims resting on trade knowledge rather than a source read are flagged in each page's `.cite` lines; not flagged: 0014 « jamais les deux vannes ensemble » as a named sequence, 0015 the pump's DO and DI, 0019 a slave declared by hand at its master, 0020 « relais thermique » for the book's overload heaters.
