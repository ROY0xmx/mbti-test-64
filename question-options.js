(() => {
  'use strict';

  const dimensionLabel = document.getElementById('dimensionLabel');
  const questionText = document.getElementById('questionText');
  const contextText = document.getElementById('contextText');
  const hint = document.querySelector('.choose-hint');
  const choices = document.getElementById('choices');
  if (!dimensionLabel || !questionText || !choices) return;

  const scale = ['完全相同', '比较相同', '中立', '比较不同', '完全不同'];

  function updateQuestionUi() {
    if (dimensionLabel.textContent.trim() !== '答题进度') {
      dimensionLabel.textContent = '答题进度';
    }
    if (contextText) contextText.textContent = '';
    if (hint) hint.textContent = '请判断这句话与自己的实际情况是否相符';

    const buttons = [...choices.querySelectorAll('.answer-option')];
    if (buttons.length !== 5 || buttons[0].dataset.scaleApplied === 'true') return;

    const question = questionText.textContent.trim();
    const match = question.match(/^在(.+?)时，你通常会先(.+?)？$/);
    const originalStatement = buttons[0].lastElementChild?.textContent.trim();
    if (!match || !originalStatement) return;

    // Turn the scenario into one concrete first-person statement. Keep the existing
    // -2..2 scoring order: agreement maps to the item's original first-end preference.
    questionText.textContent = `在${match[1]}时，面对“${match[2]}”，我通常会${originalStatement}`;
    buttons.forEach((button, index) => {
      const label = button.lastElementChild;
      if (label) label.textContent = scale[index];
      button.setAttribute('aria-label', `${String.fromCharCode(65 + index)}. ${scale[index]}`);
      button.dataset.scaleApplied = 'true';
    });
  }

  new MutationObserver(updateQuestionUi).observe(dimensionLabel, {
    childList: true,
    characterData: true,
    subtree: true
  });
  new MutationObserver(updateQuestionUi).observe(choices, { childList: true });
  updateQuestionUi();
})();
