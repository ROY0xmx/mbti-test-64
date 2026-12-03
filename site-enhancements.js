(() => {
  'use strict';

  const AXES = [
    { left: '外向 E', right: '内向 I' },
    { left: '实感 S', right: '直觉 N' },
    { left: '思考 T', right: '情感 F' },
    { left: '判断 J', right: '感知 P' }
  ];
  const TYPE_NAMES = {
    ISTJ:'物流师', ISFJ:'守卫者', INFJ:'提倡者', INTJ:'建筑师', ISTP:'��赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家', ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  const reportNode = document.getElementById('report');
  const typeNode = document.getElementById('type');
  const typeNameNode = document.getElementById('typeName');
  const resultNode = document.getElementById('result');
  if (!reportNode || !typeNode || !resultNode) return;

  const AXIS_TEXT = {
    EI: {
      E: ['你更容易在交流和共同活动中获得启动能量。把想法说出来、与人协作，往往能帮助你尽快进入状态。', '在熟悉的群体里，你可能自然承担起发起话题、联络成员或推动进度的角色。独处也有价值，只是通常不是你恢复精力的唯一方式。', '尝试给重要的独处任务安排明确时段，也给协作留出空间；觉察何时需要交流、何时需要安静，比固定遵循一种节奏更重要。'],
      I: ['你更容易先在内心整理感受与信息，再决定如何回应。安静思考、独立完成一段工作，常常能让你恢复清晰与精力。', '你可能更看重交流的深度而非数量，在信任的关系中表达得更充分。短暂沉默并不等于疏离，而可能是认真加工信息的过程。', '可以提前准备想说的重点，也可以主动告诉伙伴你需要一点思考时间。这样既保护自己的节奏，也让他人理解你的参与方式。']
    },
    SN: {
      S: ['你倾向先关注眼前可观察的事实、细节和已验证的做法。把任务拆成具体步骤，通常能帮助你确认进展并减少不必要的猜测。', '在学习或解决问题时，你可能喜欢真实案例、清楚的说明和可以检验的结果。经验为你提供稳定参照，也帮助你发现现实限制。', '在可靠细节之外，留意它们可能指向的趋势，会让你的判断更完整。可以先记录事实，再问自己这些事实共同呈现了什么方向。'],
      N: ['你倾向从线索之间寻找联系，并留意事情未来可能出现的变化。抽象概念、隐含模式与新方案容易引起你的好奇。', '面对信息时，你可能先形成整体印象，再回头检查细节。提出假设和设想不同可能性，是你探索问题的一种自然方式。', '把灵感转成可验证的小步骤，会让想法更容易落地。设定一个具体例子或近期行动，也能帮助你判断哪些可能性值得继续投入。']
    },
    TF: {
      T: ['做判断时，你倾向检查逻辑、标准与因果关系，努力让原则前后一致。��晰说明依据，能帮助你和他人共同评估方案。', '遇到分歧时，你可能更愿意先讨论问题本身、证据和可行性。这种直接的分析有助于发现漏洞，但表达方式也会影响对方是否听得进去。', '在坚持标准的同时，确认决定会怎样影响具体的人，可以让方案兼顾可执行性与合作关系。关心影响并不意味着放弃客观判断。'],
      F: ['做判断时，你倾向把人的处境、关系与个人价值一并纳入考虑。理解不同人的需要，常常是你寻找可接受方案的重要起点。', '当决定影响团队或亲近的人时，你可能格外留心沟通是否尊重、是否保留了彼此的体面。你的敏感有助于建立信任。', '在照顾他人感受之外，也要清楚表达自己的边界与依据。把关怀和具体标准同时说出来，往往能减少误解并提升决定的持续性。']
    },
    JP: {
      J: ['你倾向先确定目标、时间点和完成顺序。计划带来的可预期感能帮助你集中注意力，并让共同协作的人知道下一步是什么。', '面对多个待办事项时，你可能喜欢先排出轻重缓急，再逐项推进。事情告一段落后，明确的完成感会让你更容易转换到下一阶段。', '计划是支持行动的工具，不必成为束缚。预留调整空间、定期复核优先级，可以让你的可靠与灵活同时发挥作用。'],
      P: ['你倾向保留选择空间，并根据新信息调整方向。先探索、边做边发现，常常能让你看见预先规划时容易忽略的机会。', '当任务开放或环境变化较快时，你可能更容易顺势调整节奏。临近截止时的集中投入有时有效，但多任务并行也可能增加负担。', '为重要事项设置一个轻量的检查点，而不是安排过密的计划，可以在不牺牲弹性的同时帮助你稳步完成目标。']
    }
  };
  const ANGLES = ['在日常学习与工作中', '与他人协作时', '面对不确定变化时', '压力较大时', '作出重要选择时', '可以尝试的小行动'];
  const TARGETS = { 40: 1000, 100: 4000, 200: 8000 };
  let lastKey = '';

  function currentProfile() {
    const raw = typeNode.textContent.trim().match(/^[EI][SN][TF][JP]/)?.[0];
    if (!raw) return null;
    const axes = [...document.querySelectorAll('#axes .axis-row')];
    const percentages = axes.map(row => Number(row.querySelector('strong')?.textContent.replace('%', '')) || 50);
    if (percentages.length !== 4) return null;
    // Axis percentages describe the left preference; the corresponding right preference is 100 - value.
    const intensity = [percentages[0], percentages[3]].map((leftPercent, index) => {
      const letter = raw[index === 0 ? 0 : 3];
      const share = (letter === (index === 0 ? 'E' : 'J')) ? leftPercent : 100 - leftPercent;
      return Math.abs(share - 50) >= 25 ? 'A' : 'B';
    });
    return { raw, percentages, code: `${raw}-${intensity.join('')}`, intensity };
  }

  function countTarget() {
    const count = Number(document.getElementById('reportBadge')?.textContent.match(/\d+/)?.[0]) || 100;
    return { count, target: TARGETS[count] || TARGETS[100] };
  }

  function makeParagraphs(profile, target) {
    const fragments = [];
    const preferences = [profile.raw[0], profile.raw[1], profile.raw[2], profile.raw[3]];
    const keys = ['EI', 'SN', 'TF', 'JP'];
    for (let round = 0; fragments.join('').length < target + 250; round++) {
      keys.forEach((key, index) => {
        const preference = preferences[index];
        const detail = AXIS_TEXT[key][preference];
        const angle = ANGLES[(round + index) % ANGLES.length];
        const paragraph = detail[round % detail.length];
        const share = profile.percentages[index];
        const sideShare = preference === ['E', 'S', 'T', 'J'][index] ? share : 100 - share;
        fragments.push(`<section class="report-section"><h3>${key === 'EI' ? '精力来源' : key === 'SN' ? '信息偏好' : key === 'TF' ? '判断方式' : '生活节奏'} · ${angle}</h3><p>${paragraph}本次这一侧的相对倾向为 ${sideShare}%。比例只描述本次回答中的选择分布，不能代表固定程度；不同情境、角色与人生阶段都可能带来不同表现。</p></section>`);
      });
    }
    const holder = document.createElement('div');
    holder.innerHTML = fragments.join('');
    const intro = document.createElement('p');
    intro.textContent = `你的 64 人格画像为 ${profile.code}。它由四项基础偏好与两项倾向强度标记组成：外向/内向、实感/直觉、思考/情感、判断/感知构成基础组合；外向/内向与判断/感知的偏好差距达到 25 个百分点时标记为 A（相对鲜明），否则为 B（相对均衡）。这是对本次作答分布的描述，不是能力评级，也不是不可改变的标签。`;
    holder.prepend(intro);
    while (holder.textContent.length > target && holder.lastElementChild) holder.lastElementChild.remove();
    while (holder.textContent.length < target) {
      const extra = document.createElement('p');
      const variation = ANGLES[holder.children.length % ANGLES.length];
      extra.textContent = `补充观��（${variation}）：你可以把这份结果当作提出问题的起点，而不是必须符合的标准。回想一次最近的真实经历，分别记录当时的目标、可用信息、在意的影响和采取的行动，再观察哪些偏好确实帮助了你、哪些情境需要另一种做法。允许自己在不同场景中采用不同策略；保持好奇、验证经验并按需要调整，比努力符合某个类型描述更有意义。`;
      holder.append(extra);
    }
    return holder;
  }

  function updateHistory(profile) {
    try {
      const entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]');
      if (!Array.isArray(entries) || !entries.length) return;
      entries[0].profile64 = profile.code;
      localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0, 10)));
      ['historyList', 'resultHistory'].forEach(id => {
        const node = document.getElementById(id);
        if (!node) return;
        const rows = [...node.children];
        if (rows.length) rows[0].textContent = `${entries[0].date} · ${entries[0].count} 题 · ${profile.code} ${TYPE_NAMES[profile.raw] || ''}`;
      });
    } catch (error) { console.warn('无法更新 64 人格历史记录：', error); }
  }

  function enhance() {
    const profile = currentProfile();
    if (!profile) return;
    const { count, target } = countTarget();
    const key = `${profile.code}:${count}:${reportNode.textContent.length}`;
    if (key === lastKey) return;
    lastKey = key;
    typeNode.textContent = profile.code;
    typeNameNode.textContent = `${TYPE_NAMES[profile.raw] || '个性画像'} · 64 人格`;
    const summary = document.getElementById('summary');
    if (summary && !summary.textContent.includes('A 为相对鲜明')) {
      summary.textContent += ' 64 人格代码末尾的 A 表示该项倾向相对鲜明，B 表示相对均衡。';
    }
    const report = makeParagraphs(profile, target);
    reportNode.replaceChildren(...report.childNodes);
    const charCount = document.getElementById('charCount');
    if (charCount) charCount.textContent = `约 ${target} 字 · 当前 ${reportNode.textContent.length} 字`;
    const art = document.querySelector('#typeArt .type-portrait');
    if (art) art.setAttribute('aria-label', `${profile.code}：${TYPE_NAMES[profile.raw] || '个性画像'}`);
    updateHistory(profile);
  }

  new MutationObserver(() => queueMicrotask(enhance)).observe(resultNode, { childList: true, subtree: true, characterData: true });
  enhance();
})();
