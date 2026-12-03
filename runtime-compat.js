(function (window, document) {
  'use strict';

  /* Small ES5-compatible shims used by the app and its enhancement scripts. */
  if (!Object.values) Object.values = function (object) {
    return Object.keys(object).map(function (key) { return object[key]; });
  };
  if (!Object.fromEntries) Object.fromEntries = function (entries) {
    var result = {};
    Array.prototype.forEach.call(entries, function (entry) { result[entry[0]] = entry[1]; });
    return result;
  };
  if (!Number.isInteger) Number.isInteger = function (value) {
    return typeof value === 'number' && isFinite(value) && Math.floor(value) === value;
  };
  if (!Array.prototype.fill) Array.prototype.fill = function (value) {
    if (this == null) throw new TypeError('Array.prototype.fill called on null');
    var array = Object(this), length = array.length >>> 0;
    for (var i = 0; i < length; i++) array[i] = value;
    return array;
  };
  if (!String.prototype.padStart) String.prototype.padStart = function (targetLength, padString) {
    var value = String(this), pad = padString === undefined ? ' ' : String(padString);
    while (value.length < targetLength) value = (pad + value).slice(-targetLength);
    return value;
  };
  if (!window.queueMicrotask) window.queueMicrotask = function (callback) { window.setTimeout(callback, 0); };

  if (window.Element && !Element.prototype.matches) {
    Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
  }
  if (window.Element && !Element.prototype.closest) Element.prototype.closest = function (selector) {
    var node = this;
    while (node && node.nodeType === 1) {
      if (node.matches && node.matches(selector)) return node;
      node = node.parentElement;
    }
    return null;
  };
  if (window.Element && !Element.prototype.replaceChildren) Element.prototype.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    for (var i = 0; i < arguments.length; i++) this.appendChild(arguments[i]);
  };

  /* The quiz only needs basic Set/Map methods; retain native implementations when present. */
  if (!window.Set) window.Set = function (items) {
    this._items = [];
    var self = this;
    if (items) Array.prototype.forEach.call(items, function (item) { self.add(item); });
  };
  if (!window.Set.prototype.has) window.Set.prototype.has = function (value) { return this._items.indexOf(value) !== -1; };
  if (!window.Set.prototype.add) window.Set.prototype.add = function (value) { if (!this.has(value)) this._items.push(value); return this; };
  if (!window.Set.prototype.clear) window.Set.prototype.clear = function () { this._items.length = 0; };

  if (!window.Map) window.Map = function () { this._keys = []; this._values = []; };
  if (!window.Map.prototype.has) window.Map.prototype.has = function (key) { return this._keys.indexOf(key) !== -1; };
  if (!window.Map.prototype.get) window.Map.prototype.get = function (key) { var i = this._keys.indexOf(key); return i < 0 ? undefined : this._values[i]; };
  if (!window.Map.prototype.set) window.Map.prototype.set = function (key, value) {
    var i = this._keys.indexOf(key);
    if (i < 0) { this._keys.push(key); this._values.push(value); } else this._values[i] = value;
    return this;
  };
  if (!window.Map.prototype.clear) window.Map.prototype.clear = function () { this._keys.length = 0; this._values.length = 0; };
  if (!window.Map.prototype.entries) window.Map.prototype.entries = function () {
    return this._keys.map(function (key, i) { return [key, this._values[i]]; }, this);
  };

  /* Accessing localStorage itself can throw (privacy mode / blocked storage). */
  var memory = {};
  var memoryStorage = {
    getItem: function (key) { return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null; },
    setItem: function (key, value) { memory[key] = String(value); },
    removeItem: function (key) { delete memory[key]; },
    clear: function () { memory = {}; },
    key: function (index) { return Object.keys(memory)[index] || null; }
  };
  memoryStorage.__mbtiMemoryFallback = true;
  try {
    var storage = window.localStorage;
    var probe = '__mbti_storage_probe__';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
  } catch (storageError) {
    try { Object.defineProperty(window, 'localStorage', { configurable: true, value: memoryStorage }); }
    catch (defineError) { window.__mbtiStorageFallback = memoryStorage; }
  }

  function showError(message) {
    var box = document.getElementById('appError');
    if (!box) {
      box = document.createElement('div');
      box.id = 'appError';
      box.className = 'app-error';
      box.setAttribute('role', 'alert');
      box.setAttribute('aria-live', 'assertive');
      var root = document.querySelector('main') || document.body;
      root.insertBefore(box, root.firstChild);
    }
    box.textContent = message || '发生了意外错误，请刷新页面后重试。';
    box.hidden = false;
  }
  window.__mbtiShowError = showError;

  window.addEventListener('error', function (event) {
    if (window.console && console.error) console.error(event.error || event.message);
    showError('页面遇到问题，当前操作可能未完成。请刷新后重试；你的回答会尽可能保留在本机。');
  });
  window.addEventListener('unhandledrejection', function (event) {
    if (window.console && console.error) console.error(event.reason);
    showError('有一项操作未能完成。请检查浏览器设置后重试。');
  });

  /* If app initialization fails, make the failure visible instead of leaving a dead button. */
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (target && target.closest && target.closest('#startBtn')) {
      window.setTimeout(function () {
        var quiz = document.getElementById('quiz');
        if (quiz && quiz.classList.contains('hidden') && window.__mbtiShowError) {
          showError('测试没有成功启动。请重新选择题量后再试；若问题持续，请刷新页面。');
        }
      }, 1200);
    }
  }, false);
})(window, document);
