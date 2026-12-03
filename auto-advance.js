(function () {
  'use strict';

  var QUESTION_HISTORY_KEY = 'mbti-explore-last-question-ids';
  var BANK_SIZE = 340;
  var QUESTIONS_PER_DIMENSION = 85;
  var dimensions = {
    EI: {
      settings: ['第一次参加社区志愿活动','和新认识的朋友一起吃饭','加入一个跨部门工作小组','参加一场轻松的主题聚会','与伙伴共同筹备周末活动','在陌生城市参加短期课程','和几位同事进行头脑风暴','报名参加户外体验项目','迎接一位新成员加入团队','参加熟人组织的读书交流','与朋友计划一次近郊出行','在工作坊里和陌生人合作','参加一场小型庆祝活动','和伙伴一起完成创意任务','进入一个刚开始的线上社群','参加邻里举办的兴趣活动','与团队成员一起解决突发状况'],
      prompts: ['让自己进入状态','了解大家目前的想法','决定先和谁建立联系','分享自己的初步感受','安排独处与交流的时间']
    },
    SN: {
      settings: ['第一次接触一种陌生的手工材料','阅读一份刚收到的项目说明','走进一座没有去过的博物馆','学习一项需要动手的新技能','听朋友介绍一段旅行经历','尝试使用一款新工具','观察一件设计特别的日用品','开始整理一批旧照片','接手一项资料不完整的任务','参加一场关于未来生活的讲座','研究一道从未做过的菜','了解一个不熟悉的地方','收到一份需要快速理解的数据','挑选适合自己的运动课程','阅读一个新领域的入门介绍','观察团队正在使用的工作流程','计划改造家中一个小空间'],
      prompts: ['确认眼前有哪些具体信息','寻找可以参考的实例','把握其中的整体意思','留意信息之间可能的关联','设想接下来还会出现什么可能']
    },
    TF: {
      settings: ['团队成员对分工有不同意见','朋友请你评价一个重要决定','需要在有限预算内选择方案','同事希望你协助处理误会','小组讨论如何分配共同资源','有人提出了一个有争议的建议','合作伙伴对结果有不同期待','需要向团队说明一次决定','朋友在两种选择之间犹豫','一起制定一项共同遵守的规则','同事的工作成果需要反馈','面对一个影响多人的安排','团队需要决定优先处理的问题','有人希望你为他争取支持','需要处理一次合作中的疏漏','伙伴对公平的理解不太一样','要在效率和成员感受间取舍'],
      prompts: ['先明确判断所依据的原则','比较不同方案的实际影响','了解每个人在意的需要','兼顾公平与具体处境','决定怎样表达意见更有帮助']
    },
    JP: {
      settings: ['准备迎接一个行程紧凑的月份','计划完成一项长期个人目标','几个重要任务恰好安排在同一天','临时多出一段可以自由支配的时间','一个计划需要等待更多信息','原定安排突然出现变化','开始一项没有明确截止日期的任务','准备一次需要多人配合的活动','一周内收到几项新的待办事项','需要在工作和休息间作安排','出发前发现行程还可调整','学习计划进度比预期慢一些','同时推进几件不同类型的事情','某项任务的要求临时更新','需要为一个重要节点做准备','周末出现了几种有趣的选择','长期安排中加入一项新目标'],
      prompts: ['列出顺序并确定完成时间','先找出最重要的优先事项','根据进展决定下一步','为可能的变化预留空间','等信息更清楚后再作安排']
    }
  };
  var dimensionKeys = ['EI', 'SN', 'TF', 'JP'];

  function normalizeQuestionText(value) {
    var text = String(value || '').toLowerCase();
    if (text.normalize) text = text.normalize('NFKC');
    return text.replace(/[\s\u2000-\u206F\u2E00-\u2E7F\u3000-\u303F\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65！？。，、；：.!?,;:"'()[\]{}<>“”‘’、]+/g, '');
  }

  function addPlan(count, label, detail) {
    var plans = document.querySelector('.plans');
    if (!plans || plans.querySelector('[data-count="' + count + '"]')) return;
    var button = document.createElement('button');
    button.className = 'plan';
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.dataset.count = String(count);
    button.innerHTML = '<span class="plan-label">' + label + '</span><strong>' + count + ' <small>题</small></strong><span class="plan-detail">' + detail + '</span>';
    plans.appendChild(button);
    button.addEventListener('click', function () {
      var proxy = document.querySelector('.plan[data-count="200"]');
      if (!proxy) return;
      proxy.dataset.count = String(count);
      proxy.click();
      proxy.dataset.count = '200';
      updateStartLabel(count);
    });
  }

  function updateStartLabel(count) {
    var start = document.getElementById('startBtn');
    if (start) start.innerHTML = '开始 ' + count + ' 题探索 <span>→</span>';
  }

  function installBalancedBankExtension() {
    var nativeFilter = Array.prototype.filter;
    var processed = Object.create(null);
    var seenText = Object.create(null);
    var restoreTimer = null;

    function restoreFilter() {
      if (Array.prototype.filter !== nativeFilter) Array.prototype.filter = nativeFilter;
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      restoreTimer = null;
    }

    Array.prototype.filter = function (callback, thisArg) {
      var result = nativeFilter.call(this, callback, thisArg);
      var first = result.length ? result[0] : null;
      if (!first || !first.d || !first.id || !first.q || !first.o || !dimensions[first.d] || processed[first.d]) return result;
      var key = first.d;
      if (!result.every(function (question) { return question.d === key && typeof question.q === 'string'; })) return result;
      processed[key] = true;

      var unique = [];
      result.forEach(function (question) {
        var textKey = normalizeQuestionText(question.q);
        if (!textKey || seenText[textKey]) return;
        seenText[textKey] = true;
        unique.push(question);
      });
      var chosen = unique.slice(0, QUESTIONS_PER_DIMENSION);
      var spec = dimensions[key];
      var template = result[0];
      for (var i = 0; chosen.length < QUESTIONS_PER_DIMENSION && i < spec.settings.length * spec.prompts.length; i++) {
        var setting = spec.settings[i % spec.settings.length];
        var prompt = spec.prompts[Math.floor(i / spec.settings.length)];
        var text = '在' + setting + '时，你通常会先' + prompt + '？';
        var normalized = normalizeQuestionText(text);
        if (seenText[normalized]) continue;
        seenText[normalized] = true;
        chosen.push({
          d: key,
          id: key + '-extra-' + i,
          q: text,
          c: '情境：' + setting + '。请根据你真实、自然的反应作答。',
          o: template.o.map(function (option) { return [option[0], option[1]]; })
        });
      }
      if (chosen.length !== QUESTIONS_PER_DIMENSION) {
        throw new Error('题库扩充失败：' + key + ' 维度不足 85 道不重复题目。');
      }
      if (dimensionKeys.every(function (dimension) { return processed[dimension]; })) restoreFilter();
      return chosen;
    };
    restoreTimer = window.setTimeout(restoreFilter, 0);
  }

  function readIds(value) {
    try {
      var parsed = JSON.parse(value || '[]');
      return Array.isArray(parsed) ? parsed.filter(function (id) { return typeof id === 'string'; }) : [];
    } catch (error) {
      return [];
    }
  }

  function prepareCycleTracking() {
    var previous = [];
    try { previous = readIds(localStorage.getItem(QUESTION_HISTORY_KEY)); } catch (error) { /* Storage may be disabled. */ }
    var previousSet = new Set(previous);
    window.setTimeout(function () {
      try {
        var selected = readIds(localStorage.getItem(QUESTION_HISTORY_KEY));
        var selectedSet = new Set(selected);
        var merged = new Set(previous);
        selected.forEach(function (id) { merged.add(id); });
        var next;
        if (merged.size >= BANK_SIZE) {
          // The current test completed the old cycle; retain only questions drawn
          // after the boundary, so they begin the next full-bank rotation.
          next = previous.length ? selected.filter(function (id) { return previousSet.has(id); }) : selected;
        } else {
          next = Array.from(merged);
        }
        // If a test itself used the entire bank, every question starts the next cycle as used.
        if (selectedSet.size === BANK_SIZE) next = selected;
        localStorage.setItem(QUESTION_HISTORY_KEY, JSON.stringify(next));
      } catch (error) {
        console.warn('无法保存跨轮题目记录：', error);
      }
    }, 0);
  }

  function onStart(event) {
    var target = event.target;
    if (target && target.nodeType !== 1) target = target.parentElement;
    if (!target || !target.closest || !target.closest('#startBtn, #retakeBtn')) return;
    installBalancedBankExtension();
    prepareCycleTracking();
  }

  var autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '选择后自动下一题：关';
  var navigation = document.querySelector('.quiz-navigation');
  if (navigation) navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));
  var enabled = false;
  autoAdvanceButton.addEventListener('click', function () {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = '选择后自动下一题：' + (enabled ? '开' : '关');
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

  addPlan(340, '完整轮换', '完整题库 · 约 40 分钟');
  document.querySelectorAll('.plan').forEach(function (button) {
    button.addEventListener('click', function () { updateStartLabel(Number(button.dataset.count)); });
  });
  var description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', '64 人格测试：从 340 道题库中选择 40、100、200 或 340 题，按四个维度均衡抽题并跨轮避免重复。');
  var openGraphDescription = document.querySelector('meta[property="og:description"]');
  if (openGraphDescription) openGraphDescription.setAttribute('content', '探索 64 种个性画像，支持 40、100、200、340 题测试与跨轮题目去重。');
  document.addEventListener('click', onStart, true);
})();
