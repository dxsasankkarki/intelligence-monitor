import useFetch from '../hooks/useFetch';

// NOAA NWS Active Alerts API — severe weather warnings across the US (free, no key)
const URL = 'https://api.weather.gov/alerts/active?status=actual&severity=Extreme,Severe&limit=15';

const SEV_COLORS = {
  Extreme: 'sev-extreme',
  Severe: 'sev-severe',
  Moderate: 'sev-moderate',
};

export default function SevereWeatherAlerts() {
  const { data, error, loading, lastUpdated } = useFetch(URL, {
    transform: (json) =>
      (json?.features || []).map((f) => {
        const p = f.properties || {};
        return {
          id: f.id,
          event: p.event,
          headline: p.headline,
          severity: p.severity,
          urgency: p.urgency,
          areas: p.areaDesc?.split(';').slice(0, 3).join(', ') || '',
          onset: p.onset?.slice(0, 16).replace('T', ' '),
          sender: p.senderName,
        };
      }),
    interval: 5 * 60 * 1000,
  });

  return (
    <div className="live-panel weather-alert-panel">
      <div className="panel-header">
        <h3><span className="pulse red" /> Severe Weather Alerts (US)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading NWS alerts…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length === 0 && <p className="panel-status">No extreme/severe alerts active.</p>}
      {data && data.length > 0 && (
        <ul className="wx-alert-list">
          {data.map((a) => (
            <li key={a.id} className="wx-alert-item">
              <span className={`wx-alert-badge ${SEV_COLORS[a.severity] || 'sev-moderate'}`}>
                {a.severity}
              </span>
              <div className="wx-alert-body">
                <strong className="wx-alert-event">{a.event}</strong>
                <span className="wx-alert-area">{a.areas}</span>
                <span className="meta">{a.onset} · {a.urgency}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="disclaimer">Source: NOAA National Weather Service API.</p>
    </div>
  );
}
