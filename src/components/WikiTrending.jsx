import useFetch from '../hooks/useFetch';

// Open Library — recent trending by subject (free, no key)
// WikiMedia REST API — most-read articles (free, CORS-friendly)
const yesterday = (() => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
})();

const URL = `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/${yesterday}`;

export default function WikiTrending() {
  const { data, error, loading, lastUpdated } = useFetch(URL, {
    transform: (json) => {
      const articles = json?.items?.[0]?.articles || [];
      return articles
        .filter((a) => !a.article.startsWith('Special:') && !a.article.startsWith('Main_Page'))
        .slice(0, 15)
        .map((a) => ({
          title: a.article.replace(/_/g, ' '),
          views: a.views,
          url: `https://en.wikipedia.org/wiki/${a.article}`,
          rank: a.rank,
        }));
    },
    interval: 30 * 60 * 1000,
  });

  const fmtK = (n) => (n >= 1_000_000 ? `${(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(0)}k` : n);

  return (
    <div className="live-panel wiki-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Wikipedia Trending</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading Wikipedia trends…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length > 0 && (
        <ol className="wiki-list">
          {data.map((a) => (
            <li key={a.title}>
              <a href={a.url} target="_blank" rel="noopener noreferrer">{a.title}</a>
              <span className="wiki-views">{fmtK(a.views)} views</span>
            </li>
          ))}
        </ol>
      )}
      <p className="disclaimer">Source: Wikimedia Pageviews API (yesterday).</p>
    </div>
  );
}
