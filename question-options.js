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
    '精力来源': ['参加聚会后，我通常因为和人交流而感到更有精神。','遇到新想法时，我喜欢先找人聊一聊。','在热闹的环境里，我往往更容易投入。','需要处理重要事务时，我通常希望能和他人讨论。','完成一项任务后，我倾向于和朋友分享过程。','陌生环境中，我通常会主动寻找交流机会。','独处过久时，我会更想主动联系别人。','面对选择时，我喜欢边讨论边确认想法。','我会通过表达自己的想法来整理思路。','参与团队活动时，我通常比独自行动更有动力。','认识新朋友后，我会主动约对方进一步交流。','我更容易在互动中发现新的可能性。','遇到需要灵感的事情时，我喜欢听取即时反馈。','面对压力时，和别人聊天能帮助我恢复状态。','我喜欢在集体中直接提出自己的想法。','群体讨论结束后，我会对自己的想法更有把握。','安排休息时间时，我仍可能主动联系朋友。','我会在交流中快速调整原本的计划。','遇到复杂问题时，我希望先听听不同人的反应。','一个忙碌的社交活动结束后，我通常感到充实。','我更愿意在公开场合表达真实想法。','和熟悉的人一起做事会让我更容易开始。'],
    '信息偏好': ['学习新技能时，我更愿意先照着一个具体示范练习。','我会留意说明中的数字、日期和明确条件。','解释一件事时，我通常会举出实际例子。','面对新材料时，我先确认哪些事实是已经知道的。','我喜欢有具体依据的步骤，而不是抽象方向。','制定计划时，我会仔细核对每项细节。','看到新趋势时，我先寻找已经发生的证据。','我会注意过程中的实际变化。','学习新知识时，我偏好具体应用场景。','需要判断时，我依赖可验证的信息。','我会先理解眼前的实际限制。','阅读时，我会留意明确的时间和数据。','遇到陌生情境时，我先观察具体情况。','我更相信亲身经历和直接观察。','工作中，我会记住可复用的实际方法。','选择方案时，我会比较现实中的成功经验。','我会把重点放在当下可执行的部分。','遇到说明书时，我会按步骤逐项确认。','我喜欢具体、清楚且能落地的目标。','讨论问题时，我会先确认共同事实。','我常常能记住细节和实际例子。','我会先判断一件事是否符合目前情况。'],
    '判断方式': ['比较方案时，我会优先检查它们是否符合一致的标准。','给出反馈时，我倾向于直接说明哪里需要改进。','我会把公平地使用同一规则放在重要位置。','作决定时，我先分析各选项的利弊。','遇到冲突时，我希望依据明确原则处理。','我会较客观地说明问题所在。','评价成果时，我首先看结果是否符合目标。','需要取舍时，我会优先考虑逻辑一致性。','我会把任务目标放在个人偏好之前。','讨论分歧时，我会指出关键依据。','我倾向于清楚说明不同方案的代价。','作出判断时，我会尽量减少情绪影响。','需要纠正错误时，我会直接指出具体原因。','我会使用统一标准评价相似情况。','面对反对意见时，我先检查对方的论据。','我重视决定是否符合既定原则。','处理争议时，我会区分事实与感受。','我会为了实现目标接受必要的不同意见。','安排任务时，我会明确责任和标准。','我倾向于在充分分析后再表达看法。','遇到不合理要求时，我会说明边界。','我会用客观证据支持自己的判断。'],
    '生活节奏': ['开始一项重要任务前，我通常会先列出完成步骤。','我喜欢提前确定一周里主要事情的安排。','我倾向于尽早完成任务，而不是留到最后。','面对长期目标时，我会分阶段设定期限。','我会为重要活动提前准备所需物品。','日程发生变化时，我希望尽快重新安排。','我喜欢清楚知道接下来要做什么。','开始工作前，我会先整理任务顺序。','我倾向于在截止日期前完成计划。','遇到新任务时，我会先建立基本框架。','我会在日历中标记重要事项。','面对开放式任务时，我会自行设置阶段目标。','我不喜欢多件事的完成时间互相模糊。','生活环境会因为整理和安排而更适合我。','我会尽量减少事后才需要补救的情况。','准备旅行时，我喜欢提前确认路线和日程。','遇到突发变化时，我会尽快恢复计划。','我倾向于先完成确定事项，再处理其他可能性。','有明确截止时间时，我会更容易投入。','我会定期检查计划是否按预期推进。','面对多个选择时，我希望尽早作出决定。','我喜欢把可能的变化控制在可预期范围内。']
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

    var text = assigned.get(key);
    if (questionText.textContent !== text) {
      questionText.textContent = text;
    }

    if (contextText && contextText.textContent !== '请依据你长期以来较自然、稳定的倾向作答，而不是理想中的自己。') {
      contextText.textContent = '请依据你长期以来��自然、稳定的倾向作答，而不是理想中的自己。';
    }
    if (hint && hint.textContent !== '每道陈述独立作答，选择最符合你真实情况的一项') {
      hint.textContent = '每道陈述独立作答，选择最符合你真实情况的一项';
    }

    var buttons = Array.prototype.slice.call(choices.querySelectorAll('.answer-option'));
    if (buttons.length !== 5) return;
    buttons.forEach(function (button, index) {
      var label = button.lastElementChild;
      if (label && label.textContent !== scale[index]) label.textContent = scale[index];
      button.setAttribute('aria-label', String.fromCharCode(65 + index) + '. ' + scale[index]);
    });
  }

  function resetAssignments() {
    assigned.clear();
    Object.keys(usedByDimension).forEach(function (key) { usedByDimension[key] = 0; });
    updateQuestionUi();
  }

  new MutationObserver(updateQuestionUi).observe(dimensionLabel, { childList: true, characterData: true, subtree: true });
  new MutationObserver(updateQuestionUi).observe(choices, { childList: true });
  var startBtn = document.getElementById('startBtn'); if (startBtn) startBtn.addEventListener('click', function () { setTimeout(resetAssignments, 0); });
  var retakeBtn = document.getElementById('retakeBtn'); if (retakeBtn) retakeBtn.addEventListener('click', function () { setTimeout(resetAssignments, 0); });
  updateQuestionUi();
})();
