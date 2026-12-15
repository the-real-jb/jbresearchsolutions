const columns = [
  ['Stays the same', [
    'role separation',
    'routing by blast radius',
    'handoffs through written artifacts, not chat history',
    'verification by an agent that didn’t write the code',
    'human owner gates',
    'a record that writes itself.',
  ]],
  ['Tailored to you', [
    'agent personas that know your domain (in the reference build, the analyst knows options mechanics and QA tests broker failure modes)',
    'model choices and fallbacks that fit your budget and data rules',
    'which checks gate which lane',
    'where the record lives (your tracker, your repo, your docs)',
    'what agents may decide alone and what needs a person.',
  ]],
];

export default function Tailoring() {
  return (
    <section id="tailoring" className="journal-section tailoring-section" data-testid="tailoring-section" aria-labelledby="tailoring-title">
      <div className="journal-shell">
        <h2 id="tailoring-title">Reusable core, tailored to your business.</h2>
        <div className="tailoring-columns">
          {columns.map(([title, items]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
