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
    slug: 'how-to-load-test-ai-agent-backend',
    title: "How to Load-Test an AI Agent Backend (and Why It's Not Like Testing an API)",
    date: '2026-04-07',
    category: 'Testing',
    excerpt:
      "Most load tests assume the backend is deterministic: same request, same latency, same response size. AI agent backends violate all three. If you're hammering an agent stack with your REST API playbook, you're measuring the wrong thing.",
    keyword: 'AI agent load testing',
    readingTime: '7 min read',
    body: [
      {
        type: 'p',
        text: "If your team is shipping a product with an AI agent in the path — anything from a customer support bot with tool use, to a code agent that reads your repo, to an MCP server exposing internal systems to a model — you have a load-testing problem most performance engineers have never seen before. The playbook you used for your REST API doesn't work here, and the version you'll write to replace it doesn't exist in any tutorial yet.",
      },
      {
        type: 'p',
        text: "We've been writing and reviewing load tests for AI agent backends for about eighteen months now, and the lessons have been hard-won. This post is the short version of what we wish we'd known before we started: what makes agent backends different, what to measure, how to simulate realistic agent traffic, and what breaks first when you push them.",
      },
      { type: 'h2', text: 'The four properties that break conventional load testing' },
      {
        type: 'p',
        text: 'Conventional load testing assumes a request-response system where requests are bounded, independent, and roughly uniform. Agent backends violate all of those assumptions, often in the same request.',
      },
      { type: 'h3', text: '1. Tool-use fan-out' },
      {
        type: 'p',
        text: "A single user request to an agent commonly triggers five to fifty internal tool calls. The agent reads a document, queries a database, calls an MCP server, invokes a subagent, calls another MCP server, and assembles a response. From the load generator's perspective, you sent one request. From the infrastructure's perspective, there were forty. And the failure mode you care about is what happens when the third tool call in the chain hits a rate limit.",
      },
      { type: 'h3', text: '2. Long-lived connections with streaming responses' },
      {
        type: 'p',
        text: "Agent requests don't return in 200ms. They hold connections open for five seconds to several minutes while the model generates tokens incrementally. A load test that closes connections after a normal API-style timeout will report success while the real system is dropping connections mid-response. And the metric your product team actually cares about — time to first token (TTFT) — is invisible in any load test that only measures end-to-end latency.",
      },
      { type: 'h3', text: '3. Non-deterministic response sizes' },
      {
        type: 'p',
        text: 'A user asking "what\'s the weather" and a user asking "draft a legal memo" produce responses differing by 20x in token count and 30x in generation time. Your p99 latency, computed against a uniform request mix, is lying to you. You need per-persona latency distributions, and you need to test against traffic that actually looks like your traffic.',
      },
      { type: 'h3', text: "4. Provider dependencies you don't control" },
      {
        type: 'p',
        text: "Your agent's latency is a function of your code and your LLM provider's p95 and that provider's region failover behavior and whatever model you're routed to that minute. Classic load tests assume the backend is self-contained. Agent backends are distributed systems where half the hops are somebody else's infrastructure, and your load test needs to account for that.",
      },
      { type: 'h2', text: 'The metrics that actually matter' },
      {
        type: 'p',
        text: 'If you carry one thing away from this post, carry this list. These are the metrics we instrument on every agent load test we run:',
      },
      {
        type: 'ul',
        items: [
          'Time to first token (TTFT). The moment the user perceives the system as responsive. If TTFT regresses, users will complain before any p99 alert fires.',
          'Tokens per second, sustained. Not peak. Peak hides buffering behavior.',
          'Tool-call latency, per tool. When a slowdown happens, you need to know which tool is at fault. Instrument each MCP server or tool endpoint independently.',
          'P95 end-to-end reasoning time to completion, for a defined persona mix. Global p95 across mixed personas is noise.',
          'Queue depth under burst. Agents run long. Under a traffic spike, work piles up faster than it clears — you need to know how deep the queue gets before the system drops or degrades.',
          'Provider error rate, per provider. Your LLM provider will rate-limit you before your own infrastructure fails. If you don\'t instrument provider errors separately, you won\'t know why your users are timing out.',
          'Context window utilization. High concurrency plus long conversations produces context thrash. Track it, or discover it at 3 a.m.',
        ],
      },
      {
        type: 'p',
        text: "Notice what isn't on the list: raw RPS. RPS is meaningless for agent backends because a \"request\" isn't a bounded unit of work. Report it if you must, but don't optimize against it.",
      },
      { type: 'h2', text: 'Simulating realistic agent traffic' },
      {
        type: 'p',
        text: "The single biggest mistake we see is teams replaying a flat list of user prompts at a fixed rate. Real agent traffic isn't flat. It's bursty (users have conversations), long-tailed (10% of users generate 70% of the token load), and workflow-shaped (the same user's fifth request depends on the state their first four produced).",
      },
      {
        type: 'p',
        text: "The practical recipe we use, informed in part by Infobip's recent published work on load-testing MCP servers with k6:",
      },
      {
        type: 'ol',
        items: [
          'Build persona mixes, not request lists. Define three to five user archetypes with different prompt complexity, tool-use patterns, and session lengths. A "simple query" persona, a "long research session" persona, a "tool-heavy workflow" persona. Weight them to match your production traffic.',
          "Model conversation state, not stateless hits. Each virtual user should maintain a session that carries context forward. This is where k6's scenarios earn their keep — you can write a single VU that runs a multi-turn conversation and asserts behavior at each step.",
          'Simulate fan-out explicitly. If your agent calls five MCP servers, load-test the MCP servers at the concurrency your agent produces when it is under load. Fan-out compounds: 100 agent requests per second might be 2,000 downstream tool calls per second.',
          'Include degraded-provider scenarios. Inject latency and errors at the provider level to see how your orchestration handles them. Does retry-with-backoff save you, or does it amplify the outage?',
        ],
      },
      { type: 'h2', text: 'Why k6 is the right tool for this specific job' },
      {
        type: 'p',
        text: "We've written elsewhere about the general k6 vs. Locust tradeoff. For agent backends specifically, the case for k6 is stronger than for any other workload we test:",
      },
      {
        type: 'ul',
        items: [
          "Concurrency model. k6's Go runtime holds tens of thousands of long-lived connections open per instance on modest hardware. Locust's Python GIL collapses under that load. For a workload where every request is a five-to-sixty-second streaming connection, this single property eliminates most alternatives.",
          'TypeScript support. k6 1.0 shipped native TypeScript, so your load tests can import the same types your agent code uses. No more drift between the schema the test sends and the schema the application expects.',
          'WebMCP integration. AI agents can now read k6 script output in real time and flag semantic regressions — not just "p95 over threshold" but "this run is producing 30% more tool calls than baseline, is that expected?" The tooling is still early, but the direction is right.',
          'Thresholds as CI gates. The same declarative threshold model that makes k6 useful for API load tests works for agent metrics. `tokens_per_second > 40` is a one-line config, and your build fails if a regression ships.',
        ],
      },
      { type: 'h2', text: 'What breaks first' },
      {
        type: 'p',
        text: 'Some failure patterns are so common we bet on them:',
      },
      {
        type: 'ul',
        items: [
          "Provider rate limits, not your own infra. Before your own services struggle, you'll hit OpenAI or Anthropic rate limits. The symptom looks like user-facing timeouts; the root cause is upstream.",
          'Tool-call cascades. A slow MCP server at the bottom of the dependency chain slows the whole agent response. Fan-out means one slow tool poisons everything.',
          "Context window exhaustion under concurrency. Long sessions at high concurrency produce contexts that exceed the model's window. Your truncation logic, if you have any, will be tested in production if you don't test it here.",
          "Silent token budget runaway. At high traffic, spend can 10x overnight because more users means more tool calls means more tokens. If your load test doesn't assert against cost, you're going to get a surprise invoice.",
          'Streaming connection backpressure. The TCP buffer fills, the model keeps generating, the reverse proxy drops. Load tests that do not consume the stream in real time miss this entirely.',
        ],
      },
      { type: 'h2', text: 'The short version' },
      {
        type: 'p',
        text: "If you're load-testing an AI agent backend with the playbook you used for your REST API, you're measuring the wrong things. Build persona-based traffic mixes. Measure TTFT, tool-call latency, and context utilization. Use k6 because its concurrency model is the one that actually holds up under long streaming connections. And when you write the test, assume the first thing that breaks will be something you don't control.",
      },
      {
        type: 'p',
        text: "None of this is in the tutorials yet. It will be soon. Until then, the teams that figure it out first are the ones that ship agent products that work under real load, instead of the ones that fall over on launch day.",
      },
      {
        type: 'cta',
        text: "If you're shipping an agent product and your current load test is a single-endpoint hammer pointed at the wrong metric, that's the gap we fix. Our Full Stack Testing practice has load-tested production agent backends across customer support, code assistance, and MCP server infrastructure.",
        label: 'See our testing services',
        href: '/#services',
      },
    ],
  },
  {
    slug: 'ai-sdlc-consulting-integrate-without-disrupting-your-team',
    title: 'How to Integrate AI Into Your SDLC Without Disrupting Your Team',
    date: '2026-03-24',
    category: 'AI in SDLC',
    excerpt:
      "Developers using AI tools felt 20% faster — and were actually 19% slower, according to METR's 2025 randomized trial. Here's a low-disruption path that gets the productivity wins without the measurement trap, with testing as the main battleground.",
    keyword: 'AI SDLC consulting',
    readingTime: '6 min read',
    body: [
      {
        type: 'p',
        text: "In July 2025, METR ran a randomized controlled trial with sixteen experienced open-source developers, let half of them use AI tools, and measured what happened. The developers estimated AI sped them up by about 20%. The actual result, measured by stopwatch, was that AI slowed them down by 19%. METR updated the study's methodology in February 2026 because the perception-vs-reality gap was so large they wanted to make sure they hadn't gotten something wrong. They hadn't.",
      },
      {
        type: 'p',
        text: "That finding is the most important single data point for any engineering leader trying to roll out AI in the SDLC: developer perception of AI productivity is not a reliable measurement of AI productivity. The teams we've helped land AI successfully took this seriously. The teams that didn't ended up with dashboards full of adoption metrics and no way to tell whether anything was actually faster.",
      },
      {
        type: 'p',
        text: "This post walks through where AI actually earns its keep in the SDLC, how to introduce it without torching developer trust, and — because it's where the biggest wins and the biggest risks both live — why the testing stage deserves most of your attention.",
      },
      { type: 'h2', text: 'Start at planning, not at code generation' },
      {
        type: 'p',
        text: "Most teams reach for AI at the code-generation step first because that's where the demos are flashiest. That's usually a mistake. Planning and refinement is where AI gives you compounding leverage with almost no risk, because you're not shipping the output — you're using it to think better.",
      },
      {
        type: 'p',
        text: "Concretely: draft user stories from raw PM notes, generate acceptance criteria from a one-line ticket, suggest edge cases a reviewer might miss, summarize the last six months of related work before scoping something new. Nothing produced here ends up in production. That makes it a safe first touchpoint and gives your team a chance to build intuition for what the model is and isn't good at before it goes anywhere near your codebase.",
      },
      { type: 'h2', text: 'Code review is useful, but watch the noise floor' },
      {
        type: 'p',
        text: 'AI-assisted review tools catch obvious issues — null checks, inconsistent naming, missing error handling, security anti-patterns — before a human reviewer sees the diff. The ROI is real: your senior engineers stop spending review time on mechanical feedback and start spending it on architecture and tradeoffs, which is the work you are actually paying them for.',
      },
      {
        type: 'p',
        text: "The failure mode is noise. A review bot commenting on every PR with fifteen low-value suggestions will be muted within a week and you'll never get it back. Tune aggressively: start with one or two high-signal check categories and expand only when signal-to-noise is clearly positive. Cognition's Devin Review, released in January 2026, is an example of the current state of the art — it analyzes diffs against full repository context rather than flagging surface-level style issues. Whichever tool you pick, treat its suggestions as advisory, never blocking. The moment a bot can gate a merge, developers start gaming it instead of learning from it, and you have introduced bureaucracy dressed up as intelligence.",
      },
      { type: 'h2', text: 'Testing is where the 2026 SDLC story actually lives' },
      {
        type: 'p',
        text: "This section is longer than the others on purpose. The biggest productivity deltas we have seen in the last year — and the biggest new risks — are all in the testing stage. The industry even has a name for this: the QA-to-SDET transition. The World Quality Report 2025 found that 58% of enterprises are actively upskilling QA teams in AI; 61% of organizations now use AI across most testing workflows. \"SDET\" used to be a seniority label. In 2026, it is a description of the only testing role AI is decidedly not trying to eliminate.",
      },
      { type: 'h3', text: 'Self-healing tests are real, and the maintenance savings are real' },
      {
        type: 'p',
        text: "Playwright's 2026 AI ecosystem release is the biggest thing that has happened in test automation in years. Playwright now ships with three built-in agents — Planner, Generator, and Healer — and an accessibility-tree-first execution layer that lets LLMs interact with the DOM through a structured interface rather than pixel-matching on screenshots. The Healer agent auto-patches broken selectors when the UI changes, and vendors are claiming 70–90% test maintenance time reductions. Those numbers are marketing, but the direction is right: every production team we have advised has cut test maintenance effort meaningfully since adopting Playwright's agent stack or Cypress's cy.prompt() (launched experimentally at CypressConf 2025).",
      },
      { type: 'h3', text: 'Agents can write tests. They should not validate their own tests.' },
      {
        type: 'p',
        text: "Our rule for clients hasn't changed: an AI agent can draft tests, but it cannot review its own output. Every generated test must be read by the engineer who owns the code under test, and every test must actually fail before it passes. If an AI-generated test passes on the first run against unchanged code, that is a smell — either the assertion is trivially true, or the model hallucinated a behavior that isn't actually there. Devin's November 2025 performance review claims the agent can lift test coverage from 50–60% to 80–90%, and we believe the number. The question isn't whether agents can produce tests. It is whether they produce tests your SDETs can trust six months from now.",
      },
      { type: 'h3', text: 'The SDET role itself is changing shape' },
      {
        type: 'p',
        text: 'The pattern we see in teams doing this well: SDETs stop writing low-level Playwright selectors and start writing the policies agents execute inside. They define what "good coverage" means for a service, what the acceptable failure modes are, and what the agent is allowed to do autonomously versus what needs a human review gate. This is higher-leverage work than hand-writing assertions, and it is the reason those teams are shipping more tests with the same headcount instead of fewer SDETs with the same test count.',
      },
      { type: 'h2', text: 'What to watch out for' },
      {
        type: 'ul',
        items: [
          "Don't measure adoption. Measure outcomes you can verify independently. \"80% of developers used Copilot this week\" is a vanity metric. \"PR cycle time dropped 15% in the teams that opted in, verified via git timestamps not self-report\" is a real one. The METR study exists because self-report is systematically wrong.",
          "Don't mandate tools. Offer them. The teams that adopt voluntarily become your internal advocates; the teams that resist tell you where the tool is actually broken.",
          "Don't skip the security review. Any AI integration that touches source code or production data needs the same scrutiny as a new third-party vendor. Know where your prompts go, what the retention policy is, and whether your IP is being used to train someone else's model.",
          "Don't let the test-generation agent mark its own homework. Human-reviewed generation is a productivity win. Unsupervised test generation is a false-confidence machine.",
        ],
      },
      { type: 'h2', text: 'The short version' },
      {
        type: 'p',
        text: 'Start at planning, expand into code review, and treat testing as the high-leverage zone that demands the most discipline. Keep humans in the decision loop at every step. Measure outcomes you can verify independently — not the adoption metrics vendors hand you.',
      },
      {
        type: 'p',
        text: "Done right, AI in the SDLC gives your team back the hours they were losing to work they never wanted to do. Done wrong, it's a 19% slowdown that your developers genuinely believe is a 20% speedup.",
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
      "k6 and Locust both put load on your system, but they make very different assumptions about who's writing the tests and what they're testing. And in 2026, what you're testing has probably changed more than you realize.",
    keyword: 'k6 load testing',
    readingTime: '6 min read',
    body: [
      {
        type: 'p',
        text: "Every team past a certain scale eventually asks the same question: \"which load testing tool should we standardize on?\" And every time we get pulled into that conversation, the same two names come up — k6 and Locust. Both are open source. Both generate serious load. Both have fans who will argue for them on the internet.",
      },
      {
        type: 'p',
        text: "But they are not interchangeable, and picking the wrong one costs you a lot more than a few weekend hours. A load testing tool is a long-term commitment: it ends up wired into CI, into observability, into the runbooks oncall uses at 3 a.m. Switching later means rewriting every scenario you've built. So it is worth getting this right the first time — and in 2026, \"this\" looks different than it did two years ago.",
      },
      {
        type: 'p',
        text: "Here's how we think about it when we help clients pick a direction.",
      },
      { type: 'h2', text: 'The one-paragraph summary' },
      {
        type: 'p',
        text: "k6 is a Go-based load testing tool where you write test scenarios in TypeScript or JavaScript (native TypeScript support shipped in k6 1.0). It is fast, resource-efficient, designed for CI from day one, and treats load tests the way you would treat any other piece of production code. Locust is a Python-based tool where you write scenarios in Python classes, with a real-time web UI that is great for exploratory testing. If your team lives in TypeScript and wants load tests to run in a pipeline, k6. If your team lives in Python and wants an interactive dashboard to drive tests from, Locust.",
      },
      { type: 'h2', text: 'Where k6 wins' },
      { type: 'h3', text: 'Developer ergonomics in a CI world' },
      {
        type: 'p',
        text: "k6 tests are TypeScript files. They version with your code, they run with one command, they emit structured metrics, and they fail your build on threshold breaches without any glue code. If your team is already running Cypress or Playwright for E2E, they already know how to write a k6 script. That shared language matters more than it sounds like it should — it is the difference between load testing being \"the QA team's thing\" and being something every engineer touches. k6 Studio, the newer desktop app, lowers the barrier further: non-engineers can produce passable load tests without writing code.",
      },
      { type: 'h3', text: 'Resource efficiency under real load' },
      {
        type: 'p',
        text: "Because k6 is Go under the hood, a single k6 instance can simulate tens of thousands of virtual users on modest hardware. Locust, running on Python, will hit CPU limits much sooner and require distributed workers to match what k6 does on one box. If you're load-testing a high-throughput API — or, increasingly, an AI agent backend with long-lived streaming connections — the cost difference adds up fast.",
      },
      { type: 'h3', text: 'Thresholds and pass/fail as first-class concepts' },
      {
        type: 'p',
        text: 'k6 was designed from the start to be a gate in a deployment pipeline. You declare thresholds — p95 latency under 500ms, error rate under 1% — and the test exits non-zero when they are breached. Locust can do this, but it takes custom scripting. In k6 it is one line of config.',
      },
      { type: 'h2', text: 'Where Locust wins' },
      { type: 'h3', text: 'Python-first teams and data engineering shops' },
      {
        type: 'p',
        text: "If your application logic is already Python, writing load tests in Python means you can reuse models, fixtures, and helper utilities straight from the codebase. For machine learning services and data pipelines, this is a real advantage — your load scenarios can deserialize production payloads using the same code as the application.",
      },
      { type: 'h3', text: 'The interactive UI' },
      {
        type: 'p',
        text: 'Locust\'s web UI lets you ramp users up and down in real time and watch the response live. For exploratory testing — "what happens if I push this endpoint until it breaks?" — it is genuinely nicer than staring at k6 output in a terminal.',
      },
      { type: 'h3', text: 'Complex user behavior modeling' },
      {
        type: 'p',
        text: "Locust's class-based approach makes it easy to model users with persistent state across requests — session tokens, shopping carts, multi-step workflows that depend on earlier responses. You can do this in k6 too, but the Python idiom lines up better with how you would naturally think about it.",
      },
      { type: 'h2', text: 'What changes when the thing you are load-testing is an AI agent' },
      {
        type: 'p',
        text: "This is the angle most load-testing comparisons are not covering yet, and it is the one that is going to matter most for testing teams in 2026. A growing share of the backends our clients need to test are not REST APIs. They are MCP servers, agent orchestrators, and LLM wrappers — systems where a single user request can fan out into dozens of tool calls, hold a connection open for 90 seconds streaming tokens, and return a response whose size varies by 10x depending on the model's mood.",
      },
      {
        type: 'p',
        text: 'Conventional load tests break in this environment. Your p99 latency number lies to you because it does not capture streaming behavior. Your RPS metric is meaningless because a "request" is no longer a one-shot. Your connection pooling assumptions do not hold because long-lived connections dominate. And your happy-path scenario does not exercise the tool-use fan-out that is actually going to break your infrastructure first.',
      },
      {
        type: 'p',
        text: "k6's recent WebMCP integration makes it possible for AI agents to read k6 script output in real time and flag regressions at a semantic level, not just a threshold level. Combined with k6's ability to hold tens of thousands of long-running connections open per instance, that makes it the natural choice for load-testing agent backends. Locust's Python ergonomics do not help here — the problem is not the scripting language, it is the concurrency model. We have written this up specifically in our follow-up post on load-testing AI agent backends, because there is enough material there for its own 1,300 words.",
      },
      { type: 'h2', text: 'The decision framework' },
      {
        type: 'p',
        text: 'When a client asks us which way to go, we ask them four questions. The answers almost always point clearly at one tool or the other.',
      },
      {
        type: 'ol',
        items: [
          "What language is your team most fluent in? If it is JavaScript or TypeScript, k6. If it is Python, Locust. Don't make your team learn a second language for the tool that is supposed to make their life easier.",
          'Will load tests run primarily in CI or primarily on demand? CI-first favors k6. On-demand exploratory work favors Locust.',
          "How much load do you actually need to generate? Under a few thousand concurrent users, both are fine. Over that, k6's efficiency starts to matter, especially if you're running load generators in the cloud.",
          "What are you actually testing? If the answer is an AI agent, an MCP server, or anything with long-lived streaming connections, k6 is the only one of the two designed for the concurrency pattern.",
        ],
      },
      { type: 'h2', text: 'What we recommend, and why' },
      {
        type: 'p',
        text: "We default to k6 for most of our clients, and it is not because we think Locust is a bad tool. It is because the majority of the teams we work with are shipping web apps, APIs, or — increasingly — AI agent backends, live in TypeScript, and want load tests running automatically on every deploy. For that workload, k6 is the right default. It is faster to set up, cheaper to run, handles streaming connections gracefully, and integrates cleanly with the CI and observability stacks we see everywhere.",
      },
      {
        type: 'p',
        text: "But \"default to k6\" isn't the same as \"always pick k6.\" If you are a Python shop testing a data pipeline, we will tell you to use Locust and help you set it up correctly. The right answer is the one your team can maintain six months from now without wanting to throw it in the bin.",
      },
      {
        type: 'cta',
        text: "If you want help choosing, wiring load tests into CI, or — and this is where we're spending most of our testing time now — figuring out how to load-test a production AI agent backend, that is exactly what our Full Stack Testing practice does.",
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
      "The question in 2026 isn't whether your business needs an AI agent. It's whether you need one agent, a subagent pattern, or a team of them — and testing is now the clearest place where the answer actually pays off.",
    keyword: 'AI agent development consulting',
    readingTime: '6 min read',
    body: [
      {
        type: 'p',
        text: '"AI agent" got loud in 2024 and has gotten louder every year since. Like most things that get loud, it has started to mean a lot of different things depending on who is saying it. Some vendors use "agent" to describe what used to be called a chatbot. Others use it for autonomous systems that can book flights and file tickets on their own. And in the last twelve months, a third meaning has shown up: an agent is now sometimes a team of coordinating subagents running in parallel, each with its own context window and tool access.',
      },
      {
        type: 'p',
        text: "That third meaning matters. Claude Code Agent Teams, shipped in February 2026 alongside Opus 4.6, lets a single session spawn teammate agents that communicate directly through a shared mailbox — no central orchestrator. VS Code 1.109 (January 2026) added multi-agent orchestration across Claude, Codex, and Copilot agents running in parallel. The question for any business evaluating \"do we need an AI agent\" has quietly become \"do we need one agent, a subagent pattern, or a team of them,\" and the answer changes what you build, who maintains it, and what it costs.",
      },
      {
        type: 'p',
        text: 'This post is an attempt to cut through the noise. No hype, no sales pitch. Just a clear picture of what an AI agent actually is in 2026, the three architectural patterns you will pick between, where they fit, and where they do not.',
      },
      { type: 'h2', text: "The simplest definition that's still useful" },
      {
        type: 'p',
        text: "An AI agent is a system that takes a goal, figures out the steps needed to reach it, and executes those steps using tools. The \"tools\" part is what separates an agent from a chatbot. A chatbot answers questions. An agent looks at your calendar, books the meeting, sends the invite, updates your CRM, and tells you it is done.",
      },
      {
        type: 'p',
        text: 'The sophistication comes from three places: how well the system decomposes goals, which tools it has access to (increasingly standardized via the Model Context Protocol, which hit 97 million monthly SDK downloads by March 2026), and how it handles itself when things go wrong.',
      },
      { type: 'h2', text: 'The three architectural patterns you will pick between' },
      { type: 'h3', text: 'Single agent' },
      {
        type: 'p',
        text: 'One model, one context window, one sequence of tool calls. Simple to build, easy to reason about, and hits a wall when the task needs more context than one window can hold or when parallelism would genuinely help. This is the right shape for the large majority of business use cases we see.',
      },
      { type: 'h3', text: 'Subagents (delegation)' },
      {
        type: 'p',
        text: "A primary agent spawns isolated worker agents for narrow subtasks, each with its own context, each returning a summary. The workers don't talk to each other; the primary coordinates. Claude Code's subagent pattern works this way. This is the right shape when you need parallelism but the work decomposes cleanly — a research agent that spawns five workers to read five documents and summarize each one independently, then the primary assembles the summaries.",
      },
      { type: 'h3', text: 'Agent Teams (peer coordination)' },
      {
        type: 'p',
        text: "Multiple agents with their own context windows, their own tool access, and — crucially — the ability to communicate with each other mid-task. Claude Code Agent Teams implements this with a shared mailbox. This is the right shape when the subtasks are not independent — when Teammate A might discover something that changes what Teammate B is doing. Cross-cutting refactors, multi-service debugging, and coordinated test generation across a large codebase are examples we have actually built.",
      },
      {
        type: 'p',
        text: 'Most businesses asking "do we need an agent" need a single agent. A smaller but growing set — particularly in testing and in research workflows — needs subagents. A handful, mostly engineering teams working on large codebases, has a real use case for Agent Teams. Picking the wrong pattern is expensive: under-building means you hit context-window walls six months in; over-building means you have committed to coordination complexity you do not need.',
      },
      { type: 'h2', text: "What an agent still isn't" },
      {
        type: 'p',
        text: "An agent isn't a general-purpose digital employee. It is not reliably autonomous for hours at a time without oversight. It is not going to replace a customer support team, and it is not going to run your operations without a human in the loop. Anyone who tells you otherwise is either selling something or has not tried to deploy one in production.",
      },
      {
        type: 'p',
        text: "And here's a grounding number. METR's 2025 randomized controlled trial found that developers using AI tools felt 20% faster but were actually 19% slower. That gap is the most important data point in this whole conversation. Perception of agent productivity is a systematically unreliable measurement of agent productivity. The businesses getting real value from agents are the ones measuring outcomes they can verify independently, not vibes from the engineers using the tools.",
      },
      { type: 'h2', text: 'Where agents actually earn their cost (testing leads the list)' },
      {
        type: 'p',
        text: 'Three patterns where we consistently see AI agents deliver real business value in 2026:',
      },
      {
        type: 'ol',
        items: [
          "Test generation and maintenance. This is the clearest win we have seen all year. Playwright's 2026 agent ecosystem (Planner, Generator, Healer) and Cypress's cy.prompt() turn what was tedious SDET busywork into a reviewed feed. Devin's November 2025 performance review claimed test coverage lifts from 50–60% to 80–90% on real codebases. The ROI is provable, the failure modes are containable (humans review before anything merges), and the leverage compounds because tests written well save future debugging time.",
          "Repetitive multi-step workflows across multiple systems. \"Check system A, pull data from system B, write to system C, notify in system D\" — if this runs hundreds of times a week, an agent is a great fit. Decomposition is clear, tools are known, humans doing it today are bored.",
          "Triage and routing with context. Incoming tickets, emails, or alerts that need to be classified, enriched with repository or customer context, and routed to the right person. Agents do this well because the decision is bounded and the cost of a wrong answer is low — a human corrects it downstream.",
        ],
      },
      { type: 'h2', text: 'Where agents are the wrong answer' },
      {
        type: 'ol',
        items: [
          "High-stakes one-off decisions. If a wrong answer means a regulatory fine or a lost customer, you don't want an agent making the call. You want a human with a checklist.",
          "Problems that don't have clear success criteria. If you can't tell the agent how to know when it's done, the agent can't tell either. It will loop, hallucinate completion, or burn through tokens producing plausible-looking nothing.",
          "Workflows where the real bottleneck is upstream. If your team spends 80% of its time waiting on approvals from legal, no agent will fix that. Automating the 20% of work they can do quickly just makes the waiting more obvious.",
          "Test validation without human review. Agents can write tests. They cannot review their own tests. Unsupervised test generation is a false-confidence machine, no matter how impressive the coverage numbers look.",
        ],
      },
      { type: 'h2', text: 'The self-qualification questions' },
      {
        type: 'p',
        text: 'If you want to know whether your business actually needs an AI agent — and which pattern — answer these honestly:',
      },
      {
        type: 'ul',
        items: [
          'Is there a specific, repetitive process you can point to, not a vague "we want to be more efficient"?',
          'Can you write down what "done" looks like in a single sentence?',
          'Are the systems involved accessible via APIs, MCP servers, or other well-defined interfaces?',
          'Is the cost of a wrong answer low enough that a human reviewing output once a day is acceptable?',
          'Is the volume high enough that the time saved adds up to something the business actually cares about?',
          'If you answered yes to all of the above: do your subtasks run independently (subagents), do they need to coordinate mid-task (Agent Teams), or is one sequential context window enough (single agent)?',
        ],
      },
      {
        type: 'p',
        text: 'Five yeses and you have a real candidate. Two or three and you probably need better process automation, not AI. Zero and someone is trying to sell you something.',
      },
      { type: 'h2', text: 'The honest answer most people need to hear' },
      {
        type: 'p',
        text: "Most businesses don't need a custom AI agent yet. What they need is a clearer picture of which of their processes are actually broken, which are just annoying, and which are secretly load-bearing. An agent can solve the first category beautifully. It cannot do anything about the other two.",
      },
      {
        type: 'p',
        text: "When the fit is right, though, agents are one of the highest-leverage technologies we have seen in years. We have helped teams collapse workflows that consumed 20 hours a week of senior SDET time into a reviewed feed that clears in 30 minutes every morning. That is real money, and it compounds.",
      },
      {
        type: 'cta',
        text: "If you're trying to figure out whether an agent (or a team of them) is the right answer for a specific workflow, or you've already decided and you need someone who has built them in production to build yours, that is what our AI Agents practice is for.",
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
