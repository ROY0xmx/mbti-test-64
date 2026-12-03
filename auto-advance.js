(function () {
  'use strict';

  var autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '选择后自动下一题：关';

  var navigation = document.querySelector('.quiz-navigation');
  if (!navigation) return;
  navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));

  var enabled = false;
  autoAdvanceButton.addEventListener('click', function () {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = '选择后自动下一题：' + (enabled ? '开' : '关');
    autoAdvanceButton.classList.toggle('is-selected', enabled);
  });

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) target = event.target.parentElement;
    if (!target) return;
    var choice = target.closest ? target.closest('#choices .answer-option') : null;
    if (!choice || !enabled) return;

    window.setTimeout(function () {
      if (!enabled) return;
      var nextButton = document.getElementById('nextBtn');
      if (nextButton && !nextButton.disabled) nextButton.click();
    }, 0);
  }, true);
})();
