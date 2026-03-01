import useFetch from '../hooks/useFetch';

// WHO Disease Outbreak News RSS (via rss2json)
const WHO_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.who.int%2Ffeeds%2Fentity%2Fdon%2Fen%2Frss.xml&count=12';

export default function GlobalHealthPanel() {
  const { data, error, loading, lastUpdated } = useFetch(WHO_URL, {
    transform: (json) =>
      (json?.items || []).map((item) => ({
        title: item.title,
        link: item.link,
        date: item.pubDate?.slice(0, 10) || '',
        description: (item.description || '').replace(/<[^>]+>/g, '').slice(0, 140),
      })),
    interval: 15 * 60 * 1000,
  });

  return (
    <div className="live-panel health-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Global Health Alerts</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading WHO alerts…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length === 0 && <p className="panel-status">No recent outbreak alerts.</p>}
      {data && data.length > 0 && (
        <ul className="health-list">
          {data.map((d, i) => (
            <li key={i} className="health-item">
              <a href={d.link} target="_blank" rel="noopener noreferrer">{d.title}</a>
              <span className="meta">{d.date}</span>
              {d.description && <p className="health-desc">{d.description}…</p>}
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: WHO Disease Outbreak News.</p>
    </div>
  );
}
