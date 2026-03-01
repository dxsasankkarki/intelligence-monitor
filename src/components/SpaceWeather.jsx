import useFetch from '../hooks/useFetch';

// NOAA Space Weather Prediction Center — free, no auth
const SOLAR_URL = 'https://services.swpc.noaa.gov/json/solar-cycle/predicted-solar-cycle.json';
const GEO_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
const FLARE_URL = 'https://services.swpc.noaa.gov/json/goes/primary/xray-flares-latest.json';

function kpColor(kp) {
  if (kp >= 7) return '#ef4444';
  if (kp >= 5) return '#f97316';
  if (kp >= 4) return '#eab308';
  return '#22c55e';
}

function kpLabel(kp) {
  if (kp >= 8) return 'Extreme Storm';
  if (kp >= 7) return 'Severe Storm';
  if (kp >= 5) return 'Geomagnetic Storm';
  if (kp >= 4) return 'Active';
  return 'Quiet';
}

export default function SpaceWeather() {
  const kpData = useFetch(GEO_URL, {
    transform: (json) => {
      if (!Array.isArray(json) || json.length < 2) return null;
      // Skip header row
      const recent = json.slice(-6).map((row) => ({
        time: row[0],
        kp: parseFloat(row[1]),
      }));
      const latest = recent[recent.length - 1];
      return { history: recent, latest };
    },
    interval: 15 * 60 * 1000,
  });

  const flareData = useFetch(FLARE_URL, {
    transform: (json) => {
      if (!Array.isArray(json)) return [];
      return json
        .filter((f) => f.current_class)
        .slice(0, 5)
        .map((f) => ({
          class: f.current_class,
          begin: f.begin_time,
          peak: f.max_time,
          end: f.end_time,
        }));
    },
    interval: 15 * 60 * 1000,
  });

  const kp = kpData.data?.latest?.kp ?? 0;

  return (
    <div className="live-panel space-panel">
      <div className="panel-header">
        <h3><span className="pulse cyan" /> Space Weather (NOAA SWPC)</h3>
        {kpData.lastUpdated && <span className="updated">Updated {kpData.lastUpdated.toLocaleTimeString()}</span>}
      </div>

      {kpData.loading && <p className="panel-status">Loading geomagnetic data…</p>}
      {kpData.error && <p className="panel-status error">⚠ {kpData.error}</p>}

      {kpData.data && (
        <div className="space-overview">
          <div className="kp-gauge">
            <div className="kp-value" style={{ color: kpColor(kp) }}>{kp.toFixed(1)}</div>
            <div className="kp-label" style={{ color: kpColor(kp) }}>Kp Index — {kpLabel(kp)}</div>
          </div>
          <div className="kp-history">
            <p className="fng-label">Recent Kp Values</p>
            <div className="kp-bars">
              {kpData.data.history.map((h, i) => (
                <div key={i} className="kp-bar-wrap">
                  <div
                    className="kp-bar"
                    style={{ height: `${(h.kp / 9) * 100}%`, background: kpColor(h.kp) }}
                    title={`Kp ${h.kp} at ${h.time}`}
                  />
                  <span className="kp-bar-val">{h.kp.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {flareData.data && flareData.data.length > 0 && (
        <div className="flare-section">
          <p className="fng-label">Recent Solar Flares</p>
          <div className="flare-list">
            {flareData.data.map((f, i) => (
              <span key={i} className={`flare-chip ${f.class?.[0] === 'X' ? 'x-class' : f.class?.[0] === 'M' ? 'm-class' : 'c-class'}`}>
                ☀️ {f.class}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="disclaimer">Source: NOAA Space Weather Prediction Center.</p>
    </div>
  );
}
