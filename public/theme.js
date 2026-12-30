// Loaded before first paint. It resolves the theme from the saved choice or the
// system setting, so the page never flashes the wrong one.
(() => {
  const key = 'theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let choice;
  // Storage throws in private modes and sandboxed frames. The switch still works for the visit.
  try { choice = localStorage.getItem(key); } catch {}
  const isDark = () => choice ? choice === 'dark' : system.matches;
  const sync = () => {
    root.dataset.theme = isDark() ? 'dark' : 'light';
    for (const control of document.querySelectorAll('.theme-switch')) control.setAttribute('aria-checked', String(isDark()));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--surface-0').trim());
  };
  sync();
  system.addEventListener('change', sync);
  document.addEventListener('DOMContentLoaded', sync);
  // The homepage renders its header after this script runs.
  document.addEventListener('theme:sync', sync);
  document.addEventListener('click', event => {
    if (!event.target.closest?.('.theme-switch')) return;
    choice = isDark() ? 'light' : 'dark';
    try { localStorage.setItem(key, choice); } catch {}
    sync();
  });
})();
