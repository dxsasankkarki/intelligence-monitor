import { useState, useEffect } from 'react';

/**
 * WM-faithful header: variant switcher, logo, clock, search, layer controls
 */
export default function WMHeader({ onSearch, onToggleSettings, activeVariant = 'full' }) {
  const [clock, setClock] = useState('');
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
        ' UTC' + (now.getTimezoneOffset() === 0 ? '' : now.getTimezoneOffset() > 0 ? '-' : '+') +
        (now.getTimezoneOffset() === 0 ? '' : Math.abs(Math.floor(now.getTimezoneOffset() / 60)))
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleSearch = (e) => {
    setSearchValue(e.target.value);
    onSearch?.(e.target.value);
  };

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.querySelector('.search-input-header')?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const variants = [
    { id: 'full', icon: '🌍', label: 'World', href: 'https://worldmonitor.app' },
    { id: 'tech', icon: '💻', label: 'Tech', href: 'https://tech.worldmonitor.app' },
    { id: 'finance', icon: '📈', label: 'Finance', href: 'https://finance.worldmonitor.app' },
  ];

  return (
    <header className="wm-header">
      <div className="header-left">
        <div className="variant-switcher">
          {variants.map((v, i) => (
            <span key={v.id}>
              {i > 0 && <span className="variant-divider" />}
              <a
                href={v.href}
                className={`variant-option${v.id === activeVariant ? ' active' : ''}`}
                target="_blank"
                rel="noopener noreferrer"
                title={v.label}
              >
                <span className="variant-icon">{v.icon}</span>
                <span className="variant-label">{v.label}</span>
              </a>
            </span>
          ))}
        </div>

        <span className="logo">MONITOR</span>
        <span className="version">v2.6</span>

        <a
          className="credit-link"
          href="https://github.com/koala73/worldmonitor"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
        </a>
      </div>

      <div className="header-center">
        <span className="header-clock">{clock}</span>
      </div>

      <div className="header-right">
        <input
          type="text"
          className="search-input-header"
          placeholder="Search panels…"
          value={searchValue}
          onChange={handleSearch}
        />
        <span className="kbd-hint">⌘K</span>
        <button className="header-btn" onClick={onToggleSettings} title="Settings">
          ⚙
        </button>
      </div>
    </header>
  );
}
