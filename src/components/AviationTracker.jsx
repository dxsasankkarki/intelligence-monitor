import useFetch from '../hooks/useFetch';

// OpenSky Network — free public API (no auth for limited use)
const OPENSKY_URL = 'https://opensky-network.org/api/states/all?lamin=25&lamax=65&lomin=-130&lomax=50';

// Interesting callsign prefixes for military / government aircraft
const MIL_PREFIX = /^(RCH|EVAC|DUKE|JAKE|KING|REACH|TOPCAT|SPAR|SAM|EXEC|NATO|RRR|RAF|ASCOT|FORTE|ETHAD|DOOM)/i;

function altFt(meters) {
  if (!meters) return '—';
  return `${Math.round(meters * 3.281)}ft`;
}

function kts(ms) {
  if (!ms) return '—';
  return `${Math.round(ms * 1.944)}kts`;
}

export default function AviationTracker() {
  const { data, error, loading, lastUpdated } = useFetch(OPENSKY_URL, {
    transform: (json) => {
      const states = json?.states || [];
      const aircraft = states
        .filter((s) => s[1] && s[1].trim())
        .map((s) => ({
          icao24: s[0],
          callsign: (s[1] || '').trim(),
          country: s[2],
          lon: s[5],
          lat: s[6],
          altitude: s[7], // barometric
          velocity: s[9],
          onGround: s[8],
          isMil: MIL_PREFIX.test((s[1] || '').trim()),
        }));

      const milAircraft = aircraft.filter((a) => a.isMil).slice(0, 12);
      const totalInArea = aircraft.length;
      const countryCounts = {};
      for (const a of aircraft) {
        countryCounts[a.country] = (countryCounts[a.country] || 0) + 1;
      }
      const topCountries = Object.entries(countryCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

      return { milAircraft, totalInArea, topCountries };
    },
    interval: 60_000, // 1 min
  });

  return (
    <div className="live-panel aviation-panel">
      <div className="panel-header">
        <h3><span className="pulse" /> Aviation Tracker (OpenSky)</h3>
        {lastUpdated && <span className="updated">Updated {lastUpdated.toLocaleTimeString()}</span>}
      </div>
      {loading && <p className="panel-status">Loading ADS-B data…</p>}
      {error && <p className="panel-status error">⚠ {error} — OpenSky may rate-limit unauthenticated requests.</p>}
      {data && (
        <>
          <p className="aviation-summary">
            ✈️ <strong>{data.totalInArea.toLocaleString()}</strong> aircraft tracked (NA/EU area)
          </p>

          {data.topCountries.length > 0 && (
            <div className="av-countries">
              {data.topCountries.map(([c, n]) => (
                <span key={c} className="av-country-chip">{c}: {n}</span>
              ))}
            </div>
          )}

          {data.milAircraft.length > 0 && (
            <>
              <p className="fng-label">🎖️ Potential Military / Government Flights</p>
              <div className="mil-flight-list">
                {data.milAircraft.map((a) => (
                  <div key={a.icao24} className="mil-flight-row">
                    <strong className="mil-callsign">{a.callsign}</strong>
                    <span>{a.country}</span>
                    <span>{altFt(a.altitude)}</span>
                    <span>{kts(a.velocity)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
      <p className="disclaimer">Source: OpenSky Network. Military classification is heuristic (callsign prefix matching).</p>
    </div>
  );
}
