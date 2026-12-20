import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playSoftError, playSuccess } from '../core/sound.js';

export function renderQuiz(block, blockId) {
  const opts = block.options
    .map(
      (opt, idx) => `<button type="button" class="quiz-opt" data-quiz-opt="${idx}">${opt}</button>`
    )
    .join('');

  return `
    <div class="quiz-box" data-quiz="${blockId}">
      <div class="quiz-q">${block.question}</div>
      <div class="quiz-options">${opts}</div>
      <div class="quiz-feedback" data-quiz-feedback></div>
    </div>
  `;
}

export function bindQuizzes(root, blocksMap) {
  root.querySelectorAll('[data-quiz]').forEach((box) => {
    const id = box.dataset.quiz;
    const quiz = blocksMap[id];
    if (!quiz) return;
    const feedback = box.querySelector('[data-quiz-feedback]');

    box.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const chosen = Number(btn.dataset.quizOpt);
        box.querySelectorAll('[data-quiz-opt]').forEach((b) => b.classList.remove('is-correct', 'is-wrong'));

        if (chosen === quiz.answerIndex) {
          btn.classList.add('is-correct');
          playSuccess();
          feedback.innerHTML = `<strong style="color:var(--state-ok);">${t(state.lang, 'quizCorrect')}</strong> ${quiz.explanation}`;
        } else {
          btn.classList.add('is-wrong');
          playSoftError();
          feedback.innerHTML = `<strong style="color:var(--state-danger);">${t(state.lang, 'quizWrong')}</strong> ${quiz.hint || quiz.explanation}`;
        }
      });
    });
  });
}
