export default function About({ portrait }) {
  return (
    <section id="about" className="journal-section about-section" aria-labelledby="about-title">
      <div className="journal-shell about-layout">
        <div className="about-identity">
          <h2 id="about-title">James Bolding, founder and quality engineer</h2>
          {portrait?.src && portrait.alt && <figure className="about-portrait"><img src={portrait.src} alt={portrait.alt} loading="lazy" /></figure>}
        </div>
        <div className="about-copy">
          <p>I’m a software quality engineer based in Greenville, South Carolina. My background spans browser and API testing, CI/CD quality checks, and troubleshooting releases.</p>
          <p>On a private full-stack product, I use specialized AI agent profiles across planning, implementation, review, testing, and documentation. I pair that work with independent checks and a staged release process.</p>
        </div>
      </div>
    </section>
  );
}
