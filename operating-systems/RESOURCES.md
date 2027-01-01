# Operating systems Resources

## Knowledge

- [Book: _Operating Systems: Three Easy Pieces_ (OSTEP), by Remzi and Andrea Arpaci-Dusseau](https://pages.cs.wisc.edu/~remzi/OSTEP/)
  The primary source of every lesson so far: a free book, one PDF per chapter. Use for: the definition of a mechanism, its worked example, its figures. Chapters cited by the lessons:
  - [2, Introduction to Operating Systems](https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf): programs that seem to run together on one CPU, the address 0x200000 printed by two copies of a program. Lesson 0002. Programs A, B and C of that lesson are an invented example.
  - [4, The Abstraction: The Process](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-intro.pdf): the process, its three states, the PCB. Lesson 0003.
  - [6, Mechanism: Limited Direct Execution](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf): user mode, kernel mode, trap (section 6.2, lesson 0002); the context switch and its cost, section 6.3 and figure 6.3 (lesson 0003). The scene of lesson 0003 shows the two saves of the registers as one move.
  - [7, Scheduling: Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf): FIFO and SJF, sections 7.3 and 7.4 (lesson 0001); round robin, sections 7.6 and 7.7 (lesson 0004). The round robin of the 100 s, 10 s and 10 s jobs with a 10 s slice is computed for lesson 0004, not taken from the book.
  - [13, The Abstraction: Address Spaces](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-intro.pdf): the address space. Lesson 0007.
  - [18, Paging: Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf): section 18.1, the 64-byte address space, the page table, address 21 translated to 117. Lesson 0007. The second process of its last step is not in the book's example.
  - [21, Beyond Physical Memory: Mechanisms](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf): sections 21.2 to 21.4, present bit, page fault, full memory. Lesson 0008.
  - [22, Beyond Physical Memory: Policies](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf): sections 22.1, 22.3 and 22.5, FIFO and LRU on the access sequence 0 1 2 0 1 3 0 3 1 2 1, the cost of a miss. Lesson 0008.
  - [26, Concurrency: An Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf): sections 26.3 and 26.4, the trace of figure 26.7. Lesson 0005.
  - [28, Locks](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf): sections 28.1 and 28.2, a lock free or held, its owner. Lesson 0006. The lock put around the counter of lesson 0005 is a trace of our own.
  - [32, Common Concurrency Problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf): section 32.3, deadlock, figure 32.6, one lock order as the cure. Lesson 0006.
  - [40, File System Implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf): sections 40.3, 40.4, 40.6 and 40.7, figure 40.3, opening /foo/bar. Lesson 0009. The inode number 61 given to bar is invented: the book does not give one.
- [Course: OS Visualized](https://os-visualized.vercel.app/)
  Free visual course, one animated lesson per mechanism, in English. Linked from each lesson as the same idea in animation (address `#/<lesson>/1`); its text and pictures are never copied. Lessons linked: what-is-an-os, system-calls, context-switching, fcfs-sjf-srtf, round-robin-priority, race-conditions, locks, deadlock-conditions, address-spaces, paging, demand-paging, page-replacement, thrashing, files-directories, file-system-layout.
- [Course: CS Lab](https://cs-lab.in/)
  Another free visual course, named in `subject.js`. Not used in a lesson yet.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- Nothing yet for the chapters still empty: I/O & Storage, Protection & Security, Virtualization, Putting It All Together.
- One source only for the facts (OSTEP): no second primary source was read to cross-check a figure.
