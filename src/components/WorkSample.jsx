import { ArrowUpRight } from 'lucide-react';

const evidence = [
  ['200', 'Homepage loaded', 'response-ok'],
  ['503', 'Contact API failed', 'response-failed'],
  ['Delivered', 'Test email received', 'response-ok'],
];

export default function WorkSample() {
  return (
    <section id="work" className="journal-section work-section" aria-labelledby="work-title">
      <div className="journal-shell">
        <p className="kicker">01 / Case files</p>
        <h2 id="work-title">Evidence from the field</h2>
        <article className="featured-case">
          <div>
            <p className="case-meta">Featured · Production incident · December 2026</p>
            <h3>The site was up. Inquiries weren’t getting through.</h3>
            <p>A healthy homepage masked a broken contact API. The fix wasn’t verified until a real inquiry reached the inbox.</p>
            <a className="journal-link" href="/work/contact-recovery/">Read the contact recovery case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <figure className="case-evidence">
            <figcaption className="kicker">Evidence / Inquiry path</figcaption>
            <ol>
              {evidence.map(([value, label, kind]) => (
                <li key={label}><span>{label}</span><strong className={kind}>{value}</strong></li>
              ))}
            </ol>
          </figure>
        </article>
        <div className="case-index">
          <article>
            <p className="case-meta">02 · Data quality · October 2026</p>
            <h3>When a working dashboard hides a data failure</h3>
            <p>A controlled fixture showed why Market Mood dropped a valid quote and could display a plausible fallback.</p>
            <pre aria-label="Illustrative synthetic fixture"><code>{'{ "s": "ok", "c": [18.42] }'}</code></pre>
            <a className="journal-link" href="/work/market-mood/">Read the Market Mood case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>
          <article>
            <p className="case-meta">03 · Diagnostic tooling · Lab project</p>
            <h3>A diagnostic console that starts in read-only mode</h3>
            <p>The F-150 OBD lab puts command checks between the operator and the adapter, and records what happens in each session.</p>
            <pre aria-label="Illustration of default console behavior"><code>{'mode: READ-ONLY\nclear diagnostic codes: blocked'}</code></pre>
            <a className="journal-link" href="/work/obd-lab/">Read the OBD lab case study <ArrowUpRight size={17} aria-hidden="true" /></a>
          </article>
        </div>
      </div>
    </section>
  );
}
