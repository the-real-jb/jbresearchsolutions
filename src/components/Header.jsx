import { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [['Progression', '#progression'], ['Live demo', '#live-demo'], ['Work', '#work'], ['Engagements', '#offers'], ['About', '#about'], ['Contact', '#contact']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  function onMenuKey(event) {
    if (open && event.key === 'Escape') {
      setOpen(false);
      toggle.current?.focus();
    }
  }
  function selectSection(event) {
    const target = document.getElementById(event.currentTarget.hash.slice(1));
    setOpen(false);
    // Keep keyboard focus at the destination instead of in the collapsed menu.
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
  return (
    <header className="journal-header">
      <nav className="journal-shell py-3" aria-label="Main navigation" onKeyDown={onMenuKey}>
        <div className="flex min-h-11 items-center justify-between">
          <a href="#hero" className="journal-wordmark"><span aria-hidden="true">JB</span> JB Research Solutions</a>
          <div className="hidden gap-6 md:flex">
            {links.map(([label, href]) => <a key={href} href={href} className={href === '#contact' ? 'py-2 journal-navlink nav-contact' : 'py-2 journal-navlink'}>{label}</a>)}
          </div>
          <button ref={toggle} type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="inline-flex h-11 w-11 items-center justify-center rounded md:hidden">
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        <div id="mobile-nav" hidden={!open} className="md:hidden">
          {links.map(([label, href]) => <a key={href} href={href} onClick={selectSection} className="block py-3 journal-navlink">{label}</a>)}
        </div>
      </nav>
    </header>
  );
}
