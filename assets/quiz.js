// A quiz: <div class="quiz"> with buttons, the right one carrying data-right, and a <p class="why">.
document.querySelectorAll('.quiz').forEach((quiz) => {
  quiz.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => {
      if (quiz.classList.contains('done')) return
      quiz.classList.add('done')
      button.classList.add(button.hasAttribute('data-right') ? 'right' : 'wrong')
      quiz.querySelector('button[data-right]').classList.add('right')
    })
  })
})
