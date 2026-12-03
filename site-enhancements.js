(() => {
  'use strict';

  const TYPE_NAMES = {
    ISTJ:'物流师', ISFJ:'守护者', INFJ:'提倡者', INTJ:'建筑师', ISTP:'鉴赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家', ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  const BASE = {
    ISTJ:{core:'你重视责任、事实与可靠的秩序，通常会先弄清要求，再按步骤把事情做好。你给人的稳定感来自持续兑现承诺，而不是一时的热情。',gift:'擅长维护标准、照看细节并把长期任务稳稳推进。',growth:'当规则不再适用时，试着先确认目标是否改变，再决定哪些流程值得保留。'},
    ISFJ:{core:'你细心体察具体需要，常用实际行动表达关心。你记得别人忽略的小事，也愿意为共同生活提供稳定而温和的支持。',gift:'能建立信任、照顾执行细节，并让人感到被认真对待。',growth:'留意自己是否因为不想添麻烦而承担太多；清楚说出需要，也是关系中的照料。'},
    INFJ:{core:'你倾向从细节中寻找更深的意义，并关心选择会把人和关系带向哪里。你需要独处整理复杂感受，也希望投入的事情与内在价值一致。',gift:'善于理解隐含动机、整合长线愿景，并给予他人有分寸的支持。',growth:'愿景需要现实反馈。把洞察拆成可验证的小步骤，也允许别人用不同方式理解同一件事。'},
    INTJ:{core:'你喜欢理解系统如何运作，并为未来建立清晰方向。面对复杂问题时，你会寻找关键变量、改进路径与更有效的结构。',gift:'擅长独立研究、规划长期目标，并发现流程中可优化之处。',growth:'高标准若缺少沟通容易显得疏远；解释思路并听取一线经验，能让好方案更可行。'},
    ISTP:{core:'你偏好直接观察、动手测试，再依据结果调整判断。遇到突发问题时，你通常先关注眼下最需要解决的部分。',gift:'临场冷静、善于排查故障，也愿意通过实践掌握工具和技能。',growth:'快速解决眼前问题后，别忘了确认长期影响和他人的信息需要；必要时把思考过程说出来。'},
    ISFP:{core:'你在意真实感受、个人价值和具体体验，倾向以温和而实际的方式表达自己。比起抽象评价，你更相信亲身感受到的细微差别。',gift:'敏锐、尊重个体差异，也能在创作与日常中发现独特美感。',growth:'面对冲突时不必总是退让。尽早表达偏好和界限，可以保护你真正珍视的关系与选择。'},
    INFP:{core:'你重视内在价值、真诚与可能性，常会思考一件事是否符合自己相信的方向。丰富的想象力让你能理解多种立场和未被说出的感受。',gift:'善于发现意义、维护重要原则，并以有创意的方式表达复杂体验。',growth:'理想可以成为行动指南，而不必成为苛刻标准；先完成一个小而真实的步骤，再继续修正愿景。'},
    INTP:{core:'你对概念、逻辑和事物背后的机制充满好奇，喜欢拆解问题、检查论证并追问定义。独立思考能带来清晰，也给探索留下空间。',gift:'善于建模、发现矛盾、提出新问题，并从不同领域连接想法。',growth:'并非每个问题都需要等到完全想通才开始；分享暂时结论、测试原型，能让思考获得现实反馈。'},
    ESTP:{core:'你关注眼前环境与可采取的行动，遇到变化时常能迅速判断什么最有效。直接尝试、及时调整，比长时间空想更能让你进入状态。',gift:'反应灵活、敢于处理实际挑战，也擅长在现场调动资源。',growth:'行动前多留一拍，评估后续成本和受影响的人；短暂规划有时能让你的速度走得更远。'},
    ESFP:{core:'你对当下氛围和人的反应很敏锐，喜欢参与具体、鲜活的体验。热情与自然的表达，常让周围的人更容易投入其中。',gift:'善于活跃互动、照顾现场感受，并把想法转化为可分享的体验。',growth:'重要目标也需要持续投入。为长期任务设置简单提醒，能让即时热情与未来计划互相支持。'},
    ENFP:{core:'你容易被新可能、人与人的连接以及有意义的构想点燃。你喜欢探索多种方向，也常能把不同想法串联成令人期待的愿景。',gift:'富有感染力、善于鼓励探索，并能在变化中发现新的入口。',growth:'机会很多时，选择少数真正重要的方向并完成阶段目标，能保护你的创意不被分散。'},
    ENTP:{core:'你喜欢追问假设、比较方案和尝试新观点。讨论对你而言既是交流，也是检验思路的实验场，挑战旧办法往往能激发创造力。',gift:'思维敏捷、善于辩证推演，也能为停滞的问题找到替代路径。',growth:'提出新方案后，给执行、维护与他人接受留出空间；建设性地表达异议，比只指出漏洞更有影响力。'},
    ESTJ:{core:'你擅长明确目标、组织资源并推动任务按约定完成。清楚的责任分工和可检查的进度，让你更容易建立信心。',gift:'执行有力、管理流程清晰，也愿意承担让团队运转起来的责任。',growth:'推进效率之外，确认规则是否公平、团队是否理解目标，能减少返工并提升共同投入。'},
    ESFJ:{core:'你重视合作、承诺与群体中的实际需要，常主动留意谁需要帮助、怎样让事情顺利进行。明确而温暖的互动对你很重要。',gift:'善于协调日常事务、维持互助关系，并让新人感到受到欢迎。',growth:'不必独自维持所有人的舒适。分担责任、允许合理分歧，也是在建设更平衡的关系。'},
    ENFJ:{core:'你关注人的潜能、关系的发展和共同目标，常能察觉团队需要什么鼓励或方向。你愿意投入精力帮助他人参与并成长。',gift:'善于沟通愿景、建立联结，并鼓励人们朝共同方向行动。',growth:'支持他人时也要检查自己的精力与边界；让对方保有选择权，能使帮助更尊重、更持久。'},
    ENTJ:{core:'你习惯把目标、资源和行动路径放在一起考虑，并愿意承担推动进度的责任。遇到复杂局面时，你倾向于尽快找到结构与决策点。',gift:'擅长统筹、设定方向并处理高要求的任务。',growth:'速度和清晰度很有价值，但并非每个人都以同样节奏处理变化；主动征询反馈能提升决定的质量与认可度。'}
  };
  const FIRST = {
    O:{name:'乐观探索',summary:'以开放和希望感寻找可能性，同时保留现实检验。',focus:'你通常先留意机会、可发展的空间和可以尝试的路径。',strength:'积极预期能帮助你在遇到阻碍时维持动力，也让别人更容易看到仍可选择的方向。',watch:'乐观不等于忽略限制。检查关键证据、成本与备选方案，能让热情建立在更稳固的基础上。',action:'面对新计划，写下一项最期待的结果、一条支持它的证据和一个备选路径，再决定先做哪一步。'},
    A:{name:'主动推进',summary:'倾向明确表达立场、承担行动并推动事情向前。',focus:'你通常愿意提出方向、表达偏好并承担下一步行动的责任。',strength:'主动性有助于突破停滞、组织资源，并让模糊目标逐渐变成实际进展。',watch:'主动不代表必须独自决定或承担全部责任。邀请相关者补充信息，常能让行动更完整，也更容易获得支持。',action:'表达方案时先说明目标和理由，再留出一个明确的倾听环节，确认别人有哪些重要顾虑或补充。'}
  };
  const SECOND = {
    C:{name:'审慎辨析',summary:'重视证据、标准和潜在问题，倾向先辨析再下结论。',focus:'你更愿意检查信息来源、推理过程与可能的风险，不轻易把未经验证的判断当成事实。',strength:'审慎能帮助你发现遗漏、提前识别风险，并让重要决定有更清楚的依据。',watch:'反复检查也可能拖延行动。区分高影响风险和低概率猜测，预先设定足够的信息标准与决策时限。',action:'列出支持与反对的最强证据，标明仍未知的事项，再决定何时信息已经足以采取可逆的小步骤。'},
    H:{name:'谦和协作',summary:'重视倾听、互相理解与合作中的关系平衡。',focus:'你会留意不同人的处境与表达空间，倾向通过倾听和协商寻找彼此能够接受的做法。',strength:'谦和协作有助于建立信任，让不常发言的人也能参与，并缓和不必要的对立。',watch:'体谅他人不等于压下自己的需要。把个人界限和不同意见说清楚，能让合作更加平等。',action:'重要讨论前写下自己真正重视的一点；表达时使用尊重而明确的语言，并给自己时间判断是否愿意接受提议。'}
  };
  const COMBOS = {
    'O-C':{name:'乐观审辨型',blend:'你会同时看见值得争取的可能性和需要核实的条件：先保持开放，再用证据筛选方向。理想与质疑在你身上可以互相校正，而不是彼此抵消。',risk:'有时会在期待与反复验证之间来回摆动。给探索设定一个检查节点，有助于既不仓促承诺，也不无限等待。'},
    'O-H':{name:'乐观共融型',blend:'你容易以善意看待他人和新情境，并希望通过合作把有希望的想法变成共同体验。温暖的鼓励与包容气氛，常是你打开可能性的方式。',risk:'善意预期可能让你忽略分歧或承诺边界。把责任、时间和彼此期待说具体，会让信任更稳固。'},
    'A-C':{name:'果断审辨型',blend:'你倾向迅速明确方向，同时要求判断有可说明的依据。行动意愿与质量把关相结合，适合需要承担责任又不能忽视风险的情境。',risk:'高标准和强推进可能让讨论显得紧迫。说明决策依据，并区分必须立即决定与可以继续验证的事项，可减少不必要的压力。'},
    'A-H':{name:'主动协和型',blend:'你愿意带头采取行动，也重视让相关的人被听见。你可以主动打开讨论、整理共识并推动合作，而非把领导理解为单方面决定。',risk:'为维持关系而承担过多协调工作，可能耗尽精力。明确角色分工、邀请他人共同负责，能让协作更可持续。'}
  };
  const DIMS = [
    {name:'精力来源',left:'外向 E',right:'内向 I',first:'E',second:'I',angle:['团队讨论','独立准备','初次见面','休息与恢复','表达想法','建立合作']},
    {name:'信息偏好',left:'实感 S',right:'直觉 N',first:'S',second:'N',angle:['收集资料','学习新技能','处理细节','构思方案','检查进展','应对变化']},
    {name:'判断方式',left:'思考 T',right:'情感 F',first:'T',second:'F',angle:['作出取舍','处理分歧','给予反馈','分配资源','照顾需要','解释决定']},
    {name:'生活节奏',left:'判断 J',right:'感知 P',first:'J',second:'P',angle:['安排计划','处理待办','面对临时变化','设定期限','完成收尾','保留弹性']}
  ];
  const TARGETS = {40:1000,100:4000,200:8000};
  const reportNode = document.getElementById('report');
  const typeNode = document.getElementById('type');
  const typeNameNode = document.getElementById('typeName');
  const resultNode = document.getElementById('result');
  if (!reportNode || !typeNode || !resultNode) return;

  function profileFromResult() {
    const raw = typeNode.textContent.trim().match(/^[EI][SN][TF][JP]/)?.[0];
    const rows = [...document.querySelectorAll('#axes .axis-row')];
    if (!raw || rows.length !== 4) return null;
    const leftShares = rows.map(row => Number(row.querySelector('strong')?.textContent.replace('%','')) || 50);
    const share = (letter, index) => letter === DIMS[index].first ? leftShares[index] : 100 - leftShares[index];
    const scores = {
      O:share('N',1) + share('F',2), A:share('E',0) + share('J',3),
      C:share('S',1) + share('T',2), H:share('I',0) + share('P',3)
    };
    // These are custom descriptive facets for this project, not official MBTI dimensions.
    const first = scores.O >= scores.A ? 'O' : 'A';
    const second = scores.C >= scores.H ? 'C' : 'H';
    return {raw,code:`${raw}-${first}-${second}`,first,second,leftShares,scores};
  }
  function countTarget() {
    const count = Number(document.getElementById('reportBadge')?.textContent.match(/\d+/)?.[0]) || 100;
    return {count,target:TARGETS[count] || TARGETS[100]};
  }
  function preferenceDescription(letter) {
    const texts = {
      E:'你较容易通过交流、回应和共同活动进入状态；主动分享能帮助你整理思路。',
      I:'你较容易先在心里整理信息，再选择时机表达；安静思考能帮助你恢复清晰。',
      S:'你较先关注可观察的事实、细节和已有经验；具体例子能帮助你确认判断。',
      N:'你较先留意模式、联系和未来可能；探索不同解释能帮助你打开思路。',
      T:'你较重视逻辑、原则和标准是否一致；清楚的依据有助于比较不同方案。',
      F:'你较重视人的处境、关系与个人价值；理解实际需要有助于形成可接受的决定。',
      J:'你较偏好明确方向、安排次序并及时收尾；预先知道下一步能带来踏实感。',
      P:'你较偏好保留选项并随新信息调整；边做边探索能让你发现新的可能。'
    };
    return texts[letter];
  }
  function buildReport(profile,target) {
    const first=FIRST[profile.first], second=SECOND[profile.second], combo=COMBOS[`${profile.first}-${profile.second}`], base=BASE[profile.raw];
    const holder=document.createElement('div');
    const intro=document.createElement('p');
    intro.textContent=`你的 64 人格结果是 ${profile.code}：${TYPE_NAMES[profile.raw]}·${combo.name}。${base.core} ${combo.blend} 其中 O 表示乐观探索、A 表示主动推进；C 表示审慎辨析、H 表示谦和协作。这是本测试基于回答构建的描述性组合，不是官方 MBTI 分类、临床判断或能力评级。`;
    holder.append(intro);
    const dimensionParagraphs=[];
    DIMS.forEach((dim,index)=>{
      const letter=profile.raw[index];
      const strength=letter===dim.first?profile.leftShares[index]:100-profile.leftShares[index];
      const p=document.createElement('p');
      p.textContent=`${dim.name}方面，你的结果偏向${letter}（${letter===dim.first?dim.left:dim.right}）。${preferenceDescription(letter)} 本次该侧的相对作答比例约为 ${strength}%；这只是本轮情境中的相对分布，不代表固定程度。结合${first.name}与${second.name}的风格，你可以在保留自身优势的同时，按任务需要尝试另一侧的策略。`;
      dimensionParagraphs.push({heading:`${dim.name}：${letter}`,text:p.textContent});
      const section=document.createElement('section');section.className='report-section';
      const h=document.createElement('h3');h.textContent=`${dim.name} · ${letter===dim.first?dim.left:dim.right}`;section.append(h,p);holder.append(section);
    });
    const sections=[
      {title:'你的核心画像',body:[base.core,combo.blend,`作为${combo.name}，${first.focus} ${second.focus} ${first.strength} ${second.strength}`]},
      {title:'自然优势与可依靠的能力',body:[`${base.gift} ${first.strength}`,`${second.strength} ${combo.blend}`,`当你把${profile.raw[0]}的互动节奏、${profile.raw[1]}的信息关注、${profile.raw[2]}的判断标准与${profile.raw[3]}的行动方式结合起来时，优势会更完整地显现。不同场景不必使用同一种做法；识别何时切换，本身就是成熟的能力。`]},
      {title:'容易遇到的盲点',body:[`${base.growth} ${first.watch}`,`${second.watch} ${combo.risk}`,`压力较大时，优势可能被放大成惯性：可能过快推进、过度等待、过分担心风险，或把别人的期待放在自身需要之前。发现这一点不代表做错了，而是提醒你暂停片刻，重新确认目标、证据、影响对象和可以选择的下一步。`]},
      {title:'学习与工作中的表现',body:[`${preferenceDescription(profile.raw[1])} ${preferenceDescription(profile.raw[3])} ${first.action}`,`面对任务，你可以先确认什么是必须完成的、什么可以尝试，以及何时需要反馈。${combo.blend} 将大的目标拆成容易检查的小阶段，既能发挥${base.gift}，也让你及时发现原有假设是否需要调整。`]},
      {title:'关系与沟通方式',body:[`${preferenceDescription(profile.raw[0])} ${preferenceDescription(profile.raw[2])} ${second.action}`,`沟通时可以分别说清楚观察到的事实、自己的解释和希望对方采取的行动。${second.focus} ${first.watch} 既不用隐藏真实意见，也不必把不同意见理解为关系受损；明确而尊重的表达，能让合作建立在更真实的信息上。`]},
      {title:'面对压力与变化',body:[`${combo.risk} ${base.growth}`,`察觉压力时，先检查身体精力、时间余量和可获得的支持，再决定要独立处理、寻求协助还是重新安排优先级。${first.action} ${second.action}`,`你不必时刻符合一种类型的描述。状态、经验和环境都会影响选择；能够看见当下需要，并在多种策略间灵活切换，比维护固定标签更重要。`]},
      {title:'可实践的成长计划',body:[base.growth,first.action,second.action,`为接下来一周选一个低风险的小实验：明确情境、准备尝试的行为、观察到的结果与复盘时间。记录哪些部分让你更有效、更自在，哪些需要调整。用真实经验修正结论，而不是因为一次表现就给自己下定论。`]},
      {title:'理解本次结果',body:[`四字母偏好呈现本次回答在四个维度上的相对倾向；两个后缀分别代表本项目定义的风格组合：${first.name}与${second.name}。分数接近时，微小的情境变化就可能影响偏好结果，因此代码应当作为讨论和反思的起点。`,`${first.summary} ${second.summary} ${combo.risk}`,`若你觉得某段描述不完全贴合，可以回想具体情境并优先相信长期、反复出现的真实经验。个性描述不能穷尽一个人的身份、能力、价值和选择。` ]}
    ];
    // Add each tailored chapter before extending with scenario-specific coaching paragraphs.
    sections.forEach(chapter=>{
      const section=document.createElement('section');section.className='report-section';
      const h=document.createElement('h3');h.textContent=chapter.title;section.append(h);
      chapter.body.forEach(text=>{const p=document.createElement('p');p.textContent=text;section.append(p);});holder.append(section);
    });
    const lenses=['一次需要快速决定的日常小事','一个需要与他人协作的项目','刚接触的新领域或新技能','意见不同但关系重要的对话','计划临时改变的时刻','需要坚持一段时间的目标','可以独立完成的任务','需要分配精力的忙碌阶段'];
    const actionByLens=[
      `先把问题缩小到眼下可决定的一件事，写下想达到的结果。${first.action}`,
      `确认每个人掌握的信息和承担的部分，再共同选定一个可检查的下一步。${second.action}`,
      `用一个具体案例验证你的理解，同时记录还有哪些可能性值得探索。${base.gift}`,
      `先复述对方最在意的内容，再说明自己的依据、感受或界限。${second.focus}`,
      `区分必须坚持的目标与可以改变的方法，及时更新安排。${first.watch}`,
      `设定适度的阶段节点，完成后复盘哪些策略有效、哪些需要修改。${base.growth}`,
      `安排一段不被打断的时间，结束后把关键结论或下一步告诉相关的人。${preferenceDescription(profile.raw[0])}`,
      `检查当前精力、承诺和优先级，必要时重新协商时间或寻求协助。${combo.risk}`
    ];
    let round=0;
    while(holder.textContent.length<target){
      const index=round%lenses.length;
      const section=document.createElement('section');section.className='report-section';
      const h=document.createElement('h3');h.textContent=`情境练习 · ${lenses[index]}`;section.append(h);
      const p=document.createElement('p');
      p.textContent=`${base.core} ${combo.blend} ${actionByLens[index]} 回顾时可以问自己：我当时依据了什么信息？这个选择回应了什么需要？它对自己和他人造成了什么影响？如果再遇到类似情况，我想保留什么、尝试改变什么？不必追求完美答案，具体观察比笼统评价更有帮助。`;
      section.append(p);holder.append(section);round++;
    }
    while(holder.textContent.length>target && holder.lastElementChild){
      const last=holder.lastElementChild;
      if(last.querySelector('h3') && holder.children.length>9){holder.removeChild(last);continue;}
      break;
    }
    return holder;
  }
  function updateHistory(profile){
    try{
      const entries=JSON.parse(localStorage.getItem('mbti-explore-history')||'[]');
      if(!Array.isArray(entries)||!entries.length)return;
      entries[0].profile64=profile.code;
      localStorage.setItem('mbti-explore-history',JSON.stringify(entries.slice(0,10)));
      ['historyList','resultHistory'].forEach(id=>{
        const node=document.getElementById(id);
        if(node?.firstElementChild)node.firstElementChild.textContent=`${entries[0].date} · ${entries[0].count} 题 · ${profile.code} ${TYPE_NAMES[profile.raw]}·${COMBOS[`${profile.first}-${profile.second}`].name}`;
      });
    }catch(error){console.warn('无法更新 64 人格历史记录：',error);}
  }
  let lastKey='';
  function enhance(){
    const profile=profileFromResult();if(!profile)return;
    const {count,target}=countTarget();const key=`${profile.code}:${count}`;if(key===lastKey)return;lastKey=key;
    typeNode.textContent=profile.code;
    const combo=COMBOS[`${profile.first}-${profile.second}`];
    typeNameNode.textContent=`${TYPE_NAMES[profile.raw]} · ${combo.name}`;
    const summary=document.getElementById('summary');if(summary)summary.textContent=`${combo.blend} ${FIRST[profile.first].summary} ${SECOND[profile.second].summary} 本画像是本测试的探索性描述，不是固定标签或诊断。`;
    const report=buildReport(profile,target);reportNode.replaceChildren(...report.childNodes);
    const charCount=document.getElementById('charCount');if(charCount)charCount.textContent=`约 ${target} 字 · 当前 ${reportNode.textContent.length} 字`;
    const art=document.querySelector('#typeArt .type-portrait');
    if(art){art.setAttribute('aria-label',`${profile.code}：${TYPE_NAMES[profile.raw]}·${combo.name}`);const strong=art.querySelector('strong');const span=art.querySelector('span');if(strong)strong.textContent=profile.code;if(span)span.textContent=combo.name;}
    updateHistory(profile);
  }
  const shareButton=document.getElementById('shareBtn');
  if(shareButton)shareButton.addEventListener('click',async event=>{
    event.preventDefault();event.stopImmediatePropagation();
    const profile=profileFromResult();if(!profile)return;
    const combo=COMBOS[`${profile.first}-${profile.second}`];
    const text=`我的 64 人格测试结果：${profile.code} · ${TYPE_NAMES[profile.raw]}·${combo.name}\n${document.getElementById('summary')?.textContent||''}`;
    try{await navigator.clipboard.writeText(text);shareButton.textContent='已复制';setTimeout(()=>{shareButton.textContent='复制结果';},1800);}
    catch{window.prompt('复制以下结果：',text);}
  },true);
  new MutationObserver(()=>queueMicrotask(enhance)).observe(resultNode,{childList:true,subtree:true,characterData:true});
  enhance();
})();
