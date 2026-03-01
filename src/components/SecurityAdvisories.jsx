import useFetch from '../hooks/useFetch';

const RSS_FEEDS = [
  { name: 'US State Dept', url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftravel.state.gov%2F_res%2Frss%2FTAsTWs.xml&count=8' },
  { name: 'WHO News', url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.who.int%2Frss-feeds%2Fnews-english.xml&count=8' },
];

function classifyLevel(title) {
  const t = title.toLowerCase();
  if (/do not travel|level 4|critical|evacuate/.test(t)) return { label: 'Do Not Travel', cls: 'adv-critical' };
  if (/reconsider|level 3|high risk|outbreak|emergency/.test(t)) return { label: 'Reconsider', cls: 'adv-high' };
  if (/caution|level 2|increased|warning|alert/.test(t)) return { label: 'Caution', cls: 'adv-caution' };
  return { label: 'Info', cls: 'adv-info' };
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hrs = Math.floor(diff / 3600000);
  if (hrs < 1) return 'just now';
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function SecurityAdvisories() {
  // Fetch both feeds in parallel
  const feed1 = useFetch(RSS_FEEDS[0].url, {
    transform: (json) => (json.items || []).map((it) => ({ ...it, feedName: RSS_FEEDS[0].name })),
    interval: 15 * 60 * 1000,
  });
  const feed2 = useFetch(RSS_FEEDS[1].url, {
    transform: (json) => (json.items || []).map((it) => ({ ...it, feedName: RSS_FEEDS[1].name })),
    interval: 15 * 60 * 1000,
  });

  const loading = feed1.loading || feed2.loading;
  const error = feed1.error || feed2.error;
  const lastUpdated = feed1.lastUpdated || feed2.lastUpdated;

  const allItems = [...(feed1.data || []), ...(feed2.data || [])]
    .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
    .slice(0, 14);

  const counts = { 'Do Not Travel': 0, Reconsider: 0, Caution: 0, Info: 0 };
  const enriched = allItems.map((it) => {
    const lvl = classifyLevel(it.title);
    counts[lvl.label]++;
    return { ...it, level: lvl };
  });

  return (
    <div className="live-panel advisory-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Security &amp; Travel Advisories</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading advisories…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {enriched.length > 0 && (
        <>
          <div className="adv-counts">
            <span className="adv-critical">🚫 {counts['Do Not Travel']}</span>
            <span className="adv-high">⚠ {counts.Reconsider}</span>
            <span className="adv-caution">⚡ {counts.Caution}</span>
            <span className="adv-info">ℹ {counts.Info}</span>
          </div>
          <ul className="adv-list">
            {enriched.map((it, i) => (
              <li key={`${it.link}-${i}`} className="adv-item">
                <span className={`adv-badge ${it.level.cls}`}>{it.level.label}</span>
                <div className="adv-content">
                  <a href={it.link} target="_blank" rel="noopener noreferrer">{it.title}</a>
                  <span className="meta">{it.feedName} · {timeAgo(it.pubDate)}</span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="disclaimer">Sources: US State Dept, WHO.</p>
    </div>
  );
}
