(function () {
  'use strict';

  /* 此腳本只提供答題輔助，不改寫、抽取、重排或生成題庫題目。 */
  var autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '選擇後自動下一題：關';
  var navigation = document.querySelector('.quiz-navigation');
  if (navigation) navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));
  var enabled = false;
  autoAdvanceButton.addEventListener('click', function () {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = '選擇後自動下一題：' + (enabled ? '開' : '關');
    autoAdvanceButton.classList.toggle('is-selected', enabled);
  });
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) target = target.parentElement;
    var choice = target && target.closest ? target.closest('#choices .answer-option') : null;
    if (choice && enabled) window.setTimeout(function () {
      var nextButton = document.getElementById('nextBtn');
      if (enabled && nextButton && !nextButton.disabled) nextButton.click();
    }, 0);
  }, true);
})();
