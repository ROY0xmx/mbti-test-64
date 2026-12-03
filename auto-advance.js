(function () {
  'use strict';

  var autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '选择后自动下一题：关';

  var navigation = document.querySelector('.quiz-navigation');
  if (!navigation) return;
  navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));

  var enabled = false;
  autoAdvanceButton.addEventListener('click', function () {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = '选择后自动下一题：' + (enabled ? '开' : '关');
    autoAdvanceButton.classList.toggle('is-selected', enabled);
  });

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) target = event.target.parentElement;
    if (!target) return;
    var choice = target.closest ? target.closest('#choices .answer-option') : null;
    if (!choice || !enabled) return;

    window.setTimeout(function () {
      if (!enabled) return;
      var nextButton = document.getElementById('nextBtn');
      if (nextButton && !nextButton.disabled) nextButton.click();
    }, 0);
  }, true);

  /* Older versions of the EI bank could not supply the 50 questions needed for
     a balanced 200-question test. Top up that dimension while the app builds
     its pool, keeping all original questions and answer scoring unchanged. */
  (function addEiQuestions() {
    var supplementalSettings = [
      '第一次参加邻里活动', '和朋友一起筹备一次聚餐', '进入新的工作或学习团队',
      '收到一项需要协作完成的任务', '参加一场主题分享会', '开始一段新的兴趣练习',
      '与熟人约好共度周末', '在公共场合等待活动开始', '加入一次临时组队的游戏',
      '与他人讨论一个尚未定型的计划'
    ];
    var supplementalPrompts = [
      '让自己进入状态', '了解大家目前的想法', '决定先和谁建立联系',
      '分享自己的初步感受', '安排独处与交流的时间'
    ];
    var nativeFilter = Array.prototype.filter;
    var restoreTimer = null;

    function restoreFilter() {
      if (Array.prototype.filter !== nativeFilter) Array.prototype.filter = nativeFilter;
      if (restoreTimer !== null) window.clearTimeout(restoreTimer);
      restoreTimer = null;
    }

    function onStartClick(event) {
      var target = event.target;
      if (target && target.nodeType !== 1) target = target.parentElement;
      if (!target || !target.closest || !target.closest('#startBtn, #retakeBtn')) return;

      /* Build the extension only once; the app caches its generated pool. */
      if (Array.prototype.filter !== nativeFilter) return;
      Array.prototype.filter = function (callback, thisArg) {
        var result = nativeFilter.call(this, callback, thisArg);
        var first = result.length ? result[0] : null;
        if (!first || first.d !== 'EI' || typeof first.id !== 'string' || !Array.isArray(first.o)) return result;

        restoreFilter();
        if (result.length >= 50) return result;

        var expanded = result.slice();
        var seen = {};
        expanded.forEach(function (question) { seen[question.q] = true; });
        var template = result[0];
        for (var i = 0; expanded.length < 50 && i < supplementalSettings.length * supplementalPrompts.length; i++) {
          var setting = supplementalSettings[i % supplementalSettings.length];
          var prompt = supplementalPrompts[Math.floor(i / supplementalSettings.length)];
          var text = '在' + setting + '时，你通常会先' + prompt + '？';
          if (seen[text]) continue;
          seen[text] = true;
          expanded.push({
            d: 'EI',
            id: 'EI-extra-' + i,
            q: text,
            c: '情境：' + setting + '。请根据你真实、自然的反应作答。',
            o: template.o.map(function (option) { return [option[0], option[1]]; })
          });
        }
        return expanded;
      };

      /* Do not leave a global Array method patched if pool construction fails. */
      restoreTimer = window.setTimeout(restoreFilter, 0);
    }

    document.addEventListener('click', onStartClick, true);
  })();
})();
