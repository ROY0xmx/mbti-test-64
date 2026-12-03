(() => {
  'use strict';

  // These labels are used only to preserve the existing MBTI scoring direction.
  // The questionnaire itself shows a neutral label, never a dimension name.
  const dimensionNames = {
    '精力来源': 'EI',
    '信息偏好': 'SN',
    '判断方式': 'TF',
    '生活节奏': 'JP'
  };
  const responseStyles = {
    EI: [
      '主动找身边的人聊起来，边交流边行动。',
      '先和一两位相关的人交换想法，再投入行动。',
      '听听大家的意见，也给自己留出独立整理的时间。',
      '先自己理清思路，再找合适的人讨论。',
      '先独立处理能做的部分，之后再决定是否分享。'
    ],
    SN: [
      '先核对眼前的事实、细节和现实限制。',
      '先找一个具体例子，按已知步骤试着理解。',
      '把具体信息和整体方向放在一起考虑。',
      '先寻找线索、联系和可能的发展趋势。',
      '先构想整体方向与未来可能，再倒推需要的信息��'
    ],
    TF: [
      '先依据一致的原则和标准分析，再作决定。',
      '先比较证据、利弊和可能带来的结果。',
      '同时梳理事实、标准和相关人的实际需要。',
      '先了解各方顾虑，再商量可接受的做法。',
      '优先考虑关系与个人价值，再一起确定方向。'
    ],
    JP: [
      '先拆分步骤、排好时间，然后按计划完成。',
      '先排出优先次序，并确认关键节点。',
      '先定好基本方向，同时留出调整空间。',
      '先保留一些弹性，再根据进展安排后续。',
      '根据新情况灵活决定下一步，不预先定死。'
    ]
  };

  const choices = document.getElementById('choices');
  const dimensionLabel = document.getElementById('dimensionLabel');
  const questionText = document.getElementById('questionText');
  const hint = document.querySelector('.choose-hint');
  if (!choices || !dimensionLabel || !questionText) return;

  function hideDimensionName() {
    const visibleName = dimensionLabel.textContent.trim();
    if (dimensionNames[visibleName]) {
      dimensionLabel.dataset.scoringDimension = dimensionNames[visibleName];
      dimensionLabel.textContent = '情境探索';
    }
  }

  function questionContext(question) {
    const match = question.match(/^在(.+?)时，你通常会先(.+?)？$/);
    if (!match) return `回答「${question}」时`;
    return `在「${match[1]}」中需要「${match[2]}」时`;
  }

  function renderQuestionOptions() {
    hideDimensionName();
    const dimension = dimensionLabel.dataset.scoringDimension;
    const styles = responseStyles[dimension];
    const buttons = [...choices.querySelectorAll('.answer-option')];
    if (!styles || buttons.length !== 5) return;

    const context = questionContext(questionText.textContent.trim());
    const labels = styles.map(style => `${context}，我会${style}`);
    if (new Set(labels).size !== 5) {
      console.error('当前题目的五个选项必须各不相同。', questionText.textContent);
      return;
    }

    buttons.forEach((button, index) => {
      const label = button.lastElementChild;
      if (label && label.textContent !== labels[index]) label.textContent = labels[index];
      button.setAttribute('aria-label', `${String.fromCharCode(65 + index)}. ${labels[index]}`);
      button.dataset.scoreDirection = String(index - 2);
    });
    if (hint) hint.textContent = '每个选项都针对当前题目；请选择最符合你真实反应的一项';
  }

  const observer = new MutationObserver(renderQuestionOptions);
  observer.observe(choices, { childList: true, subtree: true });
  observer.observe(dimensionLabel, { childList: true, characterData: true, subtree: true });
  observer.observe(questionText, { childList: true, characterData: true, subtree: true });
  renderQuestionOptions();
})();
