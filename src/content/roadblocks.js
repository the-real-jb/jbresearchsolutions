// Each entry restates a published case study. Add nothing here that its page does not say.
// Scenes are illustrations on a 400 by 280 canvas, drawn past its
// edges so they can fill any width. CSS moves the .broken and .fixed parts.
const label = (x, y, text, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${text}</text>`;
const chip = (cls, x, y, text, width = 76) => `<g class="${cls}"><svg x="${x - width / 2}" y="${y - 19}" width="${width}" height="38"><rect width="100%" height="100%"/>${label(width / 2, 25, text)}</svg></g>`;

export const roadblocks = [
  {
    slug: 'execution-risk-review',
    title: 'The safety gate waved bad data right through.',
    broke: 'It was built to stop unsafe orders. Corrupt numbers walked straight past it.',
    fixed: 'Now anything that is not a real number stops at the gate.',
    scene: `<path class="ground" d="M-900 214H1300V900H-900Z"/>
      <path class="rail" d="M-900 214H1300"/>
      <path class="door" d="M166 104h52v110h-52z"/>
      ${chip('good', 354, 193, '4,210', 80)}
      ${chip('bad gate-chip', 272, 193, 'NaN')}
      <path class="solid" d="M150 90h84v124h-16V104h-52v110h-16z"/>
      <circle class="lamp" cx="192" cy="68" r="15"/>
      <g class="broken">${label(192, 38, 'Passed')}</g><g class="fixed">${label(192, 38, 'Blocked')}</g>`,
  },
  {
    slug: 'contact-recovery',
    title: 'The website looked fine. Nobody could reach me.',
    broke: 'The homepage loaded normally. The contact form behind it was failing.',
    fixed: 'The backend got its missing settings, and a test message landed in the inbox.',
    scene: `<path class="ground" d="M-900 214H1300V900H-900Z"/>
      <path class="rail" d="M108 164H292"/>
      <path class="solid" d="M20 92h88v122H20z"/><path class="cut" d="M32 108h64v10H32zM32 128h64v10H32zM32 180h40v20H32z"/>
      <path class="gap broken" d="M176 128h64v86h-64z"/>
      <g class="fixed"><path class="plug" d="M176 128h64v86h-64z"/><path class="cut" d="M188 142h28v7h-28zM188 192h40v7h-40z"/></g>
      <g class="mail"><path class="paper" d="M116 144h52v38h-52z"/><path class="fold" d="M116 144l26 21 26-21"/></g>
      <path class="solid" d="M292 166h88v48h-88z"/>
      ${label(64, 78, 'Form')}${label(336, 126, 'Inbox')}
      <g class="broken">${label(208, 112, '503', 'alert')}</g><g class="fixed">${label(208, 112, 'OK')}</g>`,
  },
  {
    slug: 'architecture-reference',
    title: '"No matches" did not mean no matches.',
    broke: 'A scan could fail and look exactly like an empty result.',
    fixed: 'Now the screen follows each scan to the end, and admits it when one fails.',
    scene: `<path class="ground" d="M-900 236H1300V900H-900Z"/>
      <path class="solid" d="M170 200h60v36h-60zM130 236h140v12H130zM60 24h280v180H60z"/><path class="screen" d="M74 38h252v152H74z"/>
      <g class="broken"><circle class="lens" cx="194" cy="92" r="24"/><path class="lens" d="M212 110l18 18"/>${label(200, 168, 'No matches')}</g>
      <g class="fixed"><circle class="alarm" cx="200" cy="94" r="30"/><path class="mark" d="M189 83l22 22M211 83l-22 22"/>${label(200, 168, 'Scan failed')}</g>`,
  },
  {
    slug: 'agentic-sdlc',
    title: 'An audit turned up work nobody was checking.',
    broke: 'It lived only on local branches, out of reach of the automated checks.',
    fixed: 'Now one set of rules covers local work, agents and the automated checks.',
    scene: `<path class="beam" d="M-900 34H1300V900H-900Z"/>
      <path class="solid" d="M168 8h64v26h-64z"/>
      <path class="branch" d="M-900 118H1300M70 118C110 118 100 176 140 176H330M150 118C200 118 190 236 240 236H360"/>
      <g class="seen"><circle cx="70" cy="118" r="11"/><circle cx="150" cy="118" r="11"/><circle cx="250" cy="118" r="11"/><circle cx="330" cy="118" r="11"/></g>
      <g class="hidden-work"><circle cx="170" cy="176" r="11"/><circle cx="240" cy="176" r="11"/><circle cx="310" cy="176" r="11"/><circle cx="270" cy="236" r="11"/><circle cx="340" cy="236" r="11"/></g>
      ${label(290, 28, 'Checks')}`,
  },
];
