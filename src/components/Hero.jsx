import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="border-b border-slate-800 bg-gradient-to-br from-blue-950/70 via-slate-900 to-cyan-950/30 pb-14 pt-28 md:pb-20 md:pt-36">
      <div className="container mx-auto grid items-center gap-9 px-4 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="mb-4 font-semibold text-cyan-300">Independent quality engineering · Greenville, SC</p>
          <h1 className="mb-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl xl:text-6xl">
            Release QA and AI agent evaluation for software teams
          </h1>
          <p className="mb-7 max-w-2xl text-lg leading-relaxed text-slate-300">
            Get a second set of eyes on your next release, add regression tests to CI, or find out why your coding agent missed the mark.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="mailto:jb@jbresearchsolutions.com?subject=Release%20QA%20Sprint%20inquiry"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-cyan-300 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-200">
              Request a QA Sprint <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#work" className="inline-flex min-h-11 items-center rounded-lg border border-slate-500 px-5 py-3 font-semibold hover:border-cyan-300">
              See Sample Work
            </a>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-950/65 p-6 md:p-8">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-cyan-300">A QA sprint in practice</p>
          <ol className="space-y-4 text-slate-200">
            {['Pick the three flows you can’t afford to break.', 'Test them on staging and capture reproducible evidence.', 'Get a prioritized bug list and a ship-or-hold recommendation.'].map((line, i) => (
              <li key={line} className="flex items-baseline gap-3">
                <span className="font-mono text-sm text-cyan-300" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
