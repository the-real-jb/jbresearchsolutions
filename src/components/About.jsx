export default function About() {
  return (
    <section id="about" className="bg-slate-950/40 py-16 md:py-20" aria-labelledby="about-title">
      <div className="container mx-auto px-4">
        <p className="mb-3 font-semibold text-cyan-300">About JB Research Solutions</p>
        <h2 id="about-title" className="mb-5 text-3xl font-bold md:text-4xl">James Bolding, founder and quality engineer</h2>
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed text-slate-300">
          <p>I’m a software quality engineer based in Greenville, South Carolina. My background spans browser and API testing, CI/CD quality checks, and troubleshooting releases.</p>
          <p>My current work applies the same discipline to AI coding agents: define what good looks like, run independent checks, and make failures reproducible.</p>
        </div>
      </div>
    </section>
  );
}
