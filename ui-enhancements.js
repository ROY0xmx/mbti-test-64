(() => {
  'use strict';
  const result = document.getElementById('result');
  const typeNode = document.getElementById('type');
  const typeNames = {
    ISTJ:'务实的组织者', ISFJ:'细致的守护者', INFJ:'有洞察的引路人', INTJ:'独立的策略家',
    ISTP:'冷静的解题者', ISFP:'敏锐的体验者', INFP:'理想的探索者', INTP:'独立的思考者',
    ESTP:'灵活的行动者', ESFP:'热情的体验者', ENFP:'充满可能的点子者', ENTP:'敏捷的创新者',
    ESTJ:'果断的执行者', ESFJ:'友善的协调者', ENFJ:'温暖的引路人', ENTJ:'目标导向的领导者'
  };
  const palettes = {
    E:['#b8c5a5','#607966','#e8d6ad'], I:['#9daeb4','#526878','#e3c9a6'],
    S:['#b2c4a3','#627a62','#e7d2a4'], N:['#c4b8cb','#716785','#e6d6ae'],
    T:['#a8b8b6','#4f6b69','#d5c6a9'], F:['#d0b4a1','#8a6c64','#f0d8b7'],
    J:['#b4c0aa','#637a68','#d9c69e'], P:['#c6bda8','#82745e','#e7d7b4']
  };
  function escapeXml(value){return String(value).replace(/[<>&"']/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[char]));}
  function portrait(type, title) {
    const colors = type.split('').map(letter=>palettes[letter]);
    const primary = colors[0][0], deep = colors[1][1], highlight = colors[2][2], secondary = colors[3][0];
    const seed = type.split('').reduce((sum,letter)=>sum+letter.charCodeAt(0),0);
    const stars = Array.from({length:18},(_,i)=>{const x=(seed*(i+7)*17)%1160+20,y=(seed*(i+13)*11)%430+20,r=i%5===0?2.3:1.2;return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${i%3===0?.85:.45}"/>`;}).join('');
    const artwork = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${primary}"/><stop offset=".53" stop-color="${deep}"/><stop offset="1" stop-color="${secondary}"/></linearGradient><radialGradient id="glow"><stop stop-color="${highlight}" stop-opacity=".9"/><stop offset="1" stop-color="${highlight}" stop-opacity="0"/></radialGradient><pattern id="grain" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#fff" opacity=".14"/></pattern></defs><rect width="1200" height="480" fill="url(#g)"/><circle cx="850" cy="235" r="290" fill="url(#glow)" opacity=".75"/><path d="M0 390 Q200 300 380 388 T760 365 T1200 330 V480 H0Z" fill="#172a27" opacity=".24"/><circle cx="850" cy="205" r="120" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1"/><circle cx="850" cy="205" r="88" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1"/><path d="M735 205h230M850 90v230" stroke="#fff" stroke-opacity=".15"/><path d="M850 87c52 34 87 76 87 118s-35 84-87 118c-52-34-87-76-87-118s35-84 87-118Z" fill="${highlight}" fill-opacity=".3" stroke="#fff" stroke-opacity=".48"/><path d="M850 115c-24 34-33 64-33 90s9 56 33 90c24-34 33-64 33-90s-9-56-33-90Z" fill="#fff" fill-opacity=".16"/><path d="M798 205h104M850 153v104" stroke="#fff" stroke-opacity=".4"/><circle cx="850" cy="205" r="7" fill="#fff"/>${stars}<rect width="1200" height="480" fill="url(#grain)"/><text x="70" y="78" fill="#fff" fill-opacity=".78" font-family="Arial,sans-serif" font-size="13" letter-spacing="5">A STUDY OF PERSONALITY</text><text x="70" y="300" fill="#fff" font-family="Georgia,serif" font-size="118" letter-spacing="5">${type}</text><text x="77" y="344" fill="#fff" fill-opacity=".88" font-family="Arial,sans-serif" font-size="20" letter-spacing="3">${escapeXml(title)}</text><path d="M78 374h190" stroke="#fff" stroke-opacity=".55"/><text x="77" y="410" fill="#fff" fill-opacity=".72" font-family="Arial,sans-serif" font-size="11" letter-spacing="3">PERSONALITY, IN YOUR OWN LIGHT</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(artwork)}`;
  }
  function addPortrait(){
    if(!result||!typeNode) return;
    const type=typeNode.textContent.trim();
    if(!/^[EI][SN][TF][JP]$/.test(type)) return;
    const title=typeNames[type]||'你的性格画像';
    let card=result.querySelector('.mbti-portrait');
    if(!card){card=document.createElement('figure');card.className='mbti-portrait';const line=result.querySelector('.type-line');if(line)line.insertAdjacentElement('afterend',card);}
    card.replaceChildren();
    const image=document.createElement('img');image.src=portrait(type,title);image.alt=`${type} ${title} 个性化MBTI视觉画像`;
    const caption=document.createElement('figcaption');caption.className='portrait-caption';caption.innerHTML=`<strong>${escapeXml(type)} · ${escapeXml(title)}</strong><span>YOUR PERSONALITY PORTRAIT</span>`;
    card.append(image,caption);
  }
  if(typeNode){new MutationObserver(addPortrait).observe(typeNode,{childList:true,characterData:true,subtree:true});addPortrait();}
})();
