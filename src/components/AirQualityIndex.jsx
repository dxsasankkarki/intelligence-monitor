import useFetch from '../hooks/useFetch';

// Open AQ — global air quality data (free, no key for v2)
const URL =
  'https://api.openaq.org/v2/latest?limit=12&order_by=lastUpdated&sort=desc&parameter=pm25';

export default function AirQualityIndex() {
  const { data, error, loading, lastUpdated } = useFetch(URL, {
    transform: (json) =>
      (json?.results || []).map((r) => {
        const meas = r.measurements?.find((m) => m.parameter === 'pm25') || r.measurements?.[0] || {};
        const pm25 = meas.value ?? null;
        let level = 'good';
        let label = 'Good';
        if (pm25 > 150) { level = 'hazardous'; label = 'Hazardous'; }
        else if (pm25 > 55) { level = 'unhealthy'; label = 'Unhealthy'; }
        else if (pm25 > 35) { level = 'moderate-aq'; label = 'Moderate'; }
        return {
          location: r.location || 'Unknown',
          city: r.city || '',
          country: r.country,
          pm25,
          level,
          label,
          updated: meas.lastUpdated?.slice(0, 16).replace('T', ' ') || '',
        };
      }),
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel aq-panel">
      <div className="panel-header">
        <h3><span className="pulse green" /> Global Air Quality (PM2.5)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading air quality…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && data.length > 0 && (
        <div className="aq-grid">
          {data.map((s, i) => (
            <div key={i} className="aq-card card">
              <div className="aq-location">{s.city || s.location}</div>
              <div className="aq-country">{s.country}</div>
              <div className={`aq-value ${s.level}`}>
                {s.pm25 !== null ? s.pm25.toFixed(1) : '–'}
                <small> µg/m³</small>
              </div>
              <span className={`aq-badge ${s.level}`}>{s.label}</span>
            </div>
          ))}
        </div>
      )}
      <p className="disclaimer">Source: OpenAQ v2 API. PM2.5 readings.</p>
    </div>
  );
}
