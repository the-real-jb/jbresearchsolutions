/**
 * Structured detail content for each service. Each section can have
 * an optional heading, paragraphs, bullets, examples, and resources.
 * @typedef {{ tool: string, why: string, improvement: string }} DetailExample
 * @typedef {{ name: string, url: string, description?: string }} DetailResource
 * @typedef {{ heading?: string, paragraphs: string[], bullets?: string[], examples?: DetailExample[], resources?: DetailResource[] }} DetailSection
 * @typedef {{ sections: DetailSection[] }} DetailContent
 */

/** @type {Record<string, DetailContent>} */
export const serviceDetailContent = {
  'ai-in-sdlc': {
    sections: [
      {
        heading: 'How AI is incorporated in the SDLC',
        paragraphs: [
          'AI can enhance every phase of the software development lifecycle, from planning through deployment and monitoring.',
        ],
        bullets: [
          'Requirements & docs: NLP for parsing specs, generating user stories, and keeping documentation in sync.',
          'Code generation & completion: Copilot-style assistance, boilerplate generation, and refactoring suggestions.',
          'Automated code review & static analysis: Catch bugs, security issues, and style violations before merge.',
          'Test generation & prioritization: Generate unit and integration tests, and prioritize tests by risk and change impact.',
          'Deployment & release: Smarter rollouts, canary analysis, and rollback decisions based on metrics.',
          'Monitoring & incident detection: Anomaly detection, log analysis, and root-cause suggestions.',
        ],
      },
      {
        heading: 'Examples and tools',
        paragraphs: [],
        examples: [
          {
            tool: 'GitHub Copilot / Cursor',
            why: 'In-editor code completion and generation from natural language.',
            improvement: 'Faster feature delivery and fewer repetitive bugs.',
          },
          {
            tool: 'SonarQube / CodeQL',
            why: 'Static analysis and security scanning before merge.',
            improvement: 'Fewer defects and vulnerabilities in production, better compliance.',
          },
          {
            tool: 'LLM-based docs (e.g. Claude, ChatGPT)',
            why: 'Turn specs into user stories and keep documentation in sync with code.',
            improvement: 'Clearer scope and less ambiguity for the team.',
          },
          {
            tool: 'Test generation (e.g. Diffblue, Mabl, LLMs)',
            why: 'Generate unit and integration tests from code or requirements.',
            improvement: 'Higher coverage and faster regression feedback.',
          },
          {
            tool: 'Harness / Argo Rollouts',
            why: 'Automated canary and blue-green with rollback on metrics.',
            improvement: 'Safer releases and smaller blast radius.',
          },
          {
            tool: 'PagerDuty / AI ops',
            why: 'Anomaly detection and incident triage with suggested runbooks.',
            improvement: 'Lower MTTR and fewer false alarms.',
          },
        ],
      },
    ],
  },
  'ai-agents': {
    sections: [
      {
        heading: 'AI agents in QA and SDLC operations',
        paragraphs: [
          'AI agents can own or assist with many QA and operational tasks across the SDLC, reducing toil and improving consistency.',
        ],
        bullets: [
          'QA: Test case generation from requirements or code, flake detection and classification, failure triage and suggested fixes.',
          'Code review bots: Automated review comments, approval workflows, and policy enforcement.',
          'Deployment approvals: Gate releases based on test results, metrics, and risk scores.',
          'Runbook execution: Execute and adapt runbooks during incidents with natural language.',
          'Incident response: Triage alerts, suggest mitigations, and coordinate handoffs.',
        ],
      },
    ],
  },
  'site-reliability': {
    sections: [
      {
        heading: 'k6 for stress and performance',
        paragraphs: [
          'k6 lets you script load, stress, and spike tests in JavaScript and run them in CI or on a schedule. You define virtual users, stages, and thresholds to validate performance and reliability.',
        ],
        bullets: [
          'Load testing: Steady and ramping load to find breaking points and validate SLOs.',
          'Stress and spike tests: Push systems beyond normal load to verify degradation and recovery.',
          'Metrics: Built-in metrics (e.g. http_req_duration) and custom metrics for business KPIs.',
        ],
      },
      {
        heading: 'Grafana for reliability and observability',
        paragraphs: [
          'Grafana provides dashboards, alerting, and (with Grafana Cloud or Stack) unified metrics, logs, and traces to run a reliable system.',
        ],
        bullets: [
          'Dashboards: Visualize k6 results, app metrics, and infra health in one place.',
          'SLOs and alerting: Define SLOs and alert when error budget is consumed or thresholds are breached.',
          'Correlation: Link load-test runs to live metrics and traces for root-cause analysis.',
        ],
      },
    ],
  },
  'full-stack-testing': {
    sections: [
      {
        heading: 'Cypress and Playwright for E2E and more',
        paragraphs: [
          'Cypress and Playwright are modern tools for end-to-end testing in the browser. Both support component testing and API calls, and integrate with CI/CD.',
        ],
        bullets: [
          'E2E testing: Automate user flows in real browsers (Chromium, Firefox, WebKit with Playwright; Chromium-based with Cypress).',
          'Cypress: Strong DX, time-travel debugging, and built-in retries; ideal for front-end–centric flows.',
          'Playwright: Multi-browser by default, auto-waiting, and strong support for API testing and multi-tab scenarios.',
          'Component tests: Isolate and test React/Vue/Svelte components with either tool.',
          'API testing: Call backend APIs inside tests for setup, assertions, or hybrid E2E + API flows.',
          'CI integration: Run headless in GitHub Actions, GitLab CI, or other pipelines with parallelization and reporting.',
        ],
      },
      {
        heading: 'How AI assists these practices',
        paragraphs: [
          'AI and integrations can automate spec generation, contract validation, and test maintenance across the stack.',
        ],
        examples: [
          {
            tool: 'Cypress + Jira',
            why: 'Pull acceptance criteria from Jira and auto-generate test specs or scenarios.',
            improvement: 'Tests stay aligned with AC; less manual spec writing.',
          },
          {
            tool: 'Playwright + Jira',
            why: 'Pull acceptance criteria from Jira and auto-generate test specs or scenarios.',
            improvement: 'Tests stay aligned with AC; less manual spec writing.',
          },
          {
            tool: 'API contract validation + GitHub',
            why: 'Auto-fetch OpenAPI or spec updates from GitHub when devs push and run contract tests in CI.',
            improvement: 'Breaking changes caught before merge; docs and tests in sync.',
          },
          {
            tool: 'k6 + AI-assisted scenarios',
            why: 'Use AI to suggest load profiles, thresholds, or analyze results from run history.',
            improvement: 'Better coverage of realistic scenarios; faster interpretation of results.',
          },
          {
            tool: 'Playwright + spec generation',
            why: 'Generate E2E tests from user stories, acceptance criteria, or from recorded sessions.',
            improvement: 'Faster test authoring; coverage tied to requirements.',
          },
          {
            tool: 'Component test generation',
            why: 'Generate component tests from component code or design docs.',
            improvement: 'Higher coverage with less manual test writing.',
          },
          {
            tool: 'CI + test selection / flake handling',
            why: 'AI-driven test selection (run only tests affected by changes) or flake detection and quarantine.',
            improvement: 'Faster feedback and more reliable pipelines.',
          },
        ],
      },
    ],
  },
  'aws-testing': {
    sections: [
      {
        heading: 'How AWS is tested',
        paragraphs: [
          'Testing on AWS spans infrastructure, security, cost, and performance. These practices help keep workloads reliable and compliant.',
        ],
        bullets: [
          'Infrastructure as Code (IaC) tests: Validate CloudFormation or Terraform templates with unit tests (e.g. cfn-lint, tfsec) and policy-as-code (e.g. OPA).',
          'Security and compliance: CIS benchmarks, AWS Config rules, and security hub findings; automated checks in pipelines.',
          'Cost and performance: Right-sizing recommendations, cost anomaly detection, and performance baselines (e.g. Lambda duration, RDS, API latency).',
          'Integration and chaos: Test failover, AZ outages, and dependency failures to validate resilience.',
        ],
      },
    ],
  },
  'automation-strategy': {
    sections: [
      {
        heading: 'Automation strategy',
        paragraphs: [
          'We help you design an automation strategy that fits your organization: process analysis, tool selection, implementation roadmap, and team enablement so automation is sustainable and aligned with your goals.',
        ],
        bullets: [
          'Process analysis: Identify high-impact, repeatable tasks suitable for automation.',
          'Tool selection: Choose tools (e.g. k6, Cypress, Playwright, Grafana) that match your stack and skills.',
          'Implementation roadmap: Phased rollout with clear success criteria and ownership.',
          'Team training: Hands-on guidance so your team can maintain and extend automation.',
        ],
      },
      {
        heading: 'Top tools and resources',
        paragraphs: [],
        resources: [
          {
            name: 'n8n',
            url: 'https://n8n.io',
            description: 'No-code workflow automation: connect apps and APIs with a visual editor and self-host or cloud.',
          },
          {
            name: 'Cursor',
            url: 'https://cursor.com',
            description: 'AI-integrated IDE with in-editor completion, chat, and codebase-aware assistance.',
          },
          {
            name: 'Zapier',
            url: 'https://zapier.com',
            description: 'No-code automation between thousands of apps; triggers and actions without writing code.',
          },
          {
            name: 'GitHub Actions',
            url: 'https://github.com/features/actions',
            description: 'CI/CD and workflow automation in GitHub; run tests, deploy, and orchestrate from repos.',
          },
        ],
      },
    ],
  },
};
