import { ArrowRight, Bot, ClipboardCheck, GitPullRequest } from 'lucide-react';

const offers = [
  {
    id: 'qa-sprint', name: 'Release QA Sprint', icon: ClipboardCheck,
    problem: 'You have a release coming up and need an independent check.',
    deliverable: 'Three critical staging flows tested, prioritized bug reports with repro evidence, and a ship-or-hold recommendation.',
    scope: 'One app, one browser. Fixes are out of scope.',
  },
  {
    id: 'playwright-ci', name: 'Playwright + CI Starter', icon: GitPullRequest,
    problem: 'Your team keeps testing the same flows by hand.',
    deliverable: 'A pull request with Playwright coverage for three agreed flows, a GitHub Actions check, and a short handoff.',
    scope: 'One repository and a working staging environment.',
  },
  {
    id: 'agent-evaluation', name: 'AI Coding-Agent Evaluation', icon: Bot,
    problem: 'You need to know whether an agent failed or its benchmark did.',
    deliverable: 'One reproducible benchmark audit with a scoring rubric, example failure, and recommended corrections.',
    scope: 'One existing coding task, evaluated in a controlled environment.',
  },
];

export default function Offers() {
  return (
    <section id="offers" className="bg-slate-900 py-16 md:py-24" aria-labelledby="offers-title">
      <div className="container mx-auto px-4">
        <p className="mb-3 font-semibold text-cyan-300">Ways to work together</p>
        <h2 id="offers-title" className="mb-8 text-3xl font-bold md:text-4xl">Start with a focused engagement</h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {offers.map(({ id, name, icon: Icon, problem, deliverable, scope }) => (
            <article key={id} id={id} className="flex flex-col rounded-2xl border border-slate-700 bg-slate-800/60 p-6">
              <Icon className="mb-4 h-6 w-6 text-cyan-300" aria-hidden="true" />
              <h3 className="mb-3 text-xl font-semibold">{name}</h3>
              <p className="mb-3 text-slate-300">{problem}</p>
              <p className="mb-3 text-slate-100"><strong>You get:</strong> {deliverable}</p>
              <p className="mb-6 text-sm text-slate-300">{scope}</p>
              <a href={`mailto:jb@jbresearchsolutions.com?subject=${encodeURIComponent(name + ' inquiry')}`}
                className="mt-auto inline-flex items-center gap-2 self-start py-2 font-medium text-cyan-300 underline underline-offset-4">
                Ask about {name}<ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
