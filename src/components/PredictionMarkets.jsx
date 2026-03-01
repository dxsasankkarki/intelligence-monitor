import useFetch from '../hooks/useFetch';

const POLY_URL =
  'https://gamma-api.polymarket.com/events?closed=false&active=true&order=volume&ascending=false&limit=60';

const SPORTS_RE = /\b(nba|nfl|mlb|nhl|fifa|ufc|boxing|tennis|golf|cricket|racing|f1|nascar|oscar|grammy|emmy|bachelor|survivor|idol)\b/i;

const GEO_TAGS = /politic|geopolitic|election|war|ukraine|china|middle.east|europe|economy|fed|inflat|tariff|ai|tech|crypto|nuclear|iran|russia|nato|climate|trade/i;

function fmtVol(n) {
  if (!n) return '';
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n}`;
}

export default function PredictionMarkets() {
  const { data, error, loading, lastUpdated } = useFetch(POLY_URL, {
    transform: (json) => {
      const events = Array.isArray(json) ? json : [];
      const markets = [];
      for (const ev of events) {
        if (SPORTS_RE.test(ev.title || '')) continue;
        if (!GEO_TAGS.test(ev.title || '') && !GEO_TAGS.test(ev.description || '')) continue;
        const m = ev.markets?.[0];
        if (!m) continue;
        const yesPrice = Math.round((parseFloat(m.outcomePrices?.[0] ?? m.bestAsk ?? 0.5)) * 100);
        const vol = parseFloat(ev.volume || m.volume || 0);
        if (vol < 1000) continue;
        markets.push({
          id: ev.id || m.id,
          title: ev.title || m.question,
          yesPrice: Math.min(yesPrice > 1 ? yesPrice : Math.round(yesPrice), 99),
          volume: vol,
          url: ev.slug ? `https://polymarket.com/event/${ev.slug}` : null,
          endDate: ev.endDate || m.endDate,
        });
      }
      return markets.sort((a, b) => b.volume - a.volume).slice(0, 12);
    },
    interval: 5 * 60 * 1000,
  });

  return (
    <div className="live-panel prediction-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> Prediction Markets</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading prediction markets…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length === 0 && <p className="panel-status">No geopolitical markets found.</p>}
      {data && data.length > 0 && (
        <ul className="prediction-list">
          {data.map((m) => (
            <li key={m.id} className="prediction-item">
              <div className="prediction-q">
                {m.url ? (
                  <a href={m.url} target="_blank" rel="noopener noreferrer">{m.title}</a>
                ) : (
                  <span>{m.title}</span>
                )}
                {m.volume > 0 && <span className="vol-badge">{fmtVol(m.volume)}</span>}
              </div>
              <div className="prob-bar">
                <div className="prob-yes" style={{ width: `${m.yesPrice}%` }}>
                  <span>YES {m.yesPrice}%</span>
                </div>
                <div className="prob-no" style={{ width: `${100 - m.yesPrice}%` }}>
                  <span>NO {100 - m.yesPrice}%</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: Polymarket — for informational purposes only.</p>
    </div>
  );
}
