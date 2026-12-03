(() => {
  'use strict';

  const autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '选择后自动下一题：关';

  const navigation = document.querySelector('.quiz-navigation');
  const nextButton = document.getElementById('nextBtn');
  if (!navigation || !nextButton) return;

  navigation.insertBefore(autoAdvanceButton, nextButton);
  let enabled = false;
  let advanceTimer = null;

  autoAdvanceButton.addEventListener('click', () => {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = `选择后自动下一题：${enabled ? '开' : '关'}`;
    autoAdvanceButton.classList.toggle('is-selected', enabled);
    if (!enabled && advanceTimer !== null) {
      window.clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  });

  document.getElementById('choices')?.addEventListener('click', event => {
    const choice = event.target.closest('.answer-option');
    if (!choice || !enabled) return;
    if (advanceTimer !== null) window.clearTimeout(advanceTimer);
    // Let the answer handler update state and re-render the selected option before moving on.
    advanceTimer = window.setTimeout(() => {
      advanceTimer = null;
      if (!enabled || nextButton.disabled) return;
      nextButton.click();
    }, 350);
  });
})();
