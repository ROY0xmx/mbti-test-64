(() => {
  'use strict';

  const dimensionLabel = document.getElementById('dimensionLabel');
  const hint = document.querySelector('.choose-hint');
  const choices = document.getElementById('choices');
  if (!dimensionLabel || !choices) return;

  // Keep the questionnaire as one flat sequence. Scoring dimensions remain internal;
  // the question itself supplies its own five answer choices from app.js.
  function updateQuestionUi() {
    if (dimensionLabel.textContent.trim() !== '答题进度') {
      dimensionLabel.textContent = '答题进度';
    }
    if (hint) hint.textContent = '请选择最符合你真实反应的一项（A–E）';
  }

  new MutationObserver(updateQuestionUi).observe(dimensionLabel, {
    childList: true,
    characterData: true,
    subtree: true
  });
  updateQuestionUi();
})();
