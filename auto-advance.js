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

  autoAdvanceButton.addEventListener('click', () => {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = `选择后自动下一题：${enabled ? '开' : '关'}`;
    autoAdvanceButton.classList.toggle('is-selected', enabled);
  });

  // Capture the answer click and advance immediately after the app records the answer.
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const choice = target?.closest('#choices .answer-option');
    if (!choice || !enabled) return;

    window.setTimeout(() => {
      if (!enabled) return;
      const nextButton = document.getElementById('nextBtn');
      if (nextButton && !nextButton.disabled) nextButton.click();
    }, 0);
  }, true);
})();
