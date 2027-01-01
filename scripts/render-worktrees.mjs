// The worktree diagram on /work/. Wide screens get a left-to-right drawing, and small screens
// get the same steps top to bottom. The step list is the text version for screen readers.
// Claims and their sources: docs/research/work-proofs-sources.md.
const steps = [
  'One shared integration branch',
  'A separate worktree for each agent',
  'Tests on every change. A failure goes back to the agent.',
  'A new build after every merge',
  'Full test run',
  'My approval',
  'Production',
];
const line = (kind, d) => `<path class="tree-${kind}" d="${d}"/>`;

// Wide: x is a percentage of the width and y is in pixels.
const height = 300;
const trunk = 245;
const lanes = [
  { y: 40, label: 'Worktree 1: new feature', merge: 66 },
  { y: 105, label: 'Worktree 2: bug fix', merge: 60 },
  { y: 170, label: 'Worktree 3: docs', merge: 54 },
];
const dot = (kind, x, y) => `<i class="tree-${kind}" style="left:${x}%;top:${y}px"></i>`;
const text = (x, y, words, kind = '') => `<span${kind && ` class="${kind}"`} style="left:${x}%;top:${y}px">${words}</span>`;
const wide = `<div class="tree-wide" aria-hidden="true">
          <svg viewBox="0 0 100 ${height}" preserveAspectRatio="none">
            ${lanes.map(({ y, merge }) => line('lane', `M1,${trunk} C5,${trunk} 3,${y} 7,${y} H${merge - 8} C${merge - 3},${y} ${merge - 5},${trunk} ${merge},${trunk}`)).join('')}
            ${line('trunk', `M1,${trunk} H98`)}
            ${line('fail', 'M39,105 C39,140 26,140 26,105')}
          </svg>
          ${dot('commit', 1, trunk)}${lanes.map(({ y }) => [14, 20, 26].map(x => dot('commit', x, y)).join('')).join('')}
          <i class="tree-gate" style="left:42%;top:15px;height:180px"></i><i class="tree-gate" style="left:75%;top:${trunk - 25}px;height:50px"></i>
          ${dot('failed', 39, 105)}${lanes.map(({ y }) => dot('passed', 45, y)).join('')}${lanes.map(({ merge }) => dot('passed', merge, trunk)).join('')}
          <span data-human-approval>${dot('human', 88, trunk)}${text(88, trunk - 42, 'My approval', 'tree-human-label')}</span>${dot('commit', 98, trunk)}
          ${lanes.map(({ y, label }) => text(7.5, y - 18, label, 'tree-start')).join('')}
          ${text(1, trunk + 32, 'Integration branch', 'tree-start')}${text(32.5, 146, 'Fails: repair, rerun', 'tree-fail-label')}${text(40, 212, 'Tests on every change')}
          ${text(60, trunk + 32, 'A new build after every merge')}${text(75, trunk - 42, 'Full test run')}${text(98, trunk + 32, 'Production', 'tree-end')}
        </div>`;

// Small: both axes are in pixels, one row for each step.
const row = 76;
const at = index => row * index + row / 2;
const columns = [44, 74, 104];
const mark = (kind, x, y, r = 6) => `<circle class="tree-${kind}" cx="${x}" cy="${y}" r="${r}"/>`;
const bar = (x1, x2, y) => `<path class="tree-bar" d="M${x1},${y} H${x2}"/>`;
const narrow = `<svg class="tree-narrow" viewBox="0 0 128 ${row * steps.length}" width="128" height="${row * steps.length}" aria-hidden="true">
            ${columns.map((x, index) => line('lane', `M14,${at(0)} C14,${at(0) + 40} ${x},${at(0) + 20} ${x},${at(1)} V${at(2) + 10} C${x},${at(3) - 20 + index * 20} 14,${at(3) - 50 + index * 20} 14,${at(3) - 20 + index * 20}`)).join('')}
            ${line('trunk', `M14,${at(0)} V${at(6)}`)}${line('fail', `M104,${at(2)} C128,${at(2)} 128,${at(1)} 104,${at(1)}`)}
            ${mark('commit', 14, at(0))}${columns.map(x => mark('commit', x, at(1))).join('')}${bar(34, 114, at(2))}
            ${[-20, 0, 20].map(y => mark('passed', 14, at(3) + y)).join('')}${bar(4, 24, at(4))}
            <g data-human-approval>${mark('human', 14, at(5), 9)}</g>${mark('commit', 14, at(6))}
          </svg>`;

export const worktreeDiagram = `<figure class="worktrees">
        ${wide}
        <div class="tree-steps">
          ${narrow}
          <ol>${steps.map(step => `<li${step === 'My approval' ? ' data-human-approval' : ''}>${step}</li>`).join('')}</ol>
        </div>
        <figcaption>A worktree is a separate working copy of the code. Each agent gets its own, so agents do not overwrite each other. Work only meets on the integration branch, where it is built again.</figcaption>
      </figure>`;
