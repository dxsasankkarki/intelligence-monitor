import useFetch from '../hooks/useFetch';

// Cloudflare Radar-inspired: Internet outage detection via public data
// Using Cloudflare Radar API (public summary — no key needed for basic data)
const OUTAGE_URL = 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.thousandeyes.com%2Foutages%2Ffeed&count=12';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function severityFromTitle(title) {
  const t = title.toLowerCase();
  if (/major|critical|down|outage/.test(t)) return { label: 'Major', cls: 'sev-major' };
  if (/degraded|partial|slow/.test(t)) return { label: 'Degraded', cls: 'sev-degraded' };
  return { label: 'Info', cls: 'sev-info' };
}

export default function InternetOutages() {
  const { data, error, loading, lastUpdated } = useFetch(OUTAGE_URL, {
    transform: (json) => {
      return (json?.items || []).map((item) => {
        const sev = severityFromTitle(item.title);
        return {
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          description: (item.description || '').replace(/<[^>]*>/g, '').slice(0, 120),
          ...sev,
        };
      });
    },
    interval: 5 * 60 * 1000,
  });

  return (
    <div className="live-panel outage-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Internet Outage Monitor</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading outage data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length === 0 && <p className="panel-status">No recent outages detected.</p>}
      {data && data.length > 0 && (
        <ul className="outage-list">
          {data.map((o, i) => (
            <li key={i} className="outage-item">
              <span className={`outage-badge ${o.cls}`}>{o.label}</span>
              <div className="outage-body">
                <a href={o.link} target="_blank" rel="noopener noreferrer">{o.title}</a>
                {o.description && <p className="outage-desc">{o.description}</p>}
                <span className="meta">{timeAgo(o.pubDate)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: ThousandEyes Internet Outages feed.</p>
    </div>
  );
}
