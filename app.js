(() => {
  'use strict';

  const DIMS = {
    EI: { name: '精力来源', left: '外向 E', right: '内向 I', a: 'E', b: 'I' },
    SN: { name: '信息偏好', left: '实感 S', right: '直觉 N', a: 'S', b: 'N' },
    TF: { name: '判断方式', left: '思考 T', right: '情感 F', a: 'T', b: 'F' },
    JP: { name: '生活节奏', left: '判断 J', right: '感知 P', a: 'J', b: 'P' }
  };
  const DIMENSION_KEYS = Object.keys(DIMS);

  const BANK_DESIGN = {
    EI: {
      settings:['参加朋友的生日聚会','加入一个刚成立的兴趣小组','和同事一起推进新项目','在周末安排一段自由时间','独自到陌生城市旅行','参加一门需要互动的课程','在社区活动中认识新邻居','刚进入一个新的工作团队','忙碌一天后终于回到家','准备向别人介绍一个新点子','参加多人合作的游戏','和朋友一起筹备一次出游','在等待时遇到熟悉的人','与一群人共同完成志愿活动','参加一场主题分享会','和伙伴讨论接下来的计划'],
      prompts:['开始参与眼前的事情','理清自己对这件事的想法','认识并了解周围的人','遇到卡住的地方时找到办法','决定接下来把时间用在哪里'],
      choices:()=>[
        ['主动和身边的人聊起来，边交流边行动。',-2],
        ['先找一两个人交换想法，再加入行动。',-1],
        ['先听听大家的意见，也留时间自己整理。',0],
        ['先独自想清楚，再挑合适的时候沟通。',1],
        ['先安静处理自己的部分，之后再决定是否分享。',2]
      ]
    },
    SN: {
      settings:['第一次尝试制作一道新菜','挑选一门从未接触过的课程','参观一场陌生主题的展览','接到一项做法不熟悉的任务','听一场关于新领域的分享','开始学习一个复杂概念','购买一件需要长期使用的物品','读一篇内容较长的文章','探索一片没去过的街区','开始一种新的休闲爱好','研究一项刚推出的工具','规划如何改善家里的收纳','了解一个陌生的文化习俗','整理一份零散的资料','参加一次自然观察活动','为一个新问题寻找解决思路'],
      prompts:['判断从哪里开始最合适','决定哪些信息最值得关注','理解眼前材料的整体内容','看出细节之间有什么联系','考虑这件事还可能发展出什么'],
      choices:()=>[
        ['先核对眼前的事实、细节和实际限制。',-2],
        ['找一个具体例子，按已知步骤试一试。',-1],
        ['把具体信息和整体方向放在一起考虑。',0],
        ['先寻找线索和可能的联系，再形成判断。',1],
        ['先构想整体趋势与未来可能，再倒推需要什么。',2]
      ]
    },
    TF: {
      settings:['同事交来的成果需要修改','团队需要从几个方案中作选择','朋友来找你倾诉烦恼','大家一起分配一项共同任务','收到一份不太合心意的反馈','需要解决一个持续存在的小矛盾','为项目选择优先投入方向','帮助他人处理一件棘手的事情','讨论怎样分配有限资源','对重要约定提出调整建议','评价一项反复出现的问题','为活动安排主要负责人','面对两种都难以舍弃的选择','整理一份意见冲突的记录','决定是否坚持原定规则','判断一项方案是否值得继续'],
      prompts:['比较不同做法的利弊','提出一个可执行的解决办法','决定怎样让相关的人参与','说明自己作出判断的依据','在目标和关系之间作出取舍'],
      choices:()=>[
        ['先按一致的原则和标准分析问题。',-2],
        ['比较证据、利弊和可能带来的结果。',-1],
        ['列清事实，也确认相关人的实际需要。',0],
        ['先了解每个人的顾虑，再商量可接受的办法。',1],
        ['优先考虑关系与个人价值，再一起确定方向。',2]
      ]
    },
    JP: {
      settings:['准备一次周末短途旅行','开始一个为期数周的学习计划','一周内出现了好几项待办事项','周六下午突然空出一段时间','原定预约临时取消','需要整理近期积累的材料','计划一次家庭聚餐','重新安排变动的工作日程','准备参加一个重要活动','处理一段时间内的杂事','决定如何使用休闲日','调整一个已经启动的项目','安排一次需要准备的出行','面对突然增加的新任务','整理长期使用的生活空间','应对一周内不断变化的安排'],
      prompts:['安排接下来的步骤','决定先做哪一部分','应对过程中出现的新情况','确定需要遵守的时间节点','决定要为变化保留多少空间'],
      choices:()=>[
        ['把事情拆成步骤，排好时间并逐项完成。',-2],
        ['先排出优先次序，确认关键节点。',-1],
        ['定好基本方向，同时留一个调整空间。',0],
        ['先保留部分弹性，再根据情况安排。',1],
        ['根据新情况灵活决定下一步，不必事先定死。',2]
      ]
    }
  };

  const $ = id => document.getElementById(id);
  const sections = { home:$('home'), quiz:$('quiz'), result:$('result') };
  const LAST_QUESTION_IDS_KEY = 'mbti-explore-last-question-ids';
  let selectedCount = 100, questions = [], answers = [], index = 0;
  let cachedQuestionPool = null;

  function normalizeQuestionText(value) {
    return String(value || '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
  }
  function deduplicateBank(bank) {
    const seen = new Set(), unique = [], duplicates = [];
    bank.forEach(question => {
      const key = `${question.d}:${normalizeQuestionText(question.q)}`;
      if (seen.has(key)) duplicates.push(question);
      else { seen.add(key); unique.push(question); }
    });
    return { unique, duplicates };
  }
  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function previousIds() {
    try {
      const value = JSON.parse(localStorage.getItem(LAST_QUESTION_IDS_KEY) || '[]');
      return new Set(Array.isArray(value) ? value : []);
    } catch { return new Set(); }
  }
  function buildQuestionPool() {
    if (cachedQuestionPool) return cachedQuestionPool;
    const candidates = [];
    DIMENSION_KEYS.forEach(key => {
      const spec = BANK_DESIGN[key];
      spec.settings.forEach((setting, si) => spec.prompts.forEach((prompt, pi) => {
        const q = `在${setting}时，你通常会先${prompt}？`;
        candidates.push({
          d:key,
          id:`${key}-${si}-${pi}`,
          q,
          c:`情境：${setting}。请根据你真实、自然的反应作答。`,
          o:spec.choices().map(([label, score]) => [label, score])
        });
      }));
    });
    const { unique, duplicates } = deduplicateBank(candidates);
    const invalid = unique.filter(q =>
      q.o.length !== 5 ||
      q.o.map(option => option[1]).join(',') !== '-2,-1,0,1,2' ||
      new Set(q.o.map(option => normalizeQuestionText(option[0]))).size !== q.o.length
    );
    if (invalid.length) throw new Error(`题目选项无效：${invalid.map(q => q.q).join('；')}`);
    cachedQuestionPool = Object.fromEntries(DIMENSION_KEYS.map(key => [key, unique.filter(q => q.d === key)]));
    const counts = Object.fromEntries(DIMENSION_KEYS.map(key => [key, cachedQuestionPool[key].length]));
    console.info(`[题库去重]候选${candidates.length}道，保留${unique.length}道，合并${duplicates.length}道相同题目。各维度保留数：`, counts);
    return cachedQuestionPool;
  }
  function buildBank(count) {
    const pool = buildQuestionPool();
    const perDimension = count / DIMENSION_KEYS.length;
    if (!Number.isInteger(perDimension)) throw new Error('题量必须能被四个维度均分。');
    const last = previousIds(), selected = [];
    DIMENSION_KEYS.forEach(key => {
      const all = pool[key];
      if (all.length < 50) throw new Error(`${DIMS[key].name}去重后仅有 ${all.length} 道题，200 题计划至少需要每个维度 50 道。`);
      const fresh = shuffle(all.filter(q => !last.has(q.id)));
      const chosen = fresh.slice(0, perDimension);
      if (chosen.length < perDimension) {
        const usedBefore = shuffle(all.filter(q => last.has(q.id)));
        chosen.push(...usedBefore.slice(0, perDimension - chosen.length));
      }
      if (chosen.length < perDimension) throw new Error(`${DIMS[key].name}题目不足，无法均衡生成 ${count} 题测试。`);
      selected.push(...chosen);
    });
    const result = shuffle(selected);
    try { localStorage.setItem(LAST_QUESTION_IDS_KEY, JSON.stringify(result.map(q => q.id))); }
    catch (error) { console.warn('无法保存上一轮题目记录：', error); }
    return result;
  }
  function go(view) {
    Object.values(sections).forEach(section => section.classList.add('hidden'));
    view.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function choosePlan(count) {
    selectedCount = Number(count);
    document.querySelectorAll('.plan').forEach(button => {
      const active = Number(button.dataset.count) === selectedCount;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-checked', String(active));
    });
  }
  function startTest() {
    try {
      questions = buildBank(selectedCount);
      answers = Array(questions.length).fill(null);
      index = 0;
      renderQuestion();
      go(sections.quiz);
    } catch (error) {
      console.error(error);
      window.alert(error.message || '题库暂时无法生成，请稍后重试。');
    }
  }
  function renderQuestion() {
    const q = questions[index], dim = DIMS[q.d];
    $('counter').textContent = `${index + 1} / ${questions.length}`;
    $('questionNumber').textContent = `QUESTION ${String(index + 1).padStart(2, '0')}`;
    $('dimensionLabel').textContent = dim.name;
    $('questionText').textContent = q.q;
    $('contextText').textContent = q.c;
    $('progressFill').style.width = `${((index + 1) / questions.length) * 100}%`;
    const holder = $('choices');
    holder.replaceChildren();
    q.o.forEach(([label, score], optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-option';
      button.dataset.score = String(score);
      button.setAttribute('aria-pressed', String(answers[index] === optionIndex));
      button.innerHTML = `<span class="choice-letter">${String.fromCharCode(65 + optionIndex)}</span><span></span>`;
      button.lastElementChild.textContent = label;
      button.addEventListener('click', () => { answers[index] = optionIndex; renderQuestion(); });
      holder.append(button);
    });
    $('prevBtn').disabled = index === 0;
    $('nextBtn').disabled = answers[index] === null;
    $('nextBtn').innerHTML = index === questions.length - 1 ? '查看结果' : '下一题';
  }
  function calculate() {
    const totals = { E:0, I:0, S:0, N:0, T:0, F:0, J:0, P:0 };
    const answered = { EI:0, SN:0, TF:0, JP:0 };
    questions.forEach((q, i) => {
      if (answers[i] === null) return;
      const dim = DIMS[q.d], value = q.o[answers[i]][1];
      answered[q.d]++;
      if (value < 0) totals[dim.a] += -value;
      else if (value > 0) totals[dim.b] += value;
    });
    const type = DIMENSION_KEYS.map(key => {
      const dim = DIMS[key];
      return totals[dim.a] >= totals[dim.b] ? dim.a : dim.b;
    }).join('');
    return { totals, answered, type };
  }
  function percent(a, b) { return a + b ? Math.round(a / (a + b) * 100) : 50; }
  function renderHistory() {
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch { entries = []; }
    [ $('historyList'), $('resultHistory') ].filter(Boolean).forEach(node => {
      node.replaceChildren(...entries.map(entry => {
        const p = document.createElement('p');
        p.textContent = `${entry.date} · ${entry.count} 题 · ${entry.type}`;
        return p;
      }));
    });
  }
  function saveHistory(type) {
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch { entries = []; }
    entries.unshift({ type, count:selectedCount, date:new Date().toLocaleDateString('zh-CN') });
    try { localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0, 10))); } catch (error) { console.warn('无法保存测试记录：', error); }
    renderHistory();
  }
  function showResult() {
    const { totals, answered, type } = calculate();
    $('type').textContent = type;
    $('axes').innerHTML = DIMENSION_KEYS.map(key => {
      const dim = DIMS[key], value = percent(totals[dim.a], totals[dim.b]);
      return `<div class="axis-row"><div><span>${dim.left}</span><strong>${value}%</strong><span>${dim.right}</span></div><div class="axis-track"><i style="width:${value}%"></i></div></div>`;
    }).join('');
    const paragraphs = DIMENSION_KEYS.map(key => {
      const dim = DIMS[key], preferred = totals[dim.a] >= totals[dim.b] ? dim.left : dim.right;
      return `<section class="report-section"><h3>${dim.name} · ${preferred}</h3><p>本次在此维度回答了 ${answered[key]} 题。</p></section>`;
    }).join('');
    $('report').innerHTML = paragraphs;
    saveHistory(type);
    go(sections.result);
  }

  document.querySelectorAll('.plan').forEach(button => button.addEventListener('click', () => choosePlan(button.dataset.count)));
  $('startBtn').addEventListener('click', startTest);
  $('nextBtn').addEventListener('click', () => {
    if (answers[index] === null) return;
    if (index < questions.length - 1) { index++; renderQuestion(); window.scrollTo({ top:0, behavior:'smooth' }); }
    else showResult();
  });
  $('prevBtn').addEventListener('click', () => { if (index > 0) { index--; renderQuestion(); window.scrollTo({ top:0, behavior:'smooth' }); } });
  $('exitBtn')?.addEventListener('click', () => go(sections.home));
  $('changePlanBtn')?.addEventListener('click', () => go(sections.home));
  $('retakeBtn')?.addEventListener('click', startTest);
  renderHistory();
})();
