(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const place = (record, x, y) => {
    record.style.setProperty('--lamp-x', `${Math.round(x)}px`);
    record.style.setProperty('--lamp-y', `${Math.round(y)}px`);
  };
  const focusLamp = (record, target) => {
    if (reduce.matches) return;
    const bounds = record.getBoundingClientRect();
    const focused = target.getBoundingClientRect();
    place(record, focused.left + focused.width / 2 - bounds.left, focused.top + focused.height / 2 - bounds.top);
  };
  for (const record of document.querySelectorAll('.record')) {
    record.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduce.matches) return;
      const bounds = record.getBoundingClientRect();
      place(record, event.clientX - bounds.left, event.clientY - bounds.top);
    });
    record.addEventListener('pointerleave', () => {
      const focused = record.ownerDocument.activeElement;
      if (record.contains(focused)) focusLamp(record, focused);
    });
    record.addEventListener('focusin', event => focusLamp(record, event.target));
  }
})();
