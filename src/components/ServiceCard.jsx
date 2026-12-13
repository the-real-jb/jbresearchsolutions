export default function ServiceCard({ service, onLearnMore }) {
  const Icon = service.icon;
  return (
    <article className="capability">
      <Icon size={20} aria-hidden="true" className="capability-icon" />
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <button type="button" className="journal-link" aria-label={`Learn more about ${service.title}`} onClick={() => onLearnMore(service)}>
        Learn more
      </button>
    </article>
  );
}
