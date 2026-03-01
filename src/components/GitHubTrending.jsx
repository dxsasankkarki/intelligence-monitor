import useFetch from '../hooks/useFetch';

// GitHub Trending — scrape-free: use GitHub search API sorted by stars, recent repos
const URL =
  'https://api.github.com/search/repositories?q=created:>2026-02-21&sort=stars&order=desc&per_page=12';

export default function GitHubTrending() {
  const { data, error, loading, lastUpdated } = useFetch(URL, {
    transform: (json) =>
      (json?.items || []).map((r) => ({
        name: r.full_name,
        desc: r.description?.slice(0, 100) || '',
        stars: r.stargazers_count,
        lang: r.language,
        url: r.html_url,
      })),
    interval: 15 * 60 * 1000,
  });

  const fmtK = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n);

  return (
    <div className="live-panel github-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Trending Repos This Week</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading GitHub trends…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length > 0 && (
        <ul className="gh-list">
          {data.map((r) => (
            <li key={r.name} className="gh-row">
              <div className="gh-info">
                <a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a>
                <span className="gh-desc">{r.desc}</span>
              </div>
              <div className="gh-meta">
                {r.lang && <span className="gh-lang">{r.lang}</span>}
                <span className="gh-stars">★ {fmtK(r.stars)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: GitHub Search API.</p>
    </div>
  );
}
