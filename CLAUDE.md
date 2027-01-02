# learning

Matthieu's lessons, every subject in one site, published at https://magomin.github.io/learning/ so he opens them on his phone. The repo is public: nothing from Cad&Lan, no client's name, no private note goes in here (those stay in `cadlan-hub`).

## Layout

- `index.html`: the home. One card per subject, and the next lesson to take.
- `assets/course.js`: the list of subjects, in the order Matthieu ranked them (2027-01-01: AI Engineering, System design, Algorithms, Operating systems, Networking, BMS). It loads each `<subject>/subject.js`.
- `assets/app.js`, `assets/app.css`: the shell (sidebar, phone menu), the quizzes, which lessons are finished (kept in the browser), the home and the subject pages. A lesson is finished on its three right answers; the level (one every 5 lessons) and the medals are computed from the finished lessons, never stored; `index.html#p=…` carries the progress to another device. A finished lesson's questions come back 1, 3 then 7 days later (« À réviser aujourd'hui » on the home); three reviews without a slip and it is mastered. A review hides the scene and « À retenir » until the three answers are in, and asks him first to write what he recalls.
- `assets/scene.js`, `assets/scene.css`: the stepped isometric scenes.
- `assets/3d/scene3d.js`: the same scene in 3D, on every lesson page (Matthieu, 2027-01-01: « que chaque leçon ait ça »). It reads the scene's data, so a lesson asks for nothing; the flat drawing stays for the home, for a browser without WebGL 2 and behind the « À plat » button. `assets/3d/three.js` is three.js 0.187.0 bundled and minified into one module.
- `<subject>/lessons/NNNN-name.3d.js`: a lesson's own machine, seen from inside and moved by sliders, shown on the steps that carry `machine`. `bms/lessons/0010-vannes-2-et-3-voies.js` and its `.3d.js` are the worked example, with a step where he must reach a given result. `assets/3d/MACHINES.md` says what a good one is: it is the brief of every agent that makes one.
- `<subject>/`: one `/teach` workspace per subject, with its `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `learning-records/` and `reference/`, and:
  - `subject.js`: its chapters and its lessons. The sidebar, the home and the subject's page are drawn from it: a lesson missing from it cannot be reached.
  - `index.html`: the subject's page, its whole programme. The same file in every subject but for its name and `data-subject`.
  - `lessons/NNNN-name.html` with its scene's data in `lessons/NNNN-name.js` (it sets `window.SCENE`; the home reuses it as the subject's picture).
- `tools/look3d.mjs`: the 3D of a lesson, one picture per step in `.context/3d/`, and the page's errors.
- `tools/sheet.sh`, `tools/sheet.html`: every step of one lesson in a single screenshot, to check it. `tools/models.html`: every model the scenes can draw.

New lessons go to AI Engineering and BMS first (Matthieu, 2027-01-01: « concentre tout sur AI Engineering et BMS »). AI Engineering follows the repo's lessons in order, one of ours per lesson of the repo. The BMS programme was drawn up here: it is the `planned` lists of `bms/subject.js`, his to correct. A chapter's `planned` (a title, or `[title, folder in the repo]`) shows on the subject's page as lessons to come; a planned lesson that gets written moves into `lessons`.

`bms/` holds general knowledge of building management systems (sensors, controllers, BACnet, Modbus, KNX), from public sources. What is Cad&Lan's own stays in `cadlan-hub`.

## Where this differs from the teach skill

- `/teach` is launched from a subject's folder, never from the root.
- A new lesson is a copy of an existing one (`algorithms/lessons/0001-parentheses-equilibrees.html` and `.js`): the same page structure, the shared assets linked as `../../assets/…`, no stylesheet or script of its own. A component a second lesson would reuse goes in the root `assets/`.
- A new lesson gets its line in its subject's `subject.js`, under its chapter, with a `pitch` (one sentence) and `preview` (the step its picture freezes on, counted from 0). A new subject is a new folder with its `subject.js` and `index.html`, and its id added to `assets/course.js`.
- A lesson is written for Matthieu's mission, in French, in his words; BMS is in Spanish of Spain, with the words of `bms/NOTES.md` (Matthieu, 2027-01-02). The free courses named as sources are read, cited and linked; their text and pictures are never copied.
- A lesson carries nine quizzes: the first three are asked at the first reading, and each review draws three of the nine. The six of the reserve ask something the first three do not, and at least two of them are cases to work out with new figures. `python tools/quiz.py --full` checks their form. A review asks a question alone, the scene hidden: each question carries the data it needs (the array, the rule, the figures) and never says « même tableau » or « dans la scène ».
- Each answer of a quiz has the same number of words, and the right answer is not always in the same place. A figure in a scene comes from the cited source, or the lesson says it is an invented example.
- A node that stands for a real object (a valve, a pump, a server, a controller) takes its model as `kind`, never a plain box (Matthieu, 2027-01-01). `tools/models.html` shows every model; a missing one is added to `MODELS` in `assets/scene.js`. An idea that has no body takes its own picture too, never a cube (Matthieu, 2027-01-01: « comment je vais apprendre avec des putains de cubes ? »): a function or a loss is a curve on a `chart`, a vector an arrow on a `chart`, a distribution its bars, a matrix a `matrix`, a word a `token`, a neuron a `neuron` with its weights on the links. `ai-engineering/lessons/0003-descente-de-gradient.js` is the worked example. A plain solid is the last resort, never the main picture of a step.
- A scene is read on a phone, 358 px wide (phone audit, 2027-01-01): at most four nodes across on screen, a long row folded in two, labels of one or two words, room above a node for its badge so it does not read as its neighbour's. A colour means one thing through the whole scene, and the drawing shows what the step's text names.
- A scene file that declares a `const` wraps its code in a `{ … }` block: the home loads several scene files in one page, and two top-level names that match stop the second one. `name:` appears only on a step's line (`tools/sheet.sh` counts the steps with it).
- A change to `scene.js`, `scene.css` or `assets/3d/` is copied back to `cadlan-hub/setup/claude/skills/teach/kit/`.
- The look is one decision, recorded at the top of `assets/app.css` (style `achromatic-ledger` of the `design-taste-frontend` skill): no colour in the chrome, colour only in the scenes. A page that needs another look goes through that skill, not around it.

## Checking and shipping

From the root, with `python -m http.server 8765` running: `bash tools/sheet.sh <subject>/<file>` writes two pictures in `.context/sheets/`, every step of the scene with its text, and the lesson at phone width. Read both before showing the lesson: overlapping labels, lines through a box and a node outside the frame show only there. `…/lessons/NNNN-name.html#4` opens the lesson on step 4. `node tools/look3d.mjs <subject>/<file>` does the same in 3D (the sheet is flat): read a few of its pictures too, one of them turned (`… all 1100 0.7`).

Lessons and their assets are committed and pushed straight to `main`, which publishes them (GitHub Pages, from the root of `main`). Done when the lesson opens at its `magomin.github.io/learning/…` address and is listed on the home.
