import { useState, useEffect, useRef, useCallback } from 'react';

const SECTIONS = [
  { id: 'overview',    label: 'Overview',         icon: '🏠' },
  { id: 'live-intel',  label: 'Live Intel',       icon: '📡' },
  { id: 'markets',     label: 'Markets',          icon: '💹' },
  { id: 'strategic',   label: 'Strategic',        icon: '🎖️' },
  { id: 'space',       label: 'Space',            icon: '🛰️' },
  { id: 'cyber',       label: 'Cyber & Infra',    icon: '🔒' },
  { id: 'environment', label: 'Environment',       icon: '🌊' },
  { id: 'humanitarian',label: 'Health & Aid',      icon: '🏥' },
  { id: 'tech',        label: 'Tech & Research',   icon: '🧠' },
  { id: 'ops-center',  label: 'Ops Center',       icon: '📋' },
];

export default function NavBar({ onSearch }) {
  const [active, setActive] = useState('overview');
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef(null);
  const linksRef = useRef(null);
  const activeRef = useRef(null);
  const programmatic = useRef(false);

  /* ⌘K shortcut */
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  /* Scroll shadow on nav */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Intersection-based active section tracking */
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = SECTIONS.map((s) => s.id);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (programmatic.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: '-60px 0px -65% 0px', threshold: 0 },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  /* Auto-scroll nav links so active tab is visible */
  useEffect(() => {
    if (activeRef.current && linksRef.current) {
      const link = activeRef.current;
      const container = linksRef.current;
      const left = link.offsetLeft - container.offsetLeft - 8;
      container.scrollTo?.({ left, behavior: 'smooth' });
    }
  }, [active]);

  const scrollTo = useCallback((id) => {
    setActive(id);
    setMenuOpen(false);
    programmatic.current = true;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => { programmatic.current = false; }, 900);
  }, []);

  const handleSearch = (e) => {
    const v = e.target.value;
    setQuery(v);
    onSearch?.(v);
  };

  return (
    <nav className={`nav-bar${scrolled ? ' nav-scrolled' : ''}`}>
      <div className="nav-inner">
        {/* Brand */}
        <button className="nav-brand" onClick={() => scrollTo('overview')} aria-label="Scroll to top">
          <span className="nav-logo">🌐</span>
          <span className="nav-title">WorldMonitor</span>
        </button>

        {/* Hamburger */}
        <button className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          <span className={`hamburger-icon${menuOpen ? ' open' : ''}`}>
            <span /><span /><span />
          </span>
        </button>

        {/* Links scroller */}
        <div className={`nav-links${menuOpen ? ' open' : ''}`} ref={linksRef}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              ref={active === s.id ? activeRef : null}
              className={`nav-link${active === s.id ? ' active' : ''}`}
              onClick={() => scrollTo(s.id)}
            >
              <span className="nav-link-icon">{s.icon}</span>
              <span className="nav-link-text">{s.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="nav-search-wrap">
          <svg className="nav-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
          <input
            ref={inputRef}
            type="search"
            className="nav-search"
            placeholder="Search…  ⌘K"
            value={query}
            onChange={handleSearch}
          />
        </div>
      </div>
    </nav>
  );
}
