(() => {
  'use strict';
  const holder = document.getElementById('choices');
  const labels = {
    '精力流向': {
      left: '先和熟悉的人交流，在互动中理清想法。',
      middle: '看当时状态安排：交流一会儿，也留出安静时间。',
      right: '先独自整理思绪，再决定是否与人分享。'
    },
    '信息关注': {
      left: '先核对眼前的事实、细节和实际做法。',
      middle: '从具体例子入手，再归纳整体规律。',
      right: '先把握整体趋势，再探索潜在可能。'
    },
    '判断方式': {
      left: '先按一致的原则比较方案，明确判断依据。',
      middle: '先梳理事实，再兼顾相关人的实际感受。',
      right: '先理解每个人的需要，寻找彼此都能接受的办法。'
    },
    '生活方式': {
      left: '提前排好步骤和时间，按计划逐项推进。',
      middle: '先确定关键节点，其他安排视进度调整。',
      right: '保留多种可能，根据新情况灵活决定。'
    }
  };
  const selectedByQuestion = new Map();
  let rendering = false;

  function originalText(button) {
    const text = [...button.querySelectorAll('span')].find(span => !span.classList.contains('letter'));
    return (text?.textContent || button.textContent).replace(/^[AB]\s*/, '').trim();
  }

  function addStyles() {
    if (document.getElementById('mbti-ui-refresh')) return;
    const style = document.createElement('style');
    style.id = 'mbti-ui-refresh';
    style.textContent = `
      :root{--ink:#172a27;--muted:#73817a;--purple:#53796c;--purple-dark:#365d51;--lav:#eaf1ed;--line:#e4e9e5;--paper:#fff;--bg:#f4f6f3;--shadow:0 24px 80px rgba(27,48,38,.09)}
      body{background:radial-gradient(ellipse at 12% 0%,#e9eee7 0,transparent 35%),var(--bg);color:var(--ink)}
      .shell{width:min(100% - 32px,1020px);padding-top:26px}
      .brand{color:#31473e;font-size:14px;letter-spacing:.08em}.brand-mark{border-radius:11px;background:#233b32;color:#f8f6ef}
      .card{border:1px solid #e6eae5;border-radius:26px;background:rgba(255,255,255,.96);box-shadow:var(--shadow)}
      .home,.quiz,.result{padding:clamp(24px,5.5vw,58px)}
      .hero h1,.question-wrap h2,.report-heading h2{font-family:Georgia,'Noto Serif SC',serif;font-weight:500;letter-spacing:-.04em}
      .hero h1{font-size:clamp(38px,6.6vw,66px);line-height:1.18}.hero h1 em{color:#648274;font-style:normal}
      .hero p,.choice-heading p,.plan-desc,.plan-meta,.start-area p{color:var(--muted)}
      .plans{gap:12px}.plan{min-height:174px;padding:19px;border-radius:17px;border-color:var(--line);transition:transform .2s,border-color .2s,box-shadow .2s}
      .plan:hover{transform:translateY(-3px);border-color:#a9bcb0;box-shadow:0 12px 28px #1e3a2a12}.plan.selected{border-color:#698a78;background:linear-gradient(145deg,#f3f7f3,#fff 72%);box-shadow:inset 0 0 0 1px #698a7830}
      .btn{border-radius:12px;background:#233b32}.btn:hover{background:#365b4e}
      .quiz-head{margin-bottom:34px}.quiz-progress{padding:0 2px}.progress{height:5px;border-radius:8px;background:#edf0ec}.progress span{border-radius:8px;background:linear-gradient(90deg,#789686,#c9ad7d)}
      .back-home{border-color:var(--line);color:#365d51}.question-number{color:#9ba69f;font-size:10px;letter-spacing:.2em}.question-wrap h2{font-size:clamp(26px,4.2vw,40px);line-height:1.35}.question-wrap>p{margin-bottom:18px;color:var(--muted)}
      .choice-instruction{display:flex;align-items:center;gap:8px;margin:0 0 12px;color:#78867e;font-size:11px}.choice-instruction:before{content:'✦';color:#b69a69}
      .choices.five-choices{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
      .five-option{min-width:0;min-height:150px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:18px;padding:15px;border:1px solid #e5e9e4;border-radius:16px;background:#fff;color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s,background .18s}
      .five-option:hover{transform:translateY(-3px);border-color:#a7b9aa;box-shadow:0 12px 24px #273c2c10}
      .five-option[aria-pressed=true]{border-color:#6f907d;background:linear-gradient(145deg,#f2f6f1,#fff);box-shadow:inset 0 0 0 1px #6f907d30,0 8px 20px #273c2c0c}
      .five-option-marker{width:26px;height:26px;display:grid;place-items:center;flex:0 0 26px;border:1px solid #dfe6df;border-radius:50%;color:#748b7b;font-size:10px;font-weight:700}
      .five-option[aria-pressed=true] .five-option-marker{border-color:#668675;background:#668675;color:#fff}
      .five-option-text{font-size:12px;line-height:1.65}.nav{margin-top:24px}.nav .btn{min-height:46px}
      .type-line h1{color:#253d32;font-family:Georgia,'Noto Serif SC',serif;font-weight:500;letter-spacing:.04em}.type-line h2{color:#718379}.mbti-portrait{border:1px solid #e4e8df;border-radius:22px;box-shadow:0 14px 36px #26392b12}
      .axes{gap:10px}.axis-row{border:1px solid var(--line);border-radius:14px;background:#fbfcfa}.axis-fill{background:linear-gradient(90deg,#698775,#c2a678)}
      .report{color:#59655e;line-height:1.95}.report h3{margin-top:28px;color:#253d32;font-family:Georgia,'Noto Serif SC',serif;font-weight:500}
      .disclaimer{border-radius:12px;background:#f4f6f2;color:#808a83}.history{border-color:var(--line)}footer{color:#98a29a}
      @media(max-width:760px){.shell{width:min(100% - 22px,620px);padding-top:16px}.plans{gap:8px}.plan{min-height:155px;padding:13px}.choices.five-choices{grid-template-columns:1fr;gap:8px}.five-option{min-height:62px;flex-direction:row;align-items:center;justify-content:flex-start;gap:13px;padding:11px 13px}.five-option-text{font-size:13px}.axes{grid-template-columns:1fr}}
      @media(max-width:460px){.home,.quiz,.result{padding:23px 18px}.plans{grid-template-columns:1fr}.plan{min-height:unset;padding:14px 16px}.plan strong{display:inline-block;margin:12px 8px 0 0}.plan-desc{display:inline}.plan-meta{margin-top:8px}.hero h1{font-size:39px}.question-wrap h2{font-size:27px}}
    `;
    document.head.append(style);
  }

  function enhance() {
    if (!holder || rendering) return;
    const originals = [...holder.querySelectorAll('button.answer')];
    if (originals.length !== 2) return;
    addStyles();
    const dimension = document.getElementById('dimensionLabel')?.textContent.trim();
    const copy = labels[dimension];
    if (!copy) return;
    const question = document.getElementById('questionNumber')?.textContent.trim() || '';
    let instruction = document.getElementById('choice-instruction');
    if (!instruction) {
      instruction = document.createElement('div');
      instruction.id = 'choice-instruction';
      instruction.className = 'choice-instruction';
      instruction.textContent = '选择最贴近你在这个情境中自然做法的一项';
      holder.insertAdjacentElement('beforebegin', instruction);
    }
    const leftAnswer = originalText(originals[0]);
    const rightAnswer = originalText(originals[1]);
    const options = [
      [leftAnswer, 0],
      [copy.left, 0],
      [copy.middle, null],
      [copy.right, 1],
      [rightAnswer, 1]
    ];
    const previous = selectedByQuestion.get(question);
    const oldSide = originals.findIndex(button => button.classList.contains('selected'));
    const buttons = options.map(([label, side], optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'five-option';
      const selected = previous === optionIndex || (previous === undefined && oldSide === side && side !== null && optionIndex === (side === 0 ? 0 : 4));
      button.setAttribute('aria-pressed', String(selected));
      const marker = document.createElement('span');
      marker.className = 'five-option-marker';
      marker.textContent = String.fromCharCode(65 + optionIndex);
      const text = document.createElement('span');
      text.className = 'five-option-text';
      text.textContent = label;
      button.append(marker, text);
      button.addEventListener('click', () => {
        let resolvedSide = side;
        if (resolvedSide === null) {
          const answeredLeft = [...selectedByQuestion.entries()].filter(([key, value]) => key.startsWith(`${dimension}:`) && options[value]?.[1] === 0).length;
          const answeredRight = [...selectedByQuestion.entries()].filter(([key, value]) => key.startsWith(`${dimension}:`) && options[value]?.[1] === 1).length;
          resolvedSide = answeredLeft <= answeredRight ? 0 : 1;
        }
        selectedByQuestion.set(question, optionIndex);
        originals[resolvedSide].click();
      });
      return button;
    });
    rendering = true;
    holder.classList.add('five-choices');
    holder.replaceChildren(...buttons);
    rendering = false;
  }

  if (holder) {
    addStyles();
    new MutationObserver(enhance).observe(holder, { childList: true });
    document.getElementById('startBtn')?.addEventListener('click', () => setTimeout(() => { selectedByQuestion.clear(); enhance(); }, 0));
    document.getElementById('retakeBtn')?.addEventListener('click', () => setTimeout(() => { selectedByQuestion.clear(); enhance(); }, 0));
    enhance();
  }
})();
