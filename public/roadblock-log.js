// Shows one story at a time. Without this script the page lists them all.
(() => {
  const log = document.querySelector('.roadblock-log');
  if (!log) return;
  const stories = [...log.querySelectorAll('li')];
  const controls = log.querySelector('.roadblock-controls');
  const status = controls.querySelector('[role="status"]');
  let current = 0;
  const show = () => {
    stories.forEach((story, i) => story.toggleAttribute('data-current', i === current));
    status.textContent = `${current + 1} of ${stories.length}`;
  };
  log.dataset.stepped = '';
  controls.hidden = false;
  show();
  controls.addEventListener('click', event => {
    const step = Number(event.target.closest('button')?.dataset.step);
    if (!step) return;
    current = (current + step + stories.length) % stories.length;
    show();
  });
})();
