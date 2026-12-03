(function () {
  'use strict';

  if (!window.Object || !Object.fromEntries) {
    Object.fromEntries = function (entries) {
      var result = {};
      entries.forEach(function (entry) { result[entry[0]] = entry[1]; });
      return result;
    };
  }
  if (!window.queueMicrotask) window.queueMicrotask = function (callback) { window.setTimeout(callback, 0); };
  if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    for (var i = 0; i < arguments.length; i++) this.appendChild(arguments[i]);
  };

  var DIMS = {
    EI: { name: '精力來源', left: '外向 E', right: '內向 I', a: 'E', b: 'I' },
    SN: { name: '資訊偏好', left: '實感 S', right: '直覺 N', a: 'S', b: 'N' },
    TF: { name: '判斷方式', left: '思考 T', right: '情感 F', a: 'T', b: 'F' },
    JP: { name: '生活節奏', left: '判斷 J', right: '感知 P', a: 'J', b: 'P' }
  };
  var DIMENSION_KEYS = Object.keys(DIMS);
  var CHOICES = {
    EI: [['先和身邊的人交流，在互動中理清想法。',-2],['先找一位熟悉的人交換意見。',-1],['視當時狀態，交流與安靜都可以。',0],['先獨自整理想法，再找人討論。',1],['先留一段獨處時間，想清楚後再分享。',2]],
    SN: [['先核對眼前的事實、細節和實際限制。',-2],['找一個具體例子，按已知步驟試一試。',-1],['同時留意具體資訊和整體方向。',0],['從資訊之間的關聯推想整體意義。',1],['先探索可能性與未來可能的發展。',2]],
    TF: [['先按一致的原則和標準分析問題。',-2],['比較證據、利弊和可能帶來的結果。',-1],['列清事實，也確認相關人的實際需要。',0],['理解每個人的感受，再尋找可行做法。',1],['優先照顧關係與每個人的具體處境。',2]],
    JP: [['把事情拆成步驟，排好時間並逐項完成。',-2],['先排出優先次序，確認關鍵節點。',-1],['訂好基本方向，並保留一些調整空間。',0],['依進展調整做法，不急著定下所有細節。',1],['保留多種可能，等新情況出現再決定。',2]]
  };
  var $ = function (id) { return document.getElementById(id); };
  var sections = { home: $('home'), quiz: $('quiz'), result: $('result') };
  var selectedCount = 340, questions = [], answers = [], index = 0;
  var questionBank = window.MBTI_QUESTION_BANK || [];
  var questionPool = null;

  function normalizeQuestionText(value) {
    var text = String(value || '').toLowerCase();
    if (text.normalize) text = text.normalize('NFKC');
    return text.replace(/[\s\u2000-\u206F\u2E00-\u2E7F\u3000-\u303F\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65！？。，、；：.!?,;:"'()[\]{}<>“”‘’、]+/g, '');
  }

  function buildQuestionPool() {
    if (questionPool) return questionPool;
    if (questionBank.length !== 340) throw new Error('固定題庫必須正好包含 340 道題目，目前有 ' + questionBank.length + ' 道。');
    var seen = Object.create(null), counts = { EI: 0, SN: 0, TF: 0, JP: 0 };
    questionPool = questionBank.map(function (source) {
      if (!DIMS[source.d] || !source.q || seen[normalizeQuestionText(source.q)]) throw new Error('題庫包含無效或重複題目：' + (source.q || '（空白）'));
      seen[normalizeQuestionText(source.q)] = true;
      counts[source.d]++;
      return { d: source.d, id: source.id, q: source.q, c: source.c, o: CHOICES[source.d].map(function (option) { return option.slice(); }) };
    });
    DIMENSION_KEYS.forEach(function (key) {
      if (counts[key] !== 85) throw new Error(DIMS[key].name + '必須正好有 85 道題目，目前有 ' + counts[key] + ' 道。');
    });
    return questionPool;
  }

  function buildBank(count) {
    var bank = buildQuestionPool();
    if (count !== bank.length) throw new Error('題庫固定為 340 道，請完整作答，不會抽題或打亂順序。');
    return bank.slice();
  }

  function go(view) { Object.values(sections).forEach(function (section) { section.classList.add('hidden'); }); view.classList.remove('hidden'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function choosePlan(count) {
    selectedCount = Number(count);
    document.querySelectorAll('.plan').forEach(function (button) {
      var active = Number(button.dataset.count) === selectedCount;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-checked', String(active));
    });
    $('startBtn').innerHTML = '開始完整 340 題測驗 <span>→</span>';
  }

  function startTest() {
    try { questions = buildBank(selectedCount); answers = Array(questions.length).fill(null); index = 0; renderQuestion(); go(sections.quiz); }
    catch (error) { console.error(error); window.alert(error.message || '題庫暫時無法載入，請稍後重試。'); }
  }
  function renderQuestion() {
    var q = questions[index], dim = DIMS[q.d];
    $('counter').textContent = (index + 1) + ' / ' + questions.length;
    $('questionNumber').textContent = 'QUESTION ' + String(index + 1).padStart(3, '0');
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
    $('nextBtn').innerHTML = index === questions.length - 1 ? '查看結果' : '下一題';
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
      entries.forEach(function (entry) { var p = document.createElement('p'); p.textContent = entry.date + ' · ' + entry.count + ' 題 · ' + entry.type; node.appendChild(p); });
    });
  }
  function saveHistory(type) {
    var entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch (error) { entries = []; }
    entries.unshift({ type: type, count: selectedCount, date: new Date().toLocaleDateString('zh-TW') });
    try { localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0, 10))); } catch (error) { console.warn('無法保存測試記錄：', error); }
    renderHistory();
  }
  function showResult() {
    var result = calculate(), totals = result.totals, answered = result.answered, type = result.type;
    $('type').textContent = type;
    $('axes').innerHTML = DIMENSION_KEYS.map(function (key) { var dim = DIMS[key], value = percent(totals[dim.a], totals[dim.b]); return '<div class="axis-row"><div><span>' + dim.left + '</span><strong>' + value + '%</strong></div><div class="axis-track"><span style="width:' + value + '%"></span></div><div><span>' + dim.right + '</span><strong>' + (100 - value) + '%</strong></div></div>'; }).join('');
    $('reportBadge').textContent = selectedCount + ' 道題目';
    $('report').innerHTML = DIMENSION_KEYS.map(function (key) { var dim = DIMS[key], preferred = totals[dim.a] >= totals[dim.b] ? dim.left : dim.right; return '<section class="report-section"><h3>' + dim.name + '</h3><p>你在 ' + answered[key] + ' 道不同情境中，整體較常選擇「' + preferred + '」一側。這是本次回答呈現的偏好傾向，並不代表你在所有場合都會採取相同做法。</p></section>'; }).join('');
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
