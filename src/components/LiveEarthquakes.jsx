import useFetch from '../hooks/useFetch';

const USGS_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';

function magColor(mag) {
  if (mag >= 7) return '#ef4444';
  if (mag >= 6) return '#f97316';
  if (mag >= 5) return '#eab308';
  return '#22d3ee';
}

export default function LiveEarthquakes() {
  const { data, error, loading, lastUpdated } = useFetch(USGS_URL, {
    transform: (json) =>
      (json.features || [])
        .slice(0, 15)
        .map((f) => ({
          id: f.id,
          mag: f.properties.mag,
          place: f.properties.place,
          time: f.properties.time,
          url: f.properties.url,
          tsunami: f.properties.tsunami,
        })),
    interval: 3 * 60 * 1000,
  });

  return (
    <div className="live-panel quake-panel">
      <div className="panel-header">
        <h3>
          <span className="pulse red" /> Seismic Activity (M4.5+ 24h)
        </h3>
        {lastUpdated && (
          <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>

      {loading && <p className="panel-status">Loading seismic data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}

      {data && data.length === 0 && (
        <p className="panel-status">No M4.5+ earthquakes in the last 24 h.</p>
      )}

      {data && data.length > 0 && (
        <ul className="quake-list">
          {data.map((q) => (
            <li key={q.id}>
              <span className="mag-badge" style={{ background: magColor(q.mag) }}>
                {q.mag.toFixed(1)}
              </span>
              <div className="quake-info">
                <a href={q.url} target="_blank" rel="noopener noreferrer">
                  {q.place}
                </a>
                <span className="meta">
                  {new Date(q.time).toLocaleTimeString()}
                  {q.tsunami ? ' · 🌊 Tsunami warning' : ''}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
