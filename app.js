(() => {
  'use strict';

  const DIMS = {
    EI: { name: '精力来源', left: '外向 E', right: '内向 I', a: 'E', b: 'I' },
    SN: { name: '信息偏好', left: '实感 S', right: '直觉 N', a: 'S', b: 'N' },
    TF: { name: '判断方式', left: '思考 T', right: '情感 F', a: 'T', b: 'F' },
    JP: { name: '生活节奏', left: '判断 J', right: '感知 P', a: 'J', b: 'P' }
  };
  const TYPE_NAMES = {
    ISTJ:'物流师', ISFJ:'守卫者', INFJ:'提倡者', INTJ:'建筑师', ISTP:'鉴赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家', ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  const TYPE_TAGLINES = {
    ISTJ:'认真负责，重视可靠与秩序', ISFJ:'体贴细致，珍视稳定与关怀', INFJ:'富有洞察，关注意义与成长', INTJ:'独立长远，善于规划与改进',
    ISTP:'冷静务实，偏爱动手探索', ISFP:'温和敏锐，珍惜体验与真实', INFP:'理想真诚，重视内在价值', INTP:'好奇理性，喜欢理解原理',
    ESTP:'灵活果断，擅长应对当下', ESFP:'热情友善，享受现场体验', ENFP:'热忱开放，乐于探索可能', ENTP:'机敏好奇，喜欢挑战想法',
    ESTJ:'务实高效，善于组织推进', ESFJ:'热心协作，关注群体需要', ENFJ:'善于共情，乐于鼓舞他人', ENTJ:'目标清晰，擅长统筹资源'
  };
  const COPY = {
    EI: {
      E:['你常在互动、表达和外界反馈中获得启动感。交流可以帮助你展开思路、建立联系；这不意味着你必须喜欢所有社交。','主动开启交流、分享想法、在协作中快速获得反馈。','忙于回应外界时，留意自己是否也需要一段安静时间。','下次做重要决定前，试试先用几分钟独自整理，再与人讨论。'],
      I:['你往往需要先有安静空间来整理感受和想法，再决定如何表达。独处有助于恢复，但并不代表不重视关系或不擅长合作。','深入专注、独立思考、认真倾听并观察细节。','长时间只在心中推演时，适时说出尚未完善的想法。','在熟悉的场合主动分享一个正在思考的问题，观察交流如何帮助你。']
    },
    SN: {
      S:['你更容易先注意到具体事实、可验证的信息和眼前经验。熟悉的例子与明确步骤，常能帮助你把事情稳稳落地。','观察细节、积累经验、核实信息并落实行动。','关注细节时，也可以留意这些信息共同指向的长期趋势。','学习新事物时，先抓住实际例子，再用一句话总结背后的规律。'],
      N:['你常从整体、关联和可能性开始理解信息，喜欢把眼前线索延伸成新的方向。想象与概念能够为你打开选择空间。','发现联系、构想方向、提出新角度和未来可能。','点子很多时，选一个最值得验证的可能，安排一个小步骤。','遇到新想法时，同时写下一个实际例子和一个可执行的验证方法。']
    },
    TF: {
      T:['做判断时，你往往先看事实、原则、标准和方案的逻辑后果。你在意公平与清晰，也可以在作决定时主动纳入人的实际感受。','分析利弊、厘清标准、直接解决问题并保持一致。','讨论对错或效率时，也确认决定会怎样影响相关的人。','下次提出建议时，先说明共同目标，再讲清事实与改进办法。'],
      F:['做判断时，你通常会考虑人的感受、价值和关系影响。理解每个人的需要，有助于找到更容易被接受、也更符合内心的方案。','理解他人、建立共识、照顾价值与关系中的需要。','照顾他人期待时，也明确表达自己的边界和真实意见。','遇到分歧时，先说出共同在意的事，再一起比较不同方案。']
    },
    JP: {
      J:['你更愿意先确认方向、安排步骤，并通过完成计划获得踏实感。明确的节点能帮助你推进重要任务。','规划先后、设定节点、持续推进并完成收尾。','计划需要服务于目标；遇到新信息时，为调整留出空间。','为近期计划预留一个弹性时段，看看它能否减少临时压力。'],
      P:['你倾向于保留选择空间，在行动中根据新信息调整方向。灵活探索有助于发现意料之外的机会。','适应变化、探索选项、根据现场情况灵活应对。','选项过多时，设一个轻量的检查点，帮助自己及时收束。','给一个开放任务设定最小下一步，而不是一次规划全部过程。']
    }
  };

  // Each response is a distinct action, not a level on a left/right scale. score: -2/-1 favors
  // the first letter of that dimension; +1/+2 favors the second; 0 represents a genuinely mixed choice.
  const SCENARIOS = {
    EI: [
      { q:'一个人周末空出了一整天，你最想怎么安排？', c:'想象没有必须完成的事情。', o:[['约朋友出门，边走边聊近况。',-2],['参加朋友组织的小聚或活动。',-1],['白天和人见面，晚上留给自己。',0],['在家看书、做饭或听音乐。',1],['独自去公园散步，安静充电。',2]] },
      { q:'到了一个不太熟悉的聚会，你通常会怎么做？', c:'按自己最自然的反应选择。', o:[['主动介绍自己，很快加入大家的聊天。',-2],['先找一两个人聊起来。',-1],['跟熟人待一会儿，再看看现场情况。',0],['先观察气氛，等别人开启话题。',1],['待一阵后找个安静角落休息。',2]] },
      { q:'遇到一个有趣的新想法，你更可能怎样处理？', c:'比如刚想到一次旅行或一个新计划。', o:[['马上找人聊，边说边把想法展开。',-2],['发消息问朋友要不要一起尝试。',-1],['先简单记下来，之后再决定要不要分享。',0],['自己查资料、想清楚后再告诉别人。',1],['先独自琢磨一阵，形成自己的看法。',2]] },
      { q:'完成一项忙碌的任务后，哪种休息最让你恢复？', c:'选你通常真正会去做的事。', o:[['约人吃饭聊天，分享今天发生的事。',-2],['和朋友一起做点轻松的活动。',-1],['和人短暂交流，然后自己休息。',0],['一个人做喜欢的事，不安排见面。',1],['独处、少说话，让脑子彻底安静下来。',2]] },
      { q:'团队讨论一个新项目时，你通常怎样贡献想法？', c:'没有唯一正确的参与方式。', o:[['主动抛出想法，现场和大家一起完善。',-2],['先说一个初步意见，再听大家反馈。',-1],['讨论中发言，讨论后再补充想法。',0],['先听完信息，整理好后再表达。',1],['会后单独提交经过思考的完整建议。',2]] },
      { q:'去陌生城市旅行时，你更享受哪种体验？', c:'考虑旅行中让你感觉有精神的时刻。', o:[['和当地人或旅伴聊天，听他们推荐。',-2],['结伴逛热闹街区，一路分享发现。',-1],['有时结伴、有时分头自由活动。',0],['自己慢慢逛，按兴趣停下来观察。',1],['一个人走熟悉节奏，安静感受城市。',2]] },
      { q:'你想学一项新技能时，通常怎么开始？', c:'例如烘焙、摄影、运动或一门软件。', o:[['找伙伴一起学，边练边讨论。',-2],['参加小组课程，在互动中练习。',-1],['先自己试，再找人交流问题。',0],['先看教程独立练习，有问题再请教。',1],['先独自研究资料，掌握后再展示成果。',2]] },
      { q:'面对一段空闲时间，你更喜欢怎样度过？', c:'想想结束后哪种状态让你更满足。', o:[['约几位朋友见面，做些热闹的事。',-2],['和熟人一起吃饭或散步。',-1],['和人相处与独处时间各占一半。',0],['留在自己的空间，做一件喜欢的事。',1],['独自待着，不被打扰地恢复精力。',2]] }
    ],
    SN: [
      { q:'第一次做一道新菜，你会怎样开始？', c:'选你最可能采用的做法。', o:[['按食谱的分量和步骤逐项操作。',-2],['找一个可靠的示范视频照着做。',-1],['先看食谱，再按手边食材稍作调整。',0],['理解做法后凭感觉组合食材。',1],['想象新口味，自由尝试自己的配方。',2]] },
      { q:'选一门从未接触过的课程时，你先看什么？', c:'注意你最先想获得的信息。', o:[['课程大纲、练习内容和学习要求。',-2],['学员评价和具体的课程案例。',-1],['课程内容与未来用途都了解一下。',0],['课程的核心理念和可能拓展方向。',1],['这门课能带来的新领域和新可能。',2]] },
      { q:'参观一个陌生的地方，你会注意什么？', c:'想象你在现场自然会关注的细节。', o:[['建筑、陈列和具体物品的细节。',-2],['导览信息与每个展品的来历。',-1],['展品细节以及它们之间的联系。',0],['整个展览想表达的主题。',1],['它让你联想到的未来或其他可能。',2]] },
      { q:'收到一项不熟悉的工作任务，你先做什么？', c:'没有时间压力时按通常做法作答。', o:[['确认要求、资料和交付标准。',-2],['找以前做过的样例作参考。',-1],['先弄清具体要求，再想整体方案。',0],['先思考任务背后的目标和关联。',1],['设想一个更有创意或长远的做法。',2]] },
      { q:'朋友讲述一次旅行，你最想听到什么？', c:'留意最吸引你的内容。', o:[['去了哪些地方、怎么到达、天气如何。',-2],['当天发生的趣事和具体经历。',-1],['既想听故事，也想知道旅行的意义。',0],['这次旅行带来的新想法和感受。',1],['它如何改变朋友对未来的想象。',2]] },
      { q:'学习一个复杂概念时，哪种材料最能帮到你？', c:'选择你最容易理解的入口。', o:[['按顺序讲清楚的事实与定义。',-2],['一个真实、具体的应用例子。',-1],['例子、图解和整体说明结合起来。',0],['概念之间的关联图和核心原理。',1],['能解释多种现象的整体理论。',2]] },
      { q:'买一件日常用品时，你通常怎样比较？', c:'以你最近一次类似选择为参考。', o:[['核对尺寸、材质、功能和参数。',-2],['看实际使用评价和耐用反馈。',-1],['比较实际表现，也考虑长期用途。',0],['想它能否适配不同场景和需求。',1],['关注设计理念以及未来可能的用途。',2]] },
      { q:'阅读一篇文章时，什么最容易吸引你？', c:'选你通常会记住的内容。', o:[['准确的数据、事实和具体过程。',-2],['清楚的案例和可复用的经验。',-1],['案例如何支持文章的整体观点。',0],['作者提出的新观点和关联。',1],['文章打开的全新问题和可能性。',2]] }
    ],
    TF: [
      { q:'同事的工作出现问题，你会怎样给反馈？', c:'选择你最自然的第一步。', o:[['直接指出事实和标准，说明怎么修正。',-2],['列出问题影响与可执行的改进步骤。',-1],['先确认情况，再选择合适的反馈方式。',0],['先肯定努力，再温和地讨论需要调整处。',1],['先了解对方感受，商量彼此都能接受的办法。',2]] },
      { q:'团队要在两个方案中做决定，你会先比较什么？', c:'两种方案都可以实现目标。', o:[['哪种更符合统一标准和证据。',-2],['哪种成本、风险和效果更合理。',-1],['把实际效果和相关人的需要一起列出。',0],['哪种更能照顾合作关系和团队感受。',1],['哪种更符合团队共同珍视的价值。',2]] },
      { q:'朋友向你倾诉烦恼时，你通常怎样回应？', c:'选最像你第一反应的做法。', o:[['帮他把问题拆开，找出解决步骤。',-2],['一起分析有哪些选择和可能后果。',-1],['先问他想要建议还是只想被倾听。',0],['先听完并回应他的感受，再讨论办法。',1],['陪伴和理解他的处境，让他感到被支持。',2]] },
      { q:'安排一项大家都想参与的任务时，你会怎么分配？', c:'需要兼顾任务质量与合作体验。', o:[['根据能力和标准，分配最合适的人选。',-2],['按经验、时间和任务要求公平分工。',-1],['先明确工作需要，再听大家的意愿。',0],['尽量考虑成员兴趣与合作感受。',1],['和大家讨论，让分工兼顾每个人的成长。',2]] },
      { q:'你发现一条规则对某个人造成了不便，会怎样做？', c:'规则本身目前仍在执行。', o:[['按一致标准执行，避免因人而异。',-2],['确认规则目的和实际影响，再按程序处理。',-1],['同时核查规则要求与个人具体情况。',0],['先了解当事人的处境，再寻求合适解释。',1],['考虑是否有更体贴且公平的处理方式。',2]] },
      { q:'收到一份不太合心意的礼物，你会怎么回应？', c:'关注当下你更自然的表达。', o:[['坦诚表达真实想法，不制造误会。',-2],['礼貌感谢，同时说明自己实际需要。',-1],['先感谢心意，再看是否需要沟通。',0],['重点回应对方花的心思和用意。',1],['先让对方感受到被珍惜，再私下处理礼物。',2]] },
      { q:'讨论一个有争议的话题时，你最重视什么？', c:'设想大家观点不同但愿意交流。', o:[['论据是否准确，推理是否一致。',-2],['结论能否经得起事实和反例检验。',-1],['把证据、价值和实际影响都摆出来。',0],['不同立场的人是否都能被认真倾听。',1],['讨论能否增进理解并尊重彼此价值。',2]] },
      { q:'要拒绝一个请求时，你通常怎样说？', c:'这次你确实没有余力答应。', o:[['清楚说明不能答应的原因和边界。',-2],['简洁拒绝，并提供可行的替代信息。',-1],['说明现实限制，也确认对方的需要。',0],['先表达理解，再温和地说明做不到。',1],['认真照顾对方感受，同时诚实说明自己的边界。',2]] }
    ],
    JP: [
      { q:'有一项没有截止日期的个人计划，你会怎么开始？', c:'例如整理房间、学一项技能或准备旅行。', o:[['先定日期和步骤，按计划完成。',-2],['列出清单，完成一项勾掉一项。',-1],['先规划关键部分，其余看进度安排。',0],['先做感兴趣的部分，再逐步安排后续。',1],['不设固定顺序，想到合适时就推进。',2]] },
      { q:'旅行前你会怎样准备行程？', c:'想象一次有几天时间的自由行。', o:[['提前订好交通、住宿和每日行程。',-2],['确定主要景点与时间，留少量空档。',-1],['订好必要项目，其他安排保留弹性。',0],['只选几个想去的地方，到时再决定。',1],['不设固定路线，跟着现场兴趣探索。',2]] },
      { q:'一周里同时有几件待办事项，你会怎么处理？', c:'这些任务都重要，但时间可以协调。', o:[['排好优先级和时间，逐项按期完成。',-2],['先列清单，再按既定顺序推进。',-1],['安排重要节点，同时留意新的变化。',0],['先处理当下最有动力的一项。',1],['根据每天情况灵活挑选要做的事情。',2]] },
      { q:'周六下午突然空出来，你更可能怎么安排？', c:'不用迁就既有约定。', o:[['立刻选定一件事并安排好时间。',-2],['从清单里挑一件计划好的事情。',-1],['看天气和状态，在几个想法中选择。',0],['临时约人或尝试刚想到的活动。',1],['不预先安排，走到哪算哪。',2]] },
      { q:'项目方向临时有变化，你会怎么应对？', c:'变化来自新的、有用的信息。', o:[['先更新计划和时间表，再继续执行。',-2],['确认影响，调整相关步骤和负责人。',-1],['保留原目标，重新安排可变部分。',0],['先试新方向，边做边观察效果。',1],['把变化当作机会，开放探索新方案。',2]] },
      { q:'预约了一天办几件事，某一项临时取消，你会怎样？', c:'当天还有可自由支配的时间。', o:[['重新排好日程，把空出的时间补上安排。',-2],['按顺序完成其他计划中的事情。',-1],['保留大致安排，也看看有没有新需求。',0],['换成当时更想做的另一件事。',1],['享受计划外的空闲，不急着填满时间。',2]] },
      { q:'开始一项长期目标时，你通常怎样保持进度？', c:'例如健身、存钱或学习。', o:[['拆成阶段目标和固定日程来执行。',-2],['记录进度，定期检查是否按计划完成。',-1],['设一个方向和检查点，按情况调整。',0],['用多种方式尝试，保留有效的做法。',1],['跟随兴趣和机会，边体验边决定目标。',2]] },
      { q:'朋友临时提出一个有趣的邀约，你通常怎么决定？', c:'当时没有必须完成的紧急任务。', o:[['先看当天计划，除非改好安排否则不动。',-2],['确认时间后，调整原本的计划再答复。',-1],['比较邀约和现有安排，再决定怎么协调。',0],['觉得有趣就答应，之后再安排其他事情。',1],['马上接受新提议，享受临时变化。',2]] }
    ]
  };

  const $ = id => document.getElementById(id);
  const sections = { home: $('home'), quiz: $('quiz'), result: $('result') };
  let selectedCount = 100, questions = [], answers = [], index = 0, currentType = '';

  function buildBank(count) {
    const dimensions = ['EI','SN','TF','JP'];
    const bank = [];
    for (let i=0; i<count; i++) {
      const dim = dimensions[i % dimensions.length];
      const set = SCENARIOS[dim];
      const item = set[Math.floor(i / dimensions.length) % set.length];
      const round = Math.floor(i / (dimensions.length * set.length));
      const q = { ...item, d: dim, id: `${dim}-${i}` };
      if (round > 0) q.c = `${item.c}（第 ${round + 1} 组情境）`;
      bank.push(q);
    }
    return bank;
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
    $('startBtn').innerHTML = `开始 ${selectedCount} 题探索 <span>→</span>`;
  }
  function startTest() {
    questions = buildBank(selectedCount);
    answers = Array(questions.length).fill(null);
    index = 0;
    renderQuestion();
    go(sections.quiz);
  }
  function renderQuestion() {
    const q = questions[index];
    const dim = DIMS[q.d];
    $('counter').textContent = `${index + 1} / ${questions.length}`;
    $('questionNumber').textContent = `QUESTION ${String(index + 1).padStart(2, '0')}`;
    $('dimensionLabel').textContent = dim.name;
    $('questionText').textContent = q.q;
    $('contextText').textContent = q.c;
    $('progressFill').style.width = `${(index + 1) / questions.length * 100}%`;
    const holder = $('choices');
    holder.replaceChildren();
    q.o.forEach(([label, value], optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-option';
      button.setAttribute('aria-pressed', String(answers[index] === optionIndex));
      const badge = document.createElement('span');
      badge.className = 'option-letter';
      badge.textContent = String.fromCharCode(65 + optionIndex);
      const text = document.createElement('span');
      text.className = 'option-copy';
      text.textContent = label;
      const check = document.createElement('span');
      check.className = 'option-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';
      button.append(badge, text, check);
      button.addEventListener('click', () => { answers[index] = optionIndex; renderQuestion(); });
      holder.append(button);
    });
    $('prevBtn').disabled = index === 0;
    $('nextBtn').disabled = answers[index] === null;
    $('nextBtn').innerHTML = index === questions.length - 1 ? '查看我的结果 <span>→</span>' : '下一题 <span>→</span>';
  }
  function calculate() {
    const totals = { E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0 };
    const answered = { EI:0,SN:0,TF:0,JP:0 };
    questions.forEach((question, i) => {
      if (answers[i] === null) return;
      const dim = DIMS[question.d];
      const value = question.o[answers[i]][1];
      answered[question.d]++;
      if (value < 0) totals[dim.a] += Math.abs(value);
      if (value > 0) totals[dim.b] += value;
      if (value === 0) { totals[dim.a] += .5; totals[dim.b] += .5; }
    });
    let type = '';
    ['EI','SN','TF','JP'].forEach(key => { const dim = DIMS[key]; type += totals[dim.a] >= totals[dim.b] ? dim.a : dim.b; });
    return { totals, answered, type };
  }
  function safePercent(a, b) { const sum = a + b; return sum ? Math.round(a / sum * 100) : 50; }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  const palettes = { E:['#b8c5a5','#607966'],I:['#9daeb4','#526878'],S:['#b2c4a3','#627a62'],N:['#c4b8cb','#716785'],T:['#a8b8b6','#4f6b69'],F:['#d0b4a1','#8a6c64'],J:['#b4c0aa','#637a68'],P:['#c6bda8','#82745e'] };
  function makePortrait(type) {
    const [c1] = palettes[type[0]], [,c2] = palettes[type[1]], [c3] = palettes[type[2]], [,c4] = palettes[type[3]];
    const name = TYPE_NAMES[type] || '性格画像';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c4}"/></linearGradient><radialGradient id="glow"><stop stop-color="${c3}" stop-opacity=".85"/><stop offset="1" stop-color="${c3}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="480" fill="url(#bg)"/><circle cx="870" cy="220" r="270" fill="url(#glow)"/><circle cx="870" cy="220" r="145" fill="none" stroke="#fff" stroke-opacity=".32"/><circle cx="870" cy="220" r="105" fill="none" stroke="#fff" stroke-opacity=".28"/><path d="M0 390 Q200 300 400 385T800 365T1200 340V480H0Z" fill="#17302a" opacity=".23"/><path d="M760 220h220M870 110v220M792 142l156 156M948 142 792 298" stroke="#fff" stroke-opacity=".28"/><circle cx="870" cy="220" r="8" fill="#fff"/><text x="70" y="72" fill="#fff" fill-opacity=".8" font-family="Arial,sans-serif" font-size="13" letter-spacing="5">A LITTLE CLOSER TO YOURSELF</text><text x="68" y="292" fill="#fff" font-family="Georgia,serif" font-size="112" letter-spacing="4">${type}</text><text x="75" y="340" fill="#fff" font-family="Arial,sans-serif" font-size="21">${escapeHtml(name)} · ${escapeHtml(TYPE_TAGLINES[type] || '')}</text><path d="M75 372h170" stroke="#fff" stroke-opacity=".6"/><text x="75" y="410" fill="#fff" fill-opacity=".76" font-family="Arial,sans-serif" font-size="11" letter-spacing="3">YOUR PERSONALITY, IN YOUR OWN LIGHT</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }
  function renderReport(type, totals, answered) {
    const letters = type.split('');
    const sectionsHtml = ['EI','SN','TF','JP'].map((key, i) => {
      const letter = letters[i];
      const content = COPY[key][letter];
      const dim = DIMS[key];
      const left = safePercent(totals[dim.a], totals[dim.b]);
      const preferred = letter === dim.a ? dim.left : dim.right;
      return `<section class="report-section"><span class="report-index">0${i + 1} / ${escapeHtml(dim.name)}</span><h3>${escapeHtml(dim.name)} · ${escapeHtml(preferred)}</h3><p>${escapeHtml(content[0])}</p><div class="report-insight"><b>你可能的优势</b><span>${escapeHtml(content[1])}</span></div><div class="report-insight"><b>留意与平衡</b><span>${escapeHtml(content[2])}</span></div><div class="report-insight"><b>一个小练习</b><span>${escapeHtml(content[3])}</span></div><div class="dimension-meter"><div><span>${escapeHtml(dim.left)}</span><span>${escapeHtml(dim.right)}</span></div><div class="meter-track"><i style="width:${left}%"></i></div></div><p class="answer-count">本维度回答 ${answered[key]} 题</p></section>`;
    }).join('');
    const combo = letters.map(letter => COPY[{E:'EI',I:'EI',S:'SN',N:'SN',T:'TF',F:'TF',J:'JP',P:'JP'}[letter]][letter][1]).join(' ');
    return `${sectionsHtml}<section class="report-section synthesis"><span class="report-index">YOUR SNAPSHOT</span><h3>把四个维度放在一起看</h3><p>${escapeHtml(combo)}</p><p>这四个字母是对本次回答中相对倾向的简要概括，不是能力排名或固定标签。同一个人会因情境、角色、压力和经验而采取不同做法。比起只记住类型，不妨回看哪些具体情境最像你，并把结果当作进一步观察自己的起点。</p></section>`;
  }
  function renderHistory() {
    const list = $('historyList');
    const resultList = $('resultHistory');
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch { entries = []; }
    [list, resultList].filter(Boolean).forEach(node => {
      node.replaceChildren();
      if (!entries.length) { const empty = document.createElement('p'); empty.className = 'history-empty'; empty.textContent = '完成测试后，记录会显示在这里。'; node.append(empty); return; }
      entries.slice(0, 8).forEach(entry => { const row = document.createElement('div'); row.className = 'history-entry'; row.innerHTML = `<strong>${escapeHtml(entry.type)} · ${escapeHtml(TYPE_NAMES[entry.type] || '')}</strong><span>${escapeHtml(entry.count)} 题 · ${escapeHtml(entry.date)}</span>`; node.append(row); });
    });
  }
  function saveHistory(type) {
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]'); } catch { entries = []; }
    entries.unshift({ type, count: selectedCount, date: new Date().toLocaleDateString('zh-CN') });
    try { localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0, 8))); } catch { /* local storage can be disabled */ }
  }
  function showResult() {
    const { totals, answered, type } = calculate();
    currentType = type;
    $('type').textContent = type;
    $('typeName').textContent = TYPE_NAMES[type];
    $('summary').textContent = `${TYPE_TAGLINES[type]}。这是基于你完成的 ${selectedCount} 道生活情境题生成的偏好画像。`;
    $('reportBadge').textContent = `${selectedCount} 道情境题 · 个人探索报告`;
    const art = $('typeArt');
    art.replaceChildren();
    const image = document.createElement('img'); image.src = makePortrait(type); image.alt = `${type} ${TYPE_NAMES[type]} 个性化类型插画`;
    const caption = document.createElement('figcaption'); caption.innerHTML = `<span>YOUR TYPE</span><strong>${type} · ${escapeHtml(TYPE_NAMES[type])}</strong>`;
    art.append(image, caption);
    const axes = $('axes'); axes.replaceChildren();
    ['EI','SN','TF','JP'].forEach(key => {
      const dim = DIMS[key], first = totals[dim.a], second = totals[dim.b], percent = safePercent(first, second);
      const row = document.createElement('div'); row.className = 'axis-card';
      row.innerHTML = `<div class="axis-labels"><span><b>${dim.a}</b> ${dim.left}</span><span><b>${dim.b}</b> ${dim.right}</span></div><div class="axis-values"><span>${percent}%</span><span>${100 - percent}%</span></div><div class="axis-track"><i style="width:${percent}%"></i></div>`;
      axes.append(row);
    });
    const report = $('report'); report.innerHTML = renderReport(type, totals, answered);
    $('charCount').textContent = `${report.textContent.length.toLocaleString('zh-CN')} 字`;
    saveHistory(type); renderHistory(); go(sections.result);
  }

  document.querySelectorAll('.plan').forEach(button => button.addEventListener('click', () => choosePlan(button.dataset.count)));
  $('startBtn').addEventListener('click', startTest);
  $('nextBtn').addEventListener('click', () => { if (answers[index] === null) return; if (index < questions.length - 1) { index++; renderQuestion(); window.scrollTo({top:0,behavior:'smooth'}); } else showResult(); });
  $('prevBtn').addEventListener('click', () => { if (index > 0) { index--; renderQuestion(); window.scrollTo({top:0,behavior:'smooth'}); } });
  $('exitBtn').addEventListener('click', () => go(sections.home));
  $('changePlanBtn').addEventListener('click', () => go(sections.home));
  $('retakeBtn').addEventListener('click', startTest);
  $('shareBtn').addEventListener('click', async () => {
    const text = `我的 MBTI 探索结果：${currentType} · ${TYPE_NAMES[currentType]}\n${TYPE_TAGLINES[currentType]}`;
    try { await navigator.clipboard.writeText(text); $('shareBtn').textContent = '已复制 ✓'; }
    catch { const area = document.createElement('textarea'); area.value = text; document.body.append(area); area.select(); document.execCommand('copy'); area.remove(); $('shareBtn').textContent = '已复制 ✓'; }
    setTimeout(() => { $('shareBtn').textContent = '复制结果'; }, 1800);
  });
  renderHistory();
})();
