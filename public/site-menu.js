(() => {
  const header = document.querySelector('.journal-header');
  if (!header) return;
  const toggle = header.querySelector('button[aria-controls]');
  const setOpen = open => toggle.setAttribute('aria-expanded', String(open));
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true' && toggle.getClientRects().length) {
      setOpen(false);
      toggle.focus();
    }
  });
  matchMedia('(min-width: 768px)').addEventListener('change', () => setOpen(false));
  header.dataset.menuEnhanced = '';
})();
