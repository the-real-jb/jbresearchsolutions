// Content origins are the public case pages unless noted. DRAFT marks editorial changes.
export const cases = [
  {
    slug: 'agentic-sdlc', // source: public case route
    tab: 'Agent-assisted SDLC', // DRAFT: short selector label
    title: 'I rebuilt my software workflow around specialized AI agents', // source: case h1
    before: 'During one staging promotion review, a failed regression run exposed a missing test fixture.', // source: case fixture example
    change: 'The repair restored the fixture without changing application runtime code.', // source: case fixture example
    evidence: [
      { status: 'fail', text: 'Regression run failed on a missing test fixture.' }, // DRAFT split: case fixture example
      { status: 'pass', text: 'The offline backend suite then passed with known skips.' }, // source: case fixture example
    ],
    limits: [{ text: 'Self-healing here means diagnosing and checking repairs in a branch. It does not mean bypassing a failing check, approving its own changes for production, or deploying unattended.' }], // source: case limit
    link: { href: '/work/agentic-sdlc/', label: 'Read the agent-assisted SDLC case study' }, // source: original WorkSample
  },
  {
    slug: 'architecture-reference', // source: public case route
    tab: 'Architecture', // DRAFT: short selector label
    title: 'From a tangled web to a clean architecture', // source: case h1
    before: 'A failed scan could look like “no matches.”', // source: original Hero
    change: 'A persistent scan job gave the dashboard a status to follow.', // source: original Hero
    evidence: [{ status: 'pass', text: 'Five scanner browser scenarios passed on the local production build.' }], // source: original Hero
    limits: [
      { status: 'unverified', text: 'The repair merged to staging; these results do not establish production deployment or live-provider behavior.' }, // source: case verification note
      { text: 'The cleaner design is the goal, not a deployed result.' }, // source: original WorkSample caption
    ],
    link: { href: '/work/architecture-reference/', label: 'Read the architecture reference case study' }, // source: original WorkSample
  },
  {
    slug: 'contact-recovery', // source: public case route
    tab: 'Contact recovery', // DRAFT: short selector label
    title: 'The site was up. Inquiries weren’t getting through.', // source: case h1
    context: 'Production incident', // source: case header
    date: { iso: '2026-12', label: 'December 2026' }, // source: case header
    before: 'The JB Research Solutions homepage loaded normally while the contact form couldn’t deliver inquiries.', // source: case lead
    change: 'I set the required runtime values in the backend application and redeployed it.', // DRAFT: trim of case change
    evidence: [
      { status: 'pass', text: 'Homepage loaded (200)' }, // DRAFT wording: case Inquiry path
      { status: 'fail', text: 'Contact API failed (503)' }, // DRAFT wording: case Inquiry path
      { status: 'pass', text: 'Test email received: delivered' }, // DRAFT wording: case Inquiry path
    ],
    limits: [{ text: 'The test email verified real delivery for that submission, not delivery for every future inquiry.' }], // source: case verification note
    link: { href: '/work/contact-recovery/', label: 'Read the contact recovery case study' }, // source: original WorkSample
  },
  {
    slug: 'obd-lab', // source: public case route
    tab: 'OBD lab', // source: original case-link wording
    title: 'A diagnostic console that starts in read-only mode', // source: case h1
    before: 'A vehicle diagnostics console shouldn’t start by passing every command to the adapter.', // source: case lead
    change: 'The terminal tool starts in read-only mode. It checks commands locally against an allowlist before passing them to the serial adapter.', // source: case change
    evidence: [{ status: 'unverified', text: 'The excerpt illustrates the documented behavior; it is not a captured session.' }], // source: case excerpt note
    limits: [{ text: 'This is a lab project for an ELM327-compatible adapter and a 2004 F-150. It is not evidence of compatibility with other vehicles.' }], // DRAFT trim: case scope note
    link: { href: '/work/obd-lab/', label: 'Read the OBD lab case study' }, // source: original WorkSample
  },
];
