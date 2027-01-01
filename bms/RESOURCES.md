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
- [BACnet (ASHRAE 135)](https://bacnet.org/), [KNX Association](https://www.knx.org/)
  Named in `subject.js`. The KNX site is not used in a lesson yet.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- No source written for building controllers (DDC) specifically: lesson 0004 leans on an industrial PLC text. A public DDC reference would replace the inference.
- The ASHRAE 135 standard itself is not free and was not read; lesson 0008 rests on the bacnet.org tutorial.
- Sites opened and set aside, not to be cited: the old `modbus.org/docs/…` paths, ddc-online.org, belimo.com, bapihvac.com, tuvsud.com, ctms.engin.umich.edu.
- Nothing yet for the chapters still empty: Protocols: KNX, Panels & Power, Supervision, Commissioning, Energy & Standards, Cybersecurity.
