# A lesson's own machine

Every lesson turns in 3D by itself (`scene3d.js`). A machine goes further: the thing the lesson explains, modelled for that lesson, seen from inside, moving as it really moves, with a slider that changes it. The bar is `bms/lessons/0010-vannes-2-et-3-voies.js` and its `.3d.js`: read both whole, and `scene3d.js`, before starting. Then look at how `0011-servomoteurs` (gears, a gap shown in red between what is believed and what is) and `0012-variateur-de-frequence` (signals as ribbons beside the object) went further.

## What makes it good

1. **It shows the lesson's own idea.** Write one sentence first: « en bougeant X, il voit Y, donc il comprend Z ». If the picture could illustrate another lesson, start again. Z is what the three quizzes ask.
2. **It is the real object.** Look up how the thing is built (manufacturer's page, public course; the lesson's own sources first) before drawing it: the parts he would see with the cover off, in their places and rough proportions. Add a source you used to the lesson's source list. An abstract idea takes its true shape: a loss of two weights is a surface with a ball on it. Never a row of boxes.
3. **Cause and effect are visible.** The moving part moves because of something shown, and its result shows in the same picture. The figures come from `read()`, the motion from the same parameters, so picture and figures cannot disagree.
4. **The physics is right.** Directions, what opens when, what touches what, the order of events. A simplification is said in the scene file's header comment, and in the lesson when it could mislead.
5. **He does something.** One slider while reading. One step « À toi » with a goal to reach, whose start is not already the answer and whose `done` says why it works.
6. **It reads on a phone.** At 390 px: at most five tags at once, one to three words each, none on another, none over the moving part. Name each part on the step that speaks of it.
7. **It looks made with care.** Bevelled edges (`kit.block`), round parts with enough sides, materials that tell metal, plastic, copper and water apart, parts that touch where they should. The moving or important part is orange or carries the legend's colour; the rest is calm grey. A colour means one thing through the whole lesson.

## How

- `NNNN-name.3d.js` exports `view` and `build(kit)`, which returns `{ group, tags, update(dt, params) }`. y is up. `update` is called at each frame: allocate nothing in it, use an `InstancedMesh` for many things, and under 300 meshes in all. `dt` is 0 for a reader who asked for less motion: the picture must be right without it.
- `NNNN-name.js` gets `machine: { file, start, controls, read }`, then `machine: { set, tags, goal, zoom, target, slider }` on the steps that show it (`slider` is the id of the one shown while reading, the first by default). A step without `machine` keeps the ordinary scene: keep it where that one explains better.
- The existing texts, figures and quizzes stay, unless the machine shows one is wrong: then say so in the report. A new step goes after the one that teaches what it asks; `preview` in `subject.js` counts from 0 and must still point at the same step (report the new number, do not edit `subject.js`).
- `scene3d.js`, `scene.js`, `scene.css` and every file outside your lesson are not yours: a need there goes in the report.
- French in the lesson (Spanish in BMS, see `bms/NOTES.md`), the words of the lesson. Public knowledge only: no client, no private note.

## Order of work

Research is short: two or three sources. Build the whole object roughly, take pictures at once, and look; then refine. An agent that leaves the looking for the end runs out of room before it. Read pictures in small sheets, never the same file twice. Keep `.context/NNNN/NOTES.md` up to date (done, decided, left to do), so that another agent can take over.

Seen in the first machines, to avoid: a part cut by the frame on a zoomed step; a tag over the thing it names; something still moving when the text says it is stopped; bare copper taken for the commanded orange; a metric with a `tone` on a machine step, which stays green when the slider makes it false; a tag for something not there yet (give it an empty text).

## Check

`node tools/look3d.mjs <subject>/<file> all 1100`, the same at `390`, and `all 1101 0.7` (turned). Read every picture with your eyes, then fix, at least twice. Ask of each: would he name the part without the tag? Does anything float, cross, flicker or get cut? Take also pictures with the slider at both ends (`… all 1100 0 0`, then `… all 1100 0 1`). Done when `look3d` says « no error », `python tools/quiz.py --full <subject>` passes, and you would show it beside the valve without apology.
