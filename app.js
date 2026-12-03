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

  // 10 everyday settings x 5 distinct decisions = 50 unique questions per dimension.
  // The answer options are concrete choices; only their scoring values are on an internal scale.
  const BANK_DESIGN = {
    EI: {
      settings:[
        ['朋友聚会','聚会里的新朋友'],['新兴趣小组','小组伙伴'],['团队讨论','团队成员'],['周末空闲','想约见的朋友'],['陌生城市旅行','同行旅伴'],
        ['课程学习','同学与老师'],['社区活动','活动参与者'],['新工作环境','新同事'],['完成忙碌的一天','关心你的熟人'],['分享一个新点子','可能感兴趣的人']
      ],
      decisions:['决定怎样加入眼前的活动','想办法解决一个小困难','分享刚发现的一件趣事','安排接下来的一小时','考虑是否尝试一个新机会']
    },
    SN: {
      settings:[
        ['第一次做一道新菜','食谱和手边食材'],['选择一门新课程','课程资料'],['参观陌生的展览','展品与导览'],['接到不熟悉的任务','任务说明'],['听朋友讲一次旅行','旅行经历'],
        ['学习一个复杂概念','学习材料'],['购买一件日用品','商品信息'],['阅读一篇长文章','文章内容'],['探索一个新街区','街道与店铺'],['开始一项新爱好','入门方法']
      ],
      decisions:['决定先关注哪些信息','判断下一步从哪里开始','选择一种理解整体内容的方式','找出细节之间的联系','想象这件事还能发展出什么可能']
    },
    TF: {
      settings:[
        ['同事交付的工作需要修改','反馈方式'],['团队要选一个项目方案','比较标准'],['朋友来倾诉烦恼','回应方式'],['大家共同分配任务','分工办法'],['规则给某个人带来不便','处理原则'],
        ['收到不太合心意的礼物','表达方式'],['讨论一个有争议的话题','讨论重点'],['需要拒绝别人的请求','拒绝方式'],['同伴和你意见不一','协调办法'],['要决定是否给一次机会','判断依据']
      ],
      decisions:['先整理哪些事实和影响','提出怎样的解决办法','怎样让相关的人参与决定','如何说明自己的判断理由','怎样兼顾目标与关系']
    },
    JP: {
      settings:[
        ['准备一次周末短途旅行','旅行安排'],['开始一个个人学习计划','学习进度'],['一周有几项待办事项','时间分配'],['周六下午突然空闲','空闲时段'],['团队项目临时改方向','项目步骤'],
        ['预约事项临时取消','空出来的时间'],['坚持一个长期目标','日常习惯'],['朋友发来临时邀约','当天计划'],['准备一次家庭聚餐','采购和准备'],['整理凌乱的房间','整理顺序']
      ],
      decisions:['如何安排接下来的步骤','先确定哪些时间节点','怎样应对中途出现的新情况','怎样决定先做哪一部分','是否为变化留出调整空间']
    }
  };
  const CHOICES = {
    EI: (setting, topic, decision) => [
      [`主动和${topic}聊起来，边交流边决定${decision}。`,-2],
      [`先找一两位${topic}商量，再一起行动。`,-1],
      [`先听听${topic}的想法，同时自己整理${decision}。`,0],
      [`先独自想清楚${decision}，之后再和${topic}沟通。`,1],
      [`先安静处理${decision}，完成后再决定要不要分享。`,2]
    ],
    SN: (setting, topic, decision) => [
      [`先核对${topic}里的具体事实、步骤和实际限制。`,-2],
      [`找一个${topic}中的真实例子，照着验证做法。`,-1],
      [`把具体信息和整体方向放在一起，再决定${decision}。`,0],
      [`先归纳${topic}里的规律与相互关联。`,1],
      [`先设想${topic}可能带来的新方向，再尝试不同做法。`,2]
    ],
    TF: (setting, topic, decision) => [
      [`先按一致标准检查${topic}，明确有效的解决步骤。`,-2],
      [`比较${topic}的证据、利弊和可能后果。`,-1],
      [`列出事实，同时确认相关人的实际需要。`,0],
      [`先听${topic}中每个人的顾虑，再商量可接受的方案。`,1],
      [`优先照顾关系与个人价值，再一起确定${decision}。`,2]
    ],
    JP: (setting, topic, decision) => [
      [`把${topic}拆成清楚步骤，排好时间并逐项完成。`,-2],
      [`先列出${topic}的优先顺序，确认关键节点。`,-1],
      [`定好${decision}的基本方向，并保留一个调整点。`,0],
      [`先试做${topic}中最感兴趣的部分，再安排后续。`,1],
      [`不预设完整顺序，按${topic}出现的新情况灵活决定。`,2]
    ]
  };

  const $ = id => document.getElementById(id);
  const sections = { home:$('home'), quiz:$('quiz'), result:$('result') };
  let selectedCount=100, questions=[], answers=[], index=0, currentType='';
  const DIMENSION_KEYS=['EI','SN','TF','JP'];
  function buildBank(count) {
    const bank=[];
    DIMENSION_KEYS.forEach(key => {
      const spec=BANK_DESIGN[key];
      spec.settings.forEach(([setting,topic], si) => spec.decisions.forEach((decision, di) => {
        bank.push({d:key,id:`${key}-${si}-${di}`,q:`${setting}时，如果要${decision}，你通常会怎么做？`,c:`情境：${setting}。请根据你真实、自然的反应作答。`,o:CHOICES[key](setting,topic,decision)});
      }));
    });
    const seen=new Set();
    for(const question of bank){
      if(seen.has(question.q)) throw new Error(`重复题目：${question.q}`);
      seen.add(question.q);
      const options=question.o.map(option=>option[0]);
      if(new Set(options).size!==options.length) throw new Error(`题目选项重复：${question.q}`);
    }
    if(count>bank.length) throw new Error(`题库只有 ${bank.length} 道不重复题，无法生成 ${count} 题测试。`);
    // Interleave dimensions to keep a balanced number of questions from each preference axis.
    const byDimension=Object.fromEntries(DIMENSION_KEYS.map(key=>[key,bank.filter(q=>q.d===key)]));
    const balanced=[];
    for(let i=0;i<50;i++) for(const key of DIMENSION_KEYS) balanced.push(byDimension[key][i]);
    return balanced.slice(0,count);
  }
  function go(view){Object.values(sections).forEach(section=>section.classList.add('hidden'));view.classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});}
  function choosePlan(count){selectedCount=Number(count);document.querySelectorAll('.plan').forEach(button=>{const active=Number(button.dataset.count)===selectedCount;button.classList.toggle('is-selected',active);button.setAttribute('aria-checked',String(active));});$('startBtn').innerHTML=`开始 ${selectedCount} 题探索 <span>→</span>`;}
  function startTest(){questions=buildBank(selectedCount);answers=Array(questions.length).fill(null);index=0;renderQuestion();go(sections.quiz);}
  function renderQuestion(){
    const q=questions[index],dim=DIMS[q.d];
    $('counter').textContent=`${index+1} / ${questions.length}`;$('questionNumber').textContent=`QUESTION ${String(index+1).padStart(2,'0')}`;$('dimensionLabel').textContent=dim.name;$('questionText').textContent=q.q;$('contextText').textContent=q.c;$('progressFill').style.width=`${(index+1)/questions.length*100}%`;
    const holder=$('choices');holder.replaceChildren();q.o.forEach(([label],optionIndex)=>{const button=document.createElement('button');button.type='button';button.className='answer-option';button.setAttribute('aria-pressed',String(answers[index]===optionIndex));const badge=document.createElement('span');badge.className='option-letter';badge.textContent=String.fromCharCode(65+optionIndex);const text=document.createElement('span');text.className='option-copy';text.textContent=label;const check=document.createElement('span');check.className='option-check';check.setAttribute('aria-hidden','true');check.textContent='✓';button.append(badge,text,check);button.addEventListener('click',()=>{answers[index]=optionIndex;renderQuestion();});holder.append(button);});
    $('prevBtn').disabled=index===0;$('nextBtn').disabled=answers[index]===null;$('nextBtn').innerHTML=index===questions.length-1?'查看我的结果 <span>→</span>':'下一题 <span>→</span>';
  }
  function calculate(){const totals={E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0},answered={EI:0,SN:0,TF:0,JP:0};questions.forEach((q,i)=>{if(answers[i]===null)return;const dim=DIMS[q.d],value=q.o[answers[i]][1];answered[q.d]++;if(value<0)totals[dim.a]+=Math.abs(value);else if(value>0)totals[dim.b]+=value;else{totals[dim.a]+=.5;totals[dim.b]+=.5;}});let type='';DIMENSION_KEYS.forEach(key=>{const dim=DIMS[key];type+=totals[dim.a]>=totals[dim.b]?dim.a:dim.b;});return{totals,answered,type};}
  function safePercent(a,b){const total=a+b;return total?Math.round(a/total*100):50;}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  const PALETTES={E:['#b8c5a5','#607966'],I:['#9daeb4','#526878'],S:['#b2c4a3','#627a62'],N:['#c4b8cb','#716785'],T:['#a8b8b6','#4f6b69'],F:['#d0b4a1','#8a6c64'],J:['#b4c0aa','#637a68'],P:['#c6bda8','#82745e']};
  function makePortrait(type){const [a]=PALETTES[type[0]],[,b]=PALETTES[type[1]],[c]=PALETTES[type[2]],[,d]=PALETTES[type[3]],name=TYPE_NAMES[type];const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient><radialGradient id="glow"><stop stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="480" fill="url(#bg)"/><circle cx="870" cy="220" r="270" fill="url(#glow)"/><circle cx="870" cy="220" r="145" fill="none" stroke="#fff" stroke-opacity=".32"/><circle cx="870" cy="220" r="105" fill="none" stroke="#fff" stroke-opacity=".28"/><path d="M0 390 Q200 300 400 385T800 365T1200 340V480H0Z" fill="#17302a" opacity=".23"/><path d="M760 220h220M870 110v220M792 142l156 156M948 142 792 298" stroke="#fff" stroke-opacity=".28"/><circle cx="870" cy="220" r="8" fill="#fff"/><text x="70" y="72" fill="#fff" fill-opacity=".8" font-family="Arial,sans-serif" font-size="13" letter-spacing="5">A LITTLE CLOSER TO YOURSELF</text><text x="68" y="292" fill="#fff" font-family="Georgia,serif" font-size="112" letter-spacing="4">${type}</text><text x="75" y="340" fill="#fff" font-family="Arial,sans-serif" font-size="21">${escapeHtml(name)} · ${escapeHtml(TYPE_TAGLINES[type])}</text><path d="M75 372h170" stroke="#fff" stroke-opacity=".6"/><text x="75" y="410" fill="#fff" fill-opacity=".76" font-family="Arial,sans-serif" font-size="11" letter-spacing="3">YOUR PERSONALITY, IN YOUR OWN LIGHT</text></svg>`;return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;}
  const INSIGHTS={
    E:['你常在互动、表达和外界反馈中获得启动感。交流可以帮助你展开思路、建立联系；这不意味着你必须喜欢所有社交。','主动开启交流、分享想法、在协作中快速获得反馈。','忙于回应外界时，留意自己是否也需要一段安静时间。','下次做重要决定前，试试先用几分钟独自整理，再与人讨论。'],
    I:['你往往需要先有安静空间来整理感受和想法，再决定如何表达。独处有助于恢复，但并不代表不重视关系或不擅长合作。','深入专注、独立思考、认真倾听并观察细节。','长时间只在心中推演时，适时说出尚未完善的想法。','在熟悉的场合主动分享一个正在思考的问题，观察交流如何帮助你。'],
    S:['你更容易先注意到具体事实、可验证的信息和眼前经验。熟悉的例子与明确步骤，常能帮助你把事情稳稳落地。','观察细节、积累经验、核实信息并落实行动。','关注细节时，也可以留意这些信息共同指向的长期趋势。','学习新事物时，先抓住实际例子，再用一句话总结背后的规律。'],
    N:['你常从整体、关联和可能性开始理解信息，喜欢把眼前线索延伸成新的方向。想象与概念能够为你打开选择空间。','发现联系、构想方向、提出新角度和未来可能。','点子很多时，选一个最值得验证的可能，安排一个小步骤。','遇到新想法时，同时写下一个实际例子和一个可执行的验证方法。'],
    T:['做判断时，你往往先看事实、原则、标准和方案的逻辑后果。你在意公平与清晰，也可以在作决定时主动纳入人的实际感受。','分析利弊、厘清标准、直接解决问题并保持一致。','讨论对错或效率时，也确认决定会怎样影响相关的人。','下次提出建议时，先说明共同目标，再讲清事实与改进办法。'],
    F:['做判断时，你通常会考虑人的感受、价值和关系影响。理解每个人的需要，有助于找到更容易被接受、也更符合内心的方案。','理解他人、建立共识、照顾价值与关系中的需要。','照顾他人期待时，也明确表达自己的边界和真实意见。','遇到分歧时，先说出共同在意的事，再一起比较不同方案。'],
    J:['你更愿意先确认方向、安排步骤，并通过完成计划获得踏实感。明确的节点能帮助你推进重要任务。','规划先后、设定节点、持续推进并完成收尾。','计划需要服务于目标；遇到新信息时，为调整留出空间。','为近期计划预留一个弹性时段，看看它能否减少临时压力。'],
    P:['你倾向于保留选择空间，在行动中根据新信息调整方向。灵活探索有助于发现意料之外的机会。','适应变化、探索选项、根据现场情况灵活应对。','选项过多时，设一个轻量的检查点，帮助自己及时收束。','给一个开放任务设定最小下一步，而不是一次规划全部过程。']
  };
  function renderReport(type,totals,answered){
    const letters=type.split('');
    const sectionsHtml=DIMENSION_KEYS.map((key,i)=>{const letter=letters[i],dim=DIMS[key],content=INSIGHTS[letter],percent=safePercent(totals[dim.a],totals[dim.b]),preferred=letter===dim.a?dim.left:dim.right;return `<section class="report-section"><span class="report-index">0${i+1} / ${escapeHtml(dim.name)}</span><h3>${escapeHtml(dim.name)} · ${escapeHtml(preferred)}</h3><p>${escapeHtml(content[0])}</p><div class="report-insight"><b>可能的优势</b><span>${escapeHtml(content[1])}</span></div><div class="report-insight"><b>留意与平衡</b><span>${escapeHtml(content[2])}</span></div><div class="report-insight"><b>一个小练习</b><span>${escapeHtml(content[3])}</span></div><div class="dimension-meter"><div><span>${escapeHtml(dim.left)}</span><span>${escapeHtml(dim.right)}</span></div><div class="meter-track"><i style="width:${percent}%"></i></div></div><p class="answer-count">本维度回答 ${answered[key]} 题</p></section>`;}).join('');
    // The synthesis is new integrated copy rather than repeating the four strength sentences above.
    const synthesis=`${TYPE_TAGLINES[type]}。本次类型是四个维度回答倾向的组合描述，并非固定标签或能力排名。你可以回想哪些具体题目最贴近真实的自己；遇到不同角色和环境时，展现出不同做法也完全正常。把结果当作观察自己的起点，而不是限制未来选择的结论。`;
    const paragraphs=[...new Set([synthesis])];
    return `${sectionsHtml}<section class="report-section synthesis"><span class="report-index">YOUR SNAPSHOT</span><h3>把四个维度放在一起看</h3>${paragraphs.map(text=>`<p>${escapeHtml(text)}</p>`).join('')}</section>`;
  }
  function renderHistory(){const nodes=[$('historyList'),$('resultHistory')].filter(Boolean);let entries=[];try{entries=JSON.parse(localStorage.getItem('mbti-explore-history')||'[]');}catch{entries=[];}nodes.forEach(node=>{node.replaceChildren();if(!entries.length){const empty=document.createElement('p');empty.className='history-empty';empty.textContent='完成测试后，记录会显示在这里。';node.append(empty);return;}entries.slice(0,8).forEach(entry=>{const row=document.createElement('div');row.className='history-entry';row.innerHTML=`<strong>${escapeHtml(entry.type)} · ${escapeHtml(TYPE_NAMES[entry.type]||'')}</strong><span>${escapeHtml(entry.count)} 题 · ${escapeHtml(entry.date)}</span>`;node.append(row);});});}
  function saveHistory(type){let entries=[];try{entries=JSON.parse(localStorage.getItem('mbti-explore-history')||'[]');}catch{entries=[];}entries.unshift({type,count:selectedCount,date:new Date().toLocaleDateString('zh-CN')});try{localStorage.setItem('mbti-explore-history',JSON.stringify(entries.slice(0,8)));}catch{/* storage can be disabled */}}
  function showResult(){const{totals,answered,type}=calculate();currentType=type;$('type').textContent=type;$('typeName').textContent=TYPE_NAMES[type];$('summary').textContent=`${TYPE_TAGLINES[type]}。这是基于你完成的 ${selectedCount} 道生活情境题生成的偏好画像。`;$('reportBadge').textContent=`${selectedCount} 道情境题 · 个人探索报告`;const art=$('typeArt');art.replaceChildren();const image=document.createElement('img');image.src=makePortrait(type);image.alt=`${type} ${TYPE_NAMES[type]} 个性化类型插画`;const caption=document.createElement('figcaption');caption.innerHTML=`<span>YOUR TYPE</span><strong>${type} · ${escapeHtml(TYPE_NAMES[type])}</strong>`;art.append(image,caption);const axes=$('axes');axes.replaceChildren();DIMENSION_KEYS.forEach(key=>{const dim=DIMS[key],first=totals[dim.a],second=totals[dim.b],percent=safePercent(first,second),row=document.createElement('div');row.className='axis-card';row.innerHTML=`<div class="axis-labels"><span><b>${dim.a}</b> ${dim.left}</span><span><b>${dim.b}</b> ${dim.right}</span></div><div class="axis-values"><span>${percent}%</span><span>${100-percent}%</span></div><div class="axis-track"><i style="width:${percent}%"></i></div>`;axes.append(row);});const report=$('report');report.innerHTML=renderReport(type,totals,answered);$('charCount').textContent=`${report.textContent.length.toLocaleString('zh-CN')} 字`;saveHistory(type);renderHistory();go(sections.result);}

  document.querySelectorAll('.plan').forEach(button=>button.addEventListener('click',()=>choosePlan(button.dataset.count)));
  $('startBtn').addEventListener('click',startTest);
  $('nextBtn').addEventListener('click',()=>{if(answers[index]===null)return;if(index<questions.length-1){index++;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}else showResult();});
  $('prevBtn').addEventListener('click',()=>{if(index>0){index--;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}});
  $('exitBtn').addEventListener('click',()=>go(sections.home));$('changePlanBtn').addEventListener('click',()=>go(sections.home));$('retakeBtn').addEventListener('click',startTest);
  $('shareBtn').addEventListener('click',async()=>{const text=`我的 MBTI 探索结果：${currentType} · ${TYPE_NAMES[currentType]}\n${TYPE_TAGLINES[currentType]}`;try{await navigator.clipboard.writeText(text);$('shareBtn').textContent='已复制 ✓';}catch{const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();document.execCommand('copy');area.remove();$('shareBtn').textContent='已复制 ✓';}setTimeout(()=>$('shareBtn').textContent='复制结果',1800);});
  renderHistory();
})();
