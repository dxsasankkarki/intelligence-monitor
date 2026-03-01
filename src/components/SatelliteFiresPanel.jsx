import useFetch from '../hooks/useFetch';

// NASA EONET categories filtered for fire-related events
const FIRES_URL = 'https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=20';

const REGIONS = {
  'North America': { lat: [15, 72], lon: [-170, -50] },
  'South America': { lat: [-56, 15], lon: [-82, -34] },
  'Europe': { lat: [35, 72], lon: [-25, 45] },
  'Africa': { lat: [-35, 37], lon: [-20, 52] },
  'Asia': { lat: [0, 75], lon: [45, 180] },
  'Oceania': { lat: [-50, 0], lon: [110, 180] },
};

function getRegion(lat, lon) {
  for (const [name, bounds] of Object.entries(REGIONS)) {
    if (lat >= bounds.lat[0] && lat <= bounds.lat[1] && lon >= bounds.lon[0] && lon <= bounds.lon[1]) return name;
  }
  return 'Other';
}

export default function SatelliteFiresPanel() {
  const { data, error, loading, lastUpdated } = useFetch(FIRES_URL, {
    transform: (json) => {
      const events = json?.events || [];
      const regionMap = {};
      let total = 0;

      for (const ev of events) {
        const geo = ev.geometry?.[0];
        if (!geo) continue;
        const coords = geo.coordinates || [];
        const lon = coords[0] ?? 0;
        const lat = coords[1] ?? 0;
        const region = getRegion(lat, lon);
        if (!regionMap[region]) regionMap[region] = { fires: 0, events: [] };
        regionMap[region].fires++;
        regionMap[region].events.push({ title: ev.title, date: geo.date, lat, lon });
        total++;
      }

      const regions = Object.entries(regionMap)
        .map(([name, d]) => ({ name, fires: d.fires, events: d.events }))
        .sort((a, b) => b.fires - a.fires);

      return { regions, total };
    },
    interval: 10 * 60 * 1000,
  });

  return (
    <div className="live-panel fires-panel">
      <div className="panel-header">
        <h3><span className="pulse orange" /> Satellite Fire Detection</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading wildfire data…</p>}
      {error && <p className="panel-status error">⚠ {error}</p>}
      {data && (
        <>
          <p className="fires-total">🔥 <strong>{data.total}</strong> active wildfire events detected globally</p>
          <div className="fires-grid">
            {data.regions.map((r) => (
              <div key={r.name} className="fires-region card">
                <div className="fires-region-head">
                  <strong>{r.name}</strong>
                  <span className="fires-count">{r.fires} 🔥</span>
                </div>
                <ul className="fires-events">
                  {r.events.slice(0, 3).map((e, i) => (
                    <li key={i}>
                      <span className="fires-ev-title">{e.title}</span>
                    </li>
                  ))}
                  {r.events.length > 3 && <li className="meta">+{r.events.length - 3} more</li>}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="disclaimer">Source: NASA EONET (wildfires category).</p>
    </div>
  );
}
