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

  /* Ensure every dimension can supply the 50 questions required by the
     balanced 200-question plan. Preserve the authored bank and its scoring. */
  (function topUpQuestionBank() {
    var dimensions = {
      EI: {
        settings: ['第一次参加邻里活动', '和朋友一起筹备一次聚餐', '进入新的工作或学习团队', '收到一项需要协作完成的任务', '参加一场主题分享会', '开始一段新的兴趣练习', '与熟人约好共度周末', '在公共场合等待活动开始', '加入一次临时组队的游戏', '与他人讨论一个尚未定型的计划'],
        prompts: ['让自己进入状态', '了解大家目前的想法', '决定先和谁建立联系', '分享自己的初步感受', '安排独处与交流的时间']
      },
      SN: {
        settings: ['第一次接触一种陌生的手工材料', '阅读一份刚收到的项目说明', '走进一座没有去过的博物馆', '学习一项需要动手的新技能', '听朋友介绍一段新经历', '规划一条从未走过的路线', '观察一件结构复杂的物品', '尝试理解一个陌生领域', '收到一组尚未整理的数据', '参加一次以未来为主题的讨论'],
        prompts: ['确认眼前有哪些具体信息', '寻找可以参考的实例', '把握其中的整体意思', '留意信息之间可能的关联', '设想接下来还会出现什么可能']
      },
      TF: {
        settings: ['团队成员对分工有不同意见', '朋友请你评价一个重要决定', '需要在有限预算内选择方案', '同事希望你协助处理误会', '小组讨论如何分配共同资源', '有人提出一个尚未验证的建议', '你需要向伙伴解释一项取舍', '合作成果没有达到预期', '两位重要的人提出相反请求', '制定一项会影响多人的规则'],
        prompts: ['先明确判断所依据的原则', '比较不同方案的实际影响', '了解每个人在意的需要', '兼顾公平与具体处境', '决定怎样表达意见更有帮助']
      },
      JP: {
        settings: ['准备迎接一个行程紧凑的月份', '计划完成一项长期个人目标', '几个重要任务恰好安排在同一天', '临时多出一段可以自由支配的时间', '原先确定的活动需要改期', '等待一个尚未确���的最终结果', '和朋友共同安排一次出游', '需要在期限前完成一份成果', '一项熟悉的计划出现新选择', '日常安排被突发事务打断'],
        prompts: ['列出顺序并确定完成时间', '先找出最重要的优先事项', '根据进展决定下一步', '为可能的变化预留空间', '等信息更清楚后再作安排']
      }
    };
    var dimensionKeys = ['EI', 'SN', 'TF', 'JP'];
    var nativeFilter = Array.prototype.filter;
    var seenDimensions = Object.create(null);
    var restoreTimer = null;

    function restoreFilter() {
      if (Array.prototype.filter !== nativeFilter) Array.prototype.filter = nativeFilter;
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      restoreTimer = null;
    }

    function onStartClick(event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      if (!target || !target.closest || !target.closest('#startBtn, #retakeBtn')) return;
      if (Array.prototype.filter !== nativeFilter) return;

      Array.prototype.filter = function (callback, thisArg) {
        var result = nativeFilter.call(this, callback, thisArg);
        var first = result.length ? result[0] : null;
        if (!first || !dimensions[first.d] || typeof first.id !== 'string' || !Array.isArray(first.o)) return result;

        var key = first.d;
        if (seenDimensions[key]) return result;
        seenDimensions[key] = true;
        if (result.length >= 50) {
          if (dimensionKeys.every(function (dimension) { return seenDimensions[dimension]; })) restoreFilter();
          return result;
        }

        var expanded = result.slice();
        var seenQuestions = Object.create(null);
        expanded.forEach(function (question) { seenQuestions[question.q] = true; });
        var spec = dimensions[key];
        var template = result[0];
        for (var i = 0; expanded.length < 50 && i < spec.settings.length * spec.prompts.length; i++) {
          var setting = spec.settings[i % spec.settings.length];
          var prompt = spec.prompts[Math.floor(i / spec.settings.length)];
          var text = '在' + setting + '时，你通常会先' + prompt + '？';
          if (seenQuestions[text]) continue;
          seenQuestions[text] = true;
          expanded.push({
            d: key,
            id: key + '-extra-' + i,
            q: text,
            c: '情境：' + setting + '。请根据你真实、自然的反应作答。',
            o: template.o.map(function (option) { return [option[0], option[1]]; })
          });
        }

        if (dimensionKeys.every(function (dimension) { return seenDimensions[dimension]; })) restoreFilter();
        return expanded;
      };

      /* Restore the native method even if pool construction exits early. */
      restoreTimer = window.setTimeout(restoreFilter, 0);
    }

    document.addEventListener('click', onStartClick, true);
  })();
})();
