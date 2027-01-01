# Algorithmes / DSA Resources

## Knowledge

- [Book site: _Algorithms_, 4th edition, by Sedgewick & Wayne](https://algs4.cs.princeton.edu/)
  The primary source of every lesson so far: each section has its text, its Java code and its exercises. Use for: the definition of a structure, the reference code, the cost of an operation. Sections read and cited:
  - [1.1 Programming Model](https://algs4.cs.princeton.edu/11model/): binary search (`BinarySearch.java`). Lesson 0003.
  - [1.3 Bags, Queues, and Stacks](https://algs4.cs.princeton.edu/13stacks/): stacks, FIFO queues, linked lists. Lessons 0001, 0005, 0007. The page does not cover reversing a linked list: the trace of lesson 0005 is our own.
  - [1.4 Analysis of Algorithms](https://algs4.cs.princeton.edu/14analysis/): cost model, orders of growth, the doubling experiment, the 2-sum problem. Lessons 0002, 0004. The page solves 2-sum by sorting then binary search (N log N), not with two pointers.
  - [3.2 Binary Search Trees](https://algs4.cs.princeton.edu/32bst/): search, insert, cost by the tree's shape. Lesson 0008.
  - [3.4 Hash Tables](https://algs4.cs.princeton.edu/34hash/): hash functions, modular hashing, separate chaining. Lesson 0006.
  - [4.1 Undirected Graphs](https://algs4.cs.princeton.edu/41graph/): breadth-first search (`BreadthFirstPaths.java`). Lesson 0009.
- [Python docs: `collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque)
  States the O(1) cost of appends and pops at both ends, and the O(n) cost of `list.pop(0)`. Use for: how to write a queue in Python. Lesson 0007.
- [Course: Algo Lab](https://byte-sized-algorithms.vercel.app/)
  Free visual course, one animated lesson per mechanism, in English. Linked from each lesson as the same idea in animation (address `#/<lesson>/1`); its text and pictures are never copied. Lessons linked: big-o, binary-search, two-pointers, reversing-a-list, hash-tables, collision-handling, queues, binary-search-trees, breadth-first-search, balanced-brackets.
- [Course: CS Lab](https://cs-lab.in/)
  Another free visual course, named in `subject.js`. Not used in a lesson yet.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- No verified online primary source for reversing a linked list or for the two-pointer pair sum: both are standard exercises (CLRS, Sedgewick's printed book), but the printed books were not checked.
- Nothing yet for the chapters still empty: Heaps, Greedy Algorithms, Backtracking, Dynamic Programming, Bit Manipulation, Hard Problems.
