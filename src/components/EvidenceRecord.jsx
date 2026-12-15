import { isValidElement } from 'react';
import StatusMark, { isStatus } from './StatusMark';

/** @typedef {'pass'|'fail'|'unverified'} Status */
/** @typedef {{ text: string, status: Status }} EvidenceItem */
/** @typedef {{ text: string, status?: 'unverified' }} LimitItem */
/** @typedef {{ href: string, label: string }} CaseLink */

const text = value => typeof value === 'string' && value.trim().length > 0;
const content = value => text(value) || isValidElement(value);
const items = (value, validate) => Array.isArray(value) && value.length > 0 && value.every(item => item && text(item.text) && validate(item.status));
const reported = new Set();

function placeLamp(record, x, y) {
  record.style.setProperty('--lamp-x', `${Math.round(x)}px`);
  record.style.setProperty('--lamp-y', `${Math.round(y)}px`);
}

const motionAllowed = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function followPointer({ currentTarget, pointerType, clientX, clientY }) {
  if (pointerType !== 'mouse' || !motionAllowed()) return;
  const bounds = currentTarget.getBoundingClientRect();
  placeLamp(currentTarget, clientX - bounds.left, clientY - bounds.top);
}

function followFocus(record, target) {
  if (!motionAllowed()) return;
  const bounds = record.getBoundingClientRect();
  const focused = target.getBoundingClientRect();
  placeLamp(record, focused.left + focused.width / 2 - bounds.left, focused.top + focused.height / 2 - bounds.top);
}

export default function EvidenceRecord({ slug, title, headingLevel = 3, context, date, before, change, evidence, limits, link, proof }) {
  const valid = typeof slug === 'string' && /^[a-z0-9-]+$/.test(slug) && text(title) && [2, 3, 4].includes(headingLevel)
    && content(before) && content(change) && items(evidence, isStatus)
    && items(limits, status => status === undefined || status === 'unverified')
    && text(link?.href) && /^Read the .+ case study$/.test(link?.label ?? '')
    && (!date || (text(date.iso) && text(date.label)));
  if (!valid) {
    if (import.meta.env.DEV) throw new Error('Invalid evidence record: check required fields, slug and statuses.');
    if (!reported.has(slug)) {
      reported.add(slug);
      console.error('An invalid evidence record was omitted.');
    }
    return null;
  }

  const Heading = `h${headingLevel}`;
  const id = `case-${slug}`;
  return (
    <article className="record" id={id} data-testid={`selected-work-record-${slug}`} aria-labelledby={`${id}-title`}
      onPointerMove={followPointer} onPointerLeave={({ currentTarget }) => {
        const focused = currentTarget.ownerDocument.activeElement;
        if (currentTarget.contains(focused)) followFocus(currentTarget, focused);
      }} onFocus={({ currentTarget, target }) => followFocus(currentTarget, target)}>
      <header className="record-head">
        <Heading id={`${id}-title`}>{title}</Heading>
        {(context || date) && <p className="record-context">{context}{context && date ? ', ' : null}{date && <time dateTime={date.iso}>{date.label}</time>}</p>}
      </header>
      <dl className="record-fields">
        <div className="record-row"><dt>Before</dt><dd>{before}</dd></div>
        <div className="record-row"><dt>Change</dt><dd>{change}</dd></div>
        <div className="record-row"><dt>Evidence</dt><dd><RecordItems items={evidence} /></dd></div>
        <div className="record-row"><dt>Limits</dt><dd><RecordItems items={limits} /></dd></div>
      </dl>
      {proof && <div className="record-proof">{proof}</div>}
      <footer className="record-foot"><a className="journal-link" href={link.href}>{link.label}</a></footer>
    </article>
  );
}

function RecordItems({ items }) {
  if (items.length === 1 && !items[0].status) return items[0].text;
  return (
    <ul className="record-checks" role="list">
      {items.map(({ text, status }) => (
        <li key={text} data-status={status}>{status && <><StatusMark status={status} />{' '}</>}{text}</li>
      ))}
    </ul>
  );
}
