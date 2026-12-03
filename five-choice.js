(() => {
  'use strict';
  const holder = document.getElementById('choices');
  const labels = ['很像左侧', '比较像左侧', '两者都差不多', '比较像右侧', '很像右侧'];
  const savedChoice = new Map();
  const savedSide = new Map();
  const dimensionSides = new Map();

  function questionKey() {
    return document.getElementById('questionNumber')?.textContent || '';
  }
  function sideForMiddle(key) {
    const dimension = document.getElementById('dimensionLabel')?.textContent || '';
    let left = 0, right = 0;
    for (const [question, side] of dimensionSides) {
      if (question === key || !question.startsWith(`${dimension}:`)) continue;
      if (side === 0) left++;
      else right++;
    }
    if (left === right) {
      const number = Number((key.match(/\d+/) || ['1'])[0]);
      return number % 2 ? 0 : 1;
    }
    return left < right ? 0 : 1;
  }
  function enhance() {
    if (!holder) return;
    const originals = [...holder.querySelectorAll('button.answer')];
    if (originals.length !== 2) return;
    const key = questionKey();
    if (!key) return;
    const dimension = document.getElementById('dimensionLabel')?.textContent || '';
    const buttons = labels.map((label, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'scale-choice';
      button.setAttribute('aria-pressed', String(savedChoice.get(key) === index));
      button.setAttribute('aria-label', label);
      const mark = document.createElement('span');
      mark.className = 'scale-mark';
      mark.textContent = ['←', '↖', '↔', '↘', '→'][index];
      const text = document.createElement('span');
      text.className = 'scale-label';
      text.textContent = label;
      button.append(mark, text);
      button.addEventListener('click', () => {
        const side = index < 2 ? 0 : index > 2 ? 1 : sideForMiddle(`${dimension}:${key}`);
        savedChoice.set(key, index);
        savedSide.set(key, side);
        dimensionSides.set(`${dimension}:${key}`, side);
        originals[side].click();
      });
      return button;
    });
    holder.replaceChildren(...buttons);
  }
  if (holder) new MutationObserver(enhance).observe(holder, { childList: true });
})();
