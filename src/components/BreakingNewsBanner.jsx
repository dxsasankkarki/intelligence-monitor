import { useState, useEffect, useCallback } from 'react';

const RSS_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.bbci.co.uk%2Fnews%2Fworld%2Frss.xml&count=5';

const CRITICAL_KW = /breaking|crisis|war|attack|killed|nuclear|missile|explosion|emergency|tsunami|invasion|coup/i;

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

export default function BreakingNewsBanner() {
  const [alerts, setAlerts] = useState([]);

  const check = useCallback(async () => {
    try {
      const res = await fetch(RSS_URL);
      const json = await res.json();
      const items = (json.items || [])
        .filter((it) => CRITICAL_KW.test(it.title))
        .slice(0, 3)
        .map((it) => ({
          id: hashStr(it.title),
          headline: it.title,
          source: it.author || 'BBC World',
          link: it.link,
          level: /nuclear|invasion|coup|tsunami/i.test(it.title) ? 'critical' : 'high',
          ts: new Date(it.pubDate),
        }));
      setAlerts((prev) => {
        const ids = new Set(prev.map((a) => a.id));
        const merged = [...prev];
        for (const a of items) {
          if (!ids.has(a.id)) merged.push(a);
        }
        return merged.slice(-3);
      });
    } catch { /* swallow */ }
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(check, 90_000);
    return () => clearInterval(id);
  }, [check]);

  const dismiss = (id) => setAlerts((p) => p.filter((a) => a.id !== id));

  if (alerts.length === 0) return null;

  return (
    <div className="breaking-banner-stack">
      {alerts.map((a) => (
        <div key={a.id} className={`breaking-banner ${a.level}`}>
          <span className="breaking-icon">{a.level === 'critical' ? '🚨' : '⚠️'}</span>
          <span className="breaking-text">
            <strong>BREAKING</strong>{' '}
            {a.link ? (
              <a href={a.link} target="_blank" rel="noopener noreferrer">{a.headline}</a>
            ) : (
              a.headline
            )}
          </span>
          <span className="breaking-source">{a.source}</span>
          <button className="breaking-dismiss" onClick={() => dismiss(a.id)} aria-label="Dismiss">✕</button>
        </div>
      ))}
    </div>
  );
}
