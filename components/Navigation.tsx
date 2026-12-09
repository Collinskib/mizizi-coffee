'use client';

import { useEffect, useState } from 'react';

const links = [
  ['Our story', '#story'],
  ['Coffee collection', '#collection'],
  ['Brewing', '#brewing'],
  ['Wholesale', '#wholesale'],
  ['Contact', '#contact'],
] as const;

export default function Navigation() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className={`site-nav${solid || open ? ' is-solid' : ''}`}>
        <div className="nav-inner">
          <a href="#main-content" className="brand-mark" aria-label="MIZIZI COFFEE home" onClick={() => setOpen(false)}>
            <span className="brand-seal" aria-hidden="true">M</span>
            <span>MIZIZI COFFEE</span>
          </a>
          <nav id="primary-navigation" className={`nav-links${open ? ' is-open' : ''}`} aria-label="Primary navigation">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
            ))}
          </nav>
          <a className="nav-cta" href="#collection">Explore coffee</a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="primary-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </header>
    </>
  );
}
