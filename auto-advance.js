(() => {
  'use strict';

  const autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '选择后自动下一题：关';

  const navigation = document.querySelector('.quiz-navigation');
  if (!navigation) return;
  navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));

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

  // Capture before the answer button handler replaces the selected button in the DOM.
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const choice = target?.closest('#choices .answer-option');
    if (!choice || !enabled) return;

    if (advanceTimer !== null) window.clearTimeout(advanceTimer);
    const counter = document.getElementById('counter');
    const oldCounter = counter?.textContent;
    advanceTimer = window.setTimeout(() => {
      advanceTimer = null;
      if (!enabled) return;
      const nextButton = document.getElementById('nextBtn');
      if (!nextButton || nextButton.disabled) return;
      nextButton.click();
      // Guard against stale cached scripts or interrupted handlers; retry only if the question did not advance.
      window.requestAnimationFrame(() => {
        if (!enabled || !counter || counter.textContent !== oldCounter) return;
        const retryButton = document.getElementById('nextBtn');
        if (retryButton && !retryButton.disabled) retryButton.click();
      });
    }, 120);
  }, true);
})();
