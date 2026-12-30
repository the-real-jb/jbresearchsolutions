import { useEffect, useRef, useState } from 'react';
import { primaryLinks, siteName, themeSwitchContent, themeSwitchLabel } from '../site-chrome.mjs';

export default function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => setOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  useEffect(() => { document.dispatchEvent(new Event('theme:sync')); }, []);

  function onMenuKey(event) {
    if (open && event.key === 'Escape') {
      setOpen(false);
      toggle.current?.focus();
    }
  }

  function selectSection(event) {
    if (!event.currentTarget.getAttribute('href').startsWith('#') ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(event.currentTarget.hash.slice(1));
    setOpen(false);
    // Keep keyboard focus at the destination instead of in the collapsed menu.
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }

  return (
    <header className="journal-header" data-menu-enhanced="" onKeyDown={onMenuKey}>
      <div className="journal-chrome-shell journal-header-layout">
        <a href="#hero" onClick={selectSection} className="journal-wordmark">{siteName}</a>
        <button ref={toggle} type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}
          className="journal-menu-toggle">{open ? 'Close' : 'Menu'}</button>
        <nav className="journal-site-nav" id="mobile-nav" aria-label="Main navigation">
          {primaryLinks.map(([label, href]) => (
            <a key={href} href={href} onClick={href.startsWith('#') ? selectSection : undefined}
              className={href === '#contact' ? 'journal-nav-contact' : 'journal-navlink'}>{label}</a>
          ))}
        </nav>
        <div>
          <button type="button" className="theme-switch" role="switch" aria-checked="false" aria-label={themeSwitchLabel}
            dangerouslySetInnerHTML={{ __html: themeSwitchContent }} />
        </div>
      </div>
    </header>
  );
}
