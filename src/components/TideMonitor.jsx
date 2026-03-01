import useFetch from '../hooks/useFetch';

// Radio Reference / Broadcastify not available as open API.
// Instead, use the NOAA tide station API for ocean monitoring.
const URL =
  'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750,9414290,8723214,8658120,8443970,8545240&product=water_level&datum=MLLW&units=english&time_zone=gmt&application=worldmonitor&format=json';

// Multiple separate calls needed — use a single station with 6-minute data
const STATIONS = [
  { id: '8518750', name: 'New York (The Battery)', region: 'East Coast' },
  { id: '9414290', name: 'San Francisco', region: 'West Coast' },
  { id: '8723214', name: 'Virginia Key, FL', region: 'Gulf/FL' },
  { id: '8658120', name: 'Wilmington, NC', region: 'Southeast' },
  { id: '8443970', name: 'Boston', region: 'Northeast' },
];

export default function TideMonitor() {
  // Fetch each station
  const results = STATIONS.map((station) => {
    const url = `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=${station.id}&product=water_level&datum=MLLW&units=english&time_zone=gmt&application=worldmonitor&format=json`;
    return { station, ...useFetch(url, {
      transform: (json) => {
        const d = json?.data?.[0];
        if (!d) return null;
        return {
          level: parseFloat(d.v),
          time: d.t,
          flags: d.f,
        };
      },
      interval: 10 * 60 * 1000,
    }) };
  });

  const anyLoading = results.some((r) => r.loading);
  const anyError = results.find((r) => r.error);

  return (
    <div className="live-panel tide-panel">
      <div className="panel-header">
        <h3><span className="pulse cyan" /> Ocean Tide Levels</h3>
        {results[0]?.lastUpdated && (
          <span className="updated">Updated {results[0].lastUpdated.toLocaleTimeString()}</span>
        )}
      </div>
      {anyLoading && <p className="panel-status">Loading tide data…</p>}
      {anyError && <p className="panel-status error">⚠ {anyError.error}</p>}
      <div className="tide-grid">
        {results.map((r) => {
          const d = r.data;
          return (
            <div key={r.station.id} className="tide-card card">
              <div className="tide-name">{r.station.name}</div>
              <div className="tide-region">{r.station.region}</div>
              {d && (
                <>
                  <div className="tide-level">
                    {d.level > 0 ? '+' : ''}{d.level.toFixed(2)} <small>ft MLLW</small>
                  </div>
                  <span className="meta">{d.time}</span>
                </>
              )}
            </div>
          );
        })}
      </div>
      <p className="disclaimer">Source: NOAA CO-OPS Tides &amp; Currents.</p>
    </div>
  );
}
