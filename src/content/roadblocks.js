// Each entry restates a published case study. Add nothing here that its page does not say.
export const roadblocks = [
  {
    slug: 'execution-risk-review',
    title: "The risk checks passed. The numbers weren't real.",
    broke: 'Corrupt account data satisfied a gate meant to block unsafe orders.',
    fixed: 'Values that are not finite numbers are rejected, and an order with unknown risk is blocked.',
    proof: 'Full backend suite passed. Merged to the integration branch, not production.',
    link: 'See the full risk review story',
  },
  {
    slug: 'contact-recovery',
    title: "The site was up. Inquiries weren't getting through.",
    broke: 'The homepage loaded normally while the contact form returned 503.',
    fixed: 'I set the missing runtime values in the backend and redeployed it.',
    proof: 'One labeled test inquiry reached the intended inbox.',
    link: 'See the full contact form story',
  },
  {
    slug: 'architecture-reference',
    title: 'A failed scan looked like "no matches."',
    broke: 'The screen could not tell people whether a scan was running, finished or failed.',
    fixed: 'A visible status follows each scan to its final outcome, and a failure says so.',
    proof: 'Five browser scenarios passed on a local production build. Merged to staging.',
    link: 'See the full scan story',
  },
  {
    slug: 'agentic-sdlc',
    title: 'Some work was sitting where no check could see it.',
    broke: 'An audit found work that existed only on local branches, so CI never ran on it.',
    fixed: 'Shared branch rules now cover local hooks, agents and CI, so no agent has to remember them.',
    proof: 'Found in a repository audit.',
    link: 'See the full workflow story',
  },
];
