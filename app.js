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
        ['第一次做一道新菜','食谱和手边食材'],['选择一门新课程','课程资料'],['参观陌生的展览','展品与导览'],['接到不熟悉的任务','任务说明'],['听一场主题分享','讲者的观点'],
        ['学习一个复杂概念','学习材料'],['购买一件日用品','商品信息'],['阅读一篇长文章','文章内容'],['探索一个新街区','街道与店铺'],['开始一项新爱好','相关工具和方法']
      ],
      decisions:['决定先关注哪些信息','判断下一步从哪里开始','选择一种理解整体内容的方式','找出细节之间的联系','想象这件事还能发展出什么可能']
    },
    TF: {
      settings:[
        ['同事交付的工作需要修改','反馈方式'],['团队要选一个项目方案','比较标准'],['朋友来倾诉烦恼','回应方式'],['大家共同分配任务','分工办法'],['合作中出现意见分歧','讨论方向'],
        ['收到不太合心意的礼物','表达方式'],['讨论一个有争议的话题','讨论重点'],['需要拒绝别人的请求','拒绝方式'],['同伴和你意见不一','协调办法'],['团队成果需要取舍','最终决定']
      ],
      decisions:['先整理哪些事实和影响','提出怎样的解决办法','怎样让相关的人参与决定','如何说明自己的判断理由','怎样兼顾目标与关系']
    },
    JP: {
      settings:[
        ['准备一次周末短途旅行','旅行安排'],['开始一个个人学习计划','学习进度'],['一周有几项待办事项','时间分配'],['周六下午突然空闲','空闲时段'],['一个重要任务临近截止','完成计划'],
        ['预约事项临时取消','空出来的时间'],['坚持一个长期目标','日常习惯'],['朋友发来临时邀约','当天计划'],['准备一次家庭聚餐','采购和准备'],['工作中新增一项任务','原有安排']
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

  // Normalize Chinese text for comparison; strip punctuation, whitespace and common
  // framing words so formatting differences do not hide near-duplicate content.
  function normalizeQuestionText(value) {
    return String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[\s\p{P}\p{S}]+/gu, '')
      .replace(/(?:情境|通常|一般|往往|你会|你通常会|如果|当|请问|怎样|如何|的时候|时)$/gu, '');
  }
  function levenshteinDistance(left, right) {
    if (left === right) return 0;
    if (!left.length) return right.length;
    if (!right.length) return left.length;
    let previous = Array.from({ length: right.length + 1 }, (_, i) => i);
    for (let i = 1; i <= left.length; i++) {
      const current = [i];
      for (let j = 1; j <= right.length; j++) {
        current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
      }
      previous = current;
    }
    return previous[right.length];
  }
  function characterTokens(text) {
    return Array.from(text).filter(char => !/[\s\p{P}\p{S}]/u.test(char));
  }
  function tokenSimilarity(left, right) {
    const a = new Set(characterTokens(left));
    const b = new Set(characterTokens(right));
    if (!a.size && !b.size) return 1;
    let intersection = 0;
    a.forEach(token => { if (b.has(token)) intersection++; });
    return (2 * intersection) / (a.size + b.size);
  }
  function similarity(left, right) {
    const a = normalizeQuestionText(left);
    const b = normalizeQuestionText(right);
    if (!a || !b) return 0;
    const edit = 1 - levenshteinDistance(a, b) / Math.max(a.length, b.length);
    // Character bigram overlap is a dependency-free Chinese tokenization fallback.
    const bigrams = text => {
      const chars = Array.from(text);
      if (chars.length < 2) return chars;
      return chars.slice(0, -1).map((char, i) => char + chars[i + 1]);
    };
    const aa = new Set(bigrams(a));
    const bb = new Set(bigrams(b));
    let common = 0;
    aa.forEach(token => { if (bb.has(token)) common++; });
    const dice = aa.size + bb.size ? 2 * common / (aa.size + bb.size) : 1;
    return Math.max(edit, dice, tokenSimilarity(a, b));
  }
  function compareQuestions(left, right) {
    // Strict mode: near-identical normalized wording or strong shared semantics
    // (token overlap) are treated as duplicate rather than both being presented.
    const questionScore = similarity(left.q, right.q);
    const optionScore = Math.max(...left.o.map(a => Math.max(...right.o.map(b => similarity(a[0], b[0])))));
    return questionScore >= 0.78 || (questionScore >= 0.58 && optionScore >= 0.72);
  }
  function deduplicateBank(bank) {
    const unique = [];
    const duplicates = [];
    bank.forEach(question => {
      const match = unique.find(existing => compareQuestions(existing, question));
      if (match) duplicates.push({ kept: match, removed: question });
      else unique.push(question);
    });
    return { unique, duplicates };
  }
  function buildBank(count) {
    const candidates=[];
    DIMENSION_KEYS.forEach(key => {
      const spec=BANK_DESIGN[key];
      spec.settings.forEach(([setting,topic], si) => spec.decisions.forEach((decision, di) => {
        candidates.push({d:key,id:`${key}-${si}-${di}`,q:`${setting}时，如果要${decision}，你通常会怎么做？`,c:`情境：${setting}。请根据你真实、自然的反应作答。`,o:CHOICES[key](setting,topic,decision)});
      }));
    });
    const { unique, duplicates } = deduplicateBank(candidates);
    const invalidOptions = unique.filter(question => new Set(question.o.map(option => normalizeQuestionText(option[0]))).size !== question.o.length);
    if (invalidOptions.length) throw new Error(`题目选项重复：${invalidOptions.map(question => question.q).join('；')}`);
    const duplicateReport = duplicates.map(({ kept, removed }) => ({
      dimension: removed.d,
      kept: kept.q,
      removed: removed.q,
      similarity: Number(similarity(kept.q, removed.q).toFixed(3))
    }));
    console.info(`[题库去重] 候选 ${candidates.length} 道，保留 ${unique.length} 道，合并 ${duplicates.length} 道相似题。`, duplicateReport);
    const byDimension=Object.fromEntries(DIMENSION_KEYS.map(key=>[key,unique.filter(question=>question.d===key)]));
    const capacity=Math.min(...DIMENSION_KEYS.map(key=>byDimension[key].length));
    const balanced=[];
    for(let i=0;i<capacity;i++) for(const key of DIMENSION_KEYS) balanced.push(byDimension[key][i]);
    if(count>balanced.length) throw new Error(`严格去重后各维度最多可均衡提供 ${balanced.length} 道题，无法生成 ${count} 题测试。请补充题库内容。`);
    return balanced.slice(0,count);
  }
  function go(view){Object.values(sections).forEach(section=>section.classList.add('hidden'));view.classList.remove('hidden');window.scrollTo({top:0,behavior:'smooth'});}
  function choosePlan(count){selectedCount=Number(count);document.querySelectorAll('.plan').forEach(button=>{const active=Number(button.dataset.count)===selectedCount;button.classList.toggle('is-selected',active);button.setAttribute('aria-checked',String(active));});$('startBtn').innerHTML=`开始 ${selectedCount} 题探索 <span>→</span>`;}
  function startTest(){questions=buildBank(selectedCount);answers=Array(questions.length).fill(null);index=0;renderQuestion();go(sections.quiz);}
  function renderQuestion(){
    const q=questions[index],dim=DIMS[q.d];
    $('counter').textContent=`${index+1} / ${questions.length}`;$('questionNumber').textContent=`QUESTION ${String(index+1).padStart(2,'0')}`;$('dimensionLabel').textContent=dim.name;$('questionText').textContent=q.q;$('contextText').textContent=q.c;
    const holder=$('choices');holder.replaceChildren();q.o.forEach(([label],optionIndex)=>{const button=document.createElement('button');button.type='button';button.className='answer-option';button.setAttribute('aria-pressed',String(answers[index]===optionIndex));button.innerHTML=`<span class="choice-letter">${String.fromCharCode(65+optionIndex)}</span><span>${label}</span>`;button.addEventListener('click',()=>{answers[index]=optionIndex;renderQuestion();});holder.append(button);});
    $('prevBtn').disabled=index===0;$('nextBtn').disabled=answers[index]===null;$('nextBtn').innerHTML=index===questions.length-1?'查看我的结果 <span>→</span>':'下一题 <span>→</span>';
  }
  function calculate(){const totals={E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0},answered={EI:0,SN:0,TF:0,JP:0};questions.forEach((q,i)=>{if(answers[i]===null)return;const dim=DIMS[q.d],value=q.o[answers[i]][1];answered[q.d]++;if(value<0)totals[dim.a]+=-value;else if(value>0)totals[dim.b]+=value;});const type=DIMENSION_KEYS.map(key=>{const dim=DIMS[key];return totals[dim.a]>=totals[dim.b]?dim.a:dim.b;}).join('');return{totals,answered,type};}
  function safePercent(a,b){const total=a+b;return total?Math.round(a/total*100):50;}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  const PALETTES={E:['#b8c5a5','#607966'],I:['#9daeb4','#526878'],S:['#b2c4a3','#627a62'],N:['#c4b8cb','#716785'],T:['#a8b8b6','#4f6b69'],F:['#d0b4a1','#8a6c64'],J:['#b4c0aa','#637a68'],P:['#c6bd9f','#756b51']};
  function makePortrait(type){const [a]=PALETTES[type[0]],[,b]=PALETTES[type[1]],[c]=PALETTES[type[2]],[,d]=PALETTES[type[3]],name=TYPE_NAMES[type];const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-label="${name}主题插画"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="640" height="360" rx="24" fill="url(#g)"/><circle cx="490" cy="100" r="120" fill="${b}" opacity=".55"/><path d="M0 280Q160 180 320 275T640 230V360H0Z" fill="${d}" opacity=".7"/><text x="42" y="95" fill="#fff" font-size="34" font-family="serif">${type} · ${name}</text><text x="42" y="145" fill="#fff" font-size="18" font-family="sans-serif">${TYPE_TAGLINES[type]}</text></svg>`;return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;}
  const INSIGHTS={
    E:['你常在互动、表达和外界反馈中获得启动感。交流可以帮助你展开思路、建立联系；这不意味着你必须喜欢所有社交。','主动开启交流、分享想法，并留意独处与互动之间适合自己的节奏。'],
    I:['你往往需要先有安静空间来整理感受和想法，再决定如何表达。独处有助于恢复，但并不代表不重视关系或不擅长合作。','深入专注、独立思考，并按自己的节奏分享观察与感受。'],
    S:['你更容易先注意到具体事实、可验证的信息和眼前经验。熟悉的例子与明确步骤，常能帮助你把事情稳稳落地。','观察细节、积累经验、核实信息，并在实践中逐步形成判断。'],
    N:['你常从整体、关联和可能性开始理解���息，喜欢把眼前线索延伸成新的方向。想象与概念能够为你打开选择空间。','发现联系、构想方向、提出假设，再挑选值得验证的可能。'],
    T:['做判断时，你往往先看事实、原则、标准和方案的逻辑后果。你在意公平与清晰，也可以在作决定时主动纳入人的实际感受。','分析利弊、厘清标准、解释推理，并确认决策对相关人的影响。'],
    F:['做判断时，你通常会考虑人的感受、价值和关系影响。理解每个人的需要，有助于找到更容易被接受、也更符合内心的方案。','理解他人、建立共识、重视价值，同时清楚表达自己的边界。'],
    J:['你更愿意先确认方向、安排步骤，并通过完成计划获得踏实感。明确的节点能帮助你推进重要任务。','规划先后、设定节点、持续推进，并为必要变化留出余地。'],
    P:['你倾向于保留选择空间，在行动中根据新信息调整方向。灵活探索有助于发现意料之外的机会。','适应变化、探索选项，并根据现场情况灵活应对。']
  };
  function renderReport(type,totals,answered){
    const letters=type.split('');
    const sectionsHtml=DIMENSION_KEYS.map((key,i)=>{const letter=letters[i],dim=DIMS[key],content=INSIGHTS[letter],percent=safePercent(totals[dim.a],totals[dim.b]),preferred=letter===dim.a?dim.left:dim.right;return `<section class="report-section"><span class="report-index">${dim.name}</span><h3>${preferred}</h3><p>${content[0]}</p><p>${content[1]}</p><div class="report-meter"><span style="width:${percent}%"></span></div><small>本维度已回答 ${answered[key]} 题</small></section>`;}).join('');
    // The synthesis is new integrated copy rather than repeating the four strength sentences above.
    const synthesis=`${TYPE_TAGLINES[type]}。本次类型是四个维度回答倾向的组合描述，并非固定标签或能力排名。你可以回想哪些具体题目最贴近真实的自己，并把结果当作继续探索的起点。`;
    const paragraphs=[...new Set([synthesis])];
    return `${sectionsHtml}<section class="report-section synthesis"><span class="report-index">YOUR SNAPSHOT</span><h3>把四个维度放在一起看</h3>${paragraphs.map(text=>`<p>${escapeHtml(text)}</p>`).join('')}</section>`;
  }
  function renderHistory(){const nodes=[$('historyList'),$('resultHistory')].filter(Boolean);let entries=[];try{entries=JSON.parse(localStorage.getItem('mbti-explore-history')||'[]');}catch{entries=[];}nodes.forEach(node=>{node.replaceChildren(...entries.map(entry=>{const item=document.createElement('p');item.textContent=`${entry.date} · ${entry.count} 题 · ${entry.type} ${TYPE_NAMES[entry.type]||''}`;return item;}));});}
  function saveHistory(type){let entries=[];try{entries=JSON.parse(localStorage.getItem('mbti-explore-history')||'[]');}catch{entries=[];}entries.unshift({type,count:selectedCount,date:new Date().toLocaleDateString('zh-CN')});localStorage.setItem('mbti-explore-history',JSON.stringify(entries.slice(0,10)));renderHistory();}
  function showResult(){const{totals,answered,type}=calculate();currentType=type;$('type').textContent=type;$('typeName').textContent=TYPE_NAMES[type];$('summary').textContent=`${TYPE_TAGLINES[type]}。以下内容反映本次回答中的相对倾向。`;$('typeArt').innerHTML=`<img class="mbti-portrait" src="${makePortrait(type)}" alt="${TYPE_NAMES[type]}主题插画">`;$('axes').innerHTML=DIMENSION_KEYS.map(key=>{const dim=DIMS[key],percent=safePercent(totals[dim.a],totals[dim.b]);return `<div class="axis-row"><div><span>${dim.left}</span><strong>${percent}%</strong><span>${dim.right}</span></div><div class="axis-track"><i style="width:${percent}%"></i></div></div>`;}).join('');const report=renderReport(type,totals,answered);$('report').innerHTML=report;$('charCount').textContent=`${report.replace(/<[^>]*>/g,'').length} 字`;$('reportBadge').textContent=`${selectedCount} 题`;saveHistory(type);go(sections.result);}

  document.querySelectorAll('.plan').forEach(button=>button.addEventListener('click',()=>choosePlan(button.dataset.count)));
  $('startBtn').addEventListener('click',startTest);
  $('nextBtn').addEventListener('click',()=>{if(answers[index]===null)return;if(index<questions.length-1){index++;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}else showResult();});
  $('prevBtn').addEventListener('click',()=>{if(index>0){index--;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}});
  $('exitBtn').addEventListener('click',()=>go(sections.home));$('changePlanBtn').addEventListener('click',()=>go(sections.home));$('retakeBtn').addEventListener('click',startTest);
  $('shareBtn').addEventListener('click',async()=>{const text=`我的 MBTI 探索结果：${currentType} · ${TYPE_NAMES[currentType]}\n${TYPE_TAGLINES[currentType]}`;try{await navigator.clipboard.writeText(text);$('shareBtn').textContent='已复制';setTimeout(()=>$('shareBtn').textContent='复制结果',1800);}catch{$('shareBtn').textContent='复制失败';}});
  renderHistory();
})();
