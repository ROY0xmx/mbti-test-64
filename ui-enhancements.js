(() => {
  'use strict';
  const result = document.getElementById('result');
  const typeNode = document.getElementById('type');
  const names = {
    ISTJ:'物流师', ISFJ:'守卫者', INFJ:'提倡者', INTJ:'建筑师',
    ISTP:'鉴赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家',
    ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  const colors = {
    E:['#d7ad79','#485e49'], I:['#9caec2','#44596d'],
    S:['#b8c5a6','#50694e'], N:['#c0afd0','#665879'],
    T:['#9ab8b2','#3f6861'], F:['#d9aaa0','#805a59'],
    J:['#b3c5a7','#526f59'], P:['#c8b994','#756447']
  };
  const scenes = {
    ISTJ:['书桌、日历与整齐档案','沉稳的秩序感'], ISFJ:['窗边植物、书本与温暖灯光','细致的守护力'], INFJ:['山间微光、星轨与远方小径','安静的洞察力'], INTJ:['几何建筑、星图与结构线条','清晰的策略感'],
    ISTP:['工作台、工具与金属细节','冷静的动手力'], ISFP:['画布、花叶与柔和光影','敏锐的审美力'], INFP:['森林小径、书页与萤光','丰沛的想象力'], INTP:['草图、公式与悬浮几何','好奇的探索力'],
    ESTP:['城市街角、运动线条与日光','果断的行动力'], ESFP:['舞台灯光、音乐与暖色光斑','鲜活的表达力'], ENFP:['旷野、气球与彩色路径','开放的可能性'], ENTP:['灵感便签、实验器材与折线','灵活的创造力'],
    ESTJ:['整洁的工作台、时间表与城市轮廓','高效的组织力'], ESFJ:['餐桌、花束与相聚的人影','温暖的连接力'], ENFJ:['晨光、同行者与开阔道路','鼓舞他人的力量'], ENTJ:['宏伟阶梯、旗帜与远景城市','坚定的领导力']
  };
  function escapeXml(value){return String(value).replace(/[<>&"']/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[char]));}
  function makeArt(type) {
    const [scene,trait]=scenes[type]||['抽象色块与流动线条','独特的个人风格'];
    const [a]=colors[type[0]], [,b]=colors[type[1]], [c]=colors[type[2]], [,d]=colors[type[3]];
    const id=`art-${type.toLowerCase()}`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" role="img"><defs><linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient><radialGradient id="${id}-glow"><stop stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><pattern id="${id}-dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".17"/></pattern></defs><rect width="1200" height="560" fill="url(#${id}-bg)"/><circle cx="890" cy="250" r="300" fill="url(#${id}-glow)" opacity=".8"/><circle cx="890" cy="250" r="154" fill="none" stroke="#fff" stroke-opacity=".24"/><circle cx="890" cy="250" r="112" fill="none" stroke="#fff" stroke-opacity=".3"/><path d="M0 450Q250 350 470 440T900 410T1200 390V560H0Z" fill="#182c28" opacity=".22"/><path d="M810 250h160M890 170v160M835 195l110 110M945 195 835 305" stroke="#fff" stroke-opacity=".25"/><circle cx="890" cy="250" r="11" fill="#fff" opacity=".8"/><rect width="1200" height="560" fill="url(#${id}-dots)"/><text x="72" y="78" fill="#fff" fill-opacity=".8" font-family="Arial,sans-serif" font-size="13" letter-spacing="5">A LITTLE CLOSER TO YOURSELF</text><text x="70" y="330" fill="#fff" font-family="Georgia,serif" font-size="142" letter-spacing="2">${type}</text><text x="79" y="380" fill="#fff" fill-opacity=".94" font-family="Arial,sans-serif" font-size="27">${escapeXml(names[type]||'性格画像')}</text><path d="M80 416h176" stroke="#fff" stroke-opacity=".55"/><text x="80" y="454" fill="#fff" fill-opacity=".84" font-family="Arial,sans-serif" font-size="15">${escapeXml(scene)} · ${escapeXml(trait)}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }
  function update() {
    if(!result||!typeNode) return;
    const type=typeNode.textContent.trim();
    if(!/^[EI][SN][TF][JP]$/.test(type)) return;
    let card=result.querySelector('.mbti-portrait');
    if(!card){
      card=document.createElement('figure');
      card.className='mbti-portrait';
      const line=result.querySelector('.type-line');
      if(line) line.insertAdjacentElement('afterend',card);
    }
    const image=document.createElement('img');
    image.src=makeArt(type);
    image.alt=`${type} ${names[type]||''} personality profile illustration`;
    image.loading='lazy';
    const caption=document.createElement('figcaption');
    caption.className='portrait-caption';
    caption.innerHTML=`<strong>${escapeXml(type)} · ${escapeXml(names[type]||'性格画像')}</strong><span>MBTI TYPE PORTRAIT</span>`;
    card.replaceChildren(image,caption);
  }
  if(typeNode){new MutationObserver(update).observe(typeNode,{childList:true,characterData:true,subtree:true});update();}
})();
