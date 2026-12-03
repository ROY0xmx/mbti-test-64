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
    dimensionLabel.textContent = '答题进度';
    if (contextText) contextText.textContent = '';
    if (hint) hint.textContent = '请判断这条陈述与自己的实际情况是否相符';

    const buttons = [...choices.querySelectorAll('.answer-option')];
    if (buttons.length !== 5 || buttons[0].dataset.scaleApplied === 'true') return;

    const question = questionText.textContent.trim();
    const match = question.match(/^在(.+?)时，你通常会先(.+?)？$/);
    const statement = buttons[0].lastElementChild?.textContent.trim();
    if (!match || !statement) return;

    // Keep both the scenario and the specific task from the bank item visible.
    // Otherwise items sharing the same dimension-specific answer appear identical.
    questionText.textContent = `在${match[1]}时，我通常会先${match[2]}，具体做法是${statement}`;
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
