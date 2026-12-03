(function () {
  'use strict';
  var hint = document.querySelector('.choose-hint');
  var choices = document.getElementById('choices');
  if (!choices) return;
  var scale = ['非常符合', '比較符合', '一半一半', '比較不符合', '完全不符合'];
  function updateLabels() {
    Array.prototype.forEach.call(choices.querySelectorAll('.answer-option'), function (button, index) {
      var label = button.lastElementChild;
      if (label && scale[index] && label.textContent !== scale[index]) label.textContent = scale[index];
      if (scale[index]) button.setAttribute('aria-label', String.fromCharCode(65 + index) + '：' + scale[index]);
    });
    if (hint) hint.textContent = '每道情境題獨立作答，請選擇最符合你自然反應的一項';
  }
  new MutationObserver(updateLabels).observe(choices, { childList: true });
  updateLabels();
})();
