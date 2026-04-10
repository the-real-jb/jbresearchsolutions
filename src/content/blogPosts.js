// Blog post data. Each post's `body` is an array of content blocks that
// BlogPostPage renders. Block shapes:
//   { type: 'p', text }              - paragraph
//   { type: 'h2', text }             - section heading
//   { type: 'h3', text }             - subsection heading
//   { type: 'ul', items: [...] }     - bulleted list
//   { type: 'ol', items: [...] }     - numbered list
//   { type: 'cta', text, href, label } - end-of-post call to action

export const blogPosts = [
  {
    slug: 'ai-sdlc-consulting-integrate-without-disrupting-your-team',
    title: 'How to Integrate AI Into Your SDLC Without Disrupting Your Team',
    date: '2026-03-24',
    category: 'AI in SDLC',
    excerpt:
      "Most AI-in-SDLC rollouts fail because they're dropped on engineers as a mandate instead of landed as a tool. Here's a practical, low-disruption path from planning through code review to testing.",
    keyword: 'AI SDLC consulting',
    readingTime: '6 min read',
    body: [
      {
        type: 'p',
        text: "Every engineering leader we talk to is under pressure to \"do something with AI.\" The board wants it on the roadmap, the CEO saw a demo, and somewhere a competitor just shipped a press release about their new AI-augmented pipeline. Meanwhile, your team is heads-down on quarterly commitments and has seen enough hype cycles to roll their eyes at the next tool that shows up in Slack.",
      },
      {
        type: 'p',
        text: "The tension is real, but it's solvable. The teams we've helped integrate AI successfully into their software development lifecycle didn't do it by buying a platform and mandating adoption. They did it by treating AI the same way they'd treat any other piece of tooling: introduced at a specific stage, measured against a specific outcome, and retired if it didn't earn its keep.",
      },
      {
        type: 'p',
        text: "This post walks through where AI actually earns its keep in the SDLC, how to introduce it without torching developer trust, and what to watch out for in each stage.",
      },
      { type: 'h2', text: 'Start at planning, not at code generation' },
      {
        type: 'p',
        text: "Most teams reach for AI at the code-generation step first because that's where the demos are flashiest. That's usually a mistake. Planning and refinement is where AI gives you compounding leverage with almost no risk, because you're not shipping the output — you're using it to think better.",
      },
      {
        type: 'p',
        text: "Concretely, this means using AI to draft user stories from raw PM notes, to generate acceptance criteria from a one-line ticket, to suggest edge cases a reviewer might miss, and to summarize the last six months of related work before you start scoping something new. The output is always edited by a human, and the human is always faster than they would have been staring at a blank text box.",
      },
      {
        type: 'p',
        text: "The important thing: nothing the AI produces here ends up in production. That makes it a safe first touchpoint and gives your team a chance to build intuition for what the model is and isn't good at before you let it anywhere near your codebase.",
      },
      { type: 'h2', text: 'Code review is the second-best place to start' },
      {
        type: 'p',
        text: "If planning is where you build comfort, code review is where you build ROI. AI-assisted review tools catch obvious issues — null checks, inconsistent naming, missing error handling, security anti-patterns — before a human reviewer ever sees the diff. Your senior engineers stop spending their review time on mechanical feedback and start spending it on architecture and tradeoffs, which is the work you're actually paying them for.",
      },
      {
        type: 'p',
        text: "The failure mode here is noise. A review bot that comments on every PR with fifteen low-value suggestions will be muted within a week, and you'll never get it back. Tune aggressively. Start with one or two high-signal check categories, measure whether reviewers are acting on the suggestions, and expand only when the signal-to-noise ratio is clearly positive.",
      },
      {
        type: 'p',
        text: "Another rule we enforce with clients: AI review suggestions are advisory, never blocking. A human reviewer always has the final call. The moment a bot can gate a merge, developers start gaming it instead of learning from it, and you've introduced bureaucracy dressed up as intelligence.",
      },
      { type: 'h2', text: 'Testing is where AI gets interesting — and risky' },
      {
        type: 'p',
        text: "AI-generated tests are the most promising and most dangerous application in the SDLC. Promising because test authoring is a legitimate bottleneck, and generating a plausible unit test from a function signature is something modern models are genuinely good at. Dangerous because a bad test is worse than no test — it creates false confidence, and it's invisible until something breaks in production.",
      },
      {
        type: 'p',
        text: "Our rule for clients is simple: AI can draft tests, but it cannot validate its own output. Every generated test must be reviewed by the developer who owns the code under test, and every test must actually fail before it passes. If an AI-generated test passes on the first run against unchanged code, that's a smell. Either the assertion is trivially true, or the model hallucinated a behavior that isn't actually there.",
      },
      {
        type: 'p',
        text: "Where AI really shines in testing is in the gaps: generating edge-case scenarios a developer wouldn't think to try, suggesting property-based test inputs, and writing the boilerplate for end-to-end flows so the engineer can focus on the assertions that matter. Pair that with a load testing tool like k6 or a proper E2E harness like Cypress, and you get measurable throughput improvements in weeks, not quarters.",
      },
      { type: 'h2', text: "What to watch out for" },
      {
        type: 'ul',
        items: [
          "Don't measure adoption. Measure outcomes. \"80% of developers used Copilot this week\" is a vanity metric. \"PR cycle time dropped 15% in the teams that opted in\" is a real one.",
          "Don't mandate tools. Offer them. The teams that adopt voluntarily become your internal advocates; the teams that resist tell you where the tool is actually broken.",
          "Don't skip the security review. Any AI integration that touches source code or production data needs the same scrutiny as a new third-party vendor. Know where your prompts go, what the retention policy is, and whether your IP is being used to train someone else's model.",
          "Don't automate review until you've automated drafting. Generation is reversible. Review decisions are not.",
        ],
      },
      { type: 'h2', text: "The short version" },
      {
        type: 'p',
        text: "Start at planning, expand into code review, and treat testing as the high-leverage, high-risk zone that demands the most discipline. Keep humans in the decision loop at every step. Measure the outcomes that actually matter to the business — cycle time, defect escape rate, senior-engineer time freed up — not the adoption metrics the vendor wants you to track.",
      },
      {
        type: 'p',
        text: "Done right, AI in the SDLC doesn't disrupt your team. It gives them back the hours they were losing to work they never wanted to do in the first place. Done wrong, it's another dashboard nobody looks at and another Slack channel full of complaints.",
      },
      {
        type: 'cta',
        text: "If you're trying to figure out where AI actually fits in your pipeline — and where it doesn't — we'd rather have a 30-minute conversation than sell you a platform. That's how we work.",
        label: 'Book a call',
        href: '/#contact',
      },
    ],
  },
  {
    slug: 'k6-vs-locust-load-testing-tool-comparison',
    title: 'k6 vs. Locust: Which Load Testing Tool Is Right for Your Stack?',
    date: '2026-03-17',
    category: 'Testing',
    excerpt:
      "k6 and Locust both put load on your system, but they make very different assumptions about who's writing the tests and where they run. Here's how to choose without regretting it six months in.",
    keyword: 'k6 load testing',
    readingTime: '5 min read',
    body: [
      {
        type: 'p',
        text: "Every team that's past a certain scale eventually asks the same question: \"Which load testing tool should we standardize on?\" And every time we get pulled into that conversation, the same two names come up — k6 and Locust. Both are open source. Both can generate serious load. Both have fans who'll argue for them on the internet.",
      },
      {
        type: 'p',
        text: "But they are not interchangeable, and picking the wrong one costs you a lot more than a few weekend hours. A load testing tool is a long-term commitment: it ends up wired into CI, into observability, into the runbooks oncall uses at 3 a.m. Switching later means rewriting every scenario you've built. So it's worth getting this right the first time.",
      },
      {
        type: 'p',
        text: "Here's how we think about it when we're helping clients pick a direction.",
      },
      { type: 'h2', text: 'The one-paragraph summary' },
      {
        type: 'p',
        text: "k6 is a Go-based load testing tool where you write test scenarios in JavaScript. It's fast, resource-efficient, designed for CI from day one, and treats load tests the way you'd treat any other piece of production code. Locust is a Python-based tool where you write scenarios in Python classes, with a real-time web UI that's great for exploratory testing. If your team lives in JavaScript and wants load tests to run in a pipeline, k6. If your team lives in Python and wants an interactive dashboard to drive tests from, Locust.",
      },
      { type: 'h2', text: "Where k6 wins" },
      { type: 'h3', text: "Developer ergonomics in a CI world" },
      {
        type: 'p',
        text: "k6 tests are JavaScript files. They version with your code, they run with one command, they emit structured metrics, and they fail your build on threshold breaches without any glue code. If you're already running Cypress or Playwright for E2E, your team already knows how to write a k6 script. That shared language matters more than it sounds like it should — it's the difference between load testing being \"the QA team's thing\" and being something every engineer touches.",
      },
      { type: 'h3', text: "Resource efficiency under real load" },
      {
        type: 'p',
        text: "Because k6 is Go under the hood, a single k6 instance can simulate tens of thousands of virtual users on modest hardware. Locust, running on Python, will hit CPU limits much sooner and require distributed workers to match what k6 does on one box. If you're load-testing a high-throughput API and paying for the infrastructure to generate that load, the cost difference adds up.",
      },
      { type: 'h3', text: "Thresholds and pass/fail as first-class concepts" },
      {
        type: 'p',
        text: "k6 was designed from the start to be a gate in a deployment pipeline. You declare thresholds — p95 latency under 500ms, error rate under 1% — and the test exits non-zero when they're breached. Locust can do this, but it takes custom scripting. In k6 it's one line of config.",
      },
      { type: 'h2', text: "Where Locust wins" },
      { type: 'h3', text: "Python-first teams and data engineering shops" },
      {
        type: 'p',
        text: "If your application logic is already Python, writing load tests in Python means you can reuse models, fixtures, and helper utilities straight from the codebase. For machine learning services and data pipelines, this is a real advantage — your load scenarios can deserialize production payloads using the same code as the application.",
      },
      { type: 'h3', text: "The interactive UI" },
      {
        type: 'p',
        text: "Locust's web UI lets you ramp users up and down in real time and watch the response live. For exploratory testing — \"what happens if I push this endpoint until it breaks?\" — it's genuinely nicer than staring at k6 output in a terminal. If your load testing is primarily interactive and investigative rather than automated, that UI is worth something.",
      },
      { type: 'h3', text: "Complex user behavior modeling" },
      {
        type: 'p',
        text: "Locust's class-based approach makes it easy to model users with persistent state across requests — think session tokens, shopping carts, multi-step workflows that depend on earlier responses. You can do this in k6 too, but the Python idiom lines up better with how you'd naturally think about it.",
      },
      { type: 'h2', text: "The decision framework" },
      {
        type: 'p',
        text: "When a client asks us which way to go, we ask them four questions. The answers almost always point clearly at one tool or the other.",
      },
      {
        type: 'ol',
        items: [
          "What language is your team most fluent in? If it's JavaScript or TypeScript, k6. If it's Python, Locust. Don't make your team learn a second language for the tool that's supposed to make their life easier.",
          "Will load tests run primarily in CI or primarily on demand? CI-first favors k6. On-demand exploratory work favors Locust.",
          "How much load do you actually need to generate? Under a few thousand concurrent users, both are fine. Over that, k6's efficiency starts to matter, especially if you're running load generators in the cloud.",
          "Do you need thresholds to gate deployments? If yes, k6. If thresholds are nice-to-have, either works.",
        ],
      },
      { type: 'h2', text: "What we recommend, and why" },
      {
        type: 'p',
        text: "We default to k6 for most of our clients, and it's not because we think Locust is a bad tool. It's because the majority of the teams we work with are shipping web apps and APIs, live in JavaScript or TypeScript, and want load tests to run automatically on every deploy. For that workload, k6 is the right default. It's faster to set up, cheaper to run, and it integrates cleanly with the CI and observability stacks we see everywhere.",
      },
      {
        type: 'p',
        text: "But \"default to k6\" isn't the same as \"always pick k6.\" If you're a Python shop testing a data pipeline, we'll tell you to use Locust and we'll help you set it up correctly. The right answer is the one your team can maintain six months from now without wanting to throw it in the bin.",
      },
      {
        type: 'cta',
        text: "If you want help choosing, wiring your load tests into CI, or tuning them so they catch real regressions instead of generating noise, that's exactly what our Full Stack Testing practice does.",
        label: 'See our testing services',
        href: '/#services',
      },
    ],
  },
  {
    slug: 'what-are-ai-agents-does-your-business-need-one',
    title: 'What Are AI Agents and Does Your Business Actually Need One?',
    date: '2026-03-10',
    category: 'AI Agents',
    excerpt:
      "Everyone is selling AI agents right now, and most businesses don't actually need one. Here's a plain-English breakdown of what an agent is, what it isn't, and how to tell if your problem fits.",
    keyword: 'AI agent development consulting',
    readingTime: '5 min read',
    body: [
      {
        type: 'p',
        text: "The phrase \"AI agent\" has gotten very loud in the last year, and — like most things that get loud — it's started to mean a lot of different things depending on who's saying it. Some vendors use \"agent\" to describe what used to be called a chatbot. Others use it for autonomous systems that can book flights and file tickets on their own. The gap between those two is enormous, and if you're a business owner trying to figure out whether you need one, the noise is actively working against you.",
      },
      {
        type: 'p',
        text: "This post is an attempt to cut through that. No hype, no sales pitch. Just a clear picture of what an AI agent actually is, where it fits, and — importantly — where it doesn't.",
      },
      { type: 'h2', text: "The simplest definition that's still useful" },
      {
        type: 'p',
        text: "An AI agent is a system that takes a goal, figures out the steps needed to reach it, and executes those steps using tools. The \"tools\" part is what separates an agent from a chatbot. A chatbot answers questions. An agent looks at your calendar, books the meeting, sends the invite, updates your CRM, and tells you it's done.",
      },
      {
        type: 'p',
        text: "That's it. That's the whole idea. The sophistication comes from how well the system can decompose goals, which tools it has access to, and how trustworthy it is when things don't go as planned.",
      },
      { type: 'h2', text: "What an agent isn't" },
      {
        type: 'p',
        text: "An agent isn't a general-purpose digital employee. It isn't reliably autonomous for hours at a time without oversight. It isn't going to replace a customer support team, and it isn't going to run your operations without a human in the loop. Anyone who tells you otherwise is either selling something or hasn't tried to deploy one in production.",
      },
      {
        type: 'p',
        text: "The current generation of agents is excellent at narrow, well-defined workflows with clear success criteria. They struggle with ambiguity, with recovering from unexpected failures, and with tasks that require judgment about things they haven't been explicitly trained on. That's not a permanent limitation — the technology is moving fast — but it's where things are today, and today is when you're making the buy decision.",
      },
      { type: 'h2', text: "Where agents actually earn their cost" },
      {
        type: 'p',
        text: "There are three patterns where we consistently see AI agents deliver real business value:",
      },
      {
        type: 'ol',
        items: [
          "Repetitive multi-step workflows across multiple systems. If your team has a process that goes \"check system A, pull data from system B, write to system C, notify in system D,\" and that process runs hundreds of times a week, an agent is a great fit. The decomposition is clear, the tools are known, and the humans doing it today are bored.",
          "Triage and routing. Incoming tickets, emails, or requests that need to be classified, enriched with context, and routed to the right person or queue. Agents do this well because the decision is bounded and the cost of a wrong answer is low (a human corrects it downstream).",
          "Research and summarization with actions. \"Look at these 50 accounts, figure out which ones look like they might churn, draft a retention email for each one, and put them in a review queue.\" The agent does the grunt work, the human reviews and sends. High leverage, low risk.",
        ],
      },
      { type: 'h2', text: "Where agents are the wrong answer" },
      {
        type: 'p',
        text: "And there are three patterns where we tell clients to save their money:",
      },
      {
        type: 'ol',
        items: [
          "High-stakes one-off decisions. If a wrong answer means a regulatory fine or a lost customer, you don't want an agent making the call. You want a human with a checklist.",
          "Problems that don't have clear success criteria. If you can't tell the agent how to know when it's done, the agent can't tell either. It will loop, hallucinate completion, or burn through tokens producing plausible-looking nothing.",
          "Workflows where the real bottleneck is upstream. If your team spends 80% of its time waiting on approvals from legal, no agent is going to fix that. Automating the 20% of work they can do quickly just makes the waiting more obvious.",
        ],
      },
      { type: 'h2', text: "The self-qualification questions" },
      {
        type: 'p',
        text: "If you want to know whether your business actually needs an AI agent, answer these honestly:",
      },
      {
        type: 'ul',
        items: [
          "Is there a specific, repetitive process you can point to — not a vague \"we want to be more efficient\"?",
          "Can you write down what \"done\" looks like for that process in a single sentence?",
          "Are the systems involved accessible via APIs or well-defined interfaces?",
          "Is the cost of a wrong answer low enough that a human reviewing output once a day is acceptable?",
          "Is the volume high enough that the time saved actually adds up to something the business cares about?",
        ],
      },
      {
        type: 'p',
        text: "Five yeses and you have a real candidate for an agent. Two or three and you probably need better process automation, not AI. Zero and someone is trying to sell you something you don't need.",
      },
      { type: 'h2', text: "The honest answer most people need to hear" },
      {
        type: 'p',
        text: "Most businesses don't need a custom AI agent yet. What they need is a clearer picture of which of their processes are actually broken, which ones are just annoying, and which ones are secretly load-bearing. An agent can solve the first category beautifully. It can't do anything about the other two.",
      },
      {
        type: 'p',
        text: "When the fit is right, though, agents are genuinely one of the highest-leverage technologies we've seen in years. We've helped teams take workflows that consumed 20 hours a week of senior analyst time and collapse them into a reviewed feed that takes 30 minutes to clear every morning. That's real money, and it compounds.",
      },
      {
        type: 'cta',
        text: "If you're trying to figure out whether an agent is the right answer for a specific workflow, or you've already decided and you need someone who's built them in production to build yours, that's what our AI Agents practice is for.",
        label: 'Explore AI Agents services',
        href: '/#services',
      },
    ],
  },
];

export const getPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);

export const formatPostDate = (isoDate) => {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
