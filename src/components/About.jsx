export default function About() {
  return (
    <section id="about" className="journal-section about-section" aria-labelledby="about-title">
      <div className="journal-shell">
        <p className="kicker">03 / About</p>
        <h2 id="about-title">James Bolding, founder and quality engineer</h2>
        <div className="about-copy">
          <p>I’m a software quality engineer based in Greenville, South Carolina. My background spans browser and API testing, CI/CD quality checks, and troubleshooting releases.</p>
          <p>My current work applies the same discipline to AI coding agents: define what good looks like, run independent checks, and make failures reproducible.</p>
        </div>
      </div>
    </section>
  );
}
