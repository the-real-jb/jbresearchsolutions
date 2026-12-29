import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { AlertTriangle, Check, Code2, List, Plus, Search, ShieldCheck, Triangle, User, Wrench } from 'lucide-react';

const stations = [
  ['Scout', 'Finds where the change lives', Search],
  ['Analyst', 'Writes down what "done" means', List],
  ['Architect', 'Plans it, and the way back', Triangle],
  ['Coder', 'Builds it, tests first', Code2],
  ['QA', 'A different model checks the work', ShieldCheck],
  ['You', 'Approve or send it back', User],
];

const lanes = [
  {
    name: 'Small fix', example: 'A checkout total rounds wrong', icon: Wrench,
    run: [3, 4], why: 'One file, no design change, so no scouting, analysis or architecture step. The coder builds it and QA checks it.',
  },
  {
    name: 'New feature', example: 'Add an export button to reports', icon: Plus,
    run: [1, 3, 4], why: 'A contained feature: it needs written criteria, but no risky design decision and no deep code search.',
  },
  {
    name: 'High-risk change', example: 'Change how payments are stored', icon: AlertTriangle,
    run: [0, 1, 2, 3, 4], why: 'Nothing skipped. Stored payment data needs a plan and a way to roll back.',
  },
];

const motionQuery = '(prefers-reduced-motion: reduce)';
const decisions = {
  release: ['Released (simulated). The record is saved with the change.', 'Released (simulated).'],
  return: ['Sent back (simulated). The agents pick it up from the record.', 'Sent back (simulated).'],
};

function Step({ number, title, hint, children }) {
  return <div className="demo-step"><span aria-hidden="true">{number}</span><h3>{title}</h3>{hint && <p>{hint}</p>}{children}</div>;
}

export default function ConceptDemo() {
  const [run, setRun] = useState({ index: 0, step: -1, decision: null, asked: false });
  const cards = useRef(null);
  const started = useRef(false);
  const lane = lanes[run.index];
  const { step, decision, asked } = run;
  const finished = step === lane.run.length;
  const skipped = stations.slice(0, 5).filter((_, index) => !lane.run.includes(index));

  function start(index, asked = true) {
    started.current = true;
    if (asked) trackEvent('Demo', 'Start');
    setRun({ index, step: window.matchMedia(motionQuery).matches ? lanes[index].run.length : 0, decision: null, asked });
  }

  useEffect(() => {
    if (asked && decision) trackEvent('Demo', 'Complete');
  }, [asked, decision]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        if (!started.current) start(0, false);
        observer.disconnect();
      }
    });
    observer.observe(cards.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (step < 0 || finished) return;
    const advance = () => setRun(current => current === run ? { ...run, step: step + 1 } : current);
    const query = window.matchMedia(motionQuery);
    const finishOnReduce = event => {
      if (event.matches) setRun(current => current === run ? { ...run, step: lane.run.length } : current);
    };
    const timer = window.setTimeout(advance, 600);
    query.addEventListener('change', finishOnReduce);
    return () => {
      window.clearTimeout(timer);
      query.removeEventListener('change', finishOnReduce);
    };
  }, [run, step, finished, lane]);

  function onCardKey(event, index) {
    const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = (index + direction + lanes.length) % lanes.length;
    start(next);
    cards.current.children[next].focus();
  }

  function choose(decision) {
    setRun(current => current.step === lanes[current.index].run.length && !current.decision ? { ...current, decision } : current);
  }

  function stationStatus(index) {
    if (step < 0) return 'Waiting';
    if (index === 5) return finished ? 'Your call' : 'Waiting';
    const position = lane.run.indexOf(index);
    if (position < 0) return 'Skipped';
    if (position < step) return 'Passed';
    return position === step ? 'Working' : 'Waiting';
  }

  const note = `${lane.run.length} of 5 agents needed, then it comes to you`;
  const announcement = decision ? decisions[decision][1] : asked && finished
    ? `Simulated run: ${lane.run.length} agents finished, ${skipped.length} skipped. Waiting for your approval.` : '';

  return (
    <section id="demo" tabIndex={-1} className="journal-section home-demo" aria-labelledby="demo-title">
      <div className="journal-shell">
        <div className="demo-intro">
          <h2 id="demo-title">How a change gets from request to release.</h2>
          <p>Pick a type of change. You'll see which agents run, which are skipped and why, and the record that lands on your desk for the final call.</p>
        </div>
        <div className="demo-console">
          <p className="demo-label">Concept demo. Illustrates the workflow with simulated outcomes; not a recorded run.</p>
          <div className="demo-console-body">
            <Step number="1" title="Pick a change" hint="Click one to run it" />
            <div className="demo-cards" role="radiogroup" aria-label="Type of change" ref={cards}>
              {lanes.map(({ name, example, icon: Icon }, index) => {
                const selected = index === run.index;
                return (
                  <button key={name} type="button" role="radio" aria-checked={selected} tabIndex={selected ? 0 : -1}
                    onClick={() => start(index)} onKeyDown={event => onCardKey(event, index)}>
                    <Icon className="demo-card-icon" aria-hidden="true" />
                    <strong>{name}</strong>
                    <span className="demo-example">{example}</span>
                    <span className="demo-card-action">
                      {selected && <Check aria-hidden="true" />}
                      {selected && step >= 0 ? (finished ? 'Selected, run finished' : 'Selected, running below') : 'Run this change'}
                    </span>
                  </button>
                );
              })}
            </div>
            <Step number="2" title="Watch the agents work" hint={note}>
              <button className="home-outline demo-replay" type="button" onClick={() => start(run.index)}>Replay</button>
            </Step>
            <ol className="demo-track" role="list" aria-label="Delivery stations" style={{ '--progress': `${(finished ? 5 : lane.run[step] ?? 0) * 20}%` }}>
              {stations.map(([name, role, Icon], index) => {
                const status = stationStatus(index);
                return (
                  <li key={name} data-state={status} data-human-approval={index === 5 ? '' : undefined}>
                    <span className="demo-node" aria-hidden="true"><Icon /></span>
                    <h4>{name}</h4><p>{role}</p><span className="status">{status}</span>
                  </li>
                );
              })}
            </ol>
            <Step number="3" title="Make the call" hint="The record lands with you" />
            <div className="demo-outcome">
              <div className="demo-record">
                <h4>Release record (simulated)</h4>
                <dl>
                  <dt>Ran</dt><dd>{lane.run.map(index => stations[index][0]).join(', ')}</dd>
                  <dt>Skipped</dt><dd>{skipped.map(([name]) => name).join(', ') || 'None'}</dd>
                  <dt>Why</dt><dd>{lane.why}</dd>
                </dl>
              </div>
              <div className="demo-decision">
                <p>{decision ? decisions[decision][0] : finished ? "Simulated checks passed. It's your call." : 'The agents are working. Your decision comes last.'}</p>
                <div>
                  <button className="home-outline demo-approve" type="button" data-human-approval=""
                    disabled={!finished} aria-disabled={decision ? true : undefined} onClick={() => choose('release')}>Approve release</button>
                  <button className="home-outline" type="button" disabled={!finished}
                    aria-disabled={decision ? true : undefined} onClick={() => choose('return')}>Send it back</button>
                </div>
              </div>
            </div>
            <p className="sr-only" aria-live="polite">{announcement}</p>
          </div>
        </div>
        <p className="demo-disclaimer">Real work, with its records and limits, is in the <a href="/work/">portfolio</a>.</p>
      </div>
    </section>
  );
}
