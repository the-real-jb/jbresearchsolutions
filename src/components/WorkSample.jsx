export default function WorkSample() {
  return (
    <section id="work" className="border-y border-slate-800 bg-slate-950/40 py-16 md:py-20" aria-labelledby="work-title">
      <div className="container mx-auto px-4">
        <article className="max-w-3xl">
          <p className="mb-3 font-semibold text-cyan-300">Sample work · Independent project · October 2026</p>
          <h2 id="work-title" className="mb-4 text-3xl font-bold md:text-4xl">When a working dashboard hides a data failure</h2>
          <p className="mb-5 text-lg text-slate-300">
            In my TheRealGameTime project, the Market Mood dashboard could show plausible values even after discarding valid provider data.
            A controlled fixture isolated a mismatch between the provider response and the parser.
          </p>
          <a className="inline-block py-2 font-semibold text-cyan-300 underline underline-offset-4"
            href="/work/market-mood/">Read the Market Mood case study</a>
        </article>
      </div>
    </section>
  );
}
