(function () {
  'use strict';

  var dimensionLabel = document.getElementById('dimensionLabel');
  var questionText = document.getElementById('questionText');
  var contextText = document.getElementById('contextText');
  var hint = document.querySelector('.choose-hint');
  var choices = document.getElementById('choices');
  var questionNumber = document.getElementById('questionNumber');
  if (!dimensionLabel || !questionText || !choices) return;

  var questionBank = {
    '精力来源': ['参加聚会后，我通常因为和人交流而感到更有精神。','遇到新想法时，我喜欢先找人聊一聊。','在热闹的环境里，我往往更容易投入其中。','独处一段时间后，我的精力会更容易恢复。'],
    '信息偏好': ['学习新技能时，我更愿意先照着一个具体示范练习。','我会留意说明中的数字、日期和明确条件。','解释一件事时，我通常会举出实际发生过的例子。','我更容易从整体概念和可能性入手。'],
    '判断方式': ['比较方案时，我会优先检查它们是否符合一致的标准。','给出反馈时，我倾向于直接说明哪里需要改进。','我会把公平地使用同一规则看得很重。','作决定时，我会特别留意各人的感受和需要。'],
    '生活节奏': ['开始一项重要任务前，我通常会先列出完成步骤。','我喜欢提前确定一周里主要事情的安排。','我倾向于尽早完成任务，而不是留到最后一刻。','遇到新机会时，我喜欢先保留调整的空间。']
  };

  var scale = ['完全符合', '比较符合', '说不清', '比较不符合', '完全不符合'];
  var assigned = new Map();
  var usedByDimension = {};
  Object.keys(questionBank).forEach(function (key) { usedByDimension[key] = 0; });

  function updateQuestionUi() {
    var dimension = dimensionLabel.textContent.trim();
    var bank = questionBank[dimension];
    if (!bank) return;

    var number = questionNumber ? questionNumber.textContent.trim() : 'QUESTION 01';
    var key = number + ':' + dimension;
    if (!assigned.has(key)) {
      var next = usedByDimension[dimension]++;
      assigned.set(key, bank[next % bank.length]);
    }
    questionText.textContent = assigned.get(key);
    if (contextText) contextText.textContent = '请依据你长期以来较自然、稳定的倾向作答，而不是理想中的自己。';
    if (hint) hint.textContent = '每道陈述独立作答，选择最符合你真实情况的一项';

    var buttons = Array.prototype.slice.call(choices.querySelectorAll('.answer-option'));
    if (buttons.length !== 5) return;
    buttons.forEach(function (button, index) {
      var label = button.lastElementChild;
      if (label) label.textContent = scale[index];
      button.setAttribute('aria-label', String.fromCharCode(65 + index) + '. ' + scale[index]);
    });
  }

  function resetAssignments() {
    assigned.clear();
    Object.keys(usedByDimension).forEach(function (key) { usedByDimension[key] = 0; });
    updateQuestionUi();
  }

  new MutationObserver(updateQuestionUi).observe(dimensionLabel, { childList: true, characterData: true, subtree: true });
  new MutationObserver(updateQuestionUi).observe(questionText, { childList: true, characterData: true, subtree: true });
  new MutationObserver(updateQuestionUi).observe(choices, { childList: true });
  var startBtn = document.getElementById('startBtn'); if (startBtn) startBtn.addEventListener('click', function () { setTimeout(resetAssignments, 0); });
  var retakeBtn = document.getElementById('retakeBtn'); if (retakeBtn) retakeBtn.addEventListener('click', function () { setTimeout(resetAssignments, 0); });
  updateQuestionUi();
})();
