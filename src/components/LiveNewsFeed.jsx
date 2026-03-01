import useFetch from '../hooks/useFetch';

const RSS_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ffeeds.bbci.co.uk%2Fnews%2Fworld%2Frss.xml&count=12';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function LiveNewsFeed() {
  const { data, error, loading, lastUpdated } = useFetch(RSS_URL, {
    transform: (json) =>
      (json.items || []).map((item) => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        source: item.author || 'BBC World',
      })),
    interval: 5 * 60 * 1000, // refresh every 5 min
  });

  return (
    <div className="live-panel news-panel">
      <div className="panel-header">
        <h3>
          <span className="pulse" /> Live News Feed
        </h3>
        {lastUpdated && (
          <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>

      {loading && <p className="panel-status">Loading headlines…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      {data && (
        <ul className="news-list">
          {data.map((item) => (
            <li key={item.link}>
              <a href={item.link} target="_blank" rel="noopener noreferrer">
                {item.title}
              </a>
              <span className="meta">
                {item.source} · {timeAgo(item.pubDate)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
