export default function About({ portrait }) {
  return (
    <section id="about" className="journal-section about-section" aria-labelledby="about-title">
      <div className="journal-shell about-layout">
        <div className="about-identity">
          <h2 id="about-title">JB, founder and quality engineer</h2>
          {portrait?.src && portrait.alt && <figure className="about-portrait"><img src={portrait.src} alt={portrait.alt} loading="lazy" /></figure>}
        </div>
        <div className="about-copy">
          <p>I’m a software quality engineer based in Greenville, South Carolina. My background spans browser and API testing, CI/CD quality checks, and troubleshooting releases.</p>
          <p>On a private full-stack trading platform, I run delivery through Hermes Agent with scout, analyst, architect, coder and QA profiles, each on a model chosen for its job. That platform is the reference build for the pipeline I tailor for clients.</p>
        </div>
      </div>
    </section>
  );
}
