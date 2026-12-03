(function () {
  'use strict';

  var reportNode = document.getElementById('report');
  var typeNode = document.getElementById('type');
  var typeNameNode = document.getElementById('typeName');
  var resultNode = document.getElementById('result');
  if (!reportNode || !typeNode || !resultNode) return;

  var TYPE_NAMES = {
    ISTJ:'物流师', ISFJ:'守护者', INFJ:'提倡者', INTJ:'建筑师', ISTP:'鉴赏家', ISFP:'探险家', INFP:'调停者', INTP:'逻辑学家',
    ESTP:'企业家', ESFP:'表演者', ENFP:'竞选者', ENTP:'辩论家', ESTJ:'总经理', ESFJ:'执政官', ENFJ:'主人公', ENTJ:'指挥官'
  };
  var DIMS = [
    {name:'精力来源',first:'E',second:'I'},
    {name:'信息偏好',first:'S',second:'N'},
    {name:'判断方式',first:'T',second:'F'},
    {name:'生活节奏',first:'J',second:'P'}
  ];
  var TARGETS = {40:1000,100:4000,200:8000};
  var COMBOS = {
    'O-C':'乐观审辨型','O-H':'乐观共融型','A-C':'果断审辨型','A-H':'主动协和型'
  };
  var lastKey = '';

  function profileFromResult() {
    var match = typeNode.textContent.trim().match(/^[EI][SN][TF][JP]/);
    var raw = match ? match[0] : '';
    var rows = Array.prototype.slice.call(document.querySelectorAll('#axes .axis-row'));
    if (!raw || rows.length !== 4) return null;
    var leftShares = rows.map(function (row) {
      var strong = row.querySelector('strong');
      var value = strong ? Number(strong.textContent.replace('%','')) : 50;
      return isNaN(value) ? 50 : value;
    });
    var share = function (letter, index) { return letter === DIMS[index].first ? leftShares[index] : 100 - leftShares[index]; };
    var scores = { O: share('N',1)+share('F',2), A:share('E',0)+share('J',3), C:share('S',1)+share('T',2), H:share('I',0)+share('P',3) };
    var first = scores.O >= scores.A ? 'O' : 'A';
    var second = scores.C >= scores.H ? 'C' : 'H';
    return { raw:raw, code:raw+'-'+first+'-'+second, first:first, second:second, leftShares:leftShares };
  }

  function countTarget() {
    var badge = document.getElementById('reportBadge');
    var match = badge ? badge.textContent.match(/\d+/) : null;
    var count = match ? Number(match[0]) : 100;
    return {count:count, target:TARGETS[count] || TARGETS[100]};
  }

  function buildReport(profile, target) {
    var holder = document.createElement('div');
    var intro = document.createElement('p');
    intro.textContent = '你的 64 人格结果是 ' + profile.code + '：' + (TYPE_NAMES[profile.raw] || '') + '·' + COMBOS[profile.first+'-'+profile.second] + '。本结果用于自我探索与反思，不是临床诊断。';
    holder.appendChild(intro);

    DIMS.forEach(function (dim, index) {
      var letter = profile.raw[index];
      var side = letter === dim.first ? '偏向左侧倾向' : '偏向右侧倾向';
      var section = document.createElement('section'); section.className = 'report-section';
      var h = document.createElement('h3'); h.textContent = dim.name;
      var p = document.createElement('p'); p.textContent = '本次在“' + dim.name + '”维度中，结果为 ' + letter + '（' + side + '）。该比例可以帮助你理解不同情境下的自然反应。';
      section.appendChild(h); section.appendChild(p); holder.appendChild(section);
    });

    var strengths = ['能够结合具体事实与整体方向作出判断。','能够识别自己的行动节奏并为关系和目标留出调整空间。','能够在压力与变化中建立可执行的下一步。'];
    strengths.forEach(function (text, index) {
      var section = document.createElement('section'); section.className = 'report-section';
      var h = document.createElement('h3'); h.textContent = ['核心优势','沟通建议','成长方向'][index];
      var p = document.createElement('p'); p.textContent = text;
      section.appendChild(h); section.appendChild(p); holder.appendChild(section);
    });

    var round = 0;
    while (holder.textContent.length < target) {
      var index = round % 4;
      var section = document.createElement('section'); section.className = 'report-section';
      var h = document.createElement('h3'); h.textContent = '情境练习 · ' + ['日常决定','合作项目','学习变化','重要沟通'][index];
      var p = document.createElement('p');
      p.textContent = '回顾这个情境时，可以先写下事实、目标、重要关系和可接受的风险，再选择一个小而可验证的行动。完成后复盘：自己依据了哪些信息？行动是否符合当前需要？怎样在保持优势的同时给其他可能留出空间？';
      section.appendChild(h); section.appendChild(p); holder.appendChild(section);
      round++;
    }
    return holder;
  }

  function updateHistory(profile) {
    try {
      var entries = JSON.parse(localStorage.getItem('mbti-explore-history') || '[]');
      if (!Array.isArray(entries) || !entries.length) return;
      entries[0].profile64 = profile.code;
      localStorage.setItem('mbti-explore-history', JSON.stringify(entries.slice(0,10)));
      ['historyList','resultHistory'].forEach(function (id) {
        var node = document.getElementById(id);
        if (node && node.firstElementChild) node.firstElementChild.textContent = entries[0].date + ' · ' + entries[0].count + ' 题 · ' + profile.code + ' ' + (TYPE_NAMES[profile.raw] || '');
      });
    } catch (error) { console.warn('无法更新 64 人格历史记录：', error); }
  }

  function enhance() {
    var profile = profileFromResult(); if (!profile) return;
    var targetData = countTarget();
    var key = profile.code + ':' + targetData.count;
    if (key === lastKey) return; lastKey = key;
    typeNode.textContent = profile.code;
    var combo = COMBOS[profile.first+'-'+profile.second];
    if (typeNameNode) typeNameNode.textContent = (TYPE_NAMES[profile.raw] || '') + ' · ' + combo;
    var summary = document.getElementById('summary');
    if (summary) summary.textContent = '此画像结合了四项偏好与项目定义的风格组合，用于理解本次回答中的相对倾向。';
    var report = buildReport(profile, targetData.target);
    while (reportNode.firstChild) reportNode.removeChild(reportNode.firstChild);
    while (report.firstChild) reportNode.appendChild(report.firstChild);
    var charCount = document.getElementById('charCount');
    if (charCount) charCount.textContent = '约 ' + targetData.target + ' 字 · 当前 ' + reportNode.textContent.length + ' 字';
    updateHistory(profile);
  }

  var shareButton = document.getElementById('shareBtn');
  if (shareButton) shareButton.addEventListener('click', function (event) {
    event.preventEvent = true;
    event.preventDefault(); event.stopImmediatePropagation();
    var profile = profileFromResult(); if (!profile) return;
    var combo = COMBOS[profile.first+'-'+profile.second];
    var summary = document.getElementById('summary');
    var text = '我的 64 人格测试结果：' + profile.code + ' · ' + (TYPE_NAMES[profile.raw] || '') + '·' + combo + '\n' + (summary ? summary.textContent : '');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        shareButton.textContent = '已复制';
        setTimeout(function () { shareButton.textContent = '复制结果'; }, 1800);
      }).catch(function () { window.prompt('复制以下结果：', text); });
    } else {
      window.prompt('复制以下结果：', text);
    }
  }, true);

  new MutationObserver(function () { window.queueMicrotask(enhance); }).observe(resultNode, {childList:true,subtree:true,characterData:true});
  enhance();
})();
