import useFetch from '../hooks/useFetch';

// Open Notify API — ISS current location (free, no auth)
const ISS_URL = 'http://api.open-notify.org/iss-now.json';
const CREW_URL = 'http://api.open-notify.org/astros.json';

export default function ISSTracker() {
  const issPos = useFetch(ISS_URL, {
    transform: (json) => ({
      lat: parseFloat(json?.iss_position?.latitude ?? 0),
      lon: parseFloat(json?.iss_position?.longitude ?? 0),
      ts: json?.timestamp,
    }),
    interval: 10_000, // every 10s — ISS moves fast
  });

  const crew = useFetch(CREW_URL, {
    transform: (json) => ({
      total: json?.number ?? 0,
      people: (json?.people || []).filter((p) => p.craft === 'ISS'),
    }),
    interval: 5 * 60 * 1000,
  });

  const pos = issPos.data;

  return (
    <div className="live-panel iss-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> ISS Tracker</h3>
        {issPos.lastUpdated && <span className="updated">Updated {issPos.lastUpdated.toLocaleTimeString()}</span>}
      </div>

      {issPos.loading && <p className="panel-status">Locating ISS…</p>}
      {issPos.error && <p className="panel-status error">⚠ {issPos.error}</p>}

      {pos && (
        <div className="iss-content">
          <div className="iss-position">
            <span className="iss-icon">🛰️</span>
            <div>
              <p className="iss-coords">{pos.lat.toFixed(4)}°, {pos.lon.toFixed(4)}°</p>
              <p className="meta">Altitude ~408 km · Speed ~27,600 km/h</p>
            </div>
          </div>

          {/* Simple ASCII orbit visualization */}
          <div className="iss-map">
            <div className="iss-map-inner">
              <div
                className="iss-dot"
                style={{
                  left: `${((pos.lon + 180) / 360) * 100}%`,
                  top: `${((90 - pos.lat) / 180) * 100}%`,
                }}
                title={`ISS at ${pos.lat.toFixed(2)}, ${pos.lon.toFixed(2)}`}
              />
            </div>
          </div>
        </div>
      )}

      {crew.data && crew.data.people.length > 0 && (
        <div className="iss-crew">
          <p className="fng-label">🧑‍🚀 Crew Aboard ({crew.data.people.length})</p>
          <div className="crew-chips">
            {crew.data.people.map((p) => (
              <span key={p.name} className="crew-chip">{p.name}</span>
            ))}
          </div>
        </div>
      )}

      <p className="disclaimer">Source: Open Notify API.</p>
    </div>
  );
}
