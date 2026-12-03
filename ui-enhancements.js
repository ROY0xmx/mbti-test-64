(function () {
  'use strict';
  var result = document.getElementById('result');
  var typeNode = document.getElementById('type');
  var names = {
    ISTJ:'物流师', ISFJ:'守卫者', INFJ:'提倡者', INTJ:'建筑师',
    ISTP:'鉴赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家',
    ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  var colors = {
    E:['#d7ad79','#485e49'], I:['#9caec2','#44596d'],
    S:['#b8c5a6','#50694e'], N:['#c0afd0','#665879'],
    T:['#9ab8b2','#3f6861'], F:['#d9aaa0','#805a59'],
    J:['#b3c5a7','#526f59'], P:['#c8b994','#756447']
  };
  var scenes = {
    ISTJ:['书桌、日历与整齐档案','沉稳的秩序感'], ISFJ:['窗边植物、书本与温暖灯光','细致的守护力'], INFJ:['山间微光、星轨与远方小径','安静的洞察力'], INTJ:['几何建筑、星图与结构线条','清晰的策略感'],
    ISTP:['工作台、工具与金属细节','冷静的动手力'], ISFP:['画布、花叶与柔和光影','敏锐的审美力'], INFP:['森林小径、书页与萤光','丰沛的想象力'], INTP:['草图、公式与悬浮几何','好奇的探索力'],
    ESTP:['城市街角、运动线条与日光','果断的行动力'], ESFP:['舞台灯光、音乐与暖色光斑','鲜活的表达力'], ENFP:['旷野、气球与彩色路径','开放的可能性'], ENTP:['灵感便签、实验器材与折线','灵活的创造力'],
    ESTJ:['整洁的工作台、时间表与城市轮廓','高效的组织力'], ESFJ:['餐桌、花束与相聚的人影','温暖的连接力'], ENFJ:['晨光、同行者与开阔道路','鼓舞他人的力量'], ENTJ:['宏伟阶梯、旗帜与远景城市','坚定的领导力']
  };

  function escapeXml(value) {
    return String(value).replace(/[<>&"']/g, function (char) {
      var replacements = {'<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&apos;'};
      return replacements[char];
    });
  }

  function makeArt(type) {
    var sceneData = scenes[type] || ['抽象色块与流动线条','独特的个人风格'];
    var scene = sceneData[0], trait = sceneData[1];
    var a = colors[type.charAt(0)][0];
    var b = colors[type.charAt(1)][1];
    var c = colors[type.charAt(2)][0];
    var d = colors[type.charAt(3)][1];
    var id = 'art-' + type.toLowerCase();
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" role="img"><defs><linearGradient id="' + id + '-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="#f7f3e8"/></linearGradient></defs><rect width="1200" height="560" rx="36" fill="url(#' + id + '-bg)"/><circle cx="930" cy="118" r="180" fill="' + c + '" opacity=".38"/><path d="M0 440 C250 280 430 520 680 340 S990 160 1200 260" fill="none" stroke="' + d + '" stroke-width="18" opacity=".55"/><text x="70" y="105" fill="#26372f" font-size="26" font-family="Georgia,serif">' + escapeXml(scene) + '</text><text x="70" y="500" fill="#26372f" font-size="30" font-family="Georgia,serif">' + escapeXml(trait) + '</text><text x="1050" y="500" text-anchor="end" fill="#26372f" font-size="72" font-family="Georgia,serif">' + escapeXml(type) + '</text></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function update() {
    if (!result || !typeNode) return;
    var type = typeNode.textContent.trim();
    if (!/^[EI][SN][TF][JP]$/.test(type)) return;
    var card = result.querySelector('.mbti-portrait');
    if (!card) {
      card = document.createElement('figure');
      card.className = 'mbti-portrait';
      var line = result.querySelector('.type-line');
      if (line) line.insertAdjacentElement('afterend', card);
    }
    var image = document.createElement('img');
    image.src = makeArt(type);
    image.alt = type + ' ' + (names[type] || '') + ' personality profile illustration';
    image.loading = 'lazy';
    var caption = document.createElement('figcaption');
    caption.className = 'portrait-caption';
    caption.innerHTML = '<strong>' + escapeXml(type) + ' · ' + escapeXml(names[type] || '性格画像') + '</strong><span>MBTI TYPE PORTRAIT</span>';
    if (card.replaceChildren) card.replaceChildren(image, caption); else {
      while (card.firstChild) card.removeChild(card.firstChild);
      card.appendChild(image); card.appendChild(caption);
    }
  }

  if (typeNode) {
    new MutationObserver(update).observe(typeNode, {childList:true, characterData:true, subtree:true});
    update();
  }
})();
