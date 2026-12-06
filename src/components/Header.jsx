import { useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [['Engagements', '#offers'], ['Work', '#work'], ['About', '#about'], ['Contact', '#contact']];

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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <nav className="container mx-auto px-4 py-3" aria-label="Main navigation" onKeyDown={onMenuKey}>
        <div className="flex min-h-11 items-center justify-between">
          <a href="#hero" className="font-bold tracking-wide text-cyan-300">JB RESEARCH</a>
          <div className="hidden gap-6 md:flex">
            {links.map(([label, href]) => <a key={href} href={href} className="py-2 text-slate-200 hover:text-cyan-300">{label}</a>)}
          </div>
          <button ref={toggle} type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="inline-flex h-11 w-11 items-center justify-center rounded md:hidden">
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        <div id="mobile-nav" hidden={!open} className="md:hidden">
          {links.map(([label, href]) => <a key={href} href={href} onClick={selectSection} className="block py-3 text-slate-200 hover:text-cyan-300">{label}</a>)}
        </div>
      </nav>
    </header>
  );
}
