// Shows one story at a time, broken first. Without this script the page lists them all, fixed.
(() => {
  const log = document.querySelector('.roadblock-log');
  if (!log) return;
  const stories = [...log.querySelectorAll('li')];
  const controls = log.querySelector('.roadblock-controls');
  const repair = controls.querySelector('.roadblock-repair');
  const action = repair.querySelector('.roadblock-action');
  const status = log.querySelector('[role="status"]');
  let current = 0;
  const show = announce => {
    stories.forEach((story, i) => story.toggleAttribute('data-current', i === current));
    const story = stories[current];
    const fixed = story.hasAttribute('data-fixed');
    action.textContent = fixed ? 'Break it' : 'Fix it';
    log.toggleAttribute('data-repaired', fixed);
    if (!announce) return;
    const line = story.querySelector(fixed ? '.roadblock-fix' : '.roadblock-broke').textContent;
    status.textContent = announce === 'story' ? `${story.querySelector('h3').textContent} ${line}` : line;
  };
  for (const story of stories) story.removeAttribute('data-fixed');
  log.dataset.stepped = '';
  controls.hidden = false;
  show();
  repair.addEventListener('click', () => {
    stories[current].toggleAttribute('data-fixed');
    show('line');
  });
  controls.querySelector('.roadblock-next').addEventListener('click', () => {
    current = (current + 1) % stories.length;
    stories[current].removeAttribute('data-fixed');
    show('story');
  });
})();
