const marks = {
  pass: { label: 'Passed', path: 'm3 8 3 3 7-7' },
  fail: { label: 'Failed', path: 'm4 4 8 8M12 4l-8 8' },
  unverified: { label: 'Not verified', path: 'M13 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z' },
};

export const isStatus = status => Object.hasOwn(marks, status);

export default function StatusMark({ status }) {
  const { label, path } = marks[status];
  return (
    <span className={`status status--${status}`}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d={path} /></svg>
      {label}
    </span>
  );
}
