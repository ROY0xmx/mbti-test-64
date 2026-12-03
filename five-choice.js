(() => {
  'use strict';
  const holder = document.getElementById('choices');
  const optionSets = {
    '精力流向': [
      ['约朋友见面，边聊天边分享近况。', 0],
      ['参加几个人的小聚，一起做点有趣的事。', 0],
      ['先和熟悉的人聊一会儿，再留些自己的时间。', 0],
      ['在家安静做喜欢的事，独自恢复精力。', 1],
      ['暂不安排社交，独处整理思绪或休息。', 1]
    ],
    '信息关注': [
      ['先按具体步骤开始，边做边核对事实。', 0],
      ['找一个实际例子参考，确认细节是否可行。', 0],
      ['先弄清整体脉络，再决定从哪里着手。', 1],
      ['思考不同信息之间的联系和可能性。', 1],
      ['先构想未来的发展方向，再尝试新方法。', 1]
    ],
    '判断方式': [
      ['先依据事实和统一标准，判断怎样最有效。', 0],
      ['比较不同方案的利弊和风险后作决定。', 0],
      ['先听取相关人的想法，寻找兼顾各方的办法。', 1],
      ['优先考虑决定对他人感受和关系的影响。', 1],
      ['结合个人价值观，选择更符合内心的做法。', 1]
    ],
    '生活方式': [
      ['列出步骤和时间，按计划逐项完成。', 0],
      ['先安排好关键事项，完成后再处理其他内容。', 0],
      ['确定大致方向，过程中根据情况调整。', 1],
      ['先探索不同可能，之后再决定具体安排。', 1],
      ['保持灵活，出现新情况时再选择行动方式。', 1]
    ]
  };
  const selectedByQuestion = new Map();
  let rendering = false;

  function enhance() {
    if (!holder || rendering) return;
    const originals = [...holder.querySelectorAll('button.answer')];
    if (originals.length !== 2) return;
    const dimension = document.getElementById('dimensionLabel')?.textContent.trim();
    const options = optionSets[dimension];
    if (!options) return;
    const question = document.getElementById('questionNumber')?.textContent.trim() || '';
    const previouslySelected = selectedByQuestion.get(question);
    const oldSide = originals.findIndex(button => button.classList.contains('selected'));
    const buttons = options.map(([label, side], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'five-option';
      button.setAttribute('aria-pressed', String(previouslySelected === index || (previouslySelected === undefined && oldSide === side && index === options.findIndex(item => item[1] === side))));
      const marker = document.createElement('span');
      marker.className = 'five-option-marker';
      marker.textContent = String.fromCharCode(65 + index);
      const text = document.createElement('span');
      text.className = 'five-option-text';
      text.textContent = label;
      button.append(marker, text);
      button.addEventListener('click', () => {
        selectedByQuestion.set(question, index);
        originals[side].click();
      });
      return button;
    });
    rendering = true;
    holder.replaceChildren(...buttons);
    rendering = false;
  }
  if (holder) {
    new MutationObserver(enhance).observe(holder, { childList: true });
    enhance();
  }
})();
