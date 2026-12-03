(() => {
  'use strict';

  const dimensionOptions = {
    '精力来源': [
      '明显偏向外向 E：主动与人交流，在互动中整理想法',
      '稍偏向外向 E：先找人交换想法，再投入行动',
      '两边都符合：会根据情境在交流和独处间切换',
      '稍偏向内向 I：先独立整理，再找合适的人交流',
      '明显偏向内向 I：先独立思考或行动，需要时再交流'
    ],
    '信息偏好': [
      '明显偏向实感 S：先确认事实、细节和现实条件',
      '稍偏向实感 S：先看具体例子，再逐步理解全貌',
      '两边都符合：结合实际信息与整体可能性判断',
      '稍偏向直觉 N：先寻找线索、联系和潜在趋势',
      '明显偏向直觉 N：先构想整体方向和未来可能性'
    ],
    '判断方式': [
      '明显偏向思考 T：先按一致原则和证据分析',
      '稍偏向思考 T：先比较利弊、逻辑和实际结果',
      '两边都符合：同时考虑标准、事实和相关人的需要',
      '稍偏向情感 F：先了解各方顾虑，再协商做法',
      '明显偏向情感 F：优先衡量关系、价值与人的感受'
    ],
    '生活节奏': [
      '明显偏向判断 J：先定计划、时间点并按步骤完成',
      '稍偏向判断 J：先排优先级，确认关键节点',
      '两边都符合：有基本计划，同时保留调整空间',
      '稍偏向感知 P：先从感兴趣的部分开始，再安排后续',
      '明显偏向感知 P：根据新情况灵活决定下一步'
    ]
  };

  const choices = document.getElementById('choices');
  const dimensionLabel = document.getElementById('dimensionLabel');
  const hint = document.querySelector('.choose-hint');
  if (!choices || !dimensionLabel) return;

  function renderClearOptions() {
    const labels = dimensionOptions[dimensionLabel.textContent.trim()];
    const buttons = [...choices.querySelectorAll('.answer-option')];
    // The scorer uses the fixed five-point order -2, -1, 0, +1, +2.
    // Only relabel when the option count matches that scale; never change order or selection state.
    if (!labels || buttons.length !== labels.length) return;
    buttons.forEach((button, index) => {
      const label = button.lastElementChild;
      if (label && label.textContent !== labels[index]) label.textContent = labels[index];
      button.setAttribute('aria-label', `${String.fromCharCode(65 + index)}. ${labels[index]}`);
      button.dataset.scoreDirection = String(index - 2);
    });
    if (hint) hint.textContent = '从左到右表示从第一偏好到第二偏好；中间选项表示两边都符合';
  }

  new MutationObserver(renderClearOptions).observe(choices, { childList: true, subtree: true });
  new MutationObserver(renderClearOptions).observe(dimensionLabel, { childList: true, characterData: true, subtree: true });
  renderClearOptions();
})();
