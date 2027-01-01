# AI Engineering Resources

## Knowledge

- [Repo: AI Engineering from Scratch (rohitg00)](https://github.com/rohitg00/ai-engineering-from-scratch)
  The programme: 20 phases, from the maths to agents, each lesson with its text and its code. Our chapters are its phases. Use for: what comes next, and the code to write after a scene. Lessons of the repo prepared so far: 01/01 linear algebra intuition (0001), 01/05 chain rule and autodiff (0002), 01/08 optimization (0003), 02/02 linear regression (0004), 03/01 the perceptron (0005), 03/03 backpropagation (0006), 07/02 self-attention from scratch (0007), 14/01 the agent loop (0008).
  Two errors found there, avoided in our lessons: a softmax example whose outputs add up to 0.90, and a perceptron trained on AND that ends on a boundary case. Check a figure of the repo by hand before reusing it.
- [Book: _Dive into Deep Learning_ (d2l.ai)](https://d2l.ai/)
  Free, maintained textbook with the maths and runnable code. Use for: the definition behind a mechanism. Chapters cited: [linear algebra](https://d2l.ai/chapter_preliminaries/linear-algebra.html) (0001), [gradient descent](https://d2l.ai/chapter_optimization/gd.html) (0003), [linear regression](https://d2l.ai/chapter_linear-regression/linear-regression.html) (0004), [multilayer perceptrons](https://d2l.ai/chapter_multilayer-perceptrons/mlp.html) (0005).
- [Paper: "Automatic differentiation in machine learning: a survey" (Baydin et al.)](https://arxiv.org/abs/1502.05767)
  Use for: the chain rule on a computation graph, forward and reverse mode. Lesson 0002.
- [Paper: "Learning representations by back-propagating errors" (Rumelhart, Hinton, Williams, 1986)](https://www.nature.com/articles/323533a0)
  The backpropagation paper. Lesson 0006.
- [Paper: "Attention Is All You Need" (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
  Scaled dot-product attention, the transformer. Lesson 0007.
- [Paper: "ReAct: Synergizing Reasoning and Acting in Language Models" (Yao et al., 2022)](https://arxiv.org/abs/2210.03629)
  The thought, action, observation loop. Lesson 0008.

## Wisdom (Communities)

None yet: Matthieu has not been asked whether he wants one.

## Gaps

- Nothing yet for 15 of the 20 phases (setup, NLP, vision, speech, LLMs from scratch, LLM engineering, multimodal, tools and protocols, infrastructure, ethics, capstones…).
- No second source yet to check the repo's agent and LLM engineering phases against.
