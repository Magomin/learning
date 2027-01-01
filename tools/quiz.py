"""Check the quizzes of the lessons: python tools/quiz.py [subject ...]
A quiz has three answers of the same number of words, exactly one right, and a why. A lesson has at least 3 quizzes
(9 once its reserve is written: --full asks for that), and the right answer is not always in the same place."""
import re, sys, glob
full = '--full' in sys.argv
subjects = [a for a in sys.argv[1:] if not a.startswith('--')] or ['*']
words = lambda html: len(re.sub(r'<[^>]+>', '', html).split())
bad = 0
for subject in subjects:
    for path in sorted(glob.glob(f'{subject}/lessons/*.html')):
        page = open(path, encoding='utf-8').read()
        quizzes = re.findall(r'<div class="quiz">(.*?)</div>', page, re.S)
        faults, places = [], []
        if len(quizzes) < (9 if full else 3): faults.append(f'{len(quizzes)} quizzes')
        for n, quiz in enumerate(quizzes, 1):
            buttons = re.findall(r'<button type="button"( data-right)?>(.*?)</button>', quiz, re.S)
            right = [i for i, b in enumerate(buttons) if b[0]]
            if len(buttons) != 3 or len(right) != 1: faults.append(f'quiz {n}: {len(buttons)} answers, {len(right)} right'); continue
            places.append(right[0])
            if len({words(b[1]) for b in buttons}) != 1: faults.append(f'quiz {n}: answers of {[words(b[1]) for b in buttons]} words')
            if len({b[1].strip() for b in buttons}) != 3: faults.append(f'quiz {n}: two answers alike')
            if not re.search(r'^\s*<p>.+?</p>', quiz, re.S) or '<p class="why">' not in quiz: faults.append(f'quiz {n}: no question or no why')
        if len(places) >= 3 and len(set(places)) < (3 if len(places) >= 6 else 2): faults.append(f'right answer always in places {sorted(set(places))}')
        if faults: bad += 1; print(path, *faults, sep='\n  ')
print('quizzes: every lesson passes' if not bad else f'quizzes: {bad} lessons to fix')
sys.exit(1 if bad else 0)
