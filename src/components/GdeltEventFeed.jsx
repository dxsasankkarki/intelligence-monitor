import useFetch from '../hooks/useFetch';

// GDELT GEO 2.0 — free, no auth, real-time global event monitoring
const GDELT_URL = 'https://api.gdeltproject.org/api/v2/doc/doc?query=conflict%20OR%20protest%20OR%20military&mode=artlist&maxrecords=15&format=json&sort=datedesc';

export default function GdeltEventFeed() {
  const { data, error, loading, lastUpdated } = useFetch(GDELT_URL, {
    transform: (json) => {
      const articles = json?.articles || [];
      return articles.map((a) => ({
        title: a.title,
        url: a.url,
        source: a.domain || a.source?.domain || 'Unknown',
        date: a.seendate,
        image: a.socialimage,
        language: a.language,
        sourcecountry: a.sourcecountry,
      }));
    },
    interval: 5 * 60 * 1000,
  });

  return (
    <div className="live-panel gdelt-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> GDELT Conflict &amp; Unrest Feed</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading GDELT events…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length === 0 && <p className="panel-status">No recent conflict events found.</p>}
      {data && data.length > 0 && (
        <ul className="news-list">
          {data.map((a, i) => (
            <li key={i}>
              <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
              <span className="meta">
                {a.source} {a.sourcecountry ? `(${a.sourcecountry})` : ''} · {a.date?.slice(0, 8)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: GDELT Project 2.0 API.</p>
    </div>
  );
}
