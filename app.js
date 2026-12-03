(function () {
  'use strict';

  if (!window.Object || !Object.fromEntries) {
    Object.fromEntries = function (entries) {
      var result = {};
      entries.forEach(function (entry) { result[entry[0]] = entry[1]; });
      return result;
    };
  }

  if (!window.queueMicrotask) {
    window.queueMicrotask = function (callback) { window.setTimeout(callback, 0); };
  }

  if (!Element.prototype.replaceChildren) {
    Element.prototype.replaceChildren = function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      for (var i = 0; i < arguments.length; i++) this.appendChild(arguments[i]);
    };
  }

  var DIMS = {
    EI: { name: '精力来源', left: '外向 E', right: '内向 I', a: 'E', b: 'I' },
    SN: { name: '信息偏好', left: '实感 S', right: '直觉 N', a: 'S', b: 'N' },
    TF: { name: '判断方式', left: '思考 T', right: '情感 F', a: 'T', b: 'F' },
    JP: { name: '生活节奏', left: '判断 J', right: '感知 P', a: 'J', b: 'P' }
  };
  var DIMENSION_KEYS = Object.keys(DIMS);

  var BANK_DESIGN = {
    EI: {
      settings: ['参加朋友的生日聚会','加入一个刚成立的兴趣小组','和同事一起推进新项目','在周末安排一段自由时间','独自到陌生城市旅行','参加一次社区志愿活动','第一次参加邻里聚餐','进入新的学习班级','参加大型主题分享会','加入临时的活动组队','与同事讨论新的合作方式','在陌生场合等待活动开始','和朋友筹备一次聚会','接到需要协作完成的任务','开始一项新的兴趣练习','与熟人约好共度周末','参加一次公开的讨论会','加入线上共同学习小组','在新团队中认识新伙伴','和陌生人一起完成短任务','独自在家度过空闲时段','周末参加户外集体活动','在会议中提出临时想法','接到需要快速联系他人的通知'],
      prompts: ['开始参与眼前的事情','理清自己对这件事的想法','认识并了解周围的人','遇到卡住的地方时找到办法','决定接下来把时间用在哪里'],
      choices: function () { return [['主动和身边的人聊起来，边交流边行动。',-2],['先找一两个人交换想法，再加入行动。',-1],['先听听大家的意见，也留时间自行整理。',0],['先独立观察一会，再选择是否参与。',1],['先安静思考自己的需要，���决定是否主动交流。',2]]; }
    },
    SN: {
      settings: ['第一次尝试制作一道新菜','挑选一门从未接触过的课程','参观一场陌生主题的展览','接到一项做法不熟悉的任务','听一场关于新领域的讲座','阅读一份复杂的说明材料','学习一种陌生的手工技能','走进没有去过的博物馆','分析一组尚未整理的数据','规划一条从未走过的路线','观察一件结构复杂的物品','尝试理解一个新兴领域','查看一份带有很多数字的报表','研究一项需要具体步骤的工具','接触一种完全陌生的材料','浏览一份缺少背景的文档','比较几款功能相近的设备','参加以未来趋势为主题的讨论','翻阅一份实验记录','根据现场线索解决问题','接手不熟悉的操作流程','阅读一篇专业性较强的文章'],
      prompts: ['判断从哪里开始最合适','决定哪些信息最值得关注','理解眼前材料的整体内容','看出细节之间有什么联系','考虑这件事还可能发展出什么'],
      choices: function () { return [['先核对眼前的事实、细节和实际限制。',-2],['找一个具体例子，按已知步骤试一试。',-1],['把具体信息和整体方向放在一起考虑。',0],['先寻找线索和可能的联系，再形成判断。',1],['先构想整体趋势与未来可能，再倒推需要什么。',2]]; }
    },
    TF: {
      settings: ['同事交来的成果需要修改','团队需要从几个方案中作选择','朋友来找你倾诉烦恼','大家一起分配一项共同任务','收到一份不太合心意的反馈','团队成员对分工有不同意见','朋友请你评价一个重要决定','需要在有限预算内选择方案','同事希望你协助处理误会','小组讨论如何分配共同资源','有人提出一个尚未验证的建议','你需要向伙伴解释一项取舍','合作成果没有达到预期','两位重要的人提出相反请求','制定一项会影响多人的规则','家人希望你支持他们的决定','面对需要快速处理的冲突','项目计划需要根据关系调整','有人要求你公开表达评价','需要拒绝一个不合理请求','处理一项涉及公平的争议','评价一位伙伴的长期表现'],
      prompts: ['比较不同做法的利弊','提出一个可执行的解决办法','决定怎样让相关的人参与','说明自己作出判断的依据','在目标和关系之间作出取舍'],
      choices: function () { return [['先按一致的原则和标准分析问题。',-2],['比较证据、利弊和可能带来的结果。',-1],['列清事实，也确认相关人的实际需要。',0],['先关注人的感受，再兼���实际后果。',1],['优先照顾关系和情绪，并寻找能被接受的方式。',2]]; }
    },
    JP: {
      settings: ['准备一次周末短途旅行','开始一个为期数周的学习计划','一周内出现了好几项待办事项','周六下午突然空出一段时间','原定预约临时取消','临时接到一项新任务','家庭聚会的安排发生变化','出门前计划突然被打乱','准备迎接一个行程紧凑的月份','计划完成一项长期个人目标','几个重要任务恰好安排在同一天','临时多出一段可以自由支配的时间','原先确定的活动需要改期','等待一个尚未确定的最终结果','和朋友共同安排一次出游','需要在期限前完成一份成果','一项熟悉的计划出现新选择','日常安排被突发事务打断','要在几个星期内完成多个阶段','一次出行的交通方式临时变化','重要会议的时间尚未最终确认','需要同时照顾工作和休息安排'],
      prompts: ['安排接下来的步骤','决定先做哪一部分','应对过程中出现的新情况','确定需要遵守的时间节点','决定要为变化保留多少空间'],
      choices: function () { return [['把事情拆成步骤，排好时间并逐项完成。',-2],['先排出优先次序，确认关键节点。',-1],['定好基本方向，同时留一个调整空间。',0],['先保留部分弹性，再根据情况安排。',1],['根据新情况灵活决定下一步，不必事先定死。',2]]; }
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var sections = { home: $('home'), quiz: $('quiz'), result: $('result') };
  var LAST_QUESTION_IDS_KEY = 'mbti-explore-last-question-ids';
  var selectedCount = 100, questions = [], answers = [], index = 0;
  var cachedQuestionPool = null;

  function normalizeQuestionText(value) {
    var text = String(value || '').toLowerCase();
    if (text.normalize) text = text.normalize('NFKC');
    return text.replace(/[\s\u2000-\u206F\u2E00-\u2E7F\u3000-\u303F\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65！？。，、；：.!?,;:"'()[\]{}<>“”‘’、]+/g, '');
  }

  function deduplicateBank(bank) {
    var seen = new Set(), unique = [];
    bank.forEach(function (question) {
      var key = question.d + ':' + normalizeQuestionText(question.q);
      if (!seen.has(key)) { seen.add(key); unique.push(question); }
    });
    return unique;
  }

  function shuffle(items) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = result[i]; result[i] = result[j]; result[j] = temp;
    }
    return result;
  }

  function previousIds() {
    try { var value = JSON.parse(localStorage.getItem(LAST_QUESTION_IDS_KEY) || '[]'); return new Set(Array.isArray(value) ? value : []); }
    catch (error) { return new Set(); }
  }

  function buildQuestionPool() {
    if (cachedQuestionPool) return cachedQuestionPool;
    var candidates = [];
    DIMENSION_KEYS.forEach(function (key) {
      var spec = BANK_DESIGN[key];
      spec.settings.forEach(function (setting, si) {
        spec.prompts.forEach(function (prompt, pi) {
          candidates.push({ d: key, id: key + '-' + si + '-' + pi, q: '在' + setting + '时，你通常会先' + prompt + '？', c: '情境：' + setting + '。请根据你真实、自然的反应作答。', o: spec.choices().map(function (option) { return [option[0], option[1]]; }) });
        });
      });
    });
    var unique = deduplicateBank(candidates);
    var invalid = unique.filter(function (q) {
      return q.o.length !== 5 || q.o.map(function (option) { return option[1]; }).join(',') !== '-2,-1,0,1,2' || new Set(q.o.map(function (option) { return normalizeQuestionText(option[0]); })).size !== q.o.length;
    });
    if (invalid.length) throw new Error('题目选项无效：' + invalid.map(function (q) { return q.q; }).join('；'));
    var pool = {};
    DIMENSION_KEYS.forEach(function (key) { pool[key] = unique.filter(function (q) { return q.d === key; }); });
    cachedQuestionPool = pool;
    return cachedQuestionPool;
  }

  function buildBank(count) {
    var pool = buildQuestionPool(), perDimension = count / DIMENSION_KEYS.length;
    if (!Number.isInteger(perDimension)) throw new Error('题量必须能被四个维度均分。');
    var last = previousIds(), selected = [];
    DIMENSION_KEYS.forEach(function (key) {
      var all = pool[key];
      if (all.length < perDimension) throw new Error(DIMS[key].name + '题目不足，无法生成测试。');
      var fresh = shuffle(all.filter(function (q) { return !last.has(q.id); }));
      var chosen = fresh.slice(0, perDimension);
      if (chosen.length < perDimension) {
        var usedBefore = shuffle(all.filter(function (q) { return last.has(q.id); }));
        chosen = chosen.concat(usedBefore.slice(0, perDimension - chosen.length));
      }
      if (chosen.length < perDimension) throw new Error(DIMS[key].name + '题目不足，无法均衡生成测试。');
      selected = selected.concat(chosen);
    });
    var result = shuffle(selected);
    try { localStorage.setItem(LAST_QUESTION_IDS_KEY, JSON.stringify(result.map(function (q) { return q.id; }))); }
    catch (error) { console.warn('无法保存上一轮题目记录：', error); }
    return result;
  }

  function go(view) { Object.values(sections).forEach(function (section) { section.classList.add('hidden'); }); view.classList.remove('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function choosePlan(count) {
    selectedCount = Number(count);
    document.querySelectorAll('.plan').forEach(function (button) {
      var active = Number(button.dataset.count) === selectedCount;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-checked', String(active));
    });
  }

  function startTest() {
    try { questions = buildBank(selectedCount); answers = Array(questions.length).fill(null); index = 0; renderQuestion(); go(sections.quiz); }
    catch (error) { console.error(error); window.alert(error.message || '题库暂时无法生成，请稍后重试。'); }
  }

  function renderQuestion() {
    var q = questions[index], dim = DIMS[q.d];
    $('counter').textContent = (index + 1) + ' / ' + questions.length;
    $('questionNumber').textContent = 'QUESTION ' + String(index + 1).padStart(2, '0');
    $('dimensionLabel').textContent = dim.name;
    $('questionText').textContent = q.q;
    $('contextText').textContent = q.c;
    $('progressFill').style.width = (((index + 1) / questions.length) * 100) + '%';
    var holder = $('choices');
    while (holder.firstChild) holder.removeChild(holder.firstChild);
    q.o.forEach(function (option, optionIndex) {
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'answer-option'; button.dataset.score = String(option[1]);
      button.setAttribute('aria-pressed', String(answers[index] === optionIndex));
      button.innerHTML = '<span class="choice-letter">' + String.fromCharCode(65 + optionIndex) + '</span><span></span>';
      button.lastElementChild.textContent = option[0];
      button.addEventListener('click', function () { answers[index] = optionIndex; renderQuestion(); });
      holder.appendChild(button);
    });
    $('prevBtn').disabled = index === 0;
    $('nextBtn').disabled = answers[index] === null;
    $('nextBtn').innerHTML = index === questions.length - 1 ? '查看结果' : '下一题';
  }

  function calculate() {
    var totals = { E:0, I:0, S:0, N:0, T:0, F:0, J:0, P:0 }, answered = { EI:0, SN:0, TF:0, JP:0 };
    questions.forEach(function (q, i) {
      if (answers[i] === null) return;
      var dim = DIMS[q.d], value = q.o[answers[i]][1]; answered[q.d]++;
      if (value < 0) totals[dim.a] += -value; else if (value > 0) totals[dim.b] += value;
    });
    var type = DIMENSION_KEYS.map(function (key) { var dim = DIMS[key]; return totals[dim.a] >= totals[dim.b] ? dim.a : dim.b; }).join('');
    return { totals: totals, answered: answered, type: type };
  }

  function percent(a, b) { return a + b ? Math.round(a / (a + b) * 100) : 50; }
  function renderHistory() {
    var entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch (error) { entries = []; }
    [$('historyList'), $('resultHistory')].filter(Boolean).forEach(function (node) {
      while (node.firstChild) node.removeChild(node.firstChild);
      entries.forEach(function (entry) { var p = document.createElement('p'); p.textContent = entry.date + ' · ' + entry.count + ' 题 · ' + entry.type; node.appendChild(p); });
    });
  }

  function saveHistory(type) {
    var entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch (error) { entries = []; }
    entries.unshift({ type: type, count: selectedCount, date: new Date().toLocaleDateString('zh-CN') });
    try { localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0, 10))); } catch (error) { console.warn('无法保存测试记录：', error); }
    renderHistory();
  }

  function showResult() {
    var result = calculate(), totals = result.totals, answered = result.answered, type = result.type;
    $('type').textContent = type;
    $('axes').innerHTML = DIMENSION_KEYS.map(function (key) { var dim = DIMS[key], value = percent(totals[dim.a], totals[dim.b]); return '<div class="axis-row"><div><span>' + dim.left + '</span><strong>' + value + '%</strong><span>' + dim.right + '</span></div><div class="axis-track"><i style="width:' + value + '%"></i></div></div>'; }).join('');
    $('report').innerHTML = DIMENSION_KEYS.map(function (key) { var dim = DIMS[key], preferred = totals[dim.a] >= totals[dim.b] ? dim.left : dim.right; return '<section class="report-section"><h3>' + dim.name + ' · ' + preferred + '</h3><p>本次在此维度回答了 ' + answered[key] + ' 题。</p></section>'; }).join('');
    saveHistory(type); go(sections.result);
  }

  document.querySelectorAll('.plan').forEach(function (button) { button.addEventListener('click', function () { choosePlan(button.dataset.count); }); });
  $('startBtn').addEventListener('click', startTest);
  $('nextBtn').addEventListener('click', function () {
    if (answers[index] === null) return;
    if (index < questions.length - 1) { index++; renderQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else showResult();
  });
  $('prevBtn').addEventListener('click', function () { if (index > 0) { index--; renderQuestion(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
  var exitBtn = $('exitBtn'); if (exitBtn) exitBtn.addEventListener('click', function () { go(sections.home); });
  var changePlanBtn = $('changePlanBtn'); if (changePlanBtn) changePlanBtn.addEventListener('click', function () { go(sections.home); });
  var retakeBtn = $('retakeBtn'); if (retakeBtn) retakeBtn.addEventListener('click', startTest);
  renderHistory();
})();
