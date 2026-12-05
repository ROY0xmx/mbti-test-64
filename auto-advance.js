(function () {
  'use strict';

  /* Convert the question bank and all current/future page copy to Simplified Chinese. */
  function loadChineseConverter() {
    var sources = [
      'https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/full.js',
      'https://unpkg.com/opencc-js@1.0.5/dist/umd/full.js'
    ];

    function initializeConverter() {
      if (!window.OpenCC || !window.OpenCC.Converter) return false;
      var convert = window.OpenCC.Converter({ from: 'tw', to: 'cn' });

      function convertPage() {
        document.documentElement.lang = 'zh-CN';
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
          if (node.parentElement && /^(SCRIPT|STYLE)$/i.test(node.parentElement.tagName)) continue;
          var converted = convert(node.nodeValue);
          if (converted !== node.nodeValue) node.nodeValue = converted;
        }
        Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (element) {
          ['aria-label', 'alt', 'title', 'placeholder'].forEach(function (name) {
            var value = element.getAttribute(name);
            if (value) element.setAttribute(name, convert(value));
          });
        });
        Array.prototype.forEach.call(document.querySelectorAll('meta[content]'), function (meta) {
          meta.setAttribute('content', convert(meta.getAttribute('content')));
        });
        (window.MBTI_QUESTION_BANK || []).forEach(function (question) {
          if (question.q) question.q = convert(question.q);
          if (question.c) question.c = convert(question.c);
        });
      }

      convertPage();
      new MutationObserver(convertPage).observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
      return true;
    }

    function loadSource(index) {
      if (initializeConverter()) return;
      if (index >= sources.length) {
        if (window.console && console.error) console.error('Unable to load the Traditional-to-Simplified Chinese converter from available CDNs.');
        return;
      }
      var script = document.createElement('script');
      var settled = false;
      var timeout = window.setTimeout(function () {
        if (settled) return;
        settled = true;
        script.onerror = null;
        script.onload = null;
        script.parentNode && script.parentNode.removeChild(script);
        loadSource(index + 1);
      }, 8000);
      script.src = sources[index];
      script.onload = function () {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        if (!initializeConverter()) loadSource(index + 1);
      };
      script.onerror = function () {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        loadSource(index + 1);
      };
      document.head.appendChild(script);
    }

    loadSource(0);
  }
  loadChineseConverter();

  /* Add individually authored scenarios to complete the question bank when needed. */
  var bank = window.MBTI_QUESTION_BANK;
  if (bank && bank.length < 340) {
    var supplementalQuestions = [
      ['SN', '深夜停電後，你到樓下查看公共照明，會先記下哪些樓層仍有電、哪些燈具熄滅嗎？'],
      ['SN', '第一次參加古蹟修復導覽時，你會觀察牆面材料和修補痕跡，了解實際施工方式嗎？'],
      ['SN', '收到朋友寄來的手沖咖啡豆，你會依包裝標示記錄水溫、粉量和沖煮時間嗎？'],
      ['SN', '社區公告電梯保養後運轉異音，你會比較聲音出現的時段和電梯停靠樓層嗎？'],
      ['SN', '在花市挑選一盆蘭花送人，你會檢查花苞、根系和盆土的實際狀態嗎？'],
      ['TF', '合租室友提出分攤水電費的新算法，你會先核對帳單數字和每人的使用期間嗎？'],
      ['TF', '策展小組收到兩份互相矛盾的展品資料，你會追查原始來源再決定標示內容嗎？'],
      ['TF', '志工排班臨時有人請假，你會依服務需求和每位志工已承擔的時數安排替補嗎？'],
      ['TF', '社區收到兩家修繕廠商的估價，你會比較施工範圍、保固條件和報價依據嗎？'],
      ['TF', '朋友請你協助判斷二手交易是否完成，你會查看雙方訊息、付款紀錄和交付約定嗎？'],
      ['JP', '家中收到家具送貨通知，你會先清出搬運動線並安排有人在家收貨嗎？'],
      ['JP', '參加週末的海岸淨灘活動，你會前一天確認集合地點、潮汐時間和所需裝備嗎？'],
      ['JP', '準備替長途旅行中的寵物安排照護，你會提前確認寄宿日期、交接用品和緊急聯絡方式嗎？'],
      ['JP', '工作室要舉辦作品開放日，你會把清潔、標示、接待和撤場分別排入準備時程嗎？']
    ];
    supplementalQuestions.slice(0, 340 - bank.length).forEach(function (row, index) {
      var number = String(bank.length + index + 1);
      bank.push({ d: row[0], id: row[0] + '-' + number, q: row[1], c: '請依照你在這類實際情境中的自然反應作答。' });
    });
  }

  /* 此腳本只提供答題輔助，不改寫、抽取、重排或生成題庫題目。 */
  var autoAdvanceButton = document.createElement('button');
  autoAdvanceButton.type = 'button';
  autoAdvanceButton.className = 'text-button auto-advance-toggle';
  autoAdvanceButton.id = 'autoAdvanceBtn';
  autoAdvanceButton.setAttribute('aria-pressed', 'false');
  autoAdvanceButton.textContent = '選擇後自動下一題：關';
  var navigation = document.querySelector('.quiz-navigation');
  if (navigation) navigation.insertBefore(autoAdvanceButton, document.getElementById('nextBtn'));
  var enabled = false;
  autoAdvanceButton.addEventListener('click', function () {
    enabled = !enabled;
    autoAdvanceButton.setAttribute('aria-pressed', String(enabled));
    autoAdvanceButton.textContent = '選擇後自動下一題：' + (enabled ? '開' : '關');
    autoAdvanceButton.classList.toggle('is-selected', enabled);
  });
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!(target instanceof Element)) target = target.parentElement;
    var choice = target && target.closest ? target.closest('#choices .answer-option') : null;
    if (choice && enabled) window.setTimeout(function () {
      var nextButton = document.getElementById('nextBtn');
      if (enabled && nextButton && !nextButton.disabled) nextButton.click();
    }, 0);
  }, true);
})();
