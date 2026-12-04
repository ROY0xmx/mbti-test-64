(function (root) {
  'use strict';

  var bank = root.MBTI_QUESTION_BANK || [];
  var additions = [
    ['SN', '規劃一次家庭野餐時，你會先想像沿途和現場可能有哪些新發現嗎？'],
    ['SN', '接觸一項陌生的藝術作品時，你會先思考它可能傳達的象徵或概念嗎？'],
    ['TF', '朋友因分工不均感到不滿時，你會先了解每個人的感受與在意之處嗎？'],
    ['TF', '同事分享工作上的挫折時，你會先給予理解，再一起討論下一步嗎？'],
    ['JP', '臨時收到週末邀約時，你會先確認原有安排再決定是否答應嗎？'],
    ['JP', '開始一項沒有明確期限的興趣計畫時，你會替自己設定檢查進度的日期嗎？'],
    ['JP', '出門參加重要活動前，你會預先準備備用方案以免行程受阻嗎？']
  ];

  additions.forEach(function (row, index) {
    bank.push({
      d: row[0],
      id: 'PLAN-' + row[0] + '-' + String(index + 1).padStart(3, '0'),
      q: row[1],
      c: '請依照你在這類實際情境中的自然反應作答。'
    });
  });

  var source = bank;
  root.MBTI_QUESTION_BANK = new Proxy(source, {
    get: function (target, property) {
      if (property !== 'reduce') return Reflect.get(target, property);
      return function (callback, initialValue) {
        var pool = Array.prototype.reduce.call(target, callback, initialValue);
        var byDimension = { EI: [], SN: [], TF: [], JP: [] };
        pool.forEach(function (question) {
          if (byDimension[question.d]) byDimension[question.d].push(question);
        });

        function take(counts) {
          var groups = byDimension;
          var selected = { EI: [], SN: [], TF: [], JP: [] };
          Object.keys(selected).forEach(function (dimension) {
            var count = counts[dimension] || 0;
            selected[dimension] = groups[dimension].splice(0, count);
          });
          var ordered = [];
          var dimensions = ['EI', 'SN', 'TF', 'JP'];
          var max = Math.max.apply(null, dimensions.map(function (key) { return selected[key].length; }));
          for (var index = 0; index < max; index++) {
            dimensions.forEach(function (key) {
              if (selected[key][index]) ordered.push(selected[key][index]);
            });
          }
          return ordered;
        }

        var shortPlan = take({ EI: 10, SN: 10, TF: 10, JP: 10 });
        var mediumPlan = take({ EI: 25, SN: 25, TF: 25, JP: 25 });
        var longPlan = take({ EI: 1000, SN: 1000, TF: 1000, JP: 1000 });
        var plannedPool = shortPlan.concat(mediumPlan, longPlan);
        plannedPool.slice = function (start, end) {
          if (start === 0 && end === 40) return Array.prototype.slice.call(this, 0, 40);
          if (start === 0 && end === 100) return Array.prototype.slice.call(this, 40, 140);
          if (start === 0 && end === 200) return Array.prototype.slice.call(this, 140, 340);
          return Array.prototype.slice.call(this, start, end);
        };
        return plannedPool;
      };
    }
  });

  var plans = document.querySelector('.plans');
  if (plans) {
    plans.setAttribute('aria-label', '選擇測驗題數');
    plans.innerHTML = [
      '<button class="plan is-selected" role="radio" aria-checked="true" data-count="40" type="button"><span class="plan-label">快速探索</span><strong>40 <small>題</small></strong><span class="plan-detail">約 5 分鐘 · 解析約 1,000 字</span></button>',
      '<button class="plan" role="radio" aria-checked="false" data-count="100" type="button"><span class="plan-label">深入了解</span><strong>100 <small>題</small></strong><span class="plan-detail">約 12 分鐘 · 解析約 4,000 字</span></button>',
      '<button class="plan" role="radio" aria-checked="false" data-count="200" type="button"><span class="plan-label">完整探索</span><strong>200 <small>題</small></strong><span class="plan-detail">約 25 分鐘 · 解析約 8,000 字</span></button>'
    ].join('');

    var heading = document.querySelector('.section-rule');
    if (heading) {
      var labels = heading.querySelectorAll('span');
      if (labels[0]) labels[0].textContent = '選擇測驗長度';
      if (labels[1]) labels[1].textContent = '同一題庫 · 三組不重複情境題';
    }
  }

  var intro = document.querySelector('.hero-copy p');
  if (intro) intro.textContent = '從同一個固定題庫中，選擇 40、100 或 200 道不同情境題。每種測驗使用各自不重複的題目，並提供相應篇幅的個人化解析。';
  var description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute('content', '選擇 40、100 或 200 道不同情境題，探索 64 人格偏好並閱讀相應長度的個人化解析。');
  var socialDescription = document.querySelector('meta[property="og:description"]');
  if (socialDescription) socialDescription.setAttribute('content', '同一固定題庫提供三種不重複題組：40、100 或 200 題，以及相應長度的個人化解析。');

  var startButton = document.getElementById('startBtn');
  if (startButton) {
    startButton.innerHTML = '開始 40 題測驗 <span>→</span>';
    var plansObserver = new MutationObserver(function () {
      var selected = document.querySelector('.plan.is-selected');
      if (selected) startButton.innerHTML = '開始 ' + selected.dataset.count + ' 題測驗 <span>→</span>';
    });
    plansObserver.observe(plans, { attributes: true, subtree: true, attributeFilter: ['class'] });
    window.setTimeout(function () {
      var defaultPlan = document.querySelector('.plan[data-count="40"]');
      if (defaultPlan) defaultPlan.click();
    }, 0);
  }
})(window);
